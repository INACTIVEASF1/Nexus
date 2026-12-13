const msg = (t) => { document.getElementById('msg').textContent = t; };
function blank(src) {
  const w = open('about:blank');
  if (!w) { msg('pop-ups are blocked. allow them and retry.'); return; }
  const d = w.document;
  d.title = Nexus.get('tabTitle', '') || 'New Tab';
  d.body.style.cssText = 'margin:0;height:100vh';
  const f = d.createElement('iframe');
  f.style.cssText = 'border:0;width:100%;height:100%';
  f.allow = 'fullscreen';
  f.src = src;
  d.body.append(f);
  msg('');
}
document.getElementById('me').onclick = () => blank(location.origin + '/');
document.getElementById('blankTab').onclick = () => {
  const w = open('about:blank');
  if (!w) { msg('pop-ups are blocked. allow them and retry.'); return; }
  w.document.write('<title>New Tab</title><body style="margin:0"></body>');
  w.document.close();
};
document.getElementById('site').onsubmit = (e) => {
  e.preventDefault();
  const v = document.getElementById('u').value.trim();
  if (!v) return;
  try { blank(new URL(/^https?:\/\//i.test(v) ? v : 'https://' + v).href); } catch { msg('invalid url'); }
};
document.getElementById('proxy').onsubmit = (e) => {
  e.preventDefault();
  const v = document.getElementById('pu').value.trim();
  if (!v) return;
  let target;
  try {
    target = /^https?:\/\//i.test(v) ? new URL(v).href : new URL('https://' + v).href;
  } catch { target = 'https://duckduckgo.com/?q=' + encodeURIComponent(v); }
  location.href = __uv$config.prefix + __uv$config.encodeUrl(target);
};
document.getElementById('reload').onclick = () => location.reload();
document.getElementById('print').onclick = () => print();
document.getElementById('fullscreen').onclick = () => document.documentElement.requestFullscreen?.();
for (const id of ['clearRecent']) document.getElementById(id).onclick = () => { Nexus.set('recent', '[]'); msg('recent games cleared'); };
document.getElementById('clearAll').onclick = () => {
  try { Object.keys(localStorage).filter((k) => k.startsWith('nexus.')).forEach((k) => localStorage.removeItem(k)); } catch {}
  location.reload();
};
document.getElementById('tabInfo').textContent = `${location.hostname} · ${screen.width} × ${screen.height}`;
