/* Ekran 1: Splash · Ekran 2: Taraf Seçimi */
SCREENS.splash = {
  chrome: 'none', music: null,
  render(el) {
    el.classList.add('splash');
    el.innerHTML = `
      <div class="sp-sky"></div>
      <div class="sp-beams"><i></i><i></i><i></i></div>
      <div class="sp-hills"><div class="h1b"></div><div class="h2b"></div></div>
      <div class="sp-motes">${'<i></i>'.repeat(18)}</div>
      <div class="sp-center">
        <div class="sp-logo">${ART.logo()}</div>
        <div class="sp-title ot">Focusero</div>
        <div class="ribbon sp-rib"><span class="ot">Sihirli Doğa Akademisi</span></div>
      </div>
      <div class="sp-bottom">
        <div class="sp-load">
          <div class="vine"><i></i><b class="leaf"></b></div>
          <div class="sp-pct ot">Yükleniyor... 0%</div>
        </div>
        <div class="sp-tap ot" data-act="go">DOKUN VE BAŞLA</div>
        <div class="sp-tip"><b>İpucu:</b> ${G.rnd(DATA.tips)}</div>
      </div>
      <div class="sp-ver">v${VERSION.split('-')[0]}${DEMO ? ' · demo' : ''} · Play and Study</div>`;
    let p = 0;
    const fill = UI.$('.vine i', el), pct = UI.$('.sp-pct', el), leaf = UI.$('.vine .leaf', el);
    const t = setInterval(() => {
      p = Math.min(100, p + 2 + Math.random() * 6);
      fill.style.width = p + '%'; leaf.style.left = p + '%';
      pct.textContent = `Yükleniyor... ${Math.floor(p)}%`;
      if (p >= 100) { clearInterval(t); el.classList.add('loaded'); }
    }, 70);
    el._timers.push(t);
    let started = false;
    el.addEventListener('pointerdown', () => {
      if (!el.classList.contains('loaded') || started) return;
      started = true;
      SFX.init(); SFX.play('start');
      FX.burst(UI.$('.sp-logo', el), { count: 36, speed: 9 });
      setTimeout(() => UI.go(G.s.faction ? 'hub' : 'faction', {}, { trans: 'cloud' }), 300);
    });
  },
};

SCREENS.faction = {
  chrome: 'none',
  render(el) {
    el.classList.add('faction');
    const card = (k) => {
      const F = DATA.factions[k];
      return `<div class="fc-card fc-${k} tap" data-act="pick" data-k="${k}" data-sfx="pop" style="--c1:${F.c1};--c2:${F.c2};--c3:${F.c3}">
        <div class="fc-bg">${FX.rays('#ffffff')}</div>
        <div class="fc-emb">${ART.shield(F.c2, F.emblem)}</div>
        <div class="fc-kid">${ART.kid(k)}</div>
        <div class="fc-name ot">${F.name}</div>
        <div class="fc-perk"><span class="ic">${ART.icon(k === 'wind' ? 'clock' : 'coin')}</span>${F.perk}</div>
        <div class="fc-check">${ART.icon('check')}</div>
      </div>`;
    };
    el.innerHTML = `
      <div class="fc-head"><div class="h1 ot">YURDUNU SEÇ</div><div class="fc-sub">Akademide hangi takımda olacaksın?</div></div>
      <div class="fc-cards">${card('wind')}<div class="fc-vs ot">VS</div>${card('earth')}</div>
      <div class="fc-name-row">
        <div class="fc-namebox"><span class="lbl">Kahraman Adın</span><b class="ot" id="fc-nm">${G.s.name}</b></div>
        <button class="iconbtn blue" data-act="dice" aria-label="Rastgele isim">${ART.icon('dice')}</button>
      </div>
      ${DEMO ? '' : `<div class="fc-name-row"><label class="fc-namebox"><span class="lbl">Katılımcı Kodun</span><input class="ot fc-code" id="fc-code" placeholder="FOC001" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false"></label></div>`}
      <div class="fc-foot"><button class="btn btn-xl btn-grey off" data-act="join" data-why="Önce bir yurt seç!">KATIL</button></div>`;
    let pick = null;
    UI.acts(el, {
      pick: (t) => {
        pick = t.dataset.k;
        UI.$$('.fc-card', el).forEach((c) => c.classList.toggle('on', c === t));
        UI.$$('.fc-card', el).forEach((c) => c.classList.toggle('dim', c !== t));
        FX.burst(UI.$('.fc-kid', t), { count: 18, speed: 6, colors: [DATA.factions[pick].c1, '#fff', '#ffd24a'] });
        const b = UI.$('[data-act="join"]', el);
        b.classList.remove('off', 'btn-grey');
        b.classList.add(pick === 'wind' ? 'btn-blue' : 'btn-green', 'shine', 'pulse');
      },
      dice: () => {
        G.s.name = G.randomName();
        const n = UI.$('#fc-nm', el); n.textContent = G.s.name; FX.punch(n, 1.2); G.save();
      },
      join: () => {
        if (!DEMO) {
          const code = UI.$('#fc-code', el).value.trim().toUpperCase();
          if (!/^FOC\d{3}$/.test(code)) return UI.toast('Araştırmacının verdiği kodu yaz (örnek: FOC001)', 'warn');
          G.s.code = code;
        }
        G.s.faction = pick; G.changed('faction');
        UI.applyFaction(); UI.renderTopbar();
        const stamp = UI.html(`<div class="fc-stamp ot">HOŞ GELDİN!</div>`);
        el.appendChild(stamp);
        SFX.play('stamp'); FX.screenShake(12); FX.confetti();
        setTimeout(() => UI.go('hub', {}, { trans: 'cloud' }), 1100);
      },
    });
  },
};
