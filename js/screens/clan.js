/* Ekran 13: Klan Merkezi · Ekran 14: Ortak Çalışma Event Odası · Ekran 15: Liderlik Tablosu */
SCREENS.clan = {
  chrome: 'tab', tab: 'clan',
  render(el, prm) {
    prm.sub = prm.sub || 'hall';
    const h = G.happyInfo();
    el.classList.add('bg-std', 'clan');
    el.innerHTML = `
      <div class="seg">
        <button class="seg-b ${prm.sub === 'hall' ? 'on' : ''}" data-act="sub" data-s="hall" data-sfx="tab">Klan</button>
        <button class="seg-b ${prm.sub === 'event' ? 'on' : ''}" data-act="sub" data-s="event" data-sfx="tab">Etkinlik<i class="dot ${h.active ? 'on' : ''}">!</i></button>
        <button class="seg-b ${prm.sub === 'rank' ? 'on' : ''}" data-act="sub" data-s="rank" data-sfx="tab">Sıralama</button>
      </div>
      <div class="cl-body"></div>`;
    UI.acts(el, { sub: (t) => { if (prm.sub !== t.dataset.s) UI.rerender({ sub: t.dataset.s }); } });
    const body = UI.$('.cl-body', el);
    body.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'ease-out' });
    this[prm.sub](el, body, prm);
  },

  /* ------------------------------ KLAN MERKEZİ ------------------------------ */
  hall(el, body) {
    const C = DATA.clan, mem = G.clanMembers(), total = G.clanTotal();
    const online = mem.filter((m) => m.on).length;
    const goalK = Math.min(1, total / C.goal);
    body.innerHTML = `
      <div class="cl-hall">
        <div class="cl-fire"><div class="fire-glow"></div><div class="fire-f">${ART.icon('flame')}</div></div>
        <div class="cl-banner">
          <div class="cl-shield">${ART.shield(C.color, C.emblem)}</div>
          <div class="cl-info">
            <div class="h2 ot">${C.name}</div>
            <div class="cl-meta"><span class="on-dot"></span>${online} çevrimiçi · ${mem.length}/30 üye</div>
          </div>
        </div>
        <div class="cl-goal panel">
          <div class="cg-top"><span class="ot">Haftalık Klan Hedefi</span><b class="ot">${UI.fmt(total)} / ${UI.fmt(C.goal)} dk</b></div>
          <div class="bar gold stripes"><i style="width:${goalK * 100}%"></i></div>
          <div class="cg-chests">${[0.33, 0.66, 1].map((k, i) => `<div class="cg-chest ${goalK >= k ? 'ok' : ''}" style="left:${k * 100}%">${ART.chest(['#3a9df5', '#9d5cf5', '#ffbb1f'][i], goalK >= k)}</div>`).join('')}</div>
        </div>
      </div>
      <div class="cl-cols">
        <div class="cl-members scroll">
          ${mem.map((m, i) => `<div class="mem ${m.me ? 'me' : ''}">
            <div class="mem-av" style="--f:${DATA.factions[m.f].c2}">${ART.kidHead(m.f)}${m.on ? '<i class="on-dot"></i>' : ''}</div>
            <div class="mem-n"><b>${m.n}${m.me ? ' (Sen)' : ''}</b><small>Sv ${m.lvl} · ${m.min} dk</small></div>
            <div class="mem-r ot">${i + 1}</div>
          </div>`).join('')}
        </div>
      </div>
      <div class="chat panel">
        <div class="chat-log scroll" id="chat-log">${G.s.clanChat.slice(-20).map(this.msg).join('')}</div>
        <div class="chat-quick">${DATA.quickChat.map((q, i) => `<button class="qc tap" data-act="say" data-i="${i}">${q}</button>`).join('')}</div>
        <div class="chat-safe">${ART.icon('parent')}<span>Güvenli sohbet: yalnızca hazır mesajlar</span></div>
      </div>`;
    const log = UI.$('#chat-log', body);
    log.scrollTop = log.scrollHeight;
    const push = (m) => {
      G.s.clanChat.push(m); G.s.clanChat = G.s.clanChat.slice(-30); G.save();
      log.insertAdjacentHTML('beforeend', this.msg(m));
      log.scrollTo({ top: log.scrollHeight, behavior: 'smooth' });
    };
    UI.acts(el, {
      say: (t) => {
        push({ who: G.s.name, t: DATA.quickChat[+t.dataset.i], me: true });
        SFX.play('pop');
        UI.later(el, 1200 + Math.random() * 1600, () => { push({ who: G.rnd(DATA.clan.members.filter((m) => m.on)).n, t: G.rnd(DATA.botReplies) }); SFX.play('soft'); });
      },
    });
    UI.every(el, 14000, () => { if (Math.random() < 0.6) { push({ who: G.rnd(DATA.clan.members.filter((m) => m.on)).n, t: G.rnd(DATA.botReplies.concat(DATA.quickChat)) }); SFX.play('soft'); } });
  },
  msg(m) {
    return `<div class="msg ${m.me ? 'me' : ''}"><b>${m.who}</b><span>${m.t}</span></div>`;
  },

  /* ------------------------------ AKŞAM ETKİNLİĞİ ------------------------------ */
  event(el, body) {
    const now = new Date(), h = G.happyInfo();
    const studying = DATA.clan.members.filter((m) => m.on);
    body.innerHTML = `
      <div class="ev ${h.active ? 'active' : ''}">
        <div class="ev-sky">${'<i></i>'.repeat(20)}</div>
        <div class="ev-banner"><div class="ev-neon ot">AKŞAM ETKİNLİĞİ</div><div class="ev-x2 ot">2X ÖDÜL</div></div>
        <div class="ev-clock" id="ev-clock">${ART.clockFace(now.getHours(), now.getMinutes())}</div>
        <div class="ev-count panel">
          <span class="ot" id="ev-lbl">${h.active ? 'Bitmesine' : 'Başlamasına'}</span>
          <b class="ot" id="ev-t">${UI.fmtTime(h.ms)}</b>
        </div>
        <div class="ev-perks">
          <div class="evp"><span class="ic">${ART.icon('coin')}</span>x2 Altın</div>
          <div class="evp"><span class="ic">${ART.icon('xp')}</span>x2 XP</div>
          <div class="evp"><span class="ic">${ART.egg(0, { moon: true, noShadow: true })}</span>Aytaşı Yumurtası</div>
        </div>
        <div class="ev-list panel">
          <div class="evl-h ot">${h.active ? 'Şu an çalışanlar' : 'Etkinliğe hazır üyeler'} (${studying.length})</div>
          ${studying.map((m, i) => `<div class="evl-row">
            <div class="mem-av sm" style="--f:${DATA.factions[m.f].c2}">${ART.kidHead(m.f)}</div>
            <span class="evl-n">${m.n}</span>
            ${h.active ? `<span class="evl-st"><i class="dots"><b></b><b></b><b></b></i>Çalışıyor</span><svg class="evl-ring" viewBox="0 0 36 36"><circle cx="18" cy="18" r="14"/><circle cx="18" cy="18" r="14" class="p" style="stroke-dashoffset:${88 - 88 * ((i * 0.23 + 0.2) % 1)}"/></svg>` : `<span class="evl-st off">Hazır</span>`}
          </div>`).join('')}
        </div>
        <div class="ev-acts">
          ${h.active ? `<button class="btn btn-xl btn-pink shine pulse" data-act="join">ETKİNLİĞE KATIL</button>`
            : `<button class="btn btn-lg ${G.s.remind ? 'btn-green' : 'btn-blue'}" data-act="remind"><span class="row"><span class="ic">${ART.icon('bell')}</span>${G.s.remind ? 'HATIRLATILACAK' : 'HATIRLAT'}</span></button>`}
        </div>
      </div>`;
    const tick = () => {
      const x = G.happyInfo(), d = new Date();
      const t = UI.$('#ev-t', body); if (t) t.textContent = UI.fmtTime(x.ms);
      const hh = UI.$('.hand-h', body), mm = UI.$('.hand-m', body);
      if (hh) hh.setAttribute('transform', `rotate(${((d.getHours() % 12) + d.getMinutes() / 60) * 30} 100 100)`);
      if (mm) mm.setAttribute('transform', `rotate(${d.getMinutes() * 6 + d.getSeconds() * 0.1} 100 100)`);
      if (x.active !== h.active) UI.rerender();
    };
    UI.every(el, 1000, tick);
    UI.acts(el, {
      join: () => { const p = G.s.progress; SCREENS.map.loadout(p.floor, p.chapter); },
      remind: (t) => {
        G.s.remind = !G.s.remind; G.save();
        SFX.play(G.s.remind ? 'bell' : 'soft');
        UI.toast(G.s.remind ? 'Etkinlik başlayınca haber vereceğiz!' : 'Hatırlatıcı kapatıldı', G.s.remind ? 'good' : '', ART.icon('bell'));
        if (G.s.remind && 'Notification' in window && Notification.permission === 'default') Notification.requestPermission().catch(() => {});
        UI.rerender();
      },
    });
  },

  /* ------------------------------ LİDERLİK TABLOSU ------------------------------ */
  rank(el, body, prm) {
    prm.board = prm.board || 'clans';
    const clans = DATA.clans.map((c) => (c.me ? { ...c, min: G.clanTotal() } : c)).sort((a, b) => b.min - a.min);
    const players = G.clanMembers().map((m) => ({ name: m.n, min: m.min, me: m.me, f: m.f, lvl: m.lvl }));
    const list = prm.board === 'clans' ? clans.map((c) => ({ name: c.name, min: c.min, me: c.me, emblem: c.emblem, color: c.color })) : players;
    const top = list.slice(0, 3), rest = list.slice(3);
    const meIdx = list.findIndex((x) => x.me);
    const face = (x, big) => prm.board === 'clans' ? ART.shield(x.color, x.emblem) : `<div class="mem-av ${big ? 'lg' : ''}" style="--f:${DATA.factions[x.f].c2}">${ART.kidHead(x.f)}</div>`;
    const ped = (x, rank) => x ? `<div class="ped p${rank} ${x.me ? 'me' : ''}">
        ${rank === 1 ? `<div class="ped-crown">${ART.sym('crown')}</div>` : ''}
        <div class="ped-face">${face(x, true)}</div>
        <div class="ped-name ot">${x.name}</div>
        <div class="ped-min">${UI.fmt(x.min)} dk</div>
        <div class="ped-block"><span class="ot">${rank}</span></div>
      </div>` : '<div class="ped"></div>';
    body.innerHTML = `
      <div class="rk-head ot">Haftalık En Çok Odaklananlar</div>
      <div class="rk-tabs"><button class="chip tap ${prm.board === 'clans' ? 'gold' : ''}" data-act="board" data-b="clans">Klanlar</button><button class="chip tap ${prm.board === 'players' ? 'gold' : ''}" data-act="board" data-b="players">Klanım</button></div>
      <div class="podium">${ped(top[1], 2)}${ped(top[0], 1)}${ped(top[2], 3)}</div>
      <div class="rk-list scroll">
        ${rest.map((x, i) => `<div class="rk-row ${x.me ? 'me' : ''}" style="animation-delay:${i * 0.05}s">
          <div class="rk-n ot">${i + 4}</div><div class="rk-face">${face(x)}</div>
          <div class="rk-name">${x.name}${x.me ? ' <small>(Sen)</small>' : ''}</div><div class="rk-min ot">${UI.fmt(x.min)}<small> dk</small></div>
        </div>`).join('')}
      </div>
      ${meIdx >= 0 ? `<div class="rk-me"><div class="rk-row me"><div class="rk-n ot">${meIdx + 1}</div><div class="rk-face">${face(list[meIdx])}</div><div class="rk-name">${list[meIdx].name}</div><div class="rk-min ot">${UI.fmt(list[meIdx].min)}<small> dk</small></div></div></div>` : ''}
      <div class="rk-reset">Sıralama her Pazartesi sıfırlanır</div>`;
    UI.acts(el, { board: (t) => UI.rerender({ board: t.dataset.b }) });
    UI.$$('.ped', body).forEach((p, i) => { p.style.animationDelay = [0.15, 0, 0.3][i] + 's'; });
    setTimeout(() => SFX.play('star'), 250);
  },
};
