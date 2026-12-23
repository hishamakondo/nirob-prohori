import {
  CircleObstacle,
  ClueNote,
  CoverZone,
  LanternLight,
  RectObstacle,
  StaticNpc,
  SuspectNpc,
  Vec2,
} from './types';

/**
 * Returns the approximate X coordinate of the Meghna river western shoreline
 * for a given Y coordinate so rendering, collisions, and minimap stay synced.
 */
export function getRiverShoreX(y: number): number {
  return (
    1360 +
    Math.sin(y * 0.0042) * 42 +
    Math.cos(y * 0.0095) * 16 +
    (y > 680 ? (y - 680) * 0.06 : 0)
  );
}

export const PIER_RECT = {
  x: 1320,
  y: 526,
  w: 175,
  h: 72,
};

export const BOAT_HOME: Vec2 = { x: 1528, y: 562 };
export const MEETING_POINT: Vec2 = { x: 1396, y: 560 };

export const RAFI_SPAWN: Vec2 = { x: 225, y: 695 };

export const DIRT_PATHS: Array<{ points: Vec2[]; width: number }> = [
  // Main village road from banyan square east to the river ghat
  {
    width: 78,
    points: [
      { x: 120, y: 645 },
      { x: 340, y: 645 },
      { x: 560, y: 610 },
      { x: 780, y: 550 },
      { x: 1030, y: 555 },
      { x: 1235, y: 562 },
      { x: 1345, y: 562 },
    ],
  },
  // Branch north to Police Outpost
  {
    width: 58,
    points: [
      { x: 300, y: 640 },
      { x: 300, y: 455 },
      { x: 310, y: 315 },
    ],
  },
  // Path from Police / West lane to Tea Stall
  {
    width: 62,
    points: [
      { x: 310, y: 365 },
      { x: 520, y: 385 },
      { x: 775, y: 385 },
      { x: 1020, y: 360 },
      { x: 1185, y: 400 },
      { x: 1235, y: 555 },
    ],
  },
  // Vertical lane connecting Tea Stall down to main road and south huts
  {
    width: 54,
    points: [
      { x: 775, y: 385 },
      { x: 760, y: 550 },
      { x: 790, y: 780 },
      { x: 1065, y: 770 },
      { x: 1205, y: 660 },
      { x: 1245, y: 565 },
    ],
  },
  // Southern hut footpath
  {
    width: 48,
    points: [
      { x: 360, y: 645 },
      { x: 430, y: 825 },
      { x: 640, y: 875 },
      { x: 800, y: 795 },
    ],
  },
  // Sneaky north alley behind tea stall for Clue 2
  {
    width: 42,
    points: [
      { x: 660, y: 360 },
      { x: 690, y: 245 },
      { x: 880, y: 240 },
      { x: 960, y: 345 },
    ],
  },
];

export const RECT_OBSTACLES: RectObstacle[] = [
  {
    id: 'police_outpost',
    x: 210,
    y: 165,
    w: 205,
    h: 110,
    kind: 'police_outpost',
    label: 'পুলিশ ফাঁড়ি',
    roofColor: '#2d4758',
    hasLitWindow: true,
  },
  {
    id: 'hut_nw',
    x: 495,
    y: 165,
    w: 145,
    h: 98,
    kind: 'hut',
    label: 'বাসত ঘর',
    roofColor: '#5c4b41',
    hasLitWindow: true,
  },
  {
    id: 'tea_stall',
    x: 695,
    y: 295,
    w: 168,
    h: 72,
    kind: 'tea_stall',
    label: 'চায়ের দোকান',
    roofColor: '#4c5e4e',
    hasLitWindow: true,
  },
  {
    id: 'tea_bench_left',
    x: 705,
    y: 382,
    w: 58,
    h: 18,
    kind: 'bench',
  },
  {
    id: 'tea_bench_right',
    x: 795,
    y: 382,
    w: 58,
    h: 18,
    kind: 'bench',
  },
  {
    id: 'hut_north',
    x: 980,
    y: 120,
    w: 170,
    h: 105,
    kind: 'hut',
    label: 'টিনের ঘর',
    roofColor: '#574a44',
    hasLitWindow: true,
  },
  {
    id: 'hut_south_west',
    x: 500,
    y: 865,
    w: 180,
    h: 112,
    kind: 'hut',
    label: 'টিনের ঘর',
    roofColor: '#534c43',
    hasLitWindow: true,
  },
  {
    id: 'hut_storage',
    x: 955,
    y: 855,
    w: 175,
    h: 105,
    kind: 'hut',
    label: 'মালামালের গুদাম',
    roofColor: '#4b453e',
    hasLitWindow: false,
  },
  {
    id: 'crate_ghat_north',
    x: 1272,
    y: 472,
    w: 44,
    h: 34,
    kind: 'crate',
  },
  {
    id: 'crate_ghat_south',
    x: 1276,
    y: 625,
    w: 48,
    h: 38,
    kind: 'crate',
  },
];

export const CIRCLE_OBSTACLES: CircleObstacle[] = [
  { id: 'banyan_main', x: 300, y: 552, r: 30, canopyR: 118, kind: 'banyan_tree' },
  { id: 'tree_1', x: 145, y: 420, r: 18, canopyR: 56, kind: 'tree' },
  { id: 'tree_2', x: 155, y: 900, r: 20, canopyR: 62, kind: 'tree' },
  { id: 'tree_3', x: 430, y: 470, r: 16, canopyR: 52, kind: 'tree' },
  { id: 'tree_4', x: 1230, y: 185, r: 18, canopyR: 58, kind: 'tree' },
  { id: 'tree_5', x: 1245, y: 930, r: 19, canopyR: 60, kind: 'tree' },
  { id: 'tree_6', x: 840, y: 990, r: 18, canopyR: 56, kind: 'tree' },
  { id: 'lantern_banyan', x: 365, y: 585, r: 6, kind: 'lantern_post' },
  { id: 'lantern_police', x: 420, y: 295, r: 6, kind: 'lantern_post' },
  { id: 'lantern_tea', x: 874, y: 360, r: 6, kind: 'lantern_post' },
  { id: 'lantern_ghat', x: 1338, y: 515, r: 6, kind: 'lantern_post' },
  { id: 'lantern_pier', x: 1472, y: 516, r: 6, kind: 'lantern_post' },
  { id: 'lantern_south', x: 935, y: 845, r: 6, kind: 'lantern_post' },
];

export const COVER_ZONES: CoverZone[] = [
  { id: 'bamboo_west', x: 642, y: 515, r: 72, kind: 'bamboo', label: 'বাঁশঝাড়ের আড়াল' },
  { id: 'bamboo_mid', x: 955, y: 428, r: 76, kind: 'bamboo', label: 'বাঁশঝাড়ের আড়াল' },
  { id: 'bamboo_ghat_n', x: 1212, y: 446, r: 80, kind: 'bamboo', label: 'খেয়াঘাটের বাঁশঝাড়' },
  { id: 'bamboo_ghat_s', x: 1196, y: 720, r: 78, kind: 'bamboo', label: 'বাঁশঝাড়ের আড়াল' },
  { id: 'haystack_1', x: 465, y: 695, r: 48, kind: 'haystack', label: 'খড়ের গাদার আড়াল' },
  { id: 'haystack_2', x: 845, y: 675, r: 52, kind: 'haystack', label: 'খড়ের গাদার আড়াল' },
  { id: 'haystack_3', x: 1130, y: 278, r: 48, kind: 'haystack', label: 'খড়ের গাদার আড়াল' },
  { id: 'boat_cover_s', x: 1286, y: 696, r: 58, kind: 'boat_cover', label: 'নৌকা ও বস্তার আড়াল' },
];

export const LANTERN_LIGHTS: LanternLight[] = [
  { x: 365, y: 585, radius: 195, color: 'rgba(255, 190, 92, 0.36)', flickerPhase: 0.4 },
  { x: 420, y: 295, radius: 170, color: 'rgba(130, 196, 255, 0.25)', flickerPhase: 1.8 },
  { x: 778, y: 365, radius: 220, color: 'rgba(255, 178, 72, 0.42)', flickerPhase: 2.3 },
  { x: 874, y: 360, radius: 145, color: 'rgba(255, 178, 72, 0.28)', flickerPhase: 3.1 },
  { x: 1338, y: 515, radius: 195, color: 'rgba(255, 184, 78, 0.38)', flickerPhase: 0.9 },
  { x: 1472, y: 516, radius: 165, color: 'rgba(255, 170, 68, 0.34)', flickerPhase: 4.2 },
  { x: 935, y: 845, radius: 165, color: 'rgba(255, 176, 72, 0.32)', flickerPhase: 5.0 },
  { x: 565, y: 263, radius: 110, color: 'rgba(255, 194, 102, 0.22)', flickerPhase: 1.1 },
  { x: 590, y: 865, radius: 115, color: 'rgba(255, 194, 102, 0.24)', flickerPhase: 2.7 },
];

export function createStaticNpcs(): StaticNpc[] {
  return [
    {
      id: 'headmaster',
      name: 'শফিকুল স্যার',
      roleLabel: 'প্রধান শিক্ষক',
      x: 348,
      y: 632,
      angle: Math.PI * 0.9,
      shirtColor: '#e8e0cf',
      bottomColor: '#36454f',
    },
    {
      id: 'police',
      name: 'ওসি কামাল',
      roleLabel: 'পুলিশ ফাঁড়ি',
      x: 315,
      y: 318,
      angle: Math.PI * 0.5,
      shirtColor: '#365878',
      bottomColor: '#1f3347',
    },
    {
      id: 'boatman',
      name: 'অজ্ঞাত মাঝি',
      roleLabel: 'খেয়াঘাট নৌকা',
      x: 1468,
      y: 564,
      angle: Math.PI,
      shirtColor: '#6d5846',
      bottomColor: '#2a3d45',
    },
  ];
}

export function createSuspects(): SuspectNpc[] {
  return [
    {
      id: 'courier',
      name: 'মন্টু মিয়া',
      roleLabel: 'সন্দেহভাজন বাহক',
      x: 785,
      y: 425,
      angle: Math.PI * 0.5,
      speed: 74,
      walkPhase: 0,
      waypointIndex: 1,
      pauseTimer: 0,
      isMeeting: false,
      visionRange: 215,
      visionHalfAngle: 0.48,
      shirtColor: '#7a2f2a',
      lungiColor: '#273836',
      hairColor: '#171514',
      hasGamcha: true,
      alertLevel: 0,
      waypoints: [
        { x: 785, y: 422, pauseDuration: 3.5, lookAngle: Math.PI * 0.45 },
        { x: 965, y: 515, pauseDuration: 1.2, lookAngle: 0.1 },
        { x: 1185, y: 558, pauseDuration: 0.6, lookAngle: 0 },
        { x: 1388, y: 560, pauseDuration: 16.0, isMeeting: true, lookAngle: 0 },
        { x: 1180, y: 510, pauseDuration: 0.5, lookAngle: Math.PI },
        { x: 1030, y: 395, pauseDuration: 1.5, lookAngle: Math.PI * 0.8 },
      ],
    },
    {
      id: 'lookout',
      name: 'জব্বার',
      roleLabel: 'পাহারাদার',
      x: 765,
      y: 725,
      angle: 0,
      speed: 64,
      walkPhase: 1.2,
      waypointIndex: 1,
      pauseTimer: 0,
      isMeeting: false,
      visionRange: 195,
      visionHalfAngle: 0.45,
      shirtColor: '#3d4c3b',
      lungiColor: '#352b2c',
      hairColor: '#181615',
      hasGamcha: false,
      alertLevel: 0,
      waypoints: [
        { x: 765, y: 745, pauseDuration: 2.2, lookAngle: Math.PI * 0.1 },
        { x: 1065, y: 752, pauseDuration: 2.6, lookAngle: Math.PI * 0.5 },
        { x: 1035, y: 575, pauseDuration: 2.2, lookAngle: Math.PI },
        { x: 755, y: 555, pauseDuration: 2.0, lookAngle: Math.PI * 0.65 },
      ],
    },
  ];
}

export function createClues(): ClueNote[] {
  return [
    {
      id: 'clue_tea_ledger',
      title: 'চায়ের দোকানের পেছনে পাওয়া হিসাবের কাগজ',
      locationLabel: 'চায়ের দোকানের উত্তর পাশ',
      quote: '“প্রতি মঙ্গলবার ও শুক্রবার সন্ধ্যার পর — বড় বাঁশের খুঁটির নিচে খামের লেনদেন। নতুন ছেলেদের কথা যেন বাজারের কেউ না জানে।”',
      summary: 'চক্রটি সপ্তাহে দুদিন সন্ধ্যায় কিশোরদের লক্ষ্য করে গোপন লেনদেন চালায়।',
      x: 845,
      y: 238,
      collected: false,
    },
    {
      id: 'clue_ghat_slip',
      title: 'গুদামের পাশে পড়ে থাকা চিরকুট',
      locationLabel: 'দক্ষিণ বাঁশঝাড় ও গুদামের মাঝে',
      quote: '“নৌকা ভিড়বে পূর্ব পাড়ের খেয়াঘাটে। লাল গামছা পরা লোকটির হাত থেকে পার্সেল বুঝে নিয়ে চর এলাকার গুদামে রাখবে।”',
      summary: 'পাচারের রুটটি মেঘনার পূর্ব পাড় থেকে শুরু হয়ে গ্রামের গুদামে এসে থামে।',
      x: 1055,
      y: 805,
      collected: false,
    },
  ];
}

export const WORLD_LABELS = [
  { text: 'বটগাছ', x: 300, y: 422 },
  { text: 'পুলিশ ফাঁড়ি', x: 312, y: 146 },
  { text: 'চায়ের দোকান', x: 780, y: 276 },
  { text: 'মেঘনা খেয়াঘাট', x: 1435, y: 492 },
  { text: 'মেঘনা নদী', x: 1655, y: 310 },
];
