/* Ekran 7: Başarısızlık · Ekran 8: Başarı ve Ödül */
SCREENS.victory = {
  chrome: 'top', music: null,
  render(el, prm) {
    UI.hold = true; // altınlar sayaca uçarak gelsin
    const res = G.complete({ f: prm.f, c: prm.c, subject: prm.subject, recoveries: prm.recoveries });
    const R = DATA.rarities[res.egg.r];
    const eggName = res.egg.moon ? 'AYTAŞI YUMURTASI!' : `${R.name.toLocaleUpperCase('tr')} YUMURTA!`;
    const eggColor = res.egg.moon ? '#b8a8ff' : R.c1;
    el.classList.add('victory');
    el.innerHTML = `
      <div class="vi-bg"></div>
      <div class="vi-rays">${FX.rays('#ffe98a')}</div>
      <div class="vi-banner"><div class="ribbon vi-rib"><span class="ot">BÖLÜM TAMAMLANDI!</span></div></div>
      <div class="vi-stars">${[1, 2, 3].map((i) => `<div class="vs vs${i} ${i <= res.stars ? 'on' : ''}">${ART.icon('starE')}<div class="vs-full">${ART.icon('star')}</div></div>`).join('')}</div>
      <div class="vi-center">
        <div class="vi-eggrays" style="--rc:${eggColor}">${FX.rays(eggColor)}</div>
        <div class="vi-egg" id="vi-egg">${ART.egg(0)}</div>
        <div class="vi-eggname ot" id="vi-eggname" style="color:${eggColor}">${eggName}</div>
      </div>
      <div class="vi-loot">
        <div class="vl-row" id="vl-gold"><span class="ic">${ART.icon('coin')}</span><span class="vl-lbl">Altın</span><b class="ot">0</b></div>
        <div class="vl-row" id="vl-xp"><span class="ic">${ART.icon('xp')}</span><span class="vl-lbl">Deneyim</span><b class="ot">0</b></div>
        <div class="vl-row" id="vl-egg"><span class="ic">${ART.egg(res.egg.r, { moon: res.egg.moon, noShadow: true })}</span><span class="vl-lbl">Kuluçkaya gönderildi</span><b class="ot">x1</b></div>
        ${res.happy ? `<div class="chip happy vi-happy">AKŞAM ETKİNLİĞİ · x2 UYGULANDI</div>` : ''}
      </div>
      <div class="vi-acts">
        ${!DEMO ? '' : `<button class="btn btn-lg btn-yellow shine vi-ad" data-act="ad"><span class="row"><span class="ic">${ART.icon('play')}</span>REKLAM İZLE</span><span class="sub">2X ALTIN KAZAN</span></button>`}
        <button class="btn btn-lg btn-green" data-act="cont">DEVAM</button>
      </div>`;
    el._res = res;
    let adUsed = false, leaving = false;
    UI.acts(el, {
      ad: async (t) => {
        if (adUsed) return;
        adUsed = true; t.classList.add('off');
        await SCREENS.victory.fakeAd();
        UI.hold = true;
        G.s.gold += res.gold; G.save();
        const b = UI.$('#vl-gold b', el);
        FX.countUp(b, res.gold, res.gold * 2, 700, { tick: true });
        FX.floatText(UI.$('#vl-gold', el), 'x2!', '#ffd24a');
        await FX.flyTo(UI.$('#vl-gold .ic', el), '#cur-gold .ic', ART.icon('coin'), 12);
        UI.hold = false; UI.updateBar();
      },
      cont: () => {
        if (leaving) return; leaving = true;
        UI.hold = false; UI.updateBar();
        UI.go('hub', {}, { trans: 'cloud' });
      },
    });
  },
  async enter(el) {
    const res = el._res, $ = (q) => UI.$(q, el), w = FX.wait;
    const egg = $('#vi-egg'), R = DATA.rarities[res.egg.r];
    SFX.play('reward');
    await w(500);
    // yıldızlar tek tek çakılır
    for (let i = 1; i <= 3; i++) {
      const s = $(`.vs${i}`);
      s.classList.add('slam');
      if (i <= res.stars) { SFX.play('star'); FX.burst(s, { count: 12, speed: 5 }); FX.haptic(20); }
      else SFX.play('thud');
      await w(280);
    }
    // gizemli yumurta sallanır ve rengi ortaya çıkar
    egg.classList.add('drop');
    await w(450);
    for (let k = 0; k < 3; k++) { FX.wobble(egg); SFX.play('crack'); await w(380); }
    egg.innerHTML = ART.egg(res.egg.r, { moon: res.egg.moon });
    FX.flash(res.egg.moon ? '#d9d4ff' : R.glow, 500);
    FX.burst(egg, { count: 34, speed: 9, colors: [R.c1, R.c2, '#fff', '#ffd24a'] });
    SFX.play('hatch');
    $('.vi-eggrays').classList.add('on'); $('#vi-eggname').classList.add('on');
    if (res.egg.r >= 2 || res.egg.moon) FX.confetti();
    await w(600);
    // ganimet satırları
    const rows = ['#vl-gold', '#vl-xp', '#vl-egg'];
    for (const r of rows) { $(r).classList.add('in'); SFX.play('pop'); await w(160); }
    await FX.countUp($('#vl-gold b'), 0, res.gold, 800, { tick: true });
    FX.countUp($('#vl-xp b'), 0, res.xp, 600, { tick: true });
    FX.flyTo($('#vl-gold .ic'), '#cur-gold .ic', ART.icon('coin'), 10).then(() => { UI.hold = false; UI.updateBar(); });
    $('.vi-acts').classList.add('in');
    if (res.streakUp) {
      await w(900);
      SCREENS.victory.streakPop(res.streak);
    }
  },
  leave() { UI.hold = false; },

  fakeAd() {
    return new Promise((res) => {
      const c = UI.html(`<div class="celebrate ad-c"><div class="ad-box">
        <div class="ad-tag">REKLAM</div>
        <div class="ad-art">${ART.dragon(3, 'kivilcim')}</div>
        <div class="ad-txt ot">Focusero Premium</div>
        <div class="ad-sub">Bu bir reklam simülasyonudur</div>
        <div class="bar gold"><i></i></div>
        <div class="ad-n"><span id="ad-n">5</span> sn</div></div></div>`);
      document.getElementById('popups').appendChild(c);
      SFX.play('open');
      const bar = UI.$('.bar > i', c); requestAnimationFrame(() => { bar.style.transition = 'width 5s linear'; bar.style.width = '100%'; });
      let n = 5;
      const t = setInterval(() => {
        n--; UI.$('#ad-n', c).textContent = n;
        if (n <= 0) { clearInterval(t); c.classList.add('out'); setTimeout(() => { c.remove(); res(); }, 250); }
      }, 1000);
    });
  },
  streakPop(n) {
    const c = UI.html(`<div class="celebrate streak-c">${FX.rays('#ff9a1f')}
      <div class="stage-c"><div class="hero sk-flame">${ART.icon('flame')}</div></div>
      <div class="title ot">${n} GÜNLÜK SERİ!</div>
      <div class="subt ot ot-thin">Çalışma Ateşin büyüyor!</div>
      ${DATA.streakChests.some((x) => x.d === n) ? `<div class="subt" style="font-weight:600">Seri sandığın hazır! Gelişim ekranından aç.</div>` : ''}
      <div class="acts"><button class="btn btn-lg btn-yellow shine" data-act="ok">HARİKA!</button></div></div>`);
    document.getElementById('popups').appendChild(c);
    SFX.play('fire'); FX.burst(UI.$('.sk-flame', c), { count: 30, speed: 8, colors: ['#ff3d2e', '#ff9a1f', '#ffe45c', '#fff'] });
    UI.$('[data-act="ok"]', c).addEventListener('click', () => { c.classList.add('out'); setTimeout(() => c.remove(), 250); });
  },
};

SCREENS.fail = {
  chrome: 'none', music: null,
  render(el, prm) {
    const lead = G.leader();
    el.classList.add('fail');
    el.innerHTML = `
      <div class="fa-bg"></div>
      <div class="fa-stars">${'<i></i>'.repeat(16)}</div>
      <div class="fa-top">
        <div class="h1 ot">Ejderhan Uyuyakaldı!</div>
        <div class="fa-sub">${prm.reason === 'exit' ? 'Odak modundan çıktın.' : '5 saniyeden uzun ayrıldın.'}</div>
      </div>
      <div class="fa-center">
        <div class="fa-pillow"></div>
        <div class="fa-dragon">${ART.dragon(lead ? lead.t : 0, lead ? lead.sp : 'kivilcim', { sleep: true })}</div>
        ${ART.sleepyZ()}
      </div>
      <div class="fa-card card">
        <div class="fa-msg ot">Pes etme, tekrar deneyelim!</div>
        <div class="fa-keep">
          <div><span class="ic">${ART.icon('check')}</span>Deneyim puanın korundu</div>
          <div class="lost"><span class="ic">${ART.icon('egg')}</span>Bu seferlik yumurta alınamadı</div>
        </div>
        <div class="fa-tip">${ART.icon('scroll')}<span>İpucu: Başlamadan önce bildirimleri kapat ve telefonu ters çevir.</span></div>
      </div>
      <div class="fa-acts">
        <button class="btn btn-xl btn-green shine pulse" data-act="retry">TEKRAR DENE</button>
        <button class="btn btn-blue" data-act="home">Ana Odaya Dön</button>
      </div>`;
    UI.acts(el, {
      retry: () => SCREENS.map.loadout(prm.f, prm.c),
      home: () => UI.go('hub', {}, { trans: 'cloud' }),
    });
  },
  enter() { SFX.play('fail'); },
};
