// ui/widgets/emag.js：P4 電磁現象的動畫。
//
// CoulombPair ：兩個點電荷，力的箭頭由庫侖定律算出（兩邊永遠一樣大、方向相反：牛頓第三定律）。
// WireField   ：長直導線通電流，周圍的磁場是一圈圈的同心圓；小磁針跟著轉（厄斯特）。
// Induction   ：磁鐵等速穿過線圈。磁通量 Φ(z) 和感應電流 I = −dΦ/dt 即時算出並畫成圖；
//               線圈對磁鐵的磁力永遠「阻止相對運動」（冷次定律）。

import { Anim } from './anim.js';
import { coulomb, dipoleFlux, inducedEmf } from '../../sim/phys.js';

export class CoulombPair extends Anim {
  constructor(parent, { q1 = 2, q2 = -1, r = 3, height = 200 } = {}) {
    super(parent, { height, label: '兩個點電荷之間的靜電力', still: true });
    Object.assign(this, { q1, q2, r });
  }
  set(k, v) { this[k] = v; this.refresh(); }
  /** 以「q 單位 = 1 μC、距離單位 = 1 cm」計算力（N）。 */
  force() { return coulomb(this.q1 * 1e-6, this.q2 * 1e-6, this.r * 1e-2); }
  render(ctx, W, H) {
    const c = this.c, cy = H / 2 + 10;
    const px = (W - 80) / 8; // 每 1 cm 的像素
    const x1 = W / 2 - (this.r * px) / 2, x2 = W / 2 + (this.r * px) / 2;
    const F = this.force();
    const L = Math.min(W / 2 - 30, 18 * Math.cbrt(Math.abs(F))); // 力的範圍很大，箭頭長度用立方根壓縮
    const dir = F > 0 ? 1 : -1; // 正 = 互斥：q1 往左、q2 往右
    if (Math.abs(F) > 1e-9) {
      this.arrow(x1, cy, x1 - dir * L, cy, { color: c.bad, width: 3 });
      this.arrow(x2, cy, x2 + dir * L, cy, { color: c.bad, width: 3 });
    }
    [[x1, this.q1], [x2, this.q2]].forEach(([x, q]) => {
      ctx.fillStyle = q > 0 ? c.vPos : q < 0 ? c.vNeg : c.vZero;
      ctx.beginPath(); ctx.arc(x, cy, 10 + 3 * Math.abs(q), 0, 7); ctx.fill();
      this.text(`${q > 0 ? '+' : ''}${q} μC`, x, cy - 22 - 3 * Math.abs(q), { size: 12, weight: 700, align: 'center', color: c.text });
    });
    this.span(x1, x2, H - 14, `r = ${this.r} cm`);
    this.text(F === 0 ? '沒有力' : F > 0 ? '同性相斥' : '異性相吸', 12, 20, { size: 13, weight: 700, color: c.bad });
  }
}

export class WireField extends Anim {
  constructor(parent, { I = 1, height = 280 } = {}) {
    super(parent, { height, label: '通電長直導線周圍的磁場與小磁針' });
    this.I = I;
  }
  set(k, v) { this[k] = v; this.refresh(); }
  render(ctx, W, H) {
    const c = this.c, cx = W / 2, cy = H / 2;
    // 導線垂直穿出（•）或穿入（×）紙面
    ctx.strokeStyle = c.border; ctx.lineWidth = 1;
    for (const R of [40, 75, 110]) {
      ctx.setLineDash([3, 5]); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.fillStyle = c.surface2; ctx.strokeStyle = c.text; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, 14, 0, 7); ctx.fill(); ctx.stroke();
    if (this.I > 0) { ctx.fillStyle = c.text; ctx.beginPath(); ctx.arc(cx, cy, 4, 0, 7); ctx.fill(); }
    else if (this.I < 0) { ctx.beginPath(); ctx.moveTo(cx - 7, cy - 7); ctx.lineTo(cx + 7, cy + 7); ctx.moveTo(cx + 7, cy - 7); ctx.lineTo(cx - 7, cy + 7); ctx.stroke(); }
    // 小磁針：電流朝外（•）時磁場逆時針（右手定則）；沒有電流時都指北（向上）
    const spin = this.t * 0.25;
    for (let k = 0; k < 8; k++) {
      const th = (k / 8) * 2 * Math.PI + spin, R = 75;
      const x = cx + R * Math.cos(th), y = cy - R * Math.sin(th);
      const ang = this.I === 0 ? -Math.PI / 2 : this.I > 0 ? -(th + Math.PI / 2) : -(th - Math.PI / 2); // 畫布角度（y 向下）
      const dx = Math.cos(ang) * 14, dy = Math.sin(ang) * 14;
      ctx.lineWidth = 5;
      ctx.strokeStyle = c.vPos; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + dx, y + dy); ctx.stroke();
      ctx.strokeStyle = c.vNeg; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - dx, y - dy); ctx.stroke();
    }
    this.text(this.I === 0 ? '沒有電流：小磁針都指北' : `電流${this.I > 0 ? '流出紙面（•）：磁場逆時針' : '流入紙面（×）：磁場順時針'}`, 12, 20, { size: 13, weight: 700, color: c.text });
    this.text('紅端 = N 極', 12, H - 10, { size: 12 });
  }
}

export class Induction extends Anim {
  constructor(parent, { speed = 1, north = true, height = 360 } = {}) {
    super(parent, { height, label: '磁鐵穿過線圈：磁通量與感應電流' });
    Object.assign(this, { speed, north, turns: 1 });
    this.zRange = 4;      // 磁鐵中心從 −4 走到 +4（線圈半徑 = 1）
    this.trace = [];
  }
  set(k, v) { this[k] = v; this.trace = []; this.t = 0; this.refresh(); }
  z() { const span = 2 * this.zRange; return -this.zRange + ((this.t * this.speed) % span); }
  flux(z) { return (this.north ? 1 : -1) * dipoleFlux(z); }           // N 極朝線圈（領頭）時磁通量為正
  current(z) { return this.turns * (this.north ? 1 : -1) * inducedEmf(z, this.speed); } // 正 = 感應磁場朝右（前進方向）
  update() {
    const z = this.z();
    if (this.trace.length && z < this.trace[this.trace.length - 1][0]) this.trace = [];
    this.trace.push([z, this.flux(z), this.current(z)]);
  }
  render(ctx, W, H) {
    const c = this.c, z = this.z(), I = this.current(z);
    const top = 130, cy = 64, X = (zz) => 40 + ((zz + this.zRange) / (2 * this.zRange)) * (W - 80);
    // 線圈（畫成立起來的橢圓）
    const lx = X(0);
    ctx.strokeStyle = c.warn; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(lx, cy, 12, 46, 0, Math.PI / 2, (3 * Math.PI) / 2); ctx.stroke();
    // 磁鐵
    const mx = X(z), half = 46;
    const lead = this.north ? c.vPos : c.vNeg, tail = this.north ? c.vNeg : c.vPos;
    ctx.fillStyle = tail; ctx.fillRect(mx - half, cy - 12, half, 24);
    ctx.fillStyle = lead; ctx.fillRect(mx, cy - 12, half, 24);
    this.text(this.north ? 'N' : 'S', mx + half - 12, cy + 5, { size: 13, weight: 700, color: '#fff' });
    this.text(this.north ? 'S' : 'N', mx - half + 6, cy + 5, { size: 13, weight: 700, color: '#fff' });
    ctx.strokeStyle = c.warn; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(lx, cy, 12, 46, 0, -Math.PI / 2, Math.PI / 2); ctx.stroke();
    // 感應電流方向（從左邊看）與線圈對磁鐵的力
    const big = Math.abs(I) > 0.02;
    const dirText = !big ? '幾乎沒有感應電流' : I > 0 ? '從左邊看：順時針' : '從左邊看：逆時針';
    this.text(`感應電流：${dirText}`, 12, 18, { size: 13, weight: 700, color: c.text });
    if (big) {
      this.arrow(mx, cy - 22, mx - 34, cy - 22, { color: c.good, width: 3 }); // 力永遠向左（阻止向右的運動）
      this.text('線圈對磁鐵的力（阻止靠近、也阻止離開）', mx - 38, cy - 30, { size: 11, color: c.good, align: mx > W / 2 ? 'right' : 'left' });
    }
    this.arrow(W - 70, cy + 40, W - 30, cy + 40, { color: c.text2, width: 2 });
    this.text('磁鐵前進', W - 50, cy + 56, { size: 11, align: 'center' });
    // 兩張圖：Φ 和 I，對磁鐵位置作圖
    const plot = (y0, y1, idx, max, name, col) => {
      ctx.strokeStyle = c.plotGrid; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(X(-this.zRange), (y0 + y1) / 2); ctx.lineTo(X(this.zRange), (y0 + y1) / 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(lx, y0); ctx.lineTo(lx, y1); ctx.stroke();
      this.text(name, 8, y0 + 12, { size: 12, weight: 700, color: col });
      ctx.strokeStyle = col; ctx.lineWidth = 2.5;
      ctx.beginPath();
      this.trace.forEach(([zz, f, i], j) => { const v = [0, f, i][idx]; const y = (y0 + y1) / 2 - (v / max) * ((y1 - y0) / 2 - 4); j ? ctx.lineTo(X(zz), y) : ctx.moveTo(X(zz), y); });
      ctx.stroke();
    };
    const imax = 1.2 * Math.max(1, this.speed) * this.turns;
    plot(top, top + 100, 1, 1.1, '磁通量 Φ', c.accent);
    plot(top + 110, H - 6, 2, imax, '感應電流 I', c.bad);
    this.text('線圈位置', lx + 4, H - 8, { size: 11 });
  }
}
