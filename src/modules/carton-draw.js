/**
 * Moving-box label: one thresholded `draw` block, 384 px wide. A black « CARTON » band, the box number in
 * giant Departure Mono (2 digits max, zero padded), the room as a black band with its pictogram, the
 * contents as square bullets, an optional hazard-striped FRAGILE frame and the date.
 *
 * Fonts are the house ones (src/fonts.js): Archivo Black for bands, Atkinson Hyperlegible for text and
 * Departure Mono for the number. Icons are drawn with Path2D, 48 x 48 grid, 5 px strokes.
 */
import { draw } from '../engine/blocks.js';
import { PRINT_WIDTH } from '../engine/constants.js';

export const TITLE = 'Archivo Black';
export const BODY = 'Atkinson Hyperlegible';
const MONO = 'Departure Mono';

const NUMBER_SIZE = 240; // 22 x 11: Departure Mono is a pixel font, keep multiples of its 11 px grid
const NUMBER_STROKE = 4; // thickens the pixels: « very bold »

export const FONTS = [`400 ${NUMBER_SIZE}px "${MONO}"`, `400 56px "${TITLE}"`, `400 22px "${TITLE}"`, `700 28px "${BODY}"`, `400 20px "${BODY}"`];

/** Room pictograms: Path2D strings on a 48 x 48 grid, stroked (round caps and joins). */
export const ROOMS = [
  { id: 'cuisine', label: 'Cuisine', path: 'M8 20h32v14a6 6 0 0 1-6 6H14a6 6 0 0 1-6-6zM4 24h4M40 24h4M18 12h12' },
  {
    id: 'salon',
    label: 'Salon',
    path: 'M10 22v-6a4 4 0 0 1 4-4h20a4 4 0 0 1 4 4v6M4 24a4 4 0 0 1 8 0v6h24v-6a4 4 0 0 1 8 0v12H4zM10 40v4M38 40v4',
  },
  { id: 'chambre', label: 'Chambre', path: 'M4 10v30M4 30h40v10M44 30v-6a6 6 0 0 0-6-6H20v12M10 24a4 4 0 1 0 0 .1' },
  { id: 'bain', label: 'Salle de bain', path: 'M4 24h40v6a10 10 0 0 1-10 10H14A10 10 0 0 1 4 30zM10 24V12a5 5 0 0 1 10 0M12 44v-4M36 44v-4' },
  { id: 'bureau', label: 'Bureau', path: 'M6 8h36v22H6zM24 30v8M14 40h20' },
  { id: 'cave', label: 'Cave', path: 'M4 22L24 6l20 16M10 18v24h28V18M20 42V30h8v12' },
  { id: 'entree', label: 'Entrée', path: 'M12 4h24v40H12zM30 24v.1M12 44h24' },
  { id: 'enfant', label: 'Chambre enfant', path: 'M24 6l5 11 12 1-9 8 3 12-11-7-11 7 3-12-9-8 12-1z' },
];

export const roomIcon = (id) => ROOMS.find((r) => r.id === id) ?? null;

export const PAD_X = 14;
export const GAP = 14;

/** « 07 » from whatever was typed or counted: 1 to 99, zero padded. */
export const pad = (n) => String(Math.min(99, Math.max(0, Math.round(Number(n)) || 0))).padStart(2, '0');

export function setFont(ctx, weight, size, family, spacing = 0) {
  ctx.font = `${weight} ${size}px "${family}"`;
  ctx.textBaseline = 'alphabetic';
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${spacing}px`;
}

/** Greedy word wrap on the current font; words wider than a line are broken. */
export function wrap(ctx, s, max) {
  const lines = [];
  let line = '';
  for (const word of s.split(/\s+/).filter(Boolean)) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width <= max) {
      line = next;
      continue;
    }
    if (line) lines.push(line);
    let rest = word;
    while (ctx.measureText(rest).width > max) {
      let n = rest.length - 1;
      while (n > 1 && ctx.measureText(rest.slice(0, n)).width > max) n--;
      lines.push(rest.slice(0, n));
      rest = rest.slice(n);
    }
    line = rest;
  }
  if (line) lines.push(line);
  return lines;
}

export const band = (ctx, y, h) => {
  ctx.fillStyle = '#000';
  ctx.fillRect(0, y, PRINT_WIDTH, h);
};

export function icon(ctx, path, x, y, size, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 48, size / 48);
  ctx.strokeStyle = color;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke(new Path2D(path));
  ctx.restore();
}

/** Wine glass with a crack, 46 px. */
function glass(ctx, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 48, size / 48);
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 5;
  ctx.lineJoin = 'round';
  ctx.stroke(new Path2D('M10 4h28l-3 16c-.8 4-5 7-11 7s-10.200-3-11-7zM24 27v13M14 42h20'));
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 3;
  ctx.stroke(new Path2D('M26 6l-5 9 6 5-4 8'));
  ctx.restore();
}

/** Diagonal hazard stripes in the rectangle (clipped). */
function stripes(ctx, x, y, w, h) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.fillStyle = '#000';
  const step = 16;
  for (let sx = x - h; sx < x + w + h; sx += step) {
    ctx.beginPath();
    ctx.moveTo(sx, y + h);
    ctx.lineTo(sx + h, y);
    ctx.lineTo(sx + h + step / 2, y);
    ctx.lineTo(sx + step / 2, y + h);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Paint the label with its top at y = 0 and return its height. Called once on a scratch canvas to size the
 * block, then for real: same code, same numbers.
 * @param {CanvasRenderingContext2D} ctx
 * @param {{ number: string, room: string, icon: string, items: string[], fragile: boolean, date: string }} d
 */
export function paintLabel(ctx, d) {
  const W = PRINT_WIDTH;
  const inner = W - PAD_X * 2;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#000';
  let y = 0;

  // 1. « CARTON » band
  band(ctx, y, 40);
  ctx.fillStyle = '#fff';
  setFont(ctx, 400, 22, TITLE, 3);
  ctx.fillText('CARTON', W / 2 + 1.5, y + 28);
  y += 40;

  // 2. The number: giant, thickened with a stroke
  ctx.fillStyle = '#000';
  ctx.strokeStyle = '#000';
  setFont(ctx, 400, NUMBER_SIZE, MONO, -4);
  ctx.lineWidth = NUMBER_STROKE;
  ctx.lineJoin = 'miter';
  const baseline = y + 24 + Math.round(NUMBER_SIZE * 0.72);
  ctx.strokeText(d.number, W / 2 - 2, baseline);
  ctx.fillText(d.number, W / 2 - 2, baseline);
  y = baseline + 30;

  // 3. Room band: pictogram + name, shrunk until it fits on one line
  const room = (d.room || '').trim().toUpperCase();
  const pic = roomIcon(d.icon);
  const iconSize = pic ? 60 : 0;
  const iconGap = pic ? 16 : 0;
  let size = 56;
  setFont(ctx, 400, size, TITLE);
  while (size > 30 && ctx.measureText(room).width + iconSize + iconGap > inner) setFont(ctx, 400, --size, TITLE);
  const bandH = 84;
  band(ctx, y, bandH);
  if (room) {
    const textW = ctx.measureText(room).width;
    const total = textW + iconSize + iconGap;
    const x0 = (W - total) / 2;
    if (pic) icon(ctx, pic.path, x0, y + (bandH - iconSize) / 2, iconSize, '#fff');
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'left';
    ctx.fillText(room, x0 + iconSize + iconGap, y + bandH / 2 + Math.round(size * 0.35));
    ctx.textAlign = 'center';
  } else {
    // No room: a line to write on, in the black band
    ctx.fillStyle = '#fff';
    ctx.fillRect(PAD_X, y + bandH - 24, inner, 3);
  }
  y += bandH + GAP;

  // 4. Contents: square bullets, bold, wrapped
  ctx.fillStyle = '#000';
  ctx.textAlign = 'left';
  setFont(ctx, 700, 28, BODY);
  const bullet = 12;
  const indent = bullet + 12;
  const items = d.items.length ? d.items : [''];
  for (const item of items) {
    const lines = item ? wrap(ctx, item, inner - indent) : [''];
    lines.forEach((line, i) => {
      if (i === 0) ctx.fillRect(PAD_X, y + 12, bullet, bullet);
      if (line) ctx.fillText(line, PAD_X + indent, y + 28);
      y += 34;
    });
    y += 2;
    if (!item) {
      // Empty slot: a dotted line to fill in with a pen.
      for (let x = PAD_X + indent; x < W - PAD_X; x += 6) ctx.fillRect(x, y - 6, 3, 2);
      y += 8;
    }
  }
  y += GAP - 2;

  // 5. FRAGILE frame: border, stripes, two glasses
  if (d.fragile) {
    const border = 6;
    const stripeH = 20;
    const textH = 66;
    const h = border * 2 + stripeH * 2 + textH;
    ctx.fillStyle = '#000';
    ctx.fillRect(PAD_X, y, inner, h);
    ctx.fillStyle = '#fff';
    ctx.fillRect(PAD_X + border, y + border, inner - border * 2, h - border * 2);
    stripes(ctx, PAD_X + border, y + border, inner - border * 2, stripeH);
    stripes(ctx, PAD_X + border, y + h - border - stripeH, inner - border * 2, stripeH);
    ctx.fillStyle = '#000';
    ctx.textAlign = 'center';
    setFont(ctx, 400, 46, TITLE);
    const midY = y + border + stripeH + textH / 2;
    ctx.fillText('FRAGILE', W / 2, midY + 16);
    glass(ctx, PAD_X + border + 14, midY - 23, 46);
    glass(ctx, W - PAD_X - border - 14 - 46, midY - 23, 46);
    y += h + GAP;
  }

  // 6. Date
  ctx.fillStyle = '#000';
  ctx.textAlign = 'right';
  setFont(ctx, 400, 20, BODY);
  ctx.fillText(d.date || '', W - PAD_X, y + 14);
  y += 14 + 12;
  return y;
}

/** The label as a block: scratch pass for the height, then the real thing. */
export function labelBlock(data, { level = 128 } = {}) {
  const scratch = document.createElement('canvas');
  scratch.width = PRINT_WIDTH;
  scratch.height = 1600;
  const height = Math.ceil(paintLabel(scratch.getContext('2d'), data));
  return draw(height, (ctx) => paintLabel(ctx, data), { fonts: FONTS, level });
}
