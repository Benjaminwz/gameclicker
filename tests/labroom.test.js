// tests/labroom.test.js：實驗室的化學事實要對。
// 為什麼要測：實驗室是「自由玩」的地方，方程式寫錯、任務對不到反應，玩的人很難發現。

import { test, assert, near } from './harness.js';
import { parseFormula } from '../sim/chem.js';
import { REAGENTS, RULES, TESTS, MISSIONS, ALL_CARDS, FLAMES, MYSTERY, missionDone, beakerPH, fireRules, observe, dexOf } from '../content/labroom/data.js';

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
  assert(new Set(ALL_CARDS).size === ALL_CARDS.length, '圖鑑 id 重複');
  assert(new Set(RULES.map((r) => r.id)).size === RULES.length, '規則 id 重複');
  for (const r of RULES) assert(r.dex ? RULES.some((x) => x.id === r.dex || dexOf(x) === r.dex && x.card) : r.card, `${r.id} 沒有圖鑑卡`);
  const ids = new Set([...ALL_CARDS, ...MYSTERY.map((m) => m.id)]);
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

test('實驗室｜自動產生的沉澱：硝酸銀＋碳酸鈉、氯化鋇＋硫酸銅都會沉澱；硫酸銅的藍色在 BaSO₄ 沉澱後還在', () => {
  for (const [a, b, want] of [['AgNO3', 'Na2CO3', 'ppt-Ag2CO3'], ['CuSO4', 'BaCl2', 'baso4'], ['ZnSO4', 'NaOH', 'ppt-Zn(OH)2'], ['AgNO3', 'NaOH', 'ppt-Ag2O']]) {
    const fired = fireRules({ [a]: 1, [b]: 1 }, new Set());
    assert(fired.some((r) => dexOf(r) === want), `${a}＋${b} 應該出現 ${want}，實際：${fired.map((r) => r.id)}`);
  }
  const fired = fireRules({ CuSO4: 1, BaCl2: 1 }, new Set());
  assert(!fired.some((r) => r.fx.consume === 'CuSO4'), 'Cu²⁺ 不參與 BaSO₄ 沉澱，藍色不該消失');
  assert(fireRules({ NaCl: 1, KI: 1 }, new Set()).length === 0, '食鹽水＋碘化鉀不該有反應');
});

test('實驗室｜pH：硫酸銅被鋅置換後不再酸；氫氧化鈉被沉澱用掉後 pH 下降', () => {
  const r = new Set(); const c = { Zn: 1, CuSO4: 1 }; fireRules(c, r);
  near(beakerPH(c, r), 7);
  const r2 = new Set(); const c2 = { NaOH: 1, FeCl3: 1 }; fireRules(c2, r2);
  assert(beakerPH(c2, r2) < 13, 'Fe(OH)₃ 用掉了 OH⁻');
});

/** 指示劑大概的顏色區間（溴瑞香草酚藍 6.0–7.6、酚酞 8.2–10）。 */
const band = (ind, pH) => (ind === 'btb' ? (pH < 6 ? 'Y' : pH <= 7.6 ? 'G' : 'B') : pH < 8.2 ? '0' : 'P');
/** 未知溶液 x 遇到探針 probe（藥品、加熱、焰色）時「看得到的」結果。 */
function seen(x, probe) {
  if (probe === 'flame') return REAGENTS[x].ion ?? '-';
  if (probe === 'look') return JSON.stringify([REAGENTS[x].color ?? null, !!REAGENTS[x].solid]);
  const out = [];
  for (const heat of [false, true]) {
    const counts = { [x]: 1 }; counts[probe] = (counts[probe] ?? 0) + 1;
    const reacted = new Set(), fired = fireRules(counts, reacted, heat);
    out.push(fired.map((r) => observe(r) + (r.fx.gas ?? '')).sort().join('|'));
    if (REAGENTS[probe].indicator) out.push(band(probe, beakerPH(counts, reacted)));
  }
  return out.join('/');
}

test('實驗室｜神秘溶液：每一組裡任兩瓶，都至少有一種藥品或工具可以分辨', () => {
  const probes = ['look', 'flame', ...Object.keys(REAGENTS)];
  for (const set of MYSTERY) {
    assert(set.choices.length === 4 && set.choices.every((id) => REAGENTS[id]), `${set.id} 的選項不對`);
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) {
      const [a, b] = [set.choices[i], set.choices[j]];
      assert(probes.some((p) => seen(a, p) !== seen(b, p)), `${set.id}：${a} 和 ${b} 分不出來`);
    }
  }
});

test('實驗室｜挑戰模式的描述不會說出物質名稱', () => {
  const names = Object.values(REAGENTS).map((r) => r.name).filter((n) => n.length >= 2);
  for (const r of RULES) { const t = observe(r); for (const n of names) assert(!t.includes(n), `${r.id} 的描述洩漏了「${n}」：${t}`); }
});
