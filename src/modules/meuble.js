/**
 * Furniture destination label: tells the movers which room a piece of furniture goes to. The room is shown
 * with its pictogram, big enough to read from a distance; an optional note says what it is or where it goes.
 */
import { ROOMS } from './carton-draw.js';
import { FONTS, destinationBlock } from './meuble-draw.js';

/** One note per line, blanks dropped. */
const linesOf = (v) =>
  String(v.note ?? '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

const todayLabel = () => new Date().toLocaleDateString('fr-LU', { day: '2-digit', month: '2-digit', year: '2-digit' }).replaceAll('/', '.');

export default {
  id: 'meuble',
  label: 'Étiquette meuble',
  icon: 'couch',
  description: 'Une étiquette de destination à coller sur les meubles : la pièce en grand avec son pictogramme, et une précision (étage, mur, nom du meuble) pour guider les déménageurs.',
  group: 'moving',
  composable: false,
  footer: false,

  defaults: {
    room: 'salon',
    custom: '',
    note: '',
    date: false,
  },

  controls: (v) => [
    {
      type: 'select',
      key: 'room',
      label: 'Pièce de destination',
      refresh: true,
      options: [...ROOMS.map((r) => ({ value: r.id, label: r.label })), { value: 'autre', label: 'Autre…' }],
    },
    ...(v.room === 'autre' ? [{ type: 'text', key: 'custom', label: 'Nom de la pièce', placeholder: 'Garage' }] : []),
    { type: 'textarea', key: 'note', label: 'Précision', rows: 2, hint: 'Optionnel : « Commode », « 1er étage », « contre le mur du fond »…' },
    { type: 'switch', key: 'date', label: 'Date du jour' },
  ],

  async build(v) {
    await Promise.all(FONTS.map((f) => document.fonts.load(f, 'DESTINATION0123456789ÉÈÊ').catch(() => null)));
    const preset = ROOMS.find((r) => r.id === v.room);
    return [
      destinationBlock({
        room: preset ? preset.label : String(v.custom ?? '').trim(),
        icon: preset?.id ?? null,
        note: linesOf(v),
        date: v.date ? todayLabel() : '',
      }),
    ];
  },
};
