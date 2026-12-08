// Colour visualiser maths. Plain functions on { data, width, height } (same shape as canvas ImageData), so they can be tested without a browser.
// Nothing here sends or stores a picture: everything happens on the visitor's own device.

const srgb = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
const unsrgb = v => { v = v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055; return Math.max(0, Math.min(255, Math.round(v * 255))); };
const f = t => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
const finv = t => (t * t * t > 0.008856 ? t * t * t : (t - 16 / 116) / 7.787);

export function rgbToLab(r, g, b) {
  const R = srgb(r), G = srgb(g), B = srgb(b);
  const x = f((R * 0.4124564 + G * 0.3575761 + B * 0.1804375) / 0.95047);
  const y = f(R * 0.2126729 + G * 0.7151522 + B * 0.072175);
  const z = f((R * 0.0193339 + G * 0.119192 + B * 0.9503041) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}

export function labToRgb(L, a, b) {
  const y = (L + 16) / 116, x = y + a / 500, z = y - b / 200;
  const X = finv(x) * 0.95047, Y = finv(y), Z = finv(z) * 1.08883;
  return [
    unsrgb(X * 3.2404542 - Y * 1.5371385 - Z * 0.4985314),
    unsrgb(-X * 0.969266 + Y * 1.8760108 + Z * 0.041556),
    unsrgb(X * 0.0556434 - Y * 0.2040259 + Z * 1.0572252),
  ];
}

export function hexToRgb(hex) {
  let h = String(hex || "").replace("#", "").trim();
  if (h.length === 3) h = h.split("").map(c => c + c).join("");
  const n = parseInt(h, 16);
  if (!/^[0-9a-f]{6}$/i.test(h)) return [200, 200, 200];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

// Small box blur of one channel (radius r, edges clamped). Used to calm down paint texture and camera noise before judging colours.
function blurChannel(src, w, h, r) {
  const tmp = new Float32Array(w * h), out = new Float32Array(w * h), k = 2 * r + 1;
  for (let y = 0; y < h; y++) { let s = 0; for (let x = -r; x <= r; x++) s += src[y * w + Math.max(0, Math.min(w - 1, x))]; for (let x = 0; x < w; x++) { tmp[y * w + x] = s / k; s += src[y * w + Math.min(w - 1, x + r + 1)] - src[y * w + Math.max(0, x - r)]; } }
  for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y <= r; y++) s += tmp[Math.max(0, Math.min(h - 1, y)) * w + x]; for (let y = 0; y < h; y++) { out[y * w + x] = s / k; s += tmp[Math.min(h - 1, y + r + 1) * w + x] - tmp[Math.max(0, y - r) * w + x]; } }
  return out;
}

// Fills small holes (a switch, a nail, a speck of dust) and removes tiny stray islands, so the selection is one clean wall.
// Holes bigger than maxHole stay open: those are real things like windows, pictures and doors.
export function tidyMask(mask, w, h, maxHole) {
  const out = Uint8Array.from(mask);
  const seen = new Uint8Array(w * h), stack = new Int32Array(w * h);
  const region = (start, want) => {
    const cells = []; let sp = 0; stack[sp++] = start; seen[start] = 1;
    let touchesEdge = false;
    while (sp) {
      const i = stack[--sp]; cells.push(i);
      const x = i % w, y = (i - x) / w;
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1) touchesEdge = true;
      if (x > 0 && !seen[i - 1] && out[i - 1] === want) { seen[i - 1] = 1; stack[sp++] = i - 1; }
      if (x < w - 1 && !seen[i + 1] && out[i + 1] === want) { seen[i + 1] = 1; stack[sp++] = i + 1; }
      if (y > 0 && !seen[i - w] && out[i - w] === want) { seen[i - w] = 1; stack[sp++] = i - w; }
      if (y < h - 1 && !seen[i + w] && out[i + w] === want) { seen[i + w] = 1; stack[sp++] = i + w; }
    }
    return { cells, touchesEdge };
  };
  for (let i = 0; i < w * h; i++) {
    if (seen[i] || out[i]) continue;
    const { cells, touchesEdge } = region(i, 0);
    if (!touchesEdge && cells.length <= maxHole) for (const c of cells) out[c] = 1;
  }
  return out;
}

// Wall selection: grows from the clicked point over pixels that look like the wall.
// Three guards keep it on the wall: (1) the colour must stay close to the clicked colour (lightness counts for less than colour, so a wall that is
// brighter near the window is still one wall); (2) it stops at sharp edges, such as where the wall meets the ceiling, a door frame or a window;
// (3) the picture is lightly blurred first, so paint texture and camera noise do not leave holes.
export function floodMask(img, sx, sy, tolerance) {
  const { data, width: w, height: h } = img;
  sx = Math.max(0, Math.min(w - 1, Math.round(sx))); sy = Math.max(0, Math.min(h - 1, Math.round(sy)));
  const L0 = new Float32Array(w * h), A0 = new Float32Array(w * h), B0 = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) { const l = rgbToLab(data[i * 4], data[i * 4 + 1], data[i * 4 + 2]); L0[i] = l[0]; A0[i] = l[1]; B0[i] = l[2]; }
  const r = Math.max(1, Math.round(Math.max(w, h) / 450));
  const L = blurChannel(L0, w, h, r), A = blurChannel(A0, w, h, r), B = blurChannel(B0, w, h, r);
  // edge strength: how fast lightness and colour change over a few pixels
  const g = 2 * r + 1;
  const edge = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, xa = Math.max(0, x - g), xb = Math.min(w - 1, x + g), ya = Math.max(0, y - g), yb = Math.min(h - 1, y + g);
    const dxL = (L[y * w + xb] - L[y * w + xa]) / (xb - xa || 1), dyL = (L[yb * w + x] - L[ya * w + x]) / (yb - ya || 1);
    const dxA = (A[y * w + xb] - A[y * w + xa]) / (xb - xa || 1), dyA = (A[yb * w + x] - A[ya * w + x]) / (yb - ya || 1);
    const dxB = (B[y * w + xb] - B[y * w + xa]) / (xb - xa || 1), dyB = (B[yb * w + x] - B[ya * w + x]) / (yb - ya || 1);
    edge[i] = Math.sqrt(0.6 * (dxL * dxL + dyL * dyL) + dxA * dxA + dyA * dyA + dxB * dxB + dyB * dyB);
  }
  // seed colour = average of a small patch, so one noisy pixel does not decide
  let sL = 0, sa = 0, sb = 0, n = 0;
  for (let y = Math.max(0, sy - 2); y <= Math.min(h - 1, sy + 2); y++) for (let x = Math.max(0, sx - 2); x <= Math.min(w - 1, sx + 2); x++) { const i = y * w + x; sL += L[i]; sa += A[i]; sb += B[i]; n++; }
  sL /= n; sa /= n; sb /= n;
  // Walls are rarely one flat colour: they get lighter near a window and darker in a corner. So a pixel is judged two ways:
  // against its already-accepted neighbour (a gentle change is the same wall, a jump is an object or another surface), and against the clicked colour
  // with a loose limit (so the selection cannot slowly drift from a wall onto a sofa or a floor).
  const stepLimit = 0.6 + tolerance * 0.09;
  const edgeLimit = 0.5 + tolerance * 0.035;
  const t2 = tolerance * tolerance * 1.96;
  const far = i => { const dL = (L[i] - sL) * 0.4, da = A[i] - sa, db = B[i] - sb; return dL * dL + da * da + db * db <= t2; };
  const near = (i, j) => { const dL = (L[i] - L[j]) * 0.8, da = A[i] - A[j], db = B[i] - B[j]; return dL * dL + da * da + db * db <= stepLimit * stepLimit; };
  const ok = (i, j) => edge[i] <= edgeLimit && near(i, j) && far(i);
  const mask = new Uint8Array(w * h);
  const stack = new Int32Array(w * h);
  let sp = 0;
  const start = sy * w + sx;
  mask[start] = 1; stack[sp++] = start;
  while (sp) {
    const i = stack[--sp], x = i % w, y = (i - x) / w;
    if (x > 0 && !mask[i - 1] && ok(i - 1, i)) { mask[i - 1] = 1; stack[sp++] = i - 1; }
    if (x < w - 1 && !mask[i + 1] && ok(i + 1, i)) { mask[i + 1] = 1; stack[sp++] = i + 1; }
    if (y > 0 && !mask[i - w] && ok(i - w, i)) { mask[i - w] = 1; stack[sp++] = i - w; }
    if (y < h - 1 && !mask[i + w] && ok(i + w, i)) { mask[i + w] = 1; stack[sp++] = i + w; }
  }
  // the edge band itself belongs to the wall up to the edge, so grow one step into it, then tidy
  const grown = Uint8Array.from(mask);
  for (let i = 0; i < w * h; i++) if (!mask[i]) {
    const x = i % w, y = (i - x) / w;
    if ((x > 0 && mask[i - 1]) || (x < w - 1 && mask[i + 1]) || (y > 0 && mask[i - w]) || (y < h - 1 && mask[i + w])) {
      if (far(i) && edge[i] <= edgeLimit * 2) grown[i] = 1;
    }
  }
  return tidyMask(grown, w, h, Math.round(w * h * 0.0012));
}

export function mergeMask(a, b) { const out = new Uint8Array(a.length); for (let i = 0; i < a.length; i++) out[i] = a[i] | b[i]; return out; }

// Brush: add (value 1) or erase (value 0) a round patch.
export function paintMask(mask, w, h, cx, cy, radius, value) {
  const r2 = radius * radius;
  for (let y = Math.max(0, Math.floor(cy - radius)); y <= Math.min(h - 1, Math.ceil(cy + radius)); y++)
    for (let x = Math.max(0, Math.floor(cx - radius)); x <= Math.min(w - 1, Math.ceil(cx + radius)); x++)
      if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) mask[y * w + x] = value;
}

// Soft edge: a small box blur of the mask, so the new colour does not end in a hard jagged line.
function feather(mask, w, h, r) {
  if (r < 1) return Float32Array.from(mask);
  const tmp = new Float32Array(w * h), out = new Float32Array(w * h), k = 2 * r + 1;
  for (let y = 0; y < h; y++) { let s = 0; for (let x = -r; x <= r; x++) s += mask[y * w + Math.max(0, Math.min(w - 1, x))]; for (let x = 0; x < w; x++) { tmp[y * w + x] = s / k; s += mask[y * w + Math.min(w - 1, x + r + 1)] - mask[y * w + Math.max(0, x - r)]; } }
  for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y <= r; y++) s += tmp[Math.max(0, Math.min(h - 1, y)) * w + x]; for (let y = 0; y < h; y++) { out[y * w + x] = s / k; s += tmp[Math.min(h - 1, y + r + 1) * w + x] - tmp[Math.max(0, y - r) * w + x]; } }
  return out;
}

// Paints the chosen colour onto the masked area but keeps the light and shadow of the photo.
// Each pixel's brightness is compared with the wall's typical brightness (the median), and the same ratio is applied to the new colour in linear light,
// the way real light behaves: a shadow is the same fraction darker on any colour, and paint texture and roller marks stay visible.
// (Adding a lightness difference instead made dark colours look flat or crushed, and light colours look washed out.)
export function recolour(img, mask, rgb, opts = {}) {
  const { width: w, height: h, data } = img;
  const out = new Uint8ClampedArray(data);
  const lum = i => 0.2126729 * srgb(data[i * 4]) + 0.7151522 * srgb(data[i * 4 + 1]) + 0.072175 * srgb(data[i * 4 + 2]);
  const vals = [];
  for (let i = 0; i < w * h; i++) if (mask[i]) vals.push(lum(i));
  if (!vals.length) return out;
  vals.sort((a, b) => a - b);
  const median = Math.max(0.01, vals[Math.floor(vals.length / 2)]);
  const keep = opts.shading === undefined ? 1 : opts.shading;
  const alpha = feather(mask, w, h, opts.feather === undefined ? 2 : opts.feather);
  const T = [srgb(rgb[0]), srgb(rgb[1]), srgb(rgb[2])];
  for (let i = 0; i < w * h; i++) {
    const a = alpha[i];
    if (a <= 0.003) continue;
    // ratio of this pixel's light to the wall's typical light; softened a little so very bright glare or deep shadow does not blow out
    let ratio = lum(i) / median;
    ratio = Math.pow(Math.max(0.02, ratio), keep);
    ratio = ratio > 1 ? 1 + (ratio - 1) * 0.85 : ratio;
    for (let k = 0; k < 3; k++) {
      // light colours cannot get brighter than white, so let the highlight lift them a little less
      const v = Math.min(1, T[k] * ratio);
      out[i * 4 + k] = Math.round(unsrgb(v) * a + data[i * 4 + k] * (1 - a));
    }
  }
  return out;
}
