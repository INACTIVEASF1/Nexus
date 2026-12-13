const grid = document.getElementById('grid'), q = document.getElementById('q'), info = document.getElementById('info');
const chips = document.querySelectorAll('[data-t]');
let all = [], tag = 'all';
function draw() {
  const t = q.value.trim().toLowerCase();
  const list = all.filter((x) => (tag === 'all' || x.tags.includes(tag)) && x.name.toLowerCase().includes(t));
  grid.innerHTML = list.map((x) => Nexus.tile(x)).join('');
  info.textContent = list.length ? `${list.length} game${list.length === 1 ? '' : 's'}` : 'no games found';
}
chips.forEach((b) => b.addEventListener('click', () => {
  tag = b.dataset.t; chips.forEach((c) => c.setAttribute('aria-pressed', c === b)); draw();
}));
q.addEventListener('input', draw);
addEventListener('keydown', (e) => { if (e.key === '/' && document.activeElement !== q) { e.preventDefault(); q.focus(); } });
fetch('/data/games.json').then((r) => r.json()).then((g) => { all = g; draw(); })
  .catch(() => { info.textContent = 'game list failed to load'; });
