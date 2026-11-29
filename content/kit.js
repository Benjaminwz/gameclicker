// content/kit.js：寫課程時常用的工具，集中在這裡，課程檔案就能專心寫內容。

import { slider, choice, toggle, readout } from '../ui/widgets/controls.js';
import { Graph } from '../ui/widgets/graph.js';
export { slider, choice, toggle, button, readout, row } from '../ui/widgets/controls.js';
export { sci, fix } from '../ui/format.js';
export { Anim } from '../ui/widgets/anim.js';
export { Graph };

/**
 * 「拉參數、看曲線」的步驟（很多課都用得到）。
 *   x, y    ：軸 { min, max, label, log }；也可以是 (p) → 軸（參數改了軸也跟著變）
 *   params  ：滑桿 [{ key, label, min, max, step, value, log, format }]
 *   choices ：切換鈕 [{ key, label, value, options: [{ value, text }] }]
 *   toggles ：勾選框 [{ key, label, value }]
 *   draw(g, p)：用 g.curve / g.point / g.vline … 畫圖（p 是目前的參數）
 *   readout(p)：右邊讀數的 HTML
 */
export function plotStep({ x, y, params = [], choices = [], toggles = [], draw, readout: ro, height = 300, animate = false }) {
  return (stage) => {
    const { visual, controls } = panel(stage);
    const p = {};
    for (const q of [...params, ...choices, ...toggles]) p[q.key] = q.value;
    const axis = (a) => (typeof a === 'function' ? a(p) : a);
    const g = new Graph(visual, { x: axis(x), y: axis(y), height, animate, draw: (gg) => draw(gg, p) });
    const box = ro ? readout(controls) : null;
    const update = () => { g.ax = axis(x); g.ay = axis(y); g.refresh(); if (box) box.set(ro(p)); };
    for (const q of params) slider(controls, { ...q, onInput: (v) => { p[q.key] = v; update(); } });
    for (const q of choices) choice(controls, { ...q, onChange: (v) => { p[q.key] = v; update(); } });
    for (const q of toggles) toggle(controls, { ...q, onChange: (v) => { p[q.key] = v; update(); } });
    if (animate) g.playButton(controls);
    update();
    return () => g.destroy();
  };
}

/** 讀數區的一行「大字」：meter('加速度', '2.0 m/s²')。 */
export const meter = (label, value) => `<div class="meter"><span class="meter-label">${label}</span><span class="meter-value">${value}</span></div>`;
export const eq = (s) => `<p class="eq">${s}</p>`;

/** 把舞台分成「圖」和「控制」兩塊。 */
export function panel(stage) {
  const visual = document.createElement('div');
  visual.className = 'stage-visual';
  const controls = document.createElement('div');
  controls.className = 'stage-controls';
  stage.append(visual, controls);
  return { visual, controls };
}

/** 讀數只在文字真的改變時才更新（動畫每一格都會呼叫，避免一直重排版面）。 */
export function liveText(box) {
  let last = '';
  return (html) => { if (html !== last) { last = html; box.set(html); } };
}

/**
 * 把公式畫成 SVG 折線圖（題組的「圖」用這個畫，圖上的數字就是公式算出來的）。
 * series: [{ fn: x → y, color: 'var(--wave)', label, dash }]
 */
export function svgPlot({ w = 420, h = 200, xmin, xmax, ymin, ymax, series, xticks = [], yticks = [], xlabel = '', ylabel = '', title = '', fmtX = String, fmtY = String, n = 400 }) {
  const L = 46, R = 14, T = title ? 42 : 22, B = 34; // 上方留位置給標題和 y 軸名稱，兩者才不會疊在一起
  const X = (x) => L + ((x - xmin) / (xmax - xmin)) * (w - L - R);
  const Y = (y) => T + ((ymax - y) / (ymax - ymin)) * (h - T - B);
  const parts = [`<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${title || ylabel}" style="font: 12px var(--font); color: var(--text)">`];
  if (title) parts.push(`<text x="${L}" y="16" style="fill: var(--text); font-weight: 600">${title}</text>`);
  for (const t of yticks) parts.push(`<line x1="${L}" x2="${w - R}" y1="${Y(t)}" y2="${Y(t)}" style="stroke: var(--plot-grid)"/><text x="${L - 6}" y="${Y(t) + 4}" text-anchor="end" style="fill: var(--text-2)">${fmtY(t)}</text>`);
  for (const t of xticks) parts.push(`<line x1="${X(t)}" x2="${X(t)}" y1="${T}" y2="${h - B}" style="stroke: var(--plot-grid)"/><text x="${X(t)}" y="${h - B + 16}" text-anchor="middle" style="fill: var(--text-2)">${fmtX(t)}</text>`);
  if (ymin < 0 && ymax > 0) parts.push(`<line x1="${L}" x2="${w - R}" y1="${Y(0)}" y2="${Y(0)}" style="stroke: var(--text-2)"/>`);
  parts.push(`<line x1="${L}" x2="${L}" y1="${T}" y2="${h - B}" style="stroke: var(--text-2)"/>`);
  for (const s of series) {
    const pts = [];
    for (let i = 0; i <= n; i++) { const x = xmin + ((xmax - xmin) * i) / n; pts.push(`${X(x).toFixed(1)},${Y(Math.max(ymin, Math.min(ymax, s.fn(x)))).toFixed(1)}`); }
    parts.push(`<polyline fill="none" points="${pts.join(' ')}" style="stroke: ${s.color || 'var(--wave)'}; stroke-width: 2; ${s.dash ? 'stroke-dasharray: 5 4;' : ''}"/>`);
    if (s.label) parts.push(`<text x="${X(s.labelAt ?? xmax) - 4}" y="${Y(s.fn(s.labelAt ?? xmax)) - 6}" text-anchor="end" style="fill: ${s.color || 'var(--wave)'}; font-weight: 700">${s.label}</text>`);
  }
  if (xlabel) parts.push(`<text x="${w - R}" y="${h - 4}" text-anchor="end" style="fill: var(--text-2)">${xlabel}</text>`);
  if (ylabel) parts.push(`<text x="4" y="${T - 8}" style="fill: var(--text-2)">${ylabel}</text>`);
  parts.push('</svg>');
  return parts.join('');
}

/** 簡單的表格 HTML（第一列是標題）。 */
export function table(rows) {
  const [head, ...body] = rows;
  return `<table><thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${body.map((r) => `<tr>${r.map((d) => `<td>${d}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}
