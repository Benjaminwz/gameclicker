// content/chem/ptable.js：前 20 號元素的週期表＋選取元素的電子殼層圖（C1、C2 共用）。
import { Anim } from '../kit.js';
import { ELEMENTS, shells, valence } from '../../sim/chem.js';

const KIND_COLOR = { metal: '#7aa6d8', metalloid: '#b9a3d6', nonmetal: '#8cc58c', noble: '#e6b866' };
export const KIND_NAME = { metal: '金屬', metalloid: '類金屬', nonmetal: '非金屬', noble: '鈍氣' };

export class PTable extends Anim {
  constructor(parent, { Z = 11, mode = 'shell' } = {}) { super(parent, { height: 300, label: '週期表（前 20 號元素）', still: true }); this.Z = Z; this.mode = mode; }
  get el() { return ELEMENTS[this.Z - 1]; }
  render(ctx, W, H) {
    const c = this.c, cols = 18, gw = Math.min((W - 20) / cols, 36), x0 = 10, y0 = 24;
    const colX = (g) => x0 + (g - 1) * gw;
    for (const e of ELEMENTS) {
      const x = colX(e.group), y = y0 + (e.period - 1) * gw;
      ctx.fillStyle = this.mode === 'kind' ? KIND_COLOR[e.kind] : e.Z === this.Z ? c.vPos : c.surface2;
      if (this.mode === 'kind' && e.Z === this.Z) { ctx.fillStyle = c.vPos; }
      ctx.fillRect(x + 1, y + 1, gw - 2, gw - 2);
      this.text(e.sym, x + gw / 2, y + gw / 2 + 4, { size: Math.min(13, gw * 0.4), align: 'center', weight: 700, color: e.Z === this.Z ? '#fff' : c.text });
    }
    for (let g = 1; g <= 18; g++) if ([1, 2, 13, 14, 15, 16, 17, 18].includes(g)) this.text(String(g), colX(g) + gw / 2, y0 - 6, { size: 9, align: 'center', color: c.muted });
    if (this.mode === 'kind') {
      let lx = x0;
      for (const [k, col] of Object.entries(KIND_COLOR)) { ctx.fillStyle = col; ctx.fillRect(lx, y0 + 4 * gw + 10, 14, 14); this.text(KIND_NAME[k], lx + 18, y0 + 4 * gw + 22, { size: 12, color: c.text }); lx += 80; }
    }
    // 電子殼層圖
    const e = this.el, sh = shells(e.Z), cx = W - 90, cy = y0 + 2 * gw + 20;
    if (W > 560) {
      ctx.fillStyle = c.warn; ctx.beginPath(); ctx.arc(cx, cy, 10, 0, Math.PI * 2); ctx.fill();
      this.text(`+${e.Z}`, cx, cy + 4, { size: 10, align: 'center', color: '#fff', weight: 700 });
      sh.forEach((n, i) => {
        const r = 22 + i * 16;
        ctx.strokeStyle = c.border; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
        for (let k = 0; k < n; k++) { const a = (2 * Math.PI * k) / n - Math.PI / 2; ctx.fillStyle = i === sh.length - 1 ? c.vNeg : c.text2; ctx.beginPath(); ctx.arc(cx + r * Math.cos(a), cy + r * Math.sin(a), 3.2, 0, Math.PI * 2); ctx.fill(); }
      });
    }
    this.text(`${e.name} ${e.sym}：原子序 ${e.Z}、第 ${e.period} 週期、第 ${e.group} 族｜電子排列 ${sh.join('、')}｜價電子 ${valence(e)}`, 10, H - 10, { size: 12, weight: 700, color: c.text });
  }
}
