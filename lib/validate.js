'use strict';

const MAX_URL_LENGTH = 2048;

const PLATFORMS = {
  youtube: {
    name: 'YouTube',
    hosts: new Set([
      'youtube.com',
      'www.youtube.com',
      'm.youtube.com',
      'music.youtube.com',
      'www.youtube-nocookie.com',
      'youtube-nocookie.com',
      'youtu.be',
      'www.youtu.be'
    ])
  },
  tiktok: {
    name: 'TikTok',
    hosts: new Set([
      'tiktok.com',
      'www.tiktok.com',
      'm.tiktok.com',
      'vm.tiktok.com',
      'vt.tiktok.com'
    ])
  },
  instagram: {
    name: 'Instagram',
    hosts: new Set([
      'instagram.com',
      'www.instagram.com',
      'm.instagram.com',
      'instagr.am',
      'www.instagr.am'
    ])
  },
  reddit: {
    name: 'Reddit',
    hosts: new Set([
      'reddit.com',
      'www.reddit.com',
      'm.reddit.com',
      'old.reddit.com',
      'new.reddit.com',
      'redd.it',
      'www.redd.it',
      'v.redd.it'
    ])
  },
  facebook: {
    name: 'Facebook',
    hosts: new Set([
      'facebook.com',
      'www.facebook.com',
      'm.facebook.com',
      'web.facebook.com',
      'fb.watch',
      'www.fb.watch'
    ])
  },
  twitter: {
    name: 'X (Twitter)',
    hosts: new Set([
      'twitter.com',
      'www.twitter.com',
      'mobile.twitter.com',
      'x.com',
      'www.x.com'
    ])
  }
};

class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ValidationError';
    this.status = 400;
  }
}

function detectPlatform(urlString) {
  let parsed;
  try {
    parsed = new URL(urlString);
  } catch {
    return null;
  }

  const host = parsed.hostname.toLowerCase();
  for (const [key, platform] of Object.entries(PLATFORMS)) {
    if (platform.hosts.has(host)) return key;
  }
  return null;
}

function validateVideoUrl(rawUrl) {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) {
    throw new ValidationError('Cole uma URL válida.');
  }

  const trimmed = rawUrl.trim();
  if (trimmed.length > MAX_URL_LENGTH) {
    throw new ValidationError('Essa URL é longa demais.');
  }

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new ValidationError('Não consegui ler essa URL. Confira se ela está completa.');
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new ValidationError('Use um link que comece com http:// ou https://.');
  }

  if (parsed.username || parsed.password) {
    throw new ValidationError('Links com usuário ou senha não são aceitos.');
  }

  if (parsed.port && parsed.port !== '80' && parsed.port !== '443') {
    throw new ValidationError('Portas personalizadas não são aceitas.');
  }

  const platform = detectPlatform(parsed.toString());
  if (!platform) {
    throw new ValidationError('Só aceitamos links de YouTube, TikTok, Instagram, Reddit, Facebook e X (Twitter).');
  }

  if (platform === 'instagram') {
    const clean = new URL(parsed.toString());
    for (const k of ['igsh','igshid','utm_source','utm_medium','utm_campaign','utm_term','utm_content', 'img_index']) clean.searchParams.delete(k);
    // Normaliza host para www.instagram.com (mais estável para extração).
    clean.hostname = 'www.instagram.com';
    // Mantém caminhos /p/, /reel/, /reels/, /tv/; remove barra final duplicada.
    clean.pathname = clean.pathname.replace(/\/+$/, '') || '/';
    return { url: clean.toString(), platform };
  }

  if (platform === 'tiktok') {
    const clean = new URL(parsed.toString());
    for (const k of ['is_from_webapp','sender_device','web_id','utm_source','utm_medium','utm_campaign','utm_term','utm_content']) clean.searchParams.delete(k);
    return { url: clean.toString(), platform };
  }

  if (platform === 'facebook') {
    const clean = new URL(parsed.toString());
    for (const k of ['utm_source','utm_medium','utm_campaign','utm_term','utm_content','mibextid']) clean.searchParams.delete(k);
    if (clean.hostname.toLowerCase() === 'm.facebook.com') clean.hostname = 'www.facebook.com';
    return { url: clean.toString(), platform };
  }

  if (platform === 'reddit') {
    const clean = new URL(parsed.toString());
    for (const k of ['utm_source','utm_medium','utm_campaign','utm_term','utm_content','utm_name','share_id','context','rdt']) clean.searchParams.delete(k);
    const host = clean.hostname.toLowerCase();
    if (host === 'm.reddit.com' || host === 'old.reddit.com' || host === 'new.reddit.com') clean.hostname = 'www.reddit.com';
    // redd.it short links are kept as-is (they redirect); v.redd.it kept.
    return { url: clean.toString(), platform };
  }

  if (platform === 'twitter') {
    const clean = new URL(parsed.toString());
    for (const k of ['s','t','utm_source','utm_medium','utm_campaign','utm_term','utm_content']) clean.searchParams.delete(k);
    const host = clean.hostname.toLowerCase();
    if (host === 'twitter.com' || host === 'www.twitter.com' || host === 'mobile.twitter.com') clean.hostname = 'x.com';
    return { url: clean.toString(), platform };
  }

  if (platform === 'youtube') {
    const host = parsed.hostname.toLowerCase();
    const path = parsed.pathname.toLowerCase();
    const isShort = host === 'youtu.be' || host === 'www.youtu.be';
    const hasVideoId = parsed.searchParams.get('v');
    const isVideoPath = /^\/(watch|shorts\/|embed\/|live\/)/.test(path);
    const isPlaylistPage = path === '/playlist';
    const isFeedOrChannel = /^\/(feed|channel|c|user|@|results|browse)/.test(path);

    if (isPlaylistPage || isFeedOrChannel) {
      throw new ValidationError('Esse link parece ser de playlist/canal/álbum. Cole o link de um vídeo específico do YouTube (não de playlist).');
    }
    // music.youtube.com playlist-style links without v= are usually albums/playlists
    if (!isShort && !hasVideoId && !isVideoPath) {
      throw new ValidationError('Cole o link de um vídeo específico do YouTube. Links de álbum/playlist/canal podem não carregar.');
    }

    // Normaliza URL para reduzir variantes que confundem extração/cache.
    const clean = new URL(parsed.toString());
    // remove trackers comuns
    for (const k of ['si', 'feature', 'pp', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content']) clean.searchParams.delete(k);
    // se tem v=, mantém só parâmetros essenciais
    if (clean.searchParams.get('v')) {
      const v = clean.searchParams.get('v');
      const t = clean.searchParams.get('t') || clean.searchParams.get('start');
      clean.search = '';
      clean.searchParams.set('v', v);
      if (t) clean.searchParams.set('t', t);
      // mantém list? não, pois usamos noPlaylist e playlist causa confusão; usuário quer vídeo específico
    }
    // youtu.be/<id>
    if (isShort) {
      const id = clean.pathname.replace(/^\/+/, '').split('/')[0];
      if (id) {
        clean.pathname = '/' + id;
      }
    }
    return { url: clean.toString(), platform };
  }

  return { url: parsed.toString(), platform };
}

function sanitizeFilename(name, fallback = 'video') {
  const cleaned = String(name || '')
    .replace(/[<>:"/\\|?*\u0000-\u001F]/g, '_')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 90);

  return cleaned || fallback;
}

module.exports = {
  ValidationError,
  detectPlatform,
  validateVideoUrl,
  sanitizeFilename,
  PLATFORMS
};
