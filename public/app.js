'use strict';

(function setSeoUrls() {
  const origin = window.location.origin;
  const url = origin + window.location.pathname;
  const image = origin + '/og-image.png';
  const canonical = document.getElementById('canonical-link');
  const ogUrl = document.getElementById('og-url');
  const ogImage = document.getElementById('og-image');
  const twitterImage = document.getElementById('twitter-image');
  if (canonical) canonical.href = url;
  if (ogUrl) ogUrl.content = url;
  if (ogImage) ogImage.content = image;
  if (twitterImage) twitterImage.content = image;
  for (const id of ['hreflang-pt', 'hreflang-x']) {
    const alternate = document.getElementById(id);
    if (alternate) alternate.href = url;
  }
  const structuredData = document.querySelector('script[type="application/ld+json"]');
  if (structuredData) {
    try {
      const data = structuredData.textContent.replace(/http:\/\/localhost:3000/g, origin);
      structuredData.textContent = data;
    } catch (_) {
      // Mantém os dados estáticos se não for possível atualizar.
    }
  }
})();

// Acessibilidade: iframes injetados por terceiros (ex.: anúncios) podem vir sem
// `title`. Acrescenta um título genérico sem alterar nem desativar a publicidade.
(function addIframeTitles() {
  const fix = () => {
    document.querySelectorAll('iframe:not([title])').forEach((frame) => {
      frame.setAttribute('title', 'Conteúdo incorporado');
    });
  };
  fix();
  if ('MutationObserver' in window) {
    new MutationObserver(fix).observe(document.documentElement, { childList: true, subtree: true });
  }
})();

const form = document.getElementById('url-form');
const input = document.getElementById('video-url');
const pasteBtn = document.getElementById('paste-btn');
const clearBtn = document.getElementById('clear-btn');
const searchBtn = document.getElementById('search-btn');
const chip = document.getElementById('platform-chip');
const errorBox = document.getElementById('form-error');
const formReportLink = document.getElementById('form-report-link');

const resultSection = document.getElementById('resultado');
const thumb = document.getElementById('result-thumb');
const resultPlatform = document.getElementById('result-platform');
const resultTitle = document.getElementById('result-title');
const resultMeta = document.getElementById('result-meta');
const formatsGrid = document.getElementById('formats');
const newSearchBtn = document.getElementById('new-search');

const panel = document.getElementById('download-panel');
const downloadStatus = document.getElementById('download-status');
const downloadPercent = document.getElementById('download-percent');
const downloadSep = document.getElementById('download-sep');
const downloadTotal = document.getElementById('download-total');
const progressBar = document.getElementById('progress-bar');
const progressTrack = document.getElementById('progress-track');
const downloadDetail = document.getElementById('download-detail');
const resultNotice = document.getElementById('result-notice');
const downloadActions = document.getElementById('download-actions');
const retryDownloadBtn = document.getElementById('retry-download-btn');
const goTopBtn = document.getElementById('go-top-btn');
const reloadSiteBtn = document.getElementById('reload-site-btn');
let lastDownloadOption = null;
let lastDownloadButton = null;

const searchProgress = document.getElementById('search-progress');
const searchProgressBar = document.getElementById('search-progress-bar');
const searchProgressText = document.getElementById('search-progress-text');

const PLATFORM_LABELS = {
  youtube: 'YouTube',
  tiktok: 'TikTok',
  instagram: 'Instagram',
  reddit: 'Reddit',
  facebook: 'Facebook',
  twitter: 'X (Twitter)'
};

const HOSTS = {
  youtube: ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtu.be', 'www.youtu.be', 'youtube-nocookie.com', 'www.youtube-nocookie.com'],
  tiktok: ['tiktok.com', 'www.tiktok.com', 'm.tiktok.com', 'vm.tiktok.com', 'vt.tiktok.com'],
  instagram: ['instagram.com', 'www.instagram.com', 'm.instagram.com', 'instagr.am', 'www.instagr.am'],
  reddit: ['reddit.com', 'www.reddit.com', 'm.reddit.com', 'old.reddit.com', 'new.reddit.com', 'redd.it', 'www.redd.it', 'v.redd.it'],
  facebook: ['facebook.com', 'www.facebook.com', 'm.facebook.com', 'web.facebook.com', 'fb.watch', 'www.fb.watch'],
  twitter: ['twitter.com', 'www.twitter.com', 'mobile.twitter.com', 'x.com', 'www.x.com']
};

let currentVideo = null;
let autoSearchTimer = null;
let searchProgressFrame = null;
let downloadAnimFrame = null;
let downloadDisplay = 0;
let downloadTarget = 0;

// Cache local da sessão: repetir a mesma URL não espera nem o info do servidor.
// O servidor também mantém cache por 10 minutos; este aqui evita a ida e volta.
const infoMemory = new Map();
const INFO_MEMORY_MAX = 20;

function detectPlatform(value) {
  try {
    const host = new URL(value).hostname.toLowerCase();
    for (const [key, hosts] of Object.entries(HOSTS)) {
      if (hosts.includes(host)) return key;
    }
  } catch {
    /* URL incompleta enquanto digita */
  }
  return null;
}

function extractUrl(text) {
  const raw = String(text || '').trim();
  const match = raw.match(/https?:\/\/[^\s<>"']+/i);
  if (!match) return raw;
  return match[0].replace(/[.,!?;:)\]}]+$/, '');
}

function isAcceptedLink(value) {
  const text = String(value || '').trim();
  if (!text) return false;
  try {
    new URL(text);
    return detectPlatform(text) !== null;
  } catch {
    return false;
  }
}

function clearAutoSearch() {
  if (autoSearchTimer) {
    clearTimeout(autoSearchTimer);
    autoSearchTimer = null;
  }
}

function scheduleAutoSearch(delay = 150) {
  clearAutoSearch();
  if (!isAcceptedLink(input.value)) return;
  if (searchBtn.disabled) return;
  autoSearchTimer = setTimeout(() => {
    autoSearchTimer = null;
    if (isAcceptedLink(input.value) && !searchBtn.disabled) {
      form.requestSubmit();
    }
  }, delay);
}

function applyPastedText(text) {
  input.value = extractUrl(text);
  input.dispatchEvent(new Event('input'));
  if (!input.value) return;
  if (!isAcceptedLink(input.value)) {
    showError('Esse texto não parece um link. Cole uma URL do YouTube, TikTok, Instagram, Reddit, Facebook ou X (Twitter).');
    return;
  }
  if (!searchBtn.disabled) startSearchProgress();
  scheduleAutoSearch();
}

function showError(message, detail, requestId) {
  const text = String(message || '').trim();
  const extra = String(detail || '').trim();
  const rid = String(requestId || '').trim();
  const base = extra && extra.toLowerCase() !== text.toLowerCase() ? `${text} (${extra})` : text;
  errorBox.textContent = rid ? `${base} (ID: ${rid})` : base;
  errorBox.hidden = false;
  input.setAttribute('aria-invalid', 'true');
  if (formReportLink) {
    const body = `Link do video: ${input.value || ''}\nErro: ${text}\nRequestId: ${rid}\n`;
    formReportLink.href = `https://github.com/thacioandrade-dot/pegalink/issues/new?title=${encodeURIComponent('Problema no download')}&body=${encodeURIComponent(body)}`;
    formReportLink.hidden = false;
  }
}

function clearError() {
  errorBox.textContent = '';
  errorBox.hidden = true;
  input.removeAttribute('aria-invalid');
  if (formReportLink) formReportLink.hidden = true;
}

function setLoading(loading) {
  searchBtn.classList.toggle('is-loading', loading);
  searchBtn.disabled = loading;
  searchBtn.setAttribute('aria-busy', String(loading));
}

// Barrinha curta durante a busca: enche em 5s e depois fica cheia enquanto a
// resposta termina de chegar. Não atrasa o resultado — some assim que ele aparece.
function clearSearchProgress() {
  if (searchProgressFrame) cancelAnimationFrame(searchProgressFrame);
  searchProgressFrame = null;
  searchProgress.hidden = true;
  searchProgress.classList.remove('is-waiting');
  searchProgressBar.style.width = '0%';
  searchProgressText.textContent = '';
}

function startSearchProgress() {
  if (!searchProgress.hidden) return;
  clearSearchProgress();
  searchProgress.hidden = false;
  searchProgressText.textContent = 'Buscando vídeo…';
  const startedAt = performance.now();
  const tick = (now) => {
    const percent = Math.min(100, ((now - startedAt) / 5000) * 100);
    searchProgressBar.style.width = `${percent}%`;
    if (percent >= 100) {
      searchProgressText.textContent = 'Quase lá…';
      searchProgress.classList.add('is-waiting');
      searchProgressFrame = null;
      return;
    }
    searchProgressFrame = requestAnimationFrame(tick);
  };
  searchProgressFrame = requestAnimationFrame(tick);
}

// A barra de download cresce suavemente até 99% e só chega a 100% quando o
// arquivo realmente termina. Quando o servidor informa Content-Length, ela
// segue o percentual real; quando não informa, usa uma estimativa visual.
function paintDownloadProgress(value) {
  const percent = Math.min(100, Math.max(0, value));
  progressBar.style.width = `${percent.toFixed(2)}%`;
  downloadPercent.textContent = `${Math.round(percent)}%`;
  progressTrack.setAttribute('aria-valuenow', String(Math.round(percent)));
  updateDownloadSeparator();
}

// Mostra o tamanho máximo do arquivo ao lado do percentual, separado por "|".
// Enquanto o servidor não informa o tamanho exato (streaming), usa a estimativa
// do formato com "~" na frente.
function formatMegabytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '';
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function setDownloadTotal(bytes, approximate) {
  const label = formatMegabytes(bytes);
  const text = label ? `${approximate ? '~' : ''}${label}` : '';
  downloadTotal.textContent = text;
  downloadTotal.hidden = !text;
  updateDownloadSeparator();
}

// O "|" só aparece quando há percentual E tamanho, para não começar a linha
// com um separador solto durante a preparação.
function updateDownloadSeparator() {
  downloadSep.hidden = !(downloadPercent.textContent && downloadTotal.textContent);
}

function stopDownloadAnimation() {
  if (downloadAnimFrame) cancelAnimationFrame(downloadAnimFrame);
  downloadAnimFrame = null;
}

function animateDownloadProgress() {
  if (downloadAnimFrame) return;
  const tick = () => {
    if (progressBar.classList.contains('is-indeterminate')) {
      downloadAnimFrame = null;
      return;
    }
    const gap = downloadTarget - downloadDisplay;
    if (gap > 0.05) {
      downloadDisplay += Math.max(0.08, gap * 0.12);
      if (downloadDisplay > downloadTarget) downloadDisplay = downloadTarget;
      paintDownloadProgress(downloadDisplay);
    }
    downloadAnimFrame = requestAnimationFrame(tick);
  };
  downloadAnimFrame = requestAnimationFrame(tick);
}

function setDownloadTarget(percent) {
  downloadTarget = Math.max(downloadDisplay, Math.min(100, percent));
  animateDownloadProgress();
}

// Enquanto o servidor prepara o arquivo (antes do primeiro byte) a barra fica
// em modo indeterminado: anima sem mostrar um número travado.
function startDownloadAnimation() {
  stopDownloadAnimation();
  downloadDisplay = 0;
  downloadTarget = 0;
  progressBar.classList.remove('is-error', 'is-done', 'is-active');
  progressBar.classList.add('is-indeterminate');
  progressBar.style.width = '';
  downloadPercent.textContent = '';
  setDownloadTotal(0, false);
  progressTrack.removeAttribute('aria-valuenow');
  progressTrack.setAttribute('aria-valuetext', 'Preparando o arquivo');
  if (downloadActions) downloadActions.hidden = true;
}

// O primeiro byte chegou: sai do modo indeterminado e volta ao progresso real.
function beginDownloadProgress() {
  progressTrack.removeAttribute('aria-valuetext');
  progressBar.classList.remove('is-indeterminate');
  progressBar.classList.add('is-active');
  downloadDisplay = 0;
  downloadTarget = 0;
  paintDownloadProgress(0);
  animateDownloadProgress();
}

function finishDownloadAnimation(success) {
  stopDownloadAnimation();
  downloadDisplay = 100;
  downloadTarget = 100;
  paintDownloadProgress(100);
  progressBar.classList.remove('is-indeterminate', 'is-active', 'is-error', 'is-done');
  progressBar.classList.add(success ? 'is-done' : 'is-error');
}

function formatDuration(seconds) {
  if (!seconds || !Number.isFinite(seconds)) return '';
  const pad = (n) => String(n).padStart(2, '0');
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  return hours ? `${hours}:${pad(minutes)}:${pad(secs)}` : `${minutes}:${pad(secs)}`;
}

function formatBytes(bytes) {
  if (!bytes) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / 1024 ** index).toFixed(index ? 1 : 0)} ${units[index]}`;
}

function parseFileName(disposition, fallback) {
  if (!disposition) return fallback;

  const encoded = /filename\*=UTF-8''([^;]+)/i.exec(disposition);
  if (encoded) {
    try {
      return decodeURIComponent(encoded[1].trim().replace(/^"|"$/g, ''));
    } catch {
      /* mantém o fallback */
    }
  }

  const plain = /filename="?([^";]+)"?/i.exec(disposition);
  return plain ? plain[1].trim() : fallback;
}

function renderResult(video) {
  currentVideo = video;

  resultPlatform.textContent = PLATFORM_LABELS[video.platform] || 'Vídeo';
  resultTitle.textContent = video.title;

  const parts = [];
  if (video.uploader) parts.push(video.uploader);
  const duration = formatDuration(video.duration);
  if (duration) parts.push(duration);
  resultMeta.textContent = parts.join(' · ');

  if (video.thumbnail) {
    thumb.src = video.thumbnail;
    thumb.hidden = false;
  } else {
    thumb.hidden = true;
  }

  formatsGrid.replaceChildren();
  let firstVideoMarked = false;
  for (const option of video.formats) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'format-btn';
    button.dataset.id = option.id;
    button.dataset.kind = option.kind;
    const recommended = !firstVideoMarked && option.kind === 'video';
    if (recommended) {
      button.classList.add('is-recommended');
      firstVideoMarked = true;
    }

    const icon = document.createElement('span');
    icon.className = 'format-icon';
    icon.innerHTML = option.kind === 'audio'
      ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 18V5l10-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="16" cy="16" r="3"/></svg>'
      : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3v12m0 0l-4-4m4 4l4-4"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>';

    const text = document.createElement('span');
    const name = document.createElement('span');
    name.className = 'format-name';
    name.textContent = recommended ? `${option.label} (recomendado)` : option.label;
    const detail = document.createElement('span');
    detail.className = 'format-detail';
    const sizeLabel = option.size ? ` · ~${formatBytes(option.size)}` : '';
    detail.textContent = `${option.detail || ''}${sizeLabel}`;
    text.append(name, detail);

    button.append(icon, text);
    button.addEventListener('click', () => startDownload(option, button));
    formatsGrid.appendChild(button);
  }

  panel.hidden = true;
  resultSection.hidden = false;
  const shareResultBtn = document.getElementById('share-result-btn');
  if (shareResultBtn) shareResultBtn.hidden = !currentVideo;
}

function resetResult() {
  currentVideo = null;
  resultSection.hidden = true;
  const shareResultBtn2 = document.getElementById('share-result-btn');
  if (shareResultBtn2) shareResultBtn2.hidden = true;
  formatsGrid.replaceChildren();
  panel.hidden = true;
  if (downloadActions) downloadActions.hidden = true;
  if (resultNotice) {
    resultNotice.hidden = true;
    resultNotice.textContent = '';
  }
}

function setBusy(busy, activeButton) {
  for (const button of formatsGrid.querySelectorAll('.format-btn')) {
    button.disabled = busy && button !== activeButton;
    button.classList.toggle('is-downloading', busy && button === activeButton);
    button.setAttribute('aria-busy', String(busy && button === activeButton));
  }
}

function fetchWithTimeout(url, options, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const opts = { ...options, signal: controller.signal };
  return fetch(url, opts).finally(() => clearTimeout(timer));
}

async function readErrorPayload(response) {
  const contentType = String(response.headers.get('Content-Type') || '').toLowerCase();
  if (contentType.includes('application/json')) {
    return response.json().catch(() => ({}));
  }
  const text = await response.text().catch(() => '');
  if (response.status === 524 || response.status === 504) {
    return { error: 'O servidor demorou demais para responder. Tente novamente em instantes.', code: 'TIMEOUT' };
  }
  if (response.status === 502 || response.status === 503) {
    return { error: 'O servidor está temporariamente indisponível. Tente novamente em instantes.', code: 'SERVER_UNAVAILABLE' };
  }
  if (/cloudflare|timed out|bad gateway/i.test(text)) {
    return { error: 'O servidor demorou demais para responder. Tente novamente em instantes.', code: 'TIMEOUT' };
  }
  return {};
}

async function startDownload(option, button) {
  if (!currentVideo) return;
  lastDownloadOption = option;
  lastDownloadButton = button || null;

  setBusy(true, button);
  panel.hidden = false;
  downloadStatus.textContent = option.kind === 'audio' ? 'Preparando o MP3…' : 'Preparando o MP4 compatível…';
  downloadDetail.textContent = '';
  startDownloadAnimation();
  if (option.size) setDownloadTotal(option.size, true);

  // Vídeos que vieram de TikTok em alta qualidade (H.265/HEVC) podem não abrir
  // no player do visitante: avisamos na hora do clique, explicando o problema e
  // a alternativa (VLC / player com HEVC ou MP3).
  if (option.kind === 'video' && option.notice) {
    resultNotice.textContent = option.notice;
    resultNotice.hidden = false;
  } else if (resultNotice) {
    resultNotice.hidden = true;
    resultNotice.textContent = '';
  }

  try {
    let response = null;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      response = await fetchWithTimeout('/api/download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: currentVideo.url,
          quality: option.id,
          name: currentVideo.title
        })
      }, 180_000);

      if (response.ok) break;

      const data = await readErrorPayload(response);
      const retryable = data && (data.code === 'BUSY_RETRY' || response.status === 502 || response.status === 503 || response.status === 504);
      if (retryable && attempt < 2) {
        downloadStatus.textContent = 'O servidor está ocupado… tentando de novo';
        downloadDetail.textContent = `Tentativa automática ${attempt + 1}/2`;
        await new Promise((r) => setTimeout(r, 2500));
        continue;
      }
      const error = new Error(data.error || 'Não foi possível gerar o download.');
      error.detail = data.detail;
      error.code = data.code;
      error.requestId = data.requestId;
      throw error;
    }

    if (!response || !response.ok) {
      throw new Error('Não foi possível iniciar o download agora. Tente novamente.');
    }

    const total = Number(response.headers.get('Content-Length')) || 0;
    const mimeType = response.headers.get('Content-Type') || 'application/octet-stream';
    const fallbackName = `${currentVideo.title || 'video'}.${option.ext}`;
    const fileName = parseFileName(response.headers.get('Content-Disposition'), fallbackName);
    beginDownloadProgress();
    if (total > 0) setDownloadTotal(total, false);

    if (!response.body) {
      const blob = await response.blob();
      saveBlob(blob, fileName);
      setDownloadTotal(blob.size, false);
      finishSuccess(total || blob.size);
      return;
    }

    const reader = response.body.getReader();
    const chunks = [];
    let received = 0;
    const startedAt = performance.now();
    downloadStatus.textContent = option.kind === 'audio' ? 'Baixando MP3…' : 'Baixando vídeo…';

    const readWithStallTimeout = (ms) => {
      let t;
      return Promise.race([
        reader.read().finally(() => clearTimeout(t)),
        new Promise((_, reject) => { t = setTimeout(() => reject(Object.assign(new Error('A conexão parou durante o download. Tente novamente.'), { code: 'STALL_TIMEOUT' })), ms); })
      ]);
    };

    for (;;) {
      const { done, value } = await readWithStallTimeout(120_000);
      if (done) break;
      chunks.push(value);
      received += value.length;

      if (total > 0) {
        setDownloadTarget(Math.min(99, (received / total) * 100));
        downloadDetail.textContent = `${formatBytes(received)} de ${formatBytes(total)}`;
      } else {
        // Sem Content-Length: sobe devagar até 95% e deixa o último passo
        // para o momento em que o arquivo é salvo de verdade.
        const elapsed = performance.now() - startedAt;
        setDownloadTarget(6 + 89 * (1 - Math.exp(-elapsed / 12_000)));
        downloadDetail.textContent = formatBytes(received);
      }
    }

    saveBlob(new Blob(chunks, { type: mimeType }), fileName);
    if (!total && received) setDownloadTotal(received, false);
    finishSuccess(received);
  } catch (error) {
    downloadStatus.textContent = 'Não foi possível baixar';
    const detail = error && error.code === 'YOUTUBE_BOT_BLOCK'
      ? ' Dica: aguarde alguns minutos e tente outro link do YouTube. TikTok e Instagram seguem funcionando normalmente. Se você é o dono do site, atualize os cookies do YouTube no servidor.'
      : ((error && (error.code === 'PLATFORM_BOT_BLOCK' || error.code === 'PLATFORM_RATE_LIMIT' || error.code === 'PLATFORM_FORBIDDEN'))
        ? ' Dica: a plataforma bloqueou temporariamente. Aguarde alguns minutos e tente novamente.'
        : (error && error.name === 'AbortError'
          ? ' O servidor demorou demais para iniciar o download. Tente novamente ou escolha outra qualidade.'
          : (error.detail ? ` Detalhe: ${error.detail}` : '')));
    const reqId = error && error.requestId ? ` (ID: ${error.requestId})` : '';
    downloadDetail.textContent = `${error.message === 'The operation was aborted.' ? 'O download demorou demais para começar.' : (error.message || 'Tente novamente em instantes.')}${detail}${reqId}`;
    finishDownloadAnimation(false);
    if (downloadActions) downloadActions.hidden = false;
    const reportBtn = document.getElementById('report-problem-btn');
    if (reportBtn && currentVideo) {
      const body = `Link do video: ${currentVideo.url || ''}\nPlataforma: ${currentVideo.platform || ''}\nErro: ${(error && error.message) || ''}\nCodigo: ${(error && error.code) || ''}\nRequestId: ${(error && error.requestId) || ''}\n`;
      reportBtn.href = `https://github.com/thacioandrade-dot/pegalink/issues/new?title=${encodeURIComponent('Problema no download')}&body=${encodeURIComponent(body)}`;
    }
  } finally {
    setBusy(false);
  }
}

function saveBlob(blob, fileName) {
  const link = document.createElement('a');
  const objectUrl = URL.createObjectURL(blob);
  link.href = objectUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
}

function finishSuccess(received) {
  downloadStatus.textContent = 'Download concluído!';
  downloadDetail.textContent = `Arquivo salvo no seu dispositivo (${formatBytes(received)}).`;
  finishDownloadAnimation(true);
  if (downloadActions) downloadActions.hidden = false;
}

input.addEventListener('input', () => {
  clearError();
  const platform = detectPlatform(input.value.trim());
  if (platform) {
    chip.textContent = `✓ Link do ${PLATFORM_LABELS[platform]} detectado`;
    chip.hidden = false;
  } else {
    chip.hidden = true;
    clearAutoSearch();
    clearSearchProgress();
  }
});

pasteBtn.addEventListener('click', async () => {
  try {
    const text = await navigator.clipboard.readText();
    applyPastedText(text);
    input.focus();
  } catch {
    showError('Não consegui ler a área de transferência. Use Ctrl+V (ou Cmd+V) para colar.');
  }
});

input.addEventListener('paste', (event) => {
  const text = event.clipboardData && event.clipboardData.getData('text');
  if (!text) return;
  event.preventDefault();
  applyPastedText(text);
});

clearBtn.addEventListener('click', () => {
  clearAutoSearch();
  clearSearchProgress();
  input.value = '';
  chip.hidden = true;
  clearError();
  input.focus();
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  clearAutoSearch();
  clearError();

  const url = input.value.trim();
  if (!url) {
    showError('Cole a URL de um vídeo para continuar.');
    input.focus();
    return;
  }

  if (searchProgress.hidden) startSearchProgress();
  setLoading(true);
  resetResult();

  try {
    let data = infoMemory.get(url);
    if (!data) {
      const response = await fetchWithTimeout('/api/info', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url })
      }, 90_000);
      data = await readErrorPayload(response);
      if (!response.ok) {
        const error = new Error(data.error || 'Não foi possível buscar o vídeo.');
        error.detail = data.detail;
        error.code = data.code;
        error.requestId = data.requestId;
        throw error;
      }
      infoMemory.set(url, data);
      if (infoMemory.size > INFO_MEMORY_MAX) {
        infoMemory.delete(infoMemory.keys().next().value);
      }
    }

    renderResult({ ...data, url });
    resultSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (error) {
    const isAbort = error && (error.name === 'AbortError' || error.message === 'The operation was aborted.');
    const message = isAbort
      ? 'A busca demorou demais e foi cancelada. Tente novamente ou use o link de um vídeo específico (não playlist/álbum).'
      : (error.message || 'Tente novamente em instantes.');
    const extra = error && error.code === 'YOUTUBE_BOT_BLOCK'
      ? 'Dica: aguarde alguns minutos e tente outro link do YouTube. TikTok e Instagram seguem funcionando normalmente. Se você é o dono do site, atualize os cookies do YouTube no servidor.'
      : ((error && (error.code === 'PLATFORM_BOT_BLOCK' || error.code === 'PLATFORM_RATE_LIMIT' || error.code === 'PLATFORM_FORBIDDEN'))
        ? 'Dica: a plataforma bloqueou temporariamente. Aguarde alguns minutos, tente outro link público ou teste outra rede.'
        : (isAbort ? '' : error.detail));
    showError(message, extra, error && error.requestId);
    if (formReportLink) {
      const body = `Link do video: ${url}\nErro: ${message}\nDetalhe: ${extra || ''}\nRequestId: ${(error && error.requestId) || ''}\n`;
      formReportLink.href = `https://github.com/thacioandrade-dot/pegalink/issues/new?title=${encodeURIComponent('Problema na busca/download')}&body=${encodeURIComponent(body)}`;
      formReportLink.hidden = false;
    }
  } finally {
    clearSearchProgress();
    setLoading(false);
  }
});

newSearchBtn.addEventListener('click', () => {
  clearAutoSearch();
  clearSearchProgress();
  resetResult();
  input.value = '';
  chip.hidden = true;
  clearError();
  window.scrollTo({ top: 0, behavior: 'smooth' });
  input.focus();
});

if (goTopBtn) {
  goTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (input) input.focus({ preventScroll: true });
  });
}

if (reloadSiteBtn) {
  reloadSiteBtn.addEventListener('click', () => {
    window.location.reload();
  });
}

if (retryDownloadBtn) {
  retryDownloadBtn.addEventListener('click', () => {
    if (!currentVideo || !lastDownloadOption) return;
    startDownload(lastDownloadOption, lastDownloadButton);
  });
}


(function setupShare() {
  const siteBtn = document.getElementById('share-site-btn');
  const siteFeedback = document.getElementById('share-site-feedback');
  const resultBtn = document.getElementById('share-result-btn');

  async function share(payload, feedbackEl) {
    const text = payload.text || '';
    const url = payload.url || window.location.href;
    const title = payload.title || 'PegaLink';
    try {
      if (navigator.share) {
        await navigator.share({ title, text, url });
        if (feedbackEl) { feedbackEl.textContent = 'Compartilhado!'; setTimeout(() => { feedbackEl.textContent = ''; }, 2000); }
        return;
      }
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
    try {
      await navigator.clipboard.writeText(url);
      if (feedbackEl) { feedbackEl.textContent = 'Link copiado!'; setTimeout(() => { feedbackEl.textContent = ''; }, 2000); }
    } catch (_) {
      if (feedbackEl) { feedbackEl.textContent = url; }
    }
  }

  if (siteBtn) {
    siteBtn.addEventListener('click', () => {
      share({
        title: 'PegaLink',
        text: 'Baixe vídeos do YouTube, TikTok, Instagram, Reddit, Facebook e X (Twitter) pelo link, em MP4 ou MP3.',
        url: window.location.origin + '/'
      }, siteFeedback);
    });
  }

  if (resultBtn) {
    resultBtn.addEventListener('click', () => {
      const v = (typeof currentVideo !== 'undefined' && currentVideo) ? currentVideo : null;
      const pageUrl = window.location.origin + '/';
      const feedbackEl = siteFeedback;
      const original = resultBtn.innerHTML;
      const done = (msg) => { resultBtn.textContent = msg; setTimeout(() => { resultBtn.innerHTML = original; }, 2000); };
      if (v && v.webpage_url) {
        share({ title: (v.title ? v.title + ' - PegaLink' : 'PegaLink'), text: 'Baixe pelo PegaLink: ' + v.webpage_url, url: pageUrl }, { set textContent(v){ done(v); }, get textContent(){return '';} });
      } else if (v && v.url) {
        share({ title: (v.title ? v.title + ' - PegaLink' : 'PegaLink'), text: 'Baixe pelo PegaLink', url: pageUrl }, { set textContent(v){ done(v); }, get textContent(){return '';} });
      } else {
        share({ title: 'PegaLink', text: 'Baixe vídeos pelo link.', url: pageUrl }, { set textContent(v){ done(v); }, get textContent(){return '';} });
      }
    });
  }
})();


(function prefillFromQuery() {
  try {
    const params = new URLSearchParams(window.location.search);
    const fromQuery = params.get('url') || params.get('link') || '';
    if (!fromQuery) return;
    input.value = extractUrl(fromQuery);
    input.dispatchEvent(new Event('input'));
    if (isAcceptedLink(input.value)) scheduleAutoSearch(250);
  } catch (_) {}
})();
