// Pure calculation + date helpers. No DOM, so it can be unit-tested with Node.

export const MEALS = ['breakfast', 'lunch', 'dinner', 'snack'];

/** Parse user input ("12,5", "12.5", "") -> number | null (empty) | NaN (invalid). */
export function num(v) {
  if (v === null || v === undefined) return null;
  const s = String(v).trim().replace(',', '.');
  if (s === '') return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : NaN;
}

const isMissing = v => v === null || v === undefined || Number.isNaN(v);

/** Multiplier: per-100 foods -> qty/100, per-unit foods -> qty. */
export function factor(basis, qty) {
  const q = Number(qty) || 0;
  return basis === 'unit' ? q : q / 100;
}

/** Nutritional value = (quantity / 100) x value per 100 g (or x per unit). */
export function nutrients(food, qty) {
  const k = factor(food.basis, qty);
  const part = v => (isMissing(v) ? 0 : v * k);
  return {
    kcal: part(food.kcal), p: part(food.p), c: part(food.c), f: part(food.f),
    incomplete: [food.kcal, food.p, food.c, food.f].some(isMissing),
    estimate: !!food.estimate,
  };
}

export const ZERO = Object.freeze({ kcal: 0, p: 0, c: 0, f: 0, incomplete: false, estimate: false });

export function sum(list) {
  return list.reduce((a, n) => ({
    kcal: a.kcal + n.kcal, p: a.p + n.p, c: a.c + n.c, f: a.f + n.f,
    incomplete: a.incomplete || n.incomplete, estimate: a.estimate || n.estimate,
  }), { ...ZERO });
}

export const entryNut = e => nutrients(e.snap, e.qty);
export const sumEntries = es => sum(es.map(entryNut));

/** Label gives values for one serving of `serving` g/ml -> convert to per 100. */
export function per100FromServing(v, serving) {
  if (isMissing(v)) return v === undefined ? null : v;
  return (v * 100) / serving;
}

export const macroKcal = (p, c, f) => 4 * p + 4 * c + 9 * f;

/** Returns the macro-computed kcal if it disagrees strongly with the label kcal, else null. */
export function labelMismatch({ kcal, p, c, f }) {
  if ([kcal, p, c, f].some(isMissing)) return null;
  const m = macroKcal(p, c, f);
  const d = Math.abs(m - kcal);
  return d > 15 && d / Math.max(kcal, 1) > 0.15 ? m : null;
}

export function round(n, d = 0) {
  const p = 10 ** d;
  return Math.round((n + Number.EPSILON) * p) / p;
}

// ---------- dates (local time, keys "YYYY-MM-DD") ----------
export function key(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
export function parse(k) {
  const [y, m, d] = k.split('-').map(Number);
  return new Date(y, m - 1, d, 12); // noon: safe from DST edges
}
export const todayKey = () => key(new Date());
export function addDays(k, n) {
  const d = parse(k);
  d.setDate(d.getDate() + n);
  return key(d);
}
/** Monday of the week containing k. */
export function weekStart(k) {
  const d = parse(k);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return key(d);
}
export function weekDays(k) {
  const s = weekStart(k);
  return Array.from({ length: 7 }, (_, i) => addDays(s, i));
}
export const daysBetween = (a, b) => Math.round((parse(b) - parse(a)) / 86400000);

export function mean(a) {
  return a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
}

/** Several weigh-ins on one day -> their mean. Sorted by date. */
export function dailyWeights(ws) {
  const m = {};
  for (const w of ws) (m[w.date] = m[w.date] || []).push(w.kg);
  return Object.keys(m).sort().map(d => ({ date: d, kg: mean(m[d]) }));
}

export function weekAvgWeight(daily, anyDayOfWeek) {
  const days = new Set(weekDays(anyDayOfWeek));
  return mean(daily.filter(x => days.has(x.date)).map(x => x.kg));
}

/** Rolling mean of the last `n` days (calendar days, not entries). */
export function rollingAvg(daily, n = 7) {
  return daily.map(p => {
    const from = addDays(p.date, -(n - 1));
    const win = daily.filter(x => x.date >= from && x.date <= p.date).map(x => x.kg);
    return { date: p.date, kg: mean(win) };
  });
}

/** Calorie goal counts as reached when a logged day is within -10 % / +5 % of target. */
export const KCAL_LOW = 0.9;
export const KCAL_HIGH = 1.05;

export function weeklyReport({ startKey, entries, water, weights, targets }) {
  const days = weekDays(startKey);
  const rows = days.map(d => {
    const es = entries.filter(e => e.date === d);
    const n = sumEntries(es);
    const wml = water.filter(w => w.date === d).reduce((a, w) => a + w.ml, 0);
    const logged = es.length > 0;
    return {
      date: d, logged, ...n, water: wml,
      kcalHit: logged && n.kcal >= targets.kcal * KCAL_LOW && n.kcal <= targets.kcal * KCAL_HIGH,
      proteinHit: logged && n.p >= targets.p,
      waterHit: wml >= targets.water,
    };
  });
  const L = rows.filter(r => r.logged);
  const W = rows.filter(r => r.water > 0);
  const daily = dailyWeights(weights);
  const thisAvg = weekAvgWeight(daily, startKey);
  const prevAvg = weekAvgWeight(daily, addDays(startKey, -7));
  const inWeek = daily.filter(x => x.date >= days[0] && x.date <= days[6]);
  return {
    days: rows,
    logged: L.length,
    avg: {
      kcal: mean(L.map(r => r.kcal)), p: mean(L.map(r => r.p)),
      c: mean(L.map(r => r.c)), f: mean(L.map(r => r.f)),
      water: mean(W.map(r => r.water)), waterDays: W.length,
    },
    kcalDays: rows.filter(r => r.kcalHit).length,
    proteinDays: rows.filter(r => r.proteinHit).length,
    incomplete: L.some(r => r.incomplete),
    weight: {
      thisAvg, prevAvg,
      change: thisAvg != null && prevAvg != null ? thisAvg - prevAvg : null,
      first: inWeek[0] || null, last: inWeek[inWeek.length - 1] || null,
    },
  };
}
