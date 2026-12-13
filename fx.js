(() => {
  if (document.body.classList.contains('play') || Nexus.get('fx', 'on') === 'off') return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const c = document.createElement('canvas');
  c.id = 'stars'; c.setAttribute('aria-hidden', 'true'); document.body.prepend(c);
  const x = c.getContext('2d');
  let w, h, s = [], px = 0, py = 0, comet = null;
  function size() {
    const d = devicePixelRatio || 1;
    w = innerWidth; h = innerHeight; c.width = w * d; c.height = h * d; x.setTransform(d, 0, 0, d, 0, 0);
    s = Array.from({ length: Math.round(w * h / 9000) }, () => ({ x: Math.random() * w, y: Math.random() * h, z: Math.random() * .9 + .1, p: Math.random() * 6.28 }));
  }
  addEventListener('resize', size);
  addEventListener('pointermove', (e) => { px = e.clientX / w - .5; py = e.clientY / h - .5; });
  function frame(t) {
    const cs = getComputedStyle(document.documentElement);
    x.clearRect(0, 0, w, h);
    x.fillStyle = cs.getPropertyValue('--star').trim();
    for (const a of s) {
      const drift = calm ? 0 : t * a.z * .006;
      const sx = ((a.x + drift - px * a.z * 24) % w + w) % w;
      const sy = ((a.y - drift * .35 - py * a.z * 24) % h + h) % h;
      x.fillStyle = cs.getPropertyValue(a.p < .8 ? '--acc' : '--star').trim();
      x.globalAlpha = a.z * (calm ? 1 : .6 + .4 * Math.sin(t / 700 + a.p));
      x.beginPath(); x.arc(sx, sy, a.z > .9 ? 2 : a.z > .6 ? 1.3 : .8, 0, 6.29); x.fill();
    }
    if (!calm) {
      if (!comet && Math.random() < .003) comet = { x: Math.random() * w, y: -10, vx: 7, vy: 4 };
      if (comet) {
        x.fillStyle = cs.getPropertyValue('--acc').trim();
        for (let i = 0; i < 6; i++) { x.globalAlpha = 1 - i / 6; x.fillRect(Math.round(comet.x - i * 7), Math.round(comet.y - i * 4), 3, 3); }
        comet.x += comet.vx; comet.y += comet.vy;
        if (comet.x > w + 20 || comet.y > h + 20) comet = null;
      }
    }
    x.globalAlpha = 1;
    if (!calm) requestAnimationFrame(frame);
  }
  size(); requestAnimationFrame(frame);
})();
