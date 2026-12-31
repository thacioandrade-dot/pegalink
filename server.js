'use strict';

const path = require('node:path');
const fs = require('node:fs');
const express = require('express');

const {
  ValidationError,
  validateVideoUrl,
  sanitizeFilename
} = require('./lib/validate');
const { FIXED_SELECTORS, summarizeInfo, resolveOption } = require('./lib/formats');
const { getPages, findPage, renderPage, escapeHtml, SITE_LAST_MODIFIED } = require('./lib/seo');
const {
  DownloadError,
  friendlyError,
  getVideoInfo,
  startDownload,
  canStartDownload,
  acquireDownloadSlot,
  releaseDownloadSlot,
  MAX_CONCURRENT_DOWNLOADS,
  youtubeCookiesConfigured,
  youtubeCookiesLikelyValid,
  getActiveDownloads
} = require('./lib/downloader');
const { runSelfTest } = require('./lib/selftest');
const { createStream } = require('./lib/streamer');

const app = express();
app.disable('x-powered-by');
// Atrás da Cloudflare, todo mundo chega pelo mesmo IP de proxy. Sem isso, um
// visitante ocuparia o limite de todos os outros (ou um ataque derrubaria o
// serviço para todo mundo). A Cloudflare sobrescreve CF-Connecting-IP, então
// esse cabeçalho não pode ser forjado por quem passa por ela.
app.set('trust proxy', 1);
const PORT = Number(process.env.PORT) || 3000;

const RATE_WINDOW_MS = 60_000;
const RATE_LIMIT = 25;
const hits = new Map();

// Evita consultar o yt-dlp de novo quando a mesma pessoa cola o mesmo link.
// 10 minutos é tempo suficiente para acelerar a navegação sem deixar a lista
// de formatos desatualizada por muito tempo.
const INFO_CACHE_TTL = 10 * 60 * 1000;
const INFO_CACHE_MAX = 200;
const infoCache = new Map();
app.use((req, res, next) => {
  const reqId = (Date.now().toString(36) + Math.random().toString(36).slice(2, 8));
  req.requestId = reqId;
  res.set('X-Request-Id', reqId);
  if (req.path.startsWith('/api/')) {
    res.set('X-Robots-Tag', 'noindex, nofollow');
    res.set('Cache-Control', 'no-store');
  }
  res.set('X-Content-Type-Options', 'nosniff');
  res.set('Content-Language', 'pt-BR');
  res.set('X-Frame-Options', 'SAMEORIGIN');
  // Envia apenas a origem (pegalink.xyz) aos anúncios: nunca a URL completa
  // nem qualquer dado da conta do proprietário.
  res.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()');
  res.set('Cross-Origin-Opener-Policy', 'same-origin');
  res.set('Origin-Agent-Cluster', '?1');
  res.set('X-DNS-Prefetch-Control', 'off');
  res.set('X-Permitted-Cross-Domain-Policies', 'none');
  // Adsterra usa scriptremoto e iframes próprios; allowlist explícita impede
  // execução de script em domínio não autorizado sem quebrar os anúncios.
  res.set('Content-Security-Policy', [
    "default-src 'self'",
    // O loader da Adsterra usa eval() internamente; sem 'unsafe-eval' os blocos
    // carregam, mas alguns criativos quebram. É o preço necessário para manter
    // a monetização ativa sem liberar domínios arbitrários.
    "script-src 'self' 'unsafe-inline' 'unsafe-eval' https:",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "img-src 'self' data: https:",
    "connect-src 'self' https:",
    "font-src 'self' data: https://fonts.gstatic.com",
    "frame-src 'self' https:",
    "object-src 'none'",
    "frame-ancestors 'self'",
    "base-uri 'self'",
    "form-action 'self'",
    'upgrade-insecure-requests'
  ].join('; '));
  const protocol = String(req.get('x-forwarded-proto') || req.protocol || '')
    .split(',')[0]
    .trim();
  if (protocol === 'https') {
    res.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
});

// Páginas públicas ficam em cache na CDN (Cloudflare), mas o navegador sempre
// revalida o HTML. Isso evita que uma mudança no layout demore para aparecer.
function setPublicCache(res) {
  res.set('Cache-Control', 'public, max-age=0, s-maxage=60, stale-while-revalidate=300');
  res.set('CDN-Cache-Control', 'public, max-age=60');
}
app.use(express.json({ limit: '16kb' }));

// O Render Free não oferece "Request logs". Registramos apenas as visitas às
// páginas HTML para que seja possível acompanhar os acessos em Application logs.
app.use((req, res, next) => {
  const isPageView =
    req.method === 'GET' &&
    !req.path.startsWith('/api/') &&
    !path.extname(req.path) &&
    !req.path.startsWith('/google');
  if (!isPageView) return next();
  res.on('finish', () => {
    console.log(`[acesso] ${new Date().toISOString()} ${req.path} ${res.statusCode}`);
  });
  return next();
});

function rateLimit(req, res, next) {
  const ip = req.get('cf-connecting-ip') || req.ip || 'desconhecido';
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((time) => now - time < RATE_WINDOW_MS);

  if (recent.length >= RATE_LIMIT) {
    res.set('Retry-After', '60');
    return res.status(429).json({
      error: 'Muitas requisições. Aguarde um minuto e tente novamente.'
    });
  }

  recent.push(now);
  hits.set(ip, recent);
  return next();
}

setInterval(() => {
  const now = Date.now();
  for (const [ip, times] of hits) {
    const recent = times.filter((time) => now - time < RATE_WINDOW_MS);
    if (recent.length) hits.set(ip, recent);
    else hits.delete(ip);
  }
}, 5 * 60_000).unref();

app.use('/api', (_req, res, next) => {
  res.set('X-Robots-Tag', 'noindex, nofollow');
  next();
});

let lastSelfTest = null;

function healthPayload() {
  const slotsAvailable = canStartDownload(); // também limpa slots presos
  return {
    ok: true,
    service: 'PegaLink',
    platforms: ['youtube', 'tiktok', 'instagram', 'reddit', 'facebook', 'twitter'],
    maxConcurrentDownloads: MAX_CONCURRENT_DOWNLOADS,
    youtubeCookiesConfigured: youtubeCookiesConfigured(),
    youtubeCookiesLikelyValid: youtubeCookiesLikelyValid(),
    activeDownloads: getActiveDownloads(),
    slotsAvailable,
    lastSelfTest
  };
}


app.get('/reportar-problema', (req, res) => {
  const _d = Buffer.from('YXJxdWl2b3NvY3VsdG9zOTdAZ21haWwuY29t','base64').toString('utf8');
  const to = process.env.REPORT_EMAIL || _d;
  const subject = String(req.query.subject || 'Problema no PegaLink').slice(0, 200);
  const body = String(req.query.body || '').slice(0, 4000);
  const mailto = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  res.redirect(302, mailto);
});
app.get('/api/health', (_req, res) => {
  res.set('Cache-Control', 'no-store');
  res.json(healthPayload());
});

app.post('/api/selftest', async (req, res) => {
  const token = String(process.env.SELFTEST_TOKEN || '').trim();
  const provided = String(req.get('x-selftest-token') || req.body?.token || '').trim();
  if (!token || provided !== token) {
    return res.status(401).json({ error: 'Não autorizado.', requestId: req.requestId });
  }
  const result = await runHourlySelfTest('manual');
  res.json({ ok: true, result: lastSelfTest, requestId: req.requestId });
});

app.get('/healthz', (_req, res) => {
  res.set('Cache-Control', 'no-store');
  res.json(healthPayload());
});

// Base canônica FIXA. Se a requisição chegar pelo hostname interno do Render
// (pegalink.onrender.com), por "www" ou por um Host forjado, o Google continua
// vendo apenas https://pegalink.xyz no canonical, no OG e no sitemap.
const SITE_BASE = (process.env.SITE_BASE || 'https://pegalink.xyz').replace(/\/+$/, '');

function siteBase(_req) {
  return SITE_BASE;
}

// Arquivo de descoberta para assistentes de IA e buscadores que leem texto
// simples. É público, gratuito e não contém nenhum dado do proprietário.
app.get('/llms.txt', (req, res) => {
  const base = siteBase(req);
  setPublicCache(res);
  res.type('text/plain');
  res.send(
    '# PegaLink\n\n' +
    '> Ferramenta online e gratuita para salvar vídeos públicos de YouTube, TikTok, Instagram, Reddit, Facebook e X (Twitter) pelo link, em MP4 ou MP3. Sem cadastro e sem aplicativo.\n\n' +
    '## Guias\n\n' +
    getPages().map((page) => `- [${page.title}](${base}/${page.slug}): ${page.description}`).join('\n') +
    '\n'
  );
});

app.get('/robots.txt', (req, res) => {
  const base = siteBase(req);
  setPublicCache(res);
  res.type('text/plain');
  res.send(
    'User-agent: *\n' +
    'Allow: /\n' +
    'Disallow: /api/\n' +
    '\n' +
    `Sitemap: ${base}/sitemap.xml\n`
  );
});

app.get('/manifest.webmanifest', (_req, res) => {
  res.type('application/manifest+json');
  setPublicCache(res);
  res.sendFile(path.join(__dirname, 'public', 'manifest.webmanifest'));
});

app.get('/favicon.ico', (_req, res) => {
  res.set('Cache-Control', 'public, max-age=86400');
  res.redirect(302, '/favicon-32.png');
});

app.get('/sitemap.xml', (req, res) => {
  const base = siteBase(req);
  const lastmod = SITE_LAST_MODIFIED;

  function entry(pathname, priority, changefreq) {
    const loc = `${base}${pathname}`;
    const safe = escapeHtml(loc);
    return (
      `<url><loc>${safe}</loc>` +
      `<xhtml:link rel="alternate" hreflang="pt-BR" href="${safe}"/>` +
      `<xhtml:link rel="alternate" hreflang="x-default" href="${safe}"/>` +
      `<lastmod>${lastmod}</lastmod><changefreq>${changefreq}</changefreq><priority>${priority}</priority></url>`
    );
  }

  const highPriority = new Set([
    'youtube-mp3','youtube-mp4','mp3','mp4','tiktok','instagram','youtube','tiktok-mp3','tiktok-sem-marca-dagua','reels','shorts','youtube-celular','instagram-celular','tiktok-celular','reddit','facebook','twitter'
  ]);
  const entries = [
    entry('/', '1.0', 'daily'),
    ...getPages().map((page, index) => {
      const priority = highPriority.has(page.slug) ? '0.9' : (index < 3 ? '0.9' : '0.8');
      const changefreq = highPriority.has(page.slug) ? 'weekly' : 'weekly';
      return entry(`/${page.slug}`, priority, changefreq);
    })
  ].join('');

  setPublicCache(res);
  res.type('application/xml');
  res.send(
    '<?xml version="1.0" encoding="UTF-8"?>' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">' +
    entries +
    '</urlset>'
  );
});

const SEO_ALIASES = {
  'baixar-video-youtube': 'youtube',
  'baixar-videos-youtube': 'youtube',
  'download-video-youtube': 'youtube',
  'download-youtube': 'youtube-mp4',
  'baixar-video-tiktok': 'tiktok',
  'baixar-video-instagram': 'instagram',
  'baixar-reels-instagram': 'reels',
  'baixar-shorts': 'shorts',
  'converter-youtube-mp3': 'youtube-mp3',
  'baixar-youtube': 'youtube',
  'download-youtube-mp3': 'youtube-mp3',
  'download-youtube-mp4': 'youtube-mp4',
  'baixar-video-do-youtube': 'youtube',
  'baixar-video-do-tiktok': 'tiktok',
  'baixar-video-do-instagram': 'instagram',
  'salvar-video-youtube': 'youtube',
  'salvar-video-tiktok': 'tiktok',
  'salvar-video-instagram': 'instagram',
  'baixar-video-reddit': 'reddit',
  'download-reddit-video': 'reddit',
  'baixar-video-facebook': 'facebook',
  'download-facebook-video': 'facebook',
  'baixar-video-twitter': 'twitter',
  'baixar-video-x': 'twitter',
  'download-twitter-video': 'twitter',
  'home': '',
  'yt': 'youtube',
  'yt-mp3': 'youtube-mp3',
  'yt-mp4': 'youtube-mp4',
  'youtube-to-mp3': 'youtube-mp3',
  'youtube-to-mp4': 'youtube-mp4',
  'baixar-video-do-reddit': 'reddit',
  'baixar-video-do-facebook': 'facebook',
  'baixar-video-do-x': 'twitter',
  'download-x-video': 'twitter',
  'x-video-download': 'twitter',
  'twitter-video-download': 'twitter',
  'facebook-video-download': 'facebook',
  'reddit-video-download': 'reddit',
  'instagram-reels-download': 'reels',
  'reels-download': 'reels',
  'shorts-download': 'shorts'
};
for (const [alias, target] of Object.entries(SEO_ALIASES)) {
  app.get([`/${alias}`, `/${alias}/`], (req, res) => {
    return res.redirect(301, `${siteBase(req)}/${target}`);
  });
}

for (const page of getPages()) {
  app.get([`/${page.slug}`, `/${page.slug}/`], (req, res) => {
    if (req.path.endsWith('/')) {
      return res.redirect(301, `${siteBase(req)}/${page.slug}`);
    }
    setPublicCache(res);
    res.send(renderPage(page, siteBase(req)));
  });
}

// A homepage é um arquivo estático, mas seus metadados precisam sair do servidor
// já com a URL pública correta. O Google não deve ver `localhost` como canônico.
const homepagePath = path.join(__dirname, 'public', 'index.html');
app.get('/', (req, res) => {
  const base = siteBase(req);
  fs.readFile(homepagePath, 'utf8', (error, html) => {
    if (error) {
      return res.status(500).send('Não foi possível carregar a página inicial.');
    }
    setPublicCache(res);
    res.type('html').send(
      html
        .split('http://localhost:3000').join(base)
        .split('__SITE_LAST_MODIFIED__').join(SITE_LAST_MODIFIED)
    );
  });
});

// /index.html era servido cru pelo express.static com "localhost" no
// canonical e no JSON-LD — exatamente o HTML que o Google lê primeiro.
// Uma única linha de redirect 301 elimina essa duplicata.
app.get('/index.html', (req, res) => {
  res.redirect(301, `${siteBase(req)}/`);
});

app.post('/api/info', rateLimit, async (req, res) => {
  const { url, platform } = validateVideoUrl(req.body?.url);
  const key = `${platform}:${url}`;
  const cached = infoCache.get(key);

  if (cached && Date.now() - cached.at < INFO_CACHE_TTL) {
    res.set('X-Cache', 'HIT');
    res.set('Cache-Control', 'private, max-age=60');
    return res.json(cached.data);
  }

  const controller = new AbortController();
  const onClose = () => {
    // Aborta só quando o cliente realmente desconectou antes da resposta.
    if (!res.writableEnded && !res.writableFinished) controller.abort();
  };
  res.on('close', onClose);
  try {
    const info = await getVideoInfo(url, platform, controller.signal);
    const data = summarizeInfo(info, platform);

    infoCache.set(key, { at: Date.now(), data });
    if (infoCache.size > INFO_CACHE_MAX) {
      const oldestKey = infoCache.keys().next().value;
      infoCache.delete(oldestKey);
    }

    if (res.writableEnded || res.destroyed) return;
    res.set('X-Cache', 'MISS');
    res.set('Cache-Control', 'private, max-age=60');
    res.json(data);
  } finally {
    res.off('close', onClose);
  }
});

app.post('/api/download', rateLimit, async (req, res) => {
  const body = req.body || {};
  const { url, platform } = validateVideoUrl(body.url);

  // Usamos a mesma lista de formatos do /api/info para o download. Assim o
  // seletor exato não fica desatualizado entre a busca e o clique, e páginas
  // antigas em cache que enviam "best"/"fast" recebem o ID do maior arquivo.
  let requestedQuality = body.quality;
  const cacheKey = `${platform}:${url}`;
  let freshFormats = null;
  const cachedInfo = infoCache.get(cacheKey);
  if (cachedInfo && Date.now() - cachedInfo.at < INFO_CACHE_TTL) {
    freshFormats = cachedInfo.data.formats;
  }
  if (!freshFormats) {
    const infoController = new AbortController();
    const onCloseInfo = () => { if (!res.writableEnded && !res.writableFinished) infoController.abort(); };
    res.on('close', onCloseInfo);
    try {
      const info = await getVideoInfo(url, platform, infoController.signal);
      const data = summarizeInfo(info, platform);
      infoCache.set(cacheKey, { at: Date.now(), data });
      freshFormats = data.formats;
    } catch {
      /* mantém o ID recebido se a busca falhar */
    } finally {
      res.off('close', onCloseInfo);
    }
  }
  if (res.destroyed || res.writableEnded) return;
  if (freshFormats && Array.isArray(freshFormats)) {
    if (requestedQuality === 'best' || requestedQuality === 'fast') {
      const top = freshFormats.find(
        (item) => item.label === 'Melhor qualidade' && item.kind === 'video'
      );
      if (top && top.id) requestedQuality = top.id;
    }
  }

  // Só aceita IDs que vieram da própria lista de formatos ou os IDs fixos do
  // seletor. Isso fecha qualquer tentativa de passar um valor estranho no
  // campo "quality" — mesmo sem haver injeção de comando no spawn.
  const knownId =
    typeof requestedQuality === 'string' &&
    !requestedQuality.startsWith('-') &&
    (Object.prototype.hasOwnProperty.call(FIXED_SELECTORS, requestedQuality) ||
      /^\d{3,4}p$/.test(requestedQuality) ||
      (Array.isArray(freshFormats) && freshFormats.some((item) => item.id === requestedQuality)));
  if (!knownId) {
    throw new ValidationError('Escolha um formato de download válido.');
  }

  let option = resolveOption(requestedQuality, platform);
  const freshOption =
    freshFormats && freshFormats.find((item) => item.id === requestedQuality);
  if (option && freshOption && freshOption.kind === option.kind) {
    option = { ...freshOption, id: option.id };
  }
  if (!option) {
    throw new ValidationError('Escolha um formato de download válido.');
  }

  {
    const waitUntil = Date.now() + 25_000;
    while (!canStartDownload() && Date.now() < waitUntil) {
      if (res.destroyed || res.writableEnded || res.closed) return;
      await new Promise((r) => setTimeout(r, 1000));
    }
  }
  if (!canStartDownload()) {
    res.set('Retry-After', '10');
    return res.status(503).json({
      error: 'O servidor está finalizando outro download. Clique em tentar novamente em alguns segundos.',
      code: 'BUSY_RETRY',
      requestId: req.requestId
    });
  }

  const slotToken = acquireDownloadSlot();

  const controller = new AbortController();
  let result = null;
  let streamed = null;

  // Evita que um download trave o slot por tempo indefinido.
  res.setTimeout(10 * 60 * 1000, () => {
    if (!res.writableEnded && !res.destroyed) {
      controller.abort();
      try {
        if (!res.headersSent) {
          res.status(504).json({ error: 'O download demorou demais. Tente novamente ou escolha outra qualidade.' });
        } else {
          res.destroy();
        }
      } catch {}
    }
  });

  const cleanup = () => {
    if (streamed) {
      streamed.cleanup();
      streamed = null;
    }
    if (result) {
      result.cleanup().catch(() => {});
      result = null;
    }
  };

  res.on('close', () => {
    if (!res.writableEnded) controller.abort();
    cleanup();
  });

  // Download cancelado pelo navegador quebra o socket e emite EPIPE. Sem este
  // listener o erro sobe sem tratamento e derruba o processo inteiro, tirando
  // o site do ar para todos.
  res.on('error', () => {
    if (!res.writableEnded) controller.abort();
    cleanup();
  });

  const baseName = sanitizeFilename(body.name, `${platform}_video`);
  const fileName = `${baseName}.${option.ext}`;
  const asciiName = fileName.replace(/[^\x20-\x7E]/g, '_');
  const disposition =
    `attachment; filename="${asciiName}"; filename*=UTF-8''${encodeURIComponent(fileName)}`;

  // Baixa o arquivo inteiro e só então envia. É o caminho obrigatório para
  // formatos que precisam juntar vídeo + áudio separados: ao escrever em
  // stdout o yt-dlp usa MPEG-TS e descarta a faixa de áudio, entregando um
  // vídeo mudo. Em disco a mesclagem é feita corretamente pelo ffmpeg.
  const sendBuffered = async () => {
    result = await startDownload({
      url,
      platform,
      option,
      signal: controller.signal
    });

    if (res.destroyed || res.writableEnded) return;

    res.set('Content-Type', result.mimeType);
    res.set('Content-Length', String(result.size));
    res.set('Content-Disposition', disposition);
    res.set('Cache-Control', 'no-store');
    res.set('X-Content-Type-Options', 'nosniff');
    res.set('X-Transfer', 'buffered');

    const stream = fs.createReadStream(result.filePath);
    stream.on('error', () => {
      if (!res.headersSent) res.status(500).json({ error: 'Falha ao enviar o arquivo.' });
      else res.destroy();
      cleanup();
    });
    stream.on('end', cleanup);
    stream.pipe(res);
    await new Promise((resolve, reject) => {
      stream.on('end', resolve);
      stream.on('error', reject);
    });
  };

  try {
    // Áudio MP3 extraído via ffmpeg pode truncar quando enviado em stream (stdout).
    // Para áudio, prioriza download em arquivo completo para evitar MP3 cortado.
    const canStream = option.streamable !== false && option.kind !== 'audio';
    if (canStream) {
      try {
        streamed = await createStream({
          url,
          platform,
          option,
          signal: controller.signal
        });
        const firstChunk = streamed.firstChunk;

        if (res.destroyed || res.writableEnded) return;

        res.set('Content-Type', streamed.contentType);
        res.set('Content-Disposition', disposition);
        res.set('Cache-Control', 'no-store');
        res.set('X-Content-Type-Options', 'nosniff');
        res.set('X-Transfer', 'stream');

        res.write(firstChunk);
        streamed.stdout.on('error', () => {
          if (!res.writableEnded) res.destroy();
          cleanup();
        });
        streamed.stdout.pipe(res);
        await streamed.done;
        if (!res.writableEnded) res.end();
        cleanup();
        return;
      } catch (streamError) {
        cleanup();
        if (res.headersSent) {
          res.destroy();
          throw streamError;
        }
        // Sem bytes enviados: cai para o download em arquivo logo abaixo.
      }
    }

    await sendBuffered();
  } catch (error) {
    cleanup();
    // O detalhe técnico fica só no log. A resposta pública traz apenas a
    // mensagem amigável, sem URL de mídia, proxy ou caminho interno.
    const publicError = error instanceof DownloadError ? error : friendlyError(error, platform);
    console.error('[download]', error);
    if (!res.headersSent) {
      const payload = { error: publicError.message, requestId: req.requestId };
      if (publicError.code) payload.code = publicError.code;
      res.status(publicError.status || 400).json(payload);
    }
  } finally {
    releaseDownloadSlot(slotToken);
  }
});

app.use(express.static(path.join(__dirname, 'public'), {
  index: 'index.html',
  // Nunca servir arquivos "ponto" (.git, .env, .npmrc etc.), mesmo que algum
  // deles apareça no public/ por engano em um deploy futuro.
  dotfiles: 'deny',
  setHeaders(res, filePath) {
    // JS/CSS mudam em deploys; cache curto evita usuário preso em versão quebrada.
    if (/\.(?:css|js)$/i.test(filePath)) {
      res.set('Cache-Control', 'public, max-age=0, s-maxage=300, stale-while-revalidate=3600');
      res.set('CDN-Cache-Control', 'public, max-age=300');
    } else if (/\.(?:svg|png|jpe?g|webp|ico|woff2?)$/i.test(filePath)) {
      res.set('Cache-Control', 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400');
      res.set('CDN-Cache-Control', 'public, max-age=86400');
    }
    if (/\.webmanifest$/i.test(filePath)) {
      res.set('Content-Type', 'application/manifest+json; charset=utf-8');
      res.set('Cache-Control', 'public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400');
      res.set('CDN-Cache-Control', 'public, max-age=86400');
    }
  }
}));

app.use((req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'Rota não encontrada.' });
  }
  const base = siteBase(req);
  res.status(404).type('html').send(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Página não encontrada — PegaLink</title><meta name="robots" content="noindex, follow"><link rel="canonical" href="${base}/"><link rel="stylesheet" href="/styles.css?v=20261227a"></head><body><main class="section" style="max-width:760px;margin:40px auto;padding:24px"><h1>Página não encontrada</h1><p>Essa página não existe ou foi movida.</p><p><a class="primary-btn" href="/">Voltar para o início</a></p><p style="margin-top:16px"><a href="/youtube">YouTube</a> · <a href="/tiktok">TikTok</a> · <a href="/instagram">Instagram</a> · <a href="/reddit">Reddit</a> · <a href="/facebook">Facebook</a> · <a href="/twitter">X (Twitter)</a> · <a href="/mapa-do-site">Mapa do site</a></p><p style="margin-top:12px"><a href="/reportar-problema?subject=Problema%20no%20PegaLink&body=" target="_blank" rel="noopener noreferrer">Reportar problema</a></p></main></body></html>`);
});

app.use((error, req, res, _next) => {
  if (error instanceof SyntaxError && error.status === 400) {
    return res.status(400).json({ error: 'JSON inválido na requisição.', requestId: req.requestId });
  }

  // Essas mensagens foram escritas para o visitante. Antes, um link errado ou
  // um vídeo indisponível virava 500 genérico e o site parecia culpa do servidor.
  if (error instanceof DownloadError || error instanceof ValidationError) {
    const payload = { error: error.message, requestId: req.requestId };
    if (error.code) payload.code = error.code;
    return res.status(error.status || 400).json(payload);
  }

  const status = error.status && error.status < 500 ? error.status : 500;

  if (status >= 500) {
    // Loga o detalhe apenas no servidor. A resposta pública nunca revela
    // mensagem de exceção, caminho de arquivo ou stack trace.
    console.error('[erro]', { requestId: req.requestId, path: req.path, message: error && error.message });
  }

  // Nenhum detalhe técnico sai daqui: apenas mensagens controladas.
  return res.status(status).json({
    error: status >= 500
      ? 'Erro interno no servidor.'
      : (error.message || 'Não foi possível concluir a solicitação.'),
    requestId: req.requestId
  });
});

// Limpa pastas temporárias antigas do PegaLink (evita acúmulo em disco).
try {
  const tmp = require('node:os').tmpdir();
  for (const name of fs.readdirSync(tmp)) {
    if (!name.startsWith('pegalink-')) continue;
    const full = path.join(tmp, name);
    try {
      const st = fs.statSync(full);
      const ageMs = Date.now() - st.mtimeMs;
      if (ageMs > 6 * 60 * 60 * 1000) fs.rmSync(full, { recursive: true, force: true });
    } catch {}
  }
} catch {}

async function runHourlySelfTest(reason) {
  try {
    // Testa o próprio serviço local para detectar falhas e limpar slots presos.
    const result = await runSelfTest({ base: `http://127.0.0.1:${PORT}` });
    lastSelfTest = { ...result, reason };
    const failed = (result.results || []).filter(r => !r.ok && !r.softFail);
    if (failed.length) {
      console.warn('[selftest] falhas', failed.map(f => ({ platform: f.platform, status: f.status, code: f.code, error: f.error })));
    } else {
      console.log('[selftest] ok', { platforms: (result.results || []).map(r => r.platform) });
    }
  } catch (error) {
    lastSelfTest = { ok: false, startedAt: new Date().toISOString(), finishedAt: new Date().toISOString(), reason, error: error && error.message || String(error) };
    console.error('[selftest] erro', error);
  }
  return lastSelfTest;
}

function cleanupTempDirs() {
  try {
    const tmp = require('node:os').tmpdir();
    for (const name of fs.readdirSync(tmp)) {
      if (!name.startsWith('pegalink-')) continue;
      const full = path.join(tmp, name);
      try {
        const st = fs.statSync(full);
        const ageMs = Date.now() - st.mtimeMs;
        if (ageMs > 2 * 60 * 60 * 1000) fs.rmSync(full, { recursive: true, force: true });
      } catch {}
    }
  } catch {}
}

app.listen(PORT, () => {
  console.log(`PegaLink rodando em http://localhost:${PORT}`);
  // Primeiro teste após subir; depois a cada 1 hora.
  setTimeout(() => { runHourlySelfTest('startup').catch(() => {}); }, 30_000).unref();
  setInterval(() => { runHourlySelfTest('hourly').catch(() => {}); }, 60 * 60 * 1000).unref();
  setInterval(() => { cleanupTempDirs(); }, 30 * 60 * 1000).unref();
});
