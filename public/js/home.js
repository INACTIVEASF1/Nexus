const form = document.getElementById('go'), q = document.getElementById('q'), st = document.getElementById('status');
const searchShell = document.querySelector('.home-search-shell');
const historyToggle = document.getElementById('historyToggle');
const historyPanel = document.getElementById('searchHistoryPanel');
function closeSearchHistory() {
  historyPanel.hidden = true;
  historyToggle.setAttribute('aria-expanded', 'false');
}
historyToggle.addEventListener('click', () => {
  const opening = historyPanel.hidden;
  renderHistory();
  historyPanel.hidden = !opening;
  historyToggle.setAttribute('aria-expanded', String(opening));
});
document.addEventListener('click', (event) => {
  if (!searchShell.contains(event.target)) closeSearchHistory();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeSearchHistory();
});
const defaultApps = [
  { name: 'Google', url: 'https://google.com' },
  { name: 'YouTube', url: 'https://youtube.com' },
  { name: 'Discord', url: 'https://discord.com' },
  { name: 'Reddit', url: 'https://www.reddit.com' },
  { name: 'Instagram', url: 'https://www.instagram.com' },
  { name: 'Spotify', url: 'https://open.spotify.com' },
  { name: 'Gmail', url: 'https://mail.google.com' },
  { name: 'Docs', url: 'https://docs.google.com' }
];
function getApps() {
  try {
    const saved = JSON.parse(localStorage.getItem('nexus.shortcuts') || 'null');
    if (Array.isArray(saved)) {
      return saved.filter((app) => {
        if (!app || typeof app.name !== 'string' || !app.name.trim() || typeof app.url !== 'string') return false;
        try {
          return ['http:', 'https:'].includes(new URL(app.url).protocol);
        } catch {
          return false;
        }
      });
    }
  } catch {}
  return defaultApps;
}
function saveApps(apps) {
  try {
    localStorage.setItem('nexus.shortcuts', JSON.stringify(apps));
    renderApps();
    return true;
  } catch (error) {
    st.textContent = `could not save shortcut: ${error.message}`;
    return false;
  }
}
function renderApps() {
  const container = document.querySelector('.apps');
  container.replaceChildren();
  getApps().forEach((app, index) => {
    const tile = document.createElement('div');
    tile.className = 'app';
    const launch = document.createElement('button');
    launch.className = 'app-launch';
    launch.type = 'button';
    const icon = document.createElement('i');
    const img = document.createElement('img');
    try {
      img.src = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(new URL(app.url).hostname)}&sz=64`;
    } catch {
      img.src = 'data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAAC';
    }
    img.alt = '';
    icon.append(img);
    const name = document.createElement('span');
    name.textContent = app.name;
    launch.append(icon, name);
    launch.addEventListener('click', () => { q.value = app.url; form.requestSubmit(); });
    const remove = document.createElement('button');
    remove.className = 'app-remove';
    remove.type = 'button';
    remove.textContent = '−';
    remove.setAttribute('aria-label', `Remove ${app.name}`);
    remove.title = `Remove ${app.name}`;
    remove.addEventListener('click', () => {
      const apps = getApps();
      apps.splice(index, 1);
      saveApps(apps);
    });
    tile.append(launch, remove);
    container.append(tile);
  });
  const add = document.createElement('div');
  add.className = 'app add-app';
  const addButton = document.createElement('button');
  addButton.className = 'app-launch';
  addButton.type = 'button';
  addButton.setAttribute('aria-label', 'Add shortcut');
  addButton.innerHTML = '<i aria-hidden="true">+</i><span>add</span>';
  addButton.addEventListener('click', () => {
    document.getElementById('shortcutDialog').showModal();
    document.getElementById('shortcutName').focus();
  });
  add.append(addButton);
  container.append(add);
}
renderApps();
const shortcutDialog = document.getElementById('shortcutDialog');
const shortcutForm = document.getElementById('shortcutForm');
shortcutForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const name = document.getElementById('shortcutName').value.trim();
  const rawUrl = document.getElementById('shortcutUrl').value.trim();
  if (!name) {
    st.textContent = 'enter a name for the shortcut';
    return;
  }
  let url;
  try {
    url = new URL(rawUrl);
  } catch {
    st.textContent = 'enter a valid website address';
    return;
  }
  if (!['http:', 'https:'].includes(url.protocol)) {
    st.textContent = 'shortcut address must start with http:// or https://';
    return;
  }
  if (!saveApps([...getApps(), { name, url: url.href }])) return;
  shortcutForm.reset();
  shortcutDialog.close();
  st.textContent = 'shortcut added';
});
document.getElementById('closeShortcut').addEventListener('click', () => shortcutDialog.close());
document.getElementById('cancelShortcut').addEventListener('click', () => shortcutDialog.close());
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
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const v = q.value.trim();
  if (!v) return;
  try {
    const history = JSON.parse(localStorage.getItem('nexus.searchHistory') || '[]');
    const next = [v, ...(Array.isArray(history) ? history.filter((item) => item !== v) : [])].slice(0, 10);
    localStorage.setItem('nexus.searchHistory', JSON.stringify(next));
  } catch {}
  renderHistory();
  st.textContent = 'connecting…';
  try {
    await NexusProxy.ensureWorker();
  } catch (err) {
    st.textContent = err.message;
    return;
  }
  const target = __uv$config.prefix + __uv$config.encodeUrl(toUrl(v, engines[Nexus.get('engine', 'duckduckgo')] || engines.duckduckgo));
  const cloak = {
    title: localStorage.getItem('nexus.tabTitle') || '',
    icon: localStorage.getItem('nexus.icon') || 'nexus',
    theme: Nexus.get('theme', 'ember')
  };
  try { window.name = JSON.stringify(cloak); } catch {}
  if (Nexus.get('proxyMode', 'proxy') === 'tab') {
    const w = open(target, '_blank', 'noopener,noreferrer');
    if (!w) st.textContent = 'pop-ups are blocked. allow them and retry.';
  } else {
    location.href = target;
  }
});
function renderHistory() {
  historyPanel.replaceChildren();
  let history = [];
  try {
    const saved = JSON.parse(localStorage.getItem('nexus.searchHistory') || '[]');
    if (Array.isArray(saved)) history = saved.filter((value) => typeof value === 'string' && value.trim()).slice(0, 10);
  } catch {}
  if (!history.length) {
    const empty = document.createElement('p');
    empty.className = 'search-history-empty';
    empty.textContent = 'No recent searches';
    historyPanel.append(empty);
    return;
  }
  history.forEach((value) => {
    const item = document.createElement('button');
    item.type = 'button';
    item.className = 'search-history-item';
    item.textContent = value;
    item.addEventListener('click', () => {
      q.value = value;
      closeSearchHistory();
      form.requestSubmit();
    });
    historyPanel.append(item);
  });
}
renderHistory();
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

const health = document.getElementById('health');
async function checkHealth() {
  if (!health) return;
  health.dataset.state = 'checking';
  health.querySelector('b').textContent = 'checking';
  try {
    const r = await fetch('/bare/', { cache: 'no-store' });
    if (!r.ok) throw new Error();
    health.dataset.state = 'connected';
    health.querySelector('b').textContent = navigator.onLine ? 'proxy connected' : 'server connected';
  } catch {
    health.dataset.state = 'offline';
    health.querySelector('b').textContent = 'proxy offline';
  }
}
health?.addEventListener('click', checkHealth);
checkHealth();
