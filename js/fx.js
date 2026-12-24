/* Focusero — "oyun hissi" katmanı: parçacıklar, uçan ödüller, sayaçlar, sarsıntılar */
const FX = (() => {
  let app, cv, cx, layer, parts = [], raf = null, dpr = 1;
  const reduced = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function init() {
    app = document.getElementById('app');
    cv = document.getElementById('fx');
    layer = document.getElementById('layer');
    cx = cv.getContext('2d');
    resize();
    window.addEventListener('resize', resize);
  }
  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    const r = app.getBoundingClientRect();
    cv.width = r.width * dpr; cv.height = r.height * dpr;
    cv.style.width = r.width + 'px'; cv.style.height = r.height + 'px';
  }
  /* Eleman merkezi (#app koordinatlarında) */
  function center(el) {
    const a = app.getBoundingClientRect();
    const r = (el.getBoundingClientRect ? el : document.querySelector(el)).getBoundingClientRect();
    return { x: r.left - a.left + r.width / 2, y: r.top - a.top + r.height / 2, w: r.width, h: r.height };
  }

  /* ------------------------------ PARÇACIKLAR ------------------------------ */
  function drawStar(c, r) {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r;
      c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    c.closePath(); c.fill();
  }
  function loop() {
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx.clearRect(0, 0, cv.width, cv.height);
    parts = parts.filter((p) => p.life > 0);
    for (const p of parts) {
      p.life -= 1 / 60; p.vy += p.g; p.vx *= p.drag; p.vy *= p.drag;
      p.x += p.vx; p.y += p.vy; p.rot += p.vr;
      const k = Math.max(0, Math.min(1, p.life / p.max));
      cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot);
      cx.globalAlpha = p.fade ? k : Math.min(1, k * 3);
      cx.fillStyle = p.color;
      const s = p.size * (p.shrink ? (0.3 + 0.7 * k) : 1);
      if (p.shape === 'star') drawStar(cx, s);
      else if (p.shape === 'rect') { cx.scale(1, Math.cos(p.rot * 3)); cx.fillRect(-s, -s * 0.6, s * 2, s * 1.2); }
      else if (p.shape === 'spark') { cx.fillRect(-s * 2, -s * 0.25, s * 4, s * 0.5); }
      else { cx.beginPath(); cx.arc(0, 0, s, 0, 6.283); cx.fill(); }
      cx.restore();
    }
    if (parts.length) raf = requestAnimationFrame(loop); else { raf = null; cx.clearRect(0, 0, cv.width, cv.height); }
  }
  function add(p) { parts.push(p); if (!raf) raf = requestAnimationFrame(loop); }

  function burst(x, y, o = {}) {
    if (typeof x === 'object') { const c = center(x); o = y || {}; x = c.x; y = c.y; }
    const n = reduced() ? Math.ceil((o.count || 24) / 4) : (o.count || 24);
    const colors = o.colors || ['#ffd24a', '#fff', '#7ff6ff', '#ff8ad0'];
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, sp = (o.speed || 7) * (0.35 + Math.random() * 0.8);
      const life = (o.life || 0.9) * (0.6 + Math.random() * 0.6);
      add({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (o.up || 0), g: o.gravity ?? 0.18, drag: o.drag || 0.96,
        size: (o.size || 5) * (0.6 + Math.random() * 0.8), color: colors[i % colors.length], shape: o.shape || (i % 3 ? 'star' : 'circle'),
        rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, life, max: life, fade: true, shrink: true });
    }
  }
  function confetti(o = {}) {
    const r = app.getBoundingClientRect();
    const n = reduced() ? 20 : (o.count || 110);
    const colors = ['#ff4a5e', '#ffd24a', '#4cc137', '#3a9df5', '#9d5cf5', '#ff8ad0', '#fff'];
    for (let i = 0; i < n; i++) {
      const life = 2.4 + Math.random() * 1.6;
      const side = i % 2 ? 1 : -1;
      add({ x: side > 0 ? r.width + 10 : -10, y: r.height * (0.25 + Math.random() * 0.35), vx: -side * (4 + Math.random() * 7), vy: -(6 + Math.random() * 8),
        g: 0.2, drag: 0.985, size: 4 + Math.random() * 4, color: colors[i % colors.length], shape: 'rect', rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4,
        life, max: life, fade: false });
    }
  }
  function sparkleAt(el, n = 6, colors) { const c = center(el); burst(c.x, c.y, { count: n, speed: 3, gravity: 0.02, size: 4, colors: colors || ['#fff', '#fff6b0'], life: 0.7 }); }

  /* ------------------------------ UÇAN ÖDÜLLER ------------------------------ */
  function flyTo(from, to, iconHTML, n = 8, o = {}) {
    return new Promise((resolve) => {
      const target = typeof to === 'string' ? document.querySelector(to) : to;
      if (!target) { resolve(); return; }
      const a = typeof from.x === 'number' ? from : center(from);
      const b = center(target);
      let done = 0;
      n = reduced() ? Math.min(3, n) : n;
      for (let i = 0; i < n; i++) {
        const el = document.createElement('div');
        el.className = 'fly';
        el.innerHTML = iconHTML;
        const sz = o.size || 34;
        el.style.width = el.style.height = sz + 'px';
        layer.appendChild(el);
        const sx = a.x + (Math.random() - 0.5) * (o.spread || 90), sy = a.y + (Math.random() - 0.5) * (o.spread || 90);
        const cx1 = (sx + b.x) / 2 + (Math.random() - 0.5) * 160, cy1 = Math.min(sy, b.y) - 60 - Math.random() * 80;
        const frames = [];
        for (let k = 0; k <= 14; k++) {
          const t = k / 14, e = t < 0.25 ? 0 : (t - 0.25) / 0.75, ee = e * e * (3 - 2 * e);
          const x0 = a.x + (sx - a.x) * Math.min(1, t / 0.25), y0 = a.y + (sy - a.y) * Math.min(1, t / 0.25);
          const x = (1 - ee) * (1 - ee) * x0 + 2 * (1 - ee) * ee * cx1 + ee * ee * b.x;
          const y = (1 - ee) * (1 - ee) * y0 + 2 * (1 - ee) * ee * cy1 + ee * ee * b.y;
          const sc = t < 0.25 ? 0.4 + t * 3.2 : 1.2 - ee * 0.5;
          frames.push({ transform: `translate(${x - sz / 2}px, ${y - sz / 2}px) scale(${sc}) rotate(${t * (i % 2 ? 90 : -90)}deg)`, offset: t });
        }
        const anim = el.animate(frames, { duration: (o.dur || 900) + Math.random() * 200, delay: i * (o.stagger || 55), easing: 'linear', fill: 'both' });
        anim.onfinish = () => {
          el.remove(); done++;
          if (o.sfx !== false) SFX.play(o.sfx || 'coin');
          punch(target, 1.25);
          o.onEach && o.onEach(done, n);
          if (done === n) resolve();
        };
      }
    });
  }

  /* ------------------------------ ELEMAN EFEKTLERİ ------------------------------ */
  function punch(el, s = 1.2) {
    if (!el || !el.animate) return;
    el.animate([{ transform: 'scale(1)' }, { transform: `scale(${s})`, offset: 0.35 }, { transform: 'scale(0.95)', offset: 0.7 }, { transform: 'scale(1)' }], { duration: 280, easing: 'ease-out' });
  }
  function shake(el, amp = 8, dur = 380) {
    if (!el || !el.animate) return;
    const k = [];
    for (let i = 0; i <= 8; i++) { const d = (1 - i / 8) * amp * (i % 2 ? -1 : 1); k.push({ transform: `translateX(${d}px) rotate(${d * 0.3}deg)` }); }
    el.animate(k, { duration: dur, easing: 'linear' });
  }
  function screenShake(amp = 10) { shake(document.getElementById('stage'), amp, 420); }
  function wobble(el) {
    el.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-10deg)' }, { transform: 'rotate(9deg)' }, { transform: 'rotate(-6deg)' }, { transform: 'rotate(4deg)' }, { transform: 'rotate(0)' }], { duration: 520, easing: 'ease-out' });
  }
  function flash(color = '#fff', dur = 450) {
    const f = document.createElement('div');
    f.className = 'flash'; f.style.background = color;
    layer.appendChild(f);
    f.animate([{ opacity: 0.95 }, { opacity: 0 }], { duration: dur, easing: 'ease-out' }).onfinish = () => f.remove();
  }
  function countUp(el, from, to, dur = 700, o = {}) {
    if (!el) return Promise.resolve();
    return new Promise((res) => {
      const t0 = performance.now();
      let lastTick = 0;
      const fmt = o.fmt || ((v) => Math.round(v).toLocaleString('tr-TR'));
      const f = (now) => {
        const t = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - t, 3);
        el.textContent = (o.prefix || '') + fmt(from + (to - from) * e);
        if (o.tick && now - lastTick > 60 && t < 1) { SFX.play('count'); lastTick = now; }
        if (t < 1) requestAnimationFrame(f); else res();
      };
      requestAnimationFrame(f);
    });
  }
  function floatText(x, y, text, color = '#ffd24a') {
    if (typeof x === 'object') { const c = center(x); color = text || color; text = y; x = c.x; y = c.y - c.h / 2; }
    const el = document.createElement('div');
    el.className = 'float-txt ot'; el.textContent = text; el.style.color = color;
    el.style.left = x + 'px'; el.style.top = y + 'px';
    layer.appendChild(el);
    el.animate([{ transform: 'translate(-50%,0) scale(.5)', opacity: 0 }, { transform: 'translate(-50%,-18px) scale(1.2)', opacity: 1, offset: 0.25 }, { transform: 'translate(-50%,-60px) scale(1)', opacity: 0 }], { duration: 1100, easing: 'ease-out' }).onfinish = () => el.remove();
  }
  const rays = (color = '#ffd24a', cls = '') => `<div class="rays ${cls}" style="--rc:${color}"></div><div class="rays rays2 ${cls}" style="--rc:${color}"></div>`;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  function haptic(ms = 10) { try { if (G.s.settings.haptic && navigator.vibrate) navigator.vibrate(ms); } catch (e) {} }

  return { init, resize, center, burst, confetti, sparkleAt, flyTo, punch, shake, screenShake, wobble, flash, countUp, floatText, rays, wait, haptic, reduced };
})();
