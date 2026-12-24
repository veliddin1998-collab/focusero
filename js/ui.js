/* Focusero — UI çatısı: yönlendirici, geçişler, üst bar, alt menü, popup, ödül sahneleri */
const SCREENS = {};
const UI = (() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const html = (s) => { const t = document.createElement('template'); t.innerHTML = s.trim(); return t.content.firstElementChild; };
  let app, stage, topbar, nav, popups, toasts, curtain;
  let cur = null, busy = false;
  const shown = { gold: null, gems: null };
  const api = { hold: false };

  const TABS = [
    { id: 'store', lbl: 'Mağaza', ic: 'shop' },
    { id: 'dragons', lbl: 'Ejderhalar', ic: 'dragon' },
    { id: 'hub', lbl: 'Ana Oda', ic: 'home' },
    ...(DEMO ? [{ id: 'clan', lbl: 'Klan', ic: 'clan' }] : []),
    { id: 'stats', lbl: 'Gelişim', ic: 'stats' },
  ];
  const tabIdx = (id) => TABS.findIndex((t) => t.id === id);

  const fmt = (n) => Math.round(n).toLocaleString('tr-TR');
  const fmtTime = (ms) => {
    const s = Math.max(0, Math.ceil(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
    if (h > 0) return `${h}sa ${String(m).padStart(2, '0')}dk`;
    return `${String(m).padStart(2, '0')}:${String(x).padStart(2, '0')}`;
  };
  const fmtMin = (min) => (min >= 60 ? `${Math.floor(min / 60)} sa${min % 60 ? ' ' + (min % 60) + ' dk' : ''}` : `${min} dk`);

  /* ------------------------------ BAŞLAT ------------------------------ */
  function init() {
    app = $('#app'); stage = $('#stage'); topbar = $('#topbar'); nav = $('#nav');
    popups = $('#popups'); toasts = $('#toasts'); curtain = $('#curtain');
    renderNav(); renderTopbar();

    // Tüm butonlar için ortak his: ses + titreşim + devre dışı geri bildirimi
    document.addEventListener('pointerdown', (e) => {
      const b = e.target.closest('.btn, .tap, .seg-b, .iconbtn, [data-sfx]');
      if (!b) return;
      if (b.classList.contains('off')) { SFX.play('error'); FX.shake(b, 5, 300); FX.haptic(30); return; }
      SFX.play(b.dataset.sfx || 'click'); FX.haptic(8);
    });
    topbar.addEventListener('click', (e) => { const t = e.target.closest('[data-go]'); if (t) go(t.dataset.go); });
    nav.addEventListener('click', (e) => {
      const t = e.target.closest('.tab'); if (!t) return;
      if (cur && cur.def.tab === t.dataset.tab) { FX.punch(t.querySelector('.tab-ic'), 1.15); return; }
      go(t.dataset.tab);
    });
    G.on('change', () => { if (!api.hold) updateBar(); updateDots(); });
    setInterval(updateDots, 5000);
  }

  /* ------------------------------ ÜST BAR / MENÜ ------------------------------ */
  function renderTopbar() {
    const s = G.s;
    topbar.innerHTML = `
      <div class="tb-prof tap" data-go="profile">
        <div class="tb-av">${ART.kidHead(s.faction || 'wind')}</div>
        <div class="tb-lv ot">${s.level}</div>
        <div class="tb-info"><div class="tb-name ot ot-thin">${s.name}</div><div class="bar"><i></i></div></div>
      </div>
      <div class="tb-cur" id="cur-gold"><span class="ic">${ART.icon('coin')}</span><b class="ot">0</b><span class="plus" data-go="store" data-sfx="click">+</span></div>
      <div class="tb-cur" id="cur-gems"><span class="ic">${ART.icon('gem')}</span><b class="ot">0</b><span class="plus" data-go="store" data-sfx="click">+</span></div>`;
    shown.gold = shown.gems = null;
    updateBar(true);
  }
  function updateBar(instant) {
    const s = G.s;
    ['gold', 'gems'].forEach((k) => {
      const el = $(`#cur-${k} b`); if (!el) return;
      if (shown[k] == null || instant) { el.textContent = fmt(s[k]); shown[k] = s[k]; return; }
      if (shown[k] !== s[k]) {
        FX.countUp(el, shown[k], s[k], 600);
        if (s[k] > shown[k]) FX.punch($(`#cur-${k} .ic`), 1.3);
        shown[k] = s[k];
      }
    });
    const lv = $('.tb-lv', topbar);
    if (lv && lv.textContent !== String(s.level)) { lv.textContent = s.level; FX.punch(lv, 1.5); }
    const xb = $('.tb-info .bar > i', topbar); if (xb) xb.style.width = Math.min(100, (s.xp / G.need(s.level)) * 100) + '%';
    const nm = $('.tb-name', topbar); if (nm) nm.textContent = s.name;
    const av = $('.tb-av', topbar); if (av && av.dataset.f !== s.faction) { av.dataset.f = s.faction; av.innerHTML = ART.kidHead(s.faction || 'wind'); }
  }
  function renderNav() {
    nav.innerHTML = TABS.map((t) => `<button class="tab" data-tab="${t.id}" data-sfx="tab" aria-label="${t.lbl}"><span class="tab-ic">${ART.nav(t.ic)}</span><span class="tab-lbl ot">${t.lbl}</span><i class="dot"></i></button>`).join('');
    updateDots();
  }
  function updateDots() {
    if (!G.s) return;
    const set = (id, on, n) => { const d = $(`.tab[data-tab="${id}"] .dot`, nav); if (d) { d.classList.toggle('on', !!on); d.textContent = n || ''; } };
    set('store', G.dailyReady(), '!');
    const ready = G.readyEggs();
    set('dragons', ready || G.anyMerge(), ready || '!');
    set('clan', G.happyInfo().active, '!');
    const st = G.readyChests() + G.unseenBadges();
    set('stats', st, st);
  }
  function setChrome(mode, tab) {
    topbar.classList.toggle('hide', mode !== 'tab' && mode !== 'top');
    nav.classList.toggle('hide', mode !== 'tab');
    $$('.tab', nav).forEach((t) => t.classList.toggle('on', t.dataset.tab === tab));
  }
  function applyFaction() {
    const F = DATA.factions[G.s.faction] || DATA.factions.wind;
    app.style.setProperty('--fac1', F.c1); app.style.setProperty('--fac2', F.c2); app.style.setProperty('--fac3', F.c3);
  }

  /* ------------------------------ YÖNLENDİRİCİ ------------------------------ */
  function dispatch(e) {
    const root = e.currentTarget;
    const t = e.target.closest('[data-act]');
    if (!t || !root.contains(t)) return;
    if (t.classList.contains('off')) { if (t.dataset.why) toast(t.dataset.why, 'warn'); return; }
    const fn = root._acts && root._acts[t.dataset.act];
    if (fn) fn(t, e);
  }
  /* Ortam parçacıklarını (yıldız, toz) rastgele yerleştir */
  function scatter(root) {
    $$('.sp-motes, .hub-motes, .fo-stars, .fa-stars, .ev-sky', root).forEach((box) => {
      [...box.children].forEach((i) => {
        i.style.left = Math.random() * 100 + '%';
        i.style.top = (box.classList.contains('hub-motes') || box.classList.contains('sp-motes') ? 40 + Math.random() * 60 : Math.random() * 100) + '%';
        i.style.animationDelay = -Math.random() * 8 + 's';
      });
    });
  }
  const acts = (el, handlers) => { el._acts = Object.assign(el._acts || {}, handlers); };
  const every = (el, ms, fn) => { const id = setInterval(fn, ms); el._timers.push(id); return id; };
  const later = (el, ms, fn) => { const id = setTimeout(fn, ms); el._timers.push(id); return id; };
  const clearTimers = (el) => { (el._timers || []).forEach((id) => { clearInterval(id); clearTimeout(id); }); el._timers = []; };

  async function go(name, params = {}, opt = {}) {
    const def = SCREENS[name];
    if (!def || busy) return;
    let trans = opt.trans;
    if (!trans) {
      if (def.tab && cur && cur.def.tab) trans = tabIdx(def.tab) > tabIdx(cur.def.tab) ? 'left' : 'right';
      else trans = 'fade';
    }
    busy = true;
    if (trans === 'cloud') { await curtainIn(); }
    const old = cur;
    if (old) { old.def.leave && old.def.leave(old.el); clearTimers(old.el); old.el.style.pointerEvents = 'none'; }
    closeAllPopups();
    const el = document.createElement('div');
    el.className = `screen scr-${name} chrome-${def.chrome || 'none'}`;
    el._timers = [];
    el.addEventListener('click', dispatch);
    cur = { name, el, def, params };
    def.render(el, params);
    scatter(el);
    stage.appendChild(el);
    setChrome(def.chrome, def.tab);
    SFX.music(def.music === undefined ? 'hub' : def.music);

    const D = 260;
    if (old) {
      if (trans === 'cloud' || trans === 'none') old.el.remove();
      else {
        const dx = trans === 'left' ? -40 : trans === 'right' ? 40 : 0;
        old.el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${dx}%) scale(${dx ? 1 : 0.96})` }], { duration: D * 0.8, easing: 'ease-in', fill: 'forwards' }).onfinish = () => old.el.remove();
      }
    }
    if (trans === 'left' || trans === 'right') {
      const dx = trans === 'left' ? 40 : -40;
      el.animate([{ opacity: 0, transform: `translateX(${dx}%)` }, { opacity: 1, transform: 'none' }], { duration: D, easing: 'cubic-bezier(.2,.9,.3,1.1)' });
    } else if (trans === 'fade' || trans === 'zoom') {
      el.animate([{ opacity: 0, transform: 'scale(1.04)' }, { opacity: 1, transform: 'none' }], { duration: D, easing: 'ease-out' });
    }
    def.enter && def.enter(el, params);
    if (trans === 'cloud') await curtainOut();
    busy = false;
  }
  function rerender(params) {
    if (!cur) return;
    clearTimers(cur.el);
    if (params) cur.params = Object.assign(cur.params, params);
    cur.def.render(cur.el, cur.params, true);
    scatter(cur.el);
    cur.def.enter && cur.def.enter(cur.el, cur.params, true);
  }

  function curtainIn() {
    return new Promise((res) => {
      const clouds = () => [0, 1, 2, 3].map(() => ART.cloud()).join('');
      curtain.innerHTML = `<div class="cloud-fill"></div><div class="cloud-l">${clouds()}</div><div class="cloud-r">${clouds()}</div>`;
      curtain.style.pointerEvents = 'auto';
      SFX.play('whoosh');
      const o = { duration: 420, easing: 'cubic-bezier(.3,.8,.4,1)', fill: 'forwards' };
      $('.cloud-l', curtain).animate([{ transform: 'translateX(0)' }, { transform: 'translateX(98%)' }], o);
      $('.cloud-r', curtain).animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-98%)' }], o);
      $('.cloud-fill', curtain).animate([{ opacity: 0 }, { opacity: 0 }, { opacity: 1 }], o).onfinish = res;
    });
  }
  function curtainOut() {
    return new Promise((res) => {
      const o = { duration: 480, delay: 120, easing: 'cubic-bezier(.5,0,.7,.4)', fill: 'forwards' };
      const l = $('.cloud-l', curtain), r = $('.cloud-r', curtain), f = $('.cloud-fill', curtain);
      if (!l) { res(); return; }
      l.animate([{ transform: 'translateX(98%)' }, { transform: 'translateX(0)' }], o);
      r.animate([{ transform: 'translateX(-98%)' }, { transform: 'translateX(0)' }], o);
      f.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }).onfinish = () => { curtain.style.pointerEvents = 'none'; };
      setTimeout(() => { curtain.innerHTML = ''; curtain.style.pointerEvents = 'none'; res(); }, 620);
    });
  }

  /* ------------------------------ POPUP ------------------------------ */
  function popup(o = {}) {
    const w = html(`<div class="pop-wrap ${o.cls || ''}"><div class="pop-back"></div>
      <div class="pop pop-${o.color || 'blue'} ${o.popCls || ''}">
        ${o.title ? `<div class="pop-head"><span class="ot">${o.title}</span></div>` : ''}
        ${o.close !== false ? `<button class="iconbtn pop-x" data-sfx="close" aria-label="Kapat">${ART.icon('close')}</button>` : ''}
        <div class="pop-body"></div>
      </div></div>`);
    const body = $('.pop-body', w);
    if (typeof o.body === 'string') body.innerHTML = o.body; else if (o.body) body.appendChild(o.body);
    w._timers = [];
    w.addEventListener('click', dispatch);
    if (o.acts) acts(w, o.acts);
    popups.appendChild(w);
    if (o.sfx !== false) SFX.play('open');
    let closed = false;
    const api2 = {
      el: w, body,
      close(silent) {
        if (closed) return; closed = true;
        clearTimers(w);
        if (!silent) SFX.play('close');
        $('.pop', w).classList.add('out');
        $('.pop-back', w).animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' });
        setTimeout(() => w.remove(), 200);
        o.onClose && o.onClose();
      },
    };
    w._api = api2;
    const x = $('.pop-x', w); if (x) x.addEventListener('click', () => api2.close(true));
    if (o.close !== false) $('.pop-back', w).addEventListener('click', () => api2.close());
    return api2;
  }
  function closeAllPopups() { $$('.pop-wrap', popups).forEach((w) => w._api && w._api.close(true)); $$('.celebrate', popups).forEach((c) => c.remove()); }
  function confirm(title, text, yes = 'EVET', color = 'blue') {
    return new Promise((res) => {
      let v = false;
      const p = popup({ title, color, onClose: () => res(v),
        body: `<p style="text-align:center;font-size:17px;font-weight:600;margin:4px 0 0">${text}</p><div class="pop-foot"><button class="btn btn-grey" data-act="no">VAZGEÇ</button><button class="btn btn-${color === 'red' ? 'red' : 'green'}" data-act="yes">${yes}</button></div>`,
        acts: { no: () => p.close(), yes: () => { v = true; p.close(true); } } });
    });
  }
  function toast(text, kind = '', icon = '') {
    const t = html(`<div class="toast ${kind}">${icon ? `<span class="ic">${icon}</span>` : ''}<span class="ot ot-thin">${text}</span></div>`);
    toasts.appendChild(t);
    while (toasts.children.length > 3) toasts.firstChild.remove();
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 250); }, 2200);
  }

  /* Ebeveyn kapısı: satın alma ve veli raporu öncesi basit çarpma sorusu */
  function parentGate(reason = 'Bu işlem için bir yetişkinden yardım iste.') {
    return new Promise((res) => {
      const a = 6 + Math.floor(Math.random() * 4), b = 6 + Math.floor(Math.random() * 4), ans = a * b;
      const opts = [ans, ans + a, ans - b].sort(() => Math.random() - 0.5);
      let ok = false;
      const p = popup({ title: 'EBEVEYN KONTROLÜ', color: 'green', onClose: () => res(ok),
        body: `<div style="text-align:center"><div style="width:64px;height:64px;margin:0 auto 6px">${ART.icon('parent')}</div>
          <p style="margin:0 0 10px;font-weight:600">${reason}</p>
          <div class="h1 ot" style="color:#fff;margin:6px 0 14px">${a} × ${b} = ?</div>
          <div class="pop-foot">${opts.map((x) => `<button class="btn btn-blue" data-act="ans" data-v="${x}">${x}</button>`).join('')}</div></div>`,
        acts: { ans: (t) => {
          if (+t.dataset.v === ans) { ok = true; SFX.play('unlock'); p.close(true); }
          else { SFX.play('error'); FX.shake($('.pop', p.el), 10); toast('Yanlış cevap', 'warn'); p.close(true); }
        } } });
    });
  }

  /* ------------------------------ ÖDÜL SAHNELERİ ------------------------------ */
  const itemIcon = (it) => it.kind === 'gold' ? ART.icon('coin') : it.kind === 'gems' ? ART.icon('gem') : it.kind === 'xp' ? ART.icon('xp') : it.kind === 'egg' ? ART.egg(it.r || 0, { moon: it.moon, noShadow: true }) : ART.icon('star');
  function reward(o) {
    return new Promise((res) => {
      const c = html(`<div class="celebrate reward-c">
        ${FX.rays(o.color || '#ffd24a')}
        <div class="title ot">${o.title || 'ÖDÜL!'}</div>
        ${o.sub ? `<div class="subt ot ot-thin">${o.sub}</div>` : ''}
        <div class="reward-items">${o.items.map((it, i) => `<div class="r-item" style="animation-delay:${0.25 + i * 0.14}s" data-kind="${it.kind}"><div class="r-ic">${itemIcon(it)}</div><div class="r-n ot">${it.kind === 'egg' ? (it.label || 'Yumurta') : '+' + fmt(it.n)}</div></div>`).join('')}</div>
        <div class="acts"><button class="btn btn-green btn-lg shine" data-act="ok">${o.btn || 'TOPLA'}</button></div>
      </div>`);
      popups.appendChild(c);
      SFX.play(o.sfx || 'reward'); FX.confetti({ count: 60 });
      o.items.forEach((it, i) => setTimeout(() => SFX.play('pop'), 250 + i * 140));
      $('[data-act="ok"]', c).addEventListener('click', async () => {
        const els = $$('.r-item', c);
        api.hold = true;
        const flights = [];
        o.items.forEach((it, i) => {
          const src = els[i].querySelector('.r-ic');
          if (it.kind === 'gold') flights.push(FX.flyTo(src, '#cur-gold .ic', ART.icon('coin'), 10));
          if (it.kind === 'gems') flights.push(FX.flyTo(src, '#cur-gems .ic', ART.icon('gem'), 8, { sfx: 'gem' }));
        });
        c.classList.add('out');
        setTimeout(() => c.remove(), 250);
        await Promise.all(flights);
        api.hold = false; updateBar();
        res();
      });
    });
  }

  /* Ejderha / yumurta ortaya çıkış sahnesi (kuluçka, birleştirme, satın alma) */
  function reveal(d, o = {}) {
    return new Promise((res) => {
      const r = DATA.rarities[d.t], sp = DATA.species[d.sp];
      const c = html(`<div class="celebrate reveal-c" style="--rc:${r.c2}">
        <div class="rv-glow" style="background:radial-gradient(circle, ${r.glow}88, transparent 60%)"></div>
        <div class="stage-c">
          ${FX.rays(r.c1)}
          <div class="hero rv-egg">${o.egg ? ART.egg(o.egg.r, { moon: o.egg.moon }) : ''}</div>
        </div>
        <div class="rv-info" style="visibility:hidden">
          <div class="title ot">${o.title || 'YENİ EJDERHA!'}</div>
          <div class="rv-name ot">${DATA.tierTitle[d.t]} ${sp.name}</div>
          <div class="rv-stars">${Array.from({ length: 5 }, (_, i) => `<span class="${i <= d.t ? 'on' : ''}">${ART.icon(i <= d.t ? 'star' : 'starE')}</span>`).join('')}</div>
          <div class="rar-tag ot" style="background:linear-gradient(180deg, ${r.c1}, ${r.c2})">${r.name} · ${r.color}</div>
          <div class="rv-perk">${sp.perkName} <b>+%${sp.per[d.t]}</b> · Güç <b>${r.power}</b></div>
          <div class="acts"><button class="btn btn-green btn-lg shine" data-act="ok">HARİKA!</button></div>
        </div>
      </div>`);
      popups.appendChild(c);
      const hero = $('.rv-egg', c), info = $('.rv-info', c);
      const show = () => {
        hero.innerHTML = ART.dragon(d.t, d.sp);
        hero.classList.add('rv-pop');
        FX.flash(r.glow, 500); FX.burst(hero, { count: 40, speed: 9, colors: [r.c1, r.c2, '#fff', '#ffd24a'] });
        FX.screenShake(8);
        SFX.play('hatch');
        info.style.visibility = 'visible'; info.classList.add('rv-in');
        if (d.t >= 2) setTimeout(() => FX.confetti({ count: 80 }), 300);
      };
      if (o.egg) {
        const svgFor = (k) => ART.egg(o.egg.r, { moon: o.egg.moon, crack: k });
        hero.classList.add('rv-drop'); SFX.play('thud');
        let k = 0;
        const crackStep = () => {
          k++;
          hero.innerHTML = svgFor(k); FX.wobble(hero); SFX.play('crack'); FX.haptic(20);
          FX.burst(hero, { count: 8, speed: 4, colors: ['#fff', r.c1], size: 4 });
          if (k < 3) setTimeout(crackStep, 520); else setTimeout(show, 600);
        };
        setTimeout(crackStep, 650);
      } else setTimeout(show, 150);
      $('[data-act="ok"]', c).addEventListener('click', () => { c.classList.add('out'); setTimeout(() => c.remove(), 250); res(); });
    });
  }

  /* Seviye / rozet gibi bekleyen kutlamalar */
  async function flush() {
    while (G.pending.length) {
      const p = G.pending.shift();
      if (p.type === 'level') {
        await reward({ title: 'SEVİYE ATLADIN!', sub: `Seviye ${p.level}`, color: '#7ff6ff', sfx: 'levelup', items: [{ kind: 'gems', n: p.gems }] });
        const unl = DATA.slots.filter((s) => s.lvl === p.level).length;
        if (unl) toast(`${unl} yeni ordu yuvası açıldı!`, 'good', ART.icon('power'));
      } else if (p.type === 'badge') {
        const b = DATA.badges.find((x) => x.id === p.id);
        await badgeCelebrate(b);
      }
    }
    updateDots();
  }
  function badgeCelebrate(b) {
    return new Promise((res) => {
      const c = html(`<div class="celebrate">
        <div class="title ot">YENİ ROZET!</div>
        <div class="stage-c">${FX.rays('#ffd24a')}<div class="hero rv-pop">${ART.medal(b.color, b.sym)}</div></div>
        <div class="rv-name ot">${b.name}</div><div class="subt" style="font-weight:600">${b.desc}</div>
        <div class="acts"><button class="btn btn-yellow btn-lg shine" data-act="ok">SÜPER!</button></div></div>`);
      popups.appendChild(c);
      SFX.play('levelup'); FX.confetti({ count: 70 });
      setTimeout(() => FX.burst($('.hero', c), { count: 30, speed: 8 }), 150);
      $('[data-act="ok"]', c).addEventListener('click', () => { c.classList.add('out'); setTimeout(() => c.remove(), 250); res(); });
    });
  }

  /* Sandık açma sekansı */
  function openChest(color = '#ff5a8a') {
    return new Promise((res) => {
      const c = html(`<div class="celebrate chest-c"><div class="stage-c"><div class="hero chest-hero">${ART.chest(color)}</div></div><div class="subt ot ot-thin">Dokun!</div></div>`);
      popups.appendChild(c);
      const hero = $('.chest-hero', c);
      hero.classList.add('rv-drop'); SFX.play('thud');
      let n = 0, done = false;
      const hit = () => {
        if (done) return;
        n++; FX.wobble(hero); SFX.play('chest'); FX.haptic(25);
        FX.burst(hero, { count: 6, speed: 3, colors: ['#ffd24a', '#fff'] });
        if (n >= 3) {
          done = true;
          setTimeout(() => {
            hero.innerHTML = ART.chest(color, true); FX.flash('#fff6c8', 400); SFX.play('hatch');
            FX.burst(hero, { count: 40, speed: 10 });
            c.insertAdjacentHTML('afterbegin', FX.rays('#ffd24a'));
            setTimeout(() => { c.classList.add('out'); setTimeout(() => { c.remove(); res(); }, 250); }, 650);
          }, 200);
        }
      };
      c.addEventListener('click', hit);
      setTimeout(hit, 700); setTimeout(hit, 1150); setTimeout(hit, 1600);
    });
  }

  /* Seans kayıtlarını paylaşım menüsüyle, yoksa dosya olarak ver */
  async function exportLog() {
    const file = new File([G.csv()], `focusero_${G.s.code}_${G.dayKey()}.csv`, { type: 'text/csv' });
    if (navigator.canShare?.({ files: [file] })) {
      try { return await navigator.share({ files: [file] }); } catch (e) { if (e.name === 'AbortError') return; }
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file); a.download = file.name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  }

  /* Ayarlar */
  function settings() {
    const s = G.s.settings;
    const row = (k, ic, lbl) => `<div class="set-row"><span class="set-ic">${ART.icon(ic)}</span><span class="set-lbl">${lbl}</span><button class="toggle ${s[k] ? 'on' : ''}" data-act="tg" data-k="${k}"><i></i></button></div>`;
    const p = popup({ title: 'AYARLAR', body: `
      ${row('sfx', 'sound', 'Ses Efektleri')}${row('music', 'music', 'Müzik')}${row('haptic', 'vibe', 'Titreşim')}
      ${!DEMO ? `<div class="set-row col"><span class="set-lbl">${G.s.code} · ${G.log().length} seans kaydı</span>
        <button class="btn btn-green btn-wide" data-act="export">KAYITLARIMI GÖNDER</button></div>` : `<div class="set-row col"><span class="set-lbl">Demo Hızı <small>(sunum/test için süreleri kısaltır)</small></span>
        <div class="speed-row">${[1, 10, 60].map((v) => `<button class="btn btn-sm ${s.speed === v ? 'btn-yellow' : 'btn-blue'}" data-act="spd" data-v="${v}">${v === 1 ? 'Gerçek' : 'x' + v}</button>`).join('')}</div></div>
      <div class="pop-foot"><button class="btn btn-sm btn-purple" data-act="reset0">Sıfırdan Başla</button><button class="btn btn-sm btn-red" data-act="reset1">Demo Verisi</button></div>`}`,
      acts: {
        export: exportLog,
        tg: (t) => { const k = t.dataset.k; s[k] = !s[k]; t.classList.toggle('on', s[k]); G.save(); if (k === 'music') SFX.refreshMusic(); if (k === 'sfx' && s.sfx) SFX.play('click'); },
        spd: (t) => { s.speed = +t.dataset.v; G.save(); $$('[data-act="spd"]', p.el).forEach((b) => { b.classList.toggle('btn-yellow', +b.dataset.v === s.speed); b.classList.toggle('btn-blue', +b.dataset.v !== s.speed); }); toast(s.speed === 1 ? 'Gerçek süreler' : `Demo: süreler ${s.speed} kat hızlı`, 'good'); },
        reset0: async () => { if (await confirm('EMİN MİSİN?', 'Tüm ilerleme silinip oyun baştan başlayacak.', 'SIFIRLA', 'red')) { G.reset(false); location.reload(); } },
        reset1: async () => { if (await confirm('DEMO VERİSİ', 'İlerleme, örnek bir haftalık veriyle değiştirilecek.', 'YÜKLE', 'red')) { G.reset(true); location.reload(); } },
      } });
  }

  Object.assign(api, { init, $, $$, html, go, rerender, acts, every, later, popup, confirm, toast, parentGate, reward, reveal, flush, openChest, settings, updateBar, updateDots, renderTopbar, applyFaction, fmt, fmtTime, fmtMin, TABS });
  Object.defineProperty(api, 'cur', { get: () => cur });
  return api;
})();
