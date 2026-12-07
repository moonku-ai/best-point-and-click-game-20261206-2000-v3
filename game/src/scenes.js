// The six scenes of the floating market, as data: where each NPC stands, where each
// hotspot sits, and where the exits lead. The ring runs dermaga -> jamu -> buah ->
// bunga -> warung -> ujung -> dermaga, so every scene is two clicks from any other.
// Hotspot kinds drive the cursor: talk, look, take, use, travel.
export const SCENES = {
  dermaga: {
    name: 'Dermaga',
    groundY: 600,
    npcs: [
      { id: 'lastri', x: 300 },
      { id: 'dimas', x: 950 },
    ],
    hotspots: [
      { id: 'basket', x: 150, y: 540, w: 110, h: 90, kind: 'take', label: 'Keranjang Tua', action: 'basket' },
      { id: 'plank', x: 660, y: 585, w: 130, h: 60, kind: 'take', label: 'Papan Longgar', action: 'plank' },
      { id: 'board', x: 1060, y: 400, w: 120, h: 130, kind: 'look', label: 'Papan Pengumuman', action: 'board' },
      { id: 'exitJamu', x: 1215, y: 520, w: 60, h: 110, kind: 'travel', label: 'Perahu Jamu', action: 'goto:jamu' },
      { id: 'exitUjung', x: 10, y: 520, w: 60, h: 110, kind: 'travel', label: 'Ujung Dermaga', action: 'goto:ujung' },
    ],
  },
  jamu: {
    name: 'Perahu Jamu',
    groundY: 600,
    npcs: [{ id: 'darma', x: 980 }],
    hotspots: [
      { id: 'mortar', x: 380, y: 520, w: 140, h: 100, kind: 'use', label: 'Lesung Batu', action: 'mortar' },
      { id: 'pot', x: 620, y: 490, w: 130, h: 110, kind: 'look', label: 'Kuali', action: 'pot' },
      { id: 'bottles', x: 800, y: 450, w: 130, h: 120, kind: 'look', label: 'Rak Botol Jamu', action: 'bottles' },
      { id: 'exitDermaga', x: 10, y: 520, w: 60, h: 110, kind: 'travel', label: 'Dermaga', action: 'goto:dermaga' },
      { id: 'exitBuah', x: 1215, y: 520, w: 60, h: 110, kind: 'travel', label: 'Perahu Buah', action: 'goto:buah' },
    ],
  },
  buah: {
    name: 'Perahu Buah',
    groundY: 600,
    npcs: [{ id: 'sari', x: 350 }],
    hotspots: [
      { id: 'kunyit', x: 560, y: 540, w: 120, h: 90, kind: 'take', label: 'Ikat Kunyit', action: 'kunyit' },
      { id: 'mango', x: 740, y: 480, w: 150, h: 110, kind: 'look', label: 'Tumpukan Mangga', action: 'mango' },
      { id: 'scale', x: 960, y: 500, w: 110, h: 100, kind: 'look', label: 'Timbangan', action: 'scale' },
      { id: 'exitJamu', x: 10, y: 520, w: 60, h: 110, kind: 'travel', label: 'Perahu Jamu', action: 'goto:jamu' },
      { id: 'exitBunga', x: 1215, y: 520, w: 60, h: 110, kind: 'travel', label: 'Perahu Bunga', action: 'goto:bunga' },
    ],
  },
  bunga: {
    name: 'Perahu Bunga',
    groundY: 600,
    npcs: [{ id: 'ayu', x: 300 }],
    hotspots: [
      { id: 'telangBasket', x: 540, y: 520, w: 120, h: 100, kind: 'look', label: 'Keranjang Telang', action: 'telangBasket' },
      { id: 'lotus', x: 760, y: 640, w: 170, h: 60, kind: 'look', label: 'Teratai', action: 'lotus' },
      { id: 'exitBuah', x: 10, y: 520, w: 60, h: 110, kind: 'travel', label: 'Perahu Buah', action: 'goto:buah' },
      { id: 'exitWarung', x: 1215, y: 520, w: 60, h: 110, kind: 'travel', label: 'Warung Apung', action: 'goto:warung' },
    ],
  },
  warung: {
    name: 'Warung Apung',
    groundY: 600,
    npcs: [{ id: 'budi', x: 320 }],
    hotspots: [
      { id: 'stove', x: 540, y: 500, w: 130, h: 110, kind: 'use', label: 'Kompor Arang', action: 'stove' },
      { id: 'drawer', x: 760, y: 480, w: 110, h: 110, kind: 'use', label: 'Laci Terkunci', action: 'drawer' },
      { id: 'cat', x: 920, y: 560, w: 110, h: 70, kind: 'use', label: 'Kucing Oren', action: 'cat' },
      { id: 'exitBunga', x: 10, y: 520, w: 60, h: 110, kind: 'travel', label: 'Perahu Bunga', action: 'goto:bunga' },
      { id: 'exitUjung', x: 1215, y: 520, w: 60, h: 110, kind: 'travel', label: 'Ujung Dermaga', action: 'goto:ujung' },
    ],
  },
  ujung: {
    name: 'Ujung Dermaga',
    groundY: 600,
    npcs: [{ id: 'slamet', x: 350 }],
    hotspots: [
      { id: 'lantern', x: 680, y: 400, w: 90, h: 150, kind: 'take', label: 'Lentera Tua', action: 'lantern' },
      { id: 'net', x: 920, y: 520, w: 170, h: 100, kind: 'use', label: 'Jala Kusut', action: 'net' },
      { id: 'exitWarung', x: 10, y: 520, w: 60, h: 110, kind: 'travel', label: 'Warung Apung', action: 'goto:warung' },
      { id: 'exitDermaga', x: 1215, y: 520, w: 60, h: 110, kind: 'travel', label: 'Dermaga', action: 'goto:dermaga' },
    ],
  },
};

export const SCENE_ORDER = ['dermaga', 'jamu', 'buah', 'bunga', 'warung', 'ujung'];

/** The NPC each scene's talk hotspot covers, with a click box around the character. */
export const NPC_BOX = { w: 110, h: 190 };
