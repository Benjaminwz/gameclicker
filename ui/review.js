// ui/review.js：錯題本——每一課最近一次練習沒拿滿分的題目。
// 為什麼只記「最近一次」：重做一次全對，那題就從錯題本消失，錯題本永遠是「現在還不會的」。

import { LESSONS } from '../content/index.js';
import { practiceState } from './storage.js';
import { el } from './dom.js';
import { flatten } from './practice.js';

/** 把題目的 HTML 變成純文字（只用在作者寫的固定內容）。 */
function plain(html) {
  const d = document.createElement('div');
  d.innerHTML = html;
  return d.textContent.replace(/\s+/g, ' ').trim();
}

export class ReviewView {
  constructor(root, { state }) {
    this.root = root;
    this.state = state;
  }

  leave() {}

  show() {
    const blocks = [];
    let total = 0;
    for (const l of LESSONS.values()) {
      if (!l.practice) continue;
      const ps = practiceState(this.state, l.id);
      if (!ps.wrong?.length) continue;
      const byKey = new Map();
      for (const e of flatten(l.practice)) for (const it of e.group ? e.items.map((x) => ({ ...x, stem: e.group.title })) : [e]) byKey.set(it.key, it);
      const items = ps.wrong.map((k) => byKey.get(k)).filter(Boolean);
      if (!items.length) continue;
      total += items.length;
      blocks.push(el('section', { class: 'card' },
        el('div', { class: 'unit-head' },
          el('h2', {}, `${l.id} ${l.title}`),
          el('a', { class: 'btn small primary', href: `#/practice/${l.id}` }, '重做這份練習'),
          el('a', { class: 'btn small', href: `#/learn/${l.id}` }, '回去看動畫')),
        el('ul', {}, items.map((it) => el('li', { class: 'review-item' },
          el('b', {}, `第 ${it.no} 題${it.stem ? `（題組：${it.stem}）` : ''}　`),
          el('span', { class: 'q-text' }, plain(it.q).slice(0, 90) + (plain(it.q).length > 90 ? '…' : '')))))));
    }
    this.root.replaceChildren(
      el('div', { class: 'review' },
        el('div', { class: 'map-head' },
          el('h1', {}, '錯題本'),
          el('p', {}, total ? `目前有 ${total} 題還沒拿滿分。重做那份練習、拿到滿分，它就會從這裡消失。` : '目前沒有錯題。做完任何一份學測練習，沒拿滿分的題目會列在這裡。')),
        ...blocks,
        el('a', { class: 'btn', href: '#/map' }, '回地圖')));
  }
}
