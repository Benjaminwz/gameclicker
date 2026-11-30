// ui/labroom.js：實驗室。
//
// 化學反應台：實驗桌上有三個燒杯。從藥品架倒（或直接拖曳）藥品進去、一份或一滴、在燒杯之間互倒、加熱、用工具檢驗。
// 要不要反應、產生什麼，全部由 content/labroom/data.js 的規則決定（fireRules）；這裡只負責「照規則演出」：
// 溶液顏色由藥品顏色、規則的 tint、指示劑在算出來的 pH 下的顏色合成；氣泡、沉澱、析出物、溫度都是狀態的函數。
// 「神秘溶液挑戰」：四瓶沒標籤的溶液，只能靠觀察分辨；挑戰時不顯示物質名稱、pH 數字與圖鑑卡。
// 物理、生物、地科的實驗台在 ui/stations.js。發現與完成都存在 state.lab.found（跨裝置同步）。

import { REAGENTS, SHELVES, RULES, TESTS, FLAMES, MISSIONS, ALL_CARDS, MYSTERY, RULE_BY_ID, missionDone, missionProgress, beakerPH, fireRules, observe, dexOf, volumeOf } from '../content/labroom/data.js';
import { INDICATORS, indicatorColor } from './widgets/lab.js';
import { Anim } from './widgets/anim.js';
import { el } from './dom.js';
import { STATIONS, SUBJECTS, STATION_MISSIONS } from '../content/labroom/stations.js';
import { openStation } from './stations.js';
import { ICONS } from './labicons.js';
import { sfx } from './sfx.js';

const IND = Object.fromEntries(INDICATORS.map((i) => [i.id, i]));
const SUB = { 0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉' };
const pretty = (f) => f.replace(/(?<=[A-Za-z)])(\d+)/g, (d) => [...d].map((c) => SUB[c]).join(''));
const GASES = ['H2', 'O2', 'CO2', 'NH3'];
/** 方程式文字：係數 1 不寫，產生的氣體加 ↑。 */
export function eqText(eq) {
  if (!Array.isArray(eq)) return '';
  const side = (s) => s.map(([n, f]) => `${n === 1 ? '' : n}${pretty(f)}${GASES.includes(f) && s === eq[1] ? '↑' : ''}`).join(' + ');
  return `${side(eq[0])} → ${side(eq[1])}`;
}
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const rgba = (c, a = 1) => `rgba(${c.map(Math.round).join(',')},${a})`;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const fmt = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(1));
const NAMES = ['A', 'B', 'C'];
const MARK = ['①', '②', '③', '④'];
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

// ── 一個燒杯的狀態 ───────────────────────────────────────────────
class Vessel {
  constructor(name) { this.name = name; this.reset(); }
  reset() {
    // prov：由反應「產生」的份數（例如唾液把澱粉分解出的醣），顯示內容物時要扣掉；alias：挑戰時顯示成 ①②③④
    Object.assign(this, { counts: {}, prov: {}, alias: {}, reacted: new Set(), consumed: new Set(), tint: null, deposits: {}, shrink: {}, gas: null, gasUntil: -1, fast: false, dT: 0, heat: false, tree: false, bub: [], flakes: [], steam: [], wob: 0 });
  }
  pH() { return beakerPH(this.counts, this.reacted); }
  volume() { return volumeOf(this.counts); }
  solids() { return Object.keys(this.counts).filter((id) => REAGENTS[id].solid && this.counts[id] > 0); }
  temp() { return 25 + this.dT + (this.heat ? 45 : 0); }
  empty() { return !Object.values(this.counts).some((n) => n > 0); }
  gasActive(t) { return !!this.gas && t < this.gasUntil; }
  liquidColor() {
    const parts = [];
    for (const [id, n] of Object.entries(this.counts)) { const r = REAGENTS[id]; if (n > 0 && r.color && !this.consumed.has(id)) parts.push(r.color); }
    let c = parts.length ? parts.reduce((a, b) => a.map((v, i) => v + b[i]), [0, 0, 0]).map((v) => v / parts.length) : [200, 222, 240];
    let alpha = parts.length ? 0.72 : 0.32;
    if (this.tint) { c = mix(c, this.tint, 0.85); alpha = Math.max(alpha, 0.8); }
    const p = this.pH();
    for (const id of ['btb', 'pp']) if (this.counts[id]) {
      const ic = indicatorColor(IND[id], p);
      if (ic.color) { c = mix(c, ic.color, 0.8 * (ic.alpha ?? 1)); alpha = Math.max(alpha, 0.35 + 0.5 * (ic.alpha ?? 1)); }
    }
    return [c, alpha];
  }
  addPrecip(color, sparkle, slight) {
    for (let i = 0; i < (slight ? 22 : 60); i++) this.flakes.push({ x: 0.08 + Math.random() * 0.84, y: Math.random() * 0.4, v: 0.08 + Math.random() * 0.14, floor: 0.9 + Math.random() * 0.09, c: color, p: Math.random() * 6, s: sparkle });
    if (this.flakes.length > 240) this.flakes.splice(0, this.flakes.length - 240);
  }
  update(dt, t) {
    const active = this.gasActive(t);
    if (active && Math.random() < dt * (this.fast ? 55 : 16)) this.bub.push({ x: 0.12 + Math.random() * 0.76, y: 0, r: 1.5 + Math.random() * 2.6 });
    for (const b of this.bub) b.y += dt * (0.45 + b.r * 0.08);
    this.bub = this.bub.filter((b) => b.y < 1);
    for (const f of this.flakes) f.y = Math.min(f.floor, f.y + dt * f.v);
    for (const s of Object.keys(this.shrink)) if (active) this.shrink[s] = Math.max(0.3, this.shrink[s] - dt * (this.fast ? 0.06 : 0.015));
    this.dT *= Math.exp(-dt / 90); // 熱量慢慢散到空氣中
    if (this.temp() > 55 && Math.random() < dt * 7) this.steam.push({ x: 0.25 + Math.random() * 0.5, y: 0, life: 1, p: Math.random() * 6 });
    for (const s of this.steam) { s.y += dt * 0.55; s.life -= dt * 0.6; }
    this.steam = this.steam.filter((s) => s.life > 0);
    this.wob = active ? (this.fast ? 2.4 : 1) : 0;
  }
}

// ── 實驗桌（三個燒杯畫在同一張畫布上） ───────────────────────────
class Bench extends Anim {
  constructor(parent) {
    super(parent, { height: 380, label: '實驗桌上的三個燒杯' });
    Object.assign(this, { vessels: NAMES.map((n) => new Vessel(n)), active: 0, burst: [], flame: null, hidePH: false, dropHover: null });
    this.canvas.style.cursor = 'pointer';
    this.canvas.addEventListener('click', (e) => this.onPick?.(this.indexAt(e)));
    this.canvas.addEventListener('dragover', (e) => { e.preventDefault(); const i = this.indexAt(e); if (i !== this.dropHover) { this.dropHover = i; this.refresh(); } });
    this.canvas.addEventListener('dragleave', () => { this.dropHover = null; this.refresh(); });
    this.canvas.addEventListener('drop', (e) => { e.preventDefault(); const key = e.dataTransfer.getData('text/plain'); const i = this.indexAt(e); this.dropHover = null; if (key) this.onDrop?.(i, key); });
  }
  indexAt(e) { const r = this.canvas.getBoundingClientRect(); return clamp(Math.floor(((e.clientX - r.left) / r.width) * 3), 0, 2); }
  slot(i) {
    const sw = this.W / 3, bw = Math.min(122, sw * 0.66), bh = Math.min(170, this.H - 190), cx = sw * (i + 0.5), bottom = this.H - 104;
    return { cx, bw, bh, bx: cx - bw / 2, by: bottom - bh, bottom };
  }
  confetti(i = this.active) {
    const { cx, by } = this.slot(i), cols = ['#f0b429', '#2a78d6', '#e34948', '#1baf7a', '#9085e9'];
    for (let k = 0; k < 70; k++) this.burst.push({ x: cx, y: by, vx: (Math.random() - 0.5) * 380, vy: -80 - Math.random() * 280, a: Math.random() * 6, va: (Math.random() - 0.5) * 12, life: 1.6, c: cols[k % 5] });
    this.play();
  }
  update(dt) {
    for (const v of this.vessels) v.update(dt, this.t);
    for (const p of this.burst) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; p.a += p.va * dt; p.life -= dt; }
    this.burst = this.burst.filter((p) => p.life > 0);
    if (this.flame && this.t > this.flame.until) this.flame = null;
  }
  glass(ctx, s, lip = true) {
    const { bx, by, bw, bh } = s, r = 13;
    ctx.beginPath();
    if (lip) { ctx.moveTo(bx - 7, by - 2); ctx.quadraticCurveTo(bx, by, bx, by + 9); } else ctx.moveTo(bx, by + 6);
    ctx.lineTo(bx, by + bh - r); ctx.quadraticCurveTo(bx, by + bh, bx + r, by + bh); ctx.lineTo(bx + bw - r, by + bh); ctx.quadraticCurveTo(bx + bw, by + bh, bx + bw, by + bh - r);
    if (lip) { ctx.lineTo(bx + bw, by + 4); ctx.lineTo(bx + bw + 3, by - 1); } else ctx.lineTo(bx + bw, by + 6);
    if (!lip) ctx.closePath();
  }
  pill(text, x, y, { fill = this.c.surface2, color = this.c.text, size = 11 } = {}) {
    const ctx = this.ctx; ctx.font = this.font(size, 600);
    const w = ctx.measureText(text).width + 14;
    ctx.fillStyle = fill; rr(ctx, x - w / 2, y - size, w, size + 8, (size + 8) / 2); ctx.fill();
    this.text(text, x, y + 2, { size, weight: 600, align: 'center', color });
  }
  render(ctx, W, H) {
    const c = this.c, benchY = H - 64;
    // 牆面磁磚與實驗桌
    ctx.strokeStyle = c.border; ctx.globalAlpha = 0.45; ctx.lineWidth = 1;
    for (let y = 30; y < benchY; y += 34) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    for (let x = 22; x < W; x += 52) for (let y = 30; y < benchY; y += 68) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 34); ctx.moveTo(x + 26, y + 34); ctx.lineTo(x + 26, Math.min(benchY, y + 68)); ctx.stroke(); }
    ctx.globalAlpha = 1;
    const g = ctx.createLinearGradient(0, benchY, 0, H);
    g.addColorStop(0, '#cfac7c'); g.addColorStop(0.1, '#b98f5d'); g.addColorStop(1, '#7f5c39');
    ctx.fillStyle = g; ctx.fillRect(0, benchY, W, H - benchY);
    ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.fillRect(0, benchY, W, 2);
    this.vessels.forEach((v, i) => this.drawVessel(ctx, v, i, benchY));
    if (this.flame) {
      const f = this.flame, { cx, by } = this.slot(f.i), fy = by - 44;
      const grd = ctx.createRadialGradient(cx, fy, 2, cx, fy, 30 * f.size);
      grd.addColorStop(0, rgba(mix(f.color, [255, 255, 255], 0.5), 0.95)); grd.addColorStop(1, rgba(f.color, 0));
      ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(cx, fy, 30 * f.size, 0, 7); ctx.fill();
      ctx.fillStyle = rgba(f.color, 0.9); ctx.beginPath(); ctx.moveTo(cx - 12, fy + 16); ctx.quadraticCurveTo(cx + Math.sin(this.t * 30) * 4, fy - 26 * f.size, cx + 12, fy + 16); ctx.fill();
      if (f.text) this.pill(f.text, cx, fy - 30 * f.size - 4, { fill: c.text, color: c.plotBg, size: 13 });
    }
    for (const p of this.burst) { ctx.save(); ctx.globalAlpha = clamp(p.life, 0, 1); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.c; ctx.fillRect(-4, -2, 8, 4); ctx.restore(); }
  }
  drawVessel(ctx, v, i, benchY) {
    const c = this.c, s = this.slot(i), { cx, bw, bh, bx, by, bottom } = s, t = this.t, act = i === this.active;
    // 三腳架、陶瓷纖維網
    ctx.strokeStyle = '#70757e'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(bx + 4, bottom + 4); ctx.lineTo(bx - 10, benchY); ctx.moveTo(bx + bw - 4, bottom + 4); ctx.lineTo(bx + bw + 10, benchY); ctx.stroke();
    ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.moveTo(cx, bottom + 4); ctx.lineTo(cx, benchY - 2); ctx.stroke(); ctx.globalAlpha = 1;
    ctx.fillStyle = '#8d939b'; ctx.fillRect(bx - 12, bottom + 1, bw + 24, 4);
    ctx.fillStyle = '#e9e3d6'; ctx.beginPath(); ctx.ellipse(cx, bottom + 3, bw * 0.3, 2.2, 0, 0, 7); ctx.fill();
    // 本生燈
    if (v.heat) {
      ctx.fillStyle = '#5c636c'; rr(ctx, cx - 7, benchY - 30, 14, 30, 3); ctx.fill();
      ctx.fillStyle = '#454b53'; ctx.beginPath(); ctx.ellipse(cx, benchY - 1, 15, 4, 0, 0, 7); ctx.fill();
      const top = benchY - 30, fl = (bottom + 6) - top, k = 1 + Math.sin(t * 23) * 0.06;
      ctx.fillStyle = 'rgba(70,130,255,0.55)'; ctx.beginPath(); ctx.moveTo(cx - 8, top); ctx.quadraticCurveTo(cx, top + fl * k * 1.25, cx + 8, top); ctx.fill();
      ctx.fillStyle = 'rgba(150,200,255,0.85)'; ctx.beginPath(); ctx.moveTo(cx - 4, top); ctx.quadraticCurveTo(cx, top + fl * 0.6 * k, cx + 4, top); ctx.fill();
    }
    // 選取或拖曳中的光暈
    if (act || this.dropHover === i) { ctx.save(); ctx.shadowColor = c.accent; ctx.shadowBlur = 16; ctx.strokeStyle = c.accent; ctx.lineWidth = 3.5; this.glass(ctx, s); ctx.stroke(); ctx.restore(); }
    // 燒杯裡面（液體、沉澱、氣泡、固體），裁切在杯子內
    const vol = v.volume(), level = vol > 0 ? Math.min(0.88, 0.1 + vol * 0.075) : 0, ly = bottom - (bh - 12) * level;
    ctx.save(); this.glass(ctx, s, false); ctx.clip();
    const surf = (x) => ly + Math.sin(x * 0.13 + t * 9) * v.wob;
    if (vol > 0) {
      const [col, a] = v.liquidColor();
      const lg = ctx.createLinearGradient(0, ly, 0, bottom);
      lg.addColorStop(0, rgba(mix(col, [255, 255, 255], 0.22), a * 0.85)); lg.addColorStop(1, rgba(mix(col, [0, 0, 0], 0.1), Math.min(1, a + 0.12)));
      ctx.fillStyle = lg; ctx.beginPath(); ctx.moveTo(bx, bottom + 2);
      for (let x = bx; x <= bx + bw + 4; x += 4) ctx.lineTo(x, surf(x));
      ctx.lineTo(bx + bw, bottom + 2); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1.4; ctx.beginPath();
      for (let x = bx; x <= bx + bw + 4; x += 4) x === bx ? ctx.moveTo(x, surf(x)) : ctx.lineTo(x, surf(x));
      ctx.stroke();
    }
    // 沉澱：還在沉的是顆粒，沉到底的堆成一層
    const settled = {};
    for (const f of v.flakes) {
      const x = bx + 5 + f.x * (bw - 10), y = vol > 0 ? ly + f.y * (bottom - ly - 4) : bottom - 4;
      if (f.y >= f.floor - 1e-6) { const k = f.c.join(','); settled[k] = (settled[k] ?? 0) + 1; }
      ctx.fillStyle = rgba(f.c, 0.95); ctx.fillRect(x, y, f.s ? 3 : 3.5, f.s ? 3 : 3.5);
      if (f.s && Math.sin(t * 6 + f.p) > 0.8) { ctx.fillStyle = '#fff6c0'; ctx.fillRect(x - 1, y - 1, 2, 2); }
    }
    let heap = 0;
    for (const [k, n] of Object.entries(settled)) { const h = Math.min(16, n * 0.12); ctx.fillStyle = `rgba(${k},0.85)`; ctx.beginPath(); ctx.ellipse(cx, bottom - heap, bw * 0.46, h, 0, Math.PI, 0); ctx.fill(); heap += h * 0.6; }
    // 氣泡
    for (const b of v.bub) { const x = bx + b.x * bw, y = bottom - 6 - b.y * (bottom - ly - 6); if (y > ly + 2) { ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.arc(x, y, b.r, 0, 7); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillRect(x - b.r * 0.4, y - b.r * 0.5, 1.2, 1.2); } }
    // 固體
    const sol = v.solids();
    sol.forEach((id, k) => this.drawSolid(ctx, v, id, sol.length === 1 ? cx : bx + bw * (0.27 + (0.46 * k) / (sol.length - 1)), bottom, ly, bh, vol > 0));
    ctx.restore();
    // 玻璃：反光與刻度
    ctx.save(); this.glass(ctx, s);
    const gg = ctx.createLinearGradient(bx, 0, bx + bw, 0);
    gg.addColorStop(0, 'rgba(255,255,255,0.24)'); gg.addColorStop(0.3, 'rgba(255,255,255,0.03)'); gg.addColorStop(0.82, 'rgba(255,255,255,0.08)'); gg.addColorStop(1, 'rgba(255,255,255,0.26)');
    ctx.fillStyle = gg; ctx.fill(); ctx.strokeStyle = c.text2; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; rr(ctx, bx + 7, by + 16, 4, bh - 36, 2); ctx.fill();
    ctx.strokeStyle = c.text2; ctx.globalAlpha = 0.55; ctx.lineWidth = 1;
    for (let q = 1; q <= 4; q++) { const y = bottom - (q * (bh - 12)) / 5; ctx.beginPath(); ctx.moveTo(bx + bw - (q % 2 ? 9 : 15), y); ctx.lineTo(bx + bw - 3, y); ctx.stroke(); }
    ctx.globalAlpha = 1;
    // 蒸氣、逸出的氣體
    for (const st of v.steam) { ctx.fillStyle = `rgba(225,232,240,${(0.38 * st.life).toFixed(3)})`; ctx.beginPath(); ctx.arc(bx + st.x * bw + Math.sin(t * 2 + st.p) * 6, by - st.y * 70, 5 + (1 - st.life) * 11, 0, 7); ctx.fill(); }
    if (v.gasActive(t)) for (let k = 0; k < 4; k++) { const ph = (t * 0.7 + k / 4) % 1; ctx.fillStyle = `rgba(190,200,215,${(0.5 * (1 - ph)).toFixed(3)})`; ctx.beginPath(); ctx.arc(cx + Math.sin(t * 3 + k * 2) * bw * 0.25, by - ph * 40, 2 + ph * 3, 0, 7); ctx.fill(); }
    // 溫度、pH 小標籤；燒杯名稱
    const T = v.temp();
    this.pill(`${T.toFixed(0)} ℃${vol > 0 && !this.hidePH ? `　pH ${v.pH().toFixed(1)}` : ''}`, cx, by - 16, { fill: T > 32 ? 'rgba(227,73,72,0.16)' : T < 18 ? 'rgba(42,120,214,0.16)' : c.surface2 });
    this.pill(`燒杯 ${v.name}`, cx, benchY + 36, { fill: act ? c.accent : 'rgba(255,255,255,0.22)', color: '#fff', size: 13 });
  }
  drawSolid(ctx, v, id, x, bottom, ly, bh, wet) {
    const r = REAGENTS[id], k = v.shrink[id] ?? 1, dep = v.deposits[id], col = r.metal ?? [220, 220, 220], t = this.t;
    const metal = (x0, y0, w, h) => { const g = ctx.createLinearGradient(x0, 0, x0 + w, 0); g.addColorStop(0, rgba(mix(col, [255, 255, 255], 0.35))); g.addColorStop(0.5, rgba(col)); g.addColorStop(1, rgba(mix(col, [0, 0, 0], 0.25))); ctx.fillStyle = g; ctx.fillRect(x0, y0, w, h); };
    if (id === 'Cu' || id === 'Mg') {
      const h = bh * 0.78 * k, w = id === 'Mg' ? 7 : 5;
      metal(x - w / 2, bottom - h, w, h);
      if (dep) { ctx.fillStyle = rgba(dep); for (let q = 0; q < (v.tree ? 16 : 9); q++) { const yy = bottom - h * 0.92 + q * (h / (v.tree ? 17 : 10)); const len = v.tree ? 6 + (q % 4) * 4 : 7; ctx.fillRect(x - len / 2 - (v.tree ? (q % 3) * 2 : 0), yy, len, 2.5); } }
    } else if (id === 'Fe') {
      const h = bh * 0.72; metal(x - 3, bottom - h, 6, h); metal(x - 9, bottom - h - 4, 18, 5);
      if (dep && wet) { ctx.fillStyle = rgba(dep, 0.85); ctx.fillRect(x - 3, Math.max(ly, bottom - h), 6, bottom - Math.max(ly, bottom - h)); }
    } else if (id === 'Na') {
      const floating = wet, yy = floating ? ly - 3 : bottom - 6, xx = floating && v.gasActive(t) ? x + Math.sin(t * 3.3) * 22 + Math.sin(t * 7.1) * 6 : x;
      ctx.fillStyle = rgba(col); rr(ctx, xx - 9 * k, yy - 6 * k, 18 * k, 12 * k, 3); ctx.fill();
    } else if (['MnO2', 'NH4NO3', 'NH4Cl', 'CaO'].includes(id)) {
      ctx.fillStyle = rgba(col); for (let q = 0; q < 26; q++) { const a = (q * 2.4) % 6.28, rr2 = (q % 7) * 2.6; ctx.fillRect(x + Math.cos(a) * rr2 * 1.6 - 1.5, bottom - 4 - Math.abs(Math.sin(a)) * rr2 * 0.6, 3, 3); }
    } else {
      // 鋅粒、大理石：幾顆塊狀
      for (let q = 0; q < 3; q++) {
        const xx = x + (q - 1) * 11 * k, yy = bottom - 7 * k - (q === 1 ? 5 * k : 0);
        const g = ctx.createRadialGradient(xx - 3, yy - 3, 1, xx, yy, 10 * k); g.addColorStop(0, rgba(mix(col, [255, 255, 255], 0.45))); g.addColorStop(1, rgba(mix(col, [0, 0, 0], 0.15)));
        ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(xx, yy, 9 * k, 7 * k, q * 0.6, 0, 7); ctx.fill();
        if (dep) { ctx.fillStyle = rgba(dep, 0.9); ctx.beginPath(); ctx.ellipse(xx - 2, yy - 3 * k, 5 * k, 3 * k, 0, 0, 7); ctx.fill(); }
      }
    }
  }
}

/** 藥品架上的瓶子圖示（SVG 字串；顏色來自藥品資料）。 */
function bottleSVG(r, mark = '') {
  const liquid = r.color ? rgba(r.color, 0.9) : 'rgba(165,205,235,0.55)';
  if (r.solid) {
    const m = rgba(r.metal ?? [220, 220, 220]);
    const grains = Array.from({ length: 9 }, (_, i) => `<circle cx="${10 + (i % 3) * 6 + (i > 5 ? 2 : 0)}" cy="${30 - Math.floor(i / 3) * 4}" r="2.6"/>`).join('');
    return `<svg viewBox="0 0 32 38" aria-hidden="true"><rect x="5" y="10" width="22" height="25" rx="4" fill="var(--surface)" stroke="currentColor" stroke-opacity=".45"/><rect x="7" y="5" width="18" height="6" rx="2" fill="currentColor" fill-opacity=".3"/><g fill="${m}" stroke="rgba(0,0,0,.15)" stroke-width=".6">${grains}</g></svg>`;
  }
  if (r.indicator) {
    return `<svg viewBox="0 0 32 38" aria-hidden="true"><rect x="8" y="13" width="16" height="22" rx="4" fill="#8a5a2b" fill-opacity=".75"/><rect x="12" y="8" width="8" height="6" fill="#8a5a2b" fill-opacity=".75"/><rect x="13" y="1" width="6" height="8" rx="3" fill="${r.indicator === 'pp' ? '#e05aa0' : '#3b7bd8'}"/><rect x="10" y="19" width="12" height="7" rx="1" fill="#fff" fill-opacity=".85"/></svg>`;
  }
  const label = mark ? `<text x="16" y="25.5" text-anchor="middle" font-size="9" font-weight="700" fill="#333">${mark}</text>` : '';
  return `<svg viewBox="0 0 32 38" aria-hidden="true"><rect x="6" y="11" width="20" height="24" rx="5" fill="var(--surface)" stroke="currentColor" stroke-opacity=".45"/><rect x="8" y="19" width="16" height="14" rx="3" fill="${liquid}"/><rect x="12" y="5" width="8" height="7" fill="var(--surface)" stroke="currentColor" stroke-opacity=".45"/><rect x="11" y="2" width="10" height="4" rx="1.5" fill="${mark ? '#888' : 'currentColor'}" fill-opacity=".55"/><rect x="9" y="${mark ? 18 : 14}" width="14" height="${mark ? 10 : 4}" rx="1.5" fill="#fff" fill-opacity=".85"/>${label}</svg>`;
}

export class LabRoom {
  constructor(root, { state, save, onChange }) {
    Object.assign(this, { root, state, save, onChange, mode: 'free', amount: 1, mys: null, shelfTab: 'acidbase' });
  }
  leave() { this.bench?.destroy(); this.bench = null; this.station?.destroy(); this.station = null; }
  get found() { this.state.lab ??= { found: [] }; return new Set(this.state.lab.found); }
  get vessel() { return this.bench.vessels[this.bench.active]; }
  remember(id) { if (this.found.has(id)) return false; this.state.lab.found.push(id); this.save(); this.onChange?.(); return true; }

  // ── 圖鑑 ──
  /** rule：實際發生的那條規則（幾條規則共用一張卡時，標題與方程式照實際倒的藥品顯示）。 */
  discover(id, rule = null) {
    const title = rule ? rule.title ?? rule.name : this.cardTitle(id);
    if (!this.remember(id)) { this.log(`（圖鑑已收錄）${title}`); return; }
    sfx.play('ding');
    this.bench.confetti();
    this.toast(`新發現！${title}`);
    this.showCard(id, true, rule);
    this.renderSide();
  }
  cardOf(id) {
    const r = RULES.find((x) => dexOf(x) === id && x.card) ?? TESTS.find((x) => x.id === id);
    if (r) return { title: r.title ?? r.name, eq: r.eq, ...r.card };
    if (id.startsWith('flame-')) { const k = id.slice(6), f = FLAMES[k]; return { title: `${f.name}的焰色：${f.text}`, what: `含${f.name}的物質在火焰中呈現${f.text}。`, why: '電子吸收熱能跳到較高能階，跳回來時放出特定顏色（特定波長）的光。每種元素的能階不同，顏色也不同。', exam: '焰色和原子光譜都是「能階」的證據（物理 P6-2）。' }; }
    if (id === 'exact-neutral') return { title: '剛好中和', what: '酚酞從紅色變回無色的那一滴：酸和鹼一樣多。', why: '等量的強酸、強鹼中和後 pH = 7；酚酞在 8.2 以下無色。滴定就是一滴一滴加，用顏色找出這個「剛好」的點。', exam: '中和後溶液的 pH 與指示劑顏色（112-19）。' };
    return { title: id };
  }
  cardTitle(id) { return this.cardOf(id).title; }
  showCard(id, isNew = false, rule = null) {
    const cd = { ...this.cardOf(id), ...(rule ? { title: rule.title ?? rule.name, eq: rule.eq } : {}) };
    this.cardBox.replaceChildren(el('div', { class: 'lab-card' + (isNew ? ' new' : '') },
      el('div', { class: 'lab-card-head' }, el('b', {}, isNew ? '新發現！' : '圖鑑'), el('span', {}, `　${cd.title}`)),
      cd.eq && Array.isArray(cd.eq) ? el('div', { class: 'formula' }, eqText(cd.eq)) : null,
      el('p', { html: `<b>看到：</b>${cd.what ?? ''}` }),
      el('p', { html: `<b>為什麼：</b>${cd.why ?? ''}` }),
      el('p', { class: 'small', html: `<b>學測：</b>${cd.exam ?? ''}` }),
      el('button', { class: 'btn small', onclick: () => this.cardBox.replaceChildren() }, '收起')));
  }
  toast(text) {
    const t = el('div', { class: 'lab-toast', role: 'status' }, text);
    this.stage.append(t);
    setTimeout(() => t.remove(), 2600);
  }
  log(text) {
    if (!this.logBox) return;
    this.logBox.prepend(el('li', {}, text));
    while (this.logBox.children.length > 10) this.logBox.lastChild.remove();
  }

  // ── 操作 ──
  add(key) {
    const v = this.vessel;
    let id = key, label = null;
    if (key.startsWith('mys:')) { const k = Number(key.slice(4)); id = this.mys.map[k]; label = `神秘溶液${MARK[k]}`; v.alias[id] = MARK[k]; }
    const r = REAGENTS[id];
    if (!r) return;
    const amt = r.solid ? 1 : this.amount;
    v.counts[id] = Math.round(((v.counts[id] ?? 0) + amt) * 10) / 10;
    if (r.solid) v.shrink[id] ??= 1;
    this.countOp();
    sfx.play(r.solid ? 'clink' : amt < 1 ? 'drop' : 'pour');
    this.log(`燒杯 ${v.name}：加入${label ?? r.name}${r.solid ? '' : amt < 1 ? ' 一滴' : ' 一份'}`);
    this.bench.play();
    this.react(v);
  }
  react(v) {
    // 反應物已經不在燒杯裡的紀錄要清掉：倒掉之後再加，可以再反應一次
    for (const id of [...v.reacted]) { const r = RULE_BY_ID.get(id); if (r && !r.needs.every((n) => (v.counts[n] ?? 0) > 0)) v.reacted.delete(id); }
    const fired = fireRules(v.counts, v.reacted, v.heat);
    for (const rule of fired) {
      const fx = rule.fx;
      if (fx.provides) v.prov[fx.provides] = (v.prov[fx.provides] ?? 0) + 1;
      if (fx.gas) { v.gas = fx.gas; v.gasUntil = this.bench.t + (fx.slow ? 25 : 14); v.fast = !!fx.fast; sfx.play('fizz'); }
      if (fx.precip) v.addPrecip(fx.precip, fx.sparkle, fx.slight);
      if (fx.deposit) { const m = rule.needs.find((n) => REAGENTS[n].solid); v.deposits[m] = fx.deposit; }
      if (fx.tree) v.tree = true;
      if (fx.tint) v.tint = fx.tint;
      if (fx.consume) v.consumed.add(fx.consume);
      if (fx.dT) v.dT += fx.dT;
      if (fx.shrink) v.shrink[fx.shrink] ??= 1;
      if (this.mys) this.log(`燒杯 ${v.name}：${observe(rule)}`);
      else { this.log(`燒杯 ${v.name}：${rule.name}`); this.discover(dexOf(rule), rule); }
    }
    // 剛好中和：加了酚酞，強酸與強鹼一樣多（可以一滴一滴加來找）
    if (!this.mys && (v.counts.pp ?? 0) > 0 && (v.counts.HCl ?? 0) > 0 && Math.abs((v.counts.HCl ?? 0) - (v.counts.NaOH ?? 0)) < 1e-9 && Math.abs(v.pH() - 7) < 1e-9) this.discover('exact-neutral');
    this.bench.refresh();
    this.renderVessel();
  }
  pour(to) {
    const a = this.vessel, b = this.bench.vessels[to];
    if (a.volume() <= 0) { this.log(`燒杯 ${a.name} 裡沒有液體可以倒。`); return; }
    const moved = [];
    for (const [id, n] of Object.entries(a.counts)) {
      if (REAGENTS[id].solid || n <= 0) continue;
      if (!a.consumed.has(id)) {
        b.counts[id] = Math.round(((b.counts[id] ?? 0) + n) * 10) / 10; moved.push(id);
        if (a.prov[id]) b.prov[id] = (b.prov[id] ?? 0) + a.prov[id];
        if (a.alias[id]) b.alias[id] = a.alias[id];
      }
      delete a.counts[id]; delete a.prov[id];
    }
    // 已經發生過、反應物也都倒過去的反應，在新燒杯裡不算「再發生一次」
    for (const id of a.reacted) { const r = RULE_BY_ID.get(id); if (r && r.needs.every((n) => moved.includes(n))) { b.reacted.add(id); if (r.fx.consume) b.consumed.add(r.fx.consume); } }
    b.flakes.push(...a.flakes.map((f) => ({ ...f, y: Math.random() * 0.4 }))); a.flakes = [];
    if (a.tint) b.tint = b.tint ? mix(b.tint, a.tint, 0.5) : a.tint;
    a.tint = null; a.consumed.clear();
    b.dT = (b.dT + a.dT) / 2;
    this.countOp();
    sfx.play('pour');
    this.log(`把燒杯 ${a.name} 的液體倒進燒杯 ${b.name}`);
    this.react(a); this.react(b);
  }
  tool(kind) {
    const v = this.vessel, bench = this.bench, t = bench.t, i = bench.active;
    if (kind !== 'reset') this.countOp();
    bench.play();
    if (kind === 'heat') { v.heat = !v.heat; sfx.play(v.heat ? 'whoosh' : 'click'); this.log(`燒杯 ${v.name}：${v.heat ? '開始加熱' : '停止加熱'}`); this.react(v); return; }
    if (kind === 'reset') { v.reset(); sfx.play('pour'); this.log(`燒杯 ${v.name}：倒掉，洗乾淨`); bench.refresh(); this.renderVessel(); return; }
    const say = (text) => this.log(`燒杯 ${v.name}：${text}`);
    if (kind === 'flame') {
      const ions = [...new Set(Object.keys(v.counts).filter((id) => v.counts[id] > 0 && REAGENTS[id].ion && !v.consumed.has(id)).map((id) => REAGENTS[id].ion))];
      if (!ions.length) { say('焰色：沒有看到特別的顏色'); sfx.play('click'); return; }
      const show = ions.includes('Na') && ions.length > 1 ? 'Na' : ions[0];
      bench.flame = { i, color: FLAMES[show].color, size: 1.1, until: t + 2.5, text: FLAMES[show].text };
      sfx.play('whoosh');
      if (ions.length > 1) say(`焰色：混合物的顏色會互相蓋過（${ions.includes('Na') ? '鈉的黃色最強' : '只看得到一種'}）。一次只燒一種比較準。`);
      else if (this.mys) say(`火焰呈${FLAMES[show].text}`);
      else this.discover(`flame-${show}`);
      return;
    }
    if (kind === 'match' && (v.counts.Mg ?? 0) > 0 && v.volume() === 0) {
      bench.flame = { i, color: [255, 255, 245], size: 2, until: t + 2.5, text: '刺眼的白光！' }; sfx.play('whoosh');
      if (this.mys) say('發出刺眼的白光'); else this.discover('mg-burn');
      return;
    }
    const gas = v.gas && t < v.gasUntil + 8 ? v.gas : null, test = TESTS.find((x) => x.tool === kind);
    if (gas && gas === test.gas) {
      const text = { splint: '復燃了！', match: '啵！爆鳴聲', limewater: '石灰水變混濁了！', litmus: '試紙變藍了！' }[kind];
      bench.flame = { i, color: kind === 'limewater' ? [240, 240, 240] : kind === 'litmus' ? [40, 90, 210] : [255, 170, 40], size: kind === 'match' ? 1.6 : 1.2, until: t + 1.6, text };
      sfx.play(kind === 'match' ? 'pop' : 'whoosh');
      if (this.mys) say(text); else this.discover(test.id);
    } else {
      sfx.play('click');
      say(`${{ splint: gas === 'CO2' ? '線香的火星熄滅了' : '線香的火星沒有變化', match: gas === 'CO2' ? '火柴的火焰熄滅了' : gas === 'O2' ? '火柴燒得更旺，但沒有爆鳴' : '火柴靜靜燒完，沒有爆鳴', limewater: '石灰水仍然澄清', litmus: '紅色石蕊試紙沒有變色' }[kind]}${gas ? '' : '（現在沒有在冒氣體）'}`);
    }
  }

  // ── 神秘溶液挑戰 ──
  countOp() { if (!this.mys || this.mys.result) return; this.mys.ops++; if (this.opsSpan) this.opsSpan.textContent = `操作 ${this.mys.ops} 次`; }
  setMode(mode) {
    this.mode = mode; this.mys = null;
    for (const v of this.bench.vessels) v.reset();
    this.bench.hidePH = false; this.bench.refresh();
    this.shelfTab = 'acidbase';
    this.renderHead(); this.renderShelf(); this.renderVessel(); this.renderSide();
    this.cardBox.replaceChildren();
    this.log(mode === 'mystery' ? '神秘溶液挑戰：在右邊選一組題目。' : '回到自由實驗。');
  }
  startMystery(set) {
    const map = [...set.choices].sort(() => Math.random() - 0.5);
    this.mys = { set, map, ops: 0, result: null };
    for (const v of this.bench.vessels) v.reset();
    this.bench.hidePH = true; this.bench.refresh();
    this.shelfTab = 'mystery';
    this.cardBox.replaceChildren(); this.logBox.replaceChildren();
    this.log(`挑戰開始：「${set.name}」。四瓶分別是哪一種？只看得到現象，看不到名稱和 pH 數字。`);
    this.renderShelf(); this.renderVessel(); this.renderSide();
  }
  submitMystery(selects) {
    const picks = selects.map((s) => s.value);
    if (picks.some((p) => !p)) { this.log('四瓶都要選一個答案。'); sfx.play('wrong'); return; }
    const m = this.mys;
    m.result = picks.map((p, k) => p === m.map[k]);
    const n = m.result.filter(Boolean).length;
    if (n === 4) { sfx.play('win'); this.bench.confetti(1); this.remember(m.set.id); this.toast(`全對！用了 ${m.ops} 次操作`); }
    else sfx.play('wrong');
    this.log(`答對 ${n} / 4。${m.map.map((id, k) => `${MARK[k]} 是${REAGENTS[id].name}`).join('、')}。`);
    this.renderSide();
  }

  // ── 畫面 ──
  renderHead() {
    const seg = (items, cur, on) => el('div', { class: 'seg', role: 'radiogroup' }, ...items.map(([v, text]) => el('button', { type: 'button', class: 'seg-btn', role: 'radio', 'aria-checked': String(v === cur), onclick: () => on(v) }, text)));
    this.headBox.replaceChildren(
      seg([['free', '自由實驗'], ['mystery', '神秘溶液挑戰']], this.mode, (m) => this.setMode(m)),
      el('span', { class: 'chem-amount' }, el('span', { class: 'small muted' }, '每次加'), seg([[1, '一份 10 mL'], [0.1, '一滴']], this.amount, (a) => { this.amount = a; this.renderHead(); })),
    );
  }
  renderShelf() {
    const hide = new Set(this.mys ? this.mys.set.choices : []); // 挑戰時，題目的四種藥品不能直接拿來比對
    const tabs = [...(this.mys ? [['mystery', '神秘溶液']] : []), ...SHELVES];
    if (!tabs.some(([k]) => k === this.shelfTab)) this.shelfTab = tabs[0][0];
    const bottle = (key, r, name, formula, mark = '') => el('button', {
      type: 'button', class: 'bottle-btn' + (mark ? ' mystery' : ''), draggable: 'true', title: `倒進目前選的燒杯（也可以直接拖進任何一個燒杯）`,
      onclick: () => this.add(key), ondragstart: (e) => { e.dataTransfer.setData('text/plain', key); e.dataTransfer.effectAllowed = 'copy'; },
    }, el('span', { class: 'bottle-ico', html: bottleSVG(r, mark) }), el('span', { class: 'bottle-name' }, name), el('span', { class: 'bottle-f' }, formula));
    const items = this.shelfTab === 'mystery'
      ? this.mys.map.map((id, k) => bottle(`mys:${k}`, REAGENTS[id], `神秘溶液${MARK[k]}`, '？', MARK[k]))
      : Object.entries(REAGENTS).filter(([id, r]) => r.shelf === this.shelfTab && !hide.has(id)).map(([id, r]) => bottle(id, r, r.name, r.formula));
    this.shelfBox.replaceChildren(
      el('div', { class: 'seg shelf-tabs', role: 'tablist' }, ...tabs.map(([k, name]) => el('button', { type: 'button', class: 'seg-btn', role: 'tab', 'aria-selected': String(k === this.shelfTab), 'aria-checked': String(k === this.shelfTab), onclick: () => { this.shelfTab = k; this.renderShelf(); } }, name))),
      el('div', { class: 'shelf-grid' }, ...items),
      ...(hide.size ? [el('p', { class: 'small muted' }, '挑戰中：題目裡的四種藥品不能直接拿來比對。')] : []));
  }
  renderVessel() {
    const b = this.bench, v = this.vessel;
    const chips = Object.entries(v.counts).filter(([, n]) => n > 0).map(([id, n]) => {
      const r = REAGENTS[id], shown = Math.round((n - (v.prov[id] ?? 0)) * 10) / 10;
      if (shown <= 0) return null;
      const name = this.mys && v.alias[id] ? `神秘溶液${v.alias[id]}` : r.name;
      return el('span', { class: 'chip' + (v.consumed.has(id) ? ' gone' : '') }, `${name}${r.solid ? '' : ` ${fmt(shown)} 份`}${v.consumed.has(id) ? '（已反應）' : ''}`);
    }).filter(Boolean);
    const others = b.vessels.map((x, i) => [x, i]).filter(([, i]) => i !== b.active);
    this.vesselBox.replaceChildren(
      el('div', { class: 'vessel-head' }, el('b', {}, `燒杯 ${v.name}`), el('span', { class: 'small muted' }, v.empty() ? '　空的。點藥品倒進來，或把藥瓶拖進任何一個燒杯；點畫面上的燒杯可以切換。' : '')),
      ...(chips.length ? [el('div', { class: 'chips' }, ...chips)] : []),
      el('div', { class: 'ctl-row' },
        ...others.map(([x, i]) => el('button', { type: 'button', class: 'btn small', onclick: () => this.pour(i) }, `倒進燒杯 ${x.name}`)),
        el('button', { type: 'button', class: 'btn small' + (v.heat ? ' hot' : ''), onclick: () => this.tool('heat') }, v.heat ? '停止加熱' : '加熱'),
        el('button', { type: 'button', class: 'btn small ghost', onclick: () => this.tool('reset') }, '倒掉洗淨')));
  }
  renderTools() {
    const T = [['splint', '帶火星的線香'], ['match', '點燃的火柴'], ['limewater', '通入澄清石灰水'], ['litmus', '濕潤的紅色石蕊試紙'], ['flame', '焰色反應']];
    this.toolsBox.replaceChildren(el('span', { class: 'small muted' }, '檢驗：'), ...T.map(([k, name]) => el('button', { type: 'button', class: 'btn small tool-btn', onclick: () => this.tool(k) }, name)));
  }
  renderSide() {
    const f = this.found, parts = [];
    if (this.mode === 'mystery') {
      if (!this.mys) {
        parts.push(el('h3', {}, '神秘溶液挑戰'), el('p', { class: 'small muted' }, '每組四瓶沒有標籤的溶液。用藥品架上的藥品和檢驗工具分辨它們；挑戰中看不到物質名稱、pH 數字和圖鑑卡。'),
          el('div', { class: 'mys-list' }, ...MYSTERY.map((set) => el('button', { type: 'button', class: 'mys-item' + (f.has(set.id) ? ' done' : ''), onclick: () => this.startMystery(set) },
            el('b', {}, `${f.has(set.id) ? '★' : '☆'} ${set.name}`), el('span', { class: 'small muted' }, set.choices.map((id) => REAGENTS[id].name).join('、'))))));
      } else {
        const m = this.mys, selects = m.map.map(() => el('select', { class: 'mys-select' }, el('option', { value: '' }, '— 選一個 —'), ...m.set.choices.map((id) => el('option', { value: id }, REAGENTS[id].name))));
        if (m.result) selects.forEach((s, k) => { s.value = m.map[k]; s.disabled = true; });
        this.opsSpan = el('b', {}, `操作 ${m.ops} 次`);
        parts.push(el('h3', {}, `挑戰：${m.set.name}`), el('p', { class: 'small muted' }, `提示：${m.set.hint}　`, this.opsSpan),
          el('div', { class: 'mys-answers' }, ...selects.map((s, k) => el('label', { class: 'mys-row' + (m.result ? (m.result[k] ? ' right' : ' wrong') : '') }, el('b', {}, `神秘溶液${MARK[k]}`), s, m.result ? el('span', {}, m.result[k] ? '✓' : '✗') : null))),
          m.result
            ? el('div', { class: 'ctl-row' }, el('button', { type: 'button', class: 'btn small primary', onclick: () => this.startMystery(m.set) }, '同一組重新洗牌'), el('button', { type: 'button', class: 'btn small', onclick: () => this.setMode('mystery') }, '換一組'))
            : el('div', { class: 'ctl-row' }, el('button', { type: 'button', class: 'btn small primary', onclick: () => this.submitMystery(selects) }, '交卷'), el('button', { type: 'button', class: 'btn small ghost', onclick: () => this.setMode('mystery') }, '放棄')));
      }
    }
    const missions = MISSIONS.map((m) => { const d = missionDone(m, f), p = missionProgress(m, f); return el('li', { class: d ? 'done' : '' }, el('b', {}, `${d ? '★' : '☆'} ${m.name}`), el('span', { class: 'small muted' }, `　${m.hint}`), !d && p.total > 1 ? el('span', { class: 'mission-bar', style: `--p:${p.got / p.total}` }) : null); });
    const done = MISSIONS.filter((m) => missionDone(m, f)).length, got = ALL_CARDS.filter((id) => f.has(id)).length;
    parts.push(el('h3', {}, `任務 ★ ${done} / ${MISSIONS.length}`), el('ul', { class: 'missions' }, missions),
      el('details', { class: 'dex-box', open: (globalThis.innerWidth ?? 1000) > 760 }, el('summary', {}, `反應圖鑑 ${got} / ${ALL_CARDS.length}`),
        el('div', { class: 'dex' }, ...ALL_CARDS.map((id) => (f.has(id) ? el('button', { type: 'button', class: 'dex-item got', onclick: () => this.showCard(id) }, this.cardTitle(id)) : el('span', { class: 'dex-item' }, '？'))))));
    this.side.replaceChildren(...parts);
  }
  showChem(box) {
    this.headBox = el('div', { class: 'chem-head' });
    this.shelfBox = el('section', { class: 'card lab-shelf' });
    this.stage = el('div', { class: 'lab-stage' });
    this.vesselBox = el('div', { class: 'vessel-box' });
    this.toolsBox = el('div', { class: 'ctl-row lab-tools' });
    this.cardBox = el('div', { class: 'lab-card-box', 'aria-live': 'polite' });
    this.logBox = el('ul', { class: 'lab-log-list small' });
    this.side = el('aside', { class: 'lab-side card' });
    box.replaceChildren(
      el('p', { class: 'lab-intro' }, '三個燒杯放在實驗桌上：把藥品倒進去（或直接拖進燒杯）、一份一份或一滴一滴加、互相倒來倒去、加熱，再用工具檢驗。沒寫在規則裡的組合，就照溶解度規則判斷會不會沉澱。'),
      this.headBox,
      el('div', { class: 'lab-grid' },
        this.shelfBox,
        el('section', { class: 'card lab-bench' }, this.stage, this.vesselBox, this.toolsBox, this.cardBox, el('h3', {}, '實驗紀錄'), this.logBox),
        this.side));
    this.bench = new Bench(this.stage);
    this.bench.onPick = (i) => { if (i !== this.bench.active) { this.bench.active = i; sfx.play('click'); this.bench.refresh(); this.renderVessel(); } };
    this.bench.onDrop = (i, key) => { this.bench.active = i; this.add(key); };
    if (this.mode === 'mystery') this.mys = null;
    this.renderHead(); this.renderShelf(); this.renderVessel(); this.renderTools(); this.renderSide();
  }

  // ── 分頁：化學反應台、物理、生物、地科 ──
  /** 實驗台完成時記進 state.lab.found。回傳是不是第一次完成。 */
  discoverStation(id) { return this.remember(id); }
  show() {
    this.state.lab ??= { found: [] };
    globalThis.__gsatLab = this; // 除錯、自動測試用（和 __gsatAnims 一樣）
    // 網址 #lab（化學）、#lab-phys（物理實驗列表）、#lab-exp-g（某個實驗台），重新整理後回到同一個地方
    const m = location.hash.match(/^#\/?lab[-/]([\w-]+)/);
    let tab = 'chem', station = null;
    if (m) {
      const st = STATIONS.find((s) => s.id === m[1]);
      if (st) { tab = st.subject; station = st.id; } else if (['chem', ...SUBJECTS.map(([k]) => k)].includes(m[1])) tab = m[1];
    }
    this.tabBar = el('div', { class: 'lab-tabs', role: 'tablist', 'aria-label': '實驗室的分區' });
    this.body = el('div', { class: 'lab-body' });
    const soundBtn = el('button', { type: 'button', class: 'btn small ghost sound-btn', 'aria-pressed': String(!sfx.muted), onclick: () => { sfx.setMuted(!sfx.muted); soundBtn.textContent = sfx.muted ? '♪ 音效：關' : '♪ 音效：開'; soundBtn.setAttribute('aria-pressed', String(!sfx.muted)); sfx.play('click'); } }, sfx.muted ? '♪ 音效：關' : '♪ 音效：開');
    this.root.replaceChildren(el('div', { class: 'labroom' },
      el('div', { class: 'map-head lab-head' }, el('h1', {}, '實驗室'), soundBtn), this.tabBar, this.body));
    this.openTab(tab, station);
  }
  renderTabs(tab) {
    const f = this.found;
    const count = (k) => { const ss = STATIONS.filter((s) => s.subject === k); return `${ss.filter((s) => f.has(s.id)).length}/${ss.length}`; };
    const chemCount = `${ALL_CARDS.filter((id) => f.has(id)).length}/${ALL_CARDS.length}`;
    this.tabBar.replaceChildren(...[['chem', '化學反應台'], ...SUBJECTS].map(([k, name]) => el('button', { type: 'button', class: `lab-tab lab-tab-${k}`, role: 'tab', 'aria-selected': String(k === tab), onclick: () => this.openTab(k) },
      el('span', { class: 'lab-tab-ico', html: ICONS[`tab-${k}`] }), el('span', {}, name), el('span', { class: 'lab-tab-count' }, k === 'chem' ? chemCount : count(k)))));
  }
  openTab(tab, station = null) {
    this.leave();
    this.renderTabs(tab);
    try { history.replaceState(null, '', tab === 'chem' ? '#lab' : `#lab-${station ?? tab}`); } catch { /* 有些內嵌環境不允許改網址 */ }
    if (tab === 'chem') { this.showChem(this.body); return; }
    if (station) {
      this.station = openStation(this.body, station, { isDone: (id) => this.found.has(id), discover: (id) => { const n = this.discoverStation(id); this.renderTabs(tab); return n; }, back: () => this.openTab(tab) });
      window.scrollTo?.({ top: 0 });
      return;
    }
    const f = this.found, items = STATIONS.filter((s) => s.subject === tab), mission = STATION_MISSIONS.find((x) => x.id === `m-${tab}`);
    const done = items.filter((s) => f.has(s.id)).length;
    this.body.replaceChildren(
      el('div', { class: 'station-intro' },
        el('p', { class: 'lab-intro' }, '照真的實驗流程操作儀器、讀數、記錄數據、作圖，最後自己算出結果。答案用「你自己量到的數據」核對，讀數有一點誤差沒關係。'),
        el('div', { class: 'station-mission' + (done === items.length ? ' done' : '') }, el('b', {}, `${done === items.length ? '★' : '☆'} ${mission.name}`), el('span', { class: 'mission-bar', style: `--p:${done / items.length}` }), el('span', { class: 'small muted' }, `${done} / ${items.length}`))),
      el('div', { class: 'station-list' }, ...items.map((s) => el('button', { type: 'button', class: 'station-item' + (f.has(s.id) ? ' done' : ''), onclick: () => this.openTab(tab, s.id) },
        el('span', { class: 'station-art', html: ICONS[s.id] ?? '' }),
        el('span', { class: 'station-text' }, el('b', { class: 'station-name' }, s.name), el('span', { class: 'small' }, s.short), el('span', { class: 'small muted' }, `${s.steps.length} 個步驟・相關課程 ${s.lesson}`)),
        f.has(s.id) ? el('span', { class: 'station-done', 'aria-label': '已完成' }, '✓') : null))));
  }
}
