const msg = (t) => { document.getElementById('msg').textContent = t; };
function openBlankFrame() {
  const w = open('about:blank');
  if (!w) { msg('pop-ups are blocked. allow them and retry.'); return null; }
  const d = w.document;
  Nexus.applyCloak(d);
  d.body.style.cssText = 'margin:0;height:100vh';
  const f = d.createElement('iframe');
  f.style.cssText = 'border:0;width:100%;height:100%';
  f.allow = 'fullscreen';
  f.name = JSON.stringify({
    title: Nexus.get('tabTitle', ''),
    icon: Nexus.get('icon', 'nexus'),
    theme: Nexus.get('theme', 'ember')
  });
  d.body.append(f);
  return { window: w, frame: f };
}
function blank(src) {
  const opened = openBlankFrame();
  if (!opened) return;
  opened.frame.src = src;
  msg('');
}
document.getElementById('me').onclick = () => blank(location.origin + '/');
document.getElementById('blankTab').onclick = () => {
  const w = open('about:blank');
  if (!w) { msg('pop-ups are blocked. allow them and retry.'); return; }
  w.document.write('<title>New Tab</title><body style="margin:0"></body>');
  w.document.close();
};
document.getElementById('site').onsubmit = async (e) => {
  e.preventDefault();
  const v = document.getElementById('u').value.trim();
  if (!v) return;
  let url;
  try {
    url = new URL(/^https?:\/\//i.test(v) ? v : 'https://' + v);
  } catch {
    msg('enter a valid website address');
    return;
  }
  if (!['http:', 'https:'].includes(url.protocol)) {
    msg('only http and https sites can be cloaked');
    return;
  }
  const opened = openBlankFrame();
  if (!opened) return;
  try {
    await NexusProxy.ensureWorker();
  } catch (error) {
    opened.window.close();
    msg(error.message);
    return;
  }
  opened.frame.src = __uv$config.prefix + __uv$config.encodeUrl(url.href);
  msg('');
};
document.getElementById('clearAll').onclick = () => {
  try { Object.keys(localStorage).filter((k) => k.startsWith('nexus.')).forEach((k) => localStorage.removeItem(k)); } catch {}
  location.reload();
};

document.getElementById('clearHistory')?.addEventListener('click', () => {
  try { localStorage.removeItem('nexus.searchHistory'); } catch {}
  msg('search history cleared');
});
