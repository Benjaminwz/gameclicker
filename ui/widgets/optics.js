// ui/widgets/optics.js：P3-3 反射與折射。
//
// Huygens     ：惠更斯原理的作圖——波前上每一點都是新的小波源，子波的「包絡線」就是下一個波前。
// refraction  ：斜射到界面的平面波。用 Field（field.js）畫整個波場：
//               入射波 e^{i(kx·x + kz₁·y)}、反射波 r·e^{i(kx·x − kz₁·y)}、折射波 t·e^{i(kx·x + kz₂·y)}。
//               關鍵：沿著界面，三個波的相位必須一樣快地變化（kx 相同），否則界面兩邊對不起來——
//               k₁ sinθ₁ = k₂ sinθ₂，換成波速就是 sinθ₁/sinθ₂ = v₁/v₂。折射定律就是這樣「長」出來的。
//               r、t 用標量波的邊界條件（波和它的斜率在界面連續），全反射時 kz₂ 變成虛數 → 折射波衰減。
// Race        ：微粒說和波動說都能解釋「光進入水會偏向法線」，但對「水中光速」的預測相反。

import { Anim } from './anim.js';
import { Field, cx } from './field.js';
import { refractAngle, corpuscularSpeed, waveSpeedFromAngles } from '../../sim/waves.js';

const DEG = Math.PI / 180;

export class Huygens extends Anim {
  constructor(parent, { mode = 'plane', height = 300 } = {}) {
    super(parent, { height, label: '惠更斯原理：子波與包絡線' });
    this.mode = mode;
    this.v = 60;        // 像素/秒
    this.lam = 48;      // 一次往前畫一個波長
    this.gap = 40;      // 缺口寬（gap 模式）
    this.showWavelets = true;
  }

  set(k, v) { this[k] = v; this.t = 0; this.refresh(); }

  render(ctx, W, H) {
    const c = this.c;
    const T = this.lam / this.v;
    const k = Math.floor(this.t / T);      // 已經完成幾個波長
    const tau = this.t - k * T;            // 這一輪子波長了多久
    const r = this.v * tau;
    const midY = H / 2;
    ctx.lineWidth = 2;
    if (this.mode === 'plane') {
      const x0 = 40 + ((k * this.lam) % (W - 120));
      // 已經走過的波前（淡）
      ctx.strokeStyle = c.plotGrid;
      for (let x = x0 - this.lam; x > 30; x -= this.lam) { ctx.beginPath(); ctx.moveTo(x, 20); ctx.lineTo(x, H - 20); ctx.stroke(); }
      this._wavefrontWithWavelets(ctx, Array.from({ length: 9 }, (_, i) => [x0, 30 + (i * (H - 60)) / 8]), r, () => {
        ctx.moveTo(x0 + r, 20); ctx.lineTo(x0 + r, H - 20);
      });
      this.arrow(x0 + r + 8, midY, x0 + r + 40, midY, { color: c.accentInk });
    } else if (this.mode === 'circle') {
      const sx = 36, sy = midY;
      const R0 = 30 + ((k * this.lam) % (W - 140));
      ctx.fillStyle = c.wave2; ctx.beginPath(); ctx.arc(sx, sy, 6, 0, Math.PI * 2); ctx.fill();
      this.text('點波源', sx, sy + 22, { size: 11, align: 'center', color: c.wave2 });
      ctx.strokeStyle = c.plotGrid;
      for (let R = R0 - this.lam; R > 8; R -= this.lam) { ctx.beginPath(); ctx.arc(sx, sy, R, -1.1, 1.1); ctx.stroke(); }
      const pts = Array.from({ length: 9 }, (_, i) => { const a = -1.0 + (2.0 * i) / 8; return [sx + R0 * Math.cos(a), sy + R0 * Math.sin(a)]; });
      this._wavefrontWithWavelets(ctx, pts, r, () => { ctx.arc(sx, sy, R0 + r, -1.1, 1.1); }, () => { ctx.arc(sx, sy, R0, -1.1, 1.1); });
    } else {
      // 缺口：左邊是平面波，擋板中間開一個缺口，只有缺口上的點會發出子波
      const bx = W * 0.32, g = this.gap;
      ctx.fillStyle = c.text2;
      ctx.fillRect(bx - 3, 10, 6, midY - g / 2 - 10);
      ctx.fillRect(bx - 3, midY + g / 2, 6, H - 10 - (midY + g / 2));
      ctx.strokeStyle = c.wave; ctx.globalAlpha = 0.5;
      for (let x = bx - this.lam * 0.5 - ((this.t * this.v) % this.lam); x > 20; x -= this.lam) { ctx.beginPath(); ctx.moveTo(x, 20); ctx.lineTo(x, H - 20); ctx.stroke(); }
      ctx.globalAlpha = 1;
      const n = Math.max(2, Math.round(g / 10) + 1);
      const pts = Array.from({ length: n }, (_, i) => [bx, midY - g / 2 + (g * i) / (n - 1)]);
      // 缺口後面：每一個波前 = 缺口兩端之間的直線段 + 兩端的四分之一圓（所有子波的包絡）
      const travelled = (this.t * this.v) % this.lam;
      ctx.strokeStyle = c.wave; ctx.lineWidth = 2;
      for (let R = travelled; R < W; R += this.lam) {
        ctx.beginPath();
        ctx.arc(bx, midY - g / 2, R, -Math.PI / 2, 0);
        ctx.lineTo(bx + R, midY + g / 2);
        ctx.arc(bx, midY + g / 2, R, 0, Math.PI / 2);
        ctx.stroke();
      }
      if (this.showWavelets) {
        ctx.strokeStyle = c.wave3; ctx.lineWidth = 1; ctx.globalAlpha = 0.6;
        for (const [x, y] of pts) { ctx.beginPath(); ctx.arc(x, y, travelled + this.lam, -Math.PI / 2, Math.PI / 2); ctx.stroke(); }
        ctx.globalAlpha = 1;
      }
      this.text(`缺口 ${g} px ／ 波長 ${this.lam} px`, bx + 10, H - 8, { size: 12, color: c.text2 });
      this.text('缺口上的每一點都是新波源 → 波繞到擋板後面', bx + 10, 18, { size: 12, color: c.text2 });
      return;
    }
    this.text('紫色：子波（每一點發出的小圓）　藍色粗線：包絡線＝新的波前', 12, H - 6, { size: 12, color: c.text2 });
  }

  _wavefrontWithWavelets(ctx, pts, r, envelope, oldFront) {
    const c = this.c;
    ctx.strokeStyle = c.muted; ctx.lineWidth = 1.5;
    ctx.beginPath();
    if (oldFront) oldFront(); else { ctx.moveTo(pts[0][0], 20); ctx.lineTo(pts[0][0], this.H - 20); }
    ctx.stroke();
    if (this.showWavelets) {
      ctx.strokeStyle = c.wave3; ctx.lineWidth = 1;
      for (const [x, y] of pts) {
        ctx.beginPath(); ctx.arc(x, y, Math.max(0.5, r), 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = c.wave3; ctx.beginPath(); ctx.arc(x, y, 2.5, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.strokeStyle = c.wave; ctx.lineWidth = 3;
    ctx.beginPath(); envelope(); ctx.stroke();
  }
}

/** 斜射到界面的波場＋射線。n1、n2 是折射率（n = c/v），theta1 是入射角（度）。 */
export function refraction(parent, opts = {}) {
  const p = { theta1: 40, n1: 1.0, n2: 1.33, lam1: 34, showRefl: true, ...opts };
  let field;
  const geom = (f) => ({ yb: f.H * 0.5, xP: f.W * 0.5 }); // 界面在正中間，入射點在中央
  const waves = () => {
    const k1 = (2 * Math.PI) / p.lam1;
    const k2 = k1 * (p.n2 / p.n1);                 // 波速慢 → 波長短 → k 大
    const th = p.theta1 * DEG;
    const kx = k1 * Math.sin(th), kz1 = k1 * Math.cos(th);
    const prop = k2 > kx;
    const kz2 = prop ? [Math.sqrt(k2 * k2 - kx * kx), 0] : [0, Math.sqrt(kx * kx - k2 * k2)]; // 全反射：kz₂ = iκ
    const r = cx.div([kz1 - kz2[0], -kz2[1]], [kz1 + kz2[0], kz2[1]]);
    const t = [1 + r[0], r[1]];
    return { k1, k2, kx, kz1, kz2, r, t, prop };
  };
  let w = waves();
  const compute = (x, y, f) => {
    const { yb, xP } = geom(f);
    const X = x - xP, Y = y - yb;
    if (Y < 0) {
      let u = cx.exp(w.kx * X + w.kz1 * Y);
      if (p.showRefl) u = cx.add(u, cx.mul(w.r, cx.exp(w.kx * X - w.kz1 * Y)));
      return u;
    }
    // kz₂ = a + ib → e^{i(kx X + a Y)} e^{−b Y}
    return cx.mul(w.t, cx.exp(w.kx * X + w.kz2[0] * Y, Math.exp(-w.kz2[1] * Y)));
  };
  const overlay = (ctx, W, H, f) => {
    const c = f.c;
    const { yb, xP } = geom(f);
    const th1 = p.theta1 * DEG;
    const th2 = refractAngle(th1, 1 / p.n1, 1 / p.n2);
    ctx.fillStyle = c.surface2; ctx.globalAlpha = 0.25; ctx.fillRect(0, yb, W, H - yb); ctx.globalAlpha = 1;
    ctx.strokeStyle = c.text; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, yb); ctx.lineTo(W, yb); ctx.stroke();
    ctx.strokeStyle = c.text2; ctx.setLineDash([5, 4]); ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(xP, 8); ctx.lineTo(xP, H - 8); ctx.stroke(); ctx.setLineDash([]);
    f.text('法線', xP + 4, 18, { bg: true, size: 11, color: c.text2 });
    const L = Math.min(W, H) * 0.42;
    // 入射、反射、折射三條射線（射線和波前垂直）
    f.arrow(xP - L * Math.sin(th1), yb - L * Math.cos(th1), xP - 6 * Math.sin(th1), yb - 6 * Math.cos(th1), { color: c.text, width: 2.5 });
    f.arrow(xP, yb, xP + L * Math.sin(th1) * 0.8, yb - L * Math.cos(th1) * 0.8, { color: c.text2, width: 1.5 });
    if (th2 !== null) f.arrow(xP, yb, xP + L * Math.sin(th2), yb + L * Math.cos(th2), { color: c.text, width: 2.5 });
    // 角度弧
    ctx.strokeStyle = c.accentInk; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(xP, yb, 34, -Math.PI / 2 - th1, -Math.PI / 2); ctx.stroke();
    f.text(`θ₁ = ${p.theta1.toFixed(0)}°`, xP - 40, yb - 40, { bg: true, size: 13, weight: 700, color: c.accentInk, align: 'right' });
    if (th2 !== null) {
      ctx.beginPath(); ctx.arc(xP, yb, 34, Math.PI / 2 - th2, Math.PI / 2); ctx.stroke();
      f.text(`θ₂ = ${(th2 / DEG).toFixed(1)}°`, xP + 40, yb + 50, { bg: true, size: 13, weight: 700, color: c.accentInk });
    } else f.text('全反射：沒有折射波（延伸）', xP + 12, yb + 40, { bg: true, size: 13, weight: 700, color: c.warn });
    f.text(`介質 1　n₁ = ${p.n1.toFixed(2)}　v₁ = c/${p.n1.toFixed(2)}`, 10, yb - 10, { bg: true, size: 12, color: c.text, weight: 600 });
    f.text(`介質 2　n₂ = ${p.n2.toFixed(2)}　v₂ = c/${p.n2.toFixed(2)}`, 10, yb + 20, { bg: true, size: 12, color: c.text, weight: 600 });
  };
  field = new Field(parent, { compute, overlay, height: opts.height ?? 340, cell: 3, period: 1.6, label: '斜射到界面的波：入射、反射、折射' });
  const api = {
    field,
    get p() { return p; },
    set(k, v) { p[k] = v; w = waves(); field.recompute(); },
    theta2() { return refractAngle(p.theta1 * DEG, 1 / p.n1, 1 / p.n2); },
    reflectance() { return Math.hypot(...w.r) ** 2; },
    destroy() { field.destroy(); },
  };
  return api;
}

/** 微粒說 vs 波動說：兩條一樣長的跑道（空氣、水），比誰先到。 */
export class Race extends Anim {
  constructor(parent, { n = 1.33, theta1 = 45, height = 300 } = {}) {
    super(parent, { height, label: '光在空氣與水中的速度：微粒說與波動說的預測' });
    this.n = n; this.theta1 = theta1;
    this.model = 'particle';
    this.showExp = false;
  }

  set(k, v) { this[k] = v; this.t = 0; this.refresh(); }

  speeds() {
    const th1 = this.theta1 * DEG;
    const th2 = refractAngle(th1, 1, 1 / this.n); // 實驗看到的折射角（兩個理論都同意）
    return {
      th2,
      particle: corpuscularSpeed(th1, th2, 1), // 以空氣中的光速為 1
      wave: waveSpeedFromAngles(th1, th2, 1),
    };
  }

  render(ctx, W, H) {
    const c = this.c;
    const s = this.speeds();
    const vWater = this.model === 'particle' ? s.particle : s.wave;
    const left = 110, right = W - 20, len = right - left;
    const lane = (y, label, v, color, tag) => {
      ctx.fillStyle = c.surface2; ctx.fillRect(left, y - 14, len, 28);
      this.text(label, left - 8, y + 4, { size: 13, align: 'right', weight: 600, color: c.text });
      const period = 2.4; // 空氣中跑完一趟 2.4 秒
      const x = left + ((this.t * v / period) % 1.25) * len;
      if (x <= right) {
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.fill();
      }
      this.text(tag, right, y - 18, { size: 11, align: 'right', color });
    };
    this.text(this.model === 'particle' ? '微粒說（牛頓）的預測' : '波動說（惠更斯）的預測', 12, 20, { size: 14, weight: 700, color: c.text });
    lane(52, '空氣', 1, c.wave, 'v = c（以空氣中的光速為準）');
    lane(98, '水', vWater, this.model === 'particle' ? c.wave2 : c.wave, `預測 v = ${vWater.toFixed(2)} c　→　${vWater > 1 ? '比空氣快' : '比空氣慢'}`);
    if (this.showExp) {
      lane(144, '實驗（水）', s.wave, c.good, `傅科 1850：水中比較慢（約 ${s.wave.toFixed(2)} c）`);
      this.text(this.model === 'particle' ? '✗ 微粒說的預測和實驗不符' : '✓ 波動說的預測和實驗相符', 12, 184, { size: 14, weight: 700, color: this.model === 'particle' ? c.bad : c.good });
    }
    // 下半：界面上的速度分解
    // 圖放左邊、說明文字放右邊（窄螢幕時文字才不會超出畫面）
    const by = H - 70, bx = Math.min(W * 0.5, 130);
    ctx.strokeStyle = c.text; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(bx - 110, by); ctx.lineTo(bx + 110, by); ctx.stroke();
    this.text('空氣', bx - 110, by - 6, { size: 11, color: c.muted });
    this.text('水', bx - 110, by + 16, { size: 11, color: c.muted });
    const th1 = this.theta1 * DEG, sc = 50;
    this.arrow(bx - sc * Math.sin(th1), by - sc * Math.cos(th1), bx, by, { color: c.wave, width: 2 });
    const v2 = vWater * sc;
    this.arrow(bx, by, bx + v2 * Math.sin(s.th2), by + v2 * Math.cos(s.th2), { color: this.model === 'particle' ? c.wave2 : c.wave, width: 2 });
    const tx = bx + 120;
    this.text(`折射角都是 ${(s.th2 / DEG).toFixed(1)}°`, tx, by - 8, { size: 12, color: c.text, weight: 600 });
    this.text('（兩個理論都能解釋偏向法線）', tx, by + 8, { size: 11, color: c.text2 });
    this.text(this.model === 'particle' ? '微粒說：水「吸引」光粒子' : '波動說：波前在水中走得慢', tx, by + 28, { size: 11, color: c.text2 });
    this.text(this.model === 'particle' ? '→ 垂直分量變大 → 速度變大' : '→ 波前轉彎，速度變小', tx, by + 44, { size: 11, color: c.text2 });
  }
}
