/* Ekran 18: Gelişim ve İstatistikler · Ekran 19: Başarılar ve Ödül Geçmişi */
SCREENS.stats = {
  chrome: 'tab', tab: 'stats',
  render(el, prm) {
    prm.sub = prm.sub || 'analytics';
    const chests = G.readyChests(), nb = G.unseenBadges();
    el.classList.add('bg-std', 'stats');
    el.innerHTML = `
      <div class="seg">
        <button class="seg-b ${prm.sub === 'analytics' ? 'on' : ''}" data-act="sub" data-s="analytics" data-sfx="tab">Gelişim<i class="dot ${chests ? 'on' : ''}">${chests || ''}</i></button>
        <button class="seg-b ${prm.sub === 'badges' ? 'on' : ''}" data-act="sub" data-s="badges" data-sfx="tab">Rozetler<i class="dot ${nb ? 'on' : ''}">${nb || ''}</i></button>
      </div>
      <div class="scroll pad st-body"></div>`;
    UI.acts(el, { sub: (t) => { if (prm.sub !== t.dataset.s) UI.rerender({ sub: t.dataset.s }); } });
    const body = UI.$('.st-body', el);
    body.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'ease-out' });
    this[prm.sub](el, body, prm);
  },

  /* ------------------------------ ANALİZ ------------------------------ */
  analytics(el, body, prm) {
    prm.wk = prm.wk || 0;
    const st = G.streak(), days = G.week(prm.wk), t = G.totals(), s = G.s;
    const weekMin = days.reduce((a, d) => a + d.min, 0);
    const activeDays = days.filter((d) => d.min > 0).length;
    const avg = Math.round(weekMin / (prm.wk === 0 ? Math.max(1, ((new Date().getDay() + 6) % 7) + 1) : 7));
    const stage = (m) => (m === 0 ? 0 : m < 30 ? 1 : m < 60 ? 2 : m < 120 ? 3 : m < 180 ? 4 : 5);
    const todayKey = G.dayKey();
    const subj = {};
    days.forEach((d) => Object.entries(d.subj).forEach(([k, v]) => (subj[k] = (subj[k] || 0) + v)));
    const subjTotal = Object.values(subj).reduce((a, b) => a + b, 0) || 1;
    const flameSize = Math.min(1.6, 0.8 + st.count * 0.08);
    // son 7 gün seri noktaları
    const dots = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(); d.setDate(d.getDate() - (6 - i));
      const k = G.dayKey(d), ok = s.stats.sessions.some((x) => x.ok && G.dayKey(new Date(x.ts)) === k);
      return `<div class="sd ${ok ? 'on' : ''} ${i === 6 ? 'today' : ''}">${ART.icon(ok ? 'flame' : 'starE')}<small>${['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'][d.getDay()]}</small></div>`;
    }).join('');
    const nextChest = DATA.streakChests.find((c) => G.chestState(c.d) !== 'claimed') || DATA.streakChests[2];
    body.innerHTML = `
      <div class="streak-card ${st.frozen ? 'frozen' : ''}">
        <div class="sk-left">
          <div class="sk-fire" style="--fs:${flameSize}">${ART.icon(st.frozen ? 'ice' : 'flame')}</div>
        </div>
        <div class="sk-right">
          <div class="sk-n ot">${st.frozen ? 'SERİ BUZLANDI' : `${st.count} GÜNLÜK SERİ`}</div>
          <div class="sk-sub">${st.frozen ? 'Bugün 1 bölüm bitir, ateşi yeniden yak!' : st.today ? 'Bugünün ateşi yandı! Yarın da gel.' : 'Bugün 1 bölüm bitir, seri devam etsin!'}</div>
          <div class="sk-dots">${dots}</div>
        </div>
      </div>
      <div class="chest-track panel">
        <div class="ct-bar"><div class="bar gold"><i style="width:${Math.min(100, (G.statVal('streakBest') / 30) * 100)}%"></i></div></div>
        ${DATA.streakChests.map((c) => {
          const state = G.chestState(c.d);
          return `<div class="ct-chest ${state} tap" data-act="chest" data-d="${c.d}" style="left:calc(${c.d / 30} * (100% - 64px) + 32px)">
            ${ART.chest(c.color, state === 'claimed')}<b class="ot">${c.d}. Gün</b>${state === 'ready' ? '<i class="dot on">!</i>' : ''}
          </div>`;
        }).join('')}
      </div>
      <div class="forest-head">
        <button class="iconbtn dark sm" data-act="wk" data-d="1" aria-label="Önceki hafta">${ART.icon('back')}</button>
        <div class="fh-t"><div class="ot h3">Haftalık Akademik Orman</div><small>${prm.wk === 0 ? 'Bu hafta' : prm.wk === 1 ? 'Geçen hafta' : prm.wk + ' hafta önce'} · ${UI.fmtMin(weekMin)}</small></div>
        <button class="iconbtn dark sm ${prm.wk === 0 ? 'off' : ''}" data-act="wk" data-d="-1" aria-label="Sonraki hafta" style="transform:scaleX(-1)">${ART.icon('back')}</button>
      </div>
      <div class="forest">
        <div class="forest-sky"></div>
        <div class="forest-hill"></div>
        ${days.map((d, i) => `<div class="tree-col ${d.key === todayKey ? 'today' : ''} tap" data-act="tree" data-i="${i}" style="--i:${i}">
          <div class="tree-min ot">${d.min ? UI.fmtMin(d.min).replace(' sa ', ' sa<br>') : ''}</div>
          <div class="tree-w st${stage(d.min)}">${ART.tree(stage(d.min))}</div>
          <div class="tree-lbl ot">${d.lbl}</div>
        </div>`).join('')}
      </div>
      <div class="scrolls">
        <div class="parch sc"><span class="ic">${ART.icon('clock')}</span><small>Bugün odaklanılan</small><b class="ot">${UI.fmtMin(t.today)}</b></div>
        <div class="parch sc"><span class="ic">${ART.icon('scroll')}</span><small>Günlük ortalama</small><b class="ot">${UI.fmtMin(avg)}</b></div>
        <div class="parch sc"><span class="ic">${ART.egg(2, { noShadow: true })}</span><small>Toplam kazanılan yumurta</small><b class="ot">${s.stats.eggsEarned}</b></div>
        <div class="parch sc"><span class="ic">${ART.icon('shield')}</span><small>Engellenen dikkat dağıtıcı</small><b class="ot">${s.stats.blocked}</b></div>
      </div>
      <div class="sec-title ot">Çalışma Dağılımı</div>
      <div class="subj-bar">${DATA.subjects.filter((x) => subj[x.id]).map((x) => `<i style="flex:${subj[x.id]};background:${x.color}"></i>`).join('') || '<i style="flex:1;background:#5a5f9a"></i>'}</div>
      <div class="subj-legend">${DATA.subjects.filter((x) => subj[x.id]).map((x) => `<span><i style="background:${x.color}"></i>${x.name} %${Math.round((subj[x.id] / subjTotal) * 100)}</span>`).join('') || '<span class="muted">Bu hafta veri yok</span>'}</div>
      <div class="st-summary panel">
        <div><b class="ot">${days.reduce((a, d) => a + d.n, 0)}</b><small>Başarılı seans</small></div>
        <div><b class="ot">${days.reduce((a, d) => a + d.fail, 0)}</b><small>Yarım kalan</small></div>
        <div><b class="ot">${activeDays}</b><small>Aktif gün</small></div>
      </div>
      ${!DEMO ? '' : `<button class="btn btn-blue btn-wide parent-btn" data-act="parent"><span class="row"><span class="ic">${ART.icon('parent')}</span>VELİ RAPORU</span></button>`}`;

    // ağaçlar sırayla büyür
    UI.$$('.tree-w', body).forEach((w, i) => {
      w.style.animationDelay = 0.15 + i * 0.09 + 's';
      UI.later(el, 150 + i * 90, () => { if (!w.classList.contains('st0')) SFX.play('grow'); });
    });
    UI.acts(el, {
      wk: (t) => { const n = Math.max(0, prm.wk + +t.dataset.d); if (n !== prm.wk) UI.rerender({ wk: n }); },
      tree: (t) => {
        const d = days[+t.dataset.i];
        FX.wobble(t.querySelector('.tree-w'));
        FX.burst(t.querySelector('.tree-w'), { count: 10, speed: 4, colors: ['#9cf06a', '#4cc137', '#fff'] });
        UI.toast(`${d.date.toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'short' })}: ${d.min ? UI.fmtMin(d.min) + ' · ' + d.n + ' seans' : 'Çalışma yok'}`, '', ART.icon('clock'));
      },
      chest: async (t) => {
        const d = +t.dataset.d, state = G.chestState(d);
        if (state === 'locked') { FX.shake(t, 5); SFX.play('error'); return UI.toast(`${d} günlük seriye ulaş!`, 'warn', ART.icon('flame')); }
        if (state === 'claimed') return UI.toast('Bu sandığı zaten açtın', '', ART.icon('check'));
        const c = DATA.streakChests.find((x) => x.d === d);
        await UI.openChest(c.color);
        UI.hold = true;
        G.claimChest(d);
        const items = [{ kind: 'gold', n: c.gold }, { kind: 'gems', n: c.gems }];
        if (c.egg) items.push({ kind: 'egg', r: c.egg, label: DATA.rarities[c.egg].color + ' Yumurta' });
        await UI.reward({ title: `${d} GÜNLÜK SERİ SANDIĞI!`, items });
        UI.rerender();
      },
      parent: async () => {
        if (!(await UI.parentGate('Veli raporunu görmek için soruyu yanıtla.'))) return;
        const weeks = [0, 1, 2, 3].map((w) => G.week(w).reduce((a, d) => a + d.min, 0));
        UI.popup({ title: 'VELİ RAPORU', color: 'green', popCls: 'parent-pop', body: `
          <div class="pr-row"><span>Bu hafta toplam</span><b>${UI.fmtMin(weekMin)}</b></div>
          <div class="pr-row"><span>Günlük ortalama</span><b>${UI.fmtMin(avg)}</b></div>
          <div class="pr-row"><span>Mevcut seri / en iyi</span><b>${st.count} / ${st.best} gün</b></div>
          <div class="pr-row"><span>Tamamlanan / yarım kalan seans</span><b>${t.sessions} / ${s.stats.fails}</b></div>
          <div class="pr-row"><span>Engellenen dikkat dağıtıcı</span><b>${s.stats.blocked}</b></div>
          <div class="pr-h">Son 4 hafta (dakika)</div>
          <div class="pr-weeks">${weeks.slice().reverse().map((m, i) => `<div><i style="height:${Math.max(4, (m / Math.max(...weeks, 1)) * 70)}px"></i><small>${i === 3 ? 'Bu hafta' : 3 - i + ' hf önce'}</small><b>${m}</b></div>`).join('')}</div>
          <p class="pr-note">Uygulama içi satın alımlar ebeveyn onayı gerektirir. Premium yumurtalarda haftalık 3 adet limit uygulanır.</p>` });
      },
    });
  },

  /* ------------------------------ ROZETLER / KARİYER ------------------------------ */
  badges(el, body) {
    const s = G.s, t = G.totals();
    const earned = DATA.badges.filter((b) => s.badges[b.id]).length;
    const milestones = [10, 25, 50, 100, 150, 250];
    const hrs = t.minutes / 60, next = milestones.find((m) => m > hrs) || 500, prev = milestones.filter((m) => m <= hrs).pop() || 0;
    body.innerHTML = `
      <div class="vault">
        ${FX.rays('#ffd24a')}
        <div class="vault-chest">${ART.chest('#9d5cf5', true)}</div>
        <div class="vault-coins">${[0, 1, 2, 3, 4].map((i) => `<i style="--i:${i}">${ART.icon('coin')}</i>`).join('')}</div>
        <div class="vault-title ot">Kariyer Hazinesi</div>
      </div>
      <div class="life-stats">
        <div class="ls"><span class="ic">${ART.egg(3, { noShadow: true })}</span><b class="ot">${s.stats.hatched}</b><small>Toplam Çatlayan Yumurta</small></div>
        <div class="ls"><span class="ic">${ART.icon('clock')}</span><b class="ot">${Math.floor(hrs)} Saat</b><small>Toplam Odaklanma</small></div>
        <div class="ls"><span class="ic">${ART.icon('trophy')}</span><b class="ot">${earned}/${DATA.badges.length}</b><small>Rozet</small></div>
        <div class="ls"><span class="ic">${ART.icon('star')}</span><b class="ot">${Object.values(s.cleared).reduce((a, b) => a + b, 0)}</b><small>Kule Yıldızı</small></div>
      </div>
      <div class="sec-title ot">Rozet Sergisi</div>
      <div class="badge-grid">${DATA.badges.map((b, i) => {
        const p = G.badgeProgress(b), isNew = p.done && !s.badgesSeen[b.id];
        return `<div class="bdg ${p.done ? 'done' : 'locked'} tap" data-act="badge" data-id="${b.id}" style="animation-delay:${i * 0.04}s">
          <div class="bdg-art">${ART.medal(b.color, b.sym, { locked: !p.done })}</div>
          <div class="bdg-ped"></div>
          <div class="bdg-name ot">${b.name}</div>
          ${p.done ? '' : `<div class="bar blue bdg-bar"><i style="width:${(p.v / p.target) * 100}%"></i><span class="lbl ot">${p.v}/${p.target}</span></div>`}
          ${isNew ? '<div class="dc-new ot">YENİ</div>' : ''}
        </div>`;
      }).join('')}</div>
      <div class="milestone panel">
        <div class="ms-top"><span class="ot">Sonraki Büyük Hedef</span><b class="ot">${next} Saat</b></div>
        <div class="bar gold stripes"><i style="width:${((hrs - prev) / (next - prev)) * 100}%"></i><span class="lbl ot">${hrs.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} / ${next} sa</span></div>
        <div class="ms-reward">Ödül: <span class="ic">${ART.icon('gem')}</span> ${next} Elmas + Özel Çerçeve</div>
      </div>`;
    UI.acts(el, {
      badge: (t) => {
        const b = DATA.badges.find((x) => x.id === t.dataset.id), p = G.badgeProgress(b);
        UI.popup({ title: b.name, color: p.done ? 'yellow' : 'blue', body: `
          <div class="bp-art ${p.done ? '' : 'locked'}">${p.done ? FX.rays('#ffd24a') : ''}${ART.medal(b.color, b.sym, { locked: !p.done })}</div>
          <p class="bp-desc">${b.desc}</p>
          ${p.done ? `<div class="bp-date">${new Date(s.badges[b.id]).toLocaleDateString('tr-TR')} tarihinde kazanıldı</div>` : `<div class="bar blue"><i style="width:${(p.v / p.target) * 100}%"></i><span class="lbl ot">${p.v}/${p.target}</span></div>`}` });
      },
    });
    UI.later(el, 1500, () => { G.markBadgesSeen(); });
  },
};
