(() => {
  try {
    let hashCloak = null;
    try { if (window.name) hashCloak = JSON.parse(window.name); } catch {}
    let store = null;
    try { store = window.parent.localStorage; } catch {}
    if (!store) { try { store = localStorage; } catch {} }
    const get = (key) => store ? store.getItem('nexus.' + key) : null;
    const title = hashCloak?.title || get('tabTitle') || '';
    const kind = hashCloak?.icon || get('icon') || 'nexus';
    const custom = get('iconUrl') || '';
    const presetIcons = {
      google: 'https://www.google.com/s2/favicons?domain=google.com&sz=64',
      docs: 'https://www.google.com/s2/favicons?domain=docs.google.com&sz=64',
      clever: 'https://www.google.com/s2/favicons?domain=clever.com&sz=64',
      iready: 'https://www.google.com/s2/favicons?domain=i-ready.com&sz=64',
      classroom: 'https://www.google.com/s2/favicons?domain=classroom.google.com&sz=64'
    };
    const fallbackIcon = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="11" fill="#ff8a3d"/><path d="M8 9l16 7-11 8z" fill="none" stroke="#111318" stroke-width="2"/></svg>');
    const icon = custom && kind === 'custom' ? custom : (presetIcons[kind] || fallbackIcon);
    if (title) document.title = title;
    let link = document.querySelector('link[rel~=icon]');
    if (!link) { link = document.createElement('link'); link.rel = 'icon'; document.head.append(link); }
    link.href = icon;
    if (title) {
      const enforceCloak = () => {
        if (document.title !== title) document.title = title;
      };
      enforceCloak();
      setTimeout(enforceCloak, 250);
      setTimeout(enforceCloak, 1000);
      new MutationObserver(enforceCloak).observe(document.head, { childList: true, subtree: true, characterData: true });
    }
  } catch {}
  const style = document.createElement('style');
  style.textContent = `
    html.nexus-proxy-ui, html.nexus-proxy-ui body { margin-top: 48px !important; }
    .nexus-proxy-bar { position: fixed; z-index: 2147483647; inset: 0 0 auto 0; height: 48px; display: flex; align-items: center; gap: 6px; padding: 6px 8px; box-sizing: border-box; background: #171719; border-bottom: 1px solid #29292d; color: #f4f4f5; font: 600 13px/1.2 system-ui, sans-serif; }
    .nexus-proxy-bar button { width: 34px; height: 34px; flex: 0 0 34px; display: grid; place-items: center; border: 1px solid #29292d; border-radius: 8px; background: #222225; color: #f4f4f5; cursor: pointer; font: 700 18px/1 system-ui, sans-serif; }
    .nexus-proxy-bar button:hover { border-color: #ff8a3d; }
    .nexus-proxy-bar form { min-width: 0; flex: 1; display: flex; }
    .nexus-proxy-bar input { width: 100%; height: 34px; box-sizing: border-box; border: 1px solid #29292d; border-radius: 8px; background: #0d0d0e; color: #f4f4f5; padding: 0 10px; outline: none; font: 600 13px/1.2 system-ui, sans-serif; }
    .nexus-proxy-bar input:focus { border-color: #ff8a3d; }
  `;
  document.head.append(style);
  document.documentElement.classList.add('nexus-proxy-ui');

  const init = () => {
  const bar = document.createElement('div');
  bar.className = 'nexus-proxy-bar';
  bar.innerHTML = `
    <button type="button" data-action="back" title="Back" aria-label="Back">&#8249;</button>
    <button type="button" data-action="forward" title="Forward" aria-label="Forward">&#8250;</button>
    <button type="button" data-action="reload" title="Reload" aria-label="Reload">&#8635;</button>
    <button type="button" data-action="home" title="Home" aria-label="Nexus home">&#8962;</button>
    <form><input aria-label="Address" autocomplete="off" spellcheck="false"></form>
  `;
  document.body.prepend(bar);

  const input = bar.querySelector('input');
  const normalize = (value) => {
    value = value.trim();
    if (!value) return null;
    try {
      const url = new URL(value);
      if (/^https?:$/.test(url.protocol)) return url.href;
    } catch {}
    try {
      const url = new URL('http://' + value);
      if (url.hostname.includes('.')) return url.href;
    } catch {}
    return 'https://duckduckgo.com/?q=' + encodeURIComponent(value);
  };

  try {
    input.value = window.__uv && window.__uv.location
      ? window.__uv.location.href
      : location.href;
  } catch {
    input.value = location.href;
  }

  bar.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');
    if (!button) return;
    switch (button.dataset.action) {
      case 'back': history.back(); break;
      case 'forward': history.forward(); break;
      case 'reload': location.reload(); break;
      case 'home': location.href = location.origin + '/'; break;
    }
  });

  bar.querySelector('form').addEventListener('submit', (event) => {
    event.preventDefault();
    const url = normalize(input.value);
    if (!url || !self.__uv$config) return;
    const target = location.origin + self.__uv$config.prefix + self.__uv$config.encodeUrl(url);
    const cloak = (() => {
      try { return { title: localStorage.getItem('nexus.tabTitle') || '', icon: localStorage.getItem('nexus.icon') || 'nexus' }; }
      catch { return { title: '', icon: 'nexus' }; }
    })();
    try { window.name = JSON.stringify(cloak); } catch {}
    location.href = target;
  });
  };

  if (document.body) init();
  else document.addEventListener('DOMContentLoaded', init, { once: true });
})();
