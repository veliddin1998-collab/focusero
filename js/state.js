/* Focusero — oyun durumu, ekonomi ve ilerleme kuralları */
const G = (() => {
  const KEY = DEMO ? 'focusero.demo.v1' : 'focusero.arastirma.v1';
  const LOG = KEY + '.kayit', OPEN = KEY + '.acik';
  const subs = {};
  let saveT = null;
  const api = { s: null, pending: [] };

  const uid = () => Math.random().toString(36).slice(2, 9);
  const pad = (n) => String(n).padStart(2, '0');
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const daysAgo = (n) => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - n); return d; };
  const rnd = (a) => a[Math.floor(Math.random() * a.length)];
  const weekKey = (d = new Date()) => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return dayKey(x); };

  api.on = (ev, fn) => (subs[ev] = subs[ev] || []).push(fn);
  api.emit = (ev, d) => (subs[ev] || []).forEach((f) => f(d));
  api.save = () => { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(api.s)); } catch (e) {} }, 120); };
  const changed = (k) => { api.save(); api.emit('change', k); };
  api.changed = changed;
  api.dayKey = dayKey;
  api.rnd = rnd;

  function fresh() {
    return {
      v: 1, code: null, faction: null, name: randomName(), gold: 250, gems: 40, xp: 0, level: 1,
      progress: { floor: 1, chapter: 1 }, cleared: {},
      dragons: [], army: Array(10).fill(null), eggs: [],
      stats: { sessions: [], eggsEarned: 0, hatched: 0, merges: 0, blocked: 0, happy: 0, long: 0, fails: 0, streakBest: 0, maxTier: 0 },
      streakClaimed: {}, badges: {}, badgesSeen: {},
      store: { week: weekKey(), bought: {}, daily: '' },
      settings: { sfx: true, music: true, haptic: true, speed: DEMO ? 60 : 1 },
      seen: { hand: false, intro: false }, lastSubject: 'mat', remind: false, clanChat: DATA.clan.chat.slice(),
    };
  }
  function randomName() { return rnd(DATA.nameAdj) + ' ' + rnd(DATA.nameNoun); }
  api.randomName = randomName;

  /* Demo için geçmiş hafta verisi (yeni oyuncuya "canlı" görünen ekranlar) */
  function seed(s) {
    const plan = [3, 6, 2, 9, 4, 7]; // 15'er dakikalık blok sayıları (6 gün önce → dün)
    const subj = ['mat', 'tr', 'fen', 'ing', 'sos', 'mat', 'fen'];
    plan.forEach((blocks, i) => {
      const d = daysAgo(6 - i);
      let left = blocks, h = 16;
      while (left > 0) {
        const min = left >= 2 && (left + i) % 3 === 0 ? 30 : 15;
        left -= min / 15;
        const t = new Date(d); t.setHours(h, (left * 7) % 50, 0, 0); h++;
        s.stats.sessions.push({ ts: t.getTime(), min, ok: true, subject: subj[(i + left) % subj.length], f: 1, c: 1 });
      }
    });
    s.stats.sessions.push({ ts: daysAgo(3).getTime() + 3600e3 * 7, min: 15, ok: false, subject: 'mat', f: 1, c: 2 });
    s.stats.eggsEarned = 14; s.stats.hatched = 12; s.stats.merges = 2; s.stats.blocked = 6; s.stats.happy = 2; s.stats.long = 1; s.stats.fails = 1; s.stats.streakBest = 6; s.stats.maxTier = 1;
    s.level = 3; s.xp = 60; s.gold = 480; s.gems = 65;
    s.cleared = { '1-1': 3, '1-2': 2 }; s.progress = { floor: 1, chapter: 3 };
    const mk = (t, sp) => { const d = { id: uid(), t, sp, at: Date.now() }; s.dragons.push(d); return d; };
    const a = mk(1, 'tascik'), b = mk(0, 'kivilcim'), c = mk(0, 'damla');
    mk(0, 'kivilcim'); mk(0, 'esinti'); mk(0, 'esinti');
    s.army[0] = a.id; s.army[6] = b.id; s.army[7] = c.id;
    const now = Date.now();
    s.eggs.push({ id: uid(), r: 0, moon: false, nest: 0, start: now - 5 * 60e3, end: now - 1000 });
    s.eggs.push({ id: uid(), r: 1, moon: false, nest: 1, start: now - 4 * 60e3, end: now + 6 * 60e3 });
    s.badges = { ilk: daysAgo(6).getTime() };
    s.badgesSeen = { ilk: true };
    s.seeded = true;
  }

  api.load = () => {
    try { api.s = JSON.parse(localStorage.getItem(KEY)); } catch (e) { api.s = null; }
    if (!api.s || api.s.v !== 1) { api.s = fresh(); if (DEMO) seed(api.s); }
    const s = api.s;
    if (s.store.week !== weekKey()) { s.store.week = weekKey(); s.store.bought = {}; }
    fillNests();
    const o = read(OPEN); // önceki açılışta yarıda kalan seans
    if (o) api.closeSession({ end: o.seen, status: 'kesildi', reason: 'uygulama_kapandi' });
    return s;
  };
  api.reset = (withSeed) => { api.s = fresh(); if (withSeed) seed(api.s); try { localStorage.setItem(KEY, JSON.stringify(api.s)); } catch (e) {} };
  api.speed = () => (DEMO && api.s.settings.speed) || 1;

  /* ------------------------------ ARAŞTIRMA KAYDI ------------------------------
     Her seans bir satır; oyun kaydından ayrı tutulur.
     ponytail: kayıt yalnızca cihazda durur ve elle dışa aktarılır; sunucu kurulursa closeSession içinden gönderilir. */
  const COLS = ['event_id', 'participant_id', 'app_version', 'session_start', 'session_end', 'planned_sec', 'elapsed_sec', 'status', 'reason', 'leave_count', 'subject', 'floor', 'chapter'];
  const read = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { UI.toast('Kayıt yazılamadı! Araştırmacıya haber ver.', 'warn'); return false; } };
  const iso = (t) => { const o = -new Date(t).getTimezoneOffset(), a = Math.abs(o); return new Date(t + o * 60e3).toISOString().slice(0, 19) + (o < 0 ? '-' : '+') + pad(Math.floor(a / 60)) + ':' + pad(a % 60); };
  api.log = () => read(LOG) || [];
  api.openSession = (x) => put(OPEN, { event_id: Date.now().toString(36) + uid(), start: Date.now(), seen: Date.now(), ...x });
  api.beat = () => { const o = read(OPEN); if (o) put(OPEN, { ...o, seen: Date.now() }); };
  api.closeSession = ({ end, status, reason = '', leave_count = '' }) => {
    const o = read(OPEN); if (!o) return;
    const { start, seen, ...x } = o;
    const elapsed_sec = status === 'tamamlandi' ? x.planned_sec : Math.min(x.planned_sec, Math.round((end - start) / 1000 * api.speed()));
    const ok = put(LOG, [...api.log(), { ...x, participant_id: api.s.code, app_version: VERSION, session_start: iso(start), session_end: iso(end), elapsed_sec, status, reason, leave_count }]);
    if (ok) localStorage.removeItem(OPEN);
  };
  api.csv = () => '\ufeff' + [COLS, ...api.log().map((r) => COLS.map((c) => r[c] ?? ''))].map((r) => r.join(';')).join('\r\n');

  /* ------------------------------ EKONOMİ ------------------------------ */
  api.addGold = (n) => { api.s.gold += n; changed('gold'); };
  api.addGems = (n) => { api.s.gems += n; changed('gems'); };
  api.spend = (kind, n) => { if (api.s[kind] < n) return false; api.s[kind] -= n; changed(kind); return true; };
  api.need = (l) => 100 + (l - 1) * 60;
  api.addXP = (n) => {
    const s = api.s; s.xp += n;
    const ups = [];
    while (s.xp >= api.need(s.level)) {
      s.xp -= api.need(s.level); s.level++;
      const gems = 10 + s.level * 2;
      s.gems += gems;
      ups.push({ level: s.level, gems });
      api.pending.push({ type: 'level', level: s.level, gems });
    }
    changed('xp');
    return ups;
  };

  /* ------------------------------ EJDERHALAR ------------------------------ */
  api.dragon = (id) => api.s.dragons.find((d) => d.id === id);
  api.addDragon = (t, sp) => {
    const d = { id: uid(), t, sp: sp || rnd(DATA.speciesKeys), at: Date.now(), isNew: true };
    api.s.dragons.push(d);
    api.s.stats.maxTier = Math.max(api.s.stats.maxTier, t);
    changed('dragons');
    return d;
  };
  api.slotOf = (id) => api.s.army.indexOf(id);
  api.slotUnlocked = (i) => api.s.level >= DATA.slots[i].lvl;
  api.leader = () => api.dragon(api.s.army[0]) || api.dragon(api.s.army.find(Boolean)) || api.s.dragons[0] || null;
  api.equip = (id, slot) => {
    const s = api.s;
    if (slot == null) slot = api.bestSlot(id);
    if (slot < 0 || !api.slotUnlocked(slot)) return -1;
    const prev = s.army.indexOf(id);
    const occupant = s.army[slot];
    if (prev >= 0) s.army[prev] = occupant || null; // yer değiştir
    s.army[slot] = id;
    changed('army');
    return slot;
  };
  api.unequip = (id) => { const i = api.s.army.indexOf(id); if (i >= 0) { api.s.army[i] = null; changed('army'); } };
  api.bestSlot = (id) => {
    const d = api.dragon(id), s = api.s;
    let best = -1, score = -1;
    DATA.slots.forEach((sl, i) => {
      if (!api.slotUnlocked(i) || s.army[i]) return;
      const sc = (d.t >= sl.r ? 10 : 0) + (sl.leader ? 5 : 0) + (10 - Math.abs(sl.r - d.t));
      if (sc > score) { score = sc; best = i; }
    });
    return best;
  };
  api.dragonPower = (d, slot = api.slotOf(d.id)) => {
    let p = DATA.rarities[d.t].power;
    if (slot >= 0 && d.t >= DATA.slots[slot].r) p *= 1.25; // renk uyumu bonusu
    return p;
  };
  api.bonus = () => {
    const b = { gold: 0, egg: 0, hatch: 0, power: 0 };
    api.s.army.forEach((id, i) => {
      const d = id && api.dragon(id); if (!d) return;
      const sp = DATA.species[d.sp];
      b[sp.perk] += sp.per[d.t] * (i === 0 ? 2 : 1) / 100;
    });
    if (api.s.faction === 'wind') b.hatch += 0.05;
    if (api.s.faction === 'earth') b.gold += 0.05;
    b.hatch = Math.min(0.6, b.hatch);
    return b;
  };
  api.power = () => {
    let p = 0;
    api.s.army.forEach((id, i) => { const d = id && api.dragon(id); if (d) p += api.dragonPower(d, i); });
    return Math.round(p * (1 + api.bonus().power));
  };
  api.groups = () => {
    const m = {};
    api.s.dragons.forEach((d) => {
      const k = d.t + '-' + d.sp;
      (m[k] = m[k] || { t: d.t, sp: d.sp, ids: [], eq: 0, isNew: false }).ids.push(d.id);
      if (api.slotOf(d.id) >= 0) m[k].eq++;
      if (d.isNew) m[k].isNew = true;
    });
    return Object.values(m).sort((a, b) => b.t - a.t || a.sp.localeCompare(b.sp));
  };
  api.canMerge = (t, sp) => t < 4 && api.s.dragons.filter((d) => d.t === t && d.sp === sp).length >= 3;
  api.anyMerge = () => api.groups().some((g) => g.t < 4 && g.ids.length >= 3);
  api.merge = (t, sp) => {
    const s = api.s;
    const pool = s.dragons.filter((d) => d.t === t && d.sp === sp).sort((a, b) => (api.slotOf(a.id) >= 0) - (api.slotOf(b.id) >= 0));
    if (pool.length < 3 || t >= 4) return null;
    const used = pool.slice(0, 3);
    let freed = -1;
    used.forEach((d) => { const i = s.army.indexOf(d.id); if (i >= 0) { s.army[i] = null; if (freed < 0) freed = i; } });
    s.dragons = s.dragons.filter((d) => !used.includes(d));
    const nd = api.addDragon(t + 1, sp);
    if (freed >= 0) s.army[freed] = nd.id;
    s.stats.merges++;
    api.checkBadges(); changed('merge');
    return nd;
  };
  api.seenDragons = () => { api.s.dragons.forEach((d) => delete d.isNew); api.save(); };

  /* ------------------------------ KULUÇKA ------------------------------ */
  function hatchMs(r) { return DATA.hatchMin[r] * 60e3 * (1 - api.bonus().hatch) / api.speed(); }
  function fillNests() {
    const s = api.s;
    for (let n = 0; n < 3; n++) {
      if (s.eggs.some((e) => e.nest === n)) continue;
      const e = s.eggs.find((x) => x.nest == null);
      if (!e) break;
      e.nest = n; e.start = Date.now(); e.end = e.start + hatchMs(e.r);
    }
  }
  api.fillNests = fillNests;
  api.addEgg = (r, moon = false) => {
    const e = { id: uid(), r, moon, nest: null };
    api.s.eggs.push(e); api.s.stats.eggsEarned++;
    fillNests(); changed('eggs');
    return e;
  };
  api.nests = () => [0, 1, 2].map((n) => api.s.eggs.find((e) => e.nest === n) || null);
  api.basket = () => api.s.eggs.filter((e) => e.nest == null);
  api.eggLeft = (e) => Math.max(0, e.end - Date.now());
  api.readyEggs = () => api.s.eggs.filter((e) => e.nest != null && api.eggLeft(e) <= 0).length;
  api.speedCost = (e) => Math.max(5, Math.ceil(api.eggLeft(e) / 60e3 * api.speed()) * 6);
  api.speedUp = (id) => {
    const e = api.s.eggs.find((x) => x.id === id); if (!e) return false;
    if (!api.spend('gold', api.speedCost(e))) return false;
    e.end = Date.now() - 1; changed('eggs'); return true;
  };
  api.hatch = (id) => {
    const s = api.s, e = s.eggs.find((x) => x.id === id);
    if (!e || api.eggLeft(e) > 0) return null;
    s.eggs = s.eggs.filter((x) => x !== e);
    s.stats.hatched++;
    const d = api.addDragon(e.r);
    fillNests(); api.checkBadges(); changed('hatch');
    return d;
  };

  /* ------------------------------ KULE ------------------------------ */
  api.chapterMin = (c) => (c > 5 ? 30 : 15);
  api.isCleared = (f, c) => !!api.s.cleared[f + '-' + c];
  api.stars = (f, c) => api.s.cleared[f + '-' + c] || 0;
  api.isOpen = (f, c) => { const p = api.s.progress; return f < p.floor || (f === p.floor && c <= p.chapter); };
  api.floorLocked = (f) => api.power() < DATA.floors[f - 1].req;
  api.lootPreview = (f, c) => {
    const min = api.chapterMin(c), long = min === 30;
    const b = api.bonus(), happy = api.isHappy();
    const gold = Math.round((30 + f * 12) * (long ? 2.4 : 1) * (1 + b.gold) * (happy ? 2 : 1));
    const xp = min * 10 * (happy ? 2 : 1);
    return { min, gold, xp, happy, odds: eggOdds(f, long) };
  };
  function eggOdds(f, long) {
    const shift = (f - 1) * 0.07 + (long ? 0.18 : 0) + api.bonus().egg;
    const w = [78, 18, 3.5, 0.45, 0.05].map((x, i) => x * Math.pow(1 + shift * 3, i));
    const sum = w.reduce((a, b) => a + b, 0);
    return w.map((x) => x / sum);
  }
  function rollEgg(f, long) {
    const o = eggOdds(f, long); let r = Math.random(), t = 0;
    for (; t < 4; t++) { if (r < o[t]) break; r -= o[t]; }
    return t;
  }

  api.isHappy = (d = new Date()) => DEMO && d.getHours() >= 20 && d.getHours() < 22;
  api.happyInfo = () => {
    if (!DEMO) return { active: false, ms: 0 };
    const now = new Date(), a = new Date(now); a.setHours(20, 0, 0, 0);
    const b = new Date(now); b.setHours(22, 0, 0, 0);
    if (now < a) return { active: false, ms: a - now };
    if (now < b) return { active: true, ms: b - now };
    a.setDate(a.getDate() + 1); return { active: false, ms: a - now };
  };

  api.complete = ({ f, c, subject, recoveries = 0 }) => {
    const s = api.s, lp = api.lootPreview(f, c), long = lp.min === 30;
    const before = api.streak().count;
    s.stats.sessions.push({ ts: Date.now(), min: lp.min, ok: true, subject, f, c });
    if (lp.happy) s.stats.happy++;
    if (long) s.stats.long++;
    const stars = 3 - Math.min(2, recoveries);
    const key = f + '-' + c;
    const first = !s.cleared[key];
    s.cleared[key] = Math.max(s.cleared[key] || 0, stars);
    const p = s.progress;
    if (f === p.floor && c === p.chapter) {
      if (c < 10) p.chapter++;
      else if (f < 10) { p.floor++; p.chapter = 1; }
    }
    let r = rollEgg(f, long), moon = false;
    if (lp.happy && Math.random() < 0.2) { moon = true; r = Math.max(2, r); }
    s.gold += lp.gold;
    api.addEgg(r, moon);
    const ups = api.addXP(lp.xp);
    const st = api.streak();
    s.stats.streakBest = Math.max(s.stats.streakBest, st.count);
    api.checkBadges();
    changed('session');
    return { f, c, gold: lp.gold, xp: lp.xp, egg: { r, moon }, stars, first, happy: lp.happy, streakUp: st.count > before, streak: st.count, ups };
  };
  api.fail = ({ f, c, subject, minDone }) => {
    api.s.stats.sessions.push({ ts: Date.now(), min: Math.max(0, Math.round(minDone)), ok: false, subject, f, c });
    api.s.stats.fails++;
    changed('fail');
  };
  api.blocked = () => { api.s.stats.blocked++; api.checkBadges(); changed('blocked'); };

  /* ------------------------------ İSTATİSTİK ------------------------------ */
  function okDays() { const set = new Set(); api.s.stats.sessions.forEach((x) => x.ok && set.add(dayKey(new Date(x.ts)))); return set; }
  api.streak = () => {
    const set = okDays();
    const today = set.has(dayKey()), yest = set.has(dayKey(daysAgo(1)));
    let count = 0, i = today ? 0 : 1;
    while (set.has(dayKey(daysAgo(i)))) { count++; i++; }
    return { count, today, frozen: !today && !yest && set.size > 0, best: Math.max(api.s.stats.streakBest, count) };
  };
  api.week = (offset = 0) => {
    const start = new Date(); start.setHours(12, 0, 0, 0);
    start.setDate(start.getDate() - ((start.getDay() + 6) % 7) - offset * 7);
    const labels = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
    const days = labels.map((lbl, i) => { const d = new Date(start); d.setDate(start.getDate() + i); return { key: dayKey(d), lbl, date: d, min: 0, n: 0, fail: 0, subj: {} }; });
    const idx = Object.fromEntries(days.map((d, i) => [d.key, i]));
    api.s.stats.sessions.forEach((x) => {
      const i = idx[dayKey(new Date(x.ts))]; if (i == null) return;
      const d = days[i];
      if (x.ok) { d.min += x.min; d.n++; d.subj[x.subject] = (d.subj[x.subject] || 0) + x.min; } else d.fail++;
    });
    return days;
  };
  api.totals = () => {
    const ss = api.s.stats.sessions.filter((x) => x.ok);
    const minutes = ss.reduce((a, x) => a + x.min, 0);
    const today = ss.filter((x) => dayKey(new Date(x.ts)) === dayKey()).reduce((a, x) => a + x.min, 0);
    const byDay = {};
    ss.forEach((x) => { const k = dayKey(new Date(x.ts)); byDay[k] = (byDay[k] || 0) + 1; });
    return { minutes, sessions: ss.length, today, dayMax: Math.max(0, ...Object.values(byDay)) };
  };
  api.statVal = (k) => {
    const st = api.s.stats, t = api.totals();
    switch (k) {
      case 'sessions': return t.sessions;
      case 'hours': return Math.floor(t.minutes / 60);
      case 'merges': return st.merges;
      case 'hatched': return st.hatched;
      case 'streakBest': return Math.max(st.streakBest, api.streak().count);
      case 'happy': return st.happy;
      case 'floor': return api.s.progress.floor;
      case 'long': return st.long;
      case 'maxTier': return st.maxTier;
      case 'blocked': return st.blocked;
      case 'dayMax': return t.dayMax;
      default: return 0;
    }
  };
  api.badgeProgress = (b) => { const v = api.statVal(b.stat); return { v: Math.min(v, b.target), target: b.target, done: !!api.s.badges[b.id] }; };
  api.checkBadges = () => {
    DATA.badges.forEach((b) => {
      if (api.s.badges[b.id]) return;
      if (api.statVal(b.stat) >= b.target) { api.s.badges[b.id] = Date.now(); api.pending.push({ type: 'badge', id: b.id }); }
    });
  };
  api.unseenBadges = () => Object.keys(api.s.badges).filter((k) => !api.s.badgesSeen[k]).length;
  api.markBadgesSeen = () => { Object.keys(api.s.badges).forEach((k) => (api.s.badgesSeen[k] = true)); changed('badges'); };
  api.chestState = (d) => (api.s.streakClaimed[d] ? 'claimed' : (api.statVal('streakBest') >= d ? 'ready' : 'locked'));
  api.readyChests = () => DATA.streakChests.filter((c) => api.chestState(c.d) === 'ready').length;
  api.claimChest = (d) => {
    const c = DATA.streakChests.find((x) => x.d === d);
    if (!c || api.chestState(d) !== 'ready') return null;
    api.s.streakClaimed[d] = Date.now();
    api.s.gold += c.gold; api.s.gems += c.gems;
    if (c.egg) api.addEgg(c.egg);
    changed('chest');
    return c;
  };
  api.score = () => api.power() * 10 + api.s.level * 250 + Math.floor(api.totals().minutes * 2);

  /* ------------------------------ MAĞAZA ------------------------------ */
  api.dailyReady = () => DEMO && api.s.store.daily !== dayKey();
  api.claimDaily = () => { if (!api.dailyReady()) return false; api.s.store.daily = dayKey(); changed('daily'); return true; };
  api.bought = (id) => api.s.store.bought[id] || 0;
  api.markBought = (id) => { api.s.store.bought[id] = api.bought(id) + 1; changed('store'); };

  /* ------------------------------ KLAN ------------------------------ */
  api.myWeekMin = () => api.week(0).reduce((a, d) => a + d.min, 0);
  api.clanMembers = () => {
    const me = { n: api.s.name, lvl: api.s.level, min: api.myWeekMin(), on: true, f: api.s.faction || 'wind', me: true };
    return [...DATA.clan.members, me].sort((a, b) => b.min - a.min);
  };
  api.clanTotal = () => api.clanMembers().reduce((a, m) => a + m.min, 0);

  return api;
})();
