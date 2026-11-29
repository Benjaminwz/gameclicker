// ui/labroom.js：實驗室。自由把藥品倒進燒杯、用工具檢驗，發現反應就收進圖鑑，完成任務拿星星。
//
// 畫面只負責「照規則演出」：要不要反應、產生什麼氣體、什麼顏色，全部由 content/labroom/data.js 的規則決定。
// 燒杯的動畫（Beaker）每一格依目前的狀態重畫：溶液顏色由藥品顏色、規則的 tint、指示劑在算出來的 pH 下的顏色合成；
// 氣泡、沉澱粒子、金屬表面的析出物、溫度計都是狀態的函數。
//
// 發現的反應存在 state.lab.found（localStorage；在 Claude 裡打開時也跟著帳號同步）。

import { REAGENTS, SHELVES, RULES, TESTS, FLAMES, MISSIONS, ALL_CARDS, missionDone, beakerPH } from '../content/labroom/data.js';
import { INDICATORS, indicatorColor } from './widgets/lab.js';
import { Anim } from './widgets/anim.js';
import { el } from './dom.js';
import { STATIONS, SUBJECTS, STATION_MISSIONS } from '../content/labroom/stations.js';
import { openStation } from './stations.js';

const IND = Object.fromEntries(INDICATORS.map((i) => [i.id, i]));
const SUB = { 0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉' };
const pretty = (f) => f.replace(/(?<=[A-Za-z)])(\d+)/g, (d) => [...d].map((c) => SUB[c]).join(''));
/** 方程式文字：係數 1 不寫，氣體加 ↑。 */
export function eqText(eq) {
  if (!Array.isArray(eq)) return '';
  const side = (s) => s.map(([n, f]) => `${n === 1 ? '' : n}${pretty(f)}${['H2', 'O2', 'CO2'].includes(f) && s === eq[1] ? '↑' : ''}`).join(' + ');
  return `${side(eq[0])} → ${side(eq[1])}`;
}
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

class Beaker extends Anim {
  constructor(parent) {
    super(parent, { height: 340, label: '實驗室的燒杯' });
    this.bub = []; this.flakes = []; this.burst = []; this.flame = null;
    this.reset();
  }
  reset() {
    Object.assign(this, { counts: {}, reacted: new Set(), consumed: new Set(), tint: null, deposits: {}, shrink: {}, gas: null, gasUntil: 0, fast: false, dT: 0, heat: false, precip: [], tree: false });
    this.bub = []; this.flakes = []; this.burst = []; this.flame = null;
    this.refresh?.();
  }
  pH() { return beakerPH(this.counts, this.reacted); }
  liquidColor() {
    const parts = [];
    for (const [id, n] of Object.entries(this.counts)) {
      const r = REAGENTS[id];
      if (n > 0 && r.color && !this.consumed.has(id)) parts.push(r.color);
    }
    let c = parts.length ? parts.reduce((a, b) => a.map((v, i) => v + b[i]), [0, 0, 0]).map((v) => v / parts.length) : [205, 225, 240];
    let alpha = parts.length ? 0.75 : 0.35;
    if (this.tint) { c = mix(c, this.tint, 0.85); alpha = Math.max(alpha, 0.8); }
    const p = this.pH();
    for (const id of ['btb', 'pp']) if (this.counts[id]) {
      const ic = indicatorColor(IND[id], p);
      if (ic.color) { c = mix(c, ic.color, 0.8 * (ic.alpha ?? 1)); alpha = Math.max(alpha, 0.35 + 0.5 * (ic.alpha ?? 1)); }
    }
    return [c, alpha];
  }
  volume() { return Object.entries(this.counts).reduce((s, [id, n]) => s + (REAGENTS[id].solid || REAGENTS[id].indicator ? 0 : n), 0); }
  solids() { return Object.keys(this.counts).filter((id) => REAGENTS[id].solid && this.counts[id] > 0); }
  temp() { return 25 + this.dT + (this.heat ? 40 : 0); }
  update(dt) {
    const now = this.t;
    const active = this.gas && now < this.gasUntil;
    if (active && Math.random() < dt * (this.fast ? 60 : 18)) this.bub.push({ x: 0.2 + Math.random() * 0.6, y: 0, r: 2 + Math.random() * 3 });
    for (const b of this.bub) b.y += dt * (0.5 + b.r * 0.08);
    this.bub = this.bub.filter((b) => b.y < 1);
    for (const f of this.flakes) { f.y = Math.min(f.floor, f.y + dt * f.v); f.x += Math.sin(now * 3 + f.p) * dt * 0.02; }
    for (const s of Object.keys(this.shrink)) this.shrink[s] = Math.max(0.35, this.shrink[s] - dt * (this.fast ? 0.08 : 0.02) * (active ? 1 : 0));
    for (const p of this.burst) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 300 * dt; p.life -= dt; }
    this.burst = this.burst.filter((p) => p.life > 0);
    if (this.flame && now > this.flame.until) this.flame = null;
  }
  addPrecip(color, sparkle) {
    for (let i = 0; i < 70; i++) this.flakes.push({ x: 0.1 + Math.random() * 0.8, y: Math.random() * 0.5, v: 0.08 + Math.random() * 0.15, floor: 0.9 + Math.random() * 0.08, c: color, p: Math.random() * 6, s: sparkle });
  }
  confetti(W) {
    const cols = ['#f0b429', '#2a78d6', '#e34948', '#1baf7a', '#9085e9'];
    for (let i = 0; i < 60; i++) this.burst.push({ x: W / 2, y: 60, vx: (Math.random() - 0.5) * 420, vy: -Math.random() * 300, life: 1.4, c: cols[i % 5] });
  }
  render(ctx, W, H) {
    const c = this.c, bw = Math.min(220, W * 0.5), bh = 230, bx = (W - bw) / 2, by = 60;
    const vol = this.volume(), level = Math.min(0.92, 0.12 + vol * 0.08);
    const ly = by + bh - bh * level;
    // 加熱的火焰
    if (this.heat) { for (let i = 0; i < 3; i++) { ctx.fillStyle = ['#f08a24', '#f0b429', '#2a78d6'][i]; ctx.beginPath(); ctx.ellipse(W / 2, by + bh + 26 - i * 3, 22 - i * 6, 14 - i * 3, 0, 0, 7); ctx.fill(); } }
    // 溶液
    if (vol > 0) {
      const [col, a] = this.liquidColor();
      ctx.fillStyle = `rgba(${col.map(Math.round).join(',')},${a})`;
      ctx.fillRect(bx + 3, ly, bw - 6, by + bh - ly - 3);
    }
    // 固體（金屬、大理石、粉末）
    this.solids().forEach((id, i) => {
      const r = REAGENTS[id], k = this.shrink[id] ?? 1, x = bx + 30 + i * 52, y = by + bh - 10;
      const dep = this.deposits[id];
      ctx.fillStyle = `rgb(${r.metal.join(',')})`;
      if (id === 'MnO2' || id === 'NH4NO3') { for (let q = 0; q < 24; q++) { ctx.fillRect(x - 15 + (q * 7) % 34, y - 4 - (q % 3) * 3, 3, 3); } }
      else if (id === 'Cu' || id === 'Mg') { ctx.fillRect(x - 2, y - 120 * k, 5, 120 * k); if (dep) { ctx.fillStyle = `rgb(${dep.join(',')})`; for (let q = 0; q < (this.tree ? 18 : 10); q++) { const yy = y - 110 * k + q * 6; ctx.fillRect(x - 6 - (this.tree ? (q % 3) * 4 : 0), yy, this.tree ? 10 + (q % 4) * 4 : 12, 3); } } }
      else if (id === 'Fe') { ctx.fillRect(x - 3, y - 110, 6, 110); ctx.fillRect(x - 9, y - 114, 18, 5); if (dep) { ctx.fillStyle = `rgb(${dep.join(',')})`; ctx.globalAlpha = 0.85; ctx.fillRect(x - 3, y - (ly < y - 110 ? 110 : y - ly), 6, ly < y - 110 ? 110 : y - ly); ctx.globalAlpha = 1; } }
      else { ctx.beginPath(); ctx.ellipse(x, y - 8 * k, 16 * k, 10 * k, 0, 0, 7); ctx.fill(); if (dep) { ctx.fillStyle = `rgb(${dep.join(',')})`; ctx.beginPath(); ctx.ellipse(x - 4, y - 12 * k, 8 * k, 4 * k, 0, 0, 7); ctx.fill(); } }
    });
    // 沉澱、氣泡
    for (const f of this.flakes) {
      const x = bx + 6 + f.x * (bw - 12), y = by + bh * (1 - level) + f.y * (bh * level - 6);
      if (y < ly) continue;
      ctx.fillStyle = `rgb(${f.c.join(',')})`; ctx.fillRect(x, y, f.s ? 3 : 4, f.s ? 3 : 4);
      if (f.s && Math.sin(this.t * 6 + f.p) > 0.8) { ctx.fillStyle = '#fff6c0'; ctx.fillRect(x - 1, y - 1, 2, 2); }
    }
    ctx.strokeStyle = c.text2; ctx.lineWidth = 1.2;
    for (const b of this.bub) { const x = bx + b.x * bw, y = by + bh - 8 - b.y * (bh - 8); if (y > ly) { ctx.beginPath(); ctx.arc(x, y, b.r, 0, 7); ctx.stroke(); } }
    // 燒杯
    ctx.strokeStyle = c.text; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(bx - 8, by); ctx.lineTo(bx, by + 6); ctx.lineTo(bx, by + bh); ctx.lineTo(bx + bw, by + bh); ctx.lineTo(bx + bw, by + 6); ctx.lineTo(bx + bw + 8, by); ctx.stroke();
    for (let q = 1; q <= 4; q++) { ctx.beginPath(); ctx.moveTo(bx + bw - 18, by + bh - q * bh / 5); ctx.lineTo(bx + bw - 4, by + bh - q * bh / 5); ctx.lineWidth = 1; ctx.stroke(); }
    // 溫度計、pH
    const T = this.temp(), tx = bx + bw + 34;
    ctx.strokeStyle = c.text2; ctx.lineWidth = 1.5; ctx.strokeRect(tx - 5, by + 10, 10, bh - 30);
    const tf = Math.max(0, Math.min(1, (T - 0) / 80));
    ctx.fillStyle = T < 20 ? c.vNeg : T > 30 ? c.vPos : c.warn; ctx.fillRect(tx - 3, by + bh - 22 - (bh - 32) * tf, 6, (bh - 32) * tf);
    ctx.beginPath(); ctx.arc(tx, by + bh - 14, 9, 0, 7); ctx.fill();
    this.text(`${T.toFixed(0)} ℃`, tx, by + 2, { size: 12, weight: 700, align: 'center', color: c.text });
    if (vol > 0) this.text(`pH ≈ ${this.pH().toFixed(1)}`, bx - 14, by + 2, { size: 12, weight: 700, align: 'right', color: c.text });
    // 檢驗工具的火焰效果
    if (this.flame) {
      const f = this.flame, fx = W / 2, fy = 30;
      ctx.fillStyle = `rgba(${f.color.join(',')},0.85)`;
      ctx.beginPath(); ctx.moveTo(fx - 18, fy + 26); ctx.quadraticCurveTo(fx, fy - 30 * f.size, fx + 18, fy + 26); ctx.fill();
      if (f.text) this.text(f.text, fx + 30, fy + 10, { size: 14, weight: 700, color: c.text });
    }
    for (const p of this.burst) { ctx.fillStyle = p.c; ctx.fillRect(p.x, p.y, 5, 5); }
  }
}

export class LabRoom {
  constructor(root, { state, save, onChange }) {
    Object.assign(this, { root, state, save, onChange });
  }
  leave() { this.beaker?.destroy(); this.beaker = null; this.station?.destroy(); this.station = null; }
  get found() { this.state.lab ??= { found: [] }; return new Set(this.state.lab.found); }
  discover(id, extra = '') {
    const f = this.found;
    if (f.has(id)) { this.log(`（已收錄）${this.cardTitle(id)}`); return; }
    this.state.lab.found.push(id);
    this.save(); this.onChange?.();
    this.beaker.confetti(this.beaker.W);
    this.showCard(id, true, extra);
    this.renderSide();
  }
  cardOf(id) {
    const r = RULES.find((x) => x.id === id) ?? TESTS.find((x) => x.id === id);
    if (r) return { title: r.name, eq: r.eq, ...r.card };
    if (id.startsWith('flame-')) { const k = id.slice(6), f = FLAMES[k]; return { title: `${f.name}的焰色：${f.text}`, what: `含${f.name}的物質在火焰中呈現${f.text}。`, why: '電子吸收熱能跳到較高能階，跳回來時放出特定顏色（特定波長）的光。每種元素的能階不同，顏色也不同。', exam: '焰色和原子光譜都是「能階」的證據（物理 P6-2）。' }; }
    if (id === 'exact-neutral') return { title: '剛好中和', what: '酚酞從紅色變回無色的那一滴：酸和鹼一樣多。', why: '等量的強酸、強鹼中和後 pH = 7；酚酞在 8.2 以下無色。滴定就是用顏色找出這個「剛好」的點。', exam: '中和後溶液的 pH 與指示劑顏色（112-19）。' };
    return { title: id };
  }
  cardTitle(id) { return this.cardOf(id).title; }
  log(text) {
    if (!this.logBox) return;
    this.logBox.prepend(el('li', {}, text));
    while (this.logBox.children.length > 8) this.logBox.lastChild.remove();
  }
  add(id) {
    const b = this.beaker, r = REAGENTS[id];
    b.counts[id] = (b.counts[id] ?? 0) + 1;
    if (r.solid) b.shrink[id] = b.shrink[id] ?? 1;
    this.log(`加入${r.name}`);
    this.react();
  }
  react() {
    const b = this.beaker, has = (id) => (b.counts[id] ?? 0) > 0;
    let again = true;
    while (again) { again = false; // 有規則「產生」新物質（例如唾液把澱粉分解成醣）時，要再檢查一輪
    for (const rule of RULES) {
      if (b.reacted.has(rule.id)) continue;
      if (!rule.needs.every(has) || (rule.heat && !b.heat) || (rule.unless ?? []).some(has)) continue;
      if (rule.dry && b.volume() > 0) continue; // 例如加熱銅線：燒杯裡有液體時看不到
      b.reacted.add(rule.id);
      const fx = rule.fx;
      if (fx.gas) { b.gas = fx.gas; b.gasUntil = b.t + (fx.slow ? 25 : 14); b.fast = !!fx.fast; }
      if (fx.precip) b.addPrecip(fx.precip, fx.sparkle);
      if (fx.deposit) { const m = rule.needs.find((n) => REAGENTS[n].solid); b.deposits[m] = fx.deposit; }
      if (fx.tree) b.tree = true;
      if (fx.tint) b.tint = fx.tint;
      if (fx.consume) b.consumed.add(fx.consume);
      if (fx.dT) b.dT += fx.dT;
      if (fx.shrink) b.shrink[fx.shrink] = b.shrink[fx.shrink] ?? 1;
      if (fx.provides) { b.counts[fx.provides] = (b.counts[fx.provides] ?? 0) + 1; again = true; }
      this.log(`反應：${rule.name}`);
      this.discover(rule.id);
    }
    }
    // 剛好中和：加了酚酞、強酸與強鹼一樣多份、沒有被其他反應用掉
    if (has('pp') && has('HCl') && b.counts.HCl === b.counts.NaOH && Math.abs(b.pH() - 7) < 1e-9) this.discover('exact-neutral');
    b.refresh();
  }
  tool(kind) {
    const b = this.beaker, active = b.gas && b.t < b.gasUntil + 8;
    const gas = active ? b.gas : null;
    if (kind === 'heat') { b.heat = !b.heat; this.log(b.heat ? '開始加熱' : '停止加熱'); this.react(); this.renderTools(); return; }
    if (kind === 'reset') { b.reset(); this.log('倒掉，洗乾淨'); this.renderTools(); return; }
    if (kind === 'flame') {
      const ions = [...new Set(Object.keys(b.counts).filter((id) => b.counts[id] > 0 && REAGENTS[id].ion && !b.consumed.has(id)).map((id) => REAGENTS[id].ion))];
      if (!ions.length) { this.log('焰色：沒有看到特別的顏色（燒杯裡沒有含這些金屬離子的藥品）'); return; }
      const show = ions.includes('Na') && ions.length > 1 ? 'Na' : ions[0];
      b.flame = { color: FLAMES[show].color, size: 1, until: b.t + 2.5, text: FLAMES[show].text };
      if (ions.length > 1) this.log(`焰色：混合物的顏色會互相蓋過（${ions.includes('Na') ? '鈉的黃色最強' : '只看得到一種'}）。一次只燒一種藥品比較準。`);
      else this.discover(`flame-${show}`);
      return;
    }
    if (kind === 'match' && (b.counts.Mg ?? 0) > 0 && b.volume() === 0) {
      b.flame = { color: [255, 255, 245], size: 2, until: b.t + 2.5, text: '刺眼的白光！' };
      this.discover('mg-burn');
      return;
    }
    const t = TESTS.find((x) => x.tool === kind);
    if (gas === t.gas) {
      b.flame = { color: kind === 'limewater' ? [240, 240, 240] : kind === 'litmus' ? [40, 90, 210] : [255, 170, 40], size: kind === 'match' ? 1.6 : 1.3, until: b.t + 1.5, text: { splint: '復燃！', match: '啵！', limewater: '混濁了！', litmus: '變藍了！' }[kind] };
      this.discover(t.id);
    } else {
      const msg = { splint: gas === 'CO2' ? '線香的火星熄滅了（CO₂ 不助燃）' : '線香的火星沒有變化', match: gas === 'CO2' ? '火柴的火焰熄滅了（CO₂ 不可燃也不助燃）' : gas === 'O2' ? '火柴燒得更旺（氧氣助燃），但沒有爆鳴' : '火柴靜靜燒完，沒有爆鳴', limewater: '石灰水仍然澄清', litmus: '紅色石蕊試紙沒有變色' }[kind];
      this.log(`${msg}${gas ? '' : '（現在燒杯沒有在冒氣體）'}`);
    }
  }
  showCard(id, isNew = false, extra = '') {
    const cd = this.cardOf(id);
    this.cardBox.replaceChildren(el('div', { class: 'lab-card' + (isNew ? ' new' : '') },
      el('div', { class: 'lab-card-head' }, el('b', {}, isNew ? '新發現！' : '圖鑑'), el('span', {}, `　${cd.title}`)),
      cd.eq && Array.isArray(cd.eq) ? el('div', { class: 'formula' }, eqText(cd.eq)) : null,
      el('p', { html: `<b>看到：</b>${cd.what ?? ''}` }),
      el('p', { html: `<b>為什麼：</b>${cd.why ?? ''}` }),
      el('p', { class: 'small', html: `<b>學測：</b>${cd.exam ?? ''}${extra}` }),
      el('button', { class: 'btn small', onclick: () => this.cardBox.replaceChildren() }, '收起')));
  }
  renderTools() {
    const b = this.beaker;
    const T = [['splint', '帶火星的線香'], ['match', '點燃的火柴'], ['limewater', '通入澄清石灰水'], ['litmus', '濕潤的紅色石蕊試紙'], ['flame', '焰色反應'], ['heat', b?.heat ? '停止加熱' : '加熱'], ['reset', '倒掉重來']];
    this.toolsBox.replaceChildren(...T.map(([k, name]) => el('button', { class: 'btn small' + (k === 'reset' ? ' ghost' : ''), onclick: () => this.tool(k) }, name)));
  }
  renderSide() {
    const f = this.found;
    const missions = MISSIONS.map((m) => el('li', { class: missionDone(m, f) ? 'done' : '' }, el('b', {}, `${missionDone(m, f) ? '★' : '☆'} ${m.name}`), el('span', { class: 'small muted' }, `　${m.hint}`)));
    const dex = ALL_CARDS.map((id) => f.has(id)
      ? el('button', { class: 'dex-item got', onclick: () => this.showCard(id) }, this.cardTitle(id))
      : el('span', { class: 'dex-item' }, '？'));
    const done = MISSIONS.filter((m) => missionDone(m, f)).length;
    this.side.replaceChildren(
      el('h3', {}, `任務 ★ ${done} / ${MISSIONS.length}`), el('ul', { class: 'missions' }, missions),
      el('h3', {}, `反應圖鑑 ${[...f].filter((id) => ALL_CARDS.includes(id)).length} / ${ALL_CARDS.length}`), el('div', { class: 'dex' }, dex));
  }
  /** 實驗台完成時記進 state.lab.found（和化學圖鑑存在一起，跨裝置同步）。回傳是不是第一次完成。 */
  discoverStation(id) {
    if (this.found.has(id)) return false;
    this.state.lab.found.push(id);
    this.save(); this.onChange?.();
    return true;
  }
  show() {
    this.state.lab ??= { found: [] };
    // 網址 #lab（化學）、#lab-phys（物理實驗列表）、#lab-exp-g（某個實驗台），重新整理後回到同一個地方
    const m = location.hash.match(/^#\/?lab[-/]([\w-]+)/);
    let tab = 'chem', station = null;
    if (m) {
      const st = STATIONS.find((s) => s.id === m[1]);
      if (st) { tab = st.subject; station = st.id; } else if (['chem', ...SUBJECTS.map(([k]) => k)].includes(m[1])) tab = m[1];
    }
    this.tabBar = el('div', { class: 'seg lab-tabs', role: 'tablist', 'aria-label': '實驗室的分區' });
    this.body = el('div', { class: 'lab-body' });
    this.root.replaceChildren(el('div', { class: 'labroom' },
      el('div', { class: 'map-head' }, el('h1', {}, '實驗室')), this.tabBar, this.body));
    this.openTab(tab, station);
  }
  renderTabs(tab) {
    const f = this.found;
    const count = (k) => { const ss = STATIONS.filter((s) => s.subject === k); return ` ${ss.filter((s) => f.has(s.id)).length}/${ss.length}`; };
    this.tabBar.replaceChildren(...[['chem', '化學反應台'], ...SUBJECTS].map(([k, name]) => el('button', { type: 'button', class: 'seg-btn', role: 'tab', 'aria-selected': String(k === tab), 'aria-checked': String(k === tab), onclick: () => this.openTab(k) }, name + (k === 'chem' ? '' : count(k)))));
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
      el('p', { class: 'lab-intro' }, '照真的實驗流程操作儀器、讀數、記錄數據、作圖，最後自己算出結果。答案用「你自己量到的數據」核對，讀數有一點誤差沒關係。'),
      el('p', {}, el('b', { class: done === items.length ? 'star' : '' }, `${done === items.length ? '★' : '☆'} 任務：${mission.name}`), el('span', { class: 'muted' }, `　完成 ${done} / ${items.length} 個實驗`)),
      el('div', { class: 'station-list' }, ...items.map((s) => el('button', { type: 'button', class: 'card station-item' + (f.has(s.id) ? ' done' : ''), onclick: () => this.openTab(tab, s.id) },
        el('h3', {}, `${f.has(s.id) ? '✓ ' : ''}${s.name}`), el('p', { class: 'small' }, s.short), el('p', { class: 'small muted' }, `${s.steps.length} 個步驟・相關課程 ${s.lesson}`)))));
  }
  showChem(box) {
    const shelfTabs = el('div', { class: 'seg shelf-tabs', role: 'tablist' });
    const shelf = el('div', { class: 'shelf' });
    const showShelf = (k) => {
      for (const b of shelfTabs.children) b.setAttribute('aria-checked', String(b.dataset.k === k));
      shelf.replaceChildren(...Object.entries(REAGENTS).filter(([, r]) => r.shelf === k).map(([id, r]) =>
        el('button', { class: 'reagent', onclick: () => this.add(id), title: `倒入一份${r.name}` },
          el('span', { class: 'swatch', style: `background:${r.color ? `rgb(${r.color.join(',')})` : r.metal ? `rgb(${r.metal.join(',')})` : 'var(--surface-2)'}` }),
          el('span', {}, r.name), el('span', { class: 'small muted' }, r.formula))));
    };
    for (const [k, name] of SHELVES) shelfTabs.append(el('button', { class: 'seg-btn', role: 'radio', 'data-k': k, onclick: () => showShelf(k) }, name));
    const stage = el('div', { class: 'lab-stage' });
    this.toolsBox = el('div', { class: 'ctl-row lab-tools' });
    this.cardBox = el('div', { class: 'lab-card-box', 'aria-live': 'polite' });
    this.logBox = el('ul', { class: 'lab-log-list small' });
    this.side = el('aside', { class: 'lab-side card' });
    box.replaceChildren(
      el('p', { class: 'lab-intro' }, '把藥品倒進燒杯、用工具檢驗。每發現一個新反應，圖鑑就多一張卡（附方程式、原理和學測怎麼考）；右邊的任務完成會拿到星星。不用怕炸掉：這裡的實驗都很安全。'),
      el('div', { class: 'lab-grid' },
        el('section', { class: 'card lab-shelf' }, el('h3', {}, '藥品架'), shelfTabs, shelf),
        el('section', { class: 'card lab-bench' }, stage, this.toolsBox, this.cardBox, el('h3', {}, '實驗紀錄'), this.logBox),
        this.side));
    this.beaker = new Beaker(stage);
    showShelf('acidbase');
    this.renderTools();
    this.renderSide();
  }
}
