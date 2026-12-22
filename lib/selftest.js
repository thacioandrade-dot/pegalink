'use strict';

const { canStartDownload, getActiveDownloads, youtubeCookiesConfigured, youtubeCookiesLikelyValid } = require('./downloader');

const DEFAULT_TESTS = [
  { platform: 'youtube', url: 'https://www.youtube.com/watch?v=jNQXAC9IVRw' },
  { platform: 'tiktok', url: 'https://www.tiktok.com/@scout2015/video/6718335390845095173' }
];

function getTestCases() {
  const raw = String(process.env.SELFTEST_URLS || '').trim();
  if (!raw) return DEFAULT_TESTS;
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter(x => x && typeof x.url === 'string').map(x => ({ platform: x.platform || 'unknown', url: x.url }));
    }
  } catch {}
  return raw.split(/\r?\n/).map(line => line.trim()).filter(Boolean).map((url) => ({ platform: 'unknown', url }));
}

async function checkInfo(base, url, timeoutMs = 90000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(base.replace(/\/$/, '') + '/api/info', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ url }),
      signal: controller.signal
    });
    const text = await res.text();
    let data = {};
    try { data = JSON.parse(text); } catch {}
    return { ok: res.ok, status: res.status, data };
  } finally {
    clearTimeout(timer);
  }
}

async function runSelfTest(options = {}) {
  const base = options.base || process.env.SELFTEST_BASE_URL || process.env.SITE_BASE || 'http://localhost:' + (process.env.PORT || 3000);
  const tests = options.tests || getTestCases();
  const startedAt = new Date().toISOString();
  const results = [];
  for (const t of tests) {
    try {
      const r = await checkInfo(base, t.url, options.timeoutMs || 90000);
      results.push({ platform: t.platform, url: t.url, ok: r.ok, status: r.status, error: r.ok ? null : (r.data && r.data.error) || null, code: r.ok ? null : (r.data && r.data.code) || null });
    } catch (e) {
      results.push({ platform: t.platform, url: t.url, ok: false, status: 0, error: e && e.message || String(e), code: 'SELFTEST_EXCEPTION' });
    }
  }
  const summary = {
    ok: results.every(r => r.ok),
    startedAt,
    finishedAt: new Date().toISOString(),
    activeDownloads: getActiveDownloads(),
    canStartDownload: canStartDownload(),
    youtubeCookiesConfigured: youtubeCookiesConfigured(),
    youtubeCookiesLikelyValid: youtubeCookiesLikelyValid(),
    results
  };
  return summary;
}

module.exports = { runSelfTest, getTestCases };
