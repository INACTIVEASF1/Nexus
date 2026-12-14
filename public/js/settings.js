const saved = document.getElementById('saved');
document.querySelectorAll('[data-k]').forEach((el) => {
  const saved = Nexus.get(el.dataset.k, el.dataset.d || '');
  el.value = el.dataset.k === 'theme' && saved === 'light' ? 'ember' : saved;
  if (el.dataset.k === 'theme' && saved === 'light') Nexus.set('theme', 'ember');
  if (el.dataset.k === 'theme' && !el.value) {
    el.value = el.dataset.d || 'ember';
    Nexus.set(el.dataset.k, el.value);
  }
  el.addEventListener('change', () => {
    Nexus.set(el.dataset.k, el.value.trim());
    if (el.dataset.k === 'iconUrl' && el.value.trim()) Nexus.set('icon', 'custom');
    Nexus.applyCloak();
    saved.textContent = 'saved';
  });
});
document.querySelector('[data-k="cloak"]').addEventListener('change', (event) => {
  const presets = {
    none: ['', 'nexus'], google: ['Google', 'google'], docs: ['Google Docs', 'docs'],
    clever: ['Clever | Portal', 'clever'], iready: ['i-Ready', 'iready'],
    classroom: ['Google Classroom', 'classroom']
  };
  const [title, icon] = presets[event.target.value] || ['', 'nexus'];
  Nexus.set('cloak', event.target.value);
  Nexus.set('tabTitle', title);
  Nexus.set('icon', icon);
  Nexus.applyCloak();
  saved.textContent = 'saved';
});
document.querySelector('[data-k="motion"]').addEventListener('change', (event) => {
  document.documentElement.dataset.motion = event.target.value;
});
const applyTheme = () => {
  const theme = Nexus.get('theme', 'ember');
  document.documentElement.dataset.theme = theme;
};
applyTheme();
document.documentElement.dataset.motion = Nexus.get('motion', 'off');
document.documentElement.dataset.theme = Nexus.get('theme', 'ember');
document.querySelector('[data-k="theme"]').addEventListener('change', applyTheme);
document.querySelector('[data-k="motion"]').addEventListener('change', (event) => {
  document.documentElement.dataset.motion = event.target.value;
});
document.querySelectorAll('[data-k="backgroundUrl"],[data-k="backgroundOpacity"],[data-k="backgroundBlur"]').forEach((el) => {
  el.addEventListener('change', () => Nexus.applyBackground());
});
document.getElementById('reset').onclick = () => {
  try { Object.keys(localStorage).filter((k) => k.startsWith('nexus.')).forEach((k) => localStorage.removeItem(k)); } catch {}
  location.reload();
};
