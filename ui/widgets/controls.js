// ui/widgets/controls.js：課程裡的滑桿、切換按鈕、讀數區（改寫自 amp-quest）。

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

/**
 * 滑桿。log: true 時用對數刻度（例如波長從 10⁻¹² m 拉到 10³ m，每個「十倍」佔一樣長）。
 * format(v) 決定右邊顯示的文字。回傳 { value, set(v) }。
 */
export function slider(parent, { label, min, max, value, step, log = false, format = (v) => String(v), onInput }) {
  const row = el('label', 'ctl');
  const name = el('span', 'ctl-name', label);
  const input = document.createElement('input');
  input.type = 'range';
  const out = el('output', 'ctl-out');
  const N = 1000;
  const toPos = (v) => (log ? Math.round((N * Math.log(v / min)) / Math.log(max / min)) : v);
  const fromPos = (p) => {
    if (!log) return Number(p);
    const v = min * (max / min) ** (Number(p) / N);
    return Number(v.toPrecision(3)); // 對數滑桿取 3 位有效數字，畫面上的數字才不會一直跳
  };
  if (log) { input.min = '0'; input.max = String(N); input.step = '1'; }
  else { input.min = String(min); input.max = String(max); input.step = String(step ?? (max - min) / 100); }
  input.setAttribute('aria-label', label);
  let current = value;
  input.value = String(toPos(value));
  out.textContent = format(value);
  input.addEventListener('input', () => {
    current = fromPos(input.value);
    out.textContent = format(current);
    onInput?.(current);
  });
  row.append(name, input, out);
  parent.append(row);
  return {
    get value() { return current; },
    set(v) { current = v; input.value = String(toPos(v)); out.textContent = format(v); },
    row,
  };
}

/** 一排切換按鈕（一次只能選一個）。 */
export function choice(parent, { label, options, value, onChange }) {
  const row = el('div', 'ctl');
  if (label) row.append(el('span', 'ctl-name', label));
  const group = el('div', 'seg');
  group.setAttribute('role', 'radiogroup');
  if (label) group.setAttribute('aria-label', label);
  let current = value;
  const buttons = options.map((o) => {
    const b = el('button', 'seg-btn', o.text);
    b.type = 'button';
    b.setAttribute('role', 'radio');
    b.addEventListener('click', () => { current = o.value; sync(); onChange?.(o.value); });
    group.append(b);
    return [o.value, b];
  });
  const sync = () => buttons.forEach(([v, b]) => b.setAttribute('aria-checked', String(v === current)));
  sync();
  row.append(group);
  parent.append(row);
  return { get value() { return current; }, set(v) { current = v; sync(); }, row };
}

/** 勾選框。 */
export function toggle(parent, { label, value = false, onChange }) {
  const row = el('label', 'ctl toggle');
  const input = document.createElement('input');
  input.type = 'checkbox';
  input.checked = value;
  input.addEventListener('change', () => onChange?.(input.checked));
  row.append(input, el('span', '', label));
  parent.append(row);
  return { get value() { return input.checked; }, set(v) { input.checked = v; }, row };
}

/** 按鈕。 */
export function button(parent, text, onclick, cls = 'btn small') {
  const b = el('button', cls, text);
  b.type = 'button';
  b.addEventListener('click', onclick);
  parent.append(b);
  return b;
}

/** 一塊顯示數字的讀數區，回傳 set(html)。內容由課程程式產生（不含使用者輸入）。 */
export function readout(parent, cls = '') {
  const box = el('div', `readout ${cls}`.trim());
  box.setAttribute('aria-live', 'polite');
  parent.append(box);
  return { el: box, set(html) { box.innerHTML = html; } };
}

/** 一列按鈕的容器。 */
export function row(parent, cls = 'ctl-row') {
  const r = el('div', cls);
  parent.append(r);
  return r;
}

export const reduceMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
