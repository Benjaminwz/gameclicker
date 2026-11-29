// ui/stations.js：實驗室的物理、生物、地科實驗台。
//
// 每一台都照真的實驗流程：操作儀器 → 讀數 → 記錄進數據表 → 作圖 → 自己算出結果（或判斷原因）。
// 「完成」的條件是結論區的每一題都答對；答案一律從「你自己記錄的數據」去核對（容許合理的讀數誤差），
// 不是對一個寫死的數字。所有物理量都由 sim/labsim.js 的公式算出，文字（步驟、卡片）在 content/labroom/stations.js。

import { STATIONS } from '../content/labroom/stations.js';
import * as L from '../sim/labsim.js';
import { Anim } from './widgets/anim.js';
import { slider, choice, toggle } from './widgets/controls.js';
import { el } from './dom.js';
import { svgPlot } from '../content/kit.js';

const DEG = Math.PI / 180;
const f = (x, d = 1) => (Number.isFinite(x) ? x.toFixed(d) : '—');
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const rand = (a, b) => a + Math.random() * (b - a);
const pick1 = (arr) => arr[Math.floor(Math.random() * arr.length)];
const within = (v, ref, rel) => Math.abs(v - ref) <= Math.abs(ref) * rel;
const btn = (text, onclick, cls = 'btn small') => el('button', { type: 'button', class: cls, onclick }, text);

// ── 共用的實驗台框架 ───────────────────────────────────────────────
export class StationView {
  /** api: { isDone(id), discover(id) → 是否第一次完成, back() } */
  constructor(root, def, api) {
    Object.assign(this, { def, api, goals: new Map(), anims: [], timers: [] });
    this.stepsBox = el('ol', { class: 'station-steps' }, ...def.steps.map((s) => el('li', {}, s)));
    this.ctl = el('div', { class: 'station-ctl' });
    this.stage = el('div', { class: 'station-stage' });
    this.readBox = el('div', { class: 'readout station-read', 'aria-live': 'polite' });
    this.msgBox = el('p', { class: 'station-msg', 'aria-live': 'polite' });
    this.tableBox = el('div', { class: 'station-table' });
    this.plotBox = el('div', { class: 'station-plot' });
    this.goalBox = el('ul', { class: 'station-goals' });
    this.askBox = el('div', { class: 'station-asks' });
    this.cardBox = el('div', { class: 'lab-card-box', 'aria-live': 'polite' });
    this.badge = el('span', { class: 'station-badge' });
    const src = def.source?.length ? el('p', { class: 'small muted' }, '參考資料：', ...def.source.flatMap(([t, u], i) => [i ? '、' : '', el('a', { href: u, target: '_blank', rel: 'noopener' }, t)])) : null;
    root.replaceChildren(el('div', { class: 'station' },
      el('div', { class: 'station-head' }, btn('← 實驗列表', () => api.back(), 'btn small ghost'), el('h2', {}, def.name), this.badge),
      el('p', { class: 'small muted station-level' }, def.level),
      el('div', { class: 'station-grid' },
        el('section', { class: 'card station-left' }, el('h3', {}, '實驗步驟'), this.stepsBox, el('h3', {}, '操作'), this.ctl),
        el('section', { class: 'card station-main' }, this.stage, this.readBox, this.msgBox)),
      el('section', { class: 'card station-data' },
        el('h3', {}, '數據紀錄'), this.tableBox, this.plotBox,
        el('h3', {}, '結論'), this.goalBox, this.askBox, this.cardBox, src,
        def.lesson ? el('p', { class: 'small' }, el('a', { href: `#learn-${def.lesson}` }, `相關課程 ${def.lesson} →`)) : null)));
    this.syncBadge();
  }
  syncBadge() { this.badge.textContent = this.api.isDone(this.def.id) ? '✓ 已完成' : ''; }
  anim(a) { this.anims.push(a); return a; }
  later(fn, ms) { this.timers.push(setTimeout(fn, ms)); }
  destroy() { for (const a of this.anims) a.destroy(); for (const t of this.timers) clearTimeout(t); this.anims = []; }
  read(html) { if (html !== this._lastRead) { this._lastRead = html; this.readBox.innerHTML = html; } } // 內容由程式產生，不含使用者輸入
  msg(text, kind = '') { this.msgBox.textContent = text; this.msgBox.className = `station-msg ${kind}`; }
  step(i) { this.stepsBox.children[i]?.classList.add('done'); }
  plot(html) { this.plotBox.innerHTML = html; }

  /** 數據表。cols: [{ h: 標題, k: 欄位 } 或 { h, f: row → 文字 }]。 */
  table(cols) {
    const t = { rows: [] };
    const render = () => {
      if (!t.rows.length) { this.tableBox.replaceChildren(el('p', { class: 'small muted' }, '還沒有數據。')); return; }
      this.tableBox.replaceChildren(el('div', { class: 'table-scroll' }, el('table', { class: 'lab-log' },
        el('thead', {}, el('tr', {}, ...cols.map((c) => el('th', {}, c.h)))),
        el('tbody', {}, ...t.rows.map((r) => el('tr', {}, ...cols.map((c) => el('td', {}, c.f ? c.f(r) : String(r[c.k] ?? '')))))))));
    };
    t.add = (r) => { t.rows.push(r); render(); this.onData?.(); return r; };
    t.set = (rows) => { t.rows = rows; render(); this.onData?.(); };
    render();
    return t;
  }

  /** 檢核清單上的一項（由程式自動判斷，例如「把目標移到中央」）。 */
  need(id, text) {
    const li = el('li', {}, text);
    this.goals.set(id, { done: false, li });
    this.goalBox.append(li);
  }
  /** 數字題：check(v) 回傳 { ok, msg }。ready() 回傳 true 或「還不能作答的原因」。 */
  ask({ id, q, unit = '', ready = () => true, check }) {
    const input = el('input', { type: 'number', step: 'any', inputmode: 'decimal', class: 'num-input', 'aria-label': q });
    const out = el('span', { class: 'small', 'aria-live': 'polite' });
    const go = () => {
      const r = ready();
      if (r !== true) { out.textContent = r; out.className = 'small bad'; return; }
      const v = Number(input.value);
      if (input.value.trim() === '' || !Number.isFinite(v)) { out.textContent = '請輸入一個數字。'; out.className = 'small bad'; return; }
      const res = check(v);
      out.textContent = res.msg; out.className = `small ${res.ok || res.partial ? 'good' : 'bad'}`;
      if (res.ok) this.goal(id);
    };
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
    const box = el('div', { class: 'station-ask' }, el('p', {}, q), el('div', { class: 'ctl-row' }, input, unit ? el('span', {}, unit) : null, btn('檢查', go, 'btn small primary'), out));
    this.goals.set(id, { done: false, li: null, box });
    this.askBox.append(box);
  }
  /** 選擇題（判斷原因）。 */
  pick({ id, q, options, answer, why, ready = () => true }) {
    const out = el('p', { class: 'small', 'aria-live': 'polite' });
    const row = el('div', { class: 'ctl-row' });
    options.forEach((o, i) => row.append(btn(o, () => {
      const r = ready();
      if (r !== true) { out.textContent = r; out.className = 'small bad'; return; }
      const ok = i === answer;
      out.innerHTML = `<b class="${ok ? 'good' : 'bad'}">${ok ? '答對了！' : '再想想。'}</b> ${ok ? why : ''}`;
      if (ok) this.goal(id);
    })));
    const box = el('div', { class: 'station-ask' }, el('p', {}, q), row, out);
    this.goals.set(id, { done: false, li: null, box });
    this.askBox.append(box);
  }
  goal(id) {
    const g = this.goals.get(id);
    if (!g || g.done) return;
    g.done = true;
    if (g.li) g.li.classList.add('done');
    if (g.box) g.box.classList.add('done');
    if ([...this.goals.values()].every((x) => x.done)) this.complete();
  }
  complete() {
    const isNew = this.api.discover(this.def.id);
    this.syncBadge();
    const c = this.def.card;
    this.cardBox.replaceChildren(el('div', { class: 'lab-card' + (isNew ? ' new' : '') },
      el('div', { class: 'lab-card-head' }, el('b', {}, isNew ? '實驗完成！' : '實驗完成'), el('span', {}, `　${this.def.name}`)),
      el('p', { html: `<b>看到：</b>${c.what}` }), el('p', { html: `<b>為什麼：</b>${c.why}` }), el('p', { class: 'small', html: `<b>學測：</b>${c.exam}` })));
    this.cardBox.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
  }
}

// ── 物理：頻閃攝影測 g ─────────────────────────────────────────────
const STROBE_T = 0.05;
class Strobe extends Anim {
  constructor(p) { super(p, { height: 360, label: '頻閃攝影：在暗房裡落下的球' }); this.timeScale = 0.25; this.run = null; this.shots = []; }
  drop(ball) { this.run = { ball, t: 0, x: 0, v: 0, next: 0, done: false }; this.shots = []; this.flashAt = -1; this.play(); }
  update(dt) {
    const r = this.run;
    if (!r || r.done) return;
    const vt = r.ball === 'pp' ? 9 : Infinity; // 乒乓球的終端速度約 9 m/s；鋼珠在 1 m 內幾乎不受空氣阻力
    const acc = (v) => 9.8 * (1 - (v * v) / (vt * vt));
    let rem = dt;
    while (rem > 1e-12 && !r.done) {
      if (r.next - r.t <= 1e-12) { this.shots.push({ t: r.next, x: r.x }); r.next += STROBE_T; this.flashAt = this.t; continue; }
      const h = Math.min(rem, 0.0005, r.next - r.t);
      const vm = r.v + (acc(r.v) * h) / 2;            // 中點法：等加速度時完全準確
      r.x += vm * h; r.v += acc(vm) * h; r.t += h; rem -= h;
      if (r.x >= 0.95) { r.done = true; this.onDone?.(this.shots.slice(), r.ball); }
    }
  }
  render(ctx, W, H) {
    // 照片是暗房拍的：不管亮色或暗色主題，背景都是黑的
    ctx.fillStyle = '#121418'; ctx.fillRect(0, 0, W, H);
    const top = 22, bot = H - 16, Y = (x) => top + (x / 1.0) * (bot - top), sx = 58, bx = sx + 70;
    ctx.fillStyle = '#e8d9a8'; ctx.fillRect(sx - 14, top - 6, 16, bot - top + 12);
    ctx.strokeStyle = '#222'; ctx.fillStyle = '#222';
    for (let cm = 0; cm <= 100; cm++) {
      const y = Y(cm / 100), long = cm % 10 === 0, mid = cm % 5 === 0;
      ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(sx + 2, y); ctx.lineTo(sx + 2 - (long ? 12 : mid ? 8 : 4), y); ctx.stroke();
    }
    for (let cm = 0; cm <= 100; cm += 10) this.text(String(cm), sx - 18, Y(cm / 100) + 4, { size: 11, color: '#e8e8e8', align: 'right' });
    this.text('cm', sx - 18, top - 8, { size: 11, color: '#bbb', align: 'right' });
    const pp = this.run?.ball === 'pp', rad = pp ? 8 : 6;
    for (const [i, s] of this.shots.entries()) {
      ctx.fillStyle = pp ? 'rgba(255,214,170,0.95)' : 'rgba(235,240,250,0.95)';
      ctx.beginPath(); ctx.arc(bx, Y(s.x), rad, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(sx + 4, Y(s.x)); ctx.lineTo(bx - rad - 2, Y(s.x)); ctx.stroke(); ctx.setLineDash([]);
      const gap = i ? Y(s.x) - Y(this.shots[i - 1].x) : 99;
      if (this.run?.done && gap > 11) this.text(`第 ${i} 張`, bx + 16, Y(s.x) + 4, { size: 11, color: '#bbb' });
    }
    const r = this.run;
    if (r && !r.done) { ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.arc(bx, Y(r.x), rad, 0, 7); ctx.fill(); }
    if (this.flashAt >= 0 && this.t - this.flashAt < 0.006) { ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(0, 0, W, H); }
    this.text(`頻閃間隔 T = ${STROBE_T} s　${r ? (pp ? '乒乓球' : '鋼珠') : '按「放手＋拍照」'}`, W - 10, 18, { size: 12, color: '#ddd', align: 'right' });
    if (r && !r.done) this.text('慢動作 ×¼', W - 10, 36, { size: 12, color: '#f0b429', align: 'right' });
  }
}

function buildG(v) {
  const a = v.anim(new Strobe(v.stage));
  let ball = 'steel', last = null;
  const tested = new Set(), noise = L.rng(Date.now() % 100000);
  const t = v.table([{ h: '第幾張', k: 'k' }, { h: '時間 t（s）', f: (r) => f(r.t, 2) }, { h: '位置 x（cm）', f: (r) => f(r.x, 1) }, { h: '位移 Δx（cm）', f: (r) => (r.dx == null ? '' : f(r.dx, 1)) }, { h: '位移差（cm）', f: (r) => (r.ddx == null ? '' : f(r.ddx, 1)) }]);
  const fitOf = (rows) => {
    const pts = rows.filter((r) => r.dx != null).map((r) => ({ x: r.t - STROBE_T / 2, y: r.dx / 100 / STROBE_T }));
    const ddx = rows.filter((r) => r.ddx != null).map((r) => r.ddx);
    return { pts, ...L.linearFit(pts), g2: ddx.reduce((s, x) => s + x, 0) / ddx.length / 100 / STROBE_T ** 2 };
  };
  a.onDone = (shots, b) => {
    // 讀數：從照片上讀到 0.1 cm（加上約 0.5 mm 的判讀誤差）
    const rows = shots.map((s, k) => ({ k, t: s.t, x: Math.round((s.x * 100 + 0.05 * L.gauss(noise)) * 10) / 10 }));
    rows.forEach((r, i) => { if (i) r.dx = Math.round((r.x - rows[i - 1].x) * 10) / 10; if (i > 1) r.ddx = Math.round((r.dx - rows[i - 1].dx) * 10) / 10; });
    t.set(rows); last = { ball: b, ...fitOf(rows) }; tested.add(b);
    v.step(0); v.step(1);
    v.plot(svgPlot({ w: 420, h: 220, xmin: 0, xmax: 0.45, ymin: 0, ymax: 4.5, xticks: [0, 0.1, 0.2, 0.3, 0.4], yticks: [0, 1, 2, 3, 4], xlabel: 't（s）', ylabel: 'v（m/s）', title: `v–t 圖（${b === 'pp' ? '乒乓球' : '鋼珠'}）：v = Δx ÷ T，畫在每段的中間時刻`, fmtX: (x) => x.toFixed(1),
      series: [{ pts: last.pts, color: 'var(--wave)' }, { fn: (x) => last.a * x + last.b, color: 'var(--wave-2)', dash: true }] }));
    v.msg(`拍好了！照片上有 ${rows.length} 個影子。看看「位移差」那一欄：幾乎都一樣。`, 'good');
    if (tested.size === 2) v.step(3);
  };
  choice(v.ctl, { label: '球', options: [{ text: '鋼珠', value: 'steel' }, { text: '乒乓球', value: 'pp' }], value: 'steel', onChange: (x) => { ball = x; } });
  v.ctl.append(el('div', { class: 'ctl-row' }, btn('放手＋拍照', () => { a.drop(ball); v.msg('暗房裡，頻閃燈每 0.05 秒閃一次……'); }, 'btn primary')));
  v.read('等加速度運動：相鄰兩段相等時間的位移差 Δx₂ − Δx₁ = gT²');
  v.ask({ id: 'g', q: '用鋼珠的數據算出重力加速度 g ＝ ？（位移差 ÷ T²，或 v–t 圖的斜率）', unit: 'm/s²',
    ready: () => (last?.ball === 'steel' ? true : '先用鋼珠拍一次照片。'),
    check: (g) => {
      const ok = within(g, last.a, 0.05) || within(g, last.g2, 0.05);
      if (ok) v.step(2);
      return ok ? { ok, msg: `對！你的數據：v–t 斜率 ${f(last.a, 2)}、位移差平均 ${f(last.g2, 2)} m/s²，都很接近 9.8。` }
        : { ok, msg: within(g, last.a / 100, 0.08) || within(g, last.g2 / 100, 0.08) ? '單位：位移是 cm，要先換成 m。' : within(g, last.g2 * 2, 0.08) ? '不用再乘 2：Δx₂ − Δx₁ = gT²。' : '再算一次：位移差（換成 m）除以 T² = 0.0025 s²。' };
    } });
  v.pick({ id: 'pp', q: '換成乒乓球，測到的加速度比鋼珠小。最主要的原因是？', ready: () => (tested.has('pp') ? true : '先用乒乓球也拍一次。'),
    options: ['乒乓球質量小，重力加速度本來就比較小', '空氣阻力相對於乒乓球的重力比較大', '頻閃燈的時間間隔變了', '乒乓球受到的浮力等於重力'], answer: 1,
    why: '自由落體的加速度和質量無關；乒乓球很輕、截面積大，空氣阻力占重力的比例大，速度越快影響越明顯。' });
}

// ── 物理：雷射測折射率 ──────────────────────────────────────────────
const BLOCKS = { A: { n: 1.49, name: '壓克力' }, B: { n: 1.33, name: '水（裝在薄的半圓形塑膠盒裡）' }, C: { n: 1.52, name: '玻璃' } };
class Refract extends Anim {
  constructor(p) { super(p, { height: 340, label: '雷射通過半圓形透明塊', still: true }); Object.assign(this, { n: 1.49, mode: 'flat', ang: 30 }); }
  angles() {
    if (this.mode === 'flat') return { th1: this.ang, th2: L.refractDeg(this.ang, 1, this.n) };
    const th1 = L.refractDeg(this.ang, this.n, 1);
    return { th1, th2: this.ang, tir: th1 === null };
  }
  render(ctx, W, H) {
    const c = this.c, cx = W / 2, cy = H / 2 - 4, R = Math.min(W * 0.42, 150);
    const P = (deg, r, down) => [cx + r * Math.sin(deg * DEG), cy + (down ? 1 : -1) * r * Math.cos(deg * DEG)];
    // 量角器
    ctx.strokeStyle = c.border; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, R * 1.08, 0, 7); ctx.stroke();
    for (let d = 0; d < 360; d += 5) {
      const a = d * DEG, r1 = R * 1.08, r2 = r1 - (d % 10 === 0 ? 9 : 5);
      ctx.beginPath(); ctx.moveTo(cx + r1 * Math.sin(a), cy - r1 * Math.cos(a)); ctx.lineTo(cx + r2 * Math.sin(a), cy - r2 * Math.cos(a)); ctx.stroke();
      if (d % 30 === 0) { const lab = d <= 90 ? d : d <= 180 ? 180 - d : d <= 270 ? d - 180 : 360 - d; this.text(`${lab}°`, cx + (r1 + 12) * Math.sin(a), cy - (r1 + 12) * Math.cos(a) + 4, { size: 10, align: 'center', color: c.muted }); }
    }
    // 透明塊（下半圓）與法線
    ctx.fillStyle = 'rgba(120,180,230,0.28)'; ctx.strokeStyle = c.text2; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(cx - R, cy); ctx.arc(cx, cy, R, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.setLineDash([5, 4]); ctx.strokeStyle = c.muted; ctx.beginPath(); ctx.moveTo(cx, cy - R * 1.1); ctx.lineTo(cx, cy + R * 1.1); ctx.stroke(); ctx.setLineDash([]);
    this.text('法線', cx + 4, cy - R * 1.1 + 12, { size: 11, color: c.muted });
    this.text('空氣', 10, 18, { size: 12, color: c.text2 }); this.text('透明塊', 10, H - 10, { size: 12, color: c.text2 });
    const { th1, th2, tir } = this.angles();
    const ray = (a, b, alpha = 1, w = 3) => { ctx.strokeStyle = `rgba(227,73,72,${alpha})`; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke(); };
    const C = [cx, cy];
    if (this.mode === 'flat') {
      ray(P(-th1, R * 1.25, false), C); ray(C, P(th2, R * 1.3, true)); ray(C, P(th1, R * 0.9, false), 0.25, 2);
    } else {
      ray(P(-th2, R * 1.3, true), C);
      if (tir) ray(C, P(th2, R * 1.3, true)); else { ray(C, P(th1, R * 1.25, false)); ray(C, P(th2, R * 0.9, true), 0.25, 2); }
    }
    // 角度弧：從法線量到光線（canvas 的角度 0 朝右、順時針為正）
    const arc = (down, pt, color, label) => {
      const n0 = down ? Math.PI / 2 : -Math.PI / 2;
      let d = Math.atan2(pt[1] - cy, pt[0] - cx) - n0;
      while (d > Math.PI) d -= 2 * Math.PI;
      while (d < -Math.PI) d += 2 * Math.PI;
      if (Math.abs(d) < 0.01) return;
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, R * 0.32, n0, n0 + d, d < 0); ctx.stroke();
      const mid = n0 + d / 2;
      this.text(label, cx + R * 0.46 * Math.cos(mid), cy + R * 0.46 * Math.sin(mid) + 4, { size: 12, weight: 700, align: 'center', color, bg: true });
    };
    const c2 = c.wave3 || c.accent;
    if (this.mode === 'flat') { arc(false, P(-th1, R, false), c.wave, 'θ₁'); arc(true, P(th2, R, true), c2, 'θ₂'); }
    else { arc(true, P(-th2, R, true), c2, 'θ₂'); if (!tir) arc(false, P(th1, R, false), c.wave, 'θ₁'); }
    if (tir) this.text('全反射！（延伸）', cx, cy - R * 0.6, { size: 14, weight: 700, align: 'center', color: c.bad, bg: true });
  }
}

function buildSnell(v) {
  const a = v.anim(new Refract(v.stage));
  let block = 'A';
  const solved = new Set();
  const rd = (x) => Math.round(x * 2) / 2; // 量角器讀到 0.5°
  const t = v.table([{ h: '透明塊', k: 'b' }, { h: 'θ₁（空氣）', f: (r) => `${f(r.t1, 1)}°` }, { h: 'θ₂（塊中）', f: (r) => `${f(r.t2, 1)}°` }, { h: 'sin θ₁', f: (r) => f(Math.sin(r.t1 * DEG), 3) }, { h: 'sin θ₂', f: (r) => f(Math.sin(r.t2 * DEG), 3) }]);
  const mine = () => t.rows.filter((r) => r.b === block && r.t2 > 0);
  const slope = () => L.slopeThroughOrigin(mine().map((r) => ({ x: Math.sin(r.t2 * DEG), y: Math.sin(r.t1 * DEG) })));
  const sync = () => {
    a.refresh();
    const { th1, th2, tir } = a.angles();
    v.read(tir ? `θ₂ = ${f(rd(th2))}°：<b>沒有折射光</b>，光全部反射回透明塊裡（全反射，必修不考）。` : `θ₁ = <b>${f(rd(th1))}°</b>　θ₂ = <b>${f(rd(th2))}°</b>　（量角器讀到 0.5°）`);
  };
  const redraw = () => {
    const rows = mine();
    const series = [{ pts: rows.map((r) => ({ x: Math.sin(r.t2 * DEG), y: Math.sin(r.t1 * DEG) })), color: 'var(--wave)' }];
    if (rows.length >= 2) { const k = slope(); series.push({ fn: (x) => (k * x <= 1 ? k * x : NaN), color: 'var(--wave-2)', dash: true }); }
    v.plot(svgPlot({ w: 420, h: 220, xmin: 0, xmax: 1, ymin: 0, ymax: 1, xticks: [0, 0.2, 0.4, 0.6, 0.8, 1], yticks: [0, 0.2, 0.4, 0.6, 0.8, 1], xlabel: 'sin θ₂', ylabel: 'sin θ₁', title: `透明塊 ${block}：sin θ₁ 對 sin θ₂`, fmtX: (x) => x.toFixed(1), fmtY: (x) => x.toFixed(1), series }));
  };
  choice(v.ctl, { label: '透明塊', options: Object.keys(BLOCKS).map((k) => ({ text: `未知 ${k}`, value: k })), value: 'A', onChange: (k) => { block = k; a.n = BLOCKS[k].n; sync(); redraw(); } });
  choice(v.ctl, { label: '射入方式', options: [{ text: '從平面射入', value: 'flat' }, { text: '從弧面射入（延伸）', value: 'arc' }], value: 'flat', onChange: (m) => { a.mode = m; sync(); } });
  slider(v.ctl, { label: '入射角', min: 0, max: 85, value: 30, step: 1, format: (x) => `${x}°`, onInput: (x) => { a.ang = x; sync(); } });
  v.ctl.append(el('div', { class: 'ctl-row' }, btn('記錄', () => {
    const { th1, th2, tir } = a.angles();
    if (tir) { v.msg('全反射時沒有折射光，量不到 θ₁。把角度轉小一點。', 'bad'); return; }
    if (rd(th1) === 0) { v.msg('0° 時光不偏折（sin 0 = 0），對求斜率沒有幫助，換個角度吧。'); return; }
    if (mine().some((r) => Math.abs(r.t1 - rd(th1)) < 1)) { v.msg('這個角度記過了，換一個角度。'); return; }
    t.add({ b: block, t1: rd(th1), t2: rd(th2) }); v.step(1); if (mine().length >= 4) v.step(2);
    redraw(); v.msg(`記錄了第 ${mine().length} 組（透明塊 ${block}）。`);
  }, 'btn primary')));
  sync(); redraw(); v.step(0);
  v.ask({ id: 'n', q: '由圖的斜率求出你選的透明塊的折射率 n ＝ ？', ready: () => (mine().length >= 4 ? true : `透明塊 ${block} 至少要記 4 組不同的角度（目前 ${mine().length} 組）。`),
    check: (n) => {
      const k = slope(), ok = within(n, k, 0.03);
      if (ok) { solved.add(block); v.step(3); }
      return ok ? { ok, msg: `對！斜率 ${f(k, 2)}。透明塊 ${block} 是${BLOCKS[block].name}（n ≈ ${BLOCKS[block].n}）。` } : { ok, msg: within(1 / n, k, 0.03) ? '倒過來了：n = sin θ₁ ÷ sin θ₂（空氣那邊的角比較大）。' : '看圖：通過原點那條線的斜率 = sin θ₁ ÷ sin θ₂。' };
    } });
  v.pick({ id: 'freq', q: '光從空氣進入透明塊時，下列哪一個量「不變」？', options: ['速率', '波長', '頻率', '斜射時的前進方向'], answer: 2,
    why: '頻率由光源決定，進入介質不變；速率變成 c/n，波長也變成 1/n。波動說用「變慢」解釋折射，而這正是傅科量到的結果。' });
}

// ── 物理：電磁感應 ──────────────────────────────────────────────────
const SPEEDS = { 慢: 1.5, 快: 3.5 };
const GALV = 0.015; // 檢流計每格對應的電動勢（相對單位），讓 200 匝快推時接近滿格
class Induct extends Anim {
  constructor(p) {
    super(p, { height: 290, label: '磁鐵、線圈與檢流計' });
    Object.assign(this, { z: -6, zt: -6, v: 0, N: 100, pole: 1, needle: 0, auto: null, peak: 0, dirs: new Set(), speed: null, manual: false });
  }
  update(dt) {
    if (dt <= 0) return;
    const z0 = this.z;
    if (this.auto) {
      this.z += this.auto.v * dt;
      if ((this.auto.v > 0 && this.z >= this.auto.to) || (this.auto.v < 0 && this.z <= this.auto.to)) { this.z = this.auto.to; this.auto = null; }
      this.zt = this.z; this.onMove?.(this.z);
    } else this.z += (this.zt - this.z) * Math.min(1, dt * 10); // 滑桿拖動：磁鐵平滑地跟上，速度就是拖的快慢
    this.v = (this.z - z0) / dt;
    if (Math.abs(this.v) > 0.05) this.dirs.add(Math.sign(this.v));
    const target = clamp(L.inductionEMF(this.z, this.v, { N: this.N, pole: this.pole }) * GALV, -10.6, 10.6);
    this.needle += (target - this.needle) * Math.min(1, dt / 0.05);
    if (Math.abs(this.needle) > Math.abs(this.peak)) this.peak = this.needle;
  }
  render(ctx, W, H) {
    const c = this.c, cx = W / 2 + 60, cy = H - 80, sc = Math.min(38, (cx - 60) / 6.6), coilR = 34;
    // 線圈
    const turns = this.N === 200 ? 16 : 9, len = 2 * sc;
    ctx.strokeStyle = '#c47a2c'; ctx.lineWidth = 2;
    for (let i = 0; i < turns; i++) { const x = cx - len / 2 + (len * i) / (turns - 1); ctx.beginPath(); ctx.ellipse(x, cy, 6, coilR, 0, 0, 7); ctx.stroke(); }
    this.text(`${this.N} 匝`, cx, cy + coilR + 18, { size: 12, align: 'center', color: c.text2 });
    // 導線到檢流計
    const gx = cx, gy = 62;
    ctx.strokeStyle = c.text2; ctx.lineWidth = 1.5; ctx.beginPath();
    ctx.moveTo(cx - len / 2, cy - coilR); ctx.lineTo(cx - len / 2, gy + 30); ctx.lineTo(gx - 40, gy + 30);
    ctx.moveTo(cx + len / 2, cy - coilR); ctx.lineTo(cx + len / 2, gy + 30); ctx.lineTo(gx + 40, gy + 30); ctx.stroke();
    // 檢流計（中央零點）
    ctx.fillStyle = c.surface2; ctx.strokeStyle = c.text; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(gx, gy + 30, 52, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    for (let k = -10; k <= 10; k += 2) { const a = -Math.PI / 2 + (k / 10) * 0.9; ctx.beginPath(); ctx.moveTo(gx + 44 * Math.cos(a), gy + 30 + 44 * Math.sin(a)); ctx.lineTo(gx + 50 * Math.cos(a), gy + 30 + 50 * Math.sin(a)); ctx.stroke(); }
    const na = -Math.PI / 2 + (clamp(this.needle, -10.5, 10.5) / 10) * 0.9;
    ctx.strokeStyle = c.bad; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(gx, gy + 30); ctx.lineTo(gx + 46 * Math.cos(na), gy + 30 + 46 * Math.sin(na)); ctx.stroke();
    this.text('G', gx, gy + 24, { size: 13, weight: 700, align: 'center', color: c.text });
    this.text(`${f(this.needle, 1)} 格`, gx + 62, gy + 26, { size: 12, color: c.text2 });
    // 磁鐵：中心在 z（以線圈半徑為單位），長度和線圈一樣
    const mx = cx + this.z * sc, mw = 2 * sc, mh = 24;
    const right = this.pole > 0 ? ['N', '#e34948'] : ['S', '#2a78d6'], left = this.pole > 0 ? ['S', '#2a78d6'] : ['N', '#e34948'];
    ctx.fillStyle = left[1]; ctx.fillRect(mx - mw / 2, cy - mh / 2, mw / 2, mh);
    ctx.fillStyle = right[1]; ctx.fillRect(mx, cy - mh / 2, mw / 2, mh);
    this.text(left[0], mx - mw / 4, cy + 5, { size: 13, weight: 700, align: 'center', color: '#fff' });
    this.text(right[0], mx + mw / 4, cy + 5, { size: 13, weight: 700, align: 'center', color: '#fff' });
    if (Math.abs(this.v) > 0.05) this.arrow(mx, cy - mh / 2 - 10, mx + Math.sign(this.v) * 30, cy - mh / 2 - 10, { color: c.accent, width: 2 });
    // 線圈前面的半邊再畫一次，看起來像磁鐵穿進線圈裡
    ctx.strokeStyle = '#c47a2c'; ctx.lineWidth = 2;
    for (let i = 0; i < turns; i++) { const x = cx - len / 2 + (len * i) / (turns - 1); ctx.beginPath(); ctx.ellipse(x, cy, 6, coilR, 0, -Math.PI / 2, Math.PI / 2); ctx.stroke(); }
  }
}

function buildInduct(v) {
  const a = v.anim(new Induct(v.stage));
  const t = v.table([{ h: '#', f: (r) => String(t.rows.indexOf(r) + 1) }, { h: '動作', k: 'act' }, { h: '速度', k: 'spd' }, { h: '匝數', k: 'N' }, { h: '朝線圈的極', k: 'pole' }, { h: '最大偏轉（格）', f: (r) => (Math.abs(r.peak) > 10.4 ? '超出刻度' : f(r.peak, 1)) }]);
  const pos = slider(v.ctl, { label: '磁鐵位置', min: -6, max: 0, value: -6, step: 0.01, format: (x) => (x > -0.6 ? '在線圈裡' : `${f(-x, 1)} 格外`), onInput: (x) => { a.auto = null; a.zt = x; a.manual = true; a.play(); } });
  a.onMove = (z) => pos.set(z);
  const auto = (dir, s) => {
    const to = dir > 0 ? 0 : -6;
    if (Math.abs(a.z - to) < 0.05) { v.msg(dir > 0 ? '磁鐵已經在線圈裡了，先把它拉出來。' : '磁鐵已經在外面了，先推進去。', 'bad'); return; }
    a.auto = { v: dir * SPEEDS[s], to }; a.speed = a.speed && a.speed !== s ? '混合' : s; a.play();
  };
  v.ctl.append(el('div', { class: 'ctl-row' }, btn('推入（慢）', () => auto(1, '慢')), btn('推入（快）', () => auto(1, '快')), btn('拉出（慢）', () => auto(-1, '慢')), btn('拉出（快）', () => auto(-1, '快'))));
  choice(v.ctl, { label: '線圈', options: [{ text: '100 匝', value: 100 }, { text: '200 匝', value: 200 }], value: 100, onChange: (n) => { a.N = n; } });
  choice(v.ctl, { label: '朝線圈的極', options: [{ text: 'N 極', value: 1 }, { text: 'S 極', value: -1 }], value: 1, onChange: (p) => { a.pole = p; } });
  v.ctl.append(el('div', { class: 'ctl-row' }, btn('記錄最大偏轉', () => {
    if (a.auto) { v.msg('磁鐵還在動，等它停下來再記錄。'); return; }
    const act = a.dirs.size === 0 ? '靜止' : a.dirs.size > 1 ? '來回' : a.dirs.has(1) ? '推入' : '拉出';
    const spd = act === '靜止' ? '—' : a.manual || !a.speed ? '手拉' : a.speed;
    t.add({ act, spd, N: a.N, pole: a.pole > 0 ? 'N' : 'S', peak: act === '靜止' ? 0 : Math.round(a.peak * 10) / 10 });
    a.peak = 0; a.dirs = new Set(); a.speed = null; a.manual = false;
    v.step(1); check();
    v.msg(act === '來回' ? '這次推進又拉出，兩個方向混在一起；下次一次只做一個動作。' : `記錄：${act}${spd !== '—' ? `（${spd}）` : ''}。`);
  }, 'btn primary')));
  v.read('感應電流 ∝ 磁通量的變化率。檢流計零點在中央，往左、往右代表電流方向相反。');
  v.need('still', '磁鐵靜止 → 沒有電流');
  v.need('dir', '推入、拉出 → 偏轉方向相反');
  v.need('speed', '推得快 → 偏轉比較大');
  v.need('turns', '匝數多 → 偏轉比較大');
  v.need('pole', '換另一極 → 方向相反');
  const same = (r, s, keys) => keys.every((k) => r[k] === s[k]);
  const check = () => {
    const R = t.rows.filter((r) => ['推入', '拉出'].includes(r.act) && ['慢', '快'].includes(r.spd) && Math.abs(r.peak) <= 10.4);
    const any = (fn) => R.some((r) => R.some((s) => r !== s && fn(r, s)));
    if (t.rows.some((r) => r.act === '靜止')) v.goal('still');
    if (any((r, s) => r.act === '推入' && s.act === '拉出' && same(r, s, ['N', 'pole']) && Math.sign(r.peak) === -Math.sign(s.peak))) v.goal('dir');
    if (any((r, s) => r.spd === '快' && s.spd === '慢' && same(r, s, ['act', 'N', 'pole']) && Math.abs(r.peak) > Math.abs(s.peak))) v.goal('speed');
    if (any((r, s) => r.N === 200 && s.N === 100 && same(r, s, ['act', 'spd', 'pole']) && Math.abs(r.peak) > Math.abs(s.peak))) v.goal('turns');
    if (any((r, s) => r.pole === 'N' && s.pole === 'S' && same(r, s, ['act', 'spd', 'N']) && Math.sign(r.peak) === -Math.sign(s.peak))) { v.goal('pole'); }
    const done = [...v.goals.entries()].filter(([k, g]) => k !== 'stay' && g.done).length;
    if (done >= 5) v.step(3); else if (done >= 2) v.step(2);
  };
  v.step(0);
  v.pick({ id: 'stay', q: '把磁鐵（N 極朝線圈）推進線圈後，讓它停在線圈裡不動。檢流計的指針會？', options: ['持續偏向推入時的方向', '回到零', '偏向相反的方向並停在那裡', '一直來回擺動'], answer: 1,
    why: '有電流的條件是磁通量「在變化」。磁鐵停住，線圈裡的磁場雖然很強，但不再變化，所以沒有感應電流。' });
}

// ── 生物：複式顯微鏡 ────────────────────────────────────────────────
const DOF = { 4: 2.5, 10: 1, 40: 0.3 };            // 景深（調焦刻度）：倍率越高越淺，越難對焦
const BRIGHT = { 4: 1, 10: 0.85, 40: 0.6 };        // 倍率越高，進到眼睛的光越少
class Scope extends Anim {
  constructor(p, cfg) { super(p, { height: 400, label: '顯微鏡的視野（像是倒立的）', still: true }); Object.assign(this, cfg); }
  /** 目標細胞的中心在畫面上離視野中心多遠（以視野半徑為 1）。 */
  targetOffset() { const fov = L.fieldDiameterMM(this.obj), tc = this.target; return Math.hypot(tc.cx + this.ox, tc.cy + this.oy) / (fov / 2); }
  blur() { return Math.abs(this.z - this.z0) / DOF[this.obj]; }
  render(ctx, W, H) {
    ctx.fillStyle = '#050505'; ctx.fillRect(0, 0, W, H);
    const R = Math.min(W / 2 - 10, H / 2 - 22), cx = W / 2, cy = H / 2 - 6, fov = L.fieldDiameterMM(this.obj), sc = R / (fov / 2);
    const b = this.blur();
    // 倒像：玻片上的點 q 實際在 q + o（o 是玻片被推動的量），像在 C − (q + o)·倍率
    const S = (qx, qy) => [cx - (qx + this.ox) * sc, cy - (qy + this.oy) * sc];
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.clip();
    ctx.fillStyle = '#f2ead2'; ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R);
    ctx.globalAlpha = clamp(1 / (1 + b * 0.9), 0.06, 1);
    ctx.lineWidth = Math.min(9, 1 + b * 1.6) * (this.obj === 40 ? 1.6 : 1);
    const lim = fov / 2 + 0.4;
    for (const cell of this.cells) {
      if (Math.abs(cell.cx + this.ox) > lim || Math.abs(cell.cy + this.oy) > lim) continue;
      const [x, y] = S(cell.x + cell.w, cell.y + cell.h);
      if (cell === this.target) { ctx.fillStyle = 'rgba(190,110,60,0.35)'; ctx.fillRect(x, y, cell.w * sc, cell.h * sc); }
      ctx.strokeStyle = '#a3773d'; ctx.strokeRect(x, y, cell.w * sc, cell.h * sc);
      const [nx, ny] = S(cell.x + cell.nx * cell.w, cell.y + cell.ny * cell.h), nr = (cell === this.target ? 0.014 : 0.011) * sc;
      ctx.fillStyle = cell === this.target ? 'rgba(105,45,20,0.95)' : 'rgba(150,95,45,0.75)';
      ctx.beginPath(); ctx.ellipse(nx, ny, Math.max(0.8, nr * 1.3), Math.max(0.8, nr), 0, 0, 7); ctx.fill();
    }
    // 一個氣泡：黑色的粗邊、中間比較亮
    const [bx, by] = S(this.bubble.x, this.bubble.y), br = this.bubble.r * sc;
    if (br < 3 * R) { ctx.strokeStyle = '#1d1d1d'; ctx.lineWidth = Math.max(2, br * 0.18) + b; ctx.beginPath(); ctx.arc(bx, by, br, 0, 7); ctx.stroke(); }
    ctx.globalAlpha = 1;
    ctx.fillStyle = `rgba(0,0,0,${clamp(1 - this.light * BRIGHT[this.obj], 0, 0.93)})`; ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R);
    if (this.cracked) {
      ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2; ctx.beginPath();
      ctx.moveTo(cx - R * 0.7, cy - R * 0.2); ctx.lineTo(cx - R * 0.1, cy + R * 0.05); ctx.lineTo(cx + R * 0.3, cy - R * 0.4); ctx.moveTo(cx - R * 0.1, cy + R * 0.05); ctx.lineTo(cx + R * 0.2, cy + R * 0.6); ctx.stroke();
    }
    ctx.restore();
    ctx.strokeStyle = '#555'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
    // 目鏡裡的指針，標出視野中央
    ctx.strokeStyle = 'rgba(0,0,0,0.7)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(cx - R * 0.7, cy - R * 0.7); ctx.lineTo(cx - 6, cy - 6); ctx.stroke();
    if (this.obj === 10) {
      ctx.setLineDash([6, 4]); ctx.strokeStyle = 'rgba(42,120,214,0.9)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(cx - R, cy + 0.5); ctx.lineTo(cx + R, cy + 0.5); ctx.stroke(); ctx.setLineDash([]);
      this.text('視野直徑 1.8 mm', cx, cy + R + 14, { size: 12, align: 'center', color: '#9cc3f0' });
    }
    this.text(`物鏡 ${this.obj}×（總倍率 ${10 * this.obj}×）`, 12, 20, { size: 13, weight: 700, color: '#eee' });
    if (b > 1) this.text(b > 4 ? '很模糊' : '有點模糊', W - 12, 20, { size: 12, align: 'right', color: '#f0b429' });
  }
}

function buildScope(v) {
  // 洋蔥表皮：一排排長方形細胞，長度 L（約 0.25～0.32 mm）、寬約 0.07 mm
  const Lmm = rand(0.25, 0.32), hmm = 0.07, cells = [];
  for (let y = -3; y < 3; y += hmm) {
    let x = -4 - Math.random() * Lmm;
    while (x < 4) { const w = Lmm * rand(0.85, 1.15); cells.push({ x, y, w, h: hmm, cx: x + w / 2, cy: y + hmm / 2, nx: rand(0.25, 0.75), ny: rand(0.3, 0.7) }); x += w; }
  }
  const target = cells.reduce((best, c) => (Math.hypot(c.cx - 0.3, c.cy + 0.2) < Math.hypot(best.cx - 0.3, best.cy + 0.2) ? c : best));
  // 一開始，目標出現在 4× 視野的左上方：像的位置 = −(q + o)·倍率，要讓 q + o 為正
  const a = v.anim(new Scope(v.stage, { cells, target, bubble: { x: -0.9, y: 0.55, r: 0.16 }, obj: 4, z: 20, z0: Math.round(rand(46, 62)) + rand(0.2, 0.8), light: 0.8, ox: 0.75 - target.cx, oy: 0.62 - target.cy }));
  const st = { coarse: 20, fine: 0, sawBubble: false, wrongWay: 0 };
  const sync = () => {
    a.z = st.coarse + st.fine / 5; a.refresh();
    const off = a.targetOffset(), b = a.blur(), fov = L.fieldDiameterMM(a.obj);
    v.read(`總放大倍率 = 目鏡 10× × 物鏡 ${a.obj}× = <b>${10 * a.obj} 倍</b>　視野直徑約 <b>${f(fov, 2)} mm</b>　${b <= 1 ? '✓ 清楚' : '（還沒對準焦距）'}`);
    if (b <= 1 && a.obj === 4) v.step(0);
    if (off < 0.15 && b <= 1 && a.obj === 40) { v.goal('center'); v.step(2); }
    if (off < 0.2) v.step(1);
    if (!st.sawBubble && a.obj >= 10 && b <= 1.5 && Math.hypot(a.bubble.x + a.ox, a.bubble.y + a.oy) < fov / 2) { st.sawBubble = true; v.msg('那個黑色粗邊的圓圈是氣泡，不是細胞。蓋蓋玻片時從一邊斜斜放下，就比較不會有氣泡。'); }
  };
  const move = (dx, dy, name) => {
    const fov = L.fieldDiameterMM(a.obj), before = a.targetOffset();
    a.ox += dx * fov * 0.07; a.oy += dy * fov * 0.07; sync();
    const after = a.targetOffset();
    if (after > before && before < 1.2) { st.wrongWay++; if (st.wrongWay >= 2) v.msg(`玻片往${name}，像卻往反方向跑：顯微鏡的像上下左右都顛倒。目標偏哪邊，玻片就往哪邊推。`); }
    else if (after < before) v.msg('');
  };
  choice(v.ctl, { label: '物鏡', options: [{ text: '4×', value: 4 }, { text: '10×', value: 10 }, { text: '40×', value: 40 }], value: 4, onChange: (o) => {
    const prev = a.obj; a.obj = o; sync();
    if (o === 40 && a.targetOffset() > 1) v.msg('目標不在視野裡了！換高倍之前，要先在低倍下把目標移到視野中央。', 'bad');
    else if (o > prev) v.msg('換到高倍：視野變小、變暗了。只轉細調節輪就好。');
  } });
  const coarse = slider(v.ctl, { label: '粗調節輪', min: 0, max: 100, value: st.coarse, step: 1, format: (x) => String(x), onInput: (x) => {
    if (a.obj === 40) {
      a.cracked = true; a.refresh(); v.msg('啪！高倍物鏡離玻片很近，轉粗調節輪壓破了蓋玻片。高倍時只能用細調節輪。（已經幫你換一片新的）', 'bad');
      v.later(() => { a.cracked = false; a.refresh(); }, 2200);
      coarse.set(st.coarse); return;
    }
    st.coarse = x; sync();
  } });
  slider(v.ctl, { label: '細調節輪', min: -10, max: 10, value: 0, step: 0.1, format: (x) => x.toFixed(1), onInput: (x) => {
    st.fine = x; sync();
    if (a.obj === 40 && Math.abs(x) >= 10 && a.blur() > 1) v.msg('細調節輪轉到底了還是模糊：先換回 10×，用粗調節輪對準，再換 40×。');
  } });
  slider(v.ctl, { label: '亮度', min: 0.2, max: 1, value: 0.8, step: 0.05, format: (x) => `${Math.round(x * 100)}%`, onInput: (x) => { a.light = x; sync(); } });
  v.ctl.append(el('div', { class: 'scope-pad', role: 'group', 'aria-label': '移動玻片' },
    el('span', {}), btn('玻片 ↑', () => move(0, -1, '上')), el('span', {}),
    btn('玻片 ←', () => move(-1, 0, '左')), el('span', { class: 'small muted' }, '推玻片'), btn('玻片 →', () => move(1, 0, '右')),
    el('span', {}), btn('玻片 ↓', () => move(0, 1, '下')), el('span', {})));
  sync();
  v.need('center', '用 40× 看清楚目標細胞（在視野中央、對準焦距）');
  v.ask({ id: 'len', q: '用 10× 物鏡看：視野直徑 1.8 mm（藍色虛線），沿著虛線數一數排了幾個細胞，算出一個細胞的長度約為多少 µm？', unit: 'µm',
    check: (x) => {
      const ok = within(x, Lmm * 1000, 0.15);
      if (ok) v.step(3);
      return ok ? { ok, msg: `對！這片洋蔥表皮細胞平均長約 ${Math.round(Lmm * 1000)} µm（1 mm = 1000 µm）。` } : { ok, msg: within(x, Lmm, 0.15) ? '單位是 µm：1 mm = 1000 µm。' : '細胞長度 = 視野直徑 ÷ 直徑上的細胞數。記得切到 10× 物鏡再數。' };
    } });
  v.pick({ id: 'area', q: '從 10× 物鏡換成 40× 物鏡，視野中能看到的細胞「數目」約變為原來的多少？', options: ['4 倍', '1/4', '1/16', '16 倍'], answer: 2,
    why: '直徑變 1/4，面積變 (1/4)² = 1/16，看得到的細胞數目大約也剩 1/16；同一條直徑上排的細胞數才是 1/4。' });
}

// ── 生物：過氧化氫酶 ────────────────────────────────────────────────
const MATERIALS = { liver: '新鮮肝臟', potato: '馬鈴薯', boiled: '煮過的肝臟', mno2: '二氧化錳' };
const SHORT = { liver: '肝臟', potato: '馬鈴薯', boiled: '煮過', mno2: 'MnO₂' };
const BATHS = [0, 20, 37, 60, 80];
/** 60 秒內的泡沫活性（示意）。二氧化錳是無機催化劑：溫度越高越快，不會變性。 */
const catalyst = (m, T) => (m === 'mno2' ? 0.6 * Math.pow(2, (T - 37) / 10) : L.catalaseActivity(T, m));
const FOAM_MAX = 70; // 試管上方的空間（mm），超過就溢出來
const FOAM = 'rgb(226,220,198)'; // 泡沫用淡米色：亮色、暗色背景上都看得到
class Catalase extends Anim {
  constructor(p) { super(p, { height: 320, label: '水浴裡的試管和泡沫' }); this.timeScale = 4; this.cur = null; this.rack = []; this.T = 37; this.bub = []; }
  start(m, T, again = false) { this.cur = { m, T, a: catalyst(m, T), t: 0, H: 0, done: false, again }; this.play(); }
  update(dt) {
    const c = this.cur;
    if (!c || c.done) return;
    c.t = Math.min(60, c.t + dt);
    c.H = Math.min(FOAM_MAX + 5, 55 * c.a * (1 - Math.exp(-c.t / 15)));
    if (c.a > 0.02 && Math.random() < dt * 6) this.bub.push({ x: Math.random(), y: 0, s: 1 + Math.random() * 2 });
    if (c.t >= 60) { c.done = true; this.onDone?.(c); }
  }
  render(ctx, W, H) {
    const c = this.c, cur = this.cur, tx = Math.min(W * 0.32, 150), tw = 30, top = 34, liq = 250, px = 2.6;
    const T = cur?.T ?? this.T, warm = clamp(T / 80, 0, 1);
    ctx.fillStyle = `rgba(${Math.round(90 + 150 * warm)},${Math.round(160 - 60 * warm)},${Math.round(230 - 170 * warm)},0.28)`;
    ctx.fillRect(tx - 60, 170, 120, H - 186); ctx.strokeStyle = c.text2; ctx.lineWidth = 2; ctx.strokeRect(tx - 60, 170, 120, H - 186);
    this.text(`水浴 ${T} ℃`, tx, H - 24, { size: 12, align: 'center', color: c.text });
    ctx.strokeStyle = c.text; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(tx - tw / 2, top); ctx.lineTo(tx - tw / 2, liq + 20); ctx.arc(tx, liq + 20, tw / 2, Math.PI, 0, true); ctx.lineTo(tx + tw / 2, top); ctx.stroke();
    ctx.fillStyle = 'rgba(200,225,245,0.8)'; ctx.fillRect(tx - tw / 2 + 2, liq, tw - 4, 34);
    if (cur) {
      ctx.fillStyle = cur.m === 'mno2' ? '#2d2a28' : cur.m === 'potato' ? '#e8dca8' : cur.m === 'boiled' ? '#8a6a5a' : '#7a2420';
      ctx.beginPath(); ctx.ellipse(tx, liq + 26, 9, 6, 0, 0, 7); ctx.fill();
      const h = Math.min(cur.H, FOAM_MAX) * px;
      ctx.fillStyle = FOAM; ctx.fillRect(tx - tw / 2 + 2, liq - h, tw - 4, h);
      ctx.strokeStyle = 'rgba(150,140,120,0.9)'; ctx.lineWidth = 1;
      for (const b of this.bub) { const y = liq - b.y * h; ctx.beginPath(); ctx.arc(tx - tw / 2 + 4 + b.x * (tw - 8), y, b.s, 0, 7); ctx.stroke(); b.y = Math.min(1, b.y + 0.02); }
      this.bub = this.bub.filter((b) => b.y < 1).slice(-60);
      if (cur.H > FOAM_MAX) { ctx.fillStyle = FOAM; ctx.beginPath(); ctx.ellipse(tx, top - 4, 22, 10, 0, 0, 7); ctx.fill(); this.text('溢出來了！', tx + 30, top + 4, { size: 13, weight: 700, color: c.bad }); }
      this.text(`${MATERIALS[cur.m]}　${f(cur.t, 0)} / 60 秒`, tx, 20, { size: 12, align: 'center', color: c.text2 });
    }
    // 尺（mm），零點在液面
    const rx = tx + tw / 2 + 8;
    ctx.strokeStyle = c.text2; ctx.lineWidth = 1;
    for (let mm = 0; mm <= FOAM_MAX; mm += 5) { const y = liq - mm * px; ctx.beginPath(); ctx.moveTo(rx, y); ctx.lineTo(rx + (mm % 10 ? 4 : 8), y); ctx.stroke(); if (mm % 20 === 0) this.text(`${mm}`, rx + 11, y + 4, { size: 10, color: c.muted }); }
    this.text('mm', rx + 11, liq - FOAM_MAX * px - 8, { size: 10, color: c.muted });
    // 做過的試管排在右邊
    this.rack.slice(-6).forEach((r, i) => {
      const x = tx + 110 + i * 42; if (x > W - 16) return;
      const hh = Math.min(r.H, FOAM_MAX) * 1.2, y0 = 260;
      ctx.strokeStyle = c.text2; ctx.lineWidth = 1.5; ctx.strokeRect(x - 8, y0 - 90, 16, 100);
      ctx.fillStyle = FOAM; ctx.fillRect(x - 7, y0 - hh, 14, hh);
      this.text(`${r.T}℃`, x, y0 + 24, { size: 10, align: 'center', color: c.text2 });
      this.text(SHORT[r.m], x, y0 + 38, { size: 10, align: 'center', color: c.muted });
    });
  }
}

function buildCatalase(v) {
  const a = v.anim(new Catalase(v.stage));
  let m = 'liver', T = 37;
  const st = { reused: false };
  const t = v.table([{ h: '材料', f: (r) => MATERIALS[r.m] + (r.again ? '（再加一次）' : '') }, { h: '水浴溫度', f: (r) => `${r.T} ℃` }, { h: '60 秒的泡沫高度', f: (r) => (r.H > FOAM_MAX ? `> ${FOAM_MAX} mm（溢出）` : `${r.H} mm`) }]);
  const redraw = () => {
    const col = { liver: '#c0392b', potato: '#d68910', boiled: '#7f8c8d', mno2: 'var(--text)' };
    const series = Object.keys(MATERIALS).map((k) => ({ pts: t.rows.filter((r) => r.m === k && !r.again).map((r) => ({ x: r.T, y: r.H })), color: col[k], label: SHORT[k] })).filter((s) => s.pts.length);
    v.plot(svgPlot({ w: 420, h: 220, xmin: 0, xmax: 85, ymin: 0, ymax: FOAM_MAX, xticks: [0, 20, 37, 60, 80], yticks: [0, 20, 40, 60], xlabel: '溫度（℃）', ylabel: '泡沫高度（mm）', title: '泡沫高度與溫度（示意；空心圈表示溢出）', series }));
  };
  a.onDone = (c) => {
    const H = c.H > FOAM_MAX ? FOAM_MAX + 1 : Math.max(0, Math.round(c.H + (c.H > 1 ? rand(-1, 1) : 0)));
    t.add({ m: c.m, T: c.T, H, again: c.again }); a.rack.push({ m: c.m, T: c.T, H }); redraw();
    v.step(0);
    const rows = t.rows.filter((r) => !r.again);
    if (new Set(rows.filter((r) => r.m === 'liver').map((r) => r.T)).size >= 4 && rows.some((r) => r.m === 'boiled')) v.step(1);
    if (new Set(rows.filter((r) => r.m === 'mno2').map((r) => r.T)).size >= 2) v.step(2);
    if (c.again) { st.reused = true; v.msg(c.a > 0.05 ? '同一塊肝臟又冒出泡沫了：酵素在反應後沒有被用掉，可以重複作用。' : '還是沒有泡沫：煮過的酵素已經變性，加再多雙氧水也沒用。'); }
    else v.msg(H < 3 ? '幾乎沒有泡沫。' : H > FOAM_MAX ? '反應太快，泡沫衝出試管了！' : `泡沫高度 ${H} mm，已記錄。`);
  };
  choice(v.ctl, { label: '材料', options: Object.entries(MATERIALS).map(([k, n]) => ({ text: n, value: k })), value: 'liver', onChange: (x) => { m = x; } });
  choice(v.ctl, { label: '水浴', options: BATHS.map((x) => ({ text: `${x} ℃`, value: x })), value: 37, onChange: (x) => { T = x; a.T = x; a.refresh(); } });
  v.ctl.append(el('div', { class: 'ctl-row' },
    btn('加入並計時 60 秒', () => { if (a.cur && !a.cur.done) { v.msg('上一支試管還在計時。'); return; } a.start(m, T); v.msg(`2 mL 雙氧水（加一滴清潔劑讓氣體變成泡沫）＋${MATERIALS[m]}，放在 ${T} ℃ 的水浴……`); }, 'btn primary'),
    btn('伸進帶火星的線香', () => { const c = a.cur; if (!c) { v.msg('先做一次反應。'); return; } v.msg(c.H > 8 ? '線香復燃了！冒出來的氣體是氧氣：2H₂O₂ → 2H₂O + O₂。' : '線香沒有復燃：這支試管幾乎沒有產生氧氣。', c.H > 8 ? 'good' : ''); if (c.H > 8) v.step(3); }),
    btn('同一支試管再加 2 mL 雙氧水', () => { const c = a.cur; if (!c?.done) { v.msg('先完成一次 60 秒的反應。'); return; } a.start(c.m, c.T, true); })));
  v.read('過氧化氫酶：2H₂O₂ → 2H₂O + O₂。泡沫越高，60 秒內放出的氧氣越多，酵素活性越大。');
  redraw();
  const ready = () => {
    const rows = t.rows.filter((r) => !r.again);
    const liverT = new Set(rows.filter((r) => r.m === 'liver').map((r) => r.T)).size, mT = new Set(rows.filter((r) => r.m === 'mno2').map((r) => r.T)).size;
    if (liverT < 4) return `新鮮肝臟至少要做 4 種溫度（目前 ${liverT} 種）。`;
    if (!rows.some((r) => r.m === 'boiled')) return '還缺對照組：煮過的肝臟。';
    if (mT < 2) return `二氧化錳至少做 2 種溫度（目前 ${mT} 種）。`;
    return true;
  };
  v.pick({ id: 'denat', q: '肝臟在 80 ℃ 幾乎不冒泡，二氧化錳在 80 ℃ 卻冒得更多。最合理的解釋是？', ready,
    options: ['高溫讓雙氧水先分解光了', '過氧化氫酶是蛋白質，高溫使它變性；二氧化錳不會變性', '肝臟在高溫下死掉，細胞不再需要氧氣', '二氧化錳也是一種耐高溫的酵素'], answer: 1,
    why: '酵素的催化靠特定的立體結構，太熱會被破壞（變性），而且冷卻後也回不來。無機催化劑沒有這個問題，溫度越高反應越快。' });
  v.pick({ id: 'control', q: '「煮過的肝臟」這一組的目的是什麼？', ready,
    options: ['當作對照組：確認冒泡是肝臟裡有活性的酵素造成的', '增加樣本數，讓平均值更準', '找出最適溫度', '讓肝臟比較容易切碎'], answer: 0,
    why: '只改變「酵素有沒有活性」這一個條件，其他都一樣。煮過的不冒泡，才能說泡沫來自酵素，而不是肝臟的其他東西或雙氧水自己分解。' });
}

// ── 生物：葉盤浮沉 ──────────────────────────────────────────────────
const LEAF_MAX = 30; // 每次觀察 30 分鐘
class Leaf extends Anim {
  constructor(p) { super(p, { height: 300, label: '照光的葉盤' }); this.timeScale = 60; this.setup(20, true); }
  setup(d, co2) {
    const rate = L.leafRate(d, co2), t50 = 6 / rate;
    this.d = d; this.co2 = co2; this.on = false; this.min = 0; this.et50 = null;
    this.disks = Array.from({ length: 10 }, (_, i) => ({ tau: t50 * Math.exp(0.22 * L.gauss(Math.random)), x: 0.1 + 0.08 * i + rand(-0.02, 0.02), up: 0 })).sort((p, q) => p.tau - q.tau);
    this.refresh?.();
  }
  floated() { return this.disks.filter((k) => this.min >= k.tau).length; }
  update(dt) {
    if (!this.on) return;
    this.min = Math.min(LEAF_MAX, this.min + dt / 60);
    for (const k of this.disks) if (this.min >= k.tau) k.up = Math.min(1, k.up + dt / 60 / 0.4);
    if (this.et50 == null && this.floated() >= 5) { this.et50 = this.disks[4].tau; this.onHalf?.(this.et50); }
    if (this.min >= LEAF_MAX || this.disks.every((k) => k.up >= 1)) { this.on = false; this.onEnd?.(); }
  }
  render(ctx, W, H) {
    const c = this.c, cupX = W - Math.min(200, W * 0.45) - 10, cupW = Math.min(200, W * 0.45), top = 70, bot = H - 40;
    const lx = cupX - 10 - (this.d / 40) * (cupX - 60);
    // 燈與光
    if (this.on) { ctx.fillStyle = 'rgba(255,220,120,0.22)'; ctx.beginPath(); ctx.moveTo(lx + 16, 90); ctx.lineTo(cupX + cupW, top - 10); ctx.lineTo(cupX + cupW, bot); ctx.closePath(); ctx.fill(); }
    ctx.fillStyle = this.on ? '#f8d348' : c.surface2; ctx.strokeStyle = c.text2; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(lx, 110, 16, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(lx, 126); ctx.lineTo(lx, bot); ctx.moveTo(lx - 18, bot); ctx.lineTo(lx + 18, bot); ctx.stroke();
    // 擋熱的水瓶
    const fx = (lx + cupX) / 2;
    if (cupX - lx > 70) { ctx.fillStyle = 'rgba(140,190,235,0.35)'; ctx.fillRect(fx - 10, 100, 20, 60); ctx.strokeRect(fx - 10, 100, 20, 60); this.text('擋熱水瓶', fx, 176, { size: 10, align: 'center', color: c.muted }); }
    // 尺
    ctx.strokeStyle = c.muted; ctx.beginPath(); ctx.moveTo(lx, bot + 14); ctx.lineTo(cupX, bot + 14); ctx.stroke();
    this.text(`${this.d} cm`, (lx + cupX) / 2, bot + 30, { size: 12, align: 'center', color: c.text2 });
    // 杯子、溶液、葉盤
    ctx.fillStyle = this.co2 ? 'rgba(200,230,240,0.55)' : 'rgba(210,225,235,0.4)'; ctx.fillRect(cupX, top, cupW, bot - top);
    ctx.strokeStyle = c.text; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cupX, top - 10); ctx.lineTo(cupX, bot); ctx.lineTo(cupX + cupW, bot); ctx.lineTo(cupX + cupW, top - 10); ctx.stroke();
    for (const k of this.disks) {
      const y = bot - 8 - k.up * (bot - top - 14), x = cupX + k.x * cupW;
      ctx.fillStyle = k.up >= 1 ? '#3f9d4a' : '#2f7a3a'; ctx.beginPath(); ctx.ellipse(x, y, 9, 3.5, 0, 0, 7); ctx.fill();
    }
    this.text(this.co2 ? '小蘇打水' : '清水（沒有 CO₂）', cupX + cupW / 2, top - 16, { size: 12, align: 'center', color: c.text2 });
    this.text(`計時 ${f(this.min, 1)} 分鐘　浮起 ${this.floated()} / 10`, 12, 22, { size: 13, weight: 700, color: c.text });
    if (this.et50 != null) this.text(`ET50 = ${f(this.et50, 1)} 分鐘`, 12, 42, { size: 12, color: c.good });
    if (this.on) this.text('時間加速 ×60', 12, 60, { size: 11, color: c.warn });
  }
}

function buildLeaf(v) {
  const a = v.anim(new Leaf(v.stage));
  let d = 20, co2 = true, lastResult = null;
  const t = v.table([{ h: '燈距', f: (r) => `${r.d} cm` }, { h: '溶液', f: (r) => (r.co2 ? '小蘇打水' : '清水') }, { h: '相對光強度', f: (r) => f((20 / r.d) ** 2, 2) }, { h: 'ET50（分鐘）', f: (r) => (r.et50 == null ? `> ${LEAF_MAX}` : f(r.et50, 1)) }, { h: '速率 1/ET50', f: (r) => (r.et50 == null ? '≈ 0' : f(1 / r.et50, 3)) }]);
  const redraw = () => v.plot(svgPlot({ w: 420, h: 220, xmin: 0, xmax: 4.2, ymin: 0, ymax: 0.3, xticks: [0, 1, 2, 3, 4], yticks: [0, 0.1, 0.2, 0.3], xlabel: '相對光強度（20 cm = 1）', ylabel: '1/ET50（每分鐘）', title: '光合作用速率與光強度（示意）', fmtY: (y) => y.toFixed(1),
    series: [{ pts: t.rows.filter((r) => r.co2).map((r) => ({ x: (20 / r.d) ** 2, y: r.et50 ? 1 / r.et50 : 0 })), color: 'var(--good)', label: '小蘇打水' }, { pts: t.rows.filter((r) => !r.co2).map((r) => ({ x: (20 / r.d) ** 2, y: 0 })), color: 'var(--bad)', label: '清水' }].filter((s) => s.pts.length) }));
  a.onHalf = (x) => { lastResult = x; v.msg(`第 5 片浮起來了：ET50 = ${f(x, 1)} 分鐘。按「記錄」。`, 'good'); v.step(1); };
  a.onEnd = () => { if (a.et50 == null) { lastResult = null; v.msg(`${LEAF_MAX} 分鐘過去了，葉盤${a.floated() ? '只浮起幾片' : '都沒有浮起來'}。記錄「> ${LEAF_MAX}」。`); } };
  choice(v.ctl, { label: '燈距', options: [10, 15, 20, 30, 40].map((x) => ({ text: `${x} cm`, value: x })), value: 20, onChange: (x) => { d = x; if (!a.on) a.setup(d, co2); } });
  choice(v.ctl, { label: '溶液', options: [{ text: '小蘇打水', value: true }, { text: '清水（對照）', value: false }], value: true, onChange: (x) => { co2 = x; if (!a.on) a.setup(d, co2); } });
  v.ctl.append(el('div', { class: 'ctl-row' },
    btn('開燈計時', () => { if (a.on) return; a.setup(d, co2); a.on = true; a.play(); lastResult = undefined; v.msg('燈亮了。葉片開始進行光合作用……'); v.step(0); }, 'btn primary'),
    btn('記錄', () => {
      if (lastResult === undefined && a.on) { v.msg('還沒有一半的葉盤浮起來，再等一下。'); return; }
      if (lastResult === undefined) { v.msg('先開燈做一次。'); return; }
      t.add({ d: a.d, co2: a.co2, et50: lastResult }); lastResult = undefined; redraw();
      const R = t.rows; if (new Set(R.filter((r) => r.co2 && r.et50).map((r) => r.d)).size >= 3 && R.some((r) => !r.co2)) { v.step(2); v.step(3); }
    })));
  v.read('葉盤浮起 ← 葉肉的細胞間隙充滿光合作用產生的氧氣。一半浮起的時間 ET50 越短，速率越快。');
  redraw();
  const ready = () => {
    const n = new Set(t.rows.filter((r) => r.co2 && r.et50).map((r) => r.d)).size;
    if (n < 3) return `小蘇打水至少做 3 種燈距（目前 ${n} 種）。`;
    if (!t.rows.some((r) => !r.co2)) return '還缺對照組：清水（沒有 CO₂）。';
    return true;
  };
  v.pick({ id: 'why', q: '葉盤為什麼會浮起來？', ready, options: ['光合作用產生的氧氣累積在葉肉的細胞間隙', '照光讓葉盤變熱、密度變小', '葉盤吸收了小蘇打而變輕', '呼吸作用產生的二氧化碳把葉盤撐起來'], answer: 0,
    why: '抽氣後細胞間隙充滿溶液，葉盤沉下去；光合作用放出的 O₂ 慢慢填滿間隙，浮力大於重力就浮起。清水那杯沒有 CO₂，光合作用無法進行，所以一直沉著。' });
  v.pick({ id: 'var', q: '這個實驗的「操縱變因」是什麼？', ready, options: ['燈與杯子的距離（光強度）', '葉盤浮起的時間', '溶液的溫度', '葉盤的數目'], answer: 0,
    why: '刻意改變的是燈距（光強度）；量到的 ET50 是應變變因；溫度、葉盤數、溶液濃度要保持一樣，是控制變因（所以要放擋熱的水瓶）。' });
}

// ── 地科：地震定位 ──────────────────────────────────────────────────
const VP = 6, VS = 3.5, KM_PER_S = 1 / (1 / VS - 1 / VP); // S − P 每 1 秒約對應 8.4 km
const REGION = 160, WIN = 40;                            // 地圖 160 km 見方；地震圖 0～40 秒
class Quake extends Anim {
  constructor(p, cfg) { super(p, { height: 470, label: '地圖與三個測站的地震圖', still: true }); Object.assign(this, cfg); }
  layout(W, H) {
    if (W >= 640) { const s = Math.min(320, H - 40); return { map: { x: 12, y: 26, s }, seis: { x: s + 40, y: 12, w: W - s - 52, h: H - 24 } }; }
    const s = Math.min(W - 24, 250);
    return { map: { x: (W - s) / 2, y: 26, s }, seis: { x: 12, y: s + 40, w: W - 24, h: H - s - 48 } };
  }
  trace(st, t) {
    const dp = t - st.tp, ds = t - st.ts;
    let y = 0.05 * Math.sin(t * 23 + st.ph) * Math.sin(t * 2.3 + st.ph * 3);
    if (dp > 0) y += 0.3 * Math.exp(-dp / 7) * Math.min(1, dp / 0.15) * Math.sin(2 * Math.PI * 1.4 * dp + st.ph);
    if (ds > 0) y += 0.95 * Math.exp(-ds / 10) * Math.min(1, ds / 0.3) * Math.sin(2 * Math.PI * 0.6 * ds + st.ph * 2);
    return y;
  }
  render(ctx, W, H) {
    const c = this.c, { map, seis } = this.layout(W, H), M = (x, y) => [map.x + (x / REGION) * map.s, map.y + (1 - y / REGION) * map.s];
    this.lay = { map };
    ctx.fillStyle = c.surface2; ctx.fillRect(map.x, map.y, map.s, map.s);
    ctx.strokeStyle = c.plotGrid || c.border; ctx.lineWidth = 1;
    for (let k = 0; k <= REGION; k += 20) { const [x0, y0] = M(k, 0), [, y1] = M(0, k); ctx.beginPath(); ctx.moveTo(x0, map.y); ctx.lineTo(x0, map.y + map.s); ctx.moveTo(map.x, y1); ctx.lineTo(map.x + map.s, y1); ctx.stroke(); void y0; }
    ctx.strokeStyle = c.text2; ctx.strokeRect(map.x, map.y, map.s, map.s);
    this.text('每格 20 km', map.x, map.y - 8, { size: 11, color: c.muted });
    ctx.save(); ctx.beginPath(); ctx.rect(map.x, map.y, map.s, map.s); ctx.clip();
    for (const ci of this.circles ?? []) { const st = this.stations[ci.i], [x, y] = M(st.x, st.y); ctx.strokeStyle = st.color; ctx.lineWidth = 1.8; ctx.setLineDash([6, 4]); ctx.beginPath(); ctx.arc(x, y, (ci.r / REGION) * map.s, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
    ctx.restore();
    this.stations.forEach((st, i) => {
      const [x, y] = M(st.x, st.y);
      ctx.fillStyle = st.color; ctx.beginPath(); ctx.moveTo(x, y - 9); ctx.lineTo(x - 8, y + 6); ctx.lineTo(x + 8, y + 6); ctx.closePath(); ctx.fill();
      this.text(st.name, x + 10, y + 4, { size: 13, weight: 700, color: c.text, bg: true });
      if (i === this.sel) { ctx.strokeStyle = c.text; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, 14, 0, 7); ctx.stroke(); }
    });
    if (this.guess) { const [x, y] = M(this.guess.x, this.guess.y); ctx.strokeStyle = c.text; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x - 7, y - 7); ctx.lineTo(x + 7, y + 7); ctx.moveTo(x + 7, y - 7); ctx.lineTo(x - 7, y + 7); ctx.stroke(); }
    if (this.reveal) { const [x, y] = M(this.epi.x, this.epi.y); ctx.fillStyle = '#e34948'; ctx.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 5 : 12, a = -Math.PI / 2 + (k * Math.PI) / 5; ctx.lineTo(x + r * Math.cos(a), y + r * Math.sin(a)); } ctx.fill(); this.text('震央', x + 12, y - 8, { size: 12, weight: 700, color: '#e34948', bg: true }); }
    // 三站的地震圖（時間從地震前開始算）
    const rowH = seis.h / 3, X = (t) => seis.x + 8 + (t / WIN) * (seis.w - 16);
    this.stations.forEach((st, i) => {
      const y0 = seis.y + rowH * i + rowH / 2 + 4, amp = rowH * 0.36;
      if (i === this.sel) { ctx.fillStyle = 'rgba(42,120,214,0.08)'; ctx.fillRect(seis.x, seis.y + rowH * i + 2, seis.w, rowH - 4); }
      this.text(`${st.name} 站`, seis.x + 4, seis.y + rowH * i + 16, { size: 12, weight: 700, color: st.color });
      ctx.strokeStyle = c.muted; ctx.lineWidth = 1;
      for (let s = 0; s <= WIN; s++) { const x = X(s), big = s % 5 === 0; ctx.beginPath(); ctx.moveTo(x, y0 + amp + 4); ctx.lineTo(x, y0 + amp + (big ? 10 : 7)); ctx.stroke(); if (big && i === 2) this.text(`${s}`, x, y0 + amp + 22, { size: 10, align: 'center', color: c.muted }); }
      ctx.strokeStyle = c.text; ctx.lineWidth = 1; ctx.beginPath();
      const n = Math.round((seis.w - 16) * 3);
      for (let k = 0; k <= n; k++) { const t = (k / n) * WIN, x = X(t), y = y0 - amp * this.trace(st, t); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.stroke();
      for (const [key, col, lab] of [['mp', '#2a78d6', 'P'], ['ms', '#e34948', 'S']]) {
        if (st[key] == null) continue;
        const x = X(st[key]); ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, y0 - amp - 4); ctx.lineTo(x, y0 + amp + 4); ctx.stroke();
        this.text(lab, x + 3, y0 - amp + 6, { size: 11, weight: 700, color: col });
      }
    });
    this.text('時間：秒（從 08:00:00 起算）', seis.x + seis.w - 4, seis.y + 12, { size: 11, align: 'right', color: c.muted });
  }
}

function buildQuake(v) {
  let epi, stations;
  const colors = ['#2a78d6', '#1baf7a', '#d6762a'];
  for (;;) { // 震央在地圖中間附近，三站距離 25～125 km，S 波都在 40 秒內到
    epi = { x: rand(50, 110), y: rand(50, 110) };
    stations = [['A', rand(10, 40), rand(110, 150)], ['B', rand(120, 150), rand(100, 150)], ['C', rand(60, 110), rand(8, 30)]].map(([name, x, y], i) => ({ name, x, y, color: colors[i], ph: rand(0, 6) }));
    if (stations.every((s) => { const d = Math.hypot(s.x - epi.x, s.y - epi.y); return d > 25 && d < 125; })) break;
  }
  const t0 = rand(1, 3);
  for (const s of stations) { s.d = Math.hypot(s.x - epi.x, s.y - epi.y); s.tp = t0 + s.d / VP; s.ts = t0 + s.d / VS; s.mp = null; s.ms = null; } // 游標還沒拉之前不畫
  const a = v.anim(new Quake(v.stage, { stations, epi, sel: 0, circles: [], guess: null, reveal: false }));
  const rec = {}; let distOK = false;
  const t = v.table([{ h: '測站', k: 'name' }, { h: 'P 波到達（s）', f: (r) => f(r.p, 1) }, { h: 'S 波到達（s）', f: (r) => f(r.s, 1) }, { h: 'S − P（s）', f: (r) => f(r.s - r.p, 1) }, { h: '距離（km）', f: (r) => (distOK ? f((r.s - r.p) * KM_PER_S, 0) : '？') }]);
  const sync = () => { const st = stations[a.sel]; a.refresh(); v.read(`${st.name} 站：P 游標 <b>${st.mp == null ? '—' : f(st.mp) + ' s'}</b>　S 游標 <b>${st.ms == null ? '—' : f(st.ms) + ' s'}</b>　S − P = <b>${st.mp == null || st.ms == null ? '—' : f(st.ms - st.mp) + ' s'}</b>`); };
  let pS, sS;
  choice(v.ctl, { label: '測站', options: stations.map((s, i) => ({ text: `${s.name} 站`, value: i })), value: 0, onChange: (i) => { a.sel = i; pS.set(stations[i].mp ?? 0); sS.set(stations[i].ms ?? 0); sync(); } });
  pS = slider(v.ctl, { label: 'P 波游標', min: 0, max: WIN, value: 0, step: 0.1, format: (x) => `${x.toFixed(1)} s`, onInput: (x) => { stations[a.sel].mp = x; sync(); } });
  sS = slider(v.ctl, { label: 'S 波游標', min: 0, max: WIN, value: 0, step: 0.1, format: (x) => `${x.toFixed(1)} s`, onInput: (x) => { stations[a.sel].ms = x; sync(); } });
  const drawCircles = () => { a.circles = t.rows.map((r) => ({ i: stations.findIndex((s) => s.name === r.name), r: (r.s - r.p) * KM_PER_S })); a.refresh(); };
  v.ctl.append(el('div', { class: 'ctl-row' }, btn('記錄這一站', () => {
    const st = stations[a.sel];
    if (st.mp == null || st.ms == null) { v.msg('先拉動兩條游標，對準 P 波和 S 波開始的地方。', 'bad'); return; }
    if (Math.abs(st.mp - st.tp) > 0.5) { v.msg('P 波的游標還沒對準：找出第一個小振動「開始」的地方（之前只有很小的雜訊）。', 'bad'); return; }
    if (Math.abs(st.ms - st.ts) > 0.5) { v.msg('S 波的游標還沒對準：找出振幅「突然變大」的地方。', 'bad'); return; }
    rec[st.name] = { name: st.name, p: st.mp, s: st.ms };
    t.set(stations.map((s) => rec[s.name]).filter(Boolean)); if (distOK) drawCircles();
    v.step(0); if (t.rows.length === 3) v.step(1);
    v.msg(`${st.name} 站記錄好了（S − P = ${f(st.ms - st.mp)} s）。${t.rows.length < 3 ? '換下一站。' : '三站都記錄了！'}`, 'good');
  }, 'btn primary')));
  a.canvas.addEventListener('click', (e) => {
    const box = a.canvas.getBoundingClientRect(), m = a.lay?.map; if (!m) return;
    const x = ((e.clientX - box.left - m.x) / m.s) * REGION, y = (1 - (e.clientY - box.top - m.y) / m.s) * REGION;
    if (x < 0 || y < 0 || x > REGION || y > REGION) return;
    if (!distOK || t.rows.length < 3) { v.msg('先記錄三站、算出距離，畫好三個圓，再點震央。'); return; }
    a.guess = { x, y }; a.refresh();
    const err = Math.hypot(x - epi.x, y - epi.y);
    if (err < 14) { a.reveal = true; a.refresh(); v.step(3); v.goal('locate'); v.msg(`找到了！你點的位置離真正的震央約 ${f(err, 0)} km。發震時間約 08:00:${f(t0, 1).padStart(4, '0')}（= P 到達時間 − 距離 ÷ Vp）。`, 'good'); }
    else v.msg(`離震央還有約 ${f(err, 0)} km。震央要同時在三個圓上：找三個圓交會（最靠近）的地方。`, 'bad');
  });
  sync();
  v.ask({ id: 'dist', q: `用 Vp = ${VP} km/s、Vs = ${VS} km/s，算出 A 站到震源的距離 d ＝ ？（d = (S − P) ÷ (1/Vs − 1/Vp)）`, unit: 'km',
    ready: () => (rec.A ? true : '先記錄 A 站的 P、S 波到達時間。'),
    check: (d) => {
      const mine = (rec.A.s - rec.A.p) * KM_PER_S, ok = within(d, mine, 0.05) || within(d, stations[0].d, 0.05);
      if (ok) { distOK = true; t.set(t.rows); drawCircles(); v.step(2); }
      return ok ? { ok, msg: `對！A 站約 ${f(mine, 0)} km。其他兩站也用同樣方法算好了，地圖上畫出三個圓。` } : { ok, msg: within(d, (rec.A.s - rec.A.p) * (VP - VS), 0.08) ? '不是直接乘速度差：要除以 (1/Vs − 1/Vp)。' : '提示：1/3.5 − 1/6 ≈ 0.119 s/km，所以 d ≈ (S − P) ÷ 0.119。' };
    } });
  v.need('locate', '在地圖上點出震央（三個圓的交會處）');
  v.pick({ id: 'one', q: '如果只有一個測站，能確定震央在哪裡嗎？', options: ['可以，距離算出來就知道位置', '不行：只知道距離，震央可能在以測站為圓心的整個圓上', '不行：一個測站收不到 S 波', '可以，看 P 波從哪個方向來就好'], answer: 1,
    why: 'S − P 只告訴我們「多遠」，不知道方向。兩站的圓有兩個交點，第三站才能決定是哪一個。' });
}

// ── 地科：乾濕球溫度計 ──────────────────────────────────────────────
const rhTable = (T, dT) => Math.round(L.psychro(T, T - dT).RH);
class Psychro extends Anim {
  constructor(p) { super(p, { height: 300, label: '乾濕球溫度計與風扇' }); this.timeScale = 3; this.day = 0; this.newDay(); }
  newDay() { this.day++; this.T = Math.round(rand(18, 32)); this.dT = Math.round(rand(1, 8)); this.wet = this.T - 0.5 * this.dT; this.fan = false; this.ang = 0; this.refresh?.(); }
  stable() { return this.fan && Math.abs(this.wet - (this.T - this.dT)) < 0.05; }
  update(dt) {
    // 不通風時濕球周圍的空氣會變潮濕，降溫不完全；開風扇才會降到真正的濕球溫度
    const target = this.fan ? this.T - this.dT : this.T - 0.5 * this.dT;
    this.wet += (target - this.wet) * Math.min(1, dt / 5);
    if (this.fan) this.ang += dt * 12;
  }
  render(ctx, W, H) {
    const c = this.c, top = 30, bot = H - 70, Y = (T) => bot - ((T - 0) / 40) * (bot - top);
    const xs = [W / 2 - 70, W / 2 + 10];
    const jitter = (x) => Math.round(x * 10) / 10;
    [[this.T, '乾球'], [this.wet, '濕球']].forEach(([T, name], i) => {
      const x = xs[i];
      ctx.strokeStyle = c.text2; ctx.lineWidth = 1.5; ctx.strokeRect(x - 6, top - 6, 12, bot - top + 10);
      ctx.fillStyle = '#e34948'; ctx.fillRect(x - 3, Y(T), 6, bot - Y(T) + 4); ctx.beginPath(); ctx.arc(x, bot + 14, 10, 0, 7); ctx.fill();
      if (i === 1) { ctx.fillStyle = 'rgba(160,200,235,0.85)'; ctx.fillRect(x - 12, bot + 2, 24, 26); ctx.strokeStyle = 'rgba(120,170,220,0.9)'; ctx.beginPath(); ctx.moveTo(x, bot + 28); ctx.quadraticCurveTo(x + 4, bot + 42, x + 24, bot + 46); ctx.stroke(); ctx.fillStyle = 'rgba(120,180,235,0.4)'; ctx.fillRect(x + 14, bot + 36, 34, 22); ctx.strokeRect(x + 14, bot + 36, 34, 22); }
      for (let k = 0; k <= 40; k++) { const y = Y(k); ctx.strokeStyle = c.muted; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x + 7, y); ctx.lineTo(x + 7 + (k % 5 ? 4 : 9), y); ctx.stroke(); if (k % 10 === 0) this.text(String(k), x + 18, y + 4, { size: 10, color: c.muted }); }
      this.text(name, x, top - 12, { size: 13, weight: 700, align: 'center', color: c.text });
      this.text(`${f(jitter(T), 1)} ℃`, x, H - 6, { size: 13, weight: 700, align: 'center', color: c.text });
    });
    // 風扇
    const fx = W / 2 + 120, fy = bot - 20;
    if (fx < W - 20) {
      ctx.fillStyle = c.surface2; ctx.strokeStyle = c.text2; ctx.beginPath(); ctx.arc(fx, fy, 26, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = this.fan ? c.accent : c.muted;
      for (let k = 0; k < 3; k++) { const a = this.ang + (k * 2 * Math.PI) / 3; ctx.beginPath(); ctx.ellipse(fx + 12 * Math.cos(a), fy + 12 * Math.sin(a), 11, 5, a, 0, 7); ctx.fill(); }
      this.text(this.fan ? '風扇：開' : '風扇：關', fx, fy + 44, { size: 12, align: 'center', color: c.text2 });
      if (this.fan) for (let k = 0; k < 3; k++) this.arrow(fx - 34, fy - 12 + k * 12, fx - 64, fy - 12 + k * 12, { color: c.muted, width: 1.5, head: 6 });
    }
    this.text(`第 ${this.day} 天`, 12, 20, { size: 13, weight: 700, color: c.text });
    if (this.fan) this.text(this.stable() ? '濕球溫度穩定了' : '濕球還在下降……', 12, 40, { size: 12, color: this.stable() ? c.good : c.warn });
  }
}

function buildHumid(v) {
  const a = v.anim(new Psychro(v.stage));
  const days = new Set();
  const t = v.table([{ h: '第幾天', k: 'day' }, { h: '乾球（℃）', f: (r) => f(r.T, 1) }, { h: '濕球（℃）', f: (r) => f(r.Tw, 1) }, { h: '溫度差（℃）', f: (r) => f(r.T - r.Tw, 1) }, { h: '相對濕度', f: (r) => `${r.RH}%` }]);
  // 相對濕度表：由公式算出（v.plotBox 放這張表）
  const head = el('tr', {}, el('th', {}, '乾球＼差'), ...Array.from({ length: 11 }, (_, d) => el('th', {}, `${d}`)));
  const body = Array.from({ length: 21 }, (_, i) => 15 + i).map((T) => el('tr', {}, el('th', {}, `${T} ℃`), ...Array.from({ length: 11 }, (_, d) => el('td', {}, String(rhTable(T, d))))));
  v.plotBox.replaceChildren(el('p', { class: 'small' }, el('b', {}, '相對濕度表（%）'), '　列：乾球溫度；行：乾球 − 濕球（℃）。'), el('div', { class: 'table-scroll rh-table' }, el('table', { class: 'lab-log' }, el('thead', {}, head), el('tbody', {}, ...body))));
  const fanBtn = btn('開風扇', () => { a.fan = !a.fan; fanBtn.textContent = a.fan ? '關風扇' : '開風扇'; a.play(); if (a.fan) v.step(0); });
  v.ctl.append(el('div', { class: 'ctl-row' }, fanBtn, btn('換一天', () => { a.newDay(); fanBtn.textContent = '開風扇'; v.msg('新的一天：天氣不一樣了。先開風扇。'); })));
  v.read('濕紗布上的水蒸發會吸熱，所以濕球比較低。空氣越乾，蒸發越快、溫差越大。');
  v.ask({ id: 'rh', q: '讀出兩支溫度計，查表求今天的相對濕度 ＝ ？（要做兩天）', unit: '%',
    ready: () => (a.stable() ? true : a.fan ? '濕球還在下降，等它穩定再讀。' : '先開風扇，讓濕球的水分蒸發。'),
    check: (x) => {
      const rh = rhTable(a.T, a.dT);
      if (Math.abs(x - rh) > 1) return { ok: false, msg: Math.abs(x - rhTable(a.T, a.T - a.dT)) <= 1 ? '查錯行了：行是「溫度差」，不是濕球溫度。' : '先算溫度差 = 乾球 − 濕球，再找「乾球溫度」那一列和「溫度差」那一行交叉的格子。' };
      if (!days.has(a.day)) { days.add(a.day); t.add({ day: a.day, T: a.T, Tw: a.T - a.dT, RH: rh }); v.step(1); v.step(2); }
      if (days.size >= 2) { v.step(3); return { ok: true, msg: `對！相對濕度 ${rh}%。` }; }
      return { ok: false, partial: true, msg: `對！相對濕度 ${rh}%。按「換一天」再測一次。` };
    } });
  v.pick({ id: 'dry', q: '乾球和濕球的溫度差越大，表示？', options: ['空氣越潮濕', '空氣越乾燥，相對濕度越低', '氣溫一定越高', '快要下雨了'], answer: 1,
    why: '空氣越乾，水蒸發得越快，濕球被帶走的熱越多，溫差越大。溫差為 0 表示空氣已經飽和（相對濕度 100%），水不會再淨蒸發。' });
}

// ── 地科：寶特瓶造雲 ────────────────────────────────────────────────
const ROOM = 25;
class Bottle extends Anim {
  constructor(p) { super(p, { height: 320, label: '寶特瓶造雲' }); Object.assign(this, { P: 1, T: ROOM, capped: true, smoke: false, cloud: 0, puffs: [] }); }
  update(dt) {
    this.T += (ROOM - this.T) * Math.min(1, dt / 8);                   // 瓶壁慢慢把溫度帶回室溫
    const target = clamp((ROOM - this.T) / 12, 0, 1) * (this.smoke ? 1 : 0.18); // 露點 = 室溫（瓶裡有水，空氣飽和）
    this.cloud += (target - this.cloud) * Math.min(1, dt / (target > this.cloud ? 0.25 : 2.5));
    if (this.smoke && Math.random() < dt * 4 && this.puffs.length < 40) this.puffs.push({ x: rand(0.2, 0.8), y: rand(0.3, 0.9), r: rand(4, 10), p: rand(0, 6) });
  }
  pump() { const P2 = Math.min(1.6, this.P + 0.1); this.T = (this.T + 273.15) * Math.pow(P2 / this.P, 0.4 / 1.4) - 273.15; this.P = P2; }
  open() { const T2 = L.adiabaticT(this.T, this.P, 1); this.T = T2; this.P = 1; this.capped = false; return T2; }
  render(ctx, W, H) {
    const c = this.c, bw = 110, bx = W / 2 - bw / 2 - 40, top = 54, bot = H - 24;
    ctx.fillStyle = 'rgba(200,225,240,0.25)'; ctx.strokeStyle = c.text2; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(bx + 38, top); ctx.lineTo(bx + 38, top + 24); ctx.quadraticCurveTo(bx, top + 40, bx, top + 80); ctx.lineTo(bx, bot - 10); ctx.quadraticCurveTo(bx, bot, bx + 10, bot); ctx.lineTo(bx + bw - 10, bot); ctx.quadraticCurveTo(bx + bw, bot, bx + bw, bot - 10); ctx.lineTo(bx + bw, top + 80); ctx.quadraticCurveTo(bx + bw, top + 40, bx + bw - 38, top + 24); ctx.lineTo(bx + bw - 38, top); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(90,150,220,0.45)'; ctx.fillRect(bx + 2, bot - 22, bw - 4, 20);
    if (this.capped) { ctx.fillStyle = '#2a78d6'; ctx.fillRect(bx + 34, top - 12, bw - 68, 14); ctx.strokeStyle = c.text2; ctx.beginPath(); ctx.moveTo(bx + bw / 2, top - 12); ctx.quadraticCurveTo(bx + bw / 2, top - 34, bx + bw + 60, top - 30); ctx.stroke(); }
    // 煙和雲
    for (const pf of this.puffs) { ctx.fillStyle = 'rgba(120,120,120,0.10)'; ctx.beginPath(); ctx.arc(bx + pf.x * bw, top + 40 + pf.y * (bot - top - 70), pf.r, 0, 7); ctx.fill(); }
    if (this.cloud > 0.01) {
      for (let k = 0; k < 26; k++) { const x = bx + 12 + ((k * 37) % 86), y = top + 50 + ((k * 53) % (bot - top - 90)), r = 14 + (k % 4) * 5; ctx.fillStyle = `rgba(255,255,255,${(0.55 * this.cloud).toFixed(3)})`; ctx.beginPath(); ctx.arc(x + Math.sin(this.t + k) * 3, y, r, 0, 7); ctx.fill(); }
    }
    // 壓力計（表壓）與溫度
    const gx = bx + bw + 90, gy = 100;
    if (gx < W - 30) {
      ctx.fillStyle = c.surface2; ctx.strokeStyle = c.text; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(gx, gy, 38, 0, 7); ctx.fill(); ctx.stroke();
      for (let k = 0; k <= 6; k++) { const a = Math.PI * 0.75 + (k / 6) * Math.PI * 1.5; ctx.beginPath(); ctx.moveTo(gx + 30 * Math.cos(a), gy + 30 * Math.sin(a)); ctx.lineTo(gx + 36 * Math.cos(a), gy + 36 * Math.sin(a)); ctx.stroke(); }
      const na = Math.PI * 0.75 + ((this.P - 1) / 0.6) * Math.PI * 1.5; ctx.strokeStyle = c.bad; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + 30 * Math.cos(na), gy + 30 * Math.sin(na)); ctx.stroke();
      this.text(`表壓 ${f(this.P - 1, 1)} atm`, gx, gy + 56, { size: 12, align: 'center', color: c.text });
    }
    this.text(`瓶內氣溫 ${f(this.T, 1)} ℃（理想絕熱的理論值）`, 12, 20, { size: 12, color: this.T < ROOM - 0.5 ? c.vNeg : this.T > ROOM + 0.5 ? c.vPos : c.text2 });
    this.text(this.capped ? '瓶蓋：蓋著' : '瓶蓋：打開', 12, 38, { size: 12, color: c.text2 });
    if (this.cloud > 0.05) this.text(this.cloud > 0.5 ? '瓶裡起霧了（雲）！' : '有一點霧', bx + bw / 2, top + 30, { size: 13, weight: 700, align: 'center', color: c.text, bg: true });
  }
}

function buildCloud(v) {
  const a = v.anim(new Bottle(v.stage));
  const level = (Tmin, smoke) => { const k = clamp((ROOM - Tmin) / 12, 0, 1) * (smoke ? 1 : 0.18); return k > 0.6 ? '濃' : k > 0.25 ? '淡' : k > 0.05 ? '很淡' : '沒有'; };
  const t = v.table([{ h: '#', f: (r) => String(t.rows.indexOf(r) + 1) }, { h: '打開前的表壓', f: (r) => `${f(r.g, 1)} atm` }, { h: '線香的煙', f: (r) => (r.smoke ? '有' : '沒有') }, { h: '打開前的溫度', f: (r) => `${f(r.T0, 1)} ℃` }, { h: '最低溫（理論）', f: (r) => `${f(r.Tmin, 1)} ℃` }, { h: '雲', k: 'cloud' }]);
  const redraw = () => v.plot(svgPlot({ w: 420, h: 220, xmin: 0, xmax: 0.65, ymin: -25, ymax: 30, xticks: [0, 0.2, 0.4, 0.6], yticks: [-20, -10, 0, 10, 20, 30], xlabel: '表壓（atm）', ylabel: '打開後的溫度（℃）', title: '絕熱膨脹：壓力越大，降溫越多（理論值）', fmtX: (x) => x.toFixed(1),
    series: [{ fn: (g) => L.adiabaticT(ROOM, 1 + g, 1), color: 'var(--muted)', dash: true }, { pts: t.rows.map((r) => ({ x: r.g, y: r.Tmin })), color: 'var(--wave)' }] }));
  toggle(v.ctl, { label: '放進線香的煙（凝結核）', value: false, onChange: (x) => { a.smoke = x; if (!x) a.puffs = []; a.play(); } });
  v.ctl.append(el('div', { class: 'ctl-row' },
    btn('打氣（+0.1 atm）', () => {
      if (!a.capped) { v.msg('瓶蓋開著，打不進氣。先蓋上瓶蓋。'); return; }
      if (a.P >= 1.6 - 1e-9) { v.msg('表壓 0.6 atm 了，再打寶特瓶可能會撐壞。'); return; }
      const hadCloud = a.cloud > 0.15; a.pump(); a.play(); v.step(1);
      v.msg(hadCloud ? '加壓後溫度上升，瓶裡的雲消失了：小水滴又蒸發了。' : '打氣壓縮空氣，瓶內溫度升高（理論值）；等一下，讓瓶壁把溫度帶回室溫再打開。');
    }, 'btn'),
    btn('打開瓶蓋', () => {
      if (!a.capped) { v.msg('瓶蓋已經打開了。'); return; }
      if (a.P < 1.05) { v.msg('瓶內沒有加壓，打開也沒有變化。先打氣。'); a.capped = false; a.refresh(); return; }
      const g = a.P - 1, T0 = a.T, Tmin = a.open(); a.play();
      t.add({ g, smoke: a.smoke, T0, Tmin, cloud: level(Tmin, a.smoke) }); redraw(); v.step(2);
      v.msg(`「噗」！表壓 ${f(g, 1)} atm 降到 0，瓶內氣溫瞬間降到約 ${f(Tmin, 1)} ℃。雲：${level(Tmin, a.smoke)}。`, 'good');
      if (t.rows.filter((r) => r.smoke).length >= 3 && t.rows.some((r) => !r.smoke)) v.step(3);
    }, 'btn primary'),
    btn('蓋上瓶蓋', () => { a.capped = true; a.refresh(); v.msg('蓋好了，可以再打氣。'); })));
  v.read('溫度是「理想絕熱」的理論值：真實瓶子會和瓶壁、水交換熱量，膨脹也不夠快，實際降溫少很多，但方向一樣。');
  v.step(0); redraw();
  const ready = () => {
    const sm = new Set(t.rows.filter((r) => r.smoke).map((r) => r.g.toFixed(1))).size;
    if (sm < 3) return `有煙的情況，至少做 3 種不同的壓力（目前 ${sm} 種）。`;
    if (!t.rows.some((r) => !r.smoke && r.g >= 0.3)) return '還缺沒有煙的對照（表壓至少 0.3 atm）。';
    return true;
  };
  v.pick({ id: 'why', q: '打開瓶蓋的瞬間瓶內出現雲，主要原因是？', ready, options: ['氣體膨脹對外作功、溫度下降到露點以下，水氣凝結在凝結核上', '外面的冷空氣跑進瓶子', '打氣時把瓶底的水擠成水霧', '線香的煙本身就是雲'], answer: 0,
    why: '膨脹太快，來不及從外界吸熱，內能減少、溫度下降（絕熱膨脹）。沒有煙時雲很淡：水氣需要凝結核才容易凝結。' });
  v.pick({ id: 'sky', q: '這個實驗對應到大氣中的哪一個過程？', ready, options: ['空氣塊上升、氣壓降低而膨脹降溫，達到露點後成雲', '空氣下沉、壓縮增溫（焚風）', '海風與陸風', '溫室效應'], answer: 0,
    why: '高空氣壓較低，上升的空氣塊會膨脹降溫；降到露點就開始凝結成雲。瓶子是「突然減壓」，大氣則是「上升造成減壓」。' });
}

// ── 地科：放射性衰變與定年 ──────────────────────────────────────────
class Decay extends Anim {
  constructor(p, half) { super(p, { height: 300, label: '400 個不穩定的原子' }); this.timeScale = 30; this.half = half; this.reset(); }
  reset() { this.atoms = new Uint8Array(400).fill(1); this.flash = new Float32Array(400); this.min = 0; this.run = false; this.acc = 0; this.n = 400; this.refresh?.(); }
  update(dt) {
    for (let i = 0; i < 400; i++) if (this.flash[i] > 0) this.flash[i] -= dt / 30;
    if (!this.run) return;
    this.acc += dt / 60;
    const step = 0.05, p = 1 - Math.pow(2, -step / this.half); // 每個原子在每 0.05 分鐘內衰變的機率都一樣
    while (this.acc >= step) {
      this.acc -= step; this.min += step;
      for (let i = 0; i < 400; i++) if (this.atoms[i] && Math.random() < p) { this.atoms[i] = 0; this.flash[i] = 1; this.n--; }
    }
    if (this.n === 0) this.run = false;
  }
  render(ctx, W, H) {
    const c = this.c, s = Math.min((W - 24) / 20, (H - 60) / 20), x0 = (W - s * 20) / 2, y0 = 44;
    for (let i = 0; i < 400; i++) {
      const x = x0 + (i % 20) * s + s / 2, y = y0 + Math.floor(i / 20) * s + s / 2;
      ctx.fillStyle = this.atoms[i] ? c.accent : this.flash[i] > 0 ? '#f0b429' : c.border;
      ctx.beginPath(); ctx.arc(x, y, s * 0.36, 0, 7); ctx.fill();
    }
    this.text(`經過 ${f(this.min, 1)} 分鐘　母元素剩 ${this.n} 個、子元素 ${400 - this.n} 個`, 12, 22, { size: 13, weight: 700, color: c.text });
    if (this.run) this.text('時間加速（1 秒 = 0.5 分鐘）', W - 12, 22, { size: 11, align: 'right', color: c.warn });
  }
}

function buildDecay(v) {
  const half = pick1([3, 4, 5, 6]);
  const a = v.anim(new Decay(v.stage, half));
  const t = v.table([{ h: '時間（分鐘）', f: (r) => f(r.t, 1) }, { h: '母元素 N', k: 'N' }, { h: 'N ÷ 400', f: (r) => f(r.N / 400, 2) }]);
  const redraw = () => {
    const series = [{ fn: () => 200, color: 'var(--muted)', dash: true }, { fn: () => 100, color: 'var(--muted)', dash: true }, { pts: t.rows.map((r) => ({ x: r.t, y: r.N })), color: 'var(--accent)' }];
    if (t.rows.length >= 3) { const h = L.fitHalfLife(t.rows); if (h > 0 && Number.isFinite(h)) series.push({ fn: (x) => 400 * Math.pow(2, -x / h), color: 'var(--wave-2)' }); }
    const xmax = Math.max(10, Math.ceil((t.rows.at(-1)?.t ?? 0) / 5) * 5 + 5);
    v.plot(svgPlot({ w: 420, h: 220, xmin: 0, xmax, ymin: 0, ymax: 420, xticks: Array.from({ length: xmax / 5 + 1 }, (_, i) => i * 5), yticks: [0, 100, 200, 300, 400], xlabel: '時間（分鐘）', ylabel: '母元素 N', title: '衰變曲線（虛線：剩一半、剩四分之一）', series }));
  };
  const runBtn = btn('開始', () => { a.run = !a.run; runBtn.textContent = a.run ? '暫停' : '繼續'; a.play(); v.step(0); }, 'btn primary');
  v.ctl.append(el('div', { class: 'ctl-row' }, runBtn,
    btn('記錄', () => {
      const tm = Math.round(a.min * 10) / 10;
      if (t.rows.some((r) => Math.abs(r.t - tm) < 0.05)) { v.msg('這個時間已經記錄過了。'); return; }
      t.add({ t: tm, N: a.n }); redraw(); v.step(1);
      if (t.rows.length >= 6 && Math.min(...t.rows.map((r) => r.N)) <= 100) v.step(2);
    }),
    btn('重來', () => { a.reset(); runBtn.textContent = '開始'; t.set([]); redraw(); v.msg('新的 400 個原子（同一種同位素）。'); }, 'btn ghost')));
  v.read('這是一種虛構的同位素 X（半衰期以分鐘計），讓你在幾十秒內看完好幾個半衰期。');
  redraw();
  v.ask({ id: 'half', q: '從你的數據求出同位素 X 的半衰期 ＝ ？', unit: '分鐘',
    ready: () => { if (t.rows.length < 6) return `至少記錄 6 筆（目前 ${t.rows.length} 筆）。`; if (Math.min(...t.rows.map((r) => r.N)) > 100) return '要記到母元素剩不到 100 個（超過兩個半衰期）。'; return true; },
    check: (x) => {
      const h = L.fitHalfLife(t.rows), ok = within(x, h, 0.12) || within(x, half, 0.12);
      if (ok) v.step(3);
      return ok ? { ok, msg: `對！你的數據擬合出 ${f(h, 1)} 分鐘，真正的半衰期是 ${half} 分鐘。每個原子何時衰變是隨機的，所以每次的數據都會有一點不同。` } : { ok, msg: '找 N 從 400 降到 200 的時間；再檢查 200 → 100 是不是也差不多。' };
    } });
  v.pick({ id: 'age', q: '一塊岩石裡，某放射性母元素與它衰變成的子元素數目比是 1 : 7（形成時沒有子元素）。岩石形成後經過了幾個半衰期？', options: ['3 個', '7 個', '8 個', '1/8 個'], answer: 0,
    why: '母元素占全部的 1/(1+7) = 1/8 = (1/2)³，所以經過 3 個半衰期。年齡 = 3 × 半衰期。' });
}

export const BUILDERS = { 'exp-g': buildG, 'exp-snell': buildSnell, 'exp-induct': buildInduct, 'exp-scope': buildScope, 'exp-catalase': buildCatalase, 'exp-leaf': buildLeaf, 'exp-quake': buildQuake, 'exp-humid': buildHumid, 'exp-cloud': buildCloud, 'exp-decay': buildDecay };

/** 建立一個實驗台的畫面。 */
export function openStation(root, id, api) {
  const def = STATIONS.find((s) => s.id === id);
  const v = new StationView(root, def, api);
  BUILDERS[id](v);
  if (api.isDone(id)) v.msg('你已經完成過這個實驗；可以再做一次，結論答對會再顯示圖鑑卡。');
  return v;
}
