/* Ekran 16: Oyuncu Profili · Ekran 17: Premium Mağaza */
SCREENS.profile = {
  chrome: 'top',
  render(el) {
    const s = G.s, F = DATA.factions[s.faction] || DATA.factions.wind, t = G.totals(), st = G.streak();
    const best = s.dragons.slice().sort((a, b) => b.t - a.t).slice(0, 3);
    const badges = DATA.badges.filter((b) => s.badges[b.id]);
    el.classList.add('bg-std', 'profile');
    el.innerHTML = `
      <div class="scroll pad">
        <div class="pf-hero" style="--c1:${F.c1};--c2:${F.c2};--c3:${F.c3}">
          ${FX.rays('#ffffff')}
          <button class="iconbtn blue pf-back" data-act="back" aria-label="Geri">${ART.icon('back')}</button>
          <div class="pf-fac">${ART.shield(F.c2, F.emblem)}</div>
          <div class="pf-av">${ART.kid(s.faction || 'wind')}</div>
          <div class="pf-lvl"><svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="25" class="lv-bg"/><circle cx="30" cy="30" r="25" class="lv-fg" style="stroke-dashoffset:${157 - 157 * (s.xp / G.need(s.level))}"/></svg><b class="ot">${s.level}</b></div>
        </div>
        <div class="pf-name-row"><div class="h2 ot" id="pf-nm">${s.name}</div><button class="iconbtn blue sm" data-act="dice" aria-label="İsim değiştir">${ART.icon('dice')}</button></div>
        <div class="pf-fname" style="color:${F.c1}">${F.name} · ${F.perk}</div>
        <div class="pf-score panel"><span class="ic">${ART.icon('trophy')}</span><span class="ot">Karakter Puanı</span><b class="ot" id="pf-score">0</b></div>
        <div class="pf-grid">
          <div class="pfs" style="--c:#3a9df5"><span class="ic">${ART.icon('clock')}</span><b class="ot">${Math.floor(t.minutes / 60)} Saat</b><small>Toplam Odak</small></div>
          <div class="pfs" style="--c:#ffbb1f"><span class="ic">${ART.egg(1, { noShadow: true })}</span><b class="ot">${s.stats.hatched}</b><small>Çatlayan Yumurta</small></div>
          <div class="pfs" style="--c:#ff6b3d"><span class="ic">${ART.icon('flame')}</span><b class="ot">${st.best} Gün</b><small>En Uzun Seri</small></div>
          <div class="pfs" style="--c:#4cc137"><span class="ic">${ART.icon('power')}</span><b class="ot">${G.power()}</b><small>Ordu Gücü</small></div>
        </div>
        <div class="sec-title ot">Nadir Ejderha Rafı</div>
        <div class="shelf">
          <div class="shelf-items">${[0, 1, 2].map((i) => best[i] ? `<div class="sh-d tap" data-act="dcard" data-id="${best[i].id}"><div class="sh-glow" style="--g:${DATA.rarities[best[i].t].glow}"></div>${ART.dragon(best[i].t, best[i].sp)}</div>` : '<div class="sh-d empty">?</div>').join('')}</div>
          <div class="shelf-board"></div>
        </div>
        <div class="sec-title ot">Rozetler <span class="muted" style="font-size:14px">${badges.length}/${DATA.badges.length}</span></div>
        <div class="pf-badges tap" data-act="badges">${badges.slice(0, 5).map((b) => `<div class="pfb">${ART.medal(b.color, b.sym)}</div>`).join('') || '<span class="muted">Henüz rozet yok</span>'}<span class="pf-more">Tümü ›</span></div>
      </div>`;
    UI.acts(el, {
      back: () => UI.go('hub'),
      dice: () => { s.name = G.randomName(); G.changed('name'); const n = UI.$('#pf-nm', el); n.textContent = s.name; FX.punch(n, 1.2); },
      dcard: (t) => SCREENS.dragons.card(G.dragon(t.dataset.id)),
      badges: () => UI.go('stats', { sub: 'badges' }),
    });
  },
  enter(el) { FX.countUp(UI.$('#pf-score', el), 0, G.score(), 1000, { tick: true }); },
};

SCREENS.store = {
  chrome: 'tab', tab: 'store',
  render(el) {
    const s = G.s;
    const eggs = [
      { id: 'egg1', r: 1, price: 90, name: 'Nadir Yumurta', color: '#3a9df5' },
      { id: 'egg2', r: 2, price: 280, name: 'Epik Yumurta', color: '#9d5cf5' },
      { id: 'egg3', r: 3, price: 900, name: 'Efsanevi Yumurta', color: '#ffbb1f' },
    ];
    const gems = [
      { id: 'g1', n: 80, price: '₺29,99', size: 1 },
      { id: 'g2', n: 500, price: '₺149,99', size: 2, tag: 'POPÜLER' },
      { id: 'g3', n: 1200, price: '₺299,99', size: 3, tag: 'EN İYİ' },
    ];
    const golds = [{ id: 'au1', n: 500, gems: 30 }, { id: 'au2', n: 2000, gems: 100 }];
    el.classList.add('bg-std', 'store');
    el.innerHTML = `
      <div class="scroll pad">
        <div class="st-merchant">
          <div class="st-stall"></div>
          <div class="st-wiz">${ART.wizard()}</div>
          <div class="st-bubble" id="st-bubble">${G.rnd(DATA.merchantLines)}</div>
          <div class="st-sign ribbon"><span class="ot">Büyücü Dükkanı</span></div>
        </div>
        ${!DEMO ? '' : `<div class="st-daily ${G.dailyReady() ? 'ready' : ''}">
          <div class="sd-chest">${ART.chest('#ff5a8a', !G.dailyReady())}</div>
          <div class="sd-info"><b class="ot">Günün Hediyesi</b><small id="sd-t">${G.dailyReady() ? 'Ücretsiz! Hemen aç' : 'Yarın yeni hediye'}</small></div>
          <button class="btn btn-sm ${G.dailyReady() ? 'btn-green shine pulse' : 'btn-grey off'}" data-act="daily" data-why="Yarın tekrar gel!">${G.dailyReady() ? 'AÇ' : 'ALINDI'}</button>
        </div>`}
        <div class="sec-title ot">Yumurta Sandıkları</div>
        <div class="st-row">${eggs.map((e) => {
          const left = 3 - G.bought(e.id);
          return `<div class="st-item egg-item" style="--c:${e.color}">
            <div class="si-lim ${left ? '' : 'none'}">Haftalık Limit: ${left}/3</div>
            <div class="si-art">${ART.egg(e.r)}</div>
            <div class="si-name ot">${e.name}</div>
            <button class="btn btn-sm ${left ? 'btn-purple' : 'btn-grey off'}" data-act="egg" data-id="${e.id}" data-why="Bu hafta limit doldu"><span class="row"><span class="ic">${ART.icon('gem')}</span>${e.price}</span></button>
          </div>`;
        }).join('')}</div>
        ${!DEMO ? '' : `<div class="sec-title ot">Elmas Paketleri</div>
        <div class="st-row">${gems.map((g) => `<div class="st-item gem-item">
            ${g.tag ? `<div class="si-tag ot">${g.tag}</div>` : ''}
            <div class="si-art gems s${g.size}">${Array.from({ length: g.size + 1 }, () => ART.icon('gem')).join('')}</div>
            <div class="si-name ot">${g.n}</div>
            <button class="btn btn-sm btn-green" data-act="gems" data-id="${g.id}" data-n="${g.n}">${g.price}</button>
          </div>`).join('')}</div>`}
        <div class="sec-title ot">Altın</div>
        <div class="st-row two">${golds.map((g) => `<div class="st-item gold-item">
            <div class="si-art coins">${Array.from({ length: g.n > 1000 ? 4 : 2 }, () => ART.icon('coin')).join('')}</div>
            <div class="si-name ot">${UI.fmt(g.n)}</div>
            <button class="btn btn-sm btn-blue" data-act="gold" data-n="${g.n}" data-gems="${g.gems}"><span class="row"><span class="ic">${ART.icon('gem')}</span>${g.gems}</span></button>
          </div>`).join('')}</div>
        ${!DEMO ? '' : `<div class="st-parent">${ART.icon('parent')}<span><b>Ebeveyn dostu:</b> Gerçek para ile alımlar ebeveyn onayı ister ve haftalık limitlerle sınırlıdır.</span></div>`}
      </div>`;
    UI.every(el, 7000, () => { const b = UI.$('#st-bubble', el); b.textContent = G.rnd(DATA.merchantLines); b.classList.remove('show'); void b.offsetWidth; b.classList.add('show'); });
    UI.acts(el, {
      daily: async () => {
        if (!G.claimDaily()) return;
        await UI.openChest('#ff5a8a');
        G.s.gold += 150; G.s.gems += 5; G.save();
        await UI.reward({ title: 'GÜNÜN HEDİYESİ!', items: [{ kind: 'gold', n: 150 }, { kind: 'gems', n: 5 }] });
        UI.rerender();
      },
      egg: async (t) => {
        const e = eggs.find((x) => x.id === t.dataset.id);
        if (G.bought(e.id) >= 3) return;
        if (!G.spend('gems', e.price)) { SFX.play('error'); FX.shake(t, 6); return UI.toast('Yeterli elmas yok!', 'warn', ART.icon('gem')); }
        G.markBought(e.id);
        await UI.openChest(e.color);
        G.addEgg(e.r);
        await UI.reward({ title: 'YENİ YUMURTA!', sub: 'Kuluçkaya gönderildi', color: e.color, items: [{ kind: 'egg', r: e.r, label: e.name }], btn: 'SÜPER' });
        UI.rerender();
      },
      gems: async (t) => {
        const ok = await UI.parentGate('Satın alma için bir yetişkinden yardım iste.');
        if (!ok) return;
        const n = +t.dataset.n;
        G.s.gems += n; G.save();
        UI.toast('Demo: satın alma simüle edildi', 'good');
        await UI.reward({ title: 'ELMAS!', color: '#7ff6ff', sfx: 'gem', items: [{ kind: 'gems', n }] });
      },
      gold: async (t) => {
        const n = +t.dataset.n, cost = +t.dataset.gems;
        if (!G.spend('gems', cost)) { SFX.play('error'); FX.shake(t, 6); return UI.toast('Yeterli elmas yok!', 'warn', ART.icon('gem')); }
        UI.hold = true; G.s.gold += n; G.save();
        await FX.flyTo(t, '#cur-gold .ic', ART.icon('coin'), 12);
        UI.hold = false; UI.updateBar();
      },
    });
  },
};
