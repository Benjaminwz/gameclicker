// content/bio/division.js：有絲分裂與減數分裂的示意動畫（B2-1、B2-2 共用）。
// 用 2n = 4 的細胞（兩對同源染色體：一對長、一對短；紅／藍色來自母方，淺色來自父方）。
// 每一期畫出染色體「在哪裡、有幾條、每條有幾條染色分體」，讀數則列出數目——數目是依規則算的，不是看圖猜的。
import { Anim } from '../kit.js';

export const MITOSIS = [
  { name: '間期（G1）', chr: 4, chromatids: 4, dna: 1, cells: 1, note: '染色質細長分散；每條染色體只有一條 DNA 分子。' },
  { name: '間期（S 期複製後到 G2）', chr: 4, chromatids: 8, dna: 2, cells: 1, note: 'DNA 已複製：每條染色體有兩條相同的「姊妹染色分體」，由著絲點相連。染色體數目不變。' },
  { name: '前期', chr: 4, chromatids: 8, dna: 2, cells: 1, note: '染色體濃縮變粗短、看得見；核膜消失，紡錘絲出現。' },
  { name: '中期', chr: 4, chromatids: 8, dna: 2, cells: 1, note: '染色體排列在細胞中央的赤道板上：最適合觀察與計數。' },
  { name: '後期', chr: 8, chromatids: 8, dna: 2, cells: 1, note: '著絲點分開，姊妹染色分體分離、各自成為一條染色體，移向兩極（暫時有 8 條）。' },
  { name: '末期與細胞質分裂', chr: 4, chromatids: 4, dna: 1, cells: 2, note: '核膜重新出現；動物細胞膜向內凹陷、植物細胞形成細胞板，分成兩個和原來一樣的子細胞。' },
];

export const MEIOSIS = [
  { name: '間期（複製後）', chr: 4, chromatids: 8, dna: 2, cells: 1, note: 'DNA 已複製，每條染色體有兩條姊妹染色分體。' },
  { name: '前期 I', chr: 4, chromatids: 8, dna: 2, cells: 1, note: '同源染色體兩兩配對（聯會），形成「四分體」；同源染色體之間可能發生互換（交換一段）。' },
  { name: '中期 I', chr: 4, chromatids: 8, dna: 2, cells: 1, note: '成對的同源染色體排在赤道板兩側（每一對的方向是隨機的）。' },
  { name: '後期 I', chr: 4, chromatids: 8, dna: 2, cells: 1, note: '同源染色體分離，移向兩極；姊妹染色分體仍然連在一起。' },
  { name: '末期 I', chr: 2, chromatids: 4, dna: 1, cells: 2, note: '分成兩個細胞，每個只有每對同源染色體中的一條：染色體數目減半（2n → n）。' },
  { name: '中期 II', chr: 2, chromatids: 4, dna: 1, cells: 2, note: '每個細胞中的染色體排在赤道板上（像有絲分裂）。' },
  { name: '後期 II', chr: 4, chromatids: 4, dna: 1, cells: 2, note: '姊妹染色分體分離，移向兩極（每個細胞暫時有 4 條）。' },
  { name: '末期 II', chr: 2, chromatids: 2, dna: 0.5, cells: 4, note: '共形成 4 個細胞，每個 n = 2，DNA 量是原來 G1 期的一半——成為配子（精子或卵）。' },
];

// 兩對同源染色體：[長度, 母方顏色, 父方顏色]
const PAIRS = [[38, '#d0473d', '#f0a39c'], [22, '#3d6fd0', '#9cb8f0']];

export class Division extends Anim {
  constructor(parent, mode = 'mitosis') {
    super(parent, { height: 280, label: mode === 'mitosis' ? '有絲分裂示意圖' : '減數分裂示意圖' });
    this.mode = mode; this.stage = 0; this.auto = true;
  }
  get stages() { return this.mode === 'mitosis' ? MITOSIS : MEIOSIS; }
  update() { if (this.auto) this.stage = Math.floor(this.t / 1.8) % this.stages.length; this.onStage?.(this.stage); }

  /** 畫一條染色體：(x, y) 是著絲點，angle 方向；sisters = 2 時畫成兩條並排的染色分體。cross：互換後末端換色。 */
  chrom(x, y, len, col, { sisters = 2, angle = Math.PI / 2, thin = false, cross = null } = {}) {
    const ctx = this.ctx, dx = Math.cos(angle), dy = Math.sin(angle), nx = -dy, ny = dx;
    const offs = sisters === 2 ? [-3.5, 3.5] : [0];
    ctx.lineCap = 'round';
    offs.forEach((o, i) => {
      const ox = x + nx * o, oy = y + ny * o;
      ctx.strokeStyle = col; ctx.lineWidth = thin ? 2 : 6;
      ctx.beginPath(); ctx.moveTo(ox - dx * len / 2, oy - dy * len / 2); ctx.lineTo(ox + dx * len / 2, oy + dy * len / 2); ctx.stroke();
      if (cross && i === (cross.which ?? 1)) { ctx.strokeStyle = cross.col; ctx.beginPath(); ctx.moveTo(ox + dx * len * 0.2, oy + dy * len * 0.2); ctx.lineTo(ox + dx * len / 2, oy + dy * len / 2); ctx.stroke(); }
    });
    ctx.fillStyle = this.c.text; ctx.beginPath(); ctx.arc(x, y, 2.5, 0, 7); ctx.fill();
  }
  cell(x, y, r, nucleus = false) {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(240, 220, 190, 0.45)'; ctx.strokeStyle = this.c.text2; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke();
    if (nucleus) { ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.arc(x, y, r * 0.55, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
  }
  spindle(x, y, r) {
    const ctx = this.ctx; ctx.strokeStyle = this.c.muted; ctx.lineWidth = 0.8;
    for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(x - r * 0.9, y); ctx.quadraticCurveTo(x, y + k * r * 0.22, x + r * 0.9, y); ctx.stroke(); }
  }

  render(ctx, W, H) {
    const s = this.stage, cy = H / 2 - 8, cx = W / 2, R = Math.min(105, H * 0.4);
    if (this.mode === 'mitosis') this.renderMitosis(s, cx, cy, R, W);
    else this.renderMeiosis(s, cx, cy, R, W);
    const S = this.stages[s];
    this.text(`${S.name}`, 12, 20, { size: 14, weight: 700, color: this.c.text });
    this.text(`每個細胞：染色體 ${S.chr} 條、染色分體 ${S.chromatids === S.chr ? '—' : S.chromatids + ' 條'}、DNA 量 ${S.dna}`, 12, H - 10, { size: 12, color: this.c.text2 });
  }

  renderMitosis(s, cx, cy, R, W) {
    const all = [];
    PAIRS.forEach(([len, m, f], i) => { all.push([len, m, i, 0]); all.push([len, f, i, 1]); });
    if (s <= 1) {
      this.cell(cx, cy, R, true);
      all.forEach(([len, col], k) => this.chrom(cx - 30 + k * 20, cy + (k % 2 ? 8 : -8), len * 1.3, col, { sisters: s === 0 ? 1 : 2, thin: true, angle: 1.2 + k * 0.5 }));
    } else if (s === 2) {
      this.cell(cx, cy, R);
      all.forEach(([len, col], k) => this.chrom(cx - 36 + k * 24, cy + (k % 2 ? 14 : -14), len, col, { angle: 0.6 + k * 0.7 }));
    } else if (s === 3) {
      this.cell(cx, cy, R); this.spindle(cx, cy, R);
      all.forEach(([len, col], k) => this.chrom(cx, cy - 54 + k * 36, len, col, { angle: 0 }));
    } else if (s === 4) {
      this.cell(cx, cy, R); this.spindle(cx, cy, R);
      all.forEach(([len, col], k) => { for (const side of [-1, 1]) this.chrom(cx + side * R * 0.5, cy - 54 + k * 36, len, col, { sisters: 1, angle: 0 }); });
    } else {
      for (const side of [-1, 1]) { const x = cx + side * R * 0.95; this.cell(x, cy, R * 0.7, true); all.forEach(([len, col], k) => this.chrom(x - 18 + k * 12, cy + (k % 2 ? 6 : -6), len * 0.9, col, { sisters: 1, thin: true, angle: 1.3 + k * 0.4 })); }
    }
  }

  renderMeiosis(s, cx, cy, R, W) {
    // 互換：長的那一對，母方與父方各有一條染色分體交換了末端
    const crossM = (i) => (i === 0 && s >= 1 ? { col: PAIRS[0][2], which: 1 } : null);
    const crossF = (i) => (i === 0 && s >= 1 ? { col: PAIRS[0][1], which: 0 } : null);
    if (s === 0) {
      this.cell(cx, cy, R, true);
      PAIRS.forEach(([len, m, f], i) => { this.chrom(cx - 40 + i * 50, cy - 10, len * 1.2, m, { thin: true, angle: 1.1 }); this.chrom(cx - 20 + i * 50, cy + 16, len * 1.2, f, { thin: true, angle: 1.9 }); });
    } else if (s === 1) {
      this.cell(cx, cy, R);
      PAIRS.forEach(([len, m, f], i) => { const x = cx - 30 + i * 60; this.chrom(x - 5, cy, len, m, { angle: Math.PI / 2, cross: crossM(i) }); this.chrom(x + 5, cy, len, f, { angle: Math.PI / 2, cross: crossF(i) }); });
    } else if (s === 2 || s === 3) {
      this.cell(cx, cy, R); this.spindle(cx, cy, R);
      const sep = s === 2 ? 9 : R * 0.55;
      PAIRS.forEach(([len, m, f], i) => { const y = cy - 30 + i * 60, flip = i === 1; this.chrom(cx + (flip ? sep : -sep), y, len, m, { angle: 0, cross: crossM(i) }); this.chrom(cx + (flip ? -sep : sep), y, len, f, { angle: 0, cross: crossF(i) }); });
    } else {
      // 兩個（或四個）細胞：左邊拿到 [長-母, 短-父]，右邊拿到 [長-父, 短-母]（對應中期 I 的排列）
      const sets = [[[0, 'm'], [1, 'f']], [[0, 'f'], [1, 'm']]];
      const colOf = (i, w) => (w === 'm' ? PAIRS[i][1] : PAIRS[i][2]);
      const crossOf = (i, w) => (i === 0 ? (w === 'm' ? crossM(0) : crossF(0)) : null);
      if (s <= 6) {
        sets.forEach((set, side) => {
          const x = cx + (side ? 1 : -1) * R * 0.95, r = R * 0.72;
          this.cell(x, cy, r, s === 4);
          if (s === 5 || s === 6) this.spindle(x, cy, r);
          set.forEach(([i, w], k) => {
            const len = PAIRS[i][0], col = colOf(i, w), y = cy - 22 + k * 44;
            if (s === 6) {
              // 後期 II：兩條姊妹染色分體分開（互換過的那條末端顏色不同）
              const cr = crossOf(i, w);
              this.chrom(x - r * 0.5, y, len, col, { sisters: 1, angle: 0, cross: cr && cr.which === 0 ? { col: cr.col, which: 0 } : null });
              this.chrom(x + r * 0.5, y, len, col, { sisters: 1, angle: 0, cross: cr && cr.which === 1 ? { col: cr.col, which: 0 } : null });
            } else this.chrom(x + (s === 4 ? -10 + k * 20 : 0), y, len, col, { angle: s === 4 ? 1.4 : 0, cross: crossOf(i, w) });
          });
        });
      } else {
        sets.forEach((set, side) => [0, 1].forEach((half) => {
          const x = cx + (side ? 1 : -1) * R * (half ? 1.45 : 0.55), r = R * 0.42;
          this.cell(x, cy, r, true);
          set.forEach(([i, w], k) => {
            const cr = crossOf(i, w), recomb = cr && cr.which === half;
            this.chrom(x - 6 + k * 12, cy, PAIRS[i][0] * 0.8, colOf(i, w), { sisters: 1, thin: true, angle: 1.5, cross: recomb ? { col: cr.col, which: 0 } : null });
          });
        }));
      }
    }
  }
}
