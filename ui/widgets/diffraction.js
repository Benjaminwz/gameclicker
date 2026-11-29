// ui/widgets/diffraction.js：P3-5 繞射。
//
// slit   ：平面波打到有缺口的擋板。缺口後面的波 = 把缺口上 N 個點當成新波源、子波加起來（惠更斯原理，
//          sim/waves.js 的 slitField）。缺口左邊畫入射的平面波（擋板的反射波省略，畫面才看得清楚）。
// Doorway：一扇 0.9 m 寬的門，不同的波從左邊來，右邊散開的角度用「第一暗紋」a sinθ = λ 當指標。

import { Anim } from './anim.js';
import { Field, cx } from './field.js';
import { slitField, firstMinAngle, V_SOUND, C } from '../../sim/waves.js';

const PX_PER_CM = 12;
const DEG = Math.PI / 180;

/** 單狹縫水波槽。opts：lamCm、aCm */
export function slit(parent, opts = {}) {
  const p = { lamCm: 2.5, aCm: 3, ...opts };
  let norm = 1;
  const geom = (f) => ({ bx: f.W * 0.22, my: f.H / 2 });
  const params = () => {
    const lam = p.lamCm * PX_PER_CM, a = p.aCm * PX_PER_CM, k = (2 * Math.PI) / lam;
    const N = Math.max(8, Math.min(48, Math.ceil(a / (lam / 5)) + 1)); // 子波源間距 ≤ λ/5，才算得準
    return { lam, a, k, N };
  };
  let q = params();
  const setNorm = () => {
    // 讓缺口正後方一個波長處的振幅 ≈ 入射波（顏色才比較好比較）
    const u = slitField(q.lam, 0, q);
    norm = 1 / Math.hypot(u[0], u[1]);
  };
  setNorm();
  const compute = (x, y, f) => {
    const { bx, my } = geom(f);
    const X = x - bx, Y = y - my;
    if (Math.abs(X) < 4) return Math.abs(Y) < q.a / 2 ? cx.exp(q.k * X) : null; // 擋板（null = 牆）
    if (X < 0) return cx.exp(q.k * X);                                          // 入射的平面波
    return cx.scale(slitField(X, Y, q), norm);                                   // 缺口上的子波加起來
  };
  const overlay = (ctx, W, H, f) => {
    const c = f.c;
    const { bx, my } = geom(f);
    const th = firstMinAngle(q.lam, q.a);
    ctx.strokeStyle = c.text; ctx.setLineDash([6, 4]); ctx.lineWidth = 1.5;
    if (th !== null) {
      const L = W;
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(bx, my); ctx.lineTo(bx + L * Math.cos(th), my + s * L * Math.sin(th)); ctx.stroke(); }
    }
    ctx.setLineDash([]);
    f.text(`缺口 a = ${p.aCm.toFixed(1)} cm、波長 λ = ${p.lamCm.toFixed(1)} cm、λ/a = ${(p.lamCm / p.aCm).toFixed(2)}`, 10, 18, { bg: true, size: 12, weight: 600, color: c.text });
    f.text(th === null ? 'λ ≥ a：沒有暗紋，波整個散開成半圓' : `虛線：第一暗紋 a sinθ = λ，θ = ${(th / DEG).toFixed(0)}°`, 10, H - 8, { bg: true, size: 12, color: c.text2 });
  };
  const field = new Field(parent, { compute, overlay, height: opts.height ?? 340, cell: 3, period: 1.3, label: '單狹縫繞射的水波槽' });
  return {
    field,
    get p() { return p; },
    set(k, v) { p[k] = v; q = params(); setNorm(); field.recompute(); },
    angle() { return firstMinAngle(p.lamCm, p.aCm); },
    destroy() { field.destroy(); },
  };
}

/** 各種波遇到同一扇門。 */
export const DOOR_WAVES = {
  voice: { name: '聲音', lambda: (f) => V_SOUND / f },
  light: { name: '可見光（綠，550 nm）', lambda: () => 550e-9 },
  wifi: { name: 'Wi-Fi（2.4 GHz）', lambda: () => C / 2.4e9 },
  fm: { name: 'FM 廣播（100 MHz）', lambda: () => C / 100e6 },
  am: { name: 'AM 廣播（1 MHz）', lambda: () => C / 1e6 },
};

export class Doorway extends Anim {
  constructor(parent, opts = {}) {
    super(parent, { height: opts.height ?? 300, label: '波通過門口後散開的角度', still: true });
    this.kind = opts.kind ?? 'voice';
    this.f = opts.f ?? 500;
    this.a = 0.9;
  }

  get lambda() { return DOOR_WAVES[this.kind].lambda(this.f); }
  set(k, v) { this[k] = v; this.refresh(); }

  render(ctx, W, H) {
    const c = this.c;
    const lam = this.lambda, a = this.a;
    const th = firstMinAngle(lam, a);
    const wx = W * 0.34, my = H / 2, door = 70; // 門在畫面上 70 px（不按比例：波長差了好幾個數量級，只能看角度）
    // 房間的牆
    ctx.fillStyle = c.text2;
    ctx.fillRect(wx - 5, 10, 10, my - door / 2 - 10);
    ctx.fillRect(wx - 5, my + door / 2, 10, H - 10 - (my + door / 2));
    this.text('牆', wx - 10, 26, { size: 11, align: 'right' });
    this.text(`門寬 ${a} m`, wx + 10, my - door / 2 - 6, { size: 11, color: c.text2 });
    // 左邊來的波（示意）
    ctx.strokeStyle = c.wave; ctx.lineWidth = 1.5;
    for (let x = 30; x < wx - 10; x += 22) { ctx.beginPath(); ctx.moveTo(x, my - 60); ctx.lineTo(x, my + 60); ctx.stroke(); }
    this.arrow(30, my, wx - 16, my, { color: c.wave, width: 2 });
    // 散開的扇形：第一暗紋以內是主要的亮區
    const R = W - wx - 20;
    const half = th === null ? Math.PI / 2 : th;
    ctx.fillStyle = c.wave; ctx.globalAlpha = 0.18;
    ctx.beginPath(); ctx.moveTo(wx + 5, my - door / 2); ctx.arc(wx + 5, my, R, -half, half); ctx.lineTo(wx + 5, my + door / 2); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = c.wave; ctx.lineWidth = 2;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(wx + 5, my); ctx.lineTo(wx + 5 + R * Math.cos(half), my + s * R * Math.sin(half)); ctx.stroke(); }
    // 躲在門旁邊的人（偏離門口方向 60°）
    const ang = 60 * DEG, pr = Math.min(R * 0.6, 150, (my - 40) / Math.sin(ang)); // 不要超出畫面上緣
    const px = wx + 5 + pr * Math.cos(ang), py = my - pr * Math.sin(ang);
    const reach = th === null || th >= ang;
    ctx.fillStyle = reach ? c.good : c.muted;
    ctx.beginPath(); ctx.arc(px, py, 9, 0, Math.PI * 2); ctx.fill();
    this.text(reach ? '收得到（在散開的範圍內）' : '幾乎收不到', px + 14, py + 4, { size: 12, weight: 700, color: reach ? c.good : c.muted });
    this.text('門邊的人（偏 60°）', px + 14, py - 12, { size: 11, color: c.text2 });
    this.text(th === null ? 'λ ≥ 門寬：波散成半圓，繞射非常明顯' : `散開的半角 θ（a sinθ = λ）= ${th / DEG < 0.01 ? (th / DEG).toExponential(1) : (th / DEG).toFixed(1)}°`, wx + 14, H - 10, { size: 13, weight: 700, color: c.text });
  }
}
