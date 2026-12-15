(() => {
  const get = (n, d) => { try { return localStorage.getItem('nexus.' + n) ?? d; } catch { return d; } };
  try {
    const savedTheme = get('theme', 'ember');
    const theme = savedTheme === 'light' ? 'ember' : savedTheme;
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.motion = get('motion', 'off');
  } catch {}
  const set = (n, v) => {
    try {
      localStorage.setItem('nexus.' + n, v);
      if (n === 'theme') window.dispatchEvent(new CustomEvent('nexus:settings-change', { detail: { key: n } }));
    } catch {}
  };
  const mark = (c) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="${c}" stroke="${c}" stroke-width="2" stroke-linejoin="round"><path d="M8 9l16 7-11 8z" fill="none"/><circle cx="8" cy="9" r="4"/><circle cx="24" cy="16" r="4"/><circle cx="13" cy="24" r="4"/></svg>`;
  const icons = {
    nexus: mark('#ff8a3d'),
    google: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="16" r="11" fill="#fff"/><path d="M17 16v-5h-1c-4 0-7 3-7 7s3 7 7 7c3.5 0 6.5-2.5 6.5-6.5V16H17z" fill="#4285f4"/><path d="M16 11c2.5 0 4.5 1 6 2.5l3-3A13 13 0 0 0 16 6 10 10 0 0 0 7.5 11L11 15c1-2.5 2.5-4 5-4z" fill="#ea4335"/><path d="M22.5 13.5c.5 1 .5 2 .5 2.5h-6v4h3.5c-.5 1-1.5 1.5-3 1.5-2.5 0-4-1.5-5-3l-4 3A10 10 0 0 0 17 25c5.5 0 9-4 9-9h-3.5z" fill="#34a853"/><path d="M11.5 18.5c-.5-1.5-.5-3 0-4.5L8 10.5A10 10 0 0 0 6 16c0 2 1 4 2 5.5l3.5-3z" fill="#fbbc05"/></svg>',
    docs: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M8 3h11l5 5v21H8z" fill="#4285f4"/><path d="M19 3v6h6" fill="#a8c7fa"/><path d="M12 14h8M12 19h8M12 24h5" stroke="#fff" stroke-width="2"/></svg>',
    clever: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="2" y="2" width="28" height="28" rx="7" fill="#1464b4"/><path d="M20 9a8 8 0 1 0 0 14v-5a3 3 0 1 1 0-4z" fill="#fff"/><circle cx="22" cy="16" r="2" fill="#fdbd2b"/></svg>',
    iready: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="2" y="2" width="28" height="28" rx="7" fill="#6b4ea0"/><path d="M9 8h3v16H9zm5 6h3v10h-3zm5-3h3v13h-3zm5-5h2v18h-2z" fill="#fff"/><circle cx="22" cy="8" r="2" fill="#f4a942"/></svg>',
    classroom: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="3" y="6" width="26" height="20" rx="3" fill="#fff"/><rect x="5" y="8" width="22" height="16" rx="2" fill="#fbbc04"/><circle cx="16" cy="13" r="3" fill="#34a853"/><path d="M9 22c1-4 13-4 14 0" fill="#4285f4"/></svg>',
    doc: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="7" y="4" width="18" height="24" rx="2" fill="#4a86f7"/><path d="M11 12h10M11 17h10M11 22h6" stroke="#fff" stroke-width="2"/></svg>',
    tab: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect x="4" y="6" width="24" height="20" rx="3" fill="#9aa0b4"/></svg>'
  };
  function applyCloak(target = document) {
    const title = get('tabTitle', 'nexus');
    target.title = title || 'nexus';
    const kind = get('icon', 'nexus');
    const href = kind === 'custom' && get('iconUrl', '')
      ? get('iconUrl', '') : 'data:image/svg+xml,' + encodeURIComponent(icons[kind] || icons.nexus);
    let l = target.querySelector('link[rel~=icon]');
    if (!l) { l = target.createElement('link'); l.rel = 'icon'; target.head.append(l); }
    l.href = href;
  }
  window.Nexus = { get, set, applyCloak };
  applyCloak();
  const applyBackground = () => {
    if (!document.body) {
      document.addEventListener('DOMContentLoaded', applyBackground, { once: true });
      return;
    }
    let bg = document.getElementById('custom-bg');
    if (!bg) {
      bg = document.createElement('div');
      bg.id = 'custom-bg';
      bg.setAttribute('aria-hidden', 'true');
      document.body.prepend(bg);
    }
    const url = get('backgroundUrl', '').trim();
    const opacity = Number(get('backgroundOpacity', '20')) / 100;
    const blur = Number(get('backgroundBlur', '0'));
    bg.style.backgroundImage = url ? `url("${url.replace(/["\\]/g, '\\$&')}")` : 'none';
    bg.style.opacity = url ? String(opacity) : '0';
    bg.style.filter = `blur(${blur}px)`;
  };
  Nexus.applyBackground = applyBackground;
  applyBackground();
  document.addEventListener('DOMContentLoaded', () => {
    if (document.querySelector('.bar')) return;
    const ico = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
    const nav = [
      ['/tools', 'tools', 'M4 20l9-9M13 11a4 4 0 0 0 6-5l-3 3-3-3 3-3a4 4 0 0 0-5 6'],
      ['/bookmarks', 'bookmarks', 'M6 4h12v17l-6-4-6 4z'],
      ['/games', 'games', 'M6 9h12a4 4 0 0 1 3.8 5l-1 3a2 2 0 0 1-3.3.8L15 15H9l-2.5 2.8a2 2 0 0 1-3.3-.8l-1-3A4 4 0 0 1 6 9zM8 11v4m-2-2h4m6-1h.01M18 14h.01'],
      ['/settings', 'settings', 'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4']
    ];
    const p = location.pathname.replace(/\.html$/, '');
    document.body.insertAdjacentHTML('afterbegin',
      `<header class="bar"><a class="brand" href="/">${mark('currentColor')}nexus</a><nav aria-label="Main">${
        nav.map(([h, t, d]) => `<a href="${h}" aria-label="${t}" title="${t}"${h === p ? ' aria-current="page"' : ''}>${ico(d)}</a>`).join('')}</nav></header>`);
  });
})();
