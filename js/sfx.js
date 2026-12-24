/* Focusero — prosedürel ses motoru (WebAudio). Harici dosya yok; tüm SFX sentezlenir. */
const SFX = (() => {
  let ctx = null, master, sfxBus, musBus, noiseBuf;
  let musicMode = null, musicTimer = null, nextNote = 0, step = 0;
  const on = () => ctx && G.s && G.s.settings.sfx;

  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 4;
    master = ctx.createGain(); master.gain.value = 0.85;
    master.connect(comp); comp.connect(ctx.destination);
    sfxBus = ctx.createGain(); sfxBus.connect(master);
    musBus = ctx.createGain(); musBus.gain.value = 0.16; musBus.connect(master);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }

  function tone(f, dur = 0.12, o = {}) {
    const { type = 'sine', f2 = null, v = 0.3, a = 0.005, delay = 0, bus = sfxBus, lp = null } = o;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f, t);
    if (f2) osc.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let node = osc;
    if (lp) { const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = lp; osc.connect(fl); node = fl; }
    node.connect(g); g.connect(bus);
    osc.start(t); osc.stop(t + dur + 0.05);
  }

  function noise(dur = 0.2, o = {}) {
    const { v = 0.2, type = 'bandpass', f = 1200, f2 = null, q = 1, delay = 0, a = 0.005 } = o;
    const t = ctx.currentTime + delay;
    const src = ctx.createBufferSource(); src.buffer = noiseBuf;
    const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t); fl.Q.value = q;
    if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(fl); fl.connect(g); g.connect(sfxBus);
    src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.05);
  }

  const arp = (notes, gap, o = {}) => notes.forEach((f, i) => tone(f, o.dur || 0.22, { type: o.type || 'triangle', v: o.v || 0.18, delay: (o.delay || 0) + i * gap }));

  const lib = {
    click() { tone(540, 0.07, { type: 'triangle', f2: 820, v: 0.22 }); tone(1500, 0.03, { v: 0.06 }); },
    soft() { tone(700, 0.05, { type: 'sine', f2: 900, v: 0.12 }); },
    tab() { noise(0.12, { f: 800, f2: 2600, q: 0.8, v: 0.12 }); tone(620, 0.09, { type: 'triangle', f2: 880, v: 0.14, delay: 0.02 }); },
    open() { tone(300, 0.16, { f2: 760, v: 0.22 }); tone(1100, 0.1, { type: 'triangle', v: 0.07, delay: 0.09 }); },
    close() { tone(640, 0.12, { f2: 260, v: 0.18 }); },
    pop() { tone(380, 0.09, { f2: 1250, v: 0.22 }); },
    coin() { tone(988, 0.06, { type: 'square', v: 0.05, lp: 4000 }); tone(1319, 0.2, { type: 'square', v: 0.05, delay: 0.055, lp: 4000 }); },
    count() { tone(1200 + Math.random() * 300, 0.035, { type: 'triangle', v: 0.06 }); },
    gem() { [1568, 2093, 2637].forEach((f, i) => tone(f, 0.28, { v: 0.1, delay: i * 0.05 })); },
    reward() { arp([523, 659, 784, 1047], 0.08, { v: 0.16 }); tone(1568, 0.5, { v: 0.07, delay: 0.32 }); tone(2093, 0.5, { v: 0.05, delay: 0.36 }); },
    star() { tone(160, 0.2, { f2: 70, v: 0.4 }); noise(0.1, { type: 'lowpass', f: 600, v: 0.25 }); tone(1320, 0.3, { type: 'triangle', v: 0.12, delay: 0.03 }); tone(1760, 0.35, { v: 0.08, delay: 0.06 }); },
    thud() { tone(150, 0.28, { f2: 55, v: 0.5 }); noise(0.12, { type: 'lowpass', f: 420, v: 0.3 }); },
    crack() { noise(0.07, { type: 'highpass', f: 2600, v: 0.35 }); noise(0.05, { type: 'highpass', f: 3500, v: 0.25, delay: 0.05 }); tone(320, 0.06, { type: 'square', f2: 110, v: 0.06 }); },
    hatch() { noise(0.25, { f: 1800, f2: 6000, v: 0.25 }); tone(120, 0.3, { f2: 50, v: 0.4 }); arp([784, 988, 1175, 1568], 0.06, { v: 0.14, delay: 0.12 }); tone(2349, 0.6, { v: 0.05, delay: 0.4 }); },
    merge() {
      tone(180, 0.7, { type: 'sawtooth', f2: 1400, v: 0.06, lp: 2400 });
      noise(0.7, { f: 300, f2: 5000, q: 2, v: 0.12 });
      tone(90, 0.5, { f2: 40, v: 0.5, delay: 0.7 }); noise(0.2, { type: 'lowpass', f: 900, v: 0.3, delay: 0.7 });
      arp([523, 784, 1047, 1319], 0.05, { v: 0.14, delay: 0.72 });
    },
    whoosh() { noise(0.35, { f: 350, f2: 3200, q: 0.7, v: 0.16 }); },
    error() { tone(190, 0.1, { type: 'square', v: 0.07, lp: 1200 }); tone(150, 0.16, { type: 'square', v: 0.07, delay: 0.09, lp: 1200 }); },
    levelup() { arp([523, 659, 784, 1047, 1319], 0.07, { v: 0.16 }); [1047, 1319, 1568].forEach((f) => tone(f, 0.8, { type: 'triangle', v: 0.08, delay: 0.38 })); },
    fail() { [523, 466, 392, 330].forEach((f, i) => tone(f, 0.35, { v: 0.14, delay: i * 0.16 })); },
    tick() { tone(1900, 0.025, { type: 'square', v: 0.035, lp: 5000 }); },
    warn() { tone(880, 0.14, { type: 'square', v: 0.07, lp: 3000 }); tone(660, 0.2, { type: 'square', v: 0.07, delay: 0.17, lp: 3000 }); },
    start() { noise(0.4, { f: 400, f2: 4000, q: 0.8, v: 0.12 }); arp([392, 523, 659, 784, 1047], 0.06, { v: 0.14, delay: 0.05 }); },
    sparkle() { for (let i = 0; i < 5; i++) tone(1800 + Math.random() * 1600, 0.15, { v: 0.05, delay: i * 0.05 }); },
    grow() { tone(260, 0.3, { f2: 620, v: 0.12 }); noise(0.18, { f: 3000, q: 2, v: 0.05, delay: 0.05 }); },
    bell() { tone(1046, 0.9, { v: 0.1 }); tone(2093, 0.6, { v: 0.04 }); tone(3140, 0.3, { v: 0.02 }); },
    unlock() { noise(0.05, { type: 'highpass', f: 3000, v: 0.25 }); tone(700, 0.08, { type: 'square', v: 0.05, lp: 3000 }); tone(1400, 0.2, { type: 'triangle', v: 0.1, delay: 0.08 }); },
    chest() { tone(110, 0.2, { f2: 70, v: 0.35 }); noise(0.08, { type: 'lowpass', f: 700, v: 0.2 }); },
    stamp() { tone(90, 0.35, { f2: 40, v: 0.6 }); noise(0.15, { type: 'lowpass', f: 1200, v: 0.35 }); },
    freeze() { noise(0.5, { type: 'highpass', f: 4000, v: 0.12 }); [1760, 1319, 1175].forEach((f, i) => tone(f, 0.4, { v: 0.06, delay: i * 0.08 })); },
    fire() { noise(0.5, { f: 500, f2: 1500, q: 0.6, v: 0.15 }); tone(200, 0.4, { f2: 500, v: 0.1 }); arp([659, 784, 988], 0.07, { v: 0.1, delay: 0.2 }); },
  };

  function play(n) { if (!on()) return; try { lib[n] && lib[n](); } catch (e) { /* ses hatası oyunu durdurmamalı */ } }

  /* ------------------------------ MÜZİK ------------------------------ */
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
  const HUB = [[60, 64, 67, 72], [57, 60, 64, 69], [53, 57, 60, 65], [55, 59, 62, 67]]; // C Am F G
  const FOCUS = [[48, 55, 64, 71], [45, 52, 60, 67], [41, 48, 57, 64], [43, 50, 59, 66]];

  function schedule() {
    if (!ctx || !musicMode) return;
    const spb = musicMode === 'focus' ? 3.2 : 0.27;
    while (nextNote < ctx.currentTime + 0.4) {
      const delay = Math.max(0, nextNote - ctx.currentTime);
      if (musicMode === 'hub') {
        const bar = Math.floor(step / 8) % 4, s8 = step % 8, ch = HUB[bar];
        if (s8 === 0 || s8 === 4) tone(mtof(ch[0] - 24), 0.5, { type: 'triangle', v: 0.35, delay, bus: musBus, lp: 800 });
        if (Math.random() < 0.62) tone(mtof(ch[(s8 * 3 + bar) % 4] + 12), 0.22, { type: 'triangle', v: 0.16, delay, bus: musBus, lp: 3000 });
        if (s8 === 2 || s8 === 6) tone(mtof(ch[3] + 24), 0.4, { v: 0.05, delay, bus: musBus });
      } else {
        const ch = FOCUS[step % 4];
        ch.forEach((m, i) => tone(mtof(m), 5.5, { v: 0.09, a: 1.6, delay: delay + i * 0.08, bus: musBus, lp: 1400 }));
        if (Math.random() < 0.5) tone(mtof(ch[3] + 12), 2, { v: 0.03, a: 0.4, delay: delay + 1.2, bus: musBus });
      }
      nextNote += spb; step++;
    }
  }

  function music(mode) {
    if (mode === musicMode && musicTimer) return;
    musicMode = mode;
    clearInterval(musicTimer); musicTimer = null;
    if (!ctx || !mode || !G.s.settings.music) return;
    step = 0; nextNote = ctx.currentTime + 0.1;
    musicTimer = setInterval(schedule, 120);
    schedule();
  }
  function refreshMusic() { const m = musicMode; musicMode = null; clearInterval(musicTimer); musicTimer = null; if (G.s.settings.music) music(m); else musicMode = m; }

  return { init, play, music, refreshMusic, get ready() { return !!ctx; } };
})();
