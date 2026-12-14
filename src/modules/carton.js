/**
 * Moving-box label: the box number (2 digits, counts up by itself after each print), the room with its
 * pictogram, what is inside and whether it is fragile. The weight is deliberately not asked: nobody knows it.
 */
import { FONTS, ROOMS, labelBlock, pad } from './carton-draw.js';

/** One item per line, blanks dropped. */
const itemsOf = (v) =>
  String(v.items ?? '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

const todayLabel = () => new Date().toLocaleDateString('fr-LU', { day: '2-digit', month: '2-digit', year: '2-digit' }).replaceAll('/', '.');

export default {
  id: 'carton',
  label: 'Étiquette carton',
  icon: 'box-open',
  description: 'Une étiquette pour les cartons de déménagement : numéro géant, pièce avec son pictogramme, contenu et mention fragile. Le numéro passe au suivant après chaque impression.',
  group: 'moving',
  composable: false,
  footer: false,

  defaults: {
    number: 1,
    room: 'cuisine',
    custom: '',
    items: '',
    fragile: false,
    date: true,
    autoNext: true,
  },

  controls: (v) => [
    { type: 'number', key: 'number', label: 'Numéro du carton', min: 1, max: 99, step: 1 },
    {
      type: 'select',
      key: 'room',
      label: 'Pièce',
      refresh: true,
      options: [...ROOMS.map((r) => ({ value: r.id, label: r.label })), { value: 'autre', label: 'Autre…' }],
    },
    ...(v.room === 'autre' ? [{ type: 'text', key: 'custom', label: 'Nom de la pièce', placeholder: 'Garage' }] : []),
    { type: 'textarea', key: 'items', label: 'Contenu', rows: 4, hint: 'Une ligne par type d’objet. Vide : deux lignes à remplir au stylo.' },
    { type: 'switch', key: 'fragile', label: 'Fragile' },
    { type: 'switch', key: 'date', label: 'Date du jour' },
    { type: 'switch', key: 'autoNext', label: 'Numéro suivant après impression' },
  ],

  /** Called by the app after a successful print: the next box is the next number. */
  afterPrint(values) {
    if (values.autoNext && Number(values.number) < 99) values.number = Number(values.number) + 1;
  },

  async build(v) {
    await Promise.all(FONTS.map((f) => document.fonts.load(f, '0123456789 FRAGILEAÉ').catch(() => null)));
    const preset = ROOMS.find((r) => r.id === v.room);
    const items = itemsOf(v);
    return [
      labelBlock({
        number: pad(v.number),
        room: preset ? preset.label : String(v.custom ?? '').trim(),
        icon: preset?.id ?? null,
        items: items.length ? items : ['', ''],
        fragile: Boolean(v.fragile),
        date: v.date ? todayLabel() : '',
      }),
    ];
  },
};
