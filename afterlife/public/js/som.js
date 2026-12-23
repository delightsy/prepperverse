// Trilha original, gerada ao vivo: piano de feltro esparso, cordas de vidro, um pulso grave e um sino ao longe.
let ctx, saida, sala, relogio, tensao = 0, ligado = false, proximo = 0, passo = 0;
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const sorteio = (l) => l[Math.floor(Math.random() * l.length)];

// Acordes em ré menor com cores suspensas: [baixo, vozes das cordas, notas livres do piano]
const ACORDES = [
  [38, [57, 62, 64], [74, 76, 69, 81]],
  [34, [58, 62, 69], [77, 74, 70, 81]],
  [43, [58, 62, 69], [70, 79, 74, 69]],
  [33, [57, 61, 64], [73, 76, 69, 82]],
];

function impulso(seg) {
  const b = ctx.createBuffer(2, ctx.sampleRate * seg, ctx.sampleRate);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let y = 0; for (let i = 0; i < d.length; i++) { const t = i / d.length; y += ((Math.random() * 2 - 1) - y) * (0.6 - 0.5 * t); d[i] = y * (1 - t) ** 2.6; } }
  return b;
}
function voz(freq, t, { tipo = 'sine', pico = 0.1, ataque = 0.01, dura = 2, pan = 0, corte = 0, desvio = 0, seco = 0.6 }) {
  const o = ctx.createOscillator(), g = ctx.createGain(), p = ctx.createStereoPanner();
  o.type = tipo; o.frequency.value = freq; o.detune.value = desvio; p.pan.value = pan;
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(pico, t + ataque); g.gain.exponentialRampToValueAtTime(0.0001, t + dura);
  let fim = o;
  if (corte) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = corte; o.connect(f); fim = f; }
  fim.connect(g).connect(p);
  const s = ctx.createGain(); s.gain.value = seco; p.connect(s).connect(saida); p.connect(sala);
  o.start(t); o.stop(t + dura + 0.05);
}
function piano(nota, t, forca = 1) {
  const f = hz(nota), pan = (nota - 72) / 40;
  voz(f, t, { pico: 0.13 * forca, ataque: 0.012, dura: 4.2, pan });
  voz(f * 2.001, t, { pico: 0.035 * forca, ataque: 0.008, dura: 2.1, pan });
  voz(f * 3.004, t, { pico: 0.012 * forca, ataque: 0.005, dura: 1.1, pan });
}
function cordas(notas, t, dura) {
  notas.forEach((n, i) => { for (const d of [-7, 6]) voz(hz(n), t, { tipo: 'sawtooth', pico: 0.012, ataque: dura * 0.45, dura: dura * 1.25, corte: 620 + tensao * 700, desvio: d, pan: (i - 1) * 0.5, seco: 0.25 }); });
}
function pulso(t) { for (const [q, f] of [[0, 1], [0.32, 0.6]]) { voz(52, t + q, { pico: 0.26 * f, ataque: 0.015, dura: 0.4, seco: 0.9 }); voz(41, t + q, { pico: 0.2 * f, ataque: 0.02, dura: 0.55, seco: 0.9 }); } }

export function sino(forca = 1, quando = 0) {
  if (!ligado) return;
  const t = ctx.currentTime + 0.02 + quando;
  for (const [r, g, d] of [[0.5, 0.5, 9], [1, 0.42, 7], [1.19, 0.3, 5.5], [1.51, 0.2, 4.2], [2.01, 0.24, 3.2], [2.67, 0.1, 1.8], [4.1, 0.06, 0.9]]) voz(146.8 * r, t, { pico: 0.13 * g * forca, ataque: 0.004, dura: d, seco: 0.3 });
}
export function dado() {
  if (!ligado) return;
  let t = ctx.currentTime;
  for (let i = 0; i < 7; i++) { voz(300 + Math.random() * 500, t, { tipo: 'triangle', pico: 0.09 * (1 - i / 9), ataque: 0.001, dura: 0.05, seco: 1 }); t += 0.05 + i * 0.022; }
}
export function sopro() {
  if (!ligado) return;
  const t = ctx.currentTime, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  const b = ctx.createBuffer(1, ctx.sampleRate * 1.6, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  s.buffer = b; f.type = 'bandpass'; f.Q.value = 3; f.frequency.setValueAtTime(700, t); f.frequency.linearRampToValueAtTime(2300, t + 1.4);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.06, t + 0.5); g.gain.linearRampToValueAtTime(0.0001, t + 1.5);
  s.connect(f).connect(g).connect(sala); s.start();
}

// ---- momentos da abertura ----
export function impacto(forca = 1) { // golpe grave com metais surdos por cima
  if (!ligado) return;
  const t = ctx.currentTime + 0.02, o = ctx.createOscillator(), g = ctx.createGain();
  o.frequency.setValueAtTime(92, t); o.frequency.exponentialRampToValueAtTime(27, t + 0.9);
  g.gain.setValueAtTime(0.42 * forca, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
  o.connect(g).connect(saida); o.start(t); o.stop(t + 2.5);
  for (const [n, d] of [[26, -8], [26, 7], [38, -5], [45, 6], [50, 0]]) voz(hz(n), t, { tipo: 'sawtooth', pico: 0.045 * forca, ataque: 0.09, dura: 3.2, corte: 260 + 240 * forca, desvio: d, pan: d / 14, seco: 0.7 });
}
export function subida(seg) { // cordas e ar que crescem até o corte
  if (!ligado) return;
  const t = ctx.currentTime, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * seg), ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  s.buffer = b; f.type = 'bandpass'; f.Q.value = 1.4; f.frequency.setValueAtTime(240, t); f.frequency.exponentialRampToValueAtTime(3800, t + seg);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.09, t + seg * 0.96); g.gain.linearRampToValueAtTime(0.0001, t + seg);
  s.connect(f).connect(g).connect(saida); g.connect(sala); s.start(t);
  for (const n of [62, 65, 69]) for (const dv of [-9, 8]) { const o = ctx.createOscillator(), v = ctx.createGain(), l = ctx.createBiquadFilter(); o.type = 'sawtooth'; o.detune.value = dv; o.frequency.setValueAtTime(hz(n), t); o.frequency.linearRampToValueAtTime(hz(n + 1), t + seg); l.type = 'lowpass'; l.frequency.setValueAtTime(300, t); l.frequency.linearRampToValueAtTime(2400, t + seg); v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(0.018, t + seg * 0.95); v.gain.linearRampToValueAtTime(0.0001, t + seg); o.connect(l).connect(v).connect(sala); v.connect(saida); o.start(t); o.stop(t + seg + 0.05); }
}
export function gota() { if (ligado) { const t = ctx.currentTime + 0.01, o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(520, t); o.frequency.exponentialRampToValueAtTime(1500, t + 0.09); g.gain.setValueAtTime(0.16, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22); o.connect(g).connect(sala); g.connect(saida); o.start(t); o.stop(t + 0.3); } }

// Cada compasso dura ~6,4 s e encurta um pouco conforme a noite avança.
function agendar() {
  while (proximo < ctx.currentTime + 1.5) {
    const dura = 6.4 - tensao * 1.4, t = proximo, [baixo, vozes, livres] = ACORDES[passo % 4];
    voz(hz(baixo), t, { pico: 0.13, ataque: 1.6, dura: dura * 1.3, seco: 0.7 });
    if (passo >= 1) cordas(vozes, t, dura);
    piano(livres[0], t + 0.05, 0.9);
    if (passo % 2 || Math.random() < 0.5) piano(sorteio(livres), t + dura * 0.36, 0.6);
    if (Math.random() < 0.6) { const n = sorteio(livres); piano(n, t + dura * 0.62, 0.5); if (Math.random() < 0.35) piano(n - 1, t + dura * 0.74, 0.3); }
    if (passo >= 2) { const vezes = tensao > 0.6 ? 4 : 2; for (let i = 0; i < vezes; i++) pulso(t + (dura / vezes) * i); }
    if (tensao > 0.45) cordas([vozes[0] + 13], t + dura / 2, dura / 2);
    if (passo % 8 === 6) sino(0.35, t - ctx.currentTime);
    passo += 1; proximo += dura;
  }
}

export async function ligar() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    saida = ctx.createGain(); saida.gain.value = 0;
    const comp = ctx.createDynamicsCompressor(); saida.connect(comp).connect(ctx.destination);
    sala = ctx.createConvolver(); sala.buffer = impulso(4.5);
    const molhado = ctx.createGain(); molhado.gain.value = 0.9; sala.connect(molhado).connect(saida);
  }
  await Promise.race([ctx.resume(), new Promise((ok) => setTimeout(ok, 350))]);
  if (ctx.state !== 'running') return false; // bloqueado até o primeiro toque
  if (ligado) return true;
  ligado = true;
  proximo = Math.max(proximo, ctx.currentTime + 0.15);
  clearInterval(relogio); relogio = setInterval(agendar, 400); agendar();
  saida.gain.cancelScheduledValues(ctx.currentTime); saida.gain.setTargetAtTime(1.9, ctx.currentTime, 0.4);
  return true;
}
export function desligar() {
  if (!ctx) return;
  ligado = false; clearInterval(relogio);
  saida.gain.cancelScheduledValues(ctx.currentTime); saida.gain.setTargetAtTime(0, ctx.currentTime, 0.25);
  setTimeout(() => { if (!ligado) ctx.suspend(); }, 1400);
}
export const tocando = () => ligado;
export const definirTensao = (v) => { tensao = Math.max(0, Math.min(1, v)); };
export const contexto = () => ({ ctx, saida });
