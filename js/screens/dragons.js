/* Ekran 9: Kuluçka · Ekran 10: Envanter & Merge · Ekran 11: Ejderha Kartı · Ekran 12: Ordu Dizilişi */
SCREENS.dragons = {
  chrome: 'tab', tab: 'dragons',
  render(el, prm) {
    prm.sub = prm.sub || 'army';
    if (el._ddCleanup) el._ddCleanup();
    el.classList.add('bg-std');
    const merges = G.anyMerge(), ready = G.readyEggs();
    el.innerHTML = `
      <div class="seg">
        <button class="seg-b ${prm.sub === 'army' ? 'on' : ''}" data-act="sub" data-s="army" data-sfx="tab">Ordu</button>
        <button class="seg-b ${prm.sub === 'merge' ? 'on' : ''}" data-act="sub" data-s="merge" data-sfx="tab">Birleştir<i class="dot ${merges ? 'on' : ''}">!</i></button>
        <button class="seg-b ${prm.sub === 'incubator' ? 'on' : ''}" data-act="sub" data-s="incubator" data-sfx="tab">Kuluçka<i class="dot ${ready ? 'on' : ''}">${ready || ''}</i></button>
      </div>
      <div class="dr-body"></div>`;
    UI.acts(el, { sub: (t) => { if (prm.sub !== t.dataset.s) UI.rerender({ sub: t.dataset.s }); } });
    const body = UI.$('.dr-body', el);
    body.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'ease-out' });
    this[prm.sub](el, body);
  },
  leave(el) { G.seenDragons(); if (el._ddCleanup) el._ddCleanup(); },

  /* ------------------------------ ORDU ------------------------------ */
  army(el, body) {
    const s = G.s, b = G.bonus();
    const slotHTML = (i) => {
      const sl = DATA.slots[i], d = s.army[i] && G.dragon(s.army[i]), R = DATA.rarities[sl.r];
      const unl = G.slotUnlocked(i), match = d && d.t >= sl.r;
      return `<div class="slot ${sl.leader ? 'leader' : ''} ${unl ? '' : 'locked'} ${d ? 'filled' : ''} ${match ? 'match' : ''}" data-i="${i}" data-act="slot" style="--sc:${R.c2};--sc1:${R.c1};--sc3:${R.c3}">
        <div class="slot-ring"></div>
        ${d ? `<div class="slot-d">${ART.dragon(d.t, d.sp)}</div>` : ''}
        ${!unl ? `<div class="slot-lock">${ART.icon('lock')}<b class="ot">Sv ${sl.lvl}</b></div>` : ''}
        ${sl.leader ? `<div class="slot-crown">${ART.sym('crown')}</div>` : ''}
        ${match ? `<div class="slot-bonus ot">+25%</div>` : ''}
      </div>`;
    };
    const rows = [[0], [1, 2], [3, 4, 5], [6, 7, 8, 9]];
    const inv = s.dragons.slice().sort((a, c) => c.t - a.t || a.sp.localeCompare(c.sp));
    body.innerHTML = `
      <div class="army-top">
        <div class="army-power"><span class="ic">${ART.icon('power')}</span><b class="ot" id="ar-pow">${G.power()}</b><span class="lbl">Ordu Gücü</span></div>
        <div class="army-perks">
          <span class="chip"><span class="ic">${ART.icon('coin')}</span>+%${Math.round(b.gold * 100)}</span>
          <span class="chip"><span class="ic">${ART.egg(2, { noShadow: true })}</span>+%${Math.round(b.egg * 100)}</span>
          <span class="chip"><span class="ic">${ART.icon('clock')}</span>-%${Math.round(b.hatch * 100)}</span>
          <span class="chip"><span class="ic">${ART.icon('power')}</span>+%${Math.round(b.power * 100)}</span>
        </div>
      </div>
      <div class="army-desk">
        <div class="desk-top"></div>
        ${rows.map((r) => `<div class="slot-row">${r.map(slotHTML).join('')}</div>`).join('')}
      </div>
      <div class="inv-head"><span class="ot">Ejderhaların (${inv.length})</span><span class="inv-hint">Sürükle ya da dokun</span></div>
      <div class="inv scroll">${inv.map((d) => {
        const R = DATA.rarities[d.t], eq = G.slotOf(d.id) >= 0;
        return `<div class="dcard inv-d ${eq ? 'eq' : ''}" data-id="${d.id}" style="--c1:${R.c1};--c2:${R.c2};--c3:${R.c3}">
          <div class="dc-art">${ART.dragon(d.t, d.sp, { cls: 'still' })}</div>
          <div class="dc-pow ot"><span class="ic">${ART.icon('power')}</span>${R.power}</div>
          ${eq ? `<div class="dc-eq" title="Orduda">${ART.icon('check')}</div>` : ''}${d.isNew ? '<div class="dc-new ot">YENİ</div>' : ''}
        </div>`;
      }).join('') || '<div class="empty">Henüz ejderhan yok. Yumurta çatlat!</div>'}</div>`;

    UI.acts(el, {
      slot: (t) => {
        const i = +t.dataset.i, sl = DATA.slots[i];
        if (t.classList.contains('locked')) { FX.shake(t, 5); SFX.play('error'); return UI.toast(`Seviye ${sl.lvl}'de açılır`, 'warn', ART.icon('lock')); }
        const id = s.army[i];
        if (id) return SCREENS.dragons.card(G.dragon(id));
        UI.toast(`${sl.leader ? 'Lider yuvası: pasif bonus x2! ' : ''}${DATA.rarities[sl.r].color} veya üstü ejderha +%25 güç verir`, '', ART.icon('power'));
      },
    });
    this.dragDrop(el, body);
  },
  dragDrop(el, body) {
    let drag = null;
    const pick = (card, e) => {
      const d = G.dragon(card.dataset.id); if (!d) return;
      const ghost = document.createElement('div');
      ghost.className = 'drag-ghost';
      ghost.innerHTML = ART.dragon(d.t, d.sp);
      document.getElementById('layer').appendChild(ghost);
      drag = { d, card, ghost };
      card.classList.add('lifted');
      UI.$$('.slot:not(.locked)', body).forEach((s) => s.classList.add('can'));
      SFX.play('pop'); FX.haptic(15);
      move(e);
    };
    const move = (e) => {
      if (!drag) return;
      const a = document.getElementById('app').getBoundingClientRect();
      drag.ghost.style.transform = `translate(${e.clientX - a.left - 40}px, ${e.clientY - a.top - 50}px) rotate(-8deg)`;
      UI.$$('.slot.hover', body).forEach((s) => s.classList.remove('hover'));
      drag.ghost.style.display = 'none';
      const over = document.elementFromPoint(e.clientX, e.clientY);
      drag.ghost.style.display = '';
      const slot = over && over.closest('.slot:not(.locked)');
      if (slot) slot.classList.add('hover');
    };
    const drop = (e) => {
      if (!drag) return;
      const { d, card, ghost } = drag; drag = null;
      ghost.style.display = 'none';
      const over = document.elementFromPoint(e.clientX, e.clientY);
      ghost.remove(); card.classList.remove('lifted');
      UI.$$('.slot', body).forEach((s) => s.classList.remove('can', 'hover'));
      const slot = over && over.closest('.slot:not(.locked)');
      if (slot) this.doEquip(d, +slot.dataset.i);
    };
    let press = null;
    body.addEventListener('pointerdown', (e) => {
      const card = e.target.closest('.inv-d'); if (!card) return;
      press = { card, x: e.clientX, y: e.clientY, t: Date.now(), touch: e.pointerType !== 'mouse' };
      if (press.touch) press.timer = setTimeout(() => { if (press) { pick(card, e); press.dragging = true; } }, 260);
    });
    const pm = (e) => {
      if (drag) { move(e); return; }
      if (!press) return;
      const dist = Math.hypot(e.clientX - press.x, e.clientY - press.y);
      if (!press.touch && dist > 6) { pick(press.card, e); press.dragging = true; }
      else if (press.touch && dist > 10 && !press.dragging) { clearTimeout(press.timer); press = null; }
    };
    const pu = (e) => {
      if (drag) { drop(e); press = null; return; }
      if (press && !press.dragging) { clearTimeout(press.timer); const d = G.dragon(press.card.dataset.id); if (d) this.card(d); }
      press = null;
    };
    const tm = (e) => { if (drag) e.preventDefault(); };
    window.addEventListener('pointermove', pm);
    window.addEventListener('pointerup', pu);
    document.addEventListener('touchmove', tm, { passive: false });
    el._ddCleanup = () => {
      window.removeEventListener('pointermove', pm); window.removeEventListener('pointerup', pu); document.removeEventListener('touchmove', tm);
      if (drag) { drag.ghost.remove(); drag = null; }
      el._ddCleanup = null;
    };
  },
  doEquip(d, slot) {
    const before = G.power();
    const r = G.equip(d.id, slot);
    if (r < 0) { SFX.play('error'); return UI.toast('Boş ve açık yuva yok!', 'warn'); }
    SFX.play('stamp'); FX.haptic(25);
    const after = G.power();
    UI.rerender();
    const el = UI.cur.el;
    const slotEl = UI.$(`.slot[data-i="${r}"]`, el);
    if (slotEl) { slotEl.classList.add('just'); FX.burst(slotEl, { count: 18, speed: 5, colors: [DATA.rarities[d.t].c1, '#fff', '#ffd24a'] }); }
    const pw = UI.$('#ar-pow', el);
    if (pw && after !== before) { FX.countUp(pw, before, after, 600); FX.floatText(pw, (after > before ? '+' : '') + (after - before), after > before ? '#9cf06a' : '#ff6b6b'); }
  },

  /* ------------------------------ EJDERHA KARTI ------------------------------ */
  card(d) {
    const R = DATA.rarities[d.t], sp = DATA.species[d.sp];
    const eq = G.slotOf(d.id) >= 0;
    const count = G.s.dragons.filter((x) => x.t === d.t && x.sp === d.sp).length;
    const canMerge = d.t < 4 && count >= 3;
    const p = UI.popup({
      title: `${DATA.tierTitle[d.t]} ${sp.name}`, color: ['green', 'blue', 'purple', 'yellow', 'red'][d.t], popCls: 'dcard-pop',
      body: `
        <div class="dp-hero" style="--c1:${R.c1};--c2:${R.c2};--c3:${R.c3}">
          ${FX.rays('#ffffff')}
          <div class="dp-art" id="dp-art">${ART.dragon(d.t, d.sp)}</div>
          <div class="dp-rar rar-tag ot" style="background:linear-gradient(180deg, ${R.c1}, ${R.c2})">${R.name}</div>
          <div class="dp-stars">${Array.from({ length: 5 }, (_, i) => `<span>${ART.icon(i <= d.t ? 'star' : 'starE')}</span>`).join('')}</div>
        </div>
        <div class="dp-stats">
          <div class="dps"><span class="ic">${ART.icon('power')}</span><span>Güç</span><b>${R.power}</b></div>
          <div class="dps"><span class="ic">${ART.icon(sp.perk === 'gold' ? 'coin' : sp.perk === 'hatch' ? 'clock' : sp.perk === 'power' ? 'power' : 'gem')}</span><span>${sp.perkName}</span><b>+%${sp.per[d.t]}</b></div>
        </div>
        <div class="dp-desc">${sp.desc}${eq && G.slotOf(d.id) === 0 ? ' <b>Lider olduğu için etkisi 2 kat!</b>' : ''}</div>
        ${d.t < 4 ? `<div class="dp-merge"><span>Birleştirme</span><div class="bar ${canMerge ? 'gold' : 'blue'}"><i style="width:${Math.min(100, (count / 3) * 100)}%"></i><span class="lbl ot">${count}/3</span></div></div>` : ''}
        <div class="pop-foot">
          ${eq ? '<button class="btn btn-red" data-act="uneq">ÇIKAR</button>' : '<button class="btn btn-green shine" data-act="eq">ORDUYA KAT</button>'}
          ${canMerge ? '<button class="btn btn-purple" data-act="merge">BİRLEŞTİR</button>' : ''}
        </div>`,
      acts: {
        eq: () => { p.close(true); if (UI.cur.name === 'dragons' && UI.cur.params.sub === 'army') SCREENS.dragons.doEquip(d, null); else { const r = G.equip(d.id); if (r < 0) UI.toast('Boş ve açık yuva yok!', 'warn'); else { SFX.play('stamp'); UI.toast('Orduya katıldı!', 'good', ART.icon('power')); UI.rerender(); } } },
        uneq: () => { G.unequip(d.id); p.close(true); SFX.play('close'); UI.rerender(); },
        merge: () => { p.close(true); UI.go('dragons', { sub: 'merge', sel: d.t + '-' + d.sp }); },
      },
    });
    // kartı parmakla eğme (3D his)
    const art = UI.$('.dp-hero', p.el);
    art.addEventListener('pointermove', (e) => {
      const r = art.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      art.style.transform = `perspective(500px) rotateY(${x * 18}deg) rotateX(${-y * 18}deg)`;
    });
    art.addEventListener('pointerleave', () => (art.style.transform = ''));
  },

  /* ------------------------------ BİRLEŞTİR ------------------------------ */
  merge(el, body) {
    const prm = UI.cur ? UI.cur.params : {};
    const groups = G.groups();
    let sel = prm.sel && groups.find((g) => g.t + '-' + g.sp === prm.sel);
    if (!sel) sel = groups.find((g) => g.t < 4 && g.ids.length >= 3) || null;
    const selKey = sel ? sel.t + '-' + sel.sp : '';
    const can = sel && sel.t < 4 && sel.ids.length >= 3;
    const inSlot = (i) => sel && i < sel.ids.length ? `<div class="mg-d">${ART.dragon(sel.t, sel.sp)}</div>` : '';
    const next = sel && sel.t < 4 ? DATA.rarities[sel.t + 1] : null;
    body.innerHTML = `
      <div class="mg-stage">
        <div class="mg-cauldron">
          <div class="mg-glow" style="--gc:${next ? next.glow : '#fff'}"></div>
          <div class="mg-slot s0">${inSlot(0)}</div><div class="mg-slot s1">${inSlot(1)}</div><div class="mg-slot s2">${inSlot(2)}</div>
          <div class="mg-out">${next ? `<div class="mg-q" style="--c:${next.c2}">${ART.dragon(sel.t + 1, sel.sp, { cls: 'still' })}</div>` : ''}</div>
          <svg class="mg-lines" viewBox="0 0 300 200"><path d="M60 60 Q150 40 150 150 M240 60 Q150 40 150 150 M150 20 V150" /></svg>
        </div>
        <div class="mg-formula">${sel ? `<b class="ot">3 × ${DATA.rarities[sel.t].color}</b><span class="ic">${ART.icon('arrowR')}</span><b class="ot" style="color:${next ? next.c1 : '#fff'}">${next ? '1 × ' + next.color : 'MAKSİMUM'}</b>` : '<span>Birleştirmek için bir ejderha seç</span>'}</div>
        <div class="mg-acts">
          <button class="btn btn-lg ${can ? 'btn-purple shine pulse' : 'btn-grey off'}" data-act="doMerge" data-why="Aynı türden 3 ejderha gerekli">BİRLEŞTİR</button>
          <button class="btn btn-sm ${G.anyMerge() ? 'btn-yellow' : 'btn-grey off'}" data-act="auto" data-why="Birleştirilecek üçlü yok">OTOMATİK</button>
        </div>
      </div>
      <div class="inv-head"><span class="ot">Koleksiyon</span><span class="inv-hint">Aynı renk ve türden 3 tane</span></div>
      <div class="inv scroll">${groups.map((g) => {
        const R = DATA.rarities[g.t], ok = g.t < 4 && g.ids.length >= 3;
        return `<div class="dcard grp tap ${g.t + '-' + g.sp === selKey ? 'sel' : ''} ${ok ? 'ready' : ''}" data-act="pick" data-k="${g.t}-${g.sp}" data-sfx="pop" style="--c1:${R.c1};--c2:${R.c2};--c3:${R.c3}">
          <div class="dc-art">${ART.dragon(g.t, g.sp, { cls: 'still' })}</div>
          <div class="dc-cnt ot">x${g.ids.length}</div>
          <div class="dc-name">${DATA.species[g.sp].name}</div>
          ${ok ? '<div class="dc-ready ot">3!</div>' : ''}${g.isNew ? '<div class="dc-new ot">YENİ</div>' : ''}
        </div>`;
      }).join('') || '<div class="empty">Koleksiyonun boş.</div>'}</div>`;
    UI.acts(el, {
      pick: (t) => { UI.rerender({ sel: t.dataset.k }); },
      doMerge: () => this.runMerge(el, sel),
      auto: async () => {
        let n = 0, last = null;
        for (let guard = 0; guard < 50; guard++) {
          const g = G.groups().find((x) => x.t < 4 && x.ids.length >= 3);
          if (!g) break;
          last = G.merge(g.t, g.sp); n++;
        }
        if (!n) return;
        SFX.play('merge'); FX.flash('#fff', 400); FX.screenShake(8);
        await FX.wait(700);
        await UI.reveal(last, { title: `${n} BİRLEŞTİRME!` });
        UI.rerender({ sel: last.t + '-' + last.sp });
        UI.flush();
      },
    });
  },
  async runMerge(el, sel) {
    if (!sel || !G.canMerge(sel.t, sel.sp)) return;
    const stage = UI.$('.mg-cauldron', el);
    UI.$$('.btn', el).forEach((b) => (b.style.pointerEvents = 'none'));
    stage.classList.add('merging');
    SFX.play('merge'); FX.haptic(40);
    await FX.wait(720);
    FX.flash(DATA.rarities[sel.t + 1].glow, 500); FX.screenShake(10);
    FX.burst(stage, { count: 50, speed: 10, colors: [DATA.rarities[sel.t + 1].c1, '#fff', '#ffd24a'] });
    const nd = G.merge(sel.t, sel.sp);
    await FX.wait(250);
    await UI.reveal(nd, { title: 'BİRLEŞTİ!' });
    UI.rerender({ sel: nd.t + '-' + nd.sp });
    UI.flush();
  },

  /* ------------------------------ KULUÇKA ------------------------------ */
  incubator(el, body) {
    const nests = G.nests(), basket = G.basket();
    body.innerHTML = `
      <div class="inc-room">
        <div class="inc-lamp"></div>
        <div class="inc-title ribbon"><span class="ot">Kuluçka Odası</span></div>
        <div class="nests">${nests.map((e, i) => `
          <div class="nest-box n${i}" data-i="${i}">
            <div class="nb-egg ${e ? '' : 'empty'}" data-act="${e ? 'egg' : 'none'}" data-id="${e ? e.id : ''}">${e ? ART.egg(e.r, { moon: e.moon }) : '<div class="nb-empty ot">Boş Yuva</div>'}</div>
            <div class="nb-nest">${ART.nest({ glow: !!e })}</div>
            ${e ? `<div class="nb-info">
                <div class="nb-name">${e.moon ? 'Aytaşı' : DATA.rarities[e.r].color} Yumurta</div>
                <div class="bar stripes nb-bar"><i></i><span class="lbl ot nb-t">--:--</span></div>
                <button class="btn btn-sm btn-yellow nb-btn" data-act="speed" data-id="${e.id}"><span class="row"><span class="ic">${ART.icon('coin')}</span><span class="nb-cost">0</span></span><span class="sub">HIZLANDIR</span></button>
              </div>` : `<div class="nb-info"><div class="nb-name muted">Bölüm bitir, yumurta kazan!</div></div>`}
          </div>`).join('')}</div>
      </div>
      <div class="basket panel">
        <div class="bk-title ot">Yumurta Sepeti <span>(${basket.length})</span></div>
        <div class="bk-eggs">${basket.length ? basket.map((e) => `<div class="bk-egg">${ART.egg(e.r, { moon: e.moon, noShadow: true })}</div>`).join('') : '<span class="muted">Yuvalar boşaldıkça sepetteki yumurtalar otomatik yerleşir.</span>'}</div>
      </div>
      <div class="inc-note">${G.s.faction === 'wind' ? 'Rüzgar Gezgini bonusu: kuluçka %5 daha hızlı' : ''} ${G.bonus().hatch > 0.05 ? `· Esinti ejderhaları: -%${Math.round(G.bonus().hatch * 100)}` : ''}</div>`;
    const tick = () => {
      nests.forEach((e, i) => {
        if (!e) return;
        const box = UI.$(`.nest-box.n${i}`, body); if (!box) return;
        const left = G.eggLeft(e), total = e.end - e.start;
        const bar = UI.$('.nb-bar > i', box), t = UI.$('.nb-t', box), btn = UI.$('.nb-btn', box), egg = UI.$('.nb-egg', box);
        if (left <= 0) {
          if (!box.classList.contains('ready')) {
            box.classList.add('ready');
            btn.className = 'btn btn-sm btn-green shine pulse nb-btn';
            btn.dataset.act = 'egg'; btn.innerHTML = '<span class="row">ÇATLAT!</span>';
            t.textContent = 'HAZIR!'; bar.style.width = '100%';
            SFX.play('bell');
          }
        } else {
          bar.style.width = Math.min(100, (1 - left / total) * 100) + '%';
          t.textContent = UI.fmtTime(left);
          UI.$('.nb-cost', box).textContent = G.speedCost(e);
          if (Math.random() < 0.08) FX.wobble(egg);
        }
      });
    };
    tick(); UI.every(el, 1000, tick);
    UI.acts(el, {
      speed: (t) => {
        const e = G.s.eggs.find((x) => x.id === t.dataset.id); if (!e) return;
        const cost = G.speedCost(e);
        if (!G.speedUp(e.id)) { SFX.play('error'); FX.shake(t, 6); return UI.toast('Yeterli altın yok!', 'warn', ART.icon('coin')); }
        FX.floatText(t, '-' + cost, '#ffd24a'); SFX.play('sparkle');
        FX.burst(t.closest('.nest-box'), { count: 16, speed: 5 });
        tick();
      },
      egg: async (t) => {
        const id = t.dataset.id; const e = G.s.eggs.find((x) => x.id === id);
        if (!e) return;
        if (G.eggLeft(e) > 0) { FX.wobble(t.closest('.nest-box').querySelector('.nb-egg')); SFX.play('crack'); return UI.toast(`Çatlamasına ${UI.fmtTime(G.eggLeft(e))} var`, '', ART.icon('clock')); }
        const eg = { r: e.r, moon: e.moon };
        const d = G.hatch(id);
        await UI.reveal(d, { egg: eg, title: 'YUMURTA ÇATLADI!' });
        UI.rerender();
        UI.flush();
      },
      none: () => UI.toast('Bölüm tamamlayınca buraya yumurta gelir!', '', ART.icon('egg')),
    });
  },
};
