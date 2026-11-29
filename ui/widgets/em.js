// ui/widgets/em.js：P3-6 光是電磁波。
//
// EMWave      ：沿 x 方向前進的電磁波。電場 E 在上下方向、磁場 B 在前後方向（斜著畫成立體），
//               E = E₀ sin(kx − ωt)、B = B₀ sin(kx − ωt)：兩者同相、互相垂直、也都垂直於前進方向。
//               左邊是天線：電荷上下來回加速（交流電），變動的電場和磁場一圈圈互相產生，往外傳。
// SpectrumBar ：電磁波譜。對數刻度的波長軸，滑桿指到哪裡就算出頻率 f = c/λ 和光子能量 E = hc/λ。

import { Anim } from './anim.js';
import { BANDS, bandOf, freqOf, photonEV, wavelengthRGB } from '../../sim/waves.js';
import { sci } from '../format.js';

export class EMWave extends Anim {
  constructor(parent, opts = {}) {
    super(parent, { height: opts.height ?? 300, label: '電磁波：電場與磁場互相垂直、一起前進' });
    this.cycles = opts.cycles ?? 2.2;   // 畫面上有幾個波長
    this.speed = 0.6;                   // 每秒幾個週期（慢動作）
    this.showE = true; this.showB = true;
  }

  set(k, v) { this[k] = v; this.refresh(); }

  render(ctx, W, H) {
    const c = this.c;
    const x0 = 70, x1 = W - 20, oy = H * 0.55;
    const len = x1 - x0;
    const k = (2 * Math.PI * this.cycles) / len;
    const wt = 2 * Math.PI * this.speed * this.t;
    const Ea = H * 0.3, Ba = H * 0.22;
    const dz = [0.55, 0.35]; // 「往畫面裡面」的方向畫成斜的
    // 天線
    const q = Math.sin(-wt); // x = 0 處的相位（和波同步）
    ctx.strokeStyle = c.text2; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(34, oy - 70); ctx.lineTo(34, oy + 70); ctx.stroke();
    const sign = q >= 0 ? '+' : '−';
    ctx.fillStyle = q >= 0 ? c.vPos : c.vNeg;
    ctx.beginPath(); ctx.arc(34, oy - 60 * Math.abs(q) - 6, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = q >= 0 ? c.vNeg : c.vPos;
    ctx.beginPath(); ctx.arc(34, oy + 60 * Math.abs(q) + 6, 9, 0, Math.PI * 2); ctx.fill();
    this.text(sign, 34, oy - 60 * Math.abs(q) - 2, { size: 12, weight: 700, align: 'center', color: '#fff' });
    this.text(sign === '+' ? '−' : '+', 34, oy + 60 * Math.abs(q) + 10, { size: 12, weight: 700, align: 'center', color: '#fff' });
    this.text('天線（交流電）', 34, H - 8, { size: 11, align: 'center' });
    // 座標軸
    ctx.strokeStyle = c.muted; ctx.lineWidth = 1;
    this.arrow(x0, oy, x1, oy, { color: c.muted, width: 1.2 });
    this.text('前進方向', x1, oy + 16, { size: 11, align: 'right', color: c.muted });
    // 電場（上下）
    const N = 120;
    if (this.showE) {
      ctx.strokeStyle = c.vPos; ctx.lineWidth = 2.5; ctx.beginPath();
      for (let i = 0; i <= N; i++) { const x = x0 + (len * i) / N; const y = oy - Ea * Math.sin(k * (x - x0) - wt); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
      ctx.stroke();
      ctx.lineWidth = 1;
      for (let i = 0; i <= 40; i++) { const x = x0 + (len * i) / 40; const e = Ea * Math.sin(k * (x - x0) - wt); ctx.beginPath(); ctx.moveTo(x, oy); ctx.lineTo(x, oy - e); ctx.stroke(); }
      this.text('E（電場）', x0 + 8, oy - Ea - 10, { size: 13, weight: 700, color: c.vPos });
    }
    if (this.showB) {
      ctx.strokeStyle = c.vNeg; ctx.lineWidth = 2.5; ctx.beginPath();
      for (let i = 0; i <= N; i++) {
        const x = x0 + (len * i) / N; const b = Ba * Math.sin(k * (x - x0) - wt);
        const px = x + b * dz[0], py = oy + b * dz[1];
        if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
      }
      ctx.stroke();
      ctx.lineWidth = 1;
      for (let i = 0; i <= 40; i++) { const x = x0 + (len * i) / 40; const b = Ba * Math.sin(k * (x - x0) - wt); ctx.beginPath(); ctx.moveTo(x, oy); ctx.lineTo(x + b * dz[0], oy + b * dz[1]); ctx.stroke(); }
      this.text('B（磁場）', x0 + 8, oy + Ba * dz[1] + 34, { size: 13, weight: 700, color: c.vNeg });
    }
    // 波長標示
    const lamPx = len / this.cycles;
    this.span(x0 + lamPx * 0.25, x0 + lamPx * 1.25, 18, 'λ', c.accentInk);
  }
}

export class SpectrumBar extends Anim {
  constructor(parent, opts = {}) {
    super(parent, { height: opts.height ?? 200, label: '電磁波譜', still: true });
    this.lambda = opts.lambda ?? 5.5e-7;
    this.lo = 1e-13; this.hi = 1e4;
  }

  set(lambda) { this.lambda = lambda; this.refresh(); }

  render(ctx, W, H) {
    const c = this.c;
    const left = 14, right = W - 14, top = 54, h = 44;
    const X = (lam) => left + ((Math.log10(lam) - Math.log10(this.lo)) / (Math.log10(this.hi) - Math.log10(this.lo))) * (right - left);
    // 各波段
    for (const b of BANDS) {
      const x0 = X(Math.max(this.lo, b.min || this.lo)), x1 = X(Math.min(this.hi, b.max === Infinity ? this.hi : b.max));
      if (b.id === 'visible') {
        for (let px = x0; px < x1; px++) {
          const nm = 400 + ((px - x0) / (x1 - x0)) * 300;
          ctx.fillStyle = `rgb(${(wavelengthRGB(nm) ?? [0, 0, 0]).join(',')})`;
          ctx.fillRect(px, top, 1.5, h);
        }
      } else {
        ctx.fillStyle = b.color; ctx.globalAlpha = 0.55; ctx.fillRect(x0, top, x1 - x0, h); ctx.globalAlpha = 1;
      }
      // 可見光在對數軸上很窄，標籤放低一行，才不會和紫外線的字疊在一起
      const label = b.id === 'visible' ? '↑ 可見光' : b.name;
      this.text(label, (x0 + x1) / 2, top + h + (b.id === 'visible' ? 32 : 16), { size: 11, align: 'center', color: c.text2, weight: b.id === bandOf(this.lambda).id ? 700 : 400 });
    }
    ctx.strokeStyle = c.border; ctx.strokeRect(left, top, right - left, h);
    // 刻度：每 10 倍一格
    for (let e = -12; e <= 3; e += 3) {
      const x = X(10 ** e);
      ctx.fillStyle = c.muted; ctx.fillRect(x, top - 6, 1, 6);
      this.text(`10${e < 0 ? '⁻' : ''}${String(Math.abs(e)).split('').map((d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join('')} m`, x, top - 10, { size: 10, align: 'center', color: c.muted });
    }
    this.text('← 波長短、頻率高、光子能量大', left, 18, { size: 12, color: c.text2 });
    this.text('波長長、頻率低 →', right, 18, { size: 12, color: c.text2, align: 'right' });
    // 指標
    const x = X(this.lambda);
    ctx.fillStyle = c.text;
    ctx.beginPath(); ctx.moveTo(x, top - 2); ctx.lineTo(x - 7, top - 14); ctx.lineTo(x + 7, top - 14); ctx.closePath(); ctx.fill();
    ctx.fillRect(x - 1, top, 2, h);
    const b = bandOf(this.lambda);
    this.text(`${b.name}　λ = ${sci(this.lambda)} m　f = ${sci(freqOf(this.lambda))} Hz　光子能量 ≈ ${sci(photonEV(this.lambda))} eV`, W / 2, H - 14, { size: 13, weight: 700, color: c.text, align: 'center' });
  }
}
