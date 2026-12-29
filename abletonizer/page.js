/* Abletonizer page: style switcher that keeps the beat, the set drawn in time, and videos that only run on screen. */
(() => {
  const $ = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const play = v => { if (!calm) v.play().catch(() => {}) };
  const screen = $('#screen'), sound = $('#sound');
  let now = $('#loop');
  const made = { 'broken-emperor': now };

  // --- the same song in another style, from the same moment
  let turn = 0;
  all('.pick button').forEach(b => b.addEventListener('click', () => {
    all('.pick button').forEach(o => o.setAttribute('aria-pressed', o === b));
    const k = b.dataset.v, id = ++turn;
    let v = made[k];
    if (!v) {
      v = made[k] = now.cloneNode();
      v.id = ''; v.src = `v/${k}.mp4`; v.poster = `v/${k}.jpg`; v.setAttribute('aria-label', 'The same song in the style ' + b.textContent);
    }
    if (v === now) return;
    const swap = () => {
      if (id !== turn || v === now) return;
      const old = now;
      v.muted = old.muted;
      v.currentTime = Math.min(old.currentTime, (v.duration || 7.7) - .05);
      old.replaceWith(v); now = v;
      calm ? v.pause() : play(v);
      old.pause(); old.muted = true;
    };
    if (v.readyState >= 3) swap(); else { v.addEventListener('canplay', swap, { once: true }); v.load(); }
    if (innerWidth <= 1180) b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  }));
  sound.addEventListener('click', () => {
    now.muted = !now.muted; now.play().catch(() => {});
    sound.setAttribute('aria-pressed', !now.muted); sound.textContent = now.muted ? 'Play sound' : 'Mute';
  });

  // --- the set: 4 bars, 6 tracks
  const cv = $('#arr'), g = cv.getContext('2d'), BEATS = 16, SPB = 60 / 124;
  let W, H, D;
  const size = () => { D = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * D; cv.height = H * D; };
  function draw() {
    const b = (now.currentTime / SPB) % BEATS, name = W < 620 ? 62 : 110, x0 = name, w = W - x0, row = H / SET.length;
    g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H);
    g.font = `700 ${W < 620 ? 13 : 16}px Text, sans-serif`; g.textBaseline = 'middle';
    SET.forEach(([n, span, notes], i) => {
      const y = i * row, h = row - 4;
      g.fillStyle = '#121310'; g.fillText(n, 0, y + h / 2);
      g.beginPath(); g.roundRect(x0, y, w, h, 5); g.fill();
      const nh = Math.max(3, Math.min(h * .3, h * .8 / (span + 1) * 1.5));
      for (const [t, d, k] of notes) {
        const on = b >= t && b < t + Math.max(d, .22), past = b >= t;
        g.fillStyle = on ? '#ffffff' : past ? '#d4ff3a' : '#7f8a49';
        const nx = x0 + t / BEATS * w, nw = Math.max(2, d / BEATS * w - 1.5), ny = y + h * .1 + (h * .8 - nh) * (span ? 1 - k / span : .5);
        g.fillRect(nx, ny, nw, nh);
      }
    });
    const px = x0 + b / BEATS * w;
    g.fillStyle = '#ff4b2b'; g.fillRect(px - 1.5, 0, 3, H - 4);
  }
  let seen = true;
  const tick = () => { if (seen) draw(); if (!calm) requestAnimationFrame(tick) };
  size(); addEventListener('resize', () => { size(); draw() });
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(tick);
  new IntersectionObserver(e => { seen = e[0].isIntersecting }).observe(cv);
  new IntersectionObserver(e => { e[0].isIntersecting ? play(now) : now.muted && now.pause() }).observe(screen);

  // --- everything else plays only while it is on screen
  const eye = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting: i }) => {
    if (i) { if (!v.src && v.dataset.src) v.src = v.dataset.src; play(v) } else v.pause();
  }), { rootMargin: '80px' });
  all('.auto, .grid video').forEach(v => eye.observe(v));
  // No mouse: the row in the middle of the screen gets its color.
  if (matchMedia('(hover: none)').matches) {
    const mid = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('on', e.isIntersecting)), { rootMargin: '-42% 0px -42% 0px' });
    all('.grid figure').forEach(f => mid.observe(f));
  }

  // --- the YouTube player loads only when asked
  all('[data-yt]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${a.dataset.yt}?autoplay=1&rel=0`; f.title = 'Abletonizer video'; f.allow = 'autoplay; encrypted-media; picture-in-picture'; f.allowFullscreen = true;
    a.replaceWith(f);
  }));
})();
