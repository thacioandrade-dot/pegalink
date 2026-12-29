'use strict';

const fs = require('node:fs');
const fsp = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const youtubedl = require('youtube-dl-exec');

let ffmpegPath = null;
try {
  ffmpegPath = require('ffmpeg-static');
} catch {
  ffmpegPath = null;
}

const INFO_TIMEOUT_MS = 30_000;
const DOWNLOAD_TIMEOUT_MS = 10 * 60_000;
const MAX_CONCURRENT_DOWNLOADS = 2;
const YOUTUBE_MAX_ATTEMPTS = 6;
const YOUTUBE_TOTAL_INFO_BUDGET_MS = 75_000;
const YOUTUBE_TOTAL_DOWNLOAD_BUDGET_MS = 180_000;
const YOUTUBE_PROXY = process.env.YOUTUBE_PROXY || '';
const GENERIC_PROXY = process.env.DOWNLOAD_PROXY || process.env.HTTPS_PROXY || process.env.HTTP_PROXY || '';
let YOUTUBE_COOKIES = process.env.YOUTUBE_COOKIES || process.env.YTDLP_COOKIES || '';
const YOUTUBE_PLAYER_CLIENTS = (process.env.YOUTUBE_PLAYER_CLIENTS || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

function initYoutubeCookies() {
  const raw = process.env.YOUTUBE_COOKIES_CONTENT || process.env.YTDLP_COOKIES_CONTENT || '';
  if (!raw.trim()) return;
  try {
    const target = path.join(os.tmpdir(), 'pegalink-youtube-cookies.txt');
    let content = raw.trim();
    if (!content.includes('\t') && !content.startsWith('#')) {
      try { content = Buffer.from(content, 'base64').toString('utf8'); } catch { /* usa como texto */ }
    }
    fs.writeFileSync(target, content.endsWith('\n') ? content : content + '\n', { mode: 0o600 });
    YOUTUBE_COOKIES = target;
  } catch {
    /* sem cookies */
  }
}
initYoutubeCookies();

const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

const REFERERS = {
  youtube: 'https://www.youtube.com/',
  tiktok: 'https://www.tiktok.com/',
  instagram: 'https://www.instagram.com/',
  reddit: 'https://www.reddit.com/',
  facebook: 'https://www.facebook.com/',
  twitter: 'https://x.com/'
};

class DownloadError extends Error {
  constructor(message, detail = '') {
    super(message);
    this.name = 'DownloadError';
    // Erro amigável de vídeo/link é problema da entrada (4xx). Se fosse 502,
    // a Cloudflare substituiria o JSON pela página de erro dela e o visitante
    // veria "Bad gateway" em vez da mensagem útil.
    this.status = 400;
    this.detail = detail;
  }
}

let activeDownloads = 0;
const activeSlots = new Map(); // token -> startedAt
let slotSeq = 0;

function getActiveDownloads() { return activeDownloads; }

function canStartDownload() {
  cleanupStaleSlots();
  return activeDownloads < MAX_CONCURRENT_DOWNLOADS;
}

function cleanupStaleSlots(maxAgeMs = 11 * 60 * 1000) {
  const now = Date.now();
  for (const [token, startedAt] of activeSlots) {
    if (now - startedAt > maxAgeMs) {
      activeSlots.delete(token);
      activeDownloads = Math.max(0, activeDownloads - 1);
      console.warn('[slot] liberado slot preso', { token, ageMs: now - startedAt, activeDownloads });
    }
  }
  if (activeSlots.size === 0 && activeDownloads !== 0) activeDownloads = 0;
}

function releaseDownloadSlot(token) {
  if (token && activeSlots.has(token)) {
    activeSlots.delete(token);
    activeDownloads = Math.max(0, activeDownloads - 1);
    return;
  }
  if (!token) {
    // compat: sem token, não zera cegamente se não há slots conhecidos
    if (activeSlots.size === 0) activeDownloads = 0;
  }
}

// Mata o grupo inteiro, não só o yt-dlp: ele pode ter iniciado um ffmpeg filho
// que sobreviveria a um kill simples e continuaria usando CPU/memória.
function stopProcessGroup(child) {
  try {
    if (!child || child.exitCode !== null) return;
    if (process.platform !== 'win32' && child.pid) {
      process.kill(-child.pid, 'SIGKILL');
      return;
    }
    child.kill();
  } catch {
    try {
      child?.kill();
    } catch {
      /* processo já encerrado */
    }
  }
}

function acquireDownloadSlot() {
  cleanupStaleSlots();
  activeDownloads += 1;
  const token = `slot_${Date.now()}_${++slotSeq}`;
  activeSlots.set(token, Date.now());
  return token;
}

function baseFlags(platform) {
  const headers = [`user-agent:${USER_AGENT}`];
  if (REFERERS[platform]) headers.push(`referer:${REFERERS[platform]}`);

  const flags = {
    noWarnings: true,
    noPlaylist: true,
    // TLS é validado por padrão. A exceção existe apenas como válvula de escape
    // explícita em ambientes com proxy corporativo que faz inspeção de HTTPS.
    ...(process.env.ALLOW_INVALID_CERTIFICATES === '1' ? { noCheckCertificates: true } : {}),
    socketTimeout: 30,
    retries: 2,
    extractorRetries: 2,
    fragmentRetries: 2,
    geoBypass: true,
    addHeader: headers
  };

  // O cliente tv_embedded evita o aviso "Sign in to confirm you're not a bot"
  // em IPs de datacenter e, ao contrário de android/web, devolve os formatos
  // DASH completos (720p, 1080p etc.). Os outros clientes só oferecem 360p.
  if (platform === 'youtube') {
    flags.extractorArgs = ['youtube:player_client=tv_embedded'];
    flags.forceIpv4 = true;
    if (YOUTUBE_COOKIES && fs.existsSync(YOUTUBE_COOKIES)) {
      flags.cookies = YOUTUBE_COOKIES;
    }
  }

  // A API mobile do TikTok costuma devolver mais variações de taxa de bits do
  // que a página web. Se falhar, o yt-dlp tenta a página automaticamente.
  if (platform === 'tiktok') {
    flags.extractorArgs = ['tiktok:app_info=7352498712345678901'];
  }

  if (GENERIC_PROXY && platform !== 'youtube') {
    flags.proxy = GENERIC_PROXY;
  }

  return flags;
}

function isProxyFailure(error) {
  const raw = String(error?.stderr || error?.message || error || '').toLowerCase();
  return /proxy|socks|connection refused|could not connect|network is unreachable|tunnel/.test(raw);
}

function isClientFailure(error) {
  const raw = String(error?.stderr || error?.message || error || '').toLowerCase();
  return /not a bot|confirm you.?re|sign in|please sign in|video unavailable|page needs to be reloaded|requested format|no video formats|this helps protect our community|prove you are not a bot|http error 403|http error 429|too many requests|precondition check failed|unable to extract|nsig|signature/.test(raw);
}

async function runWithProxyFallback(url, flags, timeoutMs, signal) {
  if (!YOUTUBE_PROXY) {
    return runYtDlp(url, flags, timeoutMs, signal);
  }

  try {
    return await runYtDlp(url, { ...flags, proxy: YOUTUBE_PROXY }, timeoutMs, signal);
  } catch (error) {
    if (!isProxyFailure(error)) throw error;
    // Se o túnel WARP cair, ainda tenta a conexão direta.
    return runYtDlp(url, flags, timeoutMs, signal);
  }
}

function youtubeAttemptFlags(flags) {
  const envClients = YOUTUBE_PLAYER_CLIENTS.length
    ? YOUTUBE_PLAYER_CLIENTS.map((client) => ({ ...flags, extractorArgs: [`youtube:player_client=${client}`] }))
    : [];

  const baseNoCookies = (() => { const f = { ...flags }; delete f.cookies; return f; })();
  const withClients = (client, extra = {}) => ({ ...flags, extractorArgs: [`youtube:player_client=${client}`], ...extra });
  const noCookiesWithClients = (client, extra = {}) => ({ ...baseNoCookies, extractorArgs: [`youtube:player_client=${client}`], ...extra });

  const noExtractorArgs = (() => { const f = { ...flags }; delete f.extractorArgs; return f; })();
  const noExtractorArgsNoCookies = (() => { const f = { ...baseNoCookies }; delete f.extractorArgs; return f; })();

  const defaults = [
    flags, // tv_embedded (com cookies se houver)
    withClients('tv_embedded,android,web'),
    withClients('web,web_embedded'),
    withClients('ios,web'),
    withClients('android,web_safari'),
    withClients('mweb'),
    withClients('mediaconnect,web'),
    withClients('tv,web'),
    noExtractorArgs,
  ];

  // Fallback sem cookies (cookies podem estar expirados/invalidos).
  const noCookieFallbacks = flags.cookies ? [
    noCookiesWithClients('tv_embedded,android,web'),
    noCookiesWithClients('web,web_embedded'),
    noCookiesWithClients('ios,web'),
    noCookiesWithClients('android,web_safari'),
    noCookiesWithClients('mweb'),
    noCookiesWithClients('mediaconnect,web'),
    noCookiesWithClients('tv,web'),
    noExtractorArgsNoCookies,
  ] : [];

  const cookiesLookBad = flags.cookies && !youtubeCookiesLikelyValid();
  const all = cookiesLookBad
    ? [...envClients, ...noCookieFallbacks, ...defaults]
    : [...envClients, ...defaults, ...noCookieFallbacks];
  const seen = new Set();
  const unique = all.filter((item) => {
    const key = JSON.stringify([item.extractorArgs || null, item.forceIpv4 !== false, Boolean(item.cookies)]);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  return unique.slice(0, YOUTUBE_MAX_ATTEMPTS);
}

async function runForPlatform(url, flags, platform, timeoutMs, signal, totalBudgetMs) {
  if (platform === 'instagram') {
    const mobileUA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
    const attempts = [
      flags,
      { ...flags, addHeader: [`user-agent:${mobileUA}`, 'referer:https://www.instagram.com/'] },
      { ...flags, addHeader: [`user-agent:${USER_AGENT}`, 'referer:https://www.instagram.com/'] },
      (() => { const f = { ...flags }; delete f.addHeader; return f; })(),
      (() => { const f = { ...flags }; delete f.addHeader; delete f.proxy; return f; })(),
    ];
    let lastError = null;
    for (const attempt of attempts) {
      try {
        return await runYtDlp(url, attempt, timeoutMs, signal);
      } catch (error) {
        lastError = error;
      }
    }
    throw lastError;
  }

  if (platform === 'tiktok') {
    const attempts = [
      flags,
      (() => { const f = { ...flags }; delete f.extractorArgs; return f; })(),
      { ...flags, extractorArgs: ['tiktok:api_hostname=api22-normal-c-useast2a.tiktokv.com'] },
      (() => { const f = { ...flags }; delete f.extractorArgs; delete f.proxy; return f; })(),
    ];
    let lastError = null;
    for (const attempt of attempts) {
      try {
        return await runYtDlp(url, attempt, timeoutMs, signal);
      } catch (error) {
        lastError = error;
      }
    }
    throw lastError;
  }

  if (platform === 'facebook') {
    const attempts = [
      flags,
      (() => { const f = { ...flags }; delete f.addHeader; return f; })(),
      (() => { const f = { ...flags }; delete f.proxy; return f; })(),
    ];
    let lastError = null;
    for (const attempt of attempts) {
      try {
        return await runYtDlp(url, attempt, timeoutMs, signal);
      } catch (error) {
        lastError = error;
      }
    }
    throw lastError;
  }

  if (platform === 'reddit') {
    const mobileUA = 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36';
    const candidates = [url];
    try {
      const u = new URL(url);
      if (u.hostname === 'www.reddit.com') {
        const old = new URL(url); old.hostname = 'old.reddit.com'; candidates.push(old.toString());
        const m = new URL(url); m.hostname = 'm.reddit.com'; candidates.push(m.toString());
      } else if (u.hostname === 'old.reddit.com' || u.hostname === 'm.reddit.com') {
        const www = new URL(url); www.hostname = 'www.reddit.com'; candidates.push(www.toString());
      }
    } catch {}
    const attempts = [
      flags,
      { ...flags, addHeader: [`user-agent:${mobileUA}`, 'referer:https://www.reddit.com/'] },
      { ...flags, addHeader: [`user-agent:${USER_AGENT}`, 'referer:https://old.reddit.com/'] },
      { ...flags, addHeader: [`user-agent:${mobileUA}`, 'referer:https://old.reddit.com/'] },
      (() => { const f = { ...flags }; delete f.addHeader; return f; })(),
      (() => { const f = { ...flags }; delete f.addHeader; delete f.proxy; return f; })(),
      (() => { const f = { ...flags }; delete f.proxy; return f; })(),
    ];
    let lastError = null;
    for (const candidate of candidates) {
      for (const attempt of attempts) {
        try {
          return await runYtDlp(candidate, attempt, timeoutMs, signal);
        } catch (error) {
          lastError = error;
          if (!isClientFailure(error) && !isProxyFailure(error)) throw error;
        }
      }
    }
    throw lastError;
  }

  if (platform === 'twitter') {
    const attempts = [
      flags,
      (() => { const f = { ...flags }; delete f.addHeader; return f; })(),
      (() => { const f = { ...flags }; delete f.proxy; return f; })(),
    ];
    let lastError = null;
    for (const attempt of attempts) {
      try {
        return await runYtDlp(url, attempt, timeoutMs, signal);
      } catch (error) {
        lastError = error;
        if (!isClientFailure(error) && !isProxyFailure(error)) throw error;
      }
    }
    throw lastError;
  }

  if (platform !== 'youtube') {
    const attempts = [
      flags,
      (() => { const f = { ...flags }; delete f.addHeader; return f; })(),
      (() => { const f = { ...flags }; delete f.proxy; return f; })(),
    ];
    let lastError = null;
    for (const attempt of attempts) {
      try {
        return await runYtDlp(url, attempt, timeoutMs, signal);
      } catch (error) {
        lastError = error;
        if (!isClientFailure(error) && !isProxyFailure(error)) throw error;
      }
    }
    throw lastError;
  }

  // Tenta clientes em ordem. Se o YouTube bloquear como bot, tenta combinações
  // alternativas automaticamente. YOUTUBE_PLAYER_CLIENTS pode forçar clientes.
  const attempts = youtubeAttemptFlags(flags);
  const startedAt = Date.now();
  const budget = Number(totalBudgetMs) > 0
    ? Number(totalBudgetMs)
    : (timeoutMs <= INFO_TIMEOUT_MS ? YOUTUBE_TOTAL_INFO_BUDGET_MS : YOUTUBE_TOTAL_DOWNLOAD_BUDGET_MS);

  let lastError = null;
  for (let i = 0; i < attempts.length; i += 1) {
    const elapsed = Date.now() - startedAt;
    const remaining = budget - elapsed;
    if (remaining < 8000) {
      if (lastError) throw lastError;
      throw new Error('Tempo limite excedido');
    }
    const attemptTimeout = Math.min(timeoutMs, remaining);
    try {
      return await runWithProxyFallback(url, attempts[i], attemptTimeout, signal);
    } catch (error) {
      lastError = error;
      const canRetry = isClientFailure(error) || isProxyFailure(error);
      if (!canRetry || i === attempts.length - 1) throw error;
    }
  }

  throw lastError || new Error('Não foi possível acessar o vídeo do YouTube.');
}

function cleanDetail(error) {
  const raw = typeof error === 'string'
    ? error
    : String(error?.stderr || error?.message || error || 'Erro desconhecido');
  const firstLines = raw
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(-3)
    .join(' ');

  return firstLines
    .replace(/[A-Za-z]:\\[^\s"']+/g, '[caminho]')
    .replace(/\/[\w.\-/]+(?:\s|$)/g, '[caminho] ')
    .slice(0, 350);
}

function friendlyError(error, platform) {
  const raw = String(error?.stderr || error?.message || error || '').toLowerCase();
  const detail = cleanDetail(error);

  // A ordem importa: um bloqueio do YouTube também pode gerar "unable to
  // extract". As causas específicas vêm antes das mensagens genéricas.
  if (/not a bot|confirm you.?re|bot check|cookies-from-browser|this helps protect our community|prove you are not a bot|sign in to confirm/.test(raw)) {
    if (platform === 'youtube') {
      const configured = youtubeCookiesConfigured();
      const likelyValid = youtubeCookiesLikelyValid();
      const msg = (configured && !likelyValid)
        ? 'O YouTube bloqueou este acesso como bot. Os cookies do YouTube configurados no servidor parecem inválidos/incompletos. Exporte um cookies.txt (Netscape) novo da sessão logada no YouTube e atualize YOUTUBE_COOKIES_CONTENT no Render.'
        : (configured
          ? 'O YouTube bloqueou este acesso como bot mesmo com cookies configurados. Os cookies podem ter expirado — exporte um cookies.txt novo da sessão logada no YouTube e atualize YOUTUBE_COOKIES_CONTENT no Render.'
          : 'O YouTube bloqueou este acesso como bot. Tente novamente em instantes. Se persistir, o servidor precisa de cookies válidos do YouTube (YOUTUBE_COOKIES_CONTENT no Render).');
      const err = new DownloadError(msg, detail);
      err.code = 'YOUTUBE_BOT_BLOCK';
      return err;
    }
    const err = new DownloadError('A plataforma bloqueou este acesso temporariamente. Tente novamente em instantes ou use outro link público.', detail);
    err.code = 'PLATFORM_BOT_BLOCK';
    return err;
  }
  if (/http error 429|too many requests|rate-limit|rate limit/.test(raw)) {
    if (platform === 'youtube') {
      const err = new DownloadError('O YouTube limitou temporariamente as requisições deste servidor (rate limit). Tente novamente em alguns minutos.', detail);
      err.code = 'YOUTUBE_RATE_LIMIT';
      return err;
    }
    const err = new DownloadError('A plataforma limitou temporariamente as requisições (rate limit). Tente novamente em alguns minutos.', detail);
    err.code = 'PLATFORM_RATE_LIMIT';
    return err;
  }
  if (/http error 403|forbidden/.test(raw)) {
    if (platform === 'youtube') {
      const err = new DownloadError('O YouTube recusou o acesso a este vídeo neste momento (403). Tente novamente em instantes; se persistir, atualize os cookies do YouTube no servidor.', detail);
      err.code = 'YOUTUBE_FORBIDDEN';
      return err;
    }
    const err = new DownloadError('A plataforma recusou o acesso temporariamente (403). Tente novamente em instantes ou use outro link.', detail);
    err.code = 'PLATFORM_FORBIDDEN';
    return err;
  }
  if (/private|members.only|followers.only/.test(raw)) {
    return new DownloadError('Esse conteúdo é privado ou restrito a seguidores. Use um link público.', detail);
  }
  if (/age[- ]restricted|age verification|confirm your age|inappropriate for some users/.test(raw)) {
    return new DownloadError('Esse conteúdo tem restrição de idade/login e não pode ser baixado sem acesso autorizado.', detail);
  }
  if (/sign in|log in|login required|authentication required|cookies are required/.test(raw)) {
    return new DownloadError('Este vídeo parece exigir login. Vídeos públicos funcionam melhor.', detail);
  }
  if (/private|privado/.test(raw)) {
    return new DownloadError('Este vídeo é privado ou não está disponível publicamente.', detail);
  }
  if (/geo[- ]restrict|not available in your country|region/.test(raw)) {
    return new DownloadError('Esse conteúdo não está disponível nesta região/servidor.', detail);
  }
  if (/blocked|bloque/.test(raw)) {
    return new DownloadError('A plataforma bloqueou o acesso a partir deste IP. Tente outra rede (por exemplo, seu celular no 4G/5G).', detail);
  }
  if (/timeout|timed out|tempo limite/.test(raw)) {
    return new DownloadError('O serviço demorou demais para responder. Tente novamente.', detail);
  }
  // URL aceita no formulário, mas o extrator não reconheceu um vídeo nela.
  if (/unsupported url|unable to extract|invalid url|not a valid url/.test(raw)) {
    return new DownloadError('Não encontramos um vídeo nesse link. Confira se a URL está correta.', detail);
  }
  // Vem antes de "not available": "requested format is not available" fala do
  // formato, não do vídeo.
  if (/requested format|no video formats/.test(raw)) {
    return new DownloadError('Essa qualidade não está disponível para este vídeo. Tente outra opção da lista.', detail);
  }
  if (/unavailable|removed|not available|deleted|gone/.test(raw)) {
    return new DownloadError('O vídeo não está mais disponível.', detail);
  }

  if (platform === 'instagram') {
    return new DownloadError('Não foi possível ler este vídeo do Instagram agora. O link pode estar correto, mas o Instagram bloqueou temporariamente o servidor. Tente novamente em alguns minutos ou use outro link.', detail);
  }
  return new DownloadError('Não foi possível ler este vídeo. Confira se o link está correto e se o vídeo é público.', detail);
}

function isRecoverableFormatError(error) {
  const raw = String(error?.stderr || error?.message || error || '').toLowerCase();
  if (/requested format|no video formats/.test(raw)) {
    return true;
  }
  if (/not a bot|confirm you.re|unavailable|removed|deleted|private|sign in|log in|login|authentication|blocked|age|restricted|timeout|tempo limite|unsupported url|unable to extract|invalid url|not a valid url/.test(raw)) {
    return false;
  }
  return true;
}

async function runYtDlp(url, flags, timeoutMs, signal) {
  const subprocess = youtubedl.exec(url, flags, {
    detached: process.platform !== 'win32'
  });
  let timer;
  let abortHandler;

  const stop = () => stopProcessGroup(subprocess);

  const timeoutPromise = new Promise((_, reject) => {
    timer = setTimeout(() => {
      stop();
      reject(new Error('Tempo limite excedido'));
    }, timeoutMs);
  });

  const abortPromise = new Promise((_, reject) => {
    if (!signal) return;
    if (signal.aborted) {
      stop();
      reject(new Error('Operação cancelada'));
      return;
    }
    abortHandler = () => {
      stop();
      reject(new Error('Operação cancelada'));
    };
    signal.addEventListener('abort', abortHandler, { once: true });
  });

  try {
    const child = await Promise.race([subprocess, timeoutPromise, abortPromise]);

    // tinyspawn expõe o stdout já acumulado através do getter `stdout`.
    const stdout = child.stdout;
    if (typeof stdout === 'string' && stdout.trimStart().startsWith('{')) {
      return JSON.parse(stdout);
    }
    return stdout;
  } finally {
    clearTimeout(timer);
    if (signal && abortHandler) signal.removeEventListener('abort', abortHandler);
  }
}

async function getVideoInfo(url, platform, signal) {
  try {
    const info = await runForPlatform(
      url,
      {
        ...baseFlags(platform),
        dumpSingleJson: true,
        skipDownload: true
      },
      platform,
      INFO_TIMEOUT_MS,
      signal
    );

    if (!info || typeof info !== 'object') {
      throw new Error('Resposta inválida do extrator');
    }
    return info;
  } catch (error) {
    if (signal && signal.aborted) {
      const err = new DownloadError('A busca foi cancelada.');
      err.status = 499;
      throw err;
    }
    throw friendlyError(error, platform);
  }
}

async function findOutputFile(directory, base) {
  const entries = await fsp.readdir(directory);
  const candidates = entries
    .filter((name) => name.startsWith(base))
    .filter((name) => !/\.(part|ytdl|frag)$/i.test(name))
    .map((name) => path.join(directory, name));

  const stats = await Promise.all(
    candidates.map(async (filePath) => {
      try {
        const stat = await fsp.stat(filePath);
        return { filePath, size: stat.size };
      } catch {
        return null;
      }
    })
  );

  const valid = stats.filter((item) => item && item.size > 0);
  if (!valid.length) throw new DownloadError('O download terminou, mas o arquivo não foi encontrado.');

  // O arquivo final mesclado tem exatamente o nome base. As partes baixadas
  // pelo yt-dlp usam "<base>.f<id>.<ext>"; se a mesclagem falhar, elas não
  // podem ser escolhidas no lugar do vídeo completo (ficariam sem áudio).
  const exact = valid.find((item) => path.parse(item.filePath).name === base);
  const preferred = exact || valid.find((item) => /\.(mp4|mp3|webm|m4a)$/i.test(item.filePath));
  const chosen = preferred || valid.sort((a, b) => b.size - a.size)[0];

  return chosen.filePath;
}

function mimeFromPath(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.mp3') return 'audio/mpeg';
  if (ext === '.m4a') return 'audio/mp4';
  if (ext === '.webm') return 'video/webm';
  return 'video/mp4';
}

async function startDownload({ url, platform, option, signal }) {
  const directory = await fsp.mkdtemp(path.join(os.tmpdir(), 'pegalink-'));
  const base = randomUUID();

  try {
    const outputTemplate = path.join(directory, base);
    const selectors = [option.selector, ...(option.fallbacks || [])];
    let lastError = null;

    for (const selector of selectors) {
      if (signal && signal.aborted) throw new Error('Operação cancelada');
      // Remove arquivos de uma tentativa anterior para não escolher o errado.
      const leftovers = await fsp.readdir(directory).catch(() => []);
      await Promise.all(
        leftovers.map((name) => fsp.rm(path.join(directory, name), { recursive: true, force: true }).catch(() => {}))
      );

      const flags = {
        ...baseFlags(platform),
        output: outputTemplate,
        format: selector
      };

      if (ffmpegPath && fs.existsSync(ffmpegPath)) {
        flags.ffmpegLocation = ffmpegPath;
      }

      if (option.kind === 'audio') {
        flags.extractAudio = true;
        flags.audioFormat = 'mp3';
        flags.audioQuality = '0';
      } else {
        flags.mergeOutputFormat = 'mp4';
        // Quando a fonte vem em HEVC/VP9/AV1, converte para H.264+AAC para abrir
        // em qualquer aparelho/player sem precisar de VLC/codec extra.
        if (option.transcodeH264) {
          flags.postprocessorArgs = ['ffmpeg:-c:v libx264 -preset veryfast -crf 23 -c:a aac -b:a 192k -movflags +faststart'];
        } else if (option.mergeAudioAac) {
          // Sem recomprimir o vídeo, converte o áudio para AAC para o MP4 abrir
          // em mais players. Necessário quando o áudio vem separado.
          flags.postprocessorArgs = ['ffmpeg:-c:a aac -b:a 192k'];
        }
      }

      try {
        await runForPlatform(url, flags, platform, DOWNLOAD_TIMEOUT_MS, signal);
        const filePath = await findOutputFile(directory, base);
        const stat = await fsp.stat(filePath);

        return {
          filePath,
          mimeType: mimeFromPath(filePath),
          size: stat.size,
          cleanup: async () => {
            await fsp.rm(directory, { recursive: true, force: true });
          }
        };
      } catch (error) {
        // Se a conversão para H.264 falhar (ex.: ffmpeg sem libx264), tenta
        // uma vez sem transcodificar para não deixar o usuário sem download.
        if (option.transcodeH264 && flags.postprocessorArgs) {
          try {
            const plainFlags = { ...flags };
            delete plainFlags.postprocessorArgs;
            if (option.mergeAudioAac) {
              plainFlags.postprocessorArgs = ['ffmpeg:-c:a aac -b:a 192k'];
            }
            await runForPlatform(url, plainFlags, platform, DOWNLOAD_TIMEOUT_MS, signal);
            const filePath = await findOutputFile(directory, base);
            const stat = await fsp.stat(filePath);
            return {
              filePath,
              mimeType: mimeFromPath(filePath),
              size: stat.size,
              cleanup: async () => {
                await fsp.rm(directory, { recursive: true, force: true });
              }
            };
          } catch (fallbackError) {
            lastError = fallbackError;
          }
        } else {
          lastError = error;
        }
        if (!isRecoverableFormatError(lastError || error)) break;
      }
    }

    throw lastError || new DownloadError('Não foi possível baixar este vídeo.');
  } catch (error) {
    await fsp.rm(directory, { recursive: true, force: true }).catch(() => {});
    throw error instanceof DownloadError ? error : friendlyError(error, platform);
  }
}

function youtubeCookiesConfigured() {
  return Boolean((YOUTUBE_COOKIES && fs.existsSync(YOUTUBE_COOKIES)) || String(process.env.YOUTUBE_COOKIES_CONTENT || process.env.YTDLP_COOKIES_CONTENT || '').trim());
}

function youtubeCookiesLikelyValid() {
  try {
    const raw = String(process.env.YOUTUBE_COOKIES_CONTENT || process.env.YTDLP_COOKIES_CONTENT || '');
    const hasEnv = raw.trim().length > 0;
    const file = YOUTUBE_COOKIES && fs.existsSync(YOUTUBE_COOKIES) ? fs.readFileSync(YOUTUBE_COOKIES, 'utf8') : '';
    const content = (file || raw).trim();
    if (!content) return false;
    // Netscape cookies.txt geralmente tem header e várias linhas com TABs.
    const lines = content.split(/\r?\n/).filter((l) => l && !l.startsWith('#'));
    const hasTabs = lines.some((l) => l.includes('\t'));
    const looksLikeNetscape = content.length >= 200 && lines.length >= 2 && (hasTabs || content.includes('Netscape HTTP Cookie File'));
    if (!looksLikeNetscape) return false;
    // Heurística: cookies válidos do YouTube costumam ter domínios google/youtube e nomes comuns.
    const lower = content.toLowerCase();
    const hasYoutubeDomain = lower.includes('youtube.com') || lower.includes('google.com');
    const hasAuthHints = /(\ssid\s|\sapisid\s|\ssapisid\s|\s__secure-|\slogin_info\s|\spsid\s|\spref\s)/i.test(content);
    return hasYoutubeDomain && (hasAuthHints || lines.length >= 10);
  } catch {
    return false;
  }
}

module.exports = {
  DownloadError,
  friendlyError,
  stopProcessGroup,
  baseFlags,
  YOUTUBE_PROXY,
  youtubeCookiesConfigured,
  youtubeCookiesLikelyValid,
  getVideoInfo,
  startDownload,
  canStartDownload,
  acquireDownloadSlot,
  releaseDownloadSlot,
  MAX_CONCURRENT_DOWNLOADS,
  getActiveDownloads
};
