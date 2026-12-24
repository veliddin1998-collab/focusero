/* Ekran 3: Ana Merkez (Oda / Hub) */
SCREENS.hub = {
  chrome: 'tab', tab: 'hub',
  render(el) {
    const s = G.s, p = s.progress, fl = DATA.floors[p.floor - 1];
    const lead = G.leader();
    const st = G.streak();
    const min = G.chapterMin(p.chapter);
    const locked = G.floorLocked(p.floor);
    const pips = Array.from({ length: 10 }, (_, i) => `<i class="${i + 1 < p.chapter ? 'done' : i + 1 === p.chapter ? 'cur' : ''} ${i >= 5 ? 'long' : ''}"></i>`).join('');
    const side = (act, ic, lbl, extra = '') => `<button class="side-btn tap" data-act="${act}"><span class="sb-ic">${ic}</span><span class="sb-lbl ot">${lbl}</span>${extra}</button>`;
    el.innerHTML = `
      <div class="hub-scene">${ART.room(s.faction, lead)}</div>
      <div class="hub-motes">${'<i></i>'.repeat(14)}</div>
      <div class="hub-side l">
        ${side('streak', `<div class="sb-flame s${Math.min(3, Math.floor(st.count / 7))}">${ART.icon(st.frozen ? 'ice' : 'flame')}</div>`, st.frozen ? 'Buz!' : `${st.count} Gün`, `<i class="dot ${!st.today ? 'on' : ''}">!</i>`)}
        ${side('badges', ART.medal('#9d5cf5', 'trophy'), 'Rozetler', `<i class="dot ${G.unseenBadges() ? 'on' : ''}">${G.unseenBadges() || ''}</i>`)}
        ${!DEMO ? '' : side('gift', ART.chest('#ff5a8a'), 'Hediye', `<i class="dot ${G.dailyReady() ? 'on' : ''}">!</i>`)}
      </div>
      <div class="hub-side r">
        ${side('settings', ART.icon('gear'), 'Ayarlar')}
        ${side('incubator', ART.egg(1, { noShadow: true }), '<span id="hb-inc">Kuluçka</span>', `<i class="dot" id="hb-inc-dot"></i>`)}
        ${!DEMO ? '' : side('event', `<div class="sb-moon">${ART.sym('moon')}</div>`, '<span id="hb-ev">Etkinlik</span>', `<i class="dot" id="hb-ev-dot">x2</i>`)}
      </div>
      <div class="pet-bubble" id="pet-bubble"></div>
      <div class="hub-bottom">
        <div class="chap-card tap" data-act="map" style="--g1:${fl.g1};--g2:${fl.g2};--s1:${fl.sky[0]};--s2:${fl.sky[1]}">
          <div class="cc-thumb">${ART.island(fl.g1, fl.g2, fl.acc)}</div>
          <div class="cc-info">
            <div class="cc-kat ot">KAT ${p.floor} · <span>${fl.name}</span></div>
            <div class="cc-pips">${pips}</div>
            <div class="cc-sub">Bölüm ${p.chapter}/10 · ${min} dk${G.isHappy() ? ' · <b class="gold-txt">x2 ÖDÜL</b>' : ''}</div>
          </div>
          <div class="cc-go">${ART.icon('arrowR')}</div>
        </div>
        <button class="btn btn-xl ${locked ? 'btn-grey' : 'btn-green shine pulse'} hub-start" data-act="start">
          <span class="row">${locked ? `<span class="ic">${ART.icon('lock')}</span>` : ''}BAŞLA</span>
          <span class="sub"><span class="ic">${ART.icon('clock')}</span>${min} dakika odak</span>
        </button>
      </div>
      ${!s.seen.hand ? `<div class="hand hub-hand">${ART.icon('hand')}</div>` : ''}`;

    const petSay = (txt) => {
      const b = UI.$('#pet-bubble', el); if (!b) return;
      b.textContent = txt; b.classList.remove('show'); void b.offsetWidth; b.classList.add('show');
    };
    const first = s.seen.intro ? G.rnd(DATA.hubLines) : lead ? `Merhaba ${s.name.split(' ')[0]}! Ben senin ejderhanım. Hadi çalışalım!` : 'Hoş geldin! Bir bölüm bitir, ilk yumurtanı kazan.'; // intro işaretlenmeden önce seçilmeli
    UI.later(el, 900, () => petSay(first));
    UI.every(el, 9000, () => petSay(G.rnd(DATA.hubLines)));
    s.seen.intro = true;

    const tick = () => {
      const nests = G.nests().filter(Boolean);
      const ready = G.readyEggs();
      const inc = UI.$('#hb-inc', el), incDot = UI.$('#hb-inc-dot', el);
      if (inc) {
        if (ready) { inc.textContent = 'HAZIR!'; incDot.classList.add('on'); incDot.textContent = ready; }
        else if (nests.length) { inc.textContent = UI.fmtTime(Math.min(...nests.map(G.eggLeft))); incDot.classList.remove('on'); }
        else { inc.textContent = 'Kuluçka'; incDot.classList.remove('on'); }
      }
      const h = G.happyInfo(), ev = UI.$('#hb-ev', el);
      if (ev) { ev.textContent = h.active ? 'AKTİF!' : UI.fmtTime(h.ms); UI.$('#hb-ev-dot', el).classList.toggle('on', h.active); }
    };
    tick(); UI.every(el, 1000, tick);

    UI.acts(el, {
      map: () => UI.go('map'),
      start: () => {
        if (!s.seen.hand) { s.seen.hand = true; G.save(); UI.$('.hub-hand', el)?.remove(); }
        if (G.floorLocked(p.floor)) {
          UI.toast(`Bu kat için ${DATA.floors[p.floor - 1].req} güç gerekli!`, 'warn', ART.icon('power'));
          return UI.go('dragons', { sub: 'army' });
        }
        SCREENS.map.loadout(p.floor, p.chapter);
      },
      streak: () => UI.go('stats', { sub: 'analytics' }),
      badges: () => UI.go('stats', { sub: 'badges' }),
      gift: () => UI.go('store'),
      settings: () => UI.settings(),
      incubator: () => UI.go('dragons', { sub: 'incubator' }),
      event: () => UI.go('clan', { sub: 'event' }),
    });
  },
  enter(el) {
    const pet = UI.$('.room-pet', el);
    if (pet) pet.addEventListener('click', () => { FX.punch(pet, 1.15); SFX.play('pop'); FX.burst(pet, { count: 10, speed: 4 }); });
    setTimeout(() => UI.flush(), 450);
  },
};
