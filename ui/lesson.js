// ui/lesson.js：上一課——開頭（已經會了嗎？）、2–4 個步驟、3 題小測驗。改寫自 amp-quest 的 ui/learn.js。
//
// 每一課的狀態存在 state.lessons[id].status：
//   'learning' 學習中、'done' 學完（做過課後測驗）、'tested' 測驗通過跳過、'skipped' 直接跳過

import { LESSONS, nextLesson } from '../content/index.js';
import { lessonState } from './storage.js';
import { parseNum } from './format.js';
import { scoreNumber } from './scoring.js';
import { el } from './dom.js';

/** 洗牌（費雪–耶茲）：每一種排列出現的機會一樣。回傳新陣列。 */
function shuffled(a) {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
}

/** 「考點」小卡：學測考什麼、常見陷阱。地圖、課程、練習都會用到。 */
export function examBox(lesson, { open = true } = {}) {
  const ex = lesson.exam;
  if (!ex) return null;
  const body = [
    el('h3', {}, '學測會怎麼考'),
    el('ul', {}, ex.tests.map((t) => el('li', { html: t }))),
    el('h3', {}, '常見陷阱'),
    el('ul', {}, ex.traps.map((t) => el('li', { class: 'trap', html: t }))),
  ];
  // 歷屆試題：大考中心 111–115 學年度學測自然考科裡，考過這一課觀念的題目（題號、考了什麼）
  if (ex.past?.length) {
    body.push(el('h3', {}, `歷屆學測考過（111–115，共 ${ex.past.length} 題）`),
      el('ul', { class: 'past-list' }, ex.past.map(([code, what]) => el('li', {}, el('b', { class: 'past-code' }, `${code}　`), el('span', { html: what })))));
  }
  if (ex.scope) body.push(el('p', { class: 'note', html: ex.scope }));
  return el('details', { class: 'card exam-box', open: open ? true : null },
    el('summary', {}, el('b', {}, '★ 考點'), el('span', { class: 'codes' }, `　${lesson.codes.join('、')}`)),
    ...body);
}

export class LessonPlayer {
  constructor(root, { state, save, go }) {
    this.root = root;
    this.state = state;
    this.save = save;
    this.go = go;
    this.cleanup = null;
  }

  leave() {
    try { this.cleanup?.(); } catch (e) { console.error(e); }
    this.cleanup = null;
  }

  show(id) {
    this.leave();
    const lesson = LESSONS.get(id);
    if (!lesson) { this.go('#map'); return; }
    this.lesson = lesson;
    const s = lessonState(this.state, id);
    const fresh = s.status === 'new';
    if (fresh) { s.status = 'learning'; s.at = new Date().toISOString(); this.save(); }
    this.stepIdx = s.status === 'learning' ? s.step : 0;
    this._frame();
    if (fresh || s.status !== 'learning') this._intro();
    else this._renderStep();
  }

  _frame() {
    const l = this.lesson;
    this.body = el('div', { class: 'lesson-body' });
    this.dots = el('div', { class: 'step-dots', 'aria-hidden': 'true' });
    this.root.replaceChildren(
      el('div', { class: 'lesson' },
        el('div', { class: 'lesson-head' },
          el('a', { class: 'btn small ghost', href: '#map' }, '← 地圖'),
          el('h1', { class: 'lesson-title' }, el('span', { class: 'lid' }, l.id), l.title),
          el('a', { class: 'btn small', href: `#practice-${l.id}` }, '學測練習 →'),
          this.dots),
        this.body));
  }

  _dots(active) {
    const n = this.lesson.steps.length;
    this.dots.replaceChildren(
      ...this.lesson.steps.map((_, i) => el('span', { class: `dot ${i < active ? 'past' : i === active ? 'now' : ''}` })),
      el('span', { class: `dot quiz ${active === n ? 'now' : active > n ? 'past' : ''}` }));
  }

  /** 開頭：這課在講什麼、從哪裡銜接、考點，以及「已經會了嗎？」 */
  _intro() {
    const l = this.lesson;
    this.leave();
    this._dots(-1);
    const s = lessonState(this.state, l.id);
    this.body.replaceChildren(
      el('div', { class: 'intro' },
        el('div', { class: 'card' },
          el('p', { class: 'intro-sum' }, l.summary),
          el('p', { class: 'bridge' },
            el('b', {}, '你學過'), el('span', {}, l.bridge.known),
            el('b', {}, '這裡新增'), el('span', {}, l.bridge.added)),
          el('p', { class: 'small muted' }, `約 ${l.minutes} 分鐘：${l.steps.length} 個步驟＋3 題小測驗，之後是 ${countItems(l.practice)} 題學測格式練習。`),
          s.status !== 'learning' && s.status !== 'new' ? el('p', { class: 'small' }, `狀態：${statusName(s.status)}`) : null,
          el('div', { class: 'intro-actions' },
            el('button', { class: 'btn primary', onclick: () => { this.stepIdx = 0; this._renderStep(); } }, '開始學'),
            el('button', { class: 'btn', onclick: () => this._quiz('test') }, '已經會了？做 3 題測驗跳過'),
            el('a', { class: 'btn', href: `#practice-${l.id}` }, '直接做學測練習'),
            el('button', { class: 'btn ghost', onclick: () => this._skip() }, '直接跳過'))),
        examBox(l, { open: false })));
  }

  _skip() {
    const s = lessonState(this.state, this.lesson.id);
    s.status = 'skipped';
    s.at = new Date().toISOString();
    this.save();
    this.go('#map');
  }

  _renderStep() {
    const l = this.lesson;
    this.stepIdx = Math.max(0, Math.min(l.steps.length - 1, this.stepIdx | 0)); // 防呆：存檔裡的步驟數可能比現在多
    const i = this.stepIdx;
    const step = l.steps[i];
    this.leave();
    this._dots(i);
    const s = lessonState(this.state, l.id);
    if (s.status === 'learning') { s.step = i; this.save(); }
    else if (s.status === 'new') { s.status = 'learning'; this.save(); }

    const stage = el('div', { class: 'stage' });
    const last = i === l.steps.length - 1;
    this.body.replaceChildren(
      el('div', { class: 'step' },
        el('div', { class: 'step-text' },
          el('div', { class: 'step-count' }, `步驟 ${i + 1} / ${l.steps.length}`),
          el('h2', { tabindex: '-1' }, step.title),
          el('div', { class: 'prose', html: step.html })),
        step.try ? el('div', { class: 'try' }, el('b', {}, '試試看　'), el('span', { html: step.try })) : null,
        stage),
      el('div', { class: 'lesson-nav' },
        el('button', { class: 'btn', disabled: i === 0, onclick: () => { this.stepIdx--; this._renderStep(); } }, '← 上一步'),
        el('div', { class: 'spacer' }),
        last
          ? el('button', { class: 'btn primary', onclick: () => this._quiz('final') }, '做課後小測驗 →')
          : el('button', { class: 'btn primary', onclick: () => { this.stepIdx++; this._renderStep(); } }, '下一步 →')));
    try {
      this.cleanup = step.build(stage) || null;
    } catch (e) {
      console.error(e);
      stage.replaceChildren(el('p', { class: 'warn-line' }, `這一步的動畫出錯了（${e.message}）。這是程式的問題，請回報。`));
    }
    this.body.querySelector('h2')?.focus?.({ preventScroll: true });
    window.scrollTo?.({ top: 0 });
  }

  // ── 3 題小測驗 ───────────────────────────────────────────────
  /** mode = 'test'（開頭想跳過）或 'final'（課後）。 */
  _quiz(mode) {
    const l = this.lesson;
    this.leave();
    this._dots(l.steps.length);
    const inputs = l.quiz.map((q, k) => {
      const name = `q-${l.id}-${k}`;
      const legend = el('legend', { html: `${k + 1}. ${q.q}` });
      if (q.type === 'choice') {
        // 每次出題都把選項打亂（課程檔裡正確答案常寫在第一個，不打亂的話會變成「猜 A 就對」）。
        // radio 的 value 仍是原本的編號，所以批改不用改；「以上…」這類選項固定放最後。
        const order = shuffled(q.options.map((_, j) => j).filter((j) => !/^以上/.test(q.options[j])))
          .concat(q.options.map((_, j) => j).filter((j) => /^以上/.test(q.options[j])));
        const opts = order.map((j) => el('label', { class: 'opt' }, el('input', { type: 'radio', name, value: String(j) }), el('span', { html: q.options[j] })));
        return { q, box: el('fieldset', { class: 'q' }, legend, ...opts), read: () => { const c = this.body.querySelector(`input[name="${name}"]:checked`); return c ? Number(c.value) : null; } };
      }
      const input = el('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', 'aria-label': `第 ${k + 1} 題的答案` });
      return { q, box: el('fieldset', { class: 'q' }, legend, el('div', { class: 'num' }, input, el('span', { html: q.unit || '' }))), read: () => input.value };
    });
    const result = el('div', { class: 'quiz-result' });
    const submit = el('button', { class: 'btn primary' }, '交卷');
    submit.addEventListener('click', () => this._grade(mode, inputs, result, submit));
    this.body.replaceChildren(
      el('div', { class: 'quiz card' },
        el('h2', {}, mode === 'test' ? '快速測驗：3 題全對就跳過這一課' : '課後小測驗'),
        el('p', { class: 'small muted' }, '數字題可以寫 0.5、3×10^8、3e8 這種格式；單位不用寫。'),
        ...inputs.map((x) => x.box),
        el('div', { class: 'quiz-actions' }, submit, mode === 'test' ? el('button', { class: 'btn ghost', onclick: () => this._intro() }, '算了，回去') : null),
        result));
    window.scrollTo?.({ top: 0 });
  }

  _grade(mode, inputs, result, submit) {
    let correct = 0;
    inputs.forEach(({ q, box, read }) => {
      const a = read();
      const ok = q.type === 'choice' ? a === q.answer : scoreNumber(parseNum(a), q.answer, { tol: q.tol ?? 0.02 }).correct;
      if (ok) correct++;
      box.querySelector('.fb')?.remove();
      box.classList.toggle('right', ok);
      box.classList.toggle('wrong', !ok);
      const ans = q.type === 'choice' ? q.options[q.answer] : `${q.answerText ?? q.answer} ${q.unit || ''}`;
      box.append(el('p', { class: 'fb' }, el('b', { html: ok ? '✓ 對　' : `✗ 正確答案：${ans}　` }), el('span', { html: q.explain })));
    });
    const l = this.lesson;
    const s = lessonState(this.state, l.id);
    const all = correct === inputs.length;
    submit.disabled = true;
    const practiceBtn = el('a', { class: 'btn primary', href: `#practice-${l.id}` }, '做學測練習 →');
    if (mode === 'test') {
      if (all) {
        s.status = 'tested'; s.quizScore = correct; s.at = new Date().toISOString(); this.save();
        result.replaceChildren(
          el('p', { class: 'banner ok' }, '3 題全對！這一課可以跳過，直接用學測題確認看看。'),
          el('div', { class: 'quiz-actions' }, practiceBtn,
            el('a', { class: 'btn', href: this._nextHref() }, '下一課'),
            el('button', { class: 'btn ghost', onclick: () => { this.stepIdx = 0; this._renderStep(); } }, '還是想看一下動畫')));
      } else {
        result.replaceChildren(
          el('p', { class: 'banner bad' }, `答對 ${correct} / ${inputs.length} 題。建議從頭學（每步都有動畫，不會花太久）。`),
          el('div', { class: 'quiz-actions' },
            el('button', { class: 'btn primary', onclick: () => { this.stepIdx = 0; this._renderStep(); } }, '開始學'),
            el('button', { class: 'btn ghost', onclick: () => this._skip() }, '還是跳過')));
      }
      return;
    }
    s.status = 'done'; s.quizScore = correct; s.at = new Date().toISOString(); this.save();
    result.replaceChildren(
      el('p', { class: `banner ${all ? 'ok' : 'bad'}` }, all ? '全對！' : `答對 ${correct} / ${inputs.length} 題。看看上面的解釋，或回到前面的步驟再玩一下動畫。`),
      el('div', { class: 'keypoints card' }, el('h2', {}, '這一課的重點'), el('ul', {}, l.keyPoints.map((k) => el('li', { html: k })))),
      examBox(l),
      el('div', { class: 'quiz-actions' },
        practiceBtn,
        el('button', { class: 'btn', onclick: () => { this.stepIdx = 0; this._renderStep(); } }, '從頭再看一次'),
        el('a', { class: 'btn ghost', href: this._nextHref() }, '下一課')));
  }

  _nextHref() {
    const n = nextLesson(this.lesson.id);
    return n ? `#learn-${n.id}` : '#map';
  }
}

export function statusName(st) {
  return { done: '學完', tested: '測驗通過跳過', skipped: '直接跳過', learning: '學習中' }[st] ?? '';
}

/** 一份練習有幾題（題組裡的小題分開算）。 */
export function countItems(practice) {
  if (!practice) return 0;
  return practice.items.reduce((n, it) => n + (it.type === 'group' ? it.items.length : 1), 0);
}
