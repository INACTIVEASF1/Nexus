const form = document.getElementById('go'), q = document.getElementById('q'), st = document.getElementById('status');
const engines = {
  duckduckgo: 'https://duckduckgo.com/?q=%s',
  google: 'https://www.google.com/search?q=%s',
  bing: 'https://www.bing.com/search?q=%s'
};
function toUrl(input, template) {
  try { const u = new URL(input); if (/^https?:$/.test(u.protocol)) return u.href; } catch {}
  try { const u = new URL('http://' + input); if (u.hostname.includes('.')) return u.href; } catch {}
  return template.replace('%s', encodeURIComponent(input));
}
async function connect() {
  if (!navigator.serviceWorker) throw new Error('this browser has no service worker support');
  if (location.protocol !== 'https:' && !['localhost', '127.0.0.1'].includes(location.hostname)) {
    throw new Error('proxy needs https or localhost');
  }
  const r = await fetch('/bare/').catch(() => null);
  if (!r || !r.ok) throw new Error('proxy server isn’t responding');
  const registration = await navigator.serviceWorker.register('/uv-sw.js', { scope: __uv$config.prefix });
  const worker = registration.active || registration.waiting || registration.installing;
  if (!worker) throw new Error('proxy service worker did not install');
  if (worker.state !== 'activated') {
    await new Promise((resolve, reject) => {
      worker.addEventListener('statechange', () => {
        if (worker.state === 'activated') resolve();
        else if (worker.state === 'redundant') reject(new Error('proxy service worker failed to activate'));
      });
    });
  }
}
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const v = q.value.trim();
  if (!v) return;
  st.textContent = 'connecting…';
  try { await connect(); } catch (err) { st.textContent = err.message; return; }
  const target = __uv$config.prefix + __uv$config.encodeUrl(toUrl(v, engines[Nexus.get('engine', 'duckduckgo')] || engines.duckduckgo));
  const cloak = {
    title: localStorage.getItem('nexus.tabTitle') || '',
    icon: localStorage.getItem('nexus.icon') || 'nexus'
  };
  try { window.name = JSON.stringify(cloak); } catch {}
  if (Nexus.get('proxyMode', 'proxy') === 'tab') {
    const w = open(target, '_blank', 'noopener,noreferrer');
    if (!w) st.textContent = 'pop-ups are blocked. allow them and retry.';
  } else {
    location.href = target;
  }
});
document.querySelectorAll('[data-u]').forEach((b) => b.addEventListener('click', () => { q.value = b.dataset.u; form.requestSubmit(); }));
document.getElementById('blank').onclick = () => {
  const w = open('about:blank');
  if (!w) { st.textContent = 'pop-ups are blocked. allow them and retry.'; return; }
  w.document.title = Nexus.get('tabTitle', '') || 'New Tab';
  w.document.body.style.cssText = 'margin:0;height:100vh';
  const f = w.document.createElement('iframe');
  f.style.cssText = 'border:0;width:100%;height:100%';
  f.allow = 'fullscreen';
  f.src = location.origin + '/';
  w.document.body.append(f);
};

// random phrase (edit the list in phrases.js)
document.getElementById('phrase').textContent = phrases[Math.floor(Math.random() * phrases.length)] || '';

const clock = document.getElementById('clock');
const tick = () => { clock.textContent = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); };
tick();
setInterval(tick, 1000);

document.getElementById('surprise').onclick = () => {
  fetch('/data/games.json').then((r) => r.json()).then((g) => {
    const x = g[Math.floor(Math.random() * g.length)];
    location.href = `/play?g=${encodeURIComponent(x.path)}&n=${encodeURIComponent(x.name)}`;
  }).catch(() => { st.textContent = 'game list failed to load'; });
};

try {
  const recent = JSON.parse(Nexus.get('recent', '[]'));
  if (Array.isArray(recent) && recent.length) {
    fetch('/data/games.json').then((r) => r.json()).then((games) => {
      const catalog = new Map(games.map((game) => [game.path, game]));
      const resolved = recent.map((item) => catalog.get(item.path) || item).filter((item, index, list) =>
        list.findIndex((candidate) => candidate.path === item.path) === index
      ).slice(0, 4);
      document.getElementById('recent').innerHTML = resolved.map((item) => Nexus.tile(item)).join('');
      document.getElementById('recent-wrap').hidden = false;
    }).catch(() => {
      document.getElementById('recent').innerHTML = recent.slice(0, 4).map((item) => Nexus.tile(item)).join('');
      document.getElementById('recent-wrap').hidden = false;
    });
  }
} catch {}

// click the phrase for another one
const phrase = document.getElementById('phrase');
phrase.onclick = () => {
  const others = phrases.filter((x) => x !== phrase.textContent);
  if (others.length) phrase.textContent = others[Math.floor(Math.random() * others.length)];
};

addEventListener('keydown', (e) => {
  if (e.key === '/' && document.activeElement !== q) { e.preventDefault(); q.focus(); }
});

// visitor counter: each browser is counted once
(async () => {
  try {
    const seen = Nexus.get('visited', '');
    const r = await fetch('/api/visitors', { method: seen ? 'GET' : 'POST' });
    if (!r.ok) return;
    const { count } = await r.json();
    Nexus.set('visited', '1');
    const el = document.getElementById('visitors');
    el.textContent = `${count.toLocaleString()} visitor${count === 1 ? '' : 's'}`;
    el.hidden = Nexus.get('visitorVisible', 'on') === 'off';
  } catch {}
})();
