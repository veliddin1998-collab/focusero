/* Ekran 4: Çalışma Kulesi Haritası · Ekran 5: Seviye Hazırlık (Loadout) */
SCREENS.map = {
  chrome: 'top',
  SP: 96, // bölüm düğümleri arası dikey mesafe
  render(el) {
    const SP = this.SP, s = G.s, p = s.progress;
    let html = '';
    for (let f = 10; f >= 1; f--) {
      const foot = f === 1 ? 100 : 0, H = 10 * SP + 190 + foot; // en altta BAŞLA düğmesine yer kalsın
      const fl = DATA.floors[f - 1];
      const locked = f > p.floor || (f === p.floor && G.floorLocked(f));
      const gateLocked = G.floorLocked(f) && f <= p.floor + 1 && f > 1;
      const pts = [];
      for (let c = 1; c <= 10; c++) pts.push({ c, x: 50 + Math.sin(c * 0.95 + f) * 26, y: H - 130 - foot - (c - 1) * SP });
      // yumuşak eğri yol
      let d = `M${pts[0].x} ${pts[0].y}`;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i];
        d += ` C${a.x} ${a.y - SP / 2}, ${b.x} ${b.y + SP / 2}, ${b.x} ${b.y}`;
      }
      const nodes = pts.map(({ c, x, y }) => {
        const open = G.isOpen(f, c) && !(f === p.floor && G.floorLocked(f));
        const cleared = G.isCleared(f, c), isCur = f === p.floor && c === p.chapter, long = c > 5;
        const stars = G.stars(f, c);
        return `<button class="node ${long ? 'long' : ''} ${cleared ? 'done' : ''} ${isCur ? 'cur' : ''} ${open ? '' : 'locked'} tap" data-act="node" data-f="${f}" data-c="${c}" style="left:${x}%;top:${y}px" data-sfx="pop">
          ${isCur ? `<div class="node-pin"><div class="pin-av">${ART.kidHead(s.faction)}</div></div><div class="node-ring"></div>` : ''}
          <div class="node-core">${open ? `<span class="ot">${c}</span>` : `<span class="nl">${ART.icon('lock')}</span>`}</div>
          ${long && !cleared ? `<div class="node-tag ot">30 dk</div>` : ''}
          ${cleared ? `<div class="node-stars">${[1, 2, 3].map((i) => `<i>${ART.icon(i <= stars ? 'star' : 'starE')}</i>`).join('')}</div>` : ''}
        </button>`;
      }).join('');
      const decor = [0, 1, 2].map((i) => `<div class="isl isl${i}" style="top:${120 + i * 300}px">${ART.island(fl.g1, fl.g2, fl.acc, i % 2)}</div>`).join('');
      html += `<section class="floor ${locked ? 'fl-locked' : ''}" data-f="${f}" style="height:${H}px;--s1:${fl.sky[0]};--s2:${fl.sky[1]};--g1:${fl.g1};--g2:${fl.g2}">
        <div class="fl-bg"></div>${decor}
        <div class="fl-cloud c1">${ART.cloud()}</div><div class="fl-cloud c2">${ART.cloud()}</div>
        <svg class="fl-path" viewBox="0 0 100 ${H}" preserveAspectRatio="none"><path d="${d}" class="p-out"/><path d="${d}" class="p-in"/></svg>
        ${nodes}
        <div class="fl-banner">
          <div class="ribbon" style="background:linear-gradient(180deg, ${fl.g1}, ${fl.g2})"><span class="ot">KAT ${f} · ${fl.name}</span></div>
          ${gateLocked ? `<div class="fl-gate"><span class="ic">${ART.icon('lock')}</span><span class="ot">Gerekli Güç</span><b class="ot"><span class="ic">${ART.icon('power')}</span>${fl.req}</b><small>Senin gücün: ${G.power()}</small></div>` : ''}
        </div>
      </section>`;
    }
    el.classList.add('bg-std');
    el.innerHTML = `
      <div class="map-scroll scroll">${html}</div>
      <div class="map-hud">
        <button class="iconbtn blue" data-act="back" aria-label="Geri">${ART.icon('back')}</button>
        <div class="map-legend">
          <span class="chip"><i class="lg lg-s"></i>15 dk</span><span class="chip"><i class="lg lg-l"></i>30 dk</span>
          <span class="chip gold"><span class="ic">${ART.icon('power')}</span>${G.power()}</span>
        </div>
      </div>
      <div class="map-foot">
        <button class="btn btn-xl btn-green shine pulse" data-act="play"><span class="row">BAŞLA</span><span class="sub">Kat ${p.floor} · Bölüm ${p.chapter}</span></button>
      </div>`;
    UI.acts(el, {
      back: () => UI.go('hub'),
      play: () => {
        if (G.floorLocked(p.floor)) { UI.toast('Ordunu güçlendirmelisin!', 'warn', ART.icon('power')); return UI.go('dragons', { sub: 'army' }); }
        this.loadout(p.floor, p.chapter);
      },
      node: (t) => {
        const f = +t.dataset.f, c = +t.dataset.c;
        if (t.classList.contains('locked')) {
          FX.shake(t, 6); SFX.play('error');
          if (f === p.floor && G.floorLocked(f)) UI.toast(`${DATA.floors[f - 1].req} güç gerekli!`, 'warn', ART.icon('power'));
          else UI.toast('Önce önceki bölümleri bitir!', 'warn', ART.icon('lock'));
          return;
        }
        this.loadout(f, c);
      },
    });
  },
  enter(el) {
    const sc = UI.$('.map-scroll', el), cur = UI.$('.node.cur', el) || UI.$('.node:not(.locked)', el);
    if (cur) {
      const target = cur.offsetTop + cur.closest('.floor').offsetTop - sc.clientHeight * 0.55;
      sc.scrollTop = target + 500;
      sc.scrollTo({ top: target, behavior: FX.reduced() ? 'auto' : 'smooth' });
    }
  },

  /* ------------------------------ LOADOUT (Seviye Hazırlık) ------------------------------ */
  loadout(f, c) {
    const s = G.s, fl = DATA.floors[f - 1], lp = G.lootPreview(f, c);
    const army = s.army.map((id) => id && G.dragon(id)).filter(Boolean);
    const odds = lp.odds.map((o, i) => ({ o, i })).filter((x) => x.o > 0.001).slice(0, 4);
    let subject = s.lastSubject || 'mat';
    const p = UI.popup({
      title: `KAT ${f} · BÖLÜM ${c}`, color: c > 5 ? 'purple' : 'green', popCls: 'loadout',
      body: `
        <div class="lo-hero" style="--s1:${fl.sky[0]};--s2:${fl.sky[1]}">
          <div class="lo-isl">${ART.island(fl.g1, fl.g2, fl.acc)}</div>
          <div class="lo-flname ot">${fl.name}</div>
          <div class="lo-time"><span class="ic">${ART.icon('clock')}</span><b class="ot">${lp.min} DAKİKA</b></div>
          ${lp.happy ? `<div class="chip happy lo-happy ot ot-thin">AKŞAM ETKİNLİĞİ x2</div>` : ''}
        </div>
        <div class="lo-sec">Ne çalışacaksın?</div>
        <div class="lo-subj">${DATA.subjects.map((x) => `<button class="subj tap ${x.id === subject ? 'on' : ''}" data-act="subj" data-id="${x.id}" style="--sc:${x.color}">${x.name}</button>`).join('')}</div>
        <div class="lo-sec">Olası Ödüller</div>
        <div class="lo-loot">
          <div class="loot"><span class="ic">${ART.icon('coin')}</span><b class="ot">${lp.gold}</b></div>
          <div class="loot"><span class="ic">${ART.icon('xp')}</span><b class="ot">${lp.xp}</b></div>
          <div class="loot egg"><span class="ic">${ART.egg(0, { noShadow: true })}</span><b class="ot">?</b></div>
        </div>
        <div class="lo-odds">${odds.map(({ o, i }) => `<span class="odd" style="--c:${DATA.rarities[i].c2}"><i></i>${DATA.rarities[i].color} %${o < 0.01 ? (o * 100).toFixed(1).replace('.', ',') : Math.round(o * 100)}</span>`).join('')}</div>
        <div class="lo-sec row"><span>Ejderha Ordum</span><span class="chip gold"><span class="ic">${ART.icon('power')}</span>${G.power()}</span></div>
        <div class="lo-army tap" data-act="army">
          ${army.length ? army.slice(0, 6).map((d) => `<div class="mini-d" style="--c:${DATA.rarities[d.t].c2}">${ART.dragon(d.t, d.sp, { cls: 'still' })}</div>`).join('') : '<span class="muted">Ordunda ejderha yok</span>'}
          ${army.length > 6 ? `<div class="mini-more ot">+${army.length - 6}</div>` : ''}
          <span class="lo-edit">Düzenle ›</span>
        </div>
        <div class="lo-tip">${ART.icon('scroll')}<span>Telefonu ekranı aşağı bakacak şekilde bırak. Uygulamadan çıkarsan 5 saniye içinde geri dön!</span></div>
        <button class="btn btn-xl btn-green shine btn-wide lo-go" data-act="go"><span class="row">ODAKLAN</span></button>`,
      acts: {
        subj: (t) => { subject = t.dataset.id; UI.$$('.subj', p.el).forEach((b) => b.classList.toggle('on', b === t)); },
        army: () => { p.close(true); UI.go('dragons', { sub: 'army' }); },
        go: () => {
          s.lastSubject = subject; G.save();
          p.close(true);
          SFX.init();
          UI.go('focus', { f, c, subject }, { trans: 'cloud' });
        },
      },
    });
  },
};
