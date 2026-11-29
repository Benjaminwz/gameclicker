// ui/widgets/rope.js：P3-1 的「長彈簧」：橫波、縱波、換介質。
//
// 物理模型（為什麼這樣算）：
//   左端的手（波源）做簡諧振動，位移 s₀(t) = A sin φ(t)，φ 是累積的相位（∫2πf dt）。
//   波以波速 v 往右傳，所以位置 x 的質點「重複」波源在 t − x/v 那一刻的動作：
//       s(x, t) = s₀(t − x/v)
//   這就是「波傳的是振動的狀態（能量），質點本身不跟著走」。
//   我們把波源的相位歷史存下來，所以中途改頻率，新的波長會從左端一路傳出去——跟真的繩子一樣。
//   換介質（x > xb 的地方波速 v₂）：透射波 t·s₀(t − xb/v₁ − (x − xb)/v₂)，
//   反射波 r·s₀(t − xb/v₁ − (xb − x)/v₁)；r、t 見 sim/waves.js 的 junction()。
//   兩端假設「不反射」（左端是手、右端接很長的彈簧），讓畫面乾淨。

import { Anim } from './anim.js';
import { junction } from '../../sim/waves.js';

export class Rope extends Anim {
  /**
   * opts: v（m/s）、f（Hz）、A（m）、L（畫面上的長度 m）、mode 'transverse' | 'longitudinal'
   *       v2（有的話就是換介質，接點在 L/2）、reflect（是否顯示反射波）、graph（縱波下面畫位移圖）
   */
  constructor(parent, opts = {}) {
    super(parent, { height: opts.height ?? 300, label: '長彈簧上的波' });
    Object.assign(this, { v: 1, f: 1, A: 0.25, L: 4, mode: 'transverse', v2: null, reflect: false, graph: false, probeX: 1.0 }, opts);
    this.hist = { t: [0], phi: [0], A: [this.A] }; // 波源相位的歷史（取樣）
    this.phi = 0;
    this.trace = [];  // 被標記的質點：最近幾秒的位移
  }

  set(k, v) { this[k] = v; if (k === 'mode' || k === 'v2' || k === 'reflect') this.trace = []; this.refresh(); }
  restart() { this.t = 0; this.phi = 0; this.hist = { t: [0], phi: [0], A: [this.A] }; this.trace = []; this.refresh(); }

  update(dt) {
    this.phi += 2 * Math.PI * this.f * dt;
    const h = this.hist;
    h.t.push(this.t); h.phi.push(this.phi); h.A.push(this.A);
    // 只保留看得到的那段歷史（最慢的波走完全長要多久）
    const vmin = Math.min(this.v, this.v2 ?? this.v);
    const keep = (this.L * 2) / vmin + 2;
    while (h.t.length > 2 && h.t[1] < this.t - keep) { h.t.shift(); h.phi.shift(); h.A.shift(); }
    const s = this.disp(this.probeX);
    this.trace.push([this.t, s]);
    while (this.trace.length && this.trace[0][0] < this.t - 4) this.trace.shift();
  }

  /** 波源在時刻 τ 的位移（τ 在開始之前 → 0：波還沒傳到）。 */
  src(tau) {
    const h = this.hist;
    if (tau <= h.t[0]) return 0;
    if (tau >= h.t[h.t.length - 1]) return h.A[h.A.length - 1] * Math.sin(this.phi);
    let lo = 0, hi = h.t.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (h.t[m] <= tau) lo = m; else hi = m; }
    const u = (tau - h.t[lo]) / (h.t[hi] - h.t[lo] || 1);
    return (h.A[lo] + u * (h.A[hi] - h.A[lo])) * Math.sin(h.phi[lo] + u * (h.phi[hi] - h.phi[lo]));
  }

  get xb() { return this.v2 ? this.L / 2 : Infinity; }

  /** 位置 x（m）的質點此刻的位移（m）。 */
  disp(x) {
    const t = this.t;
    if (!this.v2 || x < this.xb) {
      let s = this.src(t - x / this.v);
      if (this.v2 && this.reflect) s += junction(this.v, this.v2).r * this.src(t - this.xb / this.v - (this.xb - x) / this.v);
      return s;
    }
    return junction(this.v, this.v2).t * this.src(t - this.xb / this.v - (x - this.xb) / this.v2);
  }

  /** 從目前的形狀「量」出相鄰兩個波峰的位置（只找已經完整傳到的那一段）。 */
  measureCrests(x0, x1) {
    const n = 800, xs = [], ys = [];
    for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n; xs.push(x); ys.push(this.disp(x)); }
    const peaks = [], troughs = [];
    const amax = Math.max(...ys.map(Math.abs));
    for (let i = 1; i < n; i++) {
      if (ys[i] > ys[i - 1] && ys[i] >= ys[i + 1] && ys[i] > 0.6 * amax) peaks.push(xs[i]);
      if (ys[i] < ys[i - 1] && ys[i] <= ys[i + 1] && ys[i] < -0.6 * amax) troughs.push(xs[i]);
    }
    // 兩個波峰之間、或兩個波谷之間都是一個波長；這段裡找不到兩個波峰時改用波谷
    return peaks.length >= 2 ? peaks : troughs;
  }

  render(ctx, W, H) {
    const c = this.c;
    const left = 46, right = W - 16;
    const sx = (right - left) / this.L;          // 每公尺幾像素
    const graph = this.mode === 'longitudinal' && this.graph;
    const midY = graph ? H * 0.32 : H * 0.46;
    const sy = (graph ? H * 0.18 : H * 0.28) / Math.max(0.05, this.A); // 位移的畫法放大（橫波）
    const X = (x) => left + x * sx;

    // 介質的底色
    if (this.v2) {
      ctx.fillStyle = c.surface2;
      ctx.fillRect(X(this.xb), 0, right - X(this.xb), H);
      this.text(`介質 2：v₂ = ${this.v2.toFixed(2)} m/s`, X(this.xb) + 8, 16, { size: 12, weight: 600, color: c.text2 });
      this.text(`介質 1：v₁ = ${this.v.toFixed(2)} m/s`, left + 26, 16, { size: 12, weight: 600, color: c.text2 });
      ctx.strokeStyle = c.muted; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(X(this.xb), 22); ctx.lineTo(X(this.xb), H - 30); ctx.stroke(); ctx.setLineDash([]);
    }

    // 平衡位置
    ctx.strokeStyle = c.plotGrid; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(left, midY); ctx.lineTo(right, midY); ctx.stroke();

    // 波源（手）
    const s0 = this.src(this.t);
    const handX = left - 18 + (this.mode === 'longitudinal' ? s0 * sx : 0);
    const handY = midY - (this.mode === 'transverse' ? s0 * sy : 0);
    ctx.fillStyle = c.wave3;
    ctx.beginPath(); ctx.arc(handX, handY, 8, 0, Math.PI * 2); ctx.fill();
    this.text('波源', left - 18, 18, { size: 11, align: 'center', color: c.wave3, weight: 600 });

    const N = 64; // 彈簧圈數
    if (this.mode === 'transverse') {
      // 彈簧本身
      ctx.strokeStyle = c.wave; ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let px = left; px <= right; px += 2) {
        const y = midY - this.disp((px - left) / sx) * sy;
        if (px === left) ctx.moveTo(px, y); else ctx.lineTo(px, y);
      }
      ctx.stroke();
      // 圈（質點）
      for (let i = 0; i <= N; i++) {
        const x = (this.L * i) / N;
        ctx.fillStyle = c.wave;
        ctx.beginPath(); ctx.arc(X(x), midY - this.disp(x) * sy, 2.6, 0, Math.PI * 2); ctx.fill();
      }
    } else {
      // 縱波：每一圈在自己的平衡位置左右振動；用垂直線畫圈，密的地方就是「密部」
      const sl = Math.min(sx, 160);
      for (let i = 0; i <= N; i++) {
        const x = (this.L * i) / N;
        const px = X(x) + this.disp(x) * sl;
        ctx.strokeStyle = c.wave; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(px, midY - 26); ctx.lineTo(px, midY + 26); ctx.stroke();
      }
      // 標出密部、疏部（位移對 x 的斜率最負 → 最擠）
      if (this.t > 0.5) {
        // 相鄰兩圈的間距 ∝ 1 + ds/dx：ds/dx 最負 → 最擠（密部），最正 → 最鬆（疏部）
        const dx = 0.01, xs = [], gs = [];
        for (let x = 0.05; x < this.L - 0.05; x += dx) { xs.push(x); gs.push((this.disp(x + dx) - this.disp(x - dx)) / (2 * dx)); }
        const gmax = Math.max(1e-9, ...gs.map(Math.abs));
        for (let i = 1; i < gs.length - 1; i++) {
          if (Math.abs(gs[i]) < 0.6 * gmax) continue;
          const isMin = gs[i] < 0 && gs[i] <= gs[i - 1] && gs[i] < gs[i + 1];
          const isMax = gs[i] > 0 && gs[i] >= gs[i - 1] && gs[i] > gs[i + 1];
          if (isMin || isMax) this.text(isMin ? '密' : '疏', X(xs[i]) + this.disp(xs[i]) * sl, midY - 34, { size: 12, weight: 700, align: 'center', color: isMin ? c.vPos : c.vNeg });
        }
      }
      if (graph) {
        const gy = H * 0.72, gs = (H * 0.16) / Math.max(0.05, this.A);
        ctx.strokeStyle = c.plotGrid; ctx.beginPath(); ctx.moveTo(left, gy); ctx.lineTo(right, gy); ctx.stroke();
        ctx.strokeStyle = c.wave2; ctx.lineWidth = 2; ctx.beginPath();
        for (let px = left; px <= right; px += 2) {
          const y = gy - this.disp((px - left) / sx) * gs;
          if (px === left) ctx.moveTo(px, y); else ctx.lineTo(px, y);
        }
        ctx.stroke();
        this.text('位移–位置圖：往右的位移畫成「往上」', left, gy - H * 0.17 - 6, { size: 11, color: c.wave2 });
      }
    }

    // 被標記的質點（只在自己的平衡位置附近振動）
    const px0 = X(this.probeX);
    const sp = this.disp(this.probeX);
    ctx.fillStyle = c.vPos;
    if (this.mode === 'transverse') {
      ctx.strokeStyle = c.vPos; ctx.setLineDash([2, 3]); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(px0, midY - this.A * sy - 6); ctx.lineTo(px0, midY + this.A * sy + 6); ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(px0, midY - sp * sy, 6, 0, Math.PI * 2); ctx.fill();
    } else {
      const sl = Math.min(sx, 160);
      ctx.fillRect(px0 + sp * sl - 2.5, midY - 30, 5, 60);
    }

    // 量波長：找兩個相鄰的波峰
    const regionEnd = this.v2 ? this.L : this.L;
    if (this.mode === 'transverse' && this.t * this.v > 1.2 * (this.v / this.f)) {
      const spans = [];
      const reach = Math.min(regionEnd, this.t * this.v);
      if (!this.v2) {
        // 量最靠近波源的兩個波峰：改頻率之後，新的波長最先出現在這裡
        const pk = this.measureCrests(0.05, Math.min(reach, this.L) - 0.05);
        if (pk.length >= 2) spans.push([pk[0], pk[1], 'λ']);
      } else {
        const pk1 = this.measureCrests(0.05, this.xb - 0.05);
        if (pk1.length >= 2) spans.push([pk1[0], pk1[1], 'λ₁']);
        const pk2 = this.measureCrests(this.xb + 0.05, this.L - 0.05);
        if (pk2.length >= 2) spans.push([pk2[0], pk2[1], 'λ₂']);
      }
      const yy = midY + this.A * sy + 26;
      for (const [a, b, name] of spans) this.span(X(a), X(b), yy, `${name} = ${(b - a).toFixed(2)} m`);
      this.measured = spans.map(([a, b, name]) => ({ name, value: b - a }));
    }

    // 標記質點的 y–t 小圖（右下）：看得出週期 T = 1/f
    if (this.mode === 'transverse' && !this.noTrace) {
      const gw = 150, gh = 46, gx = right - gw, gy = H - gh - 8;
      ctx.strokeStyle = c.border; ctx.strokeRect(gx, gy, gw, gh);
      ctx.strokeStyle = c.vPos; ctx.lineWidth = 1.5; ctx.beginPath();
      this.trace.forEach(([tt, s], i) => {
        const x = gx + gw - ((this.t - tt) / 4) * gw;
        const y = gy + gh / 2 - (s / (this.A * 1.1)) * (gh / 2);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.stroke();
      this.text('紅點的位移（最近 4 秒）', gx, gy - 4, { size: 10, color: c.muted });
    }
    // 距離刻度
    for (let m = 0; m <= this.L + 1e-9; m += 1) {
      ctx.fillStyle = c.muted;
      ctx.fillRect(X(m), H - 26, 1, 5);
      this.text(`${m} m`, X(m), H - 12, { size: 10, align: 'center', color: c.muted });
    }
  }
}
