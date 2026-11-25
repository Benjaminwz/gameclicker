// ui/practice.js：學測格式的練習卷。
//
// 題型（content/*/ 裡每一課的 practice.items）：
//   single  單選：{ q, options, answer }
//   multi   多選：{ q, options, answer: [..] } —— 題幹後面自動加「（應選 k 項）」，和 114 學測試題本一樣
//   number  非選（數值）：{ q, answer, tol, unit } —— 自動批改，相對誤差 tol 以內算對
//   written 非選（文字）：{ q, ref, rubric: [...] } —— 交卷後對照參考答案，自己勾評分要點
//   group   題組：{ title, stem, figure?, items: [...] }
// 計分完全照 ui/scoring.js（官方規則，見 docs/SCOPE.md）。

import { LESSONS, nextLesson } from '../content/index.js';
import { practiceState } from './storage.js';
import { parseNum, pts } from './format.js';
import { scoreSingle, scoreMulti, scoreNumber, scoreRubric, starsFor, explainMulti, DEFAULT_POINTS } from './scoring.js';
import { el, starText, LETTERS } from './dom.js';
import { examBox } from './lesson.js';

const KIND = { single: '單選', multi: '多選', number: '非選（數值）', written: '非選（自評）' };

/** 把題目攤平成一串，附上題號和固定的 key（錯題本用）。 */
export function flatten(practice) {
  const out = [];
  let no = 1;
  practice.items.forEach((it, i) => {
    if (it.type === 'group') {
      const g = { group: it, key: `p${i}`, first: no, items: [] };
      it.items.forEach((sub, j) => g.items.push({ ...sub, key: `p${i}.${j}`, no: no++ }));
      out.push(g);
    } else out.push({ ...it, key: `p${i}`, no: no++ });
  });
  return out;
}

export class PracticePlayer {
  constructor(root, { state, save, go, onScore }) {
    this.root = root;
    this.state = state;
    this.save = save;
    this.go = go;
    this.onScore = onScore;
    this.cleanups = [];
  }

  leave() {
    for (const f of this.cleanups) { try { f(); } catch (e) { console.error(e); } }
    this.cleanups = [];
  }

  show(id) {
    this.leave();
    const lesson = LESSONS.get(id);
    if (!lesson?.practice) { this.go('#/map'); return; }
    this.lesson = lesson;
    this.ps = practiceState(this.state, id);
    this.views = [];
    this.submitted = false;
    this._confirmBlank = false;
    const flat = flatten(lesson.practice);
    const wrongBefore = new Set(this.ps.wrong);

    const paper = el('div', { class: 'paper' });
    for (const entry of flat) {
      if (entry.group) {
        const g = entry.group;
        const last = entry.first + entry.items.length - 1;
        const fig = el('div', { class: 'figure' });
        const box = el('section', { class: 'group' },
          el('div', { class: 'group-title' }, `${entry.first}–${last} 題為題組${g.title ? `：${g.title}` : ''}`),
          el('div', { class: 'group-stem prose', html: g.stem }),
          g.figure ? fig : null);
        if (g.figure) { try { const c = g.figure(fig); if (c) this.cleanups.push(c); } catch (e) { console.error(e); fig.textContent = '（圖畫不出來，請回報）'; } }
        for (const sub of entry.items) box.append(this._item(sub, wrongBefore.has(sub.key)));
        paper.append(box);
      } else paper.append(this._item(entry, wrongBefore.has(entry.key)));
    }

    this.totalBox = el('div', { class: 'total' });
    this.submitBtn = el('button', { class: 'btn primary', onclick: () => this._submit() }, '交卷');
    this.warn = el('span', { class: 'small muted' });
    this.totalBox.append(this.submitBtn, this.warn, el('div', { class: 'spacer' }), this._bestText());

    const max = flat.reduce((n, e) => n + (e.group ? e.items : [e]).reduce((m, it) => m + (it.points ?? DEFAULT_POINTS), 0), 0);
    this.max = max;
    const nItems = flat.reduce((n, e) => n + (e.group ? e.items.length : 1), 0);

    this.root.replaceChildren(
      el('div', { class: 'practice' },
        el('div', { class: 'lesson-head' },
          el('a', { class: 'btn small ghost', href: `#/learn/${lesson.id}` }, `← 回 ${lesson.id} 上課`),
          el('h1', { class: 'lesson-title' }, el('span', { class: 'lid' }, lesson.id), `學測練習：${lesson.title}`)),
        el('div', { class: 'card paper-rules' },
          el('b', {}, `共 ${nItems} 題、滿分 ${pts(max)} 分。`), ' 格式照 114 學測自然試題本：選擇題每題 2 分。',
          el('ul', {},
            el('li', {}, '單選：答對得分；答錯、未作答 → 0 分（不倒扣）。'),
            el('li', {}, '多選：各選項獨立判定。全對得 2 分；答錯 k 個選項得 (n − 2k)/n 的分數（5 個選項：錯 1 個 1.2 分、錯 2 個 0.4 分、錯 3 個以上 0 分）；全部沒作答 0 分。漏選和多選都算「答錯一個選項」。'),
            el('li', {}, '非選：數值題自動批改；文字題交卷後對照參考答案自己勾評分要點（真的考試要寫出過程或理由）。')),
          lesson.practice.intro ? el('p', { html: lesson.practice.intro }) : null),
        examBox(lesson, { open: false }),
        paper,
        this.totalBox));
    window.scrollTo?.({ top: 0 });
  }

  _bestText() {
    const b = this.ps.best;
    return el('span', { class: 'small muted best-line' }, b ? `最佳 ${pts(b.score)} / ${pts(b.max)} 分 ` : '還沒有紀錄', b ? el('span', { class: 'stars' }, starText(b.stars)) : null);
  }

  /** 一題的畫面＋讀答案＋批改。 */
  _item(it, wasWrong) {
    const points = it.points ?? DEFAULT_POINTS;
    const name = `pr-${this.lesson.id}-${it.key}`;
    const scoreTag = el('span', { class: 'item-score' }, `${pts(points)} 分`);
    const kind = it.type === 'multi' ? `多選（應選 ${it.answer.length} 項）` : KIND[it.type];
    const head = el('div', { class: 'item-head' },
      el('span', { class: 'item-no' }, `${it.no}.`),
      el('div', { class: 'item-q prose', html: it.q }),
      scoreTag);
    const box = el('div', { class: 'item', 'data-key': it.key },
      head,
      el('div', { class: 'item-kind' }, kind, wasWrong ? el('span', { class: 'tag-bad' }, '　上次沒拿滿分') : null));
    const view = { it, box, points, scoreTag, score: 0 };

    if (it.type === 'single' || it.type === 'multi') {
      const type = it.type === 'single' ? 'radio' : 'checkbox';
      const labels = it.options.map((o, j) => el('label', { class: 'opt' },
        el('input', { type, name, value: String(j) }),
        el('span', { html: `(${LETTERS[j]}) ${o}` })));
      box.append(el('div', { class: 'options' }, labels));
      view.labels = labels;
      view.read = () => [...box.querySelectorAll(`input[name="${name}"]:checked`)].map((x) => Number(x.value));
      view.grade = () => {
        const sel = view.read();
        if (it.type === 'single') {
          const r = scoreSingle(sel.length ? sel[0] : null, it.answer, points);
          return { ...r, line: r.correct ? '答對' : r.blank ? '未作答 → 0 分' : '答錯 → 0 分（不倒扣）' };
        }
        const r = scoreMulti(sel, it.answer, it.options.length, points);
        return { ...r, line: explainMulti(r, it.options.length, points) };
      };
      view.mark = () => {
        const sel = new Set(view.read());
        const ans = new Set(it.type === 'single' ? [it.answer] : it.answer);
        labels.forEach((lab, j) => {
          lab.classList.toggle('is-answer', ans.has(j));
          lab.classList.toggle('is-wrong', sel.has(j) !== ans.has(j));
        });
      };
      view.answerText = () => (it.type === 'single' ? `(${LETTERS[it.answer]})` : it.answer.map((j) => `(${LETTERS[j]})`).join(''));
    } else if (it.type === 'number') {
      const input = el('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', 'aria-label': `第 ${it.no} 題的答案` });
      box.append(el('div', { class: 'num options' }, input, el('span', { html: it.unit || '' })));
      view.read = () => input.value;
      view.grade = () => {
        const v = parseNum(input.value);
        const r = scoreNumber(v, it.answer, { tol: it.tol ?? 0.02, points });
        return { ...r, line: r.blank ? '未作答 → 0 分' : r.correct ? '在容許誤差內' : `你的答案 ${input.value}` };
      };
      view.answerText = () => `${it.answerText ?? it.answer} ${it.unit ?? ''}`;
      view.lock = () => { input.disabled = true; };
    } else if (it.type === 'written') {
      const ta = el('textarea', { rows: '3', placeholder: '寫下你的答案和理由（只存在這次的畫面，不會上傳）', 'aria-label': `第 ${it.no} 題的作答` });
      box.append(el('div', { class: 'options' }, ta));
      view.read = () => ta.value;
      view.grade = () => ({ ...scoreRubric(0, it.rubric.length, points), line: '請對照參考答案勾選你有寫到的要點' });
      view.answerText = () => '';
      view.lock = () => { ta.readOnly = true; };
    }
    this.views.push(view);
    return box;
  }

  _submit() {
    if (this.submitted) return;
    const blanks = this.views.filter((v) => {
      const a = v.read();
      return Array.isArray(a) ? a.length === 0 : !String(a).trim();
    }).length;
    if (blanks && !this._confirmBlank) {
      this._confirmBlank = true;
      this.warn.textContent = `還有 ${blanks} 題沒作答（沒作答 0 分）。`;
      this.submitBtn.textContent = '確定交卷';
      return;
    }
    this.submitted = true;
    this.submitBtn.disabled = true;
    this.warn.textContent = '';
    for (const v of this.views) {
      const r = v.grade();
      v.result = r;
      v.score = r.score;
      v.box.querySelectorAll('input').forEach((x) => { x.disabled = true; });
      v.lock?.();
      v.mark?.();
      this._showExplain(v);
    }
    this._updateTotal(true);
  }

  _showExplain(v) {
    const { it, box, result: r } = v;
    box.classList.toggle('right', r.correct);
    box.classList.toggle('wrong', !r.correct && r.score === 0 && it.type !== 'written');
    box.classList.toggle('partial', !r.correct && (r.score > 0 || it.type === 'written'));
    v.scoreTag.textContent = `${pts(r.score)} / ${pts(v.points)} 分`;
    const ex = el('div', { class: 'explain' });
    if (it.type === 'written') {
      const checks = it.rubric.map((rb) => {
        const cb = el('input', { type: 'checkbox' });
        cb.addEventListener('change', () => {
          const n = checks.filter((c) => c.checked).length;
          const s = scoreRubric(n, it.rubric.length, v.points);
          v.score = s.score;
          v.result = { ...s, line: `自評：寫到 ${n} / ${it.rubric.length} 個要點` };
          v.scoreTag.textContent = `${pts(s.score)} / ${pts(v.points)} 分`;
          box.classList.toggle('right', s.correct);
          box.classList.toggle('partial', !s.correct);
          this._updateTotal(false);
        });
        return cb;
      });
      ex.append(
        el('div', { class: 'ref-answer' }, el('b', {}, '參考答案　'), el('span', { html: it.ref })),
        el('div', {}, el('b', {}, '評分要點（寫到的打勾，分數會更新）')),
        el('ul', { class: 'rubric' }, it.rubric.map((rb, k) => el('li', {}, el('label', {}, checks[k], el('span', { html: rb }))))));
    } else {
      ex.append(
        el('div', { class: 'calc-line' }, `${r.correct ? '✓' : '✗'} 正確答案 ${v.answerText()}　${r.line}`),
        el('div', { html: it.explain }));
    }
    box.append(ex);
  }

  _updateTotal(first) {
    const score = this.views.reduce((n, v) => n + v.score, 0);
    const max = this.max;
    const stars = starsFor(score, max);
    const ps = this.ps;
    if (first) ps.attempts++;
    ps.last = { score, max, at: new Date().toISOString() };
    if (!ps.best || score > ps.best.score + 1e-9 || ps.best.max !== max) ps.best = { score, max, stars, at: ps.last.at };
    ps.wrong = this.views.filter((v) => v.score < v.points - 1e-9).map((v) => v.it.key);
    this.save();
    this.onScore?.();
    const next = nextLesson(this.lesson.id);
    this.totalBox.replaceChildren(
      el('span', { class: 'score' }, `${pts(score)} / ${pts(max)} 分`),
      el('span', { class: 'stars', 'aria-label': `${stars} 顆星` }, starText(stars)),
      el('span', { class: 'small muted' }, `得分率 ${Math.round((score / max) * 100)}%（★ ≥ 50%、★★ ≥ 80%、★★★ 滿分）`),
      el('div', { class: 'spacer' }),
      el('button', { class: 'btn', onclick: () => this.show(this.lesson.id) }, '再做一次'),
      el('a', { class: 'btn', href: '#/review' }, '錯題本'),
      next ? el('a', { class: 'btn primary', href: `#/learn/${next.id}` }, `下一課 ${next.id} →`) : el('a', { class: 'btn primary', href: '#/map' }, '回地圖'));
    if (first) this.totalBox.scrollIntoView?.({ block: 'nearest' });
  }
}
