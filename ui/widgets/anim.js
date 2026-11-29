// ui/widgets/anim.js：所有動畫共用的「畫布 + 時鐘」。
//
// 每個動畫只要寫兩件事：
//   update(dt)  ：物理時間往前走 dt 秒（在這裡算新的狀態）
//   render(ctx) ：把目前的狀態畫出來（W、H 是 CSS 像素）
// 這個基底負責：高解析度螢幕、視窗大小改變、暫停／播放、分頁看不見時不要算、
// 「減少動態效果」設定（一開始先暫停，按播放才動）、亮色／暗色主題的顏色、離開時清乾淨。

import { reduceMotion } from './controls.js';

const VARS = ['--plot-bg', '--surface-2', '--text', '--text-2', '--muted', '--border', '--accent', '--accent-ink',
  '--wave', '--wave-2', '--wave-3', '--v-pos', '--v-neg', '--v-zero', '--good', '--bad', '--warn', '--font', '--mono', '--plot-grid'];

export function cssColors() {
  const cs = getComputedStyle(document.documentElement);
  const o = {};
  for (const v of VARS) o[v.slice(2).replace(/-(\w)/g, (_, c) => c.toUpperCase())] = cs.getPropertyValue(v).trim();
  return o; // 例如 o.plotBg、o.text、o.vPos、o.font
}

/** '#rrggbb' 或 'rgb(r, g, b)' → [r, g, b]。給要逐像素上色的畫面（水波槽）用。 */
export function rgbOf(color) {
  const s = color.trim();
  if (s.startsWith('#')) {
    const h = s.length === 4 ? s.slice(1).split('').map((c) => c + c).join('') : s.slice(1);
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  }
  const m = s.match(/(\d+(?:\.\d+)?)[ ,]+(\d+(?:\.\d+)?)[ ,]+(\d+(?:\.\d+)?)/);
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : [128, 128, 128];
}

export class Anim {
  /**
   * @param parent  放畫布的元素
   * @param height  畫布高度（CSS 像素）；寬度跟著容器
   * @param label   給螢幕閱讀器的說明（之後可以用 setLabel 更新）
   * @param still   true：這個圖不需要一直動（只在 refresh() 時重畫）
   */
  constructor(parent, { height = 280, label = '', still = false, aspect = null } = {}) {
    this.parent = parent;
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'widget-canvas';
    this.canvas.setAttribute('role', 'img');
    this.canvas.setAttribute('aria-label', label);
    parent.append(this.canvas);
    this.ctx = this.canvas.getContext('2d');
    this.baseH = height;
    this.aspect = aspect; // 若設定：高度 = 寬度 × aspect（上限 height）
    this.t = 0;           // 物理時間（秒，已乘上 timeScale）
    this.timeScale = 1;
    this.still = still;
    this.playing = !still && !reduceMotion();
    this.c = cssColors();
    this._last = null;
    this._dead = false;
    this._ro = new ResizeObserver(() => { this._resize(); this.refresh(); });
    this._ro.observe(parent);
    this._mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    this._onTheme = () => { this.c = cssColors(); this.onTheme?.(); this.refresh(); };
    this._mq?.addEventListener?.('change', this._onTheme);
    this._resize();
    this._raf = requestAnimationFrame((t) => this._tick(t));
    // 除錯用：目前畫面上的動畫都登記在這裡，可以在主控台用 __gsatStep(秒數) 直接推進物理時間
    (globalThis.__gsatAnims ??= new Set()).add(this);
  }

  setLabel(text) { this.canvas.setAttribute('aria-label', text); }

  _resize() {
    const W = Math.max(280, Math.floor(this.parent.clientWidth || 600));
    const H = this.aspect ? Math.min(this.baseH, Math.round(W * this.aspect)) : this.baseH;
    const dpr = window.devicePixelRatio || 1;
    if (W === this.W && H === this.H && dpr === this.dpr) return;
    this.W = W; this.H = H; this.dpr = dpr;
    this.canvas.style.width = W + 'px';
    this.canvas.style.height = H + 'px';
    this.canvas.width = Math.round(W * dpr);
    this.canvas.height = Math.round(H * dpr);
    this.onResize?.(W, H);
  }

  /** 狀態改了、但動畫暫停時，呼叫這個重畫一次。 */
  refresh() {
    if (this._dead) return;
    this._draw();
  }

  _draw() {
    const ctx = this.ctx;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.fillStyle = this.c.plotBg || '#fff';
    ctx.fillRect(0, 0, this.W, this.H);
    this.render(ctx, this.W, this.H);
  }

  _tick(now) {
    if (this._dead) return;
    const dt = this._last === null ? 0 : Math.min(0.05, (now - this._last) / 1000);
    this._last = now;
    if (this.playing && !document.hidden && this.canvas.isConnected) {
      const sdt = dt * this.timeScale;
      this.t += sdt;
      this.update?.(sdt);
      this._draw();
    }
    this._raf = requestAnimationFrame((t) => this._tick(t));
  }

  play() { if (!this.still) { this.playing = true; this._syncBtn(); } }
  pause() { this.playing = false; this._syncBtn(); this.refresh(); }

  /** 在 controls 裡放一顆「暫停／播放」。 */
  playButton(parent) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn small play-btn';
    b.addEventListener('click', () => (this.playing ? this.pause() : this.play()));
    parent.append(b);
    this._btn = b;
    this._syncBtn();
    return b;
  }

  _syncBtn() {
    if (!this._btn) return;
    this._btn.textContent = this.playing ? '⏸ 暫停' : '▶ 播放';
    this._btn.setAttribute('aria-pressed', String(this.playing));
  }

  destroy() {
    this._dead = true;
    cancelAnimationFrame(this._raf);
    this._ro.disconnect();
    this._mq?.removeEventListener?.('change', this._onTheme);
    this.onDestroy?.();
    this.canvas.remove();
    globalThis.__gsatAnims?.delete(this);
  }

  /** 除錯／測試用：不靠畫面更新，直接讓物理時間前進 sec 秒（每步 1/60 秒），再畫一次。 */
  advance(sec) {
    const n = Math.round(sec * 60);
    for (let i = 0; i < n; i++) { const dt = this.timeScale / 60; this.t += dt; this.update?.(dt); }
    this.refresh();
  }

  // ── 畫圖小工具 ──
  font(size = 12, weight = 400) { return `${weight} ${size}px ${this.c.font || 'system-ui'}`; }

  /** 寫字。bg: true 時先墊一塊半透明底色（字壓在彩色的波場上才看得清楚）。 */
  text(str, x, y, { size = 12, weight = 400, color = this.c.text2, align = 'left', base = 'alphabetic', bg = false } = {}) {
    const ctx = this.ctx;
    ctx.font = this.font(size, weight);
    ctx.textAlign = align;
    ctx.textBaseline = base;
    if (bg) {
      const w = ctx.measureText(str).width;
      const x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
      ctx.save();
      ctx.globalAlpha = 0.82;
      ctx.fillStyle = this.c.plotBg;
      ctx.fillRect(x0 - 4, y - size - 1, w + 8, size + 7);
      ctx.restore();
    }
    ctx.fillStyle = color;
    ctx.fillText(str, x, y);
  }

  arrow(x1, y1, x2, y2, { color = this.c.text, width = 2, head = 8 } = {}) {
    const ctx = this.ctx;
    const a = Math.atan2(y2 - y1, x2 - x1);
    ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = width;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2 - Math.cos(a) * head * 0.6, y2 - Math.sin(a) * head * 0.6); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - head * Math.cos(a - 0.4), y2 - head * Math.sin(a - 0.4));
    ctx.lineTo(x2 - head * Math.cos(a + 0.4), y2 - head * Math.sin(a + 0.4));
    ctx.closePath(); ctx.fill();
  }

  /** 雙向箭頭加文字（量波長、量距離用）。 */
  span(x1, x2, y, label, color = this.c.accentInk) {
    this.arrow((x1 + x2) / 2, y, x1, y, { color, width: 1.5, head: 6 });
    this.arrow((x1 + x2) / 2, y, x2, y, { color, width: 1.5, head: 6 });
    this.text(label, (x1 + x2) / 2, y - 6, { color, align: 'center', size: 12, weight: 600 });
  }
}
