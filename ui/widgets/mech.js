// ui/widgets/mech.js：P2 力與運動、萬有引力的動畫。每一格都由 sim/phys.js 的公式算出來。
//
// MotionLab ：分段等加速度的運動（汽車、起重機）。上面是物體和 v、a、合力 F 的箭頭，
//             下面是 v–t 圖：斜率 = 加速度、面積 = 位移。
// FallLab   ：兩顆球同時落下。沒有空氣阻力時一起落地（伽利略）；有阻力 F = bvᵝ 時重的較快，
//             而且速度最後會停在終端速度（mg = bvᵝ）。
// Friction  ：桌上的木塊被推：推力小於最大靜摩擦力時不動（靜摩擦力 = 推力），超過後滑動（動摩擦力固定）。
// Orbit     ：橢圓軌道用萬有引力數值積分（克卜勒第二定律：相同時間掃過相同面積）；
//             圓軌道比較兩顆衛星：越低越快、加速度越大、週期越短。

import { Anim } from './anim.js';
import { vtAt } from '../../sim/phys.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

export class MotionLab extends Anim {
  /**
   * @param points  v–t 圖的轉折點 [[t, v], ...]
   * @param opts.vertical  true：物體上下移動（起重機），正方向向上
   * @param opts.mass      質量（kg），用來算合力 F = ma
   */
  constructor(parent, { points, vertical = false, mass = 1000, label = '物體', height = 330 } = {}) {
    super(parent, { height, label: 'v–t 圖與物體的運動' });
    Object.assign(this, { points, vertical, mass, name: label, speed: 1 });
    this.tEnd = points[points.length - 1][0];
    this.vmax = Math.max(...points.map((p) => Math.abs(p[1]))) || 1;
    this.xEnd = vtAt(points, this.tEnd).x || 1;
    this.amax = Math.max(...points.slice(1).map((p, i) => Math.abs((p[1] - points[i][1]) / (p[0] - points[i][0])))) || 1;
    this.hold = 0;
  }

  now() { return this.t % (this.tEnd + 1.5); } // 停在終點 1.5 秒再重來
  state() { const t = Math.min(this.now(), this.tEnd); return { t, ...vtAt(this.points, t) }; }

  render(ctx, W, H) {
    const c = this.c;
    const s = this.state();
    const F = this.mass * s.a;
    // ── 上半：物體 ──
    if (!this.vertical) {
      const y = 92, x0 = 40, x1 = W - 40;
      ctx.strokeStyle = c.border; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x0 - 20, y + 18); ctx.lineTo(x1 + 20, y + 18); ctx.stroke();
      const X = x0 + (s.x / this.xEnd) * (x1 - x0);
      ctx.fillStyle = c.accent; ctx.fillRect(X - 22, y - 8, 44, 22);
      ctx.fillStyle = c.text2; ctx.beginPath(); ctx.arc(X - 12, y + 16, 5, 0, 7); ctx.arc(X + 12, y + 16, 5, 0, 7); ctx.fill();
      this.text(`位移 ${s.x.toFixed(1)} m`, W - 16, 18, { size: 12, align: 'right' });
      this._arrows(X, y - 22, s, F, 'h');
    } else {
      const x = 90, yb = 150, yt = 20;
      ctx.strokeStyle = c.border; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(x, yt - 10); ctx.lineTo(x, yb); ctx.stroke();
      const Y = yb - (s.x / this.xEnd) * (yb - yt - 10);
      ctx.fillStyle = c.accent; ctx.fillRect(x - 16, Y - 16, 32, 22);
      ctx.strokeStyle = c.text2; ctx.beginPath(); ctx.moveTo(x, yt - 10); ctx.lineTo(x, Y - 16); ctx.stroke();
      this.text(`高度 ${s.x.toFixed(1)} m`, W - 16, 18, { size: 12, align: 'right' });
      this._arrows(x + 70, Y - 5, s, F, 'v');
    }
    // ── 下半：v–t 圖 ──
    const gx0 = 50, gx1 = W - 16, gy0 = H - 28, gy1 = this.vertical ? 185 : 140;
    const TX = (t) => gx0 + (t / this.tEnd) * (gx1 - gx0);
    const VY = (v) => gy0 - (v / (this.vmax * 1.15)) * (gy0 - gy1);
    ctx.strokeStyle = c.plotGrid; ctx.lineWidth = 1;
    for (const p of this.points) { ctx.beginPath(); ctx.moveTo(TX(p[0]), gy1); ctx.lineTo(TX(p[0]), gy0); ctx.stroke(); }
    // 面積（位移）
    ctx.fillStyle = c.accent + '33';
    ctx.beginPath(); ctx.moveTo(TX(0), VY(0));
    const N = 120;
    for (let i = 0; i <= N; i++) { const t = (s.t * i) / N; ctx.lineTo(TX(t), VY(vtAt(this.points, t).v)); }
    ctx.lineTo(TX(s.t), VY(0)); ctx.closePath(); ctx.fill();
    // 折線
    ctx.strokeStyle = c.accent; ctx.lineWidth = 2.5;
    ctx.beginPath(); this.points.forEach(([t, v], i) => (i ? ctx.lineTo(TX(t), VY(v)) : ctx.moveTo(TX(t), VY(v)))); ctx.stroke();
    ctx.strokeStyle = c.text2; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(gx0, gy1 - 6); ctx.lineTo(gx0, gy0); ctx.lineTo(gx1, gy0); ctx.stroke();
    for (const p of this.points) this.text(String(p[0]), TX(p[0]), gy0 + 14, { size: 11, align: 'center' });
    this.text(`${this.vmax}`, gx0 - 6, VY(this.vmax) + 4, { size: 11, align: 'right' });
    this.text('v（m/s）', gx0 + 4, gy1 - 10, { size: 11 });
    this.text('t（s）', gx1, gy0 - 6, { size: 11, align: 'right' });
    ctx.fillStyle = c.bad; ctx.beginPath(); ctx.arc(TX(s.t), VY(s.v), 5, 0, 7); ctx.fill();
  }

  /** 速度 v（藍）、加速度 a（綠）、合力 F（紅）三個箭頭；方向才是重點，長度按比例。 */
  _arrows(x, y, s, F, dir) {
    const c = this.c, L = 46;
    const items = [['v', s.v / this.vmax, c.wave || c.accent], ['a', s.a / this.amax, c.good], ['F合', s.a / this.amax, c.bad]];
    items.forEach(([name, r, col], i) => {
      const len = r * L;
      if (dir === 'h') {
        const yy = y - i * 16;
        if (Math.abs(len) > 1) this.arrow(x, yy, x + len, yy, { color: col, width: 2.5, head: 7 });
        else { this.ctx.fillStyle = col; this.ctx.beginPath(); this.ctx.arc(x, yy, 3, 0, 7); this.ctx.fill(); }
        this.text(Math.abs(len) > 1 ? name : `${name}＝0`, x + (len >= 0 ? Math.max(len, 0) + 6 : len - 6), yy + 4, { size: 11, weight: 700, color: col, align: len >= 0 ? 'left' : 'right' });
      } else {
        const xx = x + i * 44;
        if (Math.abs(len) > 1) this.arrow(xx, y, xx, y - len, { color: col, width: 2.5, head: 7 });
        else { this.ctx.fillStyle = col; this.ctx.beginPath(); this.ctx.arc(xx, y, 3, 0, 7); this.ctx.fill(); }
        const ty = Math.abs(len) <= 1 ? y + 16 : len > 0 ? y - len - 8 : y - len + 16;
        this.text(Math.abs(len) > 1 ? name : `${name}＝0`, xx, ty, { size: 11, weight: 700, color: col, align: 'center' });
      }
    });
  }
}

export class FallLab extends Anim {
  /** 兩顆半徑相同的球：m1、m2（g），阻力 F = b·v^β。 */
  constructor(parent, { m1 = 1, m2 = 4, beta = 2, air = true, height = 300 } = {}) {
    super(parent, { height, label: '兩顆球同時落下的速度–時間' });
    Object.assign(this, { m1, m2, beta, air });
    this.reset();
  }
  set(k, v) { this[k] = v; this.reset(); }
  reset() {
    this.b = 0.0098 / Math.pow(8, this.beta); // 選 b 讓 1 g 的球終端速度剛好 8 m/s，畫面放得下
    this.balls = [this.m1, this.m2].map((m) => ({ m, v: 0, y: 0, trace: [] })); this.clock = 0; this.t = 0; this.refresh?.(); }
  terminal(mg) { return this.air ? Math.pow((mg / 1000) * 9.8 / this.b, 1 / this.beta) : Infinity; }

  update(dt) {
    const steps = 8, h = dt / steps;
    for (let k = 0; k < steps; k++) {
      this.clock += h;
      for (const b of this.balls) {
        const m = b.m / 1000, drag = this.air ? this.b * Math.pow(b.v, this.beta) : 0;
        const a = 9.8 - drag / m;
        b.v += a * h; b.y += b.v * h;
      }
    }
    for (const b of this.balls) b.trace.push([this.clock, b.v]);
    if (this.clock > 6) this.reset();
  }

  render(ctx, W, H) {
    const c = this.c, cols = [c.accent, c.bad];
    // 左：落下的球（畫面高度 = 前 6 秒無阻力的落距 176 m 的比例）
    const top = 20, bot = H - 20, yMax = 0.5 * 9.8 * 36;
    ctx.strokeStyle = c.border; ctx.beginPath(); ctx.moveTo(20, bot); ctx.lineTo(150, bot); ctx.stroke();
    this.balls.forEach((b, i) => {
      const y = top + Math.min(1, b.y / yMax) * (bot - top - 10);
      ctx.fillStyle = cols[i]; ctx.beginPath(); ctx.arc(55 + i * 60, y, 8, 0, 7); ctx.fill();
      this.text(`${b.m} g`, 55 + i * 60, top - 4, { size: 11, align: 'center', color: cols[i], weight: 700 });
    });
    // 右：v–t 圖
    const gx0 = 200, gx1 = W - 16, gy0 = H - 26, gy1 = 20, vTop = 36;
    const TX = (t) => gx0 + (t / 6) * (gx1 - gx0), VY = (v) => gy0 - (Math.min(v, vTop) / vTop) * (gy0 - gy1);
    ctx.strokeStyle = c.text2; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(gx0, gy1); ctx.lineTo(gx0, gy0); ctx.lineTo(gx1, gy0); ctx.stroke();
    for (const v of [8, 16, 24, 32]) this.text(String(v), gx0 - 6, VY(v) + 4, { size: 11, align: 'right' });
    for (const t of [0, 2, 4, 6]) this.text(String(t), TX(t), gy0 + 14, { size: 11, align: 'center' });
    this.text('v（m/s）', gx0 + 4, gy1 + 10, { size: 11 }); this.text('t（s）', gx1, gy0 - 6, { size: 11, align: 'right' });
    this.balls.forEach((b, i) => {
      ctx.strokeStyle = cols[i]; ctx.lineWidth = 2.5; ctx.setLineDash(i ? [6, 4] : []);
      ctx.beginPath(); b.trace.forEach(([t, v], j) => (j ? ctx.lineTo(TX(t), VY(v)) : ctx.moveTo(TX(t), VY(v)))); ctx.stroke();
      const vt = this.terminal(b.m);
      if (Number.isFinite(vt) && vt < vTop) {
        ctx.setLineDash([2, 4]); ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(gx0, VY(vt)); ctx.lineTo(gx1, VY(vt)); ctx.stroke();
      }
    });
    ctx.setLineDash([]);
  }
}

export class Friction extends Anim {
  /** 質量 m（kg）的木塊、靜摩擦係數 μs、動摩擦係數 μk；push 是推力（N）。 */
  constructor(parent, { m = 2, mus = 0.5, muk = 0.3, height = 220 } = {}) {
    super(parent, { height, label: '推木塊：靜摩擦力與動摩擦力' });
    Object.assign(this, { m, mus, muk, push: 0, v: 0, x: 0 });
  }
  N() { return this.m * 9.8; }
  forces() {
    const N = this.N(), fsMax = this.mus * N;
    if (this.v <= 1e-6 && this.push <= fsMax) return { f: this.push, kind: '靜摩擦力', net: 0, N };
    return { f: this.muk * N, kind: '動摩擦力', net: this.push - this.muk * N, N };
  }
  set(k, v) { this[k] = v; if (k === 'push' && v === 0) { this.v = 0; } this.refresh(); }
  update(dt) {
    const { net } = this.forces();
    this.v = Math.max(0, this.v + (net / this.m) * dt);
    this.x = (this.x + this.v * dt * 30) % 1;
  }
  render(ctx, W, H) {
    const c = this.c, { f, kind, N } = this.forces();
    const gy = H - 60, bx = 60 + this.x * (W - 220), bw = 90, bh = 56;
    ctx.fillStyle = c.surface2; ctx.fillRect(0, gy, W, 60);
    ctx.strokeStyle = c.text2; ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
    ctx.fillStyle = c.accent; ctx.fillRect(bx, gy - bh, bw, bh);
    const cx = bx + bw / 2, s = 2.2; // 每 1 N 畫 2.2 px
    this.arrow(bx - 4 - this.push * s, gy - bh / 2, bx - 4, gy - bh / 2, { color: c.text, width: 3 });
    this.text(`推力 ${this.push.toFixed(1)} N`, bx - 8 - this.push * s, gy - bh / 2 - 8, { size: 12, weight: 700, color: c.text });
    if (f > 0.05) this.arrow(cx, gy + 4, cx - f * s, gy + 4, { color: c.bad, width: 3 });
    this.text(`${kind} ${f.toFixed(1)} N`, cx, gy + 26, { size: 12, weight: 700, color: c.bad, align: 'center' });
    this.arrow(cx + 20, gy - bh, cx + 20, gy - bh - N * 1.2, { color: c.good, width: 2.5 });
    this.text(`正向力 ${N.toFixed(1)} N`, cx + 28, gy - bh - N * 1.2 + 10, { size: 12, color: c.good, weight: 700 });
    this.arrow(cx - 20, gy - bh / 2, cx - 20, gy - bh / 2 + N * 1.2, { color: c.text2, width: 2.5 });
    this.text(`重力 ${N.toFixed(1)} N`, cx - 28, gy - bh / 2 + N * 1.2, { size: 12, color: c.text2, align: 'right' });
  }
}

export class Orbit extends Anim {
  /**
   * mode 'ellipse'：單一行星，離心率 e，每隔固定時間畫一塊掃過的扇形（面積相等）。
   * mode 'circle' ：兩顆衛星，半徑比 ratio（外 / 內），角速度 ∝ r^(−3/2)。
   */
  constructor(parent, { mode = 'ellipse', e = 0.55, ratio = 3, height = 320 } = {}) {
    super(parent, { height, label: mode === 'ellipse' ? '橢圓軌道與等面積定律' : '兩顆圓軌道衛星的比較' });
    Object.assign(this, { mode, e, ratio });
    this.reset();
  }
  set(k, v) { this[k] = v; this.reset(); this.refresh(); }
  reset() {
    // 單位：GM = 1、半長軸 a = 1 → 週期 2π。從近日點出發。
    const a = 1, e = this.e;
    this.p = { x: a * (1 - e), y: 0 };
    this.v = { x: 0, y: Math.sqrt((1 + e) / (a * (1 - e))) };
    this.wedges = []; this.cur = [{ ...this.p }]; this.clock = 0; this.ang = [0, 0];
  }
  update(dt) {
    if (this.mode === 'circle') {
      const w1 = 1.2, w2 = w1 * Math.pow(this.ratio, -1.5);
      this.ang[0] += w1 * dt; this.ang[1] += w2 * dt; return;
    }
    const steps = 40, h = (dt * 1.1) / steps, slice = (2 * Math.PI) / 12; // 一圈分 12 塊
    for (let k = 0; k < steps; k++) {
      const r3 = Math.pow(Math.hypot(this.p.x, this.p.y), 3);
      this.v.x -= (this.p.x / r3) * h; this.v.y -= (this.p.y / r3) * h; // 半隱式歐拉（辛方法，軌道不會越跑越歪）
      this.p.x += this.v.x * h; this.p.y += this.v.y * h;
      this.clock += h;
      this.cur.push({ ...this.p });
      if (this.clock >= slice) {
        this.clock -= slice;
        this.wedges.push(this.cur); this.cur = [{ ...this.p }];
        if (this.wedges.length > 12) this.wedges.shift();
      }
    }
  }
  render(ctx, W, H) {
    const c = this.c;
    if (this.mode === 'circle') return this._circles(ctx, W, H);
    const e = this.e, a = 1, b = a * Math.sqrt(1 - e * e);
    const sc = Math.min((W - 40) / (2 * a), (H - 40) / (2 * b)) * 0.92;
    const cx = W / 2 + a * e * sc, cy = H / 2; // 太陽在焦點，橢圓中心在 (−ae, 0)
    const P = (q) => [cx + q.x * sc, cy - q.y * sc];
    ctx.strokeStyle = c.border; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(cx - a * e * sc, cy, a * sc, b * sc, 0, 0, 7); ctx.stroke();
    this.wedges.forEach((wd, i) => {
      ctx.fillStyle = i % 2 ? c.accent + '40' : c.good + '40';
      ctx.beginPath(); ctx.moveTo(cx, cy); for (const q of wd) ctx.lineTo(...P(q)); ctx.closePath(); ctx.fill();
    });
    ctx.fillStyle = c.warn; ctx.beginPath(); ctx.arc(cx, cy, 9, 0, 7); ctx.fill();
    const [px, py] = P(this.p);
    ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(px, py, 6, 0, 7); ctx.fill();
    const sp = Math.hypot(this.v.x, this.v.y);
    this.arrow(px, py, px + this.v.x * 28, py - this.v.y * 28, { color: c.accent, width: 2 });
    this.text(`速率 ${(sp).toFixed(2)}`, 12, 20, { size: 12 });
    this.text('每一塊扇形：相同時間掃過的面積', 12, H - 10, { size: 12 });
  }
  _circles(ctx, W, H) {
    const c = this.c, cx = W / 2, cy = H / 2;
    const R2 = Math.min(W, H) / 2 - 16, R1 = R2 / this.ratio;
    ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(cx, cy, Math.max(10, R1 * 0.55), 0, 7); ctx.fill();
    this.text('地球', cx, cy + 4, { size: 11, align: 'center', color: '#fff', weight: 700 });
    [[R1, this.ang[0], c.bad, '低軌道'], [R2, this.ang[1], c.good, '高軌道']].forEach(([R, th, col, name], i) => {
      ctx.strokeStyle = c.border; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      const x = cx + R * Math.cos(th), y = cy - R * Math.sin(th);
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fill();
      const v = 40 / Math.sqrt(R / R1), acc = 34 / Math.pow(R / R1, 2); // v ∝ r^−½、a ∝ r^−2（以低軌道為準）
      this.arrow(x, y, x - v * Math.sin(th), y - v * Math.cos(th), { color: col, width: 2 });
      this.arrow(x, y, x - acc * Math.cos(th), y + acc * Math.sin(th), { color: c.text2, width: 1.5, head: 6 });
      this.text(name, x + 8, y - 8, { size: 11, color: col, weight: 700 });
    });
    this.text('彩色箭頭 = 速度　灰色箭頭 = 加速度（指向地心）', 10, H - 8, { size: 11 });
  }
}
