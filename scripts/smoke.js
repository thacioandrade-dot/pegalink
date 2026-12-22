const base = process.env.BASE_URL || 'https://pegalink.xyz';

async function check(name, fn) {
  try {
    const r = await fn();
    console.log('OK', name, r);
  } catch (e) {
    console.log('FAIL', name, e.message);
    process.exitCode = 1;
  }
}

(async () => {
  await check('health', async () => {
    const r = await fetch(base + '/api/health');
    const j = await r.json();
    if (!r.ok || !j.ok) throw new Error('bad health ' + r.status);
    return JSON.stringify(j);
  });

  for (const [name, url] of [
    ['youtube', 'https://www.youtube.com/watch?v=jNQXAC9IVRw'],
    ['tiktok', 'https://www.tiktok.com/@scout2015/video/6718335390845095173'],
    ['instagram', 'https://www.instagram.com/reel/Dg0iHhQK_Q9/'],
    ['facebook', 'https://www.facebook.com/facebook/videos/10153231379946729/'],
    ['twitter', 'https://x.com/SpaceX/status/1732824684683784516'],
  ]) {
    await check('info:' + name, async () => {
      const r = await fetch(base + '/api/info', { method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({url}) });
      const t = await r.text();
      let j={}; try{ j=JSON.parse(t);}catch{}
      if (!r.ok) {
        if (name === 'youtube' && (j.code === 'YOUTUBE_BOT_BLOCK' || j.code === 'YOUTUBE_RATE_LIMIT' || j.code === 'YOUTUBE_FORBIDDEN')) {
          return 'WARN ' + r.status + ' ' + (j.code || '') + ' (bloqueio externo do YouTube)';
        }
        throw new Error(r.status + ' ' + t.slice(0,120));
      }
      return t.slice(0,80);
    });
  }
})();
