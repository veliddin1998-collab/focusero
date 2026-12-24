/* Ekran 6: Odak Modu (Pomodoro) — 5 sn uyarı, basılı tutarak çıkış, çatlayan yumurta */
SCREENS.focus = {
  chrome: 'none', music: 'focus',
  render(el, prm) {
    const { f, c, subject } = prm;
    const s = G.s, min = G.chapterMin(c), subj = DATA.subjects.find((x) => x.id === subject);
    const total = min * 60e3 / G.speed();
    const lead = G.leader();
    const eggR = c > 5 ? 1 : 0;
    const R = 132, CIRC = 2 * Math.PI * R;
    const runes = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';
    el.classList.add('focus');
    el.innerHTML = `
      <div class="fo-sky"></div>
      <div class="fo-stars">${'<i></i>'.repeat(26)}</div>
      <div class="fo-top">
        <span class="chip"><span class="ic">${ART.icon('clock')}</span>Kat ${f} · Bölüm ${c}</span>
        <span class="chip" style="background:${subj.color}">${subj.name}</span>
        ${G.isHappy() ? '<span class="chip happy">x2</span>' : ''}
        ${G.speed() > 1 ? `<span class="chip gold">DEMO x${G.speed()}</span>` : ''}
      </div>
      <div class="fo-ring">
        <svg viewBox="0 0 300 300" class="ring-svg">
          <defs><path id="runepath" d="M150 150 m-116 0 a116 116 0 1 1 232 0 a116 116 0 1 1 -232 0"/></defs>
          <circle cx="150" cy="150" r="${R}" class="rg-track"/>
          <circle cx="150" cy="150" r="${R}" class="rg-glow" stroke-dasharray="${CIRC}" stroke-dashoffset="${CIRC}" transform="rotate(-90 150 150)"/>
          <circle cx="150" cy="150" r="${R}" class="rg-prog" stroke-dasharray="${CIRC}" stroke-dashoffset="${CIRC}" transform="rotate(-90 150 150)"/>
          <g class="rg-runes"><text><textPath href="#runepath">${(runes + runes).split('').join(' ')}</textPath></text></g>
          <circle class="rg-head" cx="150" cy="${150 - R}" r="9"/>
        </svg>
        <div class="fo-egg-glow"></div>
        <div class="fo-egg" id="fo-egg">${ART.egg(eggR)}</div>
      </div>
      <div class="fo-timer ot" id="fo-time">${UI.fmtTime(total)}</div>
      <div class="fo-state" id="fo-state">Yumurta ısınıyor...</div>
      <div class="fo-pet">
        <div class="fo-bubble" id="fo-bubble">Telefonu Bırak!</div>
        <div class="fo-pet-d">${lead ? ART.dragon(lead.t, lead.sp) : ART.dragon(0, 'kivilcim')}</div>
      </div>
      <div class="fo-bottom">
        <button class="btn btn-red hold-btn" id="fo-exit" data-sfx="soft"><span class="hold-fill"></span><span class="row">ACİL ÇIKIŞ</span><span class="sub">Basılı tut</span></button>
      </div>
      <div class="fo-warn" id="fo-warn"><div class="fw-box"><div class="fw-title ot">GERİ DÖN!</div><div class="fw-n ot" id="fw-n">5</div><div class="fw-sub">Ejderhan uyumak üzere...</div></div></div>`;

    const st = { start: Date.now(), end: Date.now() + total, total, recoveries: 0, crack: 0, done: false, hiddenAt: 0, warnT: null, lastSec: -1 };
    el._st = st;
    G.openSession({ planned_sec: min * 60, subject, floor: f, chapter: c });
    UI.every(el, 10000, G.beat);
    const $ = (q) => UI.$(q, el);
    const prog = $('.rg-prog'), glow = $('.rg-glow'), head = $('.rg-head');

    const finish = (ok, reason) => {
      if (st.done) return; st.done = true;
      cleanup();
      const end = st.hiddenAt || Date.now(); // ayrılıp dönmediyse seans ayrıldığı anda bitmiştir
      G.closeSession({ end, status: ok ? 'tamamlandi' : 'birakildi', reason: ok ? '' : reason === 'exit' ? 'acil_cikis' : 'uygulamadan_ayrilma', leave_count: st.recoveries });
      if (ok) {
        const egg = $('#fo-egg');
        SFX.play('levelup'); FX.flash('#fff6c8', 600); FX.burst(egg, { count: 40, speed: 9 });
        egg.classList.add('fo-win');
        setTimeout(() => UI.go('victory', { f, c, subject, recoveries: st.recoveries }, { trans: 'cloud' }), 900);
      } else {
        G.fail({ f, c, subject, minDone: (end - st.start) / 60e3 * G.speed() });
        UI.go('fail', { f, c, subject, reason }, { trans: 'cloud' });
      }
    };

    const update = () => {
      if (st.done) return;
      if (st.hiddenAt && Date.now() - st.hiddenAt > 5000) return finish(false, 'left'); // arka planda süre dolsa da tamamlanmış sayılmaz
      const left = st.end - Date.now();
      if (left <= 0) { $('#fo-time').textContent = '00:00'; return finish(true); }
      const k = 1 - left / st.total;
      const off = CIRC * (1 - k);
      prog.style.strokeDashoffset = off; glow.style.strokeDashoffset = off;
      const a = k * Math.PI * 2 - Math.PI / 2;
      head.setAttribute('cx', 150 + Math.cos(a) * R); head.setAttribute('cy', 150 + Math.sin(a) * R);
      const sec = Math.ceil(left / 1000);
      if (sec !== st.lastSec) {
        st.lastSec = sec;
        $('#fo-time').textContent = UI.fmtTime(left);
        if (sec <= 10) { SFX.play('tick'); FX.punch($('#fo-time'), 1.08); }
      }
      const crack = k > 0.9 ? 3 : k > 0.66 ? 2 : k > 0.33 ? 1 : 0;
      if (crack !== st.crack) {
        st.crack = crack;
        const egg = $('#fo-egg');
        egg.innerHTML = ART.egg(eggR, { crack });
        FX.wobble(egg); SFX.play('crack');
        $('#fo-state').textContent = ['Yumurta ısınıyor...', 'Bir çıtırtı duydun!', 'İçeriden bir şey kıpırdıyor!', 'Neredeyse çıkıyor!'][crack];
      }
    };
    const raf = () => { update(); if (!st.done) st._raf = requestAnimationFrame(raf); };
    st._raf = requestAnimationFrame(raf);
    UI.every(el, 500, update); // sekme arka plandayken de ilerlesin

    UI.every(el, 12000, () => {
      const b = $('#fo-bubble'); b.textContent = G.rnd(DATA.petLines);
      b.classList.remove('show'); void b.offsetWidth; b.classList.add('show');
    });

    /* ---- Dikkat dağınıklığı: 5 saniyelik uyarı ---- */
    const warn = $('#fo-warn');
    const startWarn = () => {
      if (st.done || st.warnT) return;
      let n = 5;
      warn.classList.add('on'); $('#fw-n').textContent = n; SFX.play('warn'); FX.haptic(200);
      st.warnT = setInterval(() => {
        n--; $('#fw-n').textContent = Math.max(0, n); FX.punch($('#fw-n'), 1.3); SFX.play('warn');
        if (n <= 0) { clearInterval(st.warnT); st.warnT = null; finish(false, 'left'); }
      }, 1000);
    };
    const stopWarn = (saved) => {
      if (!st.warnT) return;
      clearInterval(st.warnT); st.warnT = null; warn.classList.remove('on');
      if (saved) recovered();
    };
    const recovered = () => {
      st.recoveries++; G.blocked();
      UI.toast('Az kalsın! Dikkat dağıtıcı engellendi', 'good', ART.icon('shield'));
      SFX.play('unlock');
    };
    const onVis = () => {
      if (st.done) return;
      if (document.hidden) { st.hiddenAt = Date.now(); }
      else if (st.hiddenAt) {
        if (Date.now() - st.hiddenAt > 5000) return finish(false, 'left');
        st.hiddenAt = 0; stopWarn(false); recovered(); keepAwake();
      }
    };
    const onBlur = () => { if (!document.hidden) startWarn(); };
    const onFocus = () => stopWarn(!st.hiddenAt); // gizliyken dönüşü onVis sayar, iki kez sayılmasın
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('blur', onBlur);
    window.addEventListener('focus', onFocus);

    /* ---- Ekranı açık tut ---- */
    // Kilit, uygulamadan her ayrılışta düşer; dönünce yeniden alınır. Yalnızca https veya localhost'ta çalışır.
    let lock = null;
    const keepAwake = () => navigator.wakeLock?.request('screen').then((l) => { if (st.done) l.release(); else lock = l; }).catch(() => {});
    keepAwake();

    /* ---- Acil çıkış: basılı tutma ---- */
    const exitBtn = $('#fo-exit'), fill = UI.$('.hold-fill', exitBtn);
    let holdAnim = null;
    const holdStart = (e) => {
      e.preventDefault();
      holdAnim = fill.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 1300, fill: 'forwards' });
      holdAnim.onfinish = () => { FX.screenShake(6); finish(false, 'exit'); };
      FX.haptic(15);
    };
    const holdEnd = () => { if (holdAnim && holdAnim.playState !== 'finished') { holdAnim.cancel(); holdAnim = null; } };
    exitBtn.addEventListener('pointerdown', holdStart);
    ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => exitBtn.addEventListener(ev, holdEnd));

    const cleanup = () => {
      cancelAnimationFrame(st._raf);
      clearInterval(st.warnT);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('focus', onFocus);
      try { lock && lock.release(); } catch (e) {}
    };
    st.cleanup = cleanup;
  },
  leave(el) { el._st && el._st.cleanup && el._st.cleanup(); },
};
