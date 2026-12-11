// Small dependency-free SVG charts.
const clamp01 = v => Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0));

let gid = 0;
export function ring({ pct, from = 0, size = 200, stroke = 16, color, grad }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r, h = size / 2;
  const p = clamp01(pct), f = clamp01(from), id = 'rg' + (++gid);
  const defs = grad ? `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${grad[0]}"/><stop offset="1" stop-color="${grad[1]}"/></linearGradient></defs>` : '';
  return `<svg class="ring" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" aria-hidden="true">${defs}
    <circle cx="${h}" cy="${h}" r="${r}" fill="none" stroke="var(--track)" stroke-width="${stroke}"/>
    <circle class="ring-val" cx="${h}" cy="${h}" r="${r}" fill="none" stroke="${grad ? `url(#${id})` : color}" stroke-width="${stroke}"
      stroke-linecap="round" stroke-dasharray="${c}" style="stroke-dashoffset:${c * (1 - f)}"
      data-to-off="${c * (1 - p)}" transform="rotate(-90 ${h} ${h})"/></svg>`;
}

/** items: [{label, v}] ; target: dashed goal line */
export function bars({ items, target, color, height = 150, fmt = v => Math.round(v), hit }) {
  const W = 340, H = height, top = 18, bottom = 22, left = 4, right = 4;
  const max = Math.max(target || 0, ...items.map(i => i.v || 0), 1) * 1.12;
  const slot = (W - left - right) / items.length, bw = Math.min(30, slot * 0.58);
  const y = v => top + (H - top - bottom) * (1 - v / max);
  let s = `<svg class="chart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" direction="ltr">`;
  items.forEach((it, i) => {
    const x = left + slot * i + (slot - bw) / 2, v = it.v || 0, yy = y(v), hh = H - bottom - yy;
    const col = hit && hit(it) ? color : `color-mix(in srgb, ${color} 45%, transparent)`;
    if (v > 0) s += `<rect x="${x}" y="${yy}" width="${bw}" height="${Math.max(hh, 2)}" rx="5" fill="${col}"/>`;
    else s += `<rect x="${x}" y="${H - bottom - 2}" width="${bw}" height="2" rx="1" fill="var(--track)"/>`;
    if (v > 0) s += `<text x="${x + bw / 2}" y="${yy - 4}" class="ct v">${fmt(v)}</text>`;
    s += `<text x="${x + bw / 2}" y="${H - 6}" class="ct">${it.label}</text>`;
  });
  if (target) s += `<line x1="0" x2="${W}" y1="${y(target)}" y2="${y(target)}" class="goal"/>`;
  return s + '</svg>';
}

/** points: [{date, kg}] daily; avg: [{date, kg}] rolling; target: kg */
export function line({ points, avg, target, height = 190, dayIndex, labels }) {
  if (!points.length) return '';
  const W = 340, H = height, top = 14, bottom = 22, left = 34, right = 10;
  const xs = points.map(p => dayIndex(p.date));
  const x0 = Math.min(...xs), x1 = Math.max(...xs, x0 + 1);
  let vals = points.map(p => p.kg);
  if (target && Math.abs(target - Math.min(...vals)) < 4) vals = vals.concat(target);
  let lo = Math.min(...vals), hi = Math.max(...vals);
  if (hi - lo < 2) { lo -= 1; hi += 1; }
  const pad = (hi - lo) * 0.12; lo -= pad; hi += pad;
  const X = d => left + (W - left - right) * ((dayIndex(d) - x0) / (x1 - x0));
  const Y = v => top + (H - top - bottom) * (1 - (v - lo) / (hi - lo));
  let s = `<svg class="chart" viewBox="0 0 ${W} ${H}" direction="ltr">`;
  for (let i = 0; i <= 3; i++) {
    const v = lo + ((hi - lo) * i) / 3;
    s += `<line x1="${left}" x2="${W - right}" y1="${Y(v)}" y2="${Y(v)}" class="grid"/><text x="${left - 5}" y="${Y(v) + 3}" class="ct end">${v.toFixed(1)}</text>`;
  }
  if (target && target >= lo && target <= hi) s += `<line x1="${left}" x2="${W - right}" y1="${Y(target)}" y2="${Y(target)}" class="goal"/>`;
  if (avg && avg.length > 1) s += `<polyline class="avgline" points="${avg.map(p => `${X(p.date)},${Y(p.kg)}`).join(' ')}"/>`;
  if (points.length > 1) s += `<polyline class="wline" points="${points.map(p => `${X(p.date)},${Y(p.kg)}`).join(' ')}"/>`;
  points.forEach(p => { s += `<circle cx="${X(p.date)}" cy="${Y(p.kg)}" r="3" class="wdot"/>`; });
  if (labels) {
    s += `<text x="${left}" y="${H - 5}" class="ct start">${labels[0]}</text><text x="${W - right}" y="${H - 5}" class="ct end">${labels[1]}</text>`;
  }
  return s + '</svg>';
}
