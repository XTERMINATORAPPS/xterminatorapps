/* day and night: remembered per visitor, follows the system until they choose */
(function () {
  var d = document.documentElement, q = matchMedia('(prefers-color-scheme: dark)'), saved = null;
  try { saved = localStorage.getItem('xt-theme'); } catch (e) {}
  function set(t) { d.dataset.theme = t; var b = document.querySelector('.daynight'); if (b) { b.setAttribute('aria-checked', t === 'dark'); } dispatchEvent(new Event('themechange')); }
  d.dataset.theme = saved || (q.matches ? 'dark' : 'light');
  q.addEventListener('change', function (e) { if (!saved) set(e.matches ? 'dark' : 'light'); });
  addEventListener('DOMContentLoaded', function () {
    set(d.dataset.theme);
    document.querySelector('.daynight').addEventListener('click', function () { saved = d.dataset.theme === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('xt-theme', saved); } catch (e) {} set(saved); });
    var h = document.querySelector('.head'), m = document.querySelector('.head__open'), n = document.querySelector('.head__nav'), y = scrollY;
    function open(o) { h.classList.toggle('is-open', o); m.setAttribute('aria-expanded', o); m.textContent = o ? 'Close' : 'Menu'; d.style.overflow = o ? 'hidden' : ''; dispatchEvent(new Event('themechange')); }
    m.addEventListener('click', function () { open(!h.classList.contains('is-open')); });
    n.addEventListener('click', function (e) { if (e.target.closest('a')) open(false); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && h.classList.contains('is-open')) { open(false); m.focus(); } });
    matchMedia('(min-width: 861px)').addEventListener('change', function (e) { if (e.matches) open(false); });
    addEventListener('scroll', function () { var s = scrollY, doc = document.querySelector('.manual'), past = doc ? doc.getBoundingClientRect().top < 80 : s > 200; h.classList.toggle('is-page', past); if (Math.abs(s - y) > 6) { h.classList.toggle('is-away', past && s > y && !h.contains(document.activeElement)); y = s; } }, { passive: true });
  });
})();

/* every piece of the logo looks at what is behind it and takes the colours that can be read there */
(function () {
  var d = document.documentElement, parts, busy, cv = document.createElement('canvas'), x, stage, ST = 0;
  var lin = function (v) { v /= 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }, lum = function (c) { return .2126 * lin(c[0]) + .7152 * lin(c[1]) + .0722 * lin(c[2]); };
  var con = function (a, b) { var p = lum(a), q = lum(b); return (Math.max(p, q) + .05) / (Math.min(p, q) + .05); };
  var INK = [28, 23, 38], WOOL = [236, 229, 214], GREEN = [143, 255, 0], VIOLET = [90, 16, 224], css = function (c) { return 'rgb(' + c + ')'; };
  var rgb = function (s) { var m = s.match(/[\d.]+/g); return m && (m.length < 4 || +m[3] > .5) ? [+m[0], +m[1], +m[2]] : null; };
  function paint(p, c) { var b = con(INK, c) > con(WOOL, c) * (p.dark ? .8 : 1.25) ? INK : WOOL, g = con(GREEN, c), v = con(VIOLET, c), a = g * (p.dark ? .8 : 1.25) > v ? GREEN : VIOLET; if (Math.max(g, v) < 3.6) a = b; p.dark = b === INK; if (p.b !== b) { p.b = b; p.e.style.setProperty('--b', css(b)); } if (p.a !== a) { p.a = a; p.e.style.setProperty('--a', css(a)); } }
  function average(src, sx, sy, sw, sh) { x.clearRect(0, 0, 4, 4); x.drawImage(src, sx, sy, sw, sh, 0, 0, 4, 4); var q = x.getImageData(0, 0, 4, 4).data, o = [0, 0, 0]; for (var i = 0; i < 64; i++) if (i % 4 < 3) o[i % 4] += q[i] / 16; return o; }
  var pics = {};
  function picture(e, cx, cy) { /* background pictures, laid out the way CSS lays them out */
    var s = getComputedStyle(e), m = s.backgroundImage.match(/^url\("?(.*?)"?\)/); if (!m) return null; var i = pics[m[1]]; if (!i) { i = pics[m[1]] = new Image(); i.onload = later; i.src = m[1]; } if (!i.naturalWidth) return null;
    var q = e.getBoundingClientRect(), w = i.naturalWidth, h = i.naturalHeight, z = s.backgroundSize.split(' '), k = z[0] === 'cover' ? Math.max(q.width / w, q.height / h) : z[0].slice(-1) === '%' ? q.width * parseFloat(z[0]) / 100 / w : z[1] && z[1].slice(-2) === 'px' ? parseFloat(z[1]) / h : 1, p = s.backgroundPosition.split(' '), f = function (v, free) { return v.slice(-1) === '%' ? free * parseFloat(v) / 100 : parseFloat(v); };
    var u = (cx - q.left - f(p[0], q.width - w * k)) / k, v = (cy - q.top - f(p[1], q.height - h * k)) / k; if (u < 0 || v < 0 || u > w || v > h) return null; try { return average(i, Math.max(0, u - 6 / k), Math.max(0, v - 6 / k), 12 / k, 12 / k); } catch (z2) { return null; } }
  function behind(r, canvas) {
    var cx = r.left + r.width / 2, cy = r.top + r.height / 2, l = document.elementsFromPoint(cx, cy);
    for (var i = 0; i < l.length; i++) { var e = l[i]; var nv = e.closest('.head.is-open .head__nav'); if (nv) return rgb(getComputedStyle(nv).backgroundColor); if (e.closest('.head__logo, .head__side')) continue;
      if (/^(IMG|VIDEO)$/.test(e.tagName) && (e.naturalWidth || e.videoWidth)) { var w = e.naturalWidth || e.videoWidth, h = e.naturalHeight || e.videoHeight, q = e.getBoundingClientRect(), k = Math.max(q.width / w, q.height / h); try { return average(e, (cx - 4 - q.left - (q.width - w * k) / 2) / k, (cy - 4 - q.top - (q.height - h * k) / 2) / k, 8 / k, 8 / k); } catch (z) {} }
      var pic = picture(e, cx, cy); if (pic) return pic;
      if (e === document.body || e === d) break; var c = rgb(getComputedStyle(e).backgroundColor); if (c) return c; }
    if (stage) { if (canvas) { var s = canvas.getBoundingClientRect(), z = canvas.width / s.width; return average(canvas, (r.left - s.left) * z, (r.top - s.top) * z, r.width * z, r.height * z); } return stage.classList.contains('is-live') ? null : picture(stage, cx, cy); }
    return rgb(getComputedStyle(document.body).backgroundColor) || WOOL;
  }
  function look(canvas) { if (!parts) return; for (var i = 0; i < parts.length; i++) { var c = behind(parts[i].e.getBoundingClientRect(), canvas); if (c) paint(parts[i], c); } }
  function later() { if (!busy) { busy = 1; requestAnimationFrame(function () { busy = 0; look(null); }); } }
  window.xtLogo = function (canvas) { var n = performance.now(); if (n - ST > 90) { ST = n; look(canvas); } };
  addEventListener('DOMContentLoaded', function () { cv.width = cv.height = 4; x = cv.getContext('2d', { willReadFrequently: true }); stage = document.getElementById('stage');
    parts = [].map.call(document.querySelectorAll('.head__logo .mk, .head__logo .wd > g'), function (e) { return { e: e }; });
    if (stage) parts.forEach(function (p) { paint(p, rgb(getComputedStyle(document.body).backgroundColor) || [150, 146, 142]); });
    later(); addEventListener('scroll', later, { passive: true }); addEventListener('resize', later); addEventListener('load', later); addEventListener('themechange', function () { setTimeout(later, 60); }); });
})();
