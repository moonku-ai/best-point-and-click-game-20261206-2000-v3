// Every tuning number, colour and piece of text that is not logic, in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to the window.
export const FIELD = { width: 1280, height: 720, waterY: 470 };

/** The simulation's fixed step, in seconds. */
export const STEP = 1 / 60;

/** Kirana's walk speed in logical pixels per second. */
export const WALK_SPEED = 260;
/** How close Kirana must be to a hotspot to use it. */
export const USE_RANGE = 90;

/** Soft timer: 25 minutes of play; reaching zero only removes the time bonus. */
export const TIME_LIMIT = 25 * 60;

export const SCORE = {
  step: 100,
  sideSandal: 50,
  sideCat: 100,
  sideNet: 75,
  timeBonusMax: 375,
};

/** Dawn floating-market palette: teal water, gold sun, coral sky, painted boats. */
export const PALETTE = {
  skyTop: '#2e4a6b',
  skyMid: '#7a6a8a',
  skyLow: '#e86a6a',
  horizon: '#f2a65a',
  sun: '#ffd97a',
  sunCore: '#fff3c4',
  waterDeep: '#14424f',
  water: '#1e5f6e',
  waterLight: '#7fc8b5',
  waterGlint: '#f2a65a',
  woodDark: '#4a3220',
  wood: '#6b4a2f',
  woodLight: '#8a5a33',
  plank: '#a4713f',
  boatRed: '#c0392b',
  boatYellow: '#f2c94c',
  boatGreen: '#3e8e5a',
  boatBlue: '#2f6fb2',
  boatPink: '#e87a9e',
  panel: '#12343d',
  panelSoft: '#1a4a56',
  text: '#fff3d6',
  muted: '#c9d8c5',
  amber: '#ffb347',
  ink: '#241a12',
  dialogue: '#fdf6e3',
  kiranaScarf: '#f2c94c',
  kiranaApron: '#c0392b',
  lastriKebaya: '#7a5a9e',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
export const FONT_DISPLAY = 'Georgia, "Times New Roman", serif';

/** Where the autosave lives (this browser only). */
export const SAVE_KEY = 'pasar-terapung-fajar.save.v1';
export const BEST_KEY = 'pasar-terapung-fajar.best';

/** Item catalogue: id, label shown in the inventory strip, draw colour, short blurb. */
export const ITEMS = {
  koin: { short: 'Koin', label: 'Koin', color: '#f2c94c', blurb: 'Koin perak dari keranjang tua.' },
  kunyit: { short: 'Kunyit', label: 'Kunyit', color: '#e08a2e', blurb: 'Rimpang kunyit segar, harum tanah.' },
  korek: { short: 'Korek', label: 'Korek Api', color: '#d95f4b', blurb: 'Korek kayu, masih kering.' },
  jahe: { short: 'Jahe', label: 'Jahe', color: '#d9b380', blurb: 'Jahe merah, pedas dan hangat.' },
  ikan: { short: 'Ikan Asin', label: 'Ikan Asin', color: '#b8c4c9', blurb: 'Ikan asin kering, kesukaan kucing.' },
  kunci: { short: 'Kunci', label: 'Kunci Laci', color: '#c9a227', blurb: 'Kunci kuningan kecil.' },
  resep: { short: 'Resep', label: 'Buku Resep', color: '#7a5a9e', blurb: 'Buku resep Nek Lastri, tulis tangan.' },
  kail: { short: 'Kail', label: 'Kail', color: '#9aa5ad', blurb: 'Kail pancing yang tajam.' },
  telang: { short: 'Telang', label: 'Bunga Telang', color: '#5b7fd7', blurb: 'Bunga biru untuk jamu fajar.' },
  ramuan: { short: 'Ramuan', label: 'Ramuan Dasar', color: '#b5763a', blurb: 'Kunyit dan jahe yang sudah ditumbuk.' },
  jamu: { short: 'Jamu', label: 'Jamu Fajar', color: '#e86a6a', blurb: 'Jamu biru keemasan, siap disajikan.' },
  sandal: { short: 'Sandal', label: 'Sandal', color: '#3e8e5a', blurb: 'Sandal jepit hijau milik Dimas.' },
  permen: { short: 'Permen', label: 'Permen Jahe', color: '#ffb347', blurb: 'Permen jahe buatan Dimas.' },
  kancing: { short: 'Kancing', label: 'Kancing Emas', color: '#ffd97a', blurb: 'Kancing emas dari kotak kucing.' },
};

/** Combine recipes: two item ids -> result id. */
export const RECIPES = [
  { a: 'kunyit', b: 'jahe', result: 'ramuan', text: 'Kirana menumbuk kunyit dan jahe di lesung. Ramuan dasar siap!' },
  { a: 'ramuan', b: 'telang', result: 'jamu', text: 'Bunga telang mewarnai ramuan jadi biru keemasan. Jamu Fajar jadi!' },
];

/** The nine main objectives, in story order. */
export const OBJECTIVES = [
  { id: 'bicara', text: 'Bicara dengan Nek Lastri' },
  { id: 'koin', text: 'Cari koin di keranjang tua' },
  { id: 'kunyit', text: 'Beli kunyit dari Bu Sari' },
  { id: 'korek', text: 'Ambil korek di bawah lentera' },
  { id: 'kompor', text: 'Nyalakan kompor Pak Budi' },
  { id: 'laci', text: 'Buka laci warung, cari buku resep' },
  { id: 'telang', text: 'Minta bunga telang ke Pak Slamet' },
  { id: 'jamu', text: 'Racik Jamu Fajar di lesung' },
  { id: 'saji', text: 'Sajikan jamu ke pembeli pertama' },
];
