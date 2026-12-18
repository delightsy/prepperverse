// Sons sintetizados (nenhum arquivo de áudio).
window.SFX = (() => {
  let ac = null, master = null, noiseBuf = null, muted = false;
  function init() {
    if (ac) { if (ac.state === 'suspended') ac.resume().catch(() => {}); return; }
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      master = ac.createGain(); master.gain.value = .5; master.connect(ac.destination);
      noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    } catch (e) { ac = null; }
  }
  function tone(type, f0, f1, dur, vol = .2, delay = 0) {
    if (!ac || muted) return;
    const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .02);
  }
  function noise(dur, vol = .3, freq = 1200, q = 1, delay = 0, type = 'bandpass') {
    if (!ac || muted) return;
    const t = ac.currentTime + delay, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf; f.type = type; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    s.connect(f); f.connect(g); g.connect(master); s.start(t, Math.random() * .5); s.stop(t + dur + .02);
  }
  const lib = {
    whoosh: () => noise(.12, .12, 1800, .8),
    punch: () => { noise(.08, .35, 900, 1.2); tone('sine', 160, 60, .12, .3); },
    kick: () => { noise(.1, .4, 600, 1); tone('sine', 120, 45, .16, .35); },
    slash: () => { noise(.14, .25, 3800, 2); tone('sawtooth', 900, 300, .08, .05); },
    block: () => { tone('square', 520, 380, .06, .08); noise(.05, .2, 2600, 3); },
    zap: () => { noise(.25, .25, 3000, .6); tone('sawtooth', 1400, 200, .2, .06); },
    bolt: () => { tone('sawtooth', 300, 1600, .1, .06); noise(.18, .15, 4200, .8); },
    thunder: () => { noise(1.2, .55, 180, .4, 0, 'lowpass'); noise(.3, .35, 2400, .5); },
    wind: () => noise(.6, .25, 700, .4),
    stomp: () => { tone('sine', 90, 30, .5, .6); noise(.4, .4, 200, .5, 0, 'lowpass'); },
    clang: () => { tone('triangle', 1300, 1250, .6, .12); tone('triangle', 1870, 1800, .5, .08); noise(.3, .4, 3000, 1); },
    shield: () => { tone('sine', 400, 900, .3, .12); tone('sine', 600, 1300, .3, .08, .05); },
    heal: () => tone('sine', 700, 760, .15, .03),
    buff: () => [523, 659, 784, 1046].forEach((f, i) => tone('triangle', f, f, .3, .1, i * .09)),
    armor: () => { [0, .12, .24].forEach(d => { tone('square', 300, 200, .1, .06, d); noise(.1, .3, 2000, 2, d); }); },
    ko: () => { tone('sawtooth', 200, 40, 1.2, .25); noise(1, .4, 300, .5, 0, 'lowpass'); },
    round: () => tone('triangle', 440, 440, .25, .12),
    fight: () => { tone('square', 330, 660, .2, .1); tone('square', 495, 990, .25, .08, .05); },
    select: () => tone('triangle', 880, 1100, .06, .08),
    dash: () => { noise(.2, .2, 2400, .6); tone('sine', 300, 1200, .12, .05); },
    land: () => tone('sine', 140, 60, .08, .15),
  };
  return {
    init,
    play(name) { try { lib[name] && lib[name](); } catch (e) {} },
    toggle() { muted = !muted; return muted; },
  };
})();
