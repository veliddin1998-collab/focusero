/* Focusero — vektörel oyun sanatı. Tüm görseller kalın dış hatlı, parlak, "chibi" stilde SVG. */
const ART = (() => {
  const O = '#1b1236';
  const S = (w = 3) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const R = (t) => DATA.rarities[t];

  function defs() {
    let s = '';
    DATA.rarities.forEach((r, i) => {
      s += `<radialGradient id="db${i}" cx="35%" cy="28%" r="80%"><stop offset="0" stop-color="${r.c1}"/><stop offset=".55" stop-color="${r.c2}"/><stop offset="1" stop-color="${r.c3}"/></radialGradient>`;
      s += `<linearGradient id="dw${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${r.c2}"/><stop offset="1" stop-color="${r.c3}"/></linearGradient>`;
      s += `<radialGradient id="eg${i}" cx="36%" cy="26%" r="85%"><stop offset="0" stop-color="#ffffff"/><stop offset=".17" stop-color="${r.c1}"/><stop offset=".66" stop-color="${r.c2}"/><stop offset="1" stop-color="${r.c3}"/></radialGradient>`;
    });
    s += `<radialGradient id="egm" cx="36%" cy="26%" r="85%"><stop offset="0" stop-color="#fff"/><stop offset=".2" stop-color="#e6e2ff"/><stop offset=".65" stop-color="#9d8cf0"/><stop offset="1" stop-color="#4a3aa8"/></radialGradient>`;
    s += `<radialGradient id="gcoin" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff6b0"/><stop offset=".45" stop-color="#ffd43b"/><stop offset="1" stop-color="#f09a00"/></radialGradient>`;
    s += `<linearGradient id="gcoin2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0a000"/><stop offset="1" stop-color="#ffd84a"/></linearGradient>`;
    s += `<linearGradient id="ggem" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c8fdff"/><stop offset=".45" stop-color="#3fd6ff"/><stop offset="1" stop-color="#1a6fe0"/></linearGradient>`;
    s += `<linearGradient id="gwood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d08c4e"/><stop offset="1" stop-color="#8a4f25"/></linearGradient>`;
    s += `<linearGradient id="gwood2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a8622f"/><stop offset="1" stop-color="#6a3a1a"/></linearGradient>`;
    s += `<radialGradient id="gglow"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".4" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>`;
    s += `<radialGradient id="gwarm"><stop offset="0" stop-color="#ffe98a" stop-opacity=".9"/><stop offset=".5" stop-color="#ffc94a" stop-opacity=".3"/><stop offset="1" stop-color="#ffb000" stop-opacity="0"/></radialGradient>`;
    s += `<linearGradient id="gleaf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9ff06a"/><stop offset="1" stop-color="#2f9a3a"/></linearGradient>`;
    s += `<radialGradient id="gcanopy" cx="40%" cy="30%" r="75%"><stop offset="0" stop-color="#b6f77a"/><stop offset=".6" stop-color="#4cc137"/><stop offset="1" stop-color="#23803a"/></radialGradient>`;
    s += `<linearGradient id="gflame" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff3d2e"/><stop offset=".55" stop-color="#ff9a1f"/><stop offset="1" stop-color="#ffe45c"/></linearGradient>`;
    s += `<linearGradient id="gice" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#3a8ff0"/><stop offset="1" stop-color="#c8f4ff"/></linearGradient>`;
    s += `<linearGradient id="gwall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a3fb4"/><stop offset="1" stop-color="#8a5fd0"/></linearGradient>`;
    s += `<linearGradient id="gnight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#15124a"/><stop offset="1" stop-color="#5a4bc4"/></linearGradient>`;
    s += `<linearGradient id="gfloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b8703a"/><stop offset="1" stop-color="#7a4220"/></linearGradient>`;
    s += `<linearGradient id="gsilver" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f7ff"/><stop offset="1" stop-color="#9aa6c8"/></linearGradient>`;
    s += `<linearGradient id="ggold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff29a"/><stop offset=".5" stop-color="#ffc21f"/><stop offset="1" stop-color="#d98300"/></linearGradient>`;
    return `<svg width="0" height="0" style="position:absolute;width:0;height:0" aria-hidden="true"><defs>${s}</defs></svg>`;
  }

  /* ------------------------------ EJDERHA ------------------------------ */
  function dragon(t = 0, sp = 'kivilcim', o = {}) {
    const r = R(t);
    const vb = o.vb || '0 0 100 100';
    const attrs = o.attrs || '';
    const big = t >= 2;
    const wingP = big
      ? 'M34 60 C22 57 7 46 3 25 C11 31 17 31 21 27 C19 37 25 41 29 39 C27 47 31 51 37 52 Z'
      : 'M34 60 C25 56 14 48 12 34 C18 38 22 38 25 35 C25 44 30 48 36 50 Z';
    const wing = `<path d="${wingP}" fill="url(#dw${t})" ${S(3)}/><path d="${big ? 'M31 55 C22 50 12 40 9 30 M30 49 C24 44 20 38 20 32' : 'M31 54 C24 50 18 44 16 38'}" fill="none" stroke="${r.c1}" stroke-width="1.6" opacity=".7"/>`;
    const hornL = {
      kivilcim: `<path d="M37 21 C33 12 33 6 37 1 C39 8 42 13 46 17 Z" fill="#fff1c9" ${S(2.5)}/>`,
      damla: `<path d="M29 26 C20 22 18 13 22 8 C26 14 31 17 37 19 Z" fill="${r.c1}" ${S(2.5)}/>`,
      esinti: `<path d="M35 20 C27 12 28 4 34 1 C33 7 38 12 43 16 Z" fill="#effcff" ${S(2.5)}/><path d="M29 17 C24 14 24 9 27 7" fill="none" ${S(2)}/>`,
      tascik: `<path d="M37 19 L31 5 L45 15 Z" fill="#b3aac8" ${S(2.5)}/>`,
    }[sp] || '';
    const crest = {
      kivilcim: `<path d="M50 18 L47 10 L51 12 L50 5 L55 14 L52 13 Z" fill="#ffe45c" ${S(2)}/>`,
      damla: `<path d="M50 19 c-3.5 4.5-4.5 7-4.5 9 a4.5 4.5 0 0 0 9 0 c0-2-1-4.5-4.5-9z" fill="#c8f4ff" ${S(2)}/>`,
      esinti: `<path d="M48 17 c-6-7 2-13 8-8 c-4-1-6 3-3 5" fill="none" ${S(2.5)}/>`,
      tascik: `<ellipse cx="44" cy="23" rx="3" ry="2" fill="${r.c3}" opacity=".5"/><ellipse cx="57" cy="21" rx="2.4" ry="1.7" fill="${r.c3}" opacity=".5"/>`,
    }[sp] || '';
    const eyes = o.sleep
      ? `<path d="M33 40 Q39 45 45 40" fill="none" ${S(2.8)}/><path d="M55 40 Q61 45 67 40" fill="none" ${S(2.8)}/>`
      : `<ellipse cx="39" cy="38" rx="7.2" ry="8.6" fill="#fff" ${S(2.5)}/><ellipse cx="40" cy="39.5" rx="4.4" ry="5.6" fill="${O}"/><circle cx="41.9" cy="36.8" r="2" fill="#fff"/><circle cx="38.4" cy="42.2" r="1" fill="#fff"/>
         <ellipse cx="61" cy="38" rx="7.2" ry="8.6" fill="#fff" ${S(2.5)}/><ellipse cx="60" cy="39.5" rx="4.4" ry="5.6" fill="${O}"/><circle cx="61.9" cy="36.8" r="2" fill="#fff"/><circle cx="58.4" cy="42.2" r="1" fill="#fff"/>`;
    const mouth = o.sleep
      ? `<ellipse cx="50" cy="56" rx="2.2" ry="1.8" fill="${O}"/>`
      : `<path d="M44.5 55 Q50 60 55.5 55" fill="#ff6f8f" ${S(2.2)}/>`;
    const glasses = o.glasses
      ? `<circle cx="39" cy="38" r="10" fill="rgba(200,240,255,.18)" ${S(2.6)}/><circle cx="61" cy="38" r="10" fill="rgba(200,240,255,.18)" ${S(2.6)}/><path d="M49 37 Q50 35 51 37" fill="none" ${S(2.6)}/>`
      : '';
    const crown = t >= 3
      ? `<path d="M39 17 L40 6 L45.5 12 L50 3 L54.5 12 L60 6 L61 17 Z" fill="url(#ggold)" ${S(2.5)}/><circle cx="50" cy="12" r="2.2" fill="${t === 4 ? '#ff4a5e' : '#3fd6ff'}" ${S(1.2)}/>`
      : '';
    const aura = t >= 4
      ? `<g class="d-aura"><path d="M50 98 C18 96 10 70 20 50 C22 62 28 64 30 60 C26 44 36 30 44 26 C42 38 48 42 52 40 C52 30 62 24 70 24 C66 34 70 40 74 42 C80 36 82 30 82 26 C92 42 92 90 50 98Z" fill="${r.glow}" opacity=".35"/></g>`
      : (t >= 2 ? `<circle cx="50" cy="58" r="44" fill="url(#gglow)" opacity=".35"/>` : '');
    return `<svg viewBox="${vb}" class="dragon-svg t${t} ${o.cls || ''}" ${attrs} xmlns="http://www.w3.org/2000/svg">
      ${aura}
      <ellipse cx="50" cy="94" rx="24" ry="4.5" fill="rgba(20,10,40,.28)"/>
      <path d="M66 82 Q88 86 89 68 Q89.5 62 85 60" fill="none" stroke="${O}" stroke-width="9.5" stroke-linecap="round"/>
      <path d="M66 82 Q88 86 89 68 Q89.5 62 85 60" fill="none" stroke="${r.c2}" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M85 60 L79 52 L91 54 Z" fill="${r.c3}" ${S(2.5)}/>
      <g><g class="d-wing">${wing}</g></g>
      <g transform="translate(100 0) scale(-1 1)"><g class="d-wing">${wing}</g></g>
      <ellipse cx="50" cy="72" rx="21" ry="19" fill="url(#db${t})" ${S(3)}/>
      <ellipse cx="50" cy="75" rx="12.5" ry="12.5" fill="${r.belly}" ${S(2.2)}/>
      <path d="M41.5 71 Q50 73.5 58.5 71 M40.5 77.5 Q50 80 59.5 77.5" fill="none" stroke="${r.c2}" stroke-width="1.8" opacity=".55"/>
      <ellipse cx="39" cy="89" rx="8" ry="5.2" fill="${r.c2}" ${S(2.6)}/><ellipse cx="61" cy="89" rx="8" ry="5.2" fill="${r.c2}" ${S(2.6)}/>
      <path d="M36 91.5v-2.5M40 92v-2.5M60 92v-2.5M64 91.5v-2.5" stroke="${O}" stroke-width="1.5"/>
      <ellipse cx="32.5" cy="72" rx="5" ry="7" transform="rotate(25 32.5 72)" fill="${r.c2}" ${S(2.4)}/>
      <ellipse cx="67.5" cy="72" rx="5" ry="7" transform="rotate(-25 67.5 72)" fill="${r.c2}" ${S(2.4)}/>
      ${hornL}<g transform="translate(100 0) scale(-1 1)">${hornL}</g>
      <circle cx="50" cy="40" r="25" fill="url(#db${t})" ${S(3)}/>
      ${crest}
      <ellipse cx="50" cy="52.5" rx="13.5" ry="8.8" fill="${r.belly}" ${S(2.4)}/>
      <ellipse cx="45.5" cy="50" rx="1.7" ry="1.2" fill="${O}"/><ellipse cx="54.5" cy="50" rx="1.7" ry="1.2" fill="${O}"/>
      ${mouth}
      ${eyes}
      <ellipse cx="30" cy="48" rx="4.2" ry="2.6" fill="#ff7aa8" opacity=".6"/><ellipse cx="70" cy="48" rx="4.2" ry="2.6" fill="#ff7aa8" opacity=".6"/>
      <ellipse cx="37" cy="24" rx="8" ry="4" fill="#fff" opacity=".45" transform="rotate(-22 37 24)"/>
      ${glasses}${crown}
    </svg>`;
  }

  /* ------------------------------ YUMURTA ------------------------------ */
  function egg(t = 0, o = {}) {
    const moon = o.moon;
    const r = moon ? { c1: '#e6e2ff', c2: '#9d8cf0', c3: '#4a3aa8' } : R(t);
    const fill = moon ? 'url(#egm)' : `url(#eg${t})`;
    const crack = o.crack || 0;
    const cracks = [
      '',
      `<path d="M28 44 l7 5 l-4 6 l8 4" fill="none" ${S(2.4)}/>`,
      `<path d="M28 44 l7 5 l-4 6 l8 4" fill="none" ${S(2.4)}/><path d="M72 52 l-8 3 l3 7 l-7 3 l2 6" fill="none" ${S(2.4)}/>`,
      `<path d="M16 58 l10 -3 l4 7 l8 -5 l6 6 l7 -6 l6 5 l8 -6 l6 4 l12 -2" fill="none" stroke="#fff6b0" stroke-width="6" opacity=".9"/><path d="M16 58 l10 -3 l4 7 l8 -5 l6 6 l7 -6 l6 5 l8 -6 l6 4 l12 -2" fill="none" ${S(2.6)}/>`,
    ][Math.min(3, crack)];
    const spots = moon
      ? `<path d="M58 38 a12 12 0 1 1 -8 20 a9 9 0 1 0 8 -20z" fill="#fff" opacity=".85" ${S(1.5)}/><circle cx="34" cy="70" r="2" fill="#fff"/><circle cx="68" cy="76" r="1.6" fill="#fff"/><circle cx="40" cy="30" r="1.4" fill="#fff"/>`
      : `<ellipse cx="62" cy="36" rx="6" ry="4.5" fill="${r.c1}" opacity=".85"/><ellipse cx="36" cy="66" rx="8" ry="6" fill="${r.c1}" opacity=".7"/><ellipse cx="64" cy="74" rx="5" ry="4" fill="${r.c3}" opacity=".35"/><ellipse cx="44" cy="84" rx="4" ry="3" fill="${r.c3}" opacity=".3"/>`;
    return `<svg viewBox="0 0 100 100" class="egg-svg" ${o.attrs || ''} xmlns="http://www.w3.org/2000/svg">
      ${o.noShadow ? '' : '<ellipse cx="50" cy="95" rx="27" ry="4.5" fill="rgba(20,10,40,.28)"/>'}
      <path d="M50 5 C73 5 86 40 86 60 C86 82 70 96 50 96 C30 96 14 82 14 60 C14 40 27 5 50 5 Z" fill="${fill}" ${S(3.5)}/>
      ${spots}
      ${cracks}
      <ellipse cx="35" cy="26" rx="7" ry="12" fill="#fff" opacity=".6" transform="rotate(28 35 26)"/>
      <ellipse cx="30" cy="42" rx="2.5" ry="4" fill="#fff" opacity=".5" transform="rotate(20 30 42)"/>
    </svg>`;
  }

  /* ------------------------------ İKONLAR ------------------------------ */
  const star5 = (cx, cy, R1, r1) => {
    let p = '';
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r1 : R1;
      p += (i ? 'L' : 'M') + (cx + Math.cos(a) * rr).toFixed(1) + ' ' + (cy + Math.sin(a) * rr).toFixed(1);
    }
    return p + 'Z';
  };
  const icons = {
    coin: () => `<svg viewBox="0 0 40 40"><circle cx="20" cy="22" r="16.5" fill="#b86a00" ${S(2.5)}/><circle cx="20" cy="19.5" r="16" fill="url(#gcoin)" ${S(2.5)}/><circle cx="20" cy="19.5" r="10.5" fill="url(#gcoin2)" stroke="#c97a00" stroke-width="1.5"/><path d="${star5(20, 20, 7, 3.2)}" fill="#fff3a0" stroke="#c97a00" stroke-width="1"/><ellipse cx="12.5" cy="11" rx="4.2" ry="2.2" fill="#fff" opacity=".85" transform="rotate(-38 12.5 11)"/></svg>`,
    gem: () => `<svg viewBox="0 0 40 40"><path d="M11 6h18l8.5 11L20 37 2.5 17z" fill="url(#ggem)" ${S(2.5)}/><path d="M11 6l-8.5 11h35L29 6M15 17l5-11 5 11M15 17l5 20 5-20" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="1.3"/><path d="M11 6h18l-4 11H15z" fill="#fff" opacity=".35"/><path d="M8 13l3-4" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg>`,
    xp: () => `<svg viewBox="0 0 40 40"><path d="${star5(20, 21, 18, 8.5)}" fill="#6fe0ff" ${S(2.5)}/><path d="${star5(20, 21, 11, 5)}" fill="#c8f6ff"/><text x="20" y="25.5" text-anchor="middle" font-family="Baloo Bhai 2" font-size="10" fill="#1a52b8">XP</text></svg>`,
    power: () => `<svg viewBox="0 0 40 40"><path d="M23 2L7 22h11l-4 16 18-22H21z" fill="url(#ggold)" ${S(2.5)}/><path d="M21 7l-9 13" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/></svg>`,
    clock: () => `<svg viewBox="0 0 40 40"><circle cx="20" cy="21" r="16" fill="#3a9df5" ${S(2.5)}/><circle cx="20" cy="21" r="11.5" fill="#fff" ${S(2)}/><path d="M20 14v7l5 3" fill="none" ${S(2.6)}/><rect x="16" y="1.5" width="8" height="5" rx="2" fill="#ffbb1f" ${S(2)}/></svg>`,
    lock: () => `<svg viewBox="0 0 40 40"><path d="M12 18v-5a8 8 0 0 1 16 0v5" fill="none" stroke="${O}" stroke-width="7"/><path d="M12 18v-5a8 8 0 0 1 16 0v5" fill="none" stroke="#c8d0e8" stroke-width="3.5"/><rect x="7" y="17" width="26" height="20" rx="5" fill="url(#ggold)" ${S(2.5)}/><circle cx="20" cy="25" r="3" fill="${O}"/><path d="M20 26v5" ${S(3)}/></svg>`,
    star: () => `<svg viewBox="0 0 40 40"><path d="${star5(20, 21, 18, 8.5)}" fill="url(#ggold)" ${S(2.5)}/><path d="M14 13l3-4" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>`,
    starE: () => `<svg viewBox="0 0 40 40"><path d="${star5(20, 21, 18, 8.5)}" fill="#3a3366" ${S(2.5)}/></svg>`,
    flame: () => `<svg viewBox="0 0 40 40"><path d="M20 38c-9 0-14-6-14-13 0-7 6-10 6-17 4 3 5 7 5 9 2-4 5-9 4-15 7 5 13 13 13 22 0 8-5 14-14 14z" fill="url(#gflame)" ${S(2.5)}/><path d="M20 35c-4 0-6-3-6-6 0-4 4-5 5-9 3 3 7 6 7 10 0 3-2 5-6 5z" fill="#fff4a0"/></svg>`,
    ice: () => `<svg viewBox="0 0 40 40"><path d="M20 3l5 8 9-1-4 9 6 7-9 2-2 9-5-6-5 6-2-9-9-2 6-7-4-9 9 1z" fill="url(#gice)" ${S(2.5)}/><circle cx="20" cy="20" r="4" fill="#fff"/></svg>`,
    check: () => `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16" fill="#4cc137" ${S(2.5)}/><path d="M12 20l6 6 11-12" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    play: () => `<svg viewBox="0 0 40 40"><rect x="3" y="7" width="34" height="26" rx="7" fill="#ff4a5e" ${S(2.5)}/><path d="M16 13v14l12-7z" fill="#fff" ${S(1.5)}/></svg>`,
    close: () => `<svg viewBox="0 0 40 40"><path d="M11 11l18 18M29 11L11 29" stroke="${O}" stroke-width="10" stroke-linecap="round"/><path d="M11 11l18 18M29 11L11 29" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>`,
    back: () => `<svg viewBox="0 0 40 40"><path d="M24 8L12 20l12 12" fill="none" stroke="${O}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><path d="M24 8L12 20l12 12" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    arrowR: () => `<svg viewBox="0 0 40 40"><path d="M16 8l12 12-12 12" fill="none" stroke="${O}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 8l12 12-12 12" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    gear: () => { let t = ''; for (let i = 0; i < 8; i++) t += `<rect x="16.5" y="1.5" width="7" height="9" rx="2" transform="rotate(${i * 45} 20 20)" fill="#c8d0e8" ${S(2.2)}/>`; return `<svg viewBox="0 0 40 40">${t}<circle cx="20" cy="20" r="12.5" fill="#dfe5f5" ${S(2.5)}/><circle cx="20" cy="20" r="5" fill="#7a86b0" ${S(2.2)}/></svg>`; },
    bell: () => `<svg viewBox="0 0 40 40"><path d="M20 5c-7 0-11 5-11 12v7l-4 5h30l-4-5v-7c0-7-4-12-11-12z" fill="url(#ggold)" ${S(2.5)}/><circle cx="20" cy="33" r="4" fill="#ffbb1f" ${S(2.2)}/><path d="M14 12c1-2 3-3 5-3" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg>`,
    chat: () => `<svg viewBox="0 0 40 40"><path d="M6 8h28a3 3 0 0 1 3 3v15a3 3 0 0 1-3 3H17l-8 7v-7H6a3 3 0 0 1-3-3V11a3 3 0 0 1 3-3z" fill="#fff" ${S(2.5)}/><circle cx="13" cy="18.5" r="2.4" fill="${O}"/><circle cx="20" cy="18.5" r="2.4" fill="${O}"/><circle cx="27" cy="18.5" r="2.4" fill="${O}"/></svg>`,
    dice: () => `<svg viewBox="0 0 40 40"><rect x="5" y="5" width="30" height="30" rx="8" fill="#fff" ${S(2.5)}/><circle cx="13" cy="13" r="3" fill="#ff4a5e"/><circle cx="27" cy="27" r="3" fill="#ff4a5e"/><circle cx="20" cy="20" r="3" fill="#ff4a5e"/><circle cx="27" cy="13" r="3" fill="#ff4a5e"/><circle cx="13" cy="27" r="3" fill="#ff4a5e"/></svg>`,
    sound: () => `<svg viewBox="0 0 40 40"><path d="M6 15h7l9-8v26l-9-8H6z" fill="#fff" ${S(2.5)}/><path d="M27 13c3 4 3 10 0 14M31 9c5 6 5 16 0 22" fill="none" ${S(3)}/></svg>`,
    music: () => `<svg viewBox="0 0 40 40"><path d="M15 29V9l18-4v20" fill="none" stroke="${O}" stroke-width="3"/><ellipse cx="11" cy="30" rx="6" ry="5" fill="#ff6fb5" ${S(2.5)}/><ellipse cx="29" cy="26" rx="6" ry="5" fill="#ff6fb5" ${S(2.5)}/></svg>`,
    vibe: () => `<svg viewBox="0 0 40 40"><rect x="12" y="4" width="16" height="32" rx="4" fill="#fff" ${S(2.5)}/><path d="M6 13v14M34 13v14M2 17v6M38 17v6" ${S(2.5)}/></svg>`,
    parent: () => `<svg viewBox="0 0 40 40"><path d="M20 3l14 5v10c0 9-6 16-14 19C12 34 6 27 6 18V8z" fill="#4cc137" ${S(2.5)}/><path d="M13 19l5 5 9-10" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    trophy: () => `<svg viewBox="0 0 40 40"><path d="M11 5h18v9c0 6-4 10-9 10s-9-4-9-10z" fill="url(#ggold)" ${S(2.5)}/><path d="M11 9H5c0 6 3 9 7 9M29 9h6c0 6-3 9-7 9" fill="none" ${S(2.5)}/><path d="M17 24h6v6h-6z" fill="#ffbb1f" ${S(2)}/><rect x="11" y="30" width="18" height="6" rx="2" fill="#8a4f25" ${S(2.2)}/></svg>`,
    scroll: () => `<svg viewBox="0 0 40 40"><rect x="8" y="6" width="24" height="28" rx="3" fill="#fff0c8" ${S(2.5)}/><path d="M13 13h14M13 19h14M13 25h9" stroke="#b8792a" stroke-width="2.2" stroke-linecap="round"/><rect x="5" y="3" width="30" height="6" rx="3" fill="#d08c4e" ${S(2.2)}/><rect x="5" y="31" width="30" height="6" rx="3" fill="#d08c4e" ${S(2.2)}/></svg>`,
    egg: () => egg(1, { noShadow: true }),
    shield: () => shield('#3a9df5', 'star'),
    hand: () => `<svg viewBox="0 0 60 70"><path d="M22 6c4 0 6 3 6 6v18l2-1c3-1 6 1 6 4 3-2 7 0 7 3 3-1 7 1 7 5v14c0 9-7 14-15 14h-6c-6 0-10-3-13-8L8 46c-2-3 0-7 3-7 2 0 4 1 5 3l2 3V12c0-4 2-6 4-6z" fill="#fff" ${S(3)}/><path d="M28 30v10M36 33v8M43 36v6" ${S(2.2)}/></svg>`,
  };
  function icon(n) { return icons[n] ? icons[n]() : ''; }

  /* ------------------------------ SEMBOLLER (24x24) ------------------------------ */
  const syms = {
    star: `<path d="${star5(12, 12.5, 10, 4.6)}" fill="#fff" ${S(1.8)}/>`,
    book: `<path d="M2 6c4-2 7-2 10 1 3-3 6-3 10-1v13c-4-2-7-2-10 1-3-3-6-3-10-1z" fill="#fff" ${S(1.8)}/><path d="M12 7v13" ${S(1.6)}/>`,
    egg: `<path d="M12 2c5 0 8 8 8 12s-3.5 8-8 8-8-3.5-8-8 3-12 8-12z" fill="#fff" ${S(1.8)}/><circle cx="14.5" cy="9" r="1.6" fill="#ffd24a"/><circle cx="9" cy="15" r="2" fill="#ffd24a"/>`,
    flame: `<path d="M12 22c-5 0-8-3.5-8-7.5 0-4 3.5-5.5 3.5-10 2.5 2 3 4 3 5.5 1.2-2.4 3-5.2 2.4-9 4 3 7.1 7.5 7.1 12.5 0 5-3 8.5-8 8.5z" fill="#fff" ${S(1.8)}/>`,
    moon: `<path d="M15 2.5a9.5 9.5 0 1 0 6.5 15.8A8 8 0 0 1 15 2.5z" fill="#fff" ${S(1.8)}/>`,
    tower: `<path d="M6 22V9h12v13zM5 9V4h3v2h3V4h2v2h3V4h3v5z" fill="#fff" ${S(1.8)}/><path d="M10 22v-5a2 2 0 0 1 4 0v5" fill="#6a5cff" ${S(1.4)}/>`,
    clock: `<circle cx="12" cy="12" r="10" fill="#fff" ${S(1.8)}/><path d="M12 6v6l4 3" fill="none" ${S(2)}/>`,
    crown: `<path d="M3 19L2 7l6 5 4-8 4 8 6-5-1 12z" fill="#fff" ${S(1.8)}/>`,
    shield: `<path d="M12 2l9 3.5V12c0 5-4 9-9 10-5-1-9-5-9-10V5.5z" fill="#fff" ${S(1.8)}/>`,
    bolt: `<path d="M14 1L4 14h7l-2 9 11-14h-7z" fill="#fff" ${S(1.8)}/>`,
    trophy: `<path d="M6 3h12v6c0 4-3 7-6 7s-6-3-6-7z" fill="#fff" ${S(1.8)}/><path d="M6 5H2c0 4 2 6 4.5 6M18 5h4c0 4-2 6-4.5 6" fill="none" ${S(1.6)}/><path d="M9 21h6v-5H9z" fill="#fff" ${S(1.6)}/>`,
    leaf: `<path d="M4 20C3 10 10 3 21 3c0 11-7 18-17 17z" fill="#fff" ${S(1.8)}/><path d="M5 19L15 9" ${S(1.6)}/>`,
    wing: `<path d="M2 18C5 8 13 3 22 3c-3 4-3 7-1 9-4-1-6 1-6 4-3-2-7-1-13 2z" fill="#fff" ${S(1.8)}/>`,
    heart: `<path d="M12 21S3 15 3 8.5A4.5 4.5 0 0 1 12 6a4.5 4.5 0 0 1 9 2.5C21 15 12 21 12 21z" fill="#fff" ${S(1.8)}/>`,
  };
  function sym(n) { return syms[n] || syms.star; }

  function shield(color, emblem = 'star', o = {}) {
    return `<svg viewBox="0 0 64 72" class="shield-svg" ${o.attrs || ''}>
      <path d="M32 3L59 12V33C59 51 46 63 32 69C18 63 5 51 5 33V12Z" fill="${color}" ${S(3.5)}/>
      <path d="M32 10L52 17V33C52 46 43 55 32 60C21 55 12 46 12 33V17Z" fill="rgba(255,255,255,.22)" stroke="rgba(255,255,255,.55)" stroke-width="2"/>
      <g transform="translate(18 18) scale(1.18)">${sym(emblem)}</g>
      <path d="M12 16 Q18 12 26 11" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6"/>
    </svg>`;
  }

  function medal(color, symbol, o = {}) {
    return `<svg viewBox="0 0 80 92" class="medal-svg ${o.locked ? 'locked' : ''}">
      <path d="M22 50 L12 88 L24 81 L31 91 L38 56Z" fill="#ff5a6e" ${S(3)}/>
      <path d="M58 50 L68 88 L56 81 L49 91 L42 56Z" fill="#3a9df5" ${S(3)}/>
      <circle cx="40" cy="38" r="31" fill="url(#ggold)" ${S(3.5)}/>
      <circle cx="40" cy="38" r="23" fill="${color}" ${S(2.5)}/>
      <g transform="translate(24.5 22.5) scale(1.3)">${sym(symbol)}</g>
      <path d="M20 22 Q28 12 40 11" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".75" fill="none"/>
      ${o.locked ? `<g transform="translate(46 44)"><svg viewBox="0 0 40 40" width="30" height="30">${icons.lock().replace(/<\/?svg[^>]*>/g, '')}</svg></g>` : ''}
    </svg>`;
  }

  function chest(color = '#3a9df5', open = false, o = {}) {
    const lid = open
      ? `<g class="chest-lid" transform="translate(0 -14) rotate(-18 14 30)"><path d="M10 30 C10 14 20 10 40 10 C60 10 70 14 70 30 Z" fill="${color}" ${S(3)}/><path d="M10 30 C10 14 20 10 40 10 C60 10 70 14 70 30" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="3" transform="translate(0 4) scale(1 .9)"/><rect x="34" y="9" width="12" height="21" fill="url(#ggold)" ${S(2.5)}/></g>`
      : `<g class="chest-lid"><path d="M8 34 C8 16 18 10 40 10 C62 10 72 16 72 34 Z" fill="${color}" ${S(3)}/><path d="M14 26 C16 18 24 15 34 14" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".55" fill="none"/><rect x="34" y="10" width="12" height="24" fill="url(#ggold)" ${S(2.5)}/></g>`;
    return `<svg viewBox="0 0 80 76" class="chest-svg" ${o.attrs || ''}>
      <ellipse cx="40" cy="71" rx="32" ry="4.5" fill="rgba(0,0,0,.25)"/>
      ${open ? `<ellipse cx="40" cy="30" rx="28" ry="12" fill="url(#gwarm)"/>` : ''}
      <path d="M8 34 H72 V62 a6 6 0 0 1 -6 6 H14 a6 6 0 0 1 -6 -6Z" fill="${color}" ${S(3)}/>
      <path d="M8 34 H72 V44 H8Z" fill="rgba(0,0,0,.18)"/>
      <rect x="34" y="34" width="12" height="34" fill="url(#ggold)" ${S(2.5)}/>
      <rect x="8" y="34" width="8" height="34" fill="url(#ggold)" ${S(2.5)}/><rect x="64" y="34" width="8" height="34" fill="url(#ggold)" ${S(2.5)}/>
      ${lid}
      <rect x="33" y="${open ? 36 : 28}" width="14" height="14" rx="3" fill="#fff4b0" ${S(2.5)}/><circle cx="40" cy="${open ? 42 : 34}" r="2.2" fill="${O}"/>
    </svg>`;
  }

  /* ------------------------------ KARAKTERLER ------------------------------ */
  function kid(faction = 'wind', o = {}) {
    const F = DATA.factions[faction] || DATA.factions.wind;
    const vb = o.vb || '0 0 100 120';
    const wings = faction === 'wind'
      ? `<g class="kid-wing"><path d="M30 84 C16 80 8 68 10 56 C16 62 20 62 24 60 C22 68 26 74 32 76Z" fill="#fff" ${S(2.6)}/></g><g transform="translate(100 0) scale(-1 1)"><g class="kid-wing"><path d="M30 84 C16 80 8 68 10 56 C16 62 20 62 24 60 C22 68 26 74 32 76Z" fill="#fff" ${S(2.6)}/></g></g>`
      : '';
    const hair = faction === 'wind'
      ? `<path d="M23 46 C21 24 36 15 51 15 C67 15 80 26 77 46 C72 38 64 33 56 33 C58 37 57 39 55 41 C50 34 42 32 34 35 C30 38 26 41 23 46Z" fill="#5a3423" ${S(2.6)}/><path d="M24 36 C36 28 64 28 76 36" fill="none" stroke="${F.c2}" stroke-width="6" stroke-linecap="round"/><path d="M24 36 C36 28 64 28 76 36" fill="none" stroke="${O}" stroke-width="1.2" opacity=".3"/>`
      : `<path d="M23 46 C22 30 34 22 50 22 C66 22 78 30 77 46 C70 40 30 40 23 46Z" fill="#3a2418" ${S(2.4)}/><path d="M14 38 C14 16 38 5 56 8 C74 11 88 24 84 40 C70 30 30 30 14 38Z" fill="url(#gleaf)" ${S(2.8)}/><path d="M22 33 C38 22 60 20 78 30" fill="none" stroke="#1f6a2a" stroke-width="2" opacity=".6"/><path d="M52 8 C52 3 56 0 60 1" fill="none" ${S(2.6)}/><path d="M30 18 C34 15 40 13 46 13" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".55" fill="none"/>`;
    const outfit = faction === 'wind' ? F.c2 : '#9a6238';
    const collar = faction === 'wind'
      ? `<path d="M38 78 L50 90 L62 78" fill="#fff" ${S(2.2)}/>`
      : `<path d="M40 78 L50 92 L60 78" fill="#6fd24f" ${S(2.2)}/><circle cx="50" cy="100" r="2.4" fill="#ffd24a" ${S(1.5)}/>`;
    const book = o.book
      ? `<g><path d="M26 104 C34 98 42 98 50 103 C58 98 66 98 74 104 L74 118 C66 112 58 112 50 117 C42 112 34 112 26 118Z" fill="#fff6dc" ${S(2.6)}/><path d="M50 103 V117" ${S(2)}/><path d="M31 106 L44 104 M31 110 L44 108 M56 104 L69 106 M56 108 L69 110" stroke="#c9b48a" stroke-width="1.6"/><circle cx="24" cy="110" r="6" fill="#ffd9b8" ${S(2.4)}/><circle cx="76" cy="110" r="6" fill="#ffd9b8" ${S(2.4)}/></g>`
      : '';
    return `<svg viewBox="${vb}" class="kid-svg ${o.cls || ''}" ${o.attrs || ''}>
      ${wings}
      <path d="M24 122 C24 92 33 76 50 76 C67 76 76 92 76 122Z" fill="${outfit}" ${S(3)}/>
      <path d="M30 96 C32 86 38 80 46 79" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".35" fill="none"/>
      ${collar}
      <circle cx="23" cy="50" r="6" fill="#ffc9a0" ${S(2.4)}/><circle cx="77" cy="50" r="6" fill="#ffc9a0" ${S(2.4)}/>
      <circle cx="50" cy="48" r="27" fill="#ffd9b8" ${S(3)}/>
      ${hair}
      <ellipse cx="40" cy="52" rx="4.2" ry="5.4" fill="${O}"/><circle cx="41.6" cy="50" r="1.6" fill="#fff"/>
      <ellipse cx="60" cy="52" rx="4.2" ry="5.4" fill="${O}"/><circle cx="61.6" cy="50" r="1.6" fill="#fff"/>
      <ellipse cx="32" cy="60" rx="4.5" ry="2.8" fill="#ff8aa8" opacity=".6"/><ellipse cx="68" cy="60" rx="4.5" ry="2.8" fill="#ff8aa8" opacity=".6"/>
      <path d="M44 61 Q50 67 56 61" fill="#ff7a8f" ${S(2.4)}/>
      ${book}
    </svg>`;
  }
  const kidHead = (f) => kid(f, { vb: '14 4 72 72' });

  function wizard(o = {}) {
    return `<svg viewBox="0 0 120 150" class="wizard-svg" ${o.attrs || ''}>
      <path d="M22 150 C22 104 36 86 60 86 C84 86 98 104 98 150Z" fill="#7a4ae0" ${S(3)}/>
      <path d="M40 104l3 6 6 1-5 4 2 6-6-3-5 3 1-6-4-4 6-1zM78 118l2 4 4 1-3 3 1 4-4-2-4 2 1-4-3-3 4-1z" fill="#ffd24a" ${S(1.5)}/>
      <circle cx="60" cy="72" r="24" fill="#ffd9b8" ${S(3)}/>
      <path d="M36 76 C36 104 50 122 60 124 C70 122 84 104 84 76 C78 86 70 88 60 86 C50 88 42 86 36 76Z" fill="#f4f7ff" ${S(3)}/>
      <path d="M48 84 C52 88 68 88 72 84" fill="none" stroke="#c8d0e8" stroke-width="2"/>
      <ellipse cx="60" cy="80" rx="6" ry="4.5" fill="#ffb8a0" ${S(2.4)}/>
      <path d="M44 66 Q50 70 56 66 M64 66 Q70 70 76 66" fill="none" ${S(2.8)}/>
      <path d="M40 60 L52 58 M68 58 L80 60" ${S(4)} stroke="#f4f7ff"/><path d="M40 60 L52 58 M68 58 L80 60" fill="none" ${S(1.5)}/>
      <path d="M26 56 C40 50 80 50 94 56 C92 62 28 62 26 56Z" fill="#5a2fb8" ${S(3)}/>
      <path d="M36 54 C44 36 50 16 72 4 C70 20 76 36 84 54Z" fill="#7a4ae0" ${S(3)}/>
      <path d="M72 4 C80 2 84 6 82 12" fill="none" ${S(2.5)}/><circle cx="82" cy="13" r="4" fill="#ffd24a" ${S(2)}/>
      <path d="M58 30l2 5 5 .5-4 3.5 1.5 5-4.5-3-4.5 3 1.5-5-4-3.5 5-.5z" fill="#ffd24a" ${S(1.5)}/>
      <path d="M46 48 C50 40 54 30 60 22" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".35" fill="none"/>
      <path d="M104 150 V60" stroke="${O}" stroke-width="7" stroke-linecap="round"/><path d="M104 150 V60" stroke="#b8733d" stroke-width="3.5" stroke-linecap="round"/>
      <circle cx="104" cy="54" r="10" fill="#7ff6ff" ${S(3)} class="orb"/><circle cx="100" cy="50" r="3" fill="#fff"/>
      <circle cx="96" cy="112" r="8" fill="#ffd9b8" ${S(2.6)}/>
    </svg>`;
  }

  /* ------------------------------ ODA SAHNESİ (Ana Merkez) ------------------------------ */
  function room(faction, pet) {
    const F = DATA.factions[faction] || DATA.factions.wind;
    let books = '';
    const bc = ['#ff6b6b', '#3a9df5', '#ffbb1f', '#4cc137', '#9d5cf5', '#ff8ad0', '#1fb8a8'];
    [[150, 0], [240, 1], [330, 2]].forEach(([y, row]) => {
      let x = 34;
      for (let i = 0; i < 6; i++) {
        const w = 11 + ((i * 7 + row * 3) % 6), h = 50 + ((i * 13 + row * 5) % 22);
        const c = bc[(i + row * 2) % bc.length];
        if (row === 1 && i === 4) { books += `<circle cx="${x + 10}" cy="${y - 14}" r="12" fill="#7ff6ff" ${S(2.5)} opacity=".9"/><rect x="${x + 6}" y="${y - 34}" width="8" height="10" fill="#c8d0e8" ${S(2)}/>`; x += 24; continue; }
        books += `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" rx="2" fill="${c}" ${S(2.3)}/><rect x="${x + 2}" y="${y - h + 8}" width="${w - 4}" height="4" fill="rgba(255,255,255,.55)"/>`;
        x += w + 2;
      }
    });
    let stars = '';
    [[250, 110], [300, 95], [330, 140], [270, 170], [320, 200], [245, 215]].forEach(([x, y], i) => {
      stars += `<circle cx="${x}" cy="${y}" r="${i % 2 ? 1.6 : 2.4}" fill="#fff" class="twk" style="animation-delay:${i * .4}s"/>`;
    });
    let lights = '';
    for (let i = 0; i < 10; i++) {
      const x = 20 + i * 40, y = 30 + Math.sin(i * 0.9) * 8 + 12;
      lights += `<circle cx="${x}" cy="${y}" r="5" fill="${['#ffd24a', '#ff8ad0', '#7ff6ff', '#a6f76a'][i % 4]}" ${S(1.8)} class="twk" style="animation-delay:${(i * .3) % 2}s"/>`;
    }
    const petSvg = pet ? dragon(pet.t, pet.sp, { cls: 'room-pet', attrs: 'x="262" y="352" width="96" height="96"' }) : '';
    return `<svg viewBox="0 0 400 700" preserveAspectRatio="xMidYMid slice" class="room-svg">
      <rect width="400" height="700" fill="url(#gwall)"/>
      <g opacity=".12" fill="#fff">${[[60, 60], [180, 30], [360, 260], [200, 250], [120, 420], [380, 420]].map(([x, y]) => `<path d="${star5(x, y, 9, 4)}"/>`).join('')}</g>
      <path d="M0 42 Q200 70 400 42" fill="none" stroke="${O}" stroke-width="2"/>${lights}
      <g>
        <path d="M222 300 V150 A68 68 0 0 1 358 150 V300Z" fill="url(#gwood2)" ${S(3.5)}/>
        <path d="M234 292 V152 A56 56 0 0 1 346 152 V292Z" fill="url(#gnight)" ${S(3)}/>
        ${stars}
        <path d="M318 112 a22 22 0 1 0 14 38 a17 17 0 1 1 -14 -38z" fill="#fff6c8" ${S(2.5)}/>
        <path d="M290 96 V292 M234 200 H346" stroke="#8a4f25" stroke-width="6"/><path d="M290 96 V292 M234 200 H346" stroke="${O}" stroke-width="1.5" opacity=".4"/>
        <rect x="214" y="294" width="152" height="14" rx="4" fill="url(#gwood)" ${S(3)}/>
        <path d="M232 294 c-2 -18 10 -22 14 -12 c2 -10 16 -8 12 6" fill="#4cc137" ${S(2.4)}/>
      </g>
      <g>
        <path d="M168 60 H212 V170 L190 154 L168 170Z" fill="${F.c2}" ${S(3)}/>
        <path d="M168 60 H212 V74 H168Z" fill="${F.c3}" ${S(2)}/>
        <g transform="translate(178 90) scale(1)">${sym(F.emblem)}</g>
        <path d="M160 60 H220" stroke="${O}" stroke-width="7" stroke-linecap="round"/><path d="M160 60 H220" stroke="#d08c4e" stroke-width="3.5" stroke-linecap="round"/>
      </g>
      <g>
        <rect x="20" y="70" width="136" height="300" rx="6" fill="url(#gwood2)" ${S(3.5)}/>
        <rect x="28" y="80" width="120" height="282" fill="#5a2e14" opacity=".55"/>
        ${books}
        <rect x="24" y="150" width="128" height="10" fill="url(#gwood)" ${S(2.5)}/>
        <rect x="24" y="240" width="128" height="10" fill="url(#gwood)" ${S(2.5)}/>
        <rect x="24" y="330" width="128" height="10" fill="url(#gwood)" ${S(2.5)}/>
      </g>
      <rect x="0" y="470" width="400" height="230" fill="url(#gfloor)"/>
      <path d="M0 470 H400" stroke="${O}" stroke-width="3"/>
      <path d="M0 520 H400 M0 580 H400 M0 640 H400 M80 470 V520 M220 520 V580 M140 580 V640 M300 470 V520 M330 580 V640" stroke="#6a3a1a" stroke-width="2" opacity=".6"/>
      <ellipse cx="200" cy="560" rx="170" ry="46" fill="${F.c2}" ${S(3)}/><ellipse cx="200" cy="560" rx="140" ry="34" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="4" stroke-dasharray="10 8"/>
      <circle cx="96" cy="372" r="80" fill="url(#gwarm)" class="lamp-glow"/>
      ${kid(faction, { book: true, cls: 'room-kid', attrs: 'x="118" y="262" width="150" height="180"' })}
      <path d="M30 432 H370 V446 H30Z" fill="url(#gwood)" ${S(3.5)}/>
      <path d="M44 446 H356 V560 H44Z" fill="url(#gwood2)" ${S(3.5)}/>
      <rect x="62" y="462" width="120" height="40" rx="5" fill="rgba(0,0,0,.18)" ${S(2.4)}/><rect x="218" y="462" width="120" height="40" rx="5" fill="rgba(0,0,0,.18)" ${S(2.4)}/>
      <circle cx="122" cy="482" r="5" fill="url(#ggold)" ${S(2)}/><circle cx="278" cy="482" r="5" fill="url(#ggold)" ${S(2)}/>
      <path d="M36 436 H364" stroke="#fff" stroke-width="2.5" opacity=".35"/>
      <g>
        <ellipse cx="90" cy="430" rx="22" ry="6" fill="#ffbb1f" ${S(2.6)}/>
        <path d="M90 426 L90 390 L112 364" fill="none" stroke="${O}" stroke-width="7" stroke-linecap="round"/><path d="M90 426 L90 390 L112 364" fill="none" stroke="#ffbb1f" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M96 352 L130 350 L124 380 L100 380Z" fill="#ff6b6b" ${S(3)} transform="rotate(-24 112 366)"/>
      </g>
      <g><rect x="200" y="416" width="52" height="10" rx="2" fill="#9d5cf5" ${S(2.2)}/><rect x="204" y="406" width="44" height="10" rx="2" fill="#3a9df5" ${S(2.2)}/><rect x="198" y="396" width="48" height="10" rx="2" fill="#ffbb1f" ${S(2.2)}/></g>
      ${petSvg}
    </svg>`;
  }

  /* ------------------------------ LOGO ------------------------------ */
  function logo() {
    let st = '';
    [[16, 22, 5], [104, 30, 4], [96, 90, 3], [22, 84, 3.5], [60, 6, 3]].forEach(([x, y, r], i) => { st += `<path d="${star5(x, y, r * 1.6, r * .7)}" fill="#fff6b0" class="twk" style="animation-delay:${i * .35}s"/>`; });
    return `<svg viewBox="0 0 120 124" class="logo-svg">
      <circle cx="60" cy="62" r="56" fill="url(#gglow)" opacity=".5"/>
      ${st}
      ${dragon(0, 'kivilcim', { glasses: true, attrs: 'x="8" y="0" width="104" height="104"' })}
      <ellipse cx="60" cy="96" rx="36" ry="16" fill="url(#gwarm)"/>
      <g transform="translate(60 104)">
        <path d="M-34 -4 Q-17 -14 0 -4 Q17 -14 34 -4 L34 14 Q17 4 0 14 Q-17 4 -34 14Z" fill="#e0463c" ${S(3)} transform="translate(0 3)"/>
        <path d="M-32 -6 Q-16 -15 0 -6 Q16 -15 32 -6 L32 10 Q16 1 0 10 Q-16 1 -32 10Z" fill="#fff6dc" ${S(3)}/>
        <path d="M0 -6 V10" ${S(2.4)}/>
        <path d="M-26 -4 Q-14 -10 -5 -4 M-26 1 Q-14 -5 -5 1 M5 -4 Q14 -10 26 -4 M5 1 Q14 -5 26 1" fill="none" stroke="#e8c98a" stroke-width="1.8"/>
      </g>
      <circle cx="30" cy="92" r="6.5" fill="${R(0).c2}" ${S(2.4)}/><circle cx="90" cy="92" r="6.5" fill="${R(0).c2}" ${S(2.4)}/>
    </svg>`;
  }

  /* ------------------------------ AĞAÇLAR (Akademik Orman) ------------------------------ */
  function tree(stage = 0) {
    const ground = `<ellipse cx="50" cy="110" rx="32" ry="8" fill="#7a4a2a" ${S(2.6)}/><ellipse cx="50" cy="108" rx="27" ry="5" fill="#a36a3c"/>`;
    const trunk = (top, w) => `<path d="M${50 - w} 108 C${50 - w + 1} 90 ${50 - w / 2} ${top + 10} ${50 - w / 3} ${top} L${50 + w / 3} ${top} C${50 + w / 2} ${top + 10} ${50 + w - 1} 90 ${50 + w} 108Z" fill="url(#gwood)" ${S(2.6)}/>`;
    const blob = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#gcanopy)" ${S(2.6)}/>`;
    const shine = (cx, cy, r) => `<ellipse cx="${cx - r * .35}" cy="${cy - r * .4}" rx="${r * .35}" ry="${r * .18}" fill="#fff" opacity=".5" transform="rotate(-25 ${cx} ${cy})"/>`;
    let s = '';
    if (stage === 0) s = `<ellipse cx="50" cy="103" rx="7" ry="4.5" fill="#c98549" ${S(2.2)}/><path d="M50 99 q2 -5 5 -5" fill="none" stroke="#4cc137" stroke-width="2.5" stroke-linecap="round"/>`;
    if (stage === 1) s = `<path d="M50 106 V88" stroke="${O}" stroke-width="6" stroke-linecap="round"/><path d="M50 106 V88" stroke="#4cc137" stroke-width="3" stroke-linecap="round"/><path d="M50 92 C40 92 36 84 38 80 C46 80 50 86 50 92Z" fill="url(#gleaf)" ${S(2.2)}/><path d="M50 90 C60 90 64 82 62 78 C54 78 50 84 50 90Z" fill="url(#gleaf)" ${S(2.2)}/>`;
    if (stage === 2) s = trunk(72, 5) + blob(50, 62, 16) + blob(40, 70, 10) + blob(60, 70, 10) + shine(50, 60, 16);
    if (stage === 3) s = trunk(64, 7) + blob(36, 60, 15) + blob(64, 60, 15) + blob(50, 46, 20) + shine(50, 44, 20);
    if (stage === 4) s = trunk(58, 9) + blob(30, 56, 17) + blob(70, 56, 17) + blob(50, 38, 24) + blob(50, 62, 16) + shine(50, 36, 24) + `<circle cx="36" cy="50" r="3" fill="#ff6b6b" ${S(1.5)}/><circle cx="64" cy="44" r="3" fill="#ff6b6b" ${S(1.5)}/>`;
    if (stage === 5) s = `<circle cx="50" cy="46" r="46" fill="url(#gwarm)" opacity=".7"/>` + trunk(54, 11) + blob(24, 54, 18) + blob(76, 54, 18) + blob(38, 34, 22) + blob(62, 34, 22) + blob(50, 22, 18) + blob(50, 58, 18) + shine(50, 20, 18) +
      [[30, 46], [70, 40], [50, 34], [40, 62], [64, 60]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.6" fill="url(#ggold)" ${S(1.5)}/>`).join('') +
      `<path d="${star5(84, 18, 6, 2.6)}" fill="#fff6b0" class="twk"/><path d="${star5(16, 26, 5, 2.2)}" fill="#fff6b0" class="twk" style="animation-delay:.6s"/>`;
    return `<svg viewBox="0 0 100 120" class="tree-svg">${ground}${s}</svg>`;
  }

  function nest(o = {}) {
    return `<svg viewBox="0 0 140 64" class="nest-svg">
      <ellipse cx="70" cy="30" rx="58" ry="16" fill="#5a2e14" ${S(3)}/>
      <path d="M12 30 C12 54 40 62 70 62 C100 62 128 54 128 30 C118 42 96 46 70 46 C44 46 22 42 12 30Z" fill="url(#gwood)" ${S(3)}/>
      <path d="M18 38 L50 52 M30 48 L64 40 M60 58 L100 44 M88 56 L122 38 M24 34 L58 44 M80 46 L116 34" stroke="#6a3a1a" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M22 40 L44 48 M96 50 L118 40" stroke="#f0b87a" stroke-width="1.8" stroke-linecap="round"/>
      ${o.glow ? '<ellipse cx="70" cy="30" rx="48" ry="12" fill="url(#gwarm)"/>' : ''}
    </svg>`;
  }

  /* Alt menü ikonları */
  function nav(n) {
    if (n === 'shop') return chest('#ff5a8a', false);
    if (n === 'dragon') return dragon(1, 'kivilcim', { vb: '6 0 88 88' });
    if (n === 'clan') return shield('#6a5cff', 'moon');
    if (n === 'home') return `<svg viewBox="0 0 64 64">
      <path d="M14 60 V26 H50 V60Z" fill="#dfe5f5" ${S(3)}/>
      <path d="M10 28 L32 6 L54 28Z" fill="#6a5cff" ${S(3)}/>
      <path d="M32 6 V0 L42 3 L32 6" fill="#ff4a5e" ${S(2)}/>
      <path d="M26 60 V46 a6 6 0 0 1 12 0 V60Z" fill="#8a4f25" ${S(2.6)}/>
      <circle cx="32" cy="34" r="5" fill="#ffd24a" ${S(2.4)}/>
      <path d="M18 18 L28 9" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6"/></svg>`;
    if (n === 'stats') return `<svg viewBox="0 0 64 64">
      <rect x="8" y="10" width="48" height="46" rx="6" fill="#fff0c8" ${S(3)}/>
      <rect x="15" y="34" width="8" height="14" rx="2" fill="#4cc137" ${S(2.2)}/>
      <rect x="28" y="24" width="8" height="24" rx="2" fill="#3a9df5" ${S(2.2)}/>
      <rect x="41" y="16" width="8" height="32" rx="2" fill="#ff6b3d" ${S(2.2)}/>
      <rect x="4" y="6" width="56" height="9" rx="4.5" fill="#d08c4e" ${S(2.6)}/>
      <rect x="4" y="52" width="56" height="9" rx="4.5" fill="#d08c4e" ${S(2.6)}/></svg>`;
    return '';
  }

  /* Kule haritası için yüzen ada */
  function island(g1, g2, acc, flip) {
    return `<svg viewBox="0 0 160 110" class="island-svg" ${flip ? 'style="transform:scaleX(-1)"' : ''}>
      <path d="M10 44 C30 36 130 34 150 44 C146 70 110 100 80 106 C54 100 18 72 10 44Z" fill="${g2}" ${S(3)}/>
      <path d="M40 70 L60 96 M92 72 L84 100 M118 64 L106 88" stroke="${O}" stroke-width="2" opacity=".35"/>
      <path d="M8 44 C8 30 40 26 80 26 C120 26 152 30 152 44 C140 52 20 52 8 44Z" fill="${g1}" ${S(3)}/>
      <path d="M26 36 C40 31 64 30 86 30" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".5" fill="none"/>
      <path d="M40 34 V14 M40 14 C28 14 26 4 40 2 C54 4 52 14 40 14" fill="${acc}" ${S(2.6)}/>
      <circle cx="112" cy="26" r="11" fill="${acc}" ${S(2.6)}/><path d="M112 36 V40" ${S(3)}/>
      <circle cx="128" cy="34" r="6" fill="${acc}" ${S(2.2)}/>
    </svg>`;
  }

  function cloud(cls = '') {
    return `<svg viewBox="0 0 200 110" class="cloud-svg ${cls}"><path d="M30 100 C8 100 2 76 20 66 C14 44 40 32 58 44 C64 18 104 10 118 36 C134 22 164 30 164 54 C188 54 198 78 184 92 C178 100 170 100 160 100Z" fill="#fff" stroke="#c8d6f5" stroke-width="4"/></svg>`;
  }

  function clockFace(h, m) {
    const ha = ((h % 12) + m / 60) * 30, ma = m * 6;
    const arc = (a0, a1, rr) => {
      const p = (a) => [100 + Math.sin(a * Math.PI / 180) * rr, 100 - Math.cos(a * Math.PI / 180) * rr];
      const [x0, y0] = p(a0), [x1, y1] = p(a1);
      return `M100 100 L${x0} ${y0} A${rr} ${rr} 0 0 1 ${x1} ${y1}Z`;
    };
    let ticks = '';
    for (let i = 0; i < 12; i++) ticks += `<rect x="97" y="22" width="6" height="${i % 3 ? 8 : 14}" rx="3" fill="${O}" transform="rotate(${i * 30} 100 100)"/>`;
    return `<svg viewBox="0 0 200 200" class="clock-svg">
      <circle cx="100" cy="104" r="92" fill="#2a1f5c" ${S(4)}/>
      <circle cx="100" cy="100" r="92" fill="url(#ggold)" ${S(4)}/>
      <circle cx="100" cy="100" r="80" fill="#fff9ec" ${S(3)}/>
      <path d="${arc(240, 300, 80)}" fill="#6a5cff" opacity=".35"/>
      ${ticks}
      <text x="100" y="56" text-anchor="middle" font-family="Baloo Bhai 2" font-size="20" fill="${O}">12</text>
      <text x="44" y="158" text-anchor="middle" font-family="Baloo Bhai 2" font-size="18" fill="#6a5cff">20</text>
      <text x="44" y="56" text-anchor="middle" font-family="Baloo Bhai 2" font-size="18" fill="#6a5cff">22</text>
      <g class="hand-h" transform="rotate(${ha} 100 100)"><path d="M100 104 V56" stroke="${O}" stroke-width="11" stroke-linecap="round"/><path d="M100 104 V56" stroke="#ff4a5e" stroke-width="6" stroke-linecap="round"/></g>
      <g class="hand-m" transform="rotate(${ma} 100 100)"><path d="M100 104 V36" stroke="${O}" stroke-width="8" stroke-linecap="round"/><path d="M100 104 V36" stroke="#3a9df5" stroke-width="4" stroke-linecap="round"/></g>
      <circle cx="100" cy="100" r="9" fill="url(#ggold)" ${S(3)}/>
      <path d="M40 60 Q56 34 86 26" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6" fill="none"/>
    </svg>`;
  }

  function sleepyZ() {
    return `<div class="zzz"><b class="ot">Z</b><b class="ot">z</b><b class="ot">z</b></div>`;
  }

  return { O, defs, dragon, egg, icon, sym: (n) => `<svg viewBox="0 0 24 24">${sym(n)}</svg>`, shield, medal, chest, kid, kidHead, wizard, room, logo, tree, nest, nav, island, cloud, clockFace, sleepyZ, star5 };
})();
