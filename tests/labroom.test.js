// tests/labroom.test.js：實驗室的化學事實要對。
// 為什麼要測：實驗室是「自由玩」的地方，方程式寫錯、任務對不到反應，玩的人很難發現。

import { test, assert, near } from './harness.js';
import { parseFormula } from '../sim/chem.js';
import { REAGENTS, RULES, TESTS, MISSIONS, ALL_CARDS, FLAMES, missionDone, beakerPH } from '../content/labroom/data.js';

const atoms = (side) => side.reduce((acc, [n, f]) => { for (const [k, v] of Object.entries(parseFormula(f))) acc[k] = (acc[k] ?? 0) + n * v; return acc; }, {});
const same = (a, b) => JSON.stringify(Object.entries(a).sort()) === JSON.stringify(Object.entries(b).sort());

test('實驗室｜每一條方程式原子守恆', () => {
  for (const r of [...RULES, ...TESTS]) {
    if (!Array.isArray(r.eq)) continue;
    assert(same(atoms(r.eq[0]), atoms(r.eq[1])), `${r.id} 不平衡：${JSON.stringify(atoms(r.eq[0]))} → ${JSON.stringify(atoms(r.eq[1]))}`);
  }
});

test('實驗室｜規則用到的藥品都存在；任務都對得到圖鑑卡、而且做得完', () => {
  for (const r of RULES) for (const id of [...r.needs, ...(r.unless ?? [])]) assert(REAGENTS[id], `${r.id} 用到不存在的藥品 ${id}`);
  const ids = new Set(ALL_CARDS);
  assert(ids.size === ALL_CARDS.length, '圖鑑 id 重複');
  for (const m of MISSIONS) for (const id of [...(m.need ?? []), ...(m.anyOf ?? [])]) assert(ids.has(id), `任務 ${m.id} 對不到 ${id}`);
  assert(MISSIONS.every((m) => missionDone(m, ids)), '收集全部圖鑑時，每個任務都應完成');
  for (const k of Object.keys(FLAMES)) assert(Object.values(REAGENTS).some((r) => r.ion === k), `沒有藥品含 ${k}，焰色收集不到`);
});

test('實驗室｜燒杯 pH：等量強酸強鹼 = 7；一份鹽酸 pH 1；一份氫氧化鈉 pH 13', () => {
  near(beakerPH({ HCl: 1 }), 1);
  near(beakerPH({ NaOH: 1 }), 13);
  near(beakerPH({ HCl: 2, NaOH: 2, pp: 1 }), 7);
  near(beakerPH({ HCl: 2, NaOH: 1 }), -Math.log10(1e-3 / 0.03));
  assert(beakerPH({ NaHCO3: 1 }) > 7 && beakerPH({ vinegar: 1 }) < 7, '小蘇打弱鹼、醋酸性');
});
