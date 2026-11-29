// ui/map.js：學習地圖——考試規格卡、四科分頁、單元與課。
// 還沒做的單元也列出來（含課綱考點），讓你一眼看到整個學測範圍。

import { SUBJECTS } from '../content/index.js';
import { lessonState, practiceState } from './storage.js';
import { el, starText } from './dom.js';
import { scoreMulti } from './scoring.js';
import { pts } from './format.js';

const STATUS_CLS = { done: 'ok', tested: 'ok', skipped: 'muted', learning: 'accent' };

export class MapView {
  constructor(root, { state, save }) {
    this.root = root;
    this.state = state;
    this.save = save;
  }

  leave() {}

  show() {
    const ui = (this.state.ui ??= {});
    const sid = SUBJECTS.some((s) => s.id === ui.subject) ? ui.subject : 'phy';
    const tabs = el('div', { class: 'subject-tabs', role: 'tablist', 'aria-label': '科目' },
      SUBJECTS.map((s) => {
        const ready = s.units.flatMap((u) => u.lessons).length;
        return el('button', {
          class: 'subject-tab', role: 'tab', 'data-s': s.id, 'aria-selected': String(s.id === sid),
          onclick: () => { ui.subject = s.id; this.save(); this.show(); },
        }, `${s.name}${ready ? `（${ready} 課）` : ''}`);
      }));
    const subject = SUBJECTS.find((s) => s.id === sid);
    this.root.replaceChildren(
      el('div', { class: 'learn-map' },
        el('div', { class: 'map-head' },
          el('h1', {}, '學測自然：動手複習地圖'),
          el('p', {}, '範圍是 108 課綱四科的部定必修（含探究與實作），單元和考點都對照大考中心的考試說明。每一課都是「先看動畫、動手拉，再看公式」；已經會的做 3 題測驗跳過，直接用學測格式的題目練。')),
        this._examCard(),
        tabs,
        el('div', { role: 'tabpanel' }, subject.units.map((u) => this._unit(u, subject.id)))));
  }

  /** 考試規格＋多選題計分試算（資料見 docs/SCOPE.md）。 */
  _examCard() {
    const calcOut = el('span', { class: 'calc-out' });
    let n = 5, k = 1;
    const seg = (values, get, set) => el('span', { class: 'seg' }, values.map((v) => {
      const b = el('button', { type: 'button', class: 'seg-btn', role: 'radio' }, String(v));
      b.addEventListener('click', () => { set(v); sync(); });
      b._v = v; b._get = get;
      return b;
    }));
    const nSeg = seg([4, 5, 6], () => n, (v) => { n = v; });
    const kSeg = seg([0, 1, 2, 3], () => k, (v) => { k = v; });
    const sync = () => {
      for (const b of [...nSeg.children, ...kSeg.children]) b.setAttribute('aria-checked', String(b._v === b._get()));
      // 用真的計分函式算：假設正確答案是前兩個，選錯 k 個（讓 k 個選項的「選／不選」跟答案相反）
      const answer = [0, 1];
      const sel = new Set(answer);
      for (let i = 0; i < k; i++) { if (sel.has(i)) sel.delete(i); else sel.add(i); }
      const r = scoreMulti([...sel], answer, n, 2);
      calcOut.textContent = `(${n} − 2×${k}) / ${n} × 2 = ${pts(Math.max(0, (n - 2 * k) / n) * 2)} → 得 ${pts(r.score)} 分`;
    };
    sync();
    return el('details', { class: 'card exam-card' },
      el('summary', {}, '116 學測自然考科：考什麼、怎麼計分（點開）'),
      el('div', { class: 'exam-grid' },
        el('div', { class: 'card' },
          el('h3', {}, '範圍'),
          el('p', { class: 'small' }, '必修物理、化學、生物、地球科學（各 2–4 學分，共 12 學分，含探究與實作）。四科占分「比例相當」。素材可能用到國中內容，但不以國中知識為主體。')),
        el('div', { class: 'card' },
          el('h3', {}, '試卷'),
          el('p', { class: 'small' }, '110 分鐘。第壹部分選擇題（單選＋多選）約 32–36 題；第貳部分混合題或非選擇題，約六大題組。114 學年度：第壹部分 36 題 × 2 分 = 72 分，第貳部分 56 分。116 的精確配分以當次試題本為準。')),
        el('div', { class: 'card' },
          el('h3', {}, '多選題計分試算'),
          el('div', { class: 'calc' }, el('span', { class: 'small' }, '選項數 n'), nSeg),
          el('div', { class: 'calc' }, el('span', { class: 'small' }, '答錯 k 個'), kSeg),
          calcOut,
          el('p', { class: 'small muted' }, '「答錯一個」＝該選沒選或不該選卻選。每錯一個扣的一樣多，所以覺得「比較可能對」就選、「比較可能錯」就不選；自然考科題目會寫「應選幾項」，可以拿來檢查。'))),
      el('p', { class: 'small muted' }, '依據：大考中心《學測自然考科考試說明（111 學年度起適用）》與《114 學年度學測自然試題本》作答注意事項。116 考試日期（1/22–1/24）是新聞轉述，請以大考中心 116 簡章為準。完整來源見 docs/SCOPE.md。'));
  }

  _unit(u, sid) {
    // 歷屆出現次數：把這個單元每一課 exam.past 的題號加起來（同一題不重複算），讓人一眼看出哪裡最常考
    const pastBadge = (unit) => {
      const codes = new Set();
      for (const l of unit.lessons) for (const [code] of l.exam?.past ?? []) for (const c of expandCodes(code)) codes.add(c);
      if (!codes.size) return null;
      const years = new Set([...codes].map((c) => c.split('-')[0]));
      return el('p', { class: 'past-badge' }, `111–115 學測考過 ${codes.size} 題（${years.size} 個年度都有）`);
    };
    if (u.planned) {
      return el('section', { class: 'unit planned', 'data-s': sid },
        el('div', { class: 'unit-head' },
          el('h2', {}, el('span', { class: 'unit-id' }, u.id), u.title),
          el('span', { class: 'codes' }, u.codes),
          el('span', { class: 'unit-progress muted' }, '製作中')),
        el('ul', { class: 'planned-points' }, u.points.map((p) => el('li', {}, p))));
    }
    const done = u.lessons.filter((l) => ['done', 'tested', 'skipped'].includes(lessonState(this.state, l.id).status)).length;
    const stars = u.lessons.reduce((n, l) => n + (practiceState(this.state, l.id).best?.stars ?? 0), 0);
    return el('section', { class: 'unit', 'data-s': sid, 'data-unit': u.id },
      el('div', { class: 'unit-head' },
        el('h2', {}, el('span', { class: 'unit-id' }, u.id), u.title),
        el('span', { class: 'codes' }, u.codes),
        el('span', { class: 'unit-progress' }, `學完 ${done} / ${u.lessons.length}　★ ${stars} / ${u.lessons.length * 3}`)),
      pastBadge(u),
      el('p', { class: 'unit-intro' }, u.intro),
      el('div', { class: 'lesson-grid' }, u.lessons.map((l) => this._card(l))));
  }

  _card(l) {
    const s = lessonState(this.state, l.id);
    const best = practiceState(this.state, l.id).best;
    const st = { done: '✓ 學完', tested: '✓ 測驗跳過', skipped: '→ 已跳過', learning: '學習中' }[s.status];
    return el('a', { class: 'lesson-card', href: `#learn-${l.id}` },
      el('div', { class: 'lc-top' },
        el('span', { class: 'lc-id' }, l.id),
        st ? el('span', { class: `lc-status ${STATUS_CLS[s.status]}` }, st) : el('span', { class: 'lc-status muted' }, `約 ${l.minutes} 分鐘`)),
      el('div', { class: 'lc-title' }, l.title),
      el('div', { class: 'lc-sum' }, l.summary),
      el('div', { class: 'lc-foot' },
        el('span', { class: 'codes' }, l.codes.join('、')),
        el('span', { class: 'stars', title: best ? `學測練習最佳 ${pts(best.score)} / ${pts(best.max)} 分` : '還沒做學測練習' }, starText(best?.stars ?? 0))));
  }
}

/** '113-22、23' → ['113-22', '113-23']；'111-7、8' → ['111-7', '111-8']。 */
export function expandCodes(code) {
  const [y, rest] = code.split('-');
  return rest.split('、').map((n) => `${y}-${n.trim()}`);
}
