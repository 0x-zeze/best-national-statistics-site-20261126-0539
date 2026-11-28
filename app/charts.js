// Pure SVG chart builders (strings only, no DOM side effects).

const EMERALD = '#0b5c46';
const GOLD = '#c9a227';
const NEGATIVE = '#a63228';
const INK = '#1d2b26';
const MUTED = '#495e56';
const GRID = '#e6dfd1';
const ZERO_LINE = '#5c7068';
const FONT = "-apple-system, 'Segoe UI', Roboto, Arial, sans-serif";

function escapeXml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeColor(color) {
  if (typeof color === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(color.trim())) {
    return color.trim();
  }
  return EMERALD;
}

function formatNum(value, decimals) {
  if (!Number.isFinite(value)) return '0';
  const clean = Math.abs(value) < 1e-12 ? 0 : value;
  const fixed = decimals != null ? clean.toFixed(decimals) : String(clean);
  const [intPart, decPart] = fixed.split('.');
  const neg = intPart.startsWith('-');
  const digits = neg ? intPart.slice(1) : intPart;
  const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return decPart !== undefined ? `${neg ? '-' : ''}${grouped},${decPart}` : `${neg ? '-' : ''}${grouped}`;
}

function inferDecimals(values) {
  let maxDec = 0;
  for (const v of values) {
    if (!Number.isFinite(v)) continue;
    const parts = String(v).split('.');
    if (parts[1]) maxDec = Math.max(maxDec, Math.min(2, parts[1].length));
  }
  return maxDec;
}

function niceStep(span, targetTicks = 5) {
  const safeSpan = span > 0 ? span : 1;
  const rough = safeSpan / Math.max(1, targetTicks);
  const power = Math.pow(10, Math.floor(Math.log10(rough)));
  const norm = rough / power;
  const mult = norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 5 ? 5 : 10;
  return mult * power;
}

function buildScale(rawMin, rawMax, includeZero, targetTicks = 5) {
  let lo = includeZero ? Math.min(0, rawMin) : rawMin;
  let hi = includeZero ? Math.max(0, rawMax) : rawMax;
  if (lo === hi) {
    lo = includeZero ? Math.min(0, lo - 1) : lo - 1;
    hi = includeZero ? Math.max(0, hi + 1) : hi + 1;
  }
  const step = niceStep(hi - lo, targetTicks);
  let min = Math.floor(lo / step) * step;
  let max = Math.ceil(hi / step) * step;
  // Leave headroom for negative bar/dot labels below the lowest mark.
  if (rawMin < 0 && Math.abs(rawMin - min) < step * 0.35) min -= step;
  if (!includeZero && Math.abs(rawMax - max) < step * 0.2) max += step;
  const ticks = [];
  const count = Math.round((max - min) / step);
  for (let i = 0; i <= count; i++) {
    const t = Number((min + i * step).toFixed(6));
    ticks.push(Math.abs(t) < 1e-12 ? 0 : t);
  }
  const tickDec = step < 1 ? Math.min(2, String(step).split('.')[1]?.length || 1) : 0;
  return { min, max, step, ticks, tickDec };
}

function wrapLabel(text, maxChars = 13) {
  const s = String(text ?? '').trim();
  if (s.length <= maxChars || !s.includes(' ')) return [s];
  const words = s.split(/\s+/);
  let line1 = '';
  let idx = 0;
  while (idx < words.length) {
    const next = line1 ? `${line1} ${words[idx]}` : words[idx];
    if (next.length > maxChars && line1) break;
    line1 = next;
    idx++;
  }
  const line2 = words.slice(idx).join(' ');
  return line2 ? [line1, line2] : [line1];
}

function emptySvg(width, height, title) {
  const safeTitle = escapeXml(title || 'Grafik');
  return `<svg class="chart-svg" width="100%" viewBox="0 0 ${width} ${height}" role="img" aria-label="${safeTitle}"><title>${safeTitle}</title><text x="${width / 2}" y="${height / 2}" text-anchor="middle" fill="${MUTED}" font-family="${FONT}" font-size="13">Data tidak tersedia</text></svg>`;
}

export function barChart({ labels = [], values = [], title = '', unit = '', color = EMERALD } = {}) {
  const W = 640;
  const H = 300;
  const nums = values.map(Number);
  if (!nums.length || nums.some((n) => !Number.isFinite(n))) {
    return emptySvg(W, H, title);
  }

  const fill = safeColor(color);
  const safeTitle = escapeXml(title || 'Grafik batang');
  const safeUnit = escapeXml(unit);
  const valDec = inferDecimals(nums);

  const wrappedLabels = labels.map((l) => wrapLabel(l, 13));
  const maxLines = Math.max(1, ...wrappedLabels.map((lines) => lines.length));
  const padTop = 44;
  const padRight = 20;
  const padBottom = maxLines > 1 ? 54 : 38;
  const padLeft = 56;
  const plotW = W - padLeft - padRight;
  const plotH = H - padTop - padBottom;
  const plotBottom = padTop + plotH;

  const scale = buildScale(Math.min(...nums), Math.max(...nums), true, 5);
  const yOf = (v) => padTop + ((scale.max - v) / (scale.max - scale.min)) * plotH;
  const y0 = yOf(0);

  const parts = [
    `<svg class="chart-svg" width="100%" viewBox="0 0 ${W} ${H}" role="img" aria-label="${safeTitle}">`,
    `<title>${safeTitle}</title>`,
  ];

  if (safeUnit) {
    parts.push(
      `<rect x="${padLeft}" y="12" width="14" height="3" rx="1.5" fill="${GOLD}"/>`,
      `<text x="${padLeft + 20}" y="17" fill="${MUTED}" font-family="${FONT}" font-size="11" font-weight="600">${safeUnit}</text>`
    );
  }

  for (const tick of scale.ticks) {
    const y = yOf(tick);
    const isZero = tick === 0;
    parts.push(
      `<line x1="${padLeft}" y1="${y.toFixed(1)}" x2="${W - padRight}" y2="${y.toFixed(1)}" stroke="${isZero ? ZERO_LINE : GRID}" stroke-width="${isZero ? '1.5' : '1'}"${isZero ? '' : ' stroke-dasharray="3 3"'}/>`,
      `<text x="${padLeft - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="${MUTED}" font-family="${FONT}" font-size="11">${escapeXml(formatNum(tick, scale.tickDec))}</text>`
    );
  }

  const slotW = plotW / nums.length;
  const barW = Math.min(54, Math.max(16, slotW * 0.56));

  nums.forEach((v, i) => {
    const cx = padLeft + slotW * i + slotW / 2;
    const x = cx - barW / 2;
    const isNeg = v < 0;
    const yVal = yOf(v);
    const barY = isNeg ? y0 : yVal;
    const barH = Math.max(1.5, Math.abs(yVal - y0));
    const barFill = isNeg ? NEGATIVE : fill;

    parts.push(
      `<rect x="${x.toFixed(1)}" y="${barY.toFixed(1)}" width="${barW.toFixed(1)}" height="${barH.toFixed(1)}" rx="3" fill="${barFill}"/>`
    );

    if (!isNeg && i === nums.length - 1 && nums.length > 1 && barH >= 6) {
      parts.push(
        `<rect x="${x.toFixed(1)}" y="${barY.toFixed(1)}" width="${barW.toFixed(1)}" height="3.5" rx="1.5" fill="${GOLD}"/>`
      );
    }

    const labelY = isNeg ? Math.min(plotBottom - 3, yVal + 14) : Math.max(padTop - 8, yVal - 6);
    parts.push(
      `<text x="${cx.toFixed(1)}" y="${labelY.toFixed(1)}" text-anchor="middle" fill="${isNeg ? NEGATIVE : INK}" font-family="${FONT}" font-size="11" font-weight="700">${escapeXml(formatNum(v, valDec))}</text>`
    );

    const lines = wrappedLabels[i] || [''];
    const baseLabelY = plotBottom + 17;
    if (lines.length === 1) {
      parts.push(
        `<text x="${cx.toFixed(1)}" y="${baseLabelY}" text-anchor="middle" fill="${MUTED}" font-family="${FONT}" font-size="11">${escapeXml(lines[0])}</text>`
      );
    } else {
      parts.push(
        `<text x="${cx.toFixed(1)}" y="${baseLabelY}" text-anchor="middle" fill="${MUTED}" font-family="${FONT}" font-size="10.5"><tspan x="${cx.toFixed(1)}" dy="0">${escapeXml(lines[0])}</tspan><tspan x="${cx.toFixed(1)}" dy="13">${escapeXml(lines[1])}</tspan></text>`
      );
    }
  });

  parts.push('</svg>');
  return parts.join('');
}

export function lineChart({ labels = [], values = [], title = '', unit = '', color = EMERALD } = {}) {
  const W = 640;
  const H = 300;
  const nums = values.map(Number);
  if (!nums.length || nums.some((n) => !Number.isFinite(n))) {
    return emptySvg(W, H, title);
  }

  const stroke = safeColor(color);
  const safeTitle = escapeXml(title || 'Grafik garis');
  const safeUnit = escapeXml(unit);
  const valDec = inferDecimals(nums);

  const padTop = 44;
  const padRight = 24;
  const padBottom = 38;
  const padLeft = 58;
  const plotW = W - padLeft - padRight;
  const plotH = H - padTop - padBottom;
  const plotBottom = padTop + plotH;

  const rawMin = Math.min(...nums);
  const rawMax = Math.max(...nums);
  // Keep zero baseline when values cross zero or sit near zero; zoom tightly grouped positive trends (e.g., population, IPM).
  const includeZero = rawMin < 0 || (rawMax > 0 && rawMin / rawMax < 0.5);
  const scale = buildScale(rawMin, rawMax, includeZero, 5);
  const yOf = (v) => padTop + ((scale.max - v) / (scale.max - scale.min)) * plotH;

  const xInset = nums.length > 1 ? 26 : plotW / 2;
  const stepX = nums.length > 1 ? (plotW - xInset * 2) / (nums.length - 1) : 0;
  const points = nums.map((v, i) => ({
    x: padLeft + xInset + stepX * i,
    y: yOf(v),
    v,
    label: String(labels[i] ?? ''),
  }));

  const parts = [
    `<svg class="chart-svg" width="100%" viewBox="0 0 ${W} ${H}" role="img" aria-label="${safeTitle}">`,
    `<title>${safeTitle}</title>`,
  ];

  if (safeUnit) {
    parts.push(
      `<rect x="${padLeft}" y="12" width="14" height="3" rx="1.5" fill="${GOLD}"/>`,
      `<text x="${padLeft + 20}" y="17" fill="${MUTED}" font-family="${FONT}" font-size="11" font-weight="600">${safeUnit}</text>`
    );
  }

  for (const tick of scale.ticks) {
    const y = yOf(tick);
    const isZero = tick === 0;
    parts.push(
      `<line x1="${padLeft}" y1="${y.toFixed(1)}" x2="${W - padRight}" y2="${y.toFixed(1)}" stroke="${isZero ? ZERO_LINE : GRID}" stroke-width="${isZero ? '1.5' : '1'}"${isZero ? '' : ' stroke-dasharray="3 3"'}/>`,
      `<text x="${padLeft - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="${MUTED}" font-family="${FONT}" font-size="11">${escapeXml(formatNum(tick, scale.tickDec))}</text>`
    );
  }

  if (scale.min > 0) {
    parts.push(
      `<line x1="${padLeft}" y1="${plotBottom.toFixed(1)}" x2="${W - padRight}" y2="${plotBottom.toFixed(1)}" stroke="${ZERO_LINE}" stroke-width="1"/>`
    );
  }

  if (scale.min >= 0 && points.length > 1) {
    const areaPts = [
      `${points[0].x.toFixed(1)},${plotBottom.toFixed(1)}`,
      ...points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`),
      `${points[points.length - 1].x.toFixed(1)},${plotBottom.toFixed(1)}`,
    ].join(' ');
    parts.push(`<polygon points="${areaPts}" fill="${stroke}" fill-opacity="0.08"/>`);
  }

  const linePts = points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  parts.push(
    `<polyline points="${linePts}" fill="none" stroke="${stroke}" stroke-width="2.75" stroke-linejoin="round" stroke-linecap="round"/>`
  );

  points.forEach((p, i) => {
    const isNeg = p.v < 0;
    const isLast = i === points.length - 1;
    const dotFill = isNeg ? NEGATIVE : stroke;
    if (isLast) {
      parts.push(
        `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="7.5" fill="none" stroke="${GOLD}" stroke-width="2"/>`
      );
    }
    parts.push(
      `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4.5" fill="${dotFill}" stroke="#ffffff" stroke-width="2"/>`
    );

    const labelY = isNeg ? Math.min(plotBottom - 4, p.y + 18) : Math.max(28, p.y - 11);
    parts.push(
      `<text x="${p.x.toFixed(1)}" y="${labelY.toFixed(1)}" text-anchor="middle" fill="${isNeg ? NEGATIVE : INK}" font-family="${FONT}" font-size="11" font-weight="700">${escapeXml(formatNum(p.v, valDec))}</text>`,
      `<text x="${p.x.toFixed(1)}" y="${plotBottom + 19}" text-anchor="middle" fill="${MUTED}" font-family="${FONT}" font-size="11">${escapeXml(p.label)}</text>`
    );
  });

  parts.push('</svg>');
  return parts.join('');
}

export function horizontalBarChart({ labels = [], values = [], title = '', unit = '', color = EMERALD } = {}) {
  const W = 640;
  const H = 340;
  const nums = values.map(Number);
  if (!nums.length || nums.some((n) => !Number.isFinite(n))) {
    return emptySvg(W, H, title);
  }

  const fill = safeColor(color);
  const safeTitle = escapeXml(title || 'Grafik batang horizontal');
  const safeUnit = escapeXml(unit);
  const valDec = inferDecimals(nums);

  const strLabels = labels.map((l) => String(l ?? ''));
  const maxLabelLen = Math.max(4, ...strLabels.map((s) => s.length));
  const padLeft = Math.min(176, Math.max(88, Math.round(maxLabelLen * 6.8 + 18)));
  const padRight = 64;
  const padTop = 34;
  const padBottom = 38;
  const plotW = W - padLeft - padRight;
  const plotH = H - padTop - padBottom;
  const plotBottom = padTop + plotH;

  const scale = buildScale(Math.min(...nums), Math.max(...nums), true, 4);
  const xOf = (v) => padLeft + ((v - scale.min) / (scale.max - scale.min)) * plotW;
  const x0 = xOf(0);
  const maxPositive = Math.max(0, ...nums);

  const parts = [
    `<svg class="chart-svg" width="100%" viewBox="0 0 ${W} ${H}" role="img" aria-label="${safeTitle}">`,
    `<title>${safeTitle}</title>`,
  ];

  if (safeUnit) {
    parts.push(
      `<text x="${W - padRight}" y="19" text-anchor="end" fill="${MUTED}" font-family="${FONT}" font-size="11" font-weight="600">${safeUnit}</text>`
    );
  }

  for (const tick of scale.ticks) {
    const x = xOf(tick);
    const isZero = tick === 0;
    parts.push(
      `<line x1="${x.toFixed(1)}" y1="${padTop}" x2="${x.toFixed(1)}" y2="${plotBottom}" stroke="${isZero ? ZERO_LINE : GRID}" stroke-width="${isZero ? '1.5' : '1'}"${isZero ? '' : ' stroke-dasharray="3 3"'}/>`,
      `<text x="${x.toFixed(1)}" y="${plotBottom + 18}" text-anchor="middle" fill="${MUTED}" font-family="${FONT}" font-size="11">${escapeXml(formatNum(tick, scale.tickDec))}</text>`
    );
  }

  const rowH = plotH / nums.length;
  const barH = Math.min(28, Math.max(14, rowH * 0.58));

  nums.forEach((v, i) => {
    const cy = padTop + rowH * i + rowH / 2;
    const y = cy - barH / 2;
    const isNeg = v < 0;
    const xVal = xOf(v);
    const barX = isNeg ? xVal : x0;
    const barW = Math.max(2, Math.abs(xVal - x0));
    const barFill = isNeg ? NEGATIVE : fill;

    parts.push(
      `<text x="${padLeft - 10}" y="${(cy + 4).toFixed(1)}" text-anchor="end" fill="${INK}" font-family="${FONT}" font-size="12" font-weight="600">${escapeXml(strLabels[i])}</text>`,
      `<rect x="${barX.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${barH.toFixed(1)}" rx="3" fill="${barFill}"/>`
    );

    if (!isNeg && v === maxPositive && maxPositive > 0 && barW >= 8) {
      parts.push(
        `<rect x="${(barX + barW - 4).toFixed(1)}" y="${y.toFixed(1)}" width="4" height="${barH.toFixed(1)}" rx="1.5" fill="${GOLD}"/>`
      );
    }

    const labelX = isNeg ? xVal - 6 : xVal + 8;
    const anchor = isNeg ? 'end' : 'start';
    parts.push(
      `<text x="${labelX.toFixed(1)}" y="${(cy + 4).toFixed(1)}" text-anchor="${anchor}" fill="${isNeg ? NEGATIVE : INK}" font-family="${FONT}" font-size="11.5" font-weight="700">${escapeXml(formatNum(v, valDec))}</text>`
    );
  });

  parts.push('</svg>');
  return parts.join('');
}
