// content/kit.js：寫課程時常用的工具，集中在這裡，課程檔案就能專心寫內容。

export { slider, choice, toggle, button, readout, row } from '../ui/widgets/controls.js';
export { sci, fix } from '../ui/format.js';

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
  const L = 46, R = 14, T = title ? (ylabel ? 40 : 26) : (ylabel ? 22 : 12), B = 34; // 標題和縱軸名稱各佔一行，不重疊
  const X = (x) => L + ((x - xmin) / (xmax - xmin)) * (w - L - R);
  const Y = (y) => T + ((ymax - y) / (ymax - ymin)) * (h - T - B);
  const parts = [`<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${title || ylabel}" style="font: 12px var(--font); color: var(--text)">`];
  if (title) parts.push(`<text x="${L}" y="16" style="fill: var(--text); font-weight: 600">${title}</text>`);
  for (const t of yticks) parts.push(`<line x1="${L}" x2="${w - R}" y1="${Y(t)}" y2="${Y(t)}" style="stroke: var(--plot-grid)"/><text x="${L - 6}" y="${Y(t) + 4}" text-anchor="end" style="fill: var(--text-2)">${fmtY(t)}</text>`);
  for (const t of xticks) parts.push(`<line x1="${X(t)}" x2="${X(t)}" y1="${T}" y2="${h - B}" style="stroke: var(--plot-grid)"/><text x="${X(t)}" y="${h - B + 16}" text-anchor="middle" style="fill: var(--text-2)">${fmtX(t)}</text>`);
  if (ymin < 0 && ymax > 0) parts.push(`<line x1="${L}" x2="${w - R}" y1="${Y(0)}" y2="${Y(0)}" style="stroke: var(--text-2)"/>`);
  parts.push(`<line x1="${L}" x2="${L}" y1="${T}" y2="${h - B}" style="stroke: var(--text-2)"/>`);
  for (const s of series) {
    // 函數在某點沒有定義（例如庫侖力在 r = 0）時，把線斷開，不要硬連過去
    const runs = [[]];
    for (let i = 0; i <= n; i++) {
      const x = xmin + ((xmax - xmin) * i) / n, y = s.fn(x);
      if (!Number.isFinite(y)) { if (runs[runs.length - 1].length) runs.push([]); continue; }
      runs[runs.length - 1].push(`${X(x).toFixed(1)},${Y(Math.max(ymin, Math.min(ymax, y))).toFixed(1)}`);
    }
    for (const pts of runs.filter((r) => r.length > 1)) parts.push(`<polyline fill="none" points="${pts.join(' ')}" style="stroke: ${s.color || 'var(--wave)'}; stroke-width: 2; ${s.dash ? 'stroke-dasharray: 5 4;' : ''}"/>`);
    if (s.label) parts.push(`<text x="${X(s.labelAt ?? xmax) - 4}" y="${Y(s.fn(s.labelAt ?? xmax)) - 6}" text-anchor="end" style="fill: ${s.color || 'var(--wave)'}; font-weight: 700">${s.label}</text>`);
  }
  if (xlabel) parts.push(`<text x="${w - R}" y="${h - 4}" text-anchor="end" style="fill: var(--text-2)">${xlabel}</text>`);
  if (ylabel) parts.push(`<text x="4" y="${T - 2}" style="fill: var(--text-2)">${ylabel}</text>`);
  parts.push('</svg>');
  return parts.join('');
}

/** 簡單的表格 HTML（第一列是標題）。 */
export function table(rows) {
  const [head, ...body] = rows;
  return `<table><thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${body.map((r) => `<tr>${r.map((d) => `<td>${d}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}

/**
 * 觀念釐清卡：每張卡是一句「常見說法」，先讓學生自己判斷對錯，按下去才揭曉為什麼。
 * items: [{ say: '說法', ok: true/false, why: '解釋（可含 <b>）' }]
 * 為什麼要先判斷再看答案：直接看解釋會以為自己懂了；先下判斷，錯了才記得住。
 */
export function clarify(parent, items) {
  const list = document.createElement('div');
  list.className = 'clarify';
  for (const it of items) {
    const card = document.createElement('div');
    card.className = 'clarify-card';
    const say = document.createElement('p');
    say.className = 'clarify-say';
    say.textContent = `「${it.say}」`;
    const row = document.createElement('div');
    row.className = 'ctl-row';
    const verdict = document.createElement('div');
    verdict.className = 'clarify-why';
    verdict.hidden = true;
    const answer = (guess) => {
      const right = guess === it.ok;
      verdict.innerHTML = `<b class="${right ? 'good' : 'bad'}">${right ? '判斷正確' : '再想想'}：這句話${it.ok ? '是對的' : '是錯的'}。</b> ${it.why}`;
      verdict.hidden = false;
      card.classList.add(it.ok ? 'is-true' : 'is-false');
    };
    for (const [text, g] of [['對', true], ['錯', false]]) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'btn small'; b.textContent = text;
      b.addEventListener('click', () => answer(g));
      row.append(b);
    }
    card.append(say, row, verdict);
    list.append(card);
  }
  parent.append(list);
  return list;
}
