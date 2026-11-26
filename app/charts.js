// Canvas chart helpers — hand-rolled, no library. Every chart draws with the
// site's own palette, scales to its container, and renders crisply on hi-dpi
// screens by sizing the backing store to devicePixelRatio.

const INK = '#1c2420';
const MUTED = '#6b7268';
const GRID = '#e6e1d3';
const TEAL = '#0f4c4c';
const TEAL2 = '#2e7d6b';
const AMBER = '#d9930d';
const RED = '#b3402a';
const GREEN = '#2e7d32';

function setup(canvas, height) {
  const dpr = window.devicePixelRatio || 1;
  const width = canvas.clientWidth;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  canvas.style.height = height + 'px';
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.font = '12px system-ui, -apple-system, "Segoe UI", sans-serif';
  return { ctx, width, height };
}

function niceMax(v) {
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
}

function axes(ctx, x0, y0, x1, y1, ticks, formatTick) {
  ctx.strokeStyle = GRID;
  ctx.fillStyle = MUTED;
  ctx.lineWidth = 1;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (const t of ticks) {
    const y = y0 - (t / ticks[ticks.length - 1]) * (y0 - y1);
    ctx.beginPath();
    ctx.moveTo(x0, y);
    ctx.lineTo(x1, y);
    ctx.stroke();
    ctx.fillText(formatTick(t), x0 - 8, y);
  }
  ctx.strokeStyle = '#c9c3b2';
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y0);
  ctx.stroke();
}

// Line chart: values over years, with a soft fill under the line.
export function lineChart(canvas, years, values, opts) {
  const { ctx, width, height } = setup(canvas, opts.height || 260);
  const padL = 56, padR = 14, padT = 14, padB = 30;
  const x0 = padL, x1 = width - padR, y0 = height - padB, y1 = padT;
  const max = niceMax(Math.max(...values) * 1.08);
  const min = Math.min(0, Math.min(...values) * 0.92);
  const ticks = [0, max / 2, max];
  axes(ctx, x0, y0, x1, y1, ticks, (t) => opts.format(t));
  const px = (i) => x0 + (i / (values.length - 1)) * (x1 - x0);
  const py = (v) => y0 - ((v - min) / (max - min)) * (y0 - y1);
  ctx.fillStyle = MUTED;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  years.forEach((y, i) => {
    if (i % 2 === 0 || i === years.length - 1) ctx.fillText(String(y), px(i), y0 + 8);
  });
  // Area fill.
  ctx.beginPath();
  ctx.moveTo(px(0), py(values[0]));
  values.forEach((v, i) => ctx.lineTo(px(i), py(v)));
  ctx.lineTo(px(values.length - 1), y0);
  ctx.lineTo(px(0), y0);
  ctx.closePath();
  ctx.fillStyle = 'rgba(15, 76, 76, 0.08)';
  ctx.fill();
  // Line + end dot.
  ctx.beginPath();
  values.forEach((v, i) => (i === 0 ? ctx.moveTo(px(i), py(v)) : ctx.lineTo(px(i), py(v))));
  ctx.strokeStyle = opts.color || TEAL;
  ctx.lineWidth = 2.5;
  ctx.lineJoin = 'round';
  ctx.stroke();
  const last = values.length - 1;
  ctx.beginPath();
  ctx.arc(px(last), py(values[last]), 4.5, 0, Math.PI * 2);
  ctx.fillStyle = opts.color || TEAL;
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'bottom';
  ctx.fillText(opts.format(values[last]), px(last) - 8, py(values[last]) - 6);
}

// Vertical bar chart with value labels on top of each bar.
export function barChart(canvas, items, opts) {
  const { ctx, width, height } = setup(canvas, opts.height || 240);
  const padL = 44, padR = 10, padT = 22, padB = 28;
  const x0 = padL, x1 = width - padR, y0 = height - padB, y1 = padT;
  const max = niceMax(Math.max(...items.map((d) => d.value)) * 1.1);
  axes(ctx, x0, y0, x1, y1, [0, max / 2, max], (t) => opts.format(t));
  const slot = (x1 - x0) / items.length;
  const bw = Math.min(64, slot * 0.58);
  ctx.textAlign = 'center';
  items.forEach((d, i) => {
    const cx = x0 + slot * (i + 0.5);
    const bh = (d.value / max) * (y0 - y1);
    ctx.fillStyle = d.color || TEAL;
    ctx.fillRect(cx - bw / 2, y0 - bh, bw, bh);
    ctx.fillStyle = INK;
    ctx.textBaseline = 'bottom';
    ctx.fillText(opts.format(d.value), cx, y0 - bh - 4);
    ctx.fillStyle = MUTED;
    ctx.textBaseline = 'top';
    ctx.fillText(d.label, cx, y0 + 8);
  });
}

// Donut chart with a centre total and a legend drawn by the caller.
export function donutChart(canvas, items, opts) {
  const { ctx, width, height } = setup(canvas, opts.height || 220);
  const cx = width / 2;
  const cy = height / 2 + 4;
  const r = Math.min(width, height) / 2 - 26;
  const total = items.reduce((s, d) => s + d.value, 0);
  let a = -Math.PI / 2;
  for (const d of items) {
    const span = (d.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, a, a + span);
    ctx.closePath();
    ctx.fillStyle = d.color;
    ctx.fill();
    a += span;
  }
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.58, 0, Math.PI * 2);
  ctx.fillStyle = '#fffdf6';
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 20px system-ui, -apple-system, "Segoe UI", sans-serif';
  ctx.fillText(opts.centre, cx, cy - 8);
  ctx.font = '12px system-ui, -apple-system, "Segoe UI", sans-serif';
  ctx.fillStyle = MUTED;
  ctx.fillText(opts.centreLabel, cx, cy + 12);
}

// Horizontal comparison bars: one row per entry, longest bar = full width.
export function hbarChart(canvas, rows, opts) {
  const { ctx, width, height } = setup(canvas, opts.height || 300);
  const rowH = (height - 20) / rows.length;
  const labelW = 86;
  const valueW = 92;
  const max = Math.max(...rows.map((r) => r.value));
  ctx.textBaseline = 'middle';
  rows.forEach((r, i) => {
    const y = 10 + rowH * i + rowH / 2;
    ctx.fillStyle = r.highlight ? INK : MUTED;
    ctx.font = (r.highlight ? 'bold 13px' : '13px') + ' system-ui, -apple-system, "Segoe UI", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(r.label, 0, y);
    const bx = labelW;
    const bw = width - labelW - valueW;
    const w = Math.max(3, (r.value / max) * bw);
    ctx.fillStyle = r.highlight ? AMBER : TEAL2;
    ctx.fillRect(bx, y - 9, w, 18);
    ctx.fillStyle = INK;
    ctx.font = '13px system-ui, -apple-system, "Segoe UI", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(opts.format(r.value), bx + w + 8, y);
  });
}

export const COLORS = { TEAL, TEAL2, AMBER, RED, GREEN, INK, MUTED };
