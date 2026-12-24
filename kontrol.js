// Araştırma kaydının ve kapatılan özelliklerin kontrolü: node kontrol.js
const fs = require('fs'), vm = require('vm'), assert = require('assert');
function boot(search, store = {}) {
  const c = { location: { search }, URLSearchParams, setTimeout: () => 0, clearTimeout() {}, UI: { toast(m) { throw new Error(m); } },
    localStorage: { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v; }, removeItem: (k) => { delete store[k]; } } };
  vm.createContext(c);
  vm.runInContext(['data', 'state'].map((f) => fs.readFileSync(__dirname + `/js/${f}.js`, 'utf8')).join('\n') + ';this.G = G; this.DATA = DATA;', c);
  c.G.load();
  return { G: c.G, DATA: c.DATA, store };
}
// Araştırma: örnek veri yok, süre hızlandırılamaz, saate bağlı ödül ve günlük hediye yok
let { G, DATA, store } = boot('');
assert.equal(G.s.stats.sessions.length, 0);
G.s.settings.speed = 60; assert.equal(G.speed(), 1);
assert.equal(G.isHappy(new Date(2027, 0, 1, 21)), false); assert.equal(G.dailyReady(), false);
assert(!DATA.badges.some((b) => b.id === 'baykus'));
// Seans kaydı: tamamlanan, bırakılan ve uygulama kapanınca kesilen
G.s.code = 'FOC001';
const x = { planned_sec: 900, subject: 'mat', floor: 1, chapter: 1 };
G.openSession(x); G.closeSession({ end: Date.now(), status: 'tamamlandi', leave_count: 1 });
G.openSession(x); G.closeSession({ end: Date.now() + 300e3, status: 'birakildi', reason: 'acil_cikis', leave_count: 0 });
G.openSession(x); store['focusero.arastirma.v1'] = JSON.stringify(G.s);
({ G } = boot('', store));
const log = G.log();
assert.deepEqual([...log.map((r) => [r.status, r.elapsed_sec].join())], ['tamamlandi,900', 'birakildi,300', 'kesildi,0']);
assert(log.every((r) => r.participant_id === 'FOC001')); assert.equal(new Set(log.map((r) => r.event_id)).size, 3);
assert.match(log[0].session_start, /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d[+-]\d\d:\d\d$/);
assert.equal(Date.parse(log[0].session_start), Math.floor(Date.parse(log[0].session_start) / 1000) * 1000);
assert(Math.abs(Date.parse(log[0].session_start) - Date.now()) < 5000);
const rows = G.csv().split('\r\n'); assert.equal(rows.length, 4); assert(rows.every((r) => r.split(';').length === 13));
({ G } = boot('', store)); assert.equal(G.log().length, 3); // yeniden açılış kaydı çoğaltmaz
// Demo: örnek veri ve hız var, araştırma kaydına karışmaz
const demo = boot('?demo', store); assert(demo.G.s.stats.sessions.length > 0); assert.equal(demo.G.speed(), 60); assert.equal(demo.G.log().length, 0);
demo.G.reset(true); assert.equal(demo.G.speed(), 60); // sıfırlayınca da hızlı kalır
console.log('Tamam: bütün kontroller geçti');
