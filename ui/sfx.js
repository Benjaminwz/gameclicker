// ui/sfx.js：實驗室的音效。全部用 Web Audio 即時合成（不用音檔），離線也能用。
//
// 為什麼要有聲音：倒液體、冒泡、爆鳴、新發現「叮」一聲，回饋比只看畫面清楚、也比較好玩。
// 可以關掉（記在 localStorage）；瀏覽器規定要使用者先點過畫面才能發聲，所以第一次播放時才建立 AudioContext。

const KEY = 'gsat-sfx';
let ctx = null;
let muted = false;
try { muted = localStorage.getItem(KEY) === 'off'; } catch { /* 無痕模式等情況讀不到，就用預設（開） */ }

function audio() {
  if (muted) return null;
  if (!ctx) {
    const C = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!C) return null;
    try { ctx = new C(); } catch { return null; }
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

/** 一段白雜訊（冒泡、倒水、爆鳴都從這裡濾出來）。 */
function noise(a, dur) {
  const buf = a.createBuffer(1, Math.max(1, Math.floor(a.sampleRate * dur)), a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = a.createBufferSource(); src.buffer = buf; return src;
}
function env(a, g, t0, peak, attack, decay) {
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(peak, t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + attack + decay);
}
function tone(a, { type = 'sine', f0, f1 = f0, t0 = a.currentTime, dur = 0.2, peak = 0.08, attack = 0.005 }) {
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t0 + dur);
  env(a, g, t0, peak, attack, dur); o.connect(g).connect(a.destination); o.start(t0); o.stop(t0 + attack + dur + 0.05);
}
function filtered(a, { type = 'bandpass', f0, f1 = f0, q = 1, t0 = a.currentTime, dur = 0.3, peak = 0.08, attack = 0.01 }) {
  const n = noise(a, dur + attack + 0.05), f = a.createBiquadFilter(), g = a.createGain();
  f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t0); f.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
  env(a, g, t0, peak, attack, dur); n.connect(f).connect(g).connect(a.destination); n.start(t0); n.stop(t0 + attack + dur + 0.05);
}

const SOUNDS = {
  pour: (a) => filtered(a, { f0: 900, f1: 380, q: 2, dur: 0.45, peak: 0.07, attack: 0.04 }),
  drop: (a) => tone(a, { f0: 1100, f1: 620, dur: 0.09, peak: 0.07 }),
  clink: (a) => { tone(a, { type: 'triangle', f0: 2300, dur: 0.18, peak: 0.05 }); tone(a, { type: 'triangle', f0: 3100, dur: 0.12, peak: 0.03 }); },
  fizz: (a) => { for (let i = 0; i < 9; i++) filtered(a, { type: 'highpass', f0: 3500 + Math.random() * 2500, q: 0.7, t0: a.currentTime + i * 0.07 + Math.random() * 0.04, dur: 0.05, peak: 0.04 }); },
  pop: (a) => { filtered(a, { type: 'lowpass', f0: 1400, f1: 300, dur: 0.14, peak: 0.25, attack: 0.002 }); tone(a, { f0: 160, f1: 60, dur: 0.16, peak: 0.18 }); },
  whoosh: (a) => filtered(a, { f0: 300, f1: 1600, q: 1.2, dur: 0.45, peak: 0.08, attack: 0.08 }),
  ding: (a) => { const t = a.currentTime; tone(a, { f0: 880, t0: t, dur: 0.5, peak: 0.07 }); tone(a, { f0: 1320, t0: t + 0.09, dur: 0.6, peak: 0.06 }); },
  win: (a) => { const t = a.currentTime; [523, 659, 784, 1047].forEach((f, i) => tone(a, { type: 'triangle', f0: f, t0: t + i * 0.11, dur: 0.35, peak: 0.07 })); },
  wrong: (a) => tone(a, { type: 'square', f0: 190, f1: 150, dur: 0.22, peak: 0.035 }),
  crack: (a) => filtered(a, { type: 'highpass', f0: 2500, q: 0.5, dur: 0.12, peak: 0.2, attack: 0.001 }),
  click: (a) => tone(a, { type: 'triangle', f0: 1500, dur: 0.04, peak: 0.03 }),
};

export const sfx = {
  get muted() { return muted; },
  setMuted(m) { muted = m; try { localStorage.setItem(KEY, m ? 'off' : 'on'); } catch { /* 存不了就只在這次有效 */ } },
  play(kind) { const a = audio(); if (a && SOUNDS[kind]) try { SOUNDS[kind](a); } catch { /* 少數瀏覽器不支援某些節點，就安靜 */ } },
};
