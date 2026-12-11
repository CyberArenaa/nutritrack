// Run: node tests/calc.test.mjs
import assert from 'node:assert/strict';
import * as C from '../js/calc.js';
import { SEED_FOODS } from '../js/seed.js';

let n = 0;
const ok = (name, fn) => { fn(); n++; console.log('  ✓', name); };
const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`);
const food = id => SEED_FOODS.find(f => f.id === 'seed-' + id);

ok('formula (qty/100) x per100', () => {
  const n1 = C.nutrients({ basis: 'g', kcal: 130, p: 2.7, c: 28.2, f: 0.3 }, 250);
  near(n1.kcal, 325); near(n1.p, 6.75); near(n1.c, 70.5); near(n1.f, 0.75);
});
ok('per-unit food multiplies by count', () => {
  const r = C.nutrients(food('bar'), 2);
  assert.deepEqual([r.kcal, r.p, r.c, r.f], [520, 40, 46, 22]);
});
ok('whey label: 30 g = 106 kcal, 25 g protein exactly', () => {
  const r = C.nutrients(food('whey'), 30);
  near(r.kcal, 106, 1e-9); near(r.p, 25, 1e-9); assert.equal(r.incomplete, true);
});
ok('Perly (copag.ma) 100 g = 97 kcal, 8 P, 9.4 C, 3 F', () => {
  const r = C.nutrients(food('perly'), 100);
  assert.deepEqual([r.kcal, r.p, r.c, r.f], [97, 8, 9.4, 3]);
});
ok('Zott 250 ml = 190 kcal / 27 P / 15.75 C / 0.25 F', () => {
  const r = C.nutrients(food('zott'), 250);
  near(r.kcal, 190, 1e-9); near(r.p, 27, 1e-9); near(r.c, 15.75, 1e-9); near(r.f, 0.25, 1e-9);
});
ok('skim milk 200 ml = 64 kcal, 6.2 P', () => {
  const r = C.nutrients(food('milk'), 200);
  near(r.kcal, 64); near(r.p, 6.2);
});
ok('usual breakfast total (known parts exact)', () => {
  const t = C.sum([C.nutrients(food('banana'), 100), C.nutrients(food('oats'), 40), C.nutrients(food('milk'), 200), C.nutrients(food('whey'), 30)]);
  near(t.kcal, 89 + 151.6 + 64 + 106, 1e-9);
  near(t.p, 1.1 + 5.28 + 6.2 + 25, 1e-9);
  assert.equal(t.incomplete, true); assert.equal(t.estimate, true);
});
ok('raw and cooked are separate entries', () => {
  const raw = food('rice_raw'), ck = food('rice_ck');
  assert.notEqual(raw.id, ck.id); assert.equal(raw.state, 'raw'); assert.equal(ck.state, 'cooked');
  assert.notEqual(C.nutrients(raw, 100).kcal, C.nutrients(ck, 100).kcal);
});
ok('label per serving -> per 100', () => {
  near(C.per100FromServing(106, 30), 353.3333333333333);
  assert.equal(C.per100FromServing(null, 30), null);
});
ok('num parses comma decimals, empty and junk', () => {
  assert.equal(C.num('12,5'), 12.5); assert.equal(C.num(''), null); assert.ok(Number.isNaN(C.num('abc')));
});
ok('label mismatch check', () => {
  assert.equal(C.labelMismatch({ kcal: 260, p: 20, c: 23, f: 11 }), null);
  assert.equal(C.labelMismatch({ kcal: 100, p: 20, c: 23, f: 11 }), 271);
  assert.equal(C.labelMismatch({ kcal: 32, p: 3.1, c: null, f: null }), null);
});
ok('no floating drift on sums', () => {
  const t = C.sum(Array.from({ length: 10 }, () => C.nutrients({ basis: 'g', kcal: 0.1, p: 0, c: 0, f: 0 }, 100)));
  assert.equal(C.round(t.kcal, 1), 1);
});
ok('dates: addDays, weekStart (Monday), month/year boundaries', () => {
  assert.equal(C.addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(C.addDays('2026-03-01', -1), '2026-02-28');
  assert.equal(C.weekStart('2026-12-10'), '2026-12-07'); // Thu -> Mon
  assert.equal(C.weekStart('2026-12-13'), '2026-12-07'); // Sun -> Mon
  assert.equal(C.weekStart('2026-12-07'), '2026-12-07');
  assert.equal(C.addDays('2026-03-29', 1), '2026-03-30'); // DST in EU
});
ok('weights: same-day mean, weekly avg, change', () => {
  const ws = [{ date: '2026-11-30', kg: 101 }, { date: '2026-12-02', kg: 100.6 }, { date: '2026-12-07', kg: 100.2 }, { date: '2026-12-07', kg: 100.4 }, { date: '2026-12-09', kg: 99.9 }];
  const d = C.dailyWeights(ws);
  assert.equal(d.length, 4); near(d[2].kg, 100.3);
  near(C.weekAvgWeight(d, '2026-12-07'), (100.3 + 99.9) / 2);
  near(C.weekAvgWeight(d, '2026-11-30'), 100.8);
});
ok('weekly report', () => {
  const sn = { basis: 'g', kcal: 100, p: 10, c: 10, f: 2 };
  const entries = [
    { date: '2026-12-07', qty: 1900, snap: sn }, // 1900 kcal, 190 P -> both hit
    { date: '2026-12-08', qty: 2100, snap: sn }, // 2100 kcal > 1995 -> miss
    { date: '2026-12-09', qty: 1000, snap: sn }, // 1000 kcal -> miss (too low), 100 P miss
  ];
  const water = [{ date: '2026-12-07', ml: 2000 }, { date: '2026-12-07', ml: 1000 }, { date: '2026-12-08', ml: 1000 }];
  const weights = [{ date: '2026-12-01', kg: 101 }, { date: '2026-12-08', kg: 100 }];
  const R = C.weeklyReport({ startKey: '2026-12-07', entries, water, weights, targets: { kcal: 1900, p: 170, water: 3000 } });
  assert.equal(R.logged, 3); near(R.avg.kcal, 5000 / 3); near(R.avg.p, 500 / 3);
  assert.equal(R.kcalDays, 1); assert.equal(R.proteinDays, 2);
  near(R.avg.water, 2000); assert.equal(R.days[0].waterHit, true);
  near(R.weight.change, -1);
});

console.log(`\n${n} tests passed`);
