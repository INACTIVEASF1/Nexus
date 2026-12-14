(() => {
  let store = null;
  let hashCloak = null;
  const get = (key) => {
    try { return store ? store.getItem('nexus.' + key) : null; } catch { return null; }
  };
  try {
    try { if (window.name) hashCloak = JSON.parse(window.name); } catch {}
    try { store = window.parent.localStorage; } catch {}
    if (!store) { try { store = localStorage; } catch {} }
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
  const palettes = {
    ember: { accent: '#fa9b69', hover: '#ffad7f', soft: 'rgba(250,155,105,.12)', ring: 'rgba(250,155,105,.12)', border: '#30313b', bar: 'rgba(20,21,27,.94)', field: '#111217', ink: '#f4f3f6', muted: '#9899a7', placeholder: '#858693', accentInk: '#24140d' },
    graphite: { accent: '#c3cad4', hover: '#d8dde5', soft: 'rgba(195,202,212,.12)', ring: 'rgba(195,202,212,.11)', border: '#30333a', bar: 'rgba(22,24,28,.96)', field: '#101216', ink: '#f4f5f7', muted: '#9da3af', placeholder: '#858b96', accentInk: '#101216' },
    ocean: { accent: '#63c3d2', hover: '#83d7e3', soft: 'rgba(99,195,210,.12)', ring: 'rgba(99,195,210,.12)', border: '#33444d', bar: 'rgba(20,29,34,.96)', field: '#10161a', ink: '#edf8fa', muted: '#9bb1b8', placeholder: '#7f999f', accentInk: '#09202a' },
    amethyst: { accent: '#b79bff', hover: '#c7b2ff', soft: 'rgba(183,155,255,.13)', ring: 'rgba(183,155,255,.12)', border: '#383247', bar: 'rgba(27,24,36,.96)', field: '#12111a', ink: '#f4f0ff', muted: '#aaa2bd', placeholder: '#89819d', accentInk: '#1b122d' },
    forest: { accent: '#7fc99a', hover: '#9bdbb0', soft: 'rgba(127,201,154,.13)', ring: 'rgba(127,201,154,.12)', border: '#304135', bar: 'rgba(22,30,24,.96)', field: '#101511', ink: '#eff7f0', muted: '#9eafa2', placeholder: '#819387', accentInk: '#102116' },
    rose: { accent: '#f091ad', hover: '#ffaac1', soft: 'rgba(240,145,173,.13)', ring: 'rgba(240,145,173,.12)', border: '#44303b', bar: 'rgba(32,24,29,.96)', field: '#171116', ink: '#fff1f4', muted: '#b6a1aa', placeholder: '#938089', accentInk: '#31121d' },
    sapphire: { accent: '#83a9ff', hover: '#a0bcff', soft: 'rgba(131,169,255,.13)', ring: 'rgba(131,169,255,.12)', border: '#303e54', bar: 'rgba(22,27,38,.96)', field: '#10131b', ink: '#f0f5ff', muted: '#9eabc1', placeholder: '#818fa8', accentInk: '#111a2b' }
  };
  let bar = null;
  const themeProperties = {
    '--proxy-accent': 'accent',
    '--proxy-accent-hover': 'hover',
    '--proxy-soft': 'soft',
    '--proxy-ring': 'ring',
    '--proxy-border': 'border',
    '--proxy-bar': 'bar',
    '--proxy-field': 'field',
    '--proxy-ink': 'ink',
    '--proxy-muted': 'muted',
    '--proxy-placeholder': 'placeholder',
    '--proxy-accent-ink': 'accentInk'
  };
  const applyTheme = () => {
    const themeName = String(get('theme') || hashCloak?.theme || 'ember').trim().toLowerCase();
    const colors = palettes[themeName] || palettes.ember;
    if (document.documentElement.classList.contains('nexus-proxy-error')) {
      document.documentElement.dataset.theme = palettes[themeName] ? themeName : 'ember';
    }
    if (bar) {
      for (const [property, color] of Object.entries(themeProperties)) {
        bar.style.setProperty(property, colors[color]);
      }
    }
  };
  const updateTheme = (event) => {
    if (event.type === 'storage' && event.key && event.key !== 'nexus.theme') return;
    if (event.type === 'nexus:settings-change' && event.detail?.key && event.detail.key !== 'theme') return;
    applyTheme();
  };
  window.addEventListener('storage', updateTheme);
  window.addEventListener('nexus:settings-change', updateTheme);
  try {
    if (window.parent !== window) {
      window.parent.addEventListener('storage', updateTheme);
      window.parent.addEventListener('nexus:settings-change', updateTheme);
    }
  } catch {}
  applyTheme();
  const style = document.createElement('style');
  style.textContent = `
    html.nexus-proxy-ui body { margin-top: 0 !important; padding-top: 76px !important; }
    .nexus-proxy-bar, .nexus-proxy-bar * { box-sizing: border-box !important; font-family: Inter, system-ui, sans-serif !important; }
    .nexus-proxy-bar {
      position: fixed !important; z-index: 2147483647 !important; inset: 0 0 auto !important;
      display: flex !important; align-items: center !important; gap: 9px !important;
      width: 100% !important; height: 60px !important;
      padding: 7px max(16px, calc((100vw - 1200px) / 2)) !important;
      border: 1px solid var(--proxy-border) !important; border-top: 0 !important; border-radius: 0 0 14px 14px !important;
      background: var(--proxy-bar) !important; color: var(--proxy-ink) !important;
      box-shadow: 0 12px 38px rgba(0,0,0,.38), inset 0 1px rgba(255,255,255,.045) !important;
      backdrop-filter: blur(18px) saturate(140%) !important;
      font-size: 13px !important; line-height: 1 !important;
    }
    .nexus-proxy-brand {
      display: flex !important; flex: 0 0 auto !important; align-items: center !important; gap: 7px !important;
      padding: 0 11px 0 5px !important; border-right: 1px solid var(--proxy-border) !important;
      color: var(--proxy-ink) !important;
      font-size: 14px !important; font-weight: 700 !important; letter-spacing: -.4px !important;
    }
    .nexus-proxy-brand svg { display: block !important; width: 24px !important; height: 24px !important; color: var(--proxy-accent) !important; }
    .nexus-proxy-controls { display: flex !important; flex: 0 0 auto !important; align-items: center !important; gap: 2px !important; padding: 2px !important; border: 1px solid var(--proxy-border) !important; border-radius: 12px !important; background: rgba(255,255,255,.025) !important; }
    .nexus-proxy-bar button {
      display: grid !important; flex: 0 0 36px !important; place-items: center !important;
      width: 36px !important; min-width: 36px !important; height: 36px !important; min-height: 36px !important;
      margin: 0 !important; padding: 0 !important; border: 1px solid transparent !important; border-radius: 10px !important;
      background: transparent !important; color: var(--proxy-muted) !important; cursor: pointer !important;
      box-shadow: none !important; font-size: 13px !important; line-height: 1 !important; transform: none !important;
      transition: background .15s ease, color .15s ease, border-color .15s ease !important;
    }
    .nexus-proxy-bar button:hover, .nexus-proxy-bar button:focus-visible {
      border-color: color-mix(in srgb, var(--proxy-accent) 30%, transparent) !important; background: var(--proxy-soft) !important;
      color: var(--proxy-accent) !important; outline: none !important;
    }
    .nexus-proxy-bar button svg { display: block !important; width: 18px !important; height: 18px !important; }
    .nexus-proxy-bar form {
      display: flex !important; flex: 1 1 auto !important; align-items: center !important; gap: 6px !important;
      min-width: 0 !important; height: 40px !important; margin: 0 !important; padding: 0 4px 0 10px !important;
      border: 1px solid var(--proxy-border) !important; border-radius: 12px !important; background: var(--proxy-field) !important;
      transition: border-color .15s ease, box-shadow .15s ease !important;
    }
    .nexus-proxy-bar form:focus-within {
      border-color: var(--proxy-accent) !important; box-shadow: 0 0 0 3px var(--proxy-ring) !important;
    }
    .nexus-proxy-site-icon { display: grid !important; flex: 0 0 18px !important; place-items: center !important; color: var(--proxy-muted) !important; }
    .nexus-proxy-site-icon svg { display: block !important; width: 16px !important; height: 16px !important; }
    .nexus-proxy-bar input {
      display: block !important; flex: 1 1 auto !important; width: 100% !important; min-width: 0 !important; height: 36px !important;
      margin: 0 !important; padding: 0 !important; border: 0 !important; border-radius: 0 !important;
      outline: 0 !important; background: transparent !important; color: var(--proxy-ink) !important;
      box-shadow: none !important; font-size: 13px !important; font-weight: 500 !important; line-height: 1.2 !important;
    }
    .nexus-proxy-bar input::placeholder { color: var(--proxy-placeholder) !important; opacity: 1 !important; }
    .nexus-proxy-bar .nexus-proxy-submit {
      flex-basis: 30px !important; width: 30px !important; min-width: 30px !important; height: 30px !important; min-height: 30px !important;
      border-radius: 9px !important; background: var(--proxy-accent) !important; color: var(--proxy-accent-ink) !important;
    }
    .nexus-proxy-bar .nexus-proxy-submit:hover, .nexus-proxy-bar .nexus-proxy-submit:focus-visible {
      border-color: transparent !important; background: var(--proxy-accent-hover) !important; color: var(--proxy-accent-ink) !important;
    }
    @media (max-width: 560px) {
      html.nexus-proxy-ui body { padding-top: 66px !important; }
      .nexus-proxy-bar { height: 52px !important; gap: 4px !important; padding: 5px 8px !important; border-radius: 0 0 12px 12px !important; }
      .nexus-proxy-brand { padding: 0 6px 0 3px !important; }
      .nexus-proxy-brand span { display: none !important; }
      .nexus-proxy-controls { gap: 0 !important; }
      .nexus-proxy-bar button { flex-basis: 32px !important; width: 32px !important; min-width: 32px !important; height: 34px !important; min-height: 34px !important; }
      .nexus-proxy-bar form { height: 38px !important; padding-left: 9px !important; }
      .nexus-proxy-bar input { font-size: 12px !important; }
    }
  `;
  document.head.append(style);
  document.documentElement.classList.add('nexus-proxy-ui');

  const init = () => {
  bar = document.createElement('div');
  bar.className = 'nexus-proxy-bar';
  bar.setAttribute('role', 'toolbar');
  bar.setAttribute('aria-label', 'Nexus proxy controls');
  applyTheme();
  bar.innerHTML = `
    <div class="nexus-proxy-brand"><svg viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M7 8.5 24 16 11.5 24z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="7" cy="8.5" r="3" fill="currentColor"/><circle cx="24" cy="16" r="3" fill="currentColor"/><circle cx="11.5" cy="24" r="3" fill="currentColor"/></svg><span>nexus</span></div>
    <div class="nexus-proxy-controls">
      <button type="button" data-action="back" title="Back" aria-label="Back"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m14.5 5-7 7 7 7"/></svg></button>
      <button type="button" data-action="forward" title="Forward" aria-label="Forward"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9.5 5 7 7-7 7"/></svg></button>
      <button type="button" data-action="reload" title="Reload" aria-label="Reload"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 0 0-14.9-3L3 11"/><path d="M3 5v6h6M4 13a8 8 0 0 0 14.9 3L21 13"/><path d="M21 19v-6h-6"/></svg></button>
      <button type="button" data-action="home" title="Home" aria-label="Nexus home"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3.5 10 8.5-7 8.5 7"/><path d="M5.5 9v11h13V9M9.5 20v-6h5v6"/></svg></button>
    </div>
    <form role="search"><span class="nexus-proxy-site-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M3.5 9h17M3.5 15h17M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg></span><input aria-label="Search or enter an address" placeholder="Search or enter an address" autocomplete="off" spellcheck="false"><button class="nexus-proxy-submit" type="submit" title="Go" aria-label="Go"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7"/></svg></button></form>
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
      try {
        return {
          title: localStorage.getItem('nexus.tabTitle') || '',
          icon: localStorage.getItem('nexus.icon') || 'nexus',
          theme: get('theme') || hashCloak?.theme || 'ember'
        };
      } catch {
        return { title: '', icon: 'nexus', theme: 'ember' };
      }
    })();
    try { window.name = JSON.stringify(cloak); } catch {}
    location.href = target;
  });
  };

  if (document.body) init();
  else document.addEventListener('DOMContentLoaded', init, { once: true });
})();
