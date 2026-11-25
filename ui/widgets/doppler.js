// ui/widgets/doppler.js：P3-2 都卜勒效應。
//
// Doppler：波源每隔一個週期 T 發出一個波前（圓），圓心是「發出那一刻波源的位置」，半徑以波速 v 長大。
//   前後各站一個觀察者，程式真的去「數」：每次有波前掃過他，記下時間；相鄰兩次的間隔就是他聽到的週期。
//   所以畫面上的頻率是量出來的，不是套公式；旁邊再用 f' = f·v/(v ∓ vs) 對照。
// Spectrum：星光的光譜條碼（氫的譜線），遠離 → 整組往紅色那端移（紅移），靠近 → 藍移。

import { Anim, rgbOf } from './anim.js';
import { dopplerSound, redshift, wavelengthRGB, H_LINES, V_SOUND, C } from '../../sim/waves.js';

export class Doppler extends Anim {
  constructor(parent, opts = {}) {
    super(parent, { height: opts.height ?? 320, label: '移動的波源發出的波前' });
    this.beta = opts.beta ?? 0.5;   // 波源速度 ÷ 波速
    this.v = 110;                   // 畫面上的波速（像素/秒）
    this.f = 1.6;                   // 畫面上的頻率（每秒幾個波前）
    this.reset();
  }

  setBeta(b) { this.beta = b; this.reset(); }

  reset() {
    this.t = 0;
    this.fronts = [];
    this.nextEmit = 0;
    this.sx = this.W * 0.16;
    this.obs = [
      { name: '前方的人', x: () => this.W - 34, hits: [], f: null, idx: 0 },
      { name: '後方的人', x: () => 34, hits: [], f: null, idx: 0 },
    ];
    for (const o of this.obs) o.seen = new Set();
    this.refresh();
  }

  onResize() { if (!this.fronts?.length) this.sx = this.W * 0.16; }

  update(dt) {
    const vs = this.beta * this.v;
    this.sx += vs * dt;
    // 波源跑出畫面右邊太遠：重來一次
    if (this.sx > this.W * 0.86 || (this.beta === 0 && this.t > 30)) { this.reset(); return; }
    while (this.t >= this.nextEmit) {
      this.fronts.push({ x: this.sx - vs * (this.t - this.nextEmit), t0: this.nextEmit, id: this.fronts.length ? this.fronts[this.fronts.length - 1].id + 1 : 0 });
      this.nextEmit += 1 / this.f;
    }
    const y0 = this.H * 0.5;
    for (const o of this.obs) {
      const ox = o.x();
      for (const fr of this.fronts) {
        if (o.seen.has(fr.id)) continue;
        const r = this.v * (this.t - fr.t0);
        if (r >= Math.hypot(ox - fr.x, 0)) { o.seen.add(fr.id); o.hits.push(fr.t0 + Math.abs(ox - fr.x) / this.v); }
      }
      // 用最近幾次到達的平均間隔算「聽到的頻率」
      if (o.hits.length >= 3) {
        const h = o.hits.slice(-4);
        o.f = (h.length - 1) / (h[h.length - 1] - h[0]);
      }
    }
    const diag = Math.hypot(this.W, this.H);
    this.fronts = this.fronts.filter((fr) => this.v * (this.t - fr.t0) < diag * 1.2);
  }

  /** 量到的頻率 ÷ 波源頻率（還沒量到回傳 null）。 */
  ratio(i) { const f = this.obs[i].f; return f ? f / this.f : null; }

  render(ctx, W, H) {
    const c = this.c;
    const y0 = H * 0.5;
    ctx.lineWidth = 1.6;
    for (const fr of this.fronts) {
      const r = this.v * (this.t - fr.t0);
      if (r <= 0) continue;
      const fade = Math.max(0.15, 1 - r / (W * 0.9));
      ctx.strokeStyle = c.wave; ctx.globalAlpha = fade;
      ctx.beginPath(); ctx.arc(fr.x, y0, r, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // 波源
    ctx.fillStyle = c.wave2;
    ctx.beginPath(); ctx.arc(this.sx, y0, 9, 0, Math.PI * 2); ctx.fill();
    if (this.beta > 0) this.arrow(this.sx + 12, y0, this.sx + 12 + 26 + 40 * Math.min(1.3, this.beta), y0, { color: c.wave2, width: 2.5 });
    this.text('波源', this.sx, y0 + 26, { size: 12, align: 'center', color: c.wave2, weight: 600 });
    // 觀察者
    for (const [i, o] of this.obs.entries()) {
      const x = o.x();
      ctx.fillStyle = c.wave3;
      ctx.beginPath(); ctx.arc(x, y0, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(x - 2, y0 + 7, 4, 16);
      const r = this.ratio(i);
      const align = i === 0 ? 'right' : 'left';
      const tx = i === 0 ? x + 6 : x - 6;
      this.text(o.name, tx, 22, { size: 13, weight: 700, align, color: c.text });
      this.text(r ? `量到的頻率 = ${r.toFixed(2)} f` : '等波前到達…', tx, 40, { size: 12, align, color: c.text2 });
    }
    if (this.beta >= 1) this.text('波源比波還快：波前疊成錐形（音爆），前方的人在波源到之前什麼都聽不到', W / 2, H - 12, { size: 12, align: 'center', color: c.warn, weight: 600 });
  }
}

/** 理論值（給讀數對照用）：前方 v/(v − vs)、後方 v/(v + vs)。 */
export function dopplerTheory(beta) {
  return {
    front: beta < 1 ? dopplerSound(1, { v: 1, vs: beta }) : null,
    back: dopplerSound(1, { v: 1, vs: -beta }),
  };
}

/** 星光光譜：上面是實驗室裡的氫譜線，下面是星系的（依速度平移）。 */
export class Spectrum extends Anim {
  constructor(parent, opts = {}) {
    super(parent, { height: opts.height ?? 170, label: '氫原子吸收譜線的紅移與藍移', still: true });
    this.vr = opts.vr ?? 0; // 遠離為正（m/s）
  }

  setV(vr) { this.vr = vr; this.refresh(); }

  render(ctx, W, H) {
    const c = this.c;
    const left = 16, right = W - 16, lo = 380, hi = 750;
    const X = (nm) => left + ((nm - lo) / (hi - lo)) * (right - left);
    const band = (y, h, lines, label) => {
      for (let px = left; px < right; px++) {
        const nm = lo + ((px - left) / (right - left)) * (hi - lo);
        const rgb = wavelengthRGB(nm) ?? [0, 0, 0];
        ctx.fillStyle = `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
        ctx.fillRect(px, y, 1.5, h);
      }
      ctx.fillStyle = '#111';
      for (const nm of lines) if (nm > lo && nm < hi) ctx.fillRect(X(nm) - 1.5, y, 3, h);
      this.text(label, left, y - 6, { size: 12, weight: 600, color: c.text });
    };
    band(26, 34, H_LINES, '實驗室裡的氫（靜止）');
    const shifted = H_LINES.map((nm) => redshift(nm * 1e-9, this.vr) * 1e9);
    band(98, 34, shifted, this.vr > 0 ? '遠離中的星系 → 譜線往長波長（紅）移' : this.vr < 0 ? '靠近中的星系 → 譜線往短波長（藍）移' : '這個星系相對我們不動');
    // 用箭頭連起來，看得出整組一起移
    for (let i = 0; i < H_LINES.length; i++) {
      const a = X(H_LINES[i]), b = X(shifted[i]);
      if (shifted[i] < lo || shifted[i] > hi) continue;
      ctx.strokeStyle = c.text2; ctx.lineWidth = 1; ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.moveTo(a, 62); ctx.lineTo(b, 96); ctx.stroke(); ctx.setLineDash([]);
    }
    for (const nm of [400, 500, 600, 700]) this.text(`${nm} nm`, X(nm), H - 10, { size: 10, align: 'center', color: c.muted });
  }
}

// ── 聲音 ───────────────────────────────────────────────────────
let audio = null;
/** 播一個音（Web Audio，離線也能用；第一次要使用者點按鈕才能出聲，這是瀏覽器的規定）。 */
export function playTone(freq, dur = 0.7, when = 0) {
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    const t0 = audio.currentTime + 0.03 + when;
    const osc = audio.createOscillator();
    const g = audio.createGain();
    osc.type = 'triangle';
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(0.18, t0 + 0.03);
    g.gain.setValueAtTime(0.18, t0 + dur - 0.08);
    g.gain.linearRampToValueAtTime(0, t0 + dur);
    osc.connect(g).connect(audio.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
  } catch { /* 沒有音效也能玩 */ }
}

export { V_SOUND, C };
