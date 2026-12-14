/**
 * Furniture destination label: one thresholded `draw` block, 384 px wide, readable from across a room.
 * A black « DESTINATION » band, the room pictogram drawn big, the room name in a black band, an optional
 * note (what it is, which floor, which wall) and the date. Same fonts, icons and helpers as the box label.
 */
import { draw } from '../engine/blocks.js';
import { PRINT_WIDTH } from '../engine/constants.js';
import { BODY, GAP, PAD_X, TITLE, band, icon, roomIcon, setFont, wrap } from './carton-draw.js';

export const FONTS = [`400 64px "${TITLE}"`, `400 22px "${TITLE}"`, `700 30px "${BODY}"`, `400 20px "${BODY}"`];

const ICON_SIZE = 150;

/**
 * Paint the label with its top at y = 0 and return its height (scratch pass, then the real one).
 * @param {CanvasRenderingContext2D} ctx
 * @param {{ room: string, icon: string|null, note: string[], date: string }} d
 */
export function paintDestination(ctx, d) {
  const W = PRINT_WIDTH;
  const inner = W - PAD_X * 2;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#000';
  let y = 0;

  // 1. « DESTINATION » band
  band(ctx, y, 40);
  ctx.fillStyle = '#fff';
  setFont(ctx, 400, 22, TITLE, 3);
  ctx.fillText('DESTINATION', W / 2 + 1.5, y + 28);
  y += 40;

  // 2. Big pictogram (none for a custom room: the name gets all the room)
  const pic = roomIcon(d.icon);
  if (pic) {
    icon(ctx, pic.path, (W - ICON_SIZE) / 2, y + 20, ICON_SIZE, '#000');
    y += ICON_SIZE + 40;
  } else {
    y += GAP;
  }

  // 3. Room name: black band, shrunk until it fits on one line
  const room = (d.room || '').trim().toUpperCase();
  let size = 64;
  setFont(ctx, 400, size, TITLE);
  while (size > 30 && ctx.measureText(room).width > inner) setFont(ctx, 400, --size, TITLE);
  const bandH = 100;
  band(ctx, y, bandH);
  ctx.fillStyle = '#fff';
  if (room) {
    ctx.fillText(room, W / 2, y + bandH / 2 + Math.round(size * 0.35));
  } else {
    ctx.fillRect(PAD_X, y + bandH - 28, inner, 3); // no room: a line to write on
  }
  y += bandH + GAP;

  // 4. Note: bold, centred, wrapped
  ctx.fillStyle = '#000';
  ctx.textAlign = 'center';
  setFont(ctx, 700, 30, BODY);
  for (const line of d.note.flatMap((n) => wrap(ctx, n, inner))) {
    ctx.fillText(line, W / 2, y + 28);
    y += 36;
  }
  if (d.note.length) y += GAP - 2;

  // 5. Date
  if (d.date) {
    ctx.textAlign = 'right';
    setFont(ctx, 400, 20, BODY);
    ctx.fillText(d.date, W - PAD_X, y + 14);
    y += 14 + 12;
  }
  return y;
}

/** The label as a block. */
export function destinationBlock(data, { level = 128 } = {}) {
  const scratch = document.createElement('canvas');
  scratch.width = PRINT_WIDTH;
  scratch.height = 1200;
  const height = Math.ceil(paintDestination(scratch.getContext('2d'), data));
  return draw(height, (ctx) => paintDestination(ctx, data), { fonts: FONTS, level });
}
