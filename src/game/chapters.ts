import {
  BridgeRect,
  ChapterId,
  ChapterRescueChoice,
  CircleObstacle,
  ClueNote,
  CoverZone,
  DialogueLine,
  HEADMASTER_BRIEFING_LINES,
  HEADMASTER_REMINDER_LINES,
  LanternLight,
  MISSION_LABELS,
  MissionStep,
  RectObstacle,
  REPORT_VICTORY_LINES,
  StaticNpc,
  SuspectNpc,
  Vec2,
  WaterMode,
  WeatherKind,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from './types';
import {
  BOAT_HOME,
  CIRCLE_OBSTACLES,
  COVER_ZONES,
  createClues,
  createStaticNpcs,
  createSuspects,
  DIRT_PATHS,
  getRiverShoreX,
  LANTERN_LIGHTS,
  MEETING_POINT,
  PIER_RECT,
  RAFI_SPAWN,
  RECT_OBSTACLES,
  WORLD_LABELS,
} from './world';

export interface ChapterPalette {
  bgOuter: string;
  groundStart: string;
  groundMid: string;
  groundEnd: string;
  grassTones: string[];
  pathOuter: string;
  pathMain: string;
  pathCenter: string;
  shoreSand: string;
  shoreWet: string;
  waterNear: string;
  waterMid: string;
  waterDeep: string;
  waterReflectTop: string;
  waterReflectMid: string;
  rippleColor: string;
  pierWood: string;
  pierBeam: string;
  pierPlankLine: string;
  minimapGround: string;
  minimapWater: string;
  vignetteTint: string;
}

export interface ChapterConfig {
  id: ChapterId;
  codeLabel: string;
  title: string;
  regionLabel: string;
  waterLabel: string;
  moodLabel: string;
  weather: WeatherKind;
  waterMode: WaterMode;
  isWaterPoint: (x: number, y: number) => boolean;
  getWaterProximity: (x: number, y: number) => number;
  getShoreX: (y: number) => number;
  bridges: BridgeRect[];
  boatAngle: number;
  pierRect: { x: number; y: number; w: number; h: number };
  boatHome: Vec2;
  meetingPoint: Vec2;
  rafiSpawn: Vec2;
  friendName: string;
  mentorName: string;
  policeName: string;
  courierName: string;
  photoTimestamp: string;
  photoCaption: string;
  toastStart: string;
  toastRestart: string;
  toastAfterBriefing: string;
  toastMeeting: string;
  toastAllEvidence: string;
  toastNeedPhoto: string;
  toastCameraHint: string;
  toastWaitMeeting: string;
  coverStealthTip: string;
  palette: ChapterPalette;
  dirtPaths: Array<{ points: Vec2[]; width: number }>;
  rectObstacles: RectObstacle[];
  circleObstacles: CircleObstacle[];
  coverZones: CoverZone[];
  lanternLights: LanternLight[];
  worldLabels: Array<{ text: string; x: number; y: number }>;
  createStaticNpcs: () => StaticNpc[];
  createSuspects: () => SuspectNpc[];
  createClues: () => ClueNote[];
  missionLabels: Record<MissionStep, { stepNum: string; title: string; detail: string }>;
  briefingLines: DialogueLine[];
  reminderLines: DialogueLine[];
  victoryLines: DialogueLine[];
  defaultTrust: number;
  defaultOutcomeTitle: string;
  defaultOutcomeSummary: string;
  defaultAwarenessMessage: string;
  rescueChoice?: ChapterRescueChoice;
  sceneIds: string[];
  titleCamCenter: Vec2;
  soundMood: 'dusk_river' | 'dawn_mangrove' | 'rainy_haor';
}

export interface CampaignChapterMeta {
  id: number;
  playableId?: ChapterId;
  playable: boolean;
  code: string;
  title: string;
  region: string;
  mood: string;
  teaser: string;
  mapX: number;
  mapY: number;
  weatherLabel: string;
  friendName?: string;
}

export const CAMPAIGN_CHAPTERS: CampaignChapterMeta[] = [
  {
    id: 1,
    playableId: 1,
    playable: true,
    code: 'অধ্যায় ১',
    title: 'মেঘনা পাড়ের গ্রাম ও খেয়াঘাট',
    region: 'মেঘনা অববাহিকা · চাঁদপুর',
    mood: 'উষ্ণ গোধূলি, লণ্ঠন ও জোনাকি',
    weatherLabel: 'সন্ধ্যা',
    friendName: 'সাব্বির',
    teaser: 'রাফির গ্রামের খেয়াঘাট থেকে শুরু। বাঁশঝাড়ের আড়ালে লুকিয়ে বন্ধু সাব্বিরকে বাঁচানোর প্রথম প্রমাণ সংগ্রহ করুন।',
    mapX: 222,
    mapY: 288,
  },
  {
    id: 2,
    playableId: 2,
    playable: true,
    code: 'অধ্যায় ২',
    title: 'সুন্দরবন ও উপকূলীয় খাল',
    region: 'খুলনা ও বরিশাল উপকূল',
    mood: 'কুয়াশাচ্ছন্ন ম্যানগ্রোভ ভোর',
    weatherLabel: 'ভোর',
    friendName: 'তানভীর',
    teaser: 'খাড়ি পেরিয়ে কাঠের সাঁকো, শ্বাসমূল আর গোলপাতা ঝাড়ের আড়ালে ভোরের ট্রলার সাক্ষাত ক্যামেরাবন্দি করুন।',
    mapX: 158,
    mapY: 368,
  },
  {
    id: 3,
    playableId: 3,
    playable: true,
    code: 'অধ্যায় ৩',
    title: 'সিলেটের হাওর ও চা-বাগান',
    region: 'সিলেট ও হাওর অঞ্চল',
    mood: 'বৃষ্টিভেজা হাওর ও টিলার চা-বাগান',
    weatherLabel: 'বৃষ্টিসন্ধ্যা',
    friendName: 'নাহিদ',
    teaser: 'ধাপে ধাপে সবুজ টিলা পেরিয়ে উত্তর-পূর্ব হাওরের পাথরের জেটিতে বৃষ্টির সন্ধ্যায় গোপন লেনদেন ধরুন।',
    mapX: 306,
    mapY: 168,
  },
  {
    id: 4,
    playable: false,
    code: 'অধ্যায় ৪',
    title: 'উত্তরবঙ্গের আমবাগান ও চরাঞ্চল',
    region: 'রাজশাহী ও রংপুর',
    mood: 'ধূলিমাখা বিকেল ও বাগানের ছায়া',
    weatherLabel: 'শীঘ্রই আসছে',
    teaser: 'আমবাগানের মেঠো পথ ও বালুচরের গুদামে নতুন এক রহস্য উন্মোচনের অভিযান তৈরি হচ্ছে।',
    mapX: 112,
    mapY: 158,
  },
  {
    id: 5,
    playable: false,
    code: 'অধ্যায় ৫',
    title: 'চট্টগ্রামের পাহাড় ও বন্দর এলাকা',
    region: 'চট্টগ্রাম',
    mood: 'পাহাড়ি কুয়াশা ও বন্দরের বাতি',
    weatherLabel: 'শীঘ্রই আসছে',
    teaser: 'বন্দর সংলগ্ন জেটি ও পাহাড়ি বাঁকের ভেতর দিয়ে ছড়িয়ে পড়া বড় সরবরাহ পথ অনুসন্ধানের পর্ব।',
    mapX: 318,
    mapY: 364,
  },
  {
    id: 6,
    playable: false,
    code: 'অধ্যায় ৬',
    title: 'ফেরিঘাট ও মহাসড়ক',
    region: 'ময়মনসিংহ ও নারায়ণগঞ্জ',
    mood: 'রাতের কুয়াশা ও হেডলাইট',
    weatherLabel: 'শীঘ্রই আসছে',
    teaser: 'শহর ও গ্রামের সংযোগস্থল ব্যস্ত ফেরিঘাটে নীরব নজরদারির নতুন ধাপ আসছে।',
    mapX: 214,
    mapY: 196,
  },
  {
    id: 7,
    playable: false,
    code: 'অধ্যায় ৭',
    title: 'বিভাগীয় শহরের মেস ও ক্যাম্পাস',
    region: 'শহুরে ছাত্রপাড়া',
    mood: 'বৃষ্টির রাত ও স্ট্রিটল্যাম্প',
    weatherLabel: 'শীঘ্রই আসছে',
    teaser: 'কলেজ-বিশ্ববিদ্যালয়ের আশেপাশে তরুণদের সচেতন করা ও সহপাঠীদের নিরাপদে রাখার অধ্যায়।',
    mapX: 170,
    mapY: 274,
  },
  {
    id: 8,
    playable: false,
    code: 'অধ্যায় ৮',
    title: 'ঢাকা ও কেন্দ্রীয় নেটওয়ার্ক সমাপ্তি',
    region: 'ঢাকা রাজধানী',
    mood: 'নদীঘেঁষা ভোরের আলো ও সমাপ্তি',
    weatherLabel: 'শীঘ্রই আসছে',
    teaser: 'পুরো দেশের সংগৃহীত প্রমাণ নিয়ে নীরব প্রহরীর চূড়ান্ত অভিযান ও নতুন সূর্যোদয়ের গল্প।',
    mapX: 222,
    mapY: 244,
  },
];

// ---------------------------------------------------------------------------
// Chapter 1: Meghna River Ghat (UNCHANGED western-village-to-eastern-river)
// ---------------------------------------------------------------------------
const CHAPTER_1: ChapterConfig = {
  id: 1,
  codeLabel: 'অধ্যায় ১',
  title: 'মেঘনা পাড়ের খেয়াঘাট',
  regionLabel: 'মেঘনা পাড় · চাঁদপুর',
  waterLabel: 'মেঘনা পাড় →',
  moodLabel: 'উষ্ণ গোধূলি',
  weather: 'dusk_fireflies',
  waterMode: 'east_river',
  isWaterPoint: (x, y) => x > getRiverShoreX(y),
  getWaterProximity: (x, y) => Math.max(0, Math.min(1, 1 - (getRiverShoreX(y) - x) / 900)),
  getShoreX: getRiverShoreX,
  bridges: [],
  boatAngle: 0.08,
  friendName: 'সাব্বির',
  mentorName: 'শফিকুল স্যার',
  policeName: 'ওসি কামাল',
  courierName: 'মন্টু মিয়া',
  photoTimestamp: 'প্রমাণ #০১ · মেঘনা খেয়াঘাট · সন্ধ্যা ০৬:৪২',
  photoCaption: 'সন্দেহভাজন মন্টু মিয়া খেয়াঘাটে অজ্ঞাত মাঝির কাছ থেকে গোপন পার্সেল গ্রহণ করছে।',
  toastStart: 'বটগাছের নিচে শফিকুল স্যারের কাছে যান',
  toastRestart: 'নতুনভাবে শুরু হয়েছে — বাঁশঝাড়ের আড়াল ব্যবহার করুন',
  toastAfterBriefing: 'সন্দেহভাজন মন্টুকে অনুসরণ করে খেয়াঘাটে যান',
  toastMeeting: 'মন্টু ও মাঝি দেখা করছে! আড়াল থেকে ছবি তুলুন (E)',
  toastAllEvidence: 'সব প্রমাণ পাওয়া গেছে! শফিকুল স্যার বা পুলিশ ফাঁড়িতে ফিরুন',
  toastNeedPhoto: '২টি সূত্র সংগ্রহ সম্পন্ন! এখন খেয়াঘাটের ছবি তুলুন (E)',
  toastCameraHint: 'খেয়াঘাটের বাঁশঝাড় বা নৌকার আড়ালে গিয়ে ছবি তুলুন (E)',
  toastWaitMeeting: 'মন্টু মাঝির সাথে দেখা করলে সাথে সাথে E চেপে ছবি তুলুন',
  coverStealthTip: 'বাঁশঝাড়, খড়ের গাদা বা নৌকার আড়ালে লুকিয়ে থাকুন।',
  palette: {
    bgOuter: '#152019',
    groundStart: '#223326',
    groundMid: '#293d2d',
    groundEnd: '#203125',
    grassTones: ['#233628', '#2a412e', '#1c2b20', '#314933'],
    pathOuter: 'rgba(72, 55, 38, 0.75)',
    pathMain: '#6f553c',
    pathCenter: 'rgba(138, 108, 76, 0.34)',
    shoreSand: '#735e46',
    shoreWet: '#3d4c49',
    waterNear: '#274d5e',
    waterMid: '#1d3c4d',
    waterDeep: '#132735',
    waterReflectTop: 'rgba(245, 166, 35, 0.08)',
    waterReflectMid: 'rgba(245, 132, 66, 0.14)',
    rippleColor: 'rgba(176, 214, 224, 0.22)',
    pierWood: '#5f432b',
    pierBeam: '#47301e',
    pierPlankLine: '#3a2717',
    minimapGround: '#1b2820',
    minimapWater: '#204558',
    vignetteTint: 'rgba(12, 18, 20, 0.56)',
  },
  pierRect: PIER_RECT,
  boatHome: BOAT_HOME,
  meetingPoint: MEETING_POINT,
  rafiSpawn: RAFI_SPAWN,
  dirtPaths: DIRT_PATHS,
  rectObstacles: RECT_OBSTACLES,
  circleObstacles: CIRCLE_OBSTACLES,
  coverZones: COVER_ZONES,
  lanternLights: LANTERN_LIGHTS,
  worldLabels: WORLD_LABELS,
  createStaticNpcs,
  createSuspects,
  createClues,
  missionLabels: MISSION_LABELS,
  briefingLines: HEADMASTER_BRIEFING_LINES,
  reminderLines: HEADMASTER_REMINDER_LINES,
  victoryLines: REPORT_VICTORY_LINES,
  defaultTrust: 35,
  defaultOutcomeTitle: 'সাব্বিরকে বাঁচানোর প্রথম ধাপ সফল',
  defaultOutcomeSummary:
    'রাফির সংগৃহীত ছবি ও দুটি গোপন সূত্রের সাহায্যে পুলিশ ফাঁড়ি খেয়াঘাটের পাচার পথটি বন্ধ করতে পেরেছে। শফিকুল স্যার ও পরিবারের ভালোবাসায় সাব্বির আবারও স্কুলে ও বন্ধুদের মাঝে ফিরে আসার সাহস পাচ্ছে।',
  defaultAwarenessMessage:
    'মাদকের ফাঁদে কোনো বন্ধু জড়িয়ে পড়লে তাকে এড়িয়ে যাবেন না, আবার নিজেও একা ঝুঁকি নেবেন না। বিশ্বস্ত শিক্ষক, অভিভাবক বা স্থানীয় প্রশাসনের কাছে দ্রুত জানান—সঠিক সময়ের একটুকু সাহস একটি সুন্দর জীবন বাঁচাতে পারে।',
  sceneIds: ['meghna_ghat', 'bamboo_grove', 'tea_stall_alley'],
  titleCamCenter: { x: 1140, y: 535 },
  soundMood: 'dusk_river',
};

// ---------------------------------------------------------------------------
// Chapter 2: Sundarbans Tidal Creek & Wooden Footbridge Geometry
// Main canal along South + East edges + diagonal branch creek through middle
// ---------------------------------------------------------------------------
export const CH2_CREEK_HALF_WIDTH = 44;

export function getCh2EastShoreX(y: number): number {
  const curve = y > 420 ? Math.pow((y - 420) / 700, 1.35) * 210 : 0;
  return 1470 - curve + Math.sin(y * 0.008) * 32;
}

export function getCh2SouthShoreY(x: number): number {
  if (x < 420) {
    return 1030 + Math.sin(x * 0.009) * 22;
  }
  return 945 - ((x - 420) / 1050) * 90 + Math.sin(x * 0.008) * 26;
}

export function getCh2CreekCenterY(x: number): number {
  return 595 - (x - 860) * 0.19 + Math.sin(x * 0.0055) * 30;
}

export function isCh2WaterPoint(x: number, y: number): boolean {
  if (x > getCh2EastShoreX(y)) return true;
  if (y > getCh2SouthShoreY(x)) return true;
  const cy = getCh2CreekCenterY(x);
  if (Math.abs(y - cy) < CH2_CREEK_HALF_WIDTH) return true;
  return false;
}

const CH2_BRIDGES: BridgeRect[] = [
  {
    x: 695,
    y: 498,
    w: 94,
    h: 192,
    orientation: 'vertical',
    material: 'wood',
    label: 'কাঠের সাঁকো',
  },
];

const CH2_DIRT_PATHS: Array<{ points: Vec2[]; width: number }> = [
  // NW settlement down to Tea Stall & bridge
  {
    width: 66,
    points: [
      { x: 220, y: 205 },
      { x: 315, y: 295 },
      { x: 435, y: 405 },
      { x: 545, y: 505 },
      { x: 742, y: 492 },
    ],
  },
  // North ridge linking Fazlu Majhi to NE Naval Police Post
  {
    width: 56,
    points: [
      { x: 325, y: 295 },
      { x: 640, y: 295 },
      { x: 960, y: 275 },
      { x: 1190, y: 275 },
    ],
  },
  // Wooden footbridge crossing South to SE trawler jetty
  {
    width: 62,
    points: [
      { x: 742, y: 684 },
      { x: 875, y: 678 },
      { x: 1020, y: 675 },
      { x: 1145, y: 760 },
      { x: 1215, y: 778 },
    ],
  },
  // Branch from south bridge landing to SW stilt hut
  {
    width: 48,
    points: [
      { x: 742, y: 690 },
      { x: 590, y: 775 },
      { x: 455, y: 845 },
    ],
  },
  // Narrow sneaky lane north behind Tea Stall for Clue 1
  {
    width: 40,
    points: [
      { x: 430, y: 405 },
      { x: 490, y: 350 },
      { x: 635, y: 360 },
      { x: 665, y: 440 },
    ],
  },
];

const CH2_RECT_OBSTACLES: RectObstacle[] = [
  {
    id: 'ch2_stilt_nw',
    x: 155,
    y: 80,
    w: 168,
    h: 96,
    kind: 'stilt_hut',
    label: 'খুঁটির ঘর',
    roofColor: '#4c5b4a',
    hasLitWindow: true,
  },
  {
    id: 'ch2_stilt_mid_n',
    x: 755,
    y: 118,
    w: 170,
    h: 98,
    kind: 'stilt_hut',
    label: 'মাছের আড়ত',
    roofColor: '#574e3d',
    hasLitWindow: true,
  },
  {
    id: 'ch2_police_post',
    x: 1085,
    y: 115,
    w: 210,
    h: 108,
    kind: 'police_outpost',
    label: 'নৌ-পুলিশ পোস্ট',
    roofColor: '#2c4d54',
    hasLitWindow: true,
  },
  {
    id: 'ch2_tea_stall',
    x: 465,
    y: 416,
    w: 168,
    h: 72,
    kind: 'tea_stall',
    label: 'মাঝিদের টং',
    roofColor: '#4b5b49',
    hasLitWindow: true,
  },
  { id: 'ch2_bench_1', x: 478, y: 498, w: 54, h: 16, kind: 'bench' },
  { id: 'ch2_bench_2', x: 556, y: 498, w: 54, h: 16, kind: 'bench' },
  {
    id: 'ch2_stilt_sw',
    x: 268,
    y: 816,
    w: 175,
    h: 96,
    kind: 'stilt_hut',
    label: 'জেলে কুটির',
    roofColor: '#4b5444',
    hasLitWindow: true,
  },
  {
    id: 'ch2_storage_s',
    x: 825,
    y: 735,
    w: 170,
    h: 96,
    kind: 'stilt_hut',
    label: 'জাল ও মালামাল ঘর',
    roofColor: '#49473a',
    hasLitWindow: false,
  },
  { id: 'ch2_crate_jetty_n', x: 1142, y: 696, w: 42, h: 32, kind: 'crate' },
  { id: 'ch2_crate_post', x: 1320, y: 185, w: 42, h: 32, kind: 'crate' },
];

const CH2_CIRCLE_OBSTACLES: CircleObstacle[] = [
  { id: 'ch2_banyan', x: 415, y: 205, r: 24, canopyR: 92, kind: 'banyan_tree' },
  { id: 'ch2_tree_1', x: 120, y: 390, r: 18, canopyR: 58, kind: 'tree' },
  { id: 'ch2_tree_2', x: 645, y: 180, r: 18, canopyR: 56, kind: 'tree' },
  { id: 'ch2_tree_3', x: 1385, y: 150, r: 18, canopyR: 58, kind: 'tree' },
  { id: 'ch2_tree_4', x: 150, y: 905, r: 18, canopyR: 58, kind: 'tree' },
  { id: 'ch2_tree_5', x: 1300, y: 405, r: 18, canopyR: 56, kind: 'tree' },
  { id: 'ch2_lantern_1', x: 346, y: 270, r: 6, kind: 'lantern_post' },
  { id: 'ch2_lantern_2', x: 648, y: 472, r: 6, kind: 'lantern_post' },
  { id: 'ch2_lantern_3', x: 702, y: 516, r: 6, kind: 'lantern_post' },
  { id: 'ch2_lantern_4', x: 782, y: 672, r: 6, kind: 'lantern_post' },
  { id: 'ch2_lantern_5', x: 1218, y: 242, r: 6, kind: 'lantern_post' },
  { id: 'ch2_lantern_6', x: 1212, y: 734, r: 6, kind: 'lantern_post' },
  { id: 'ch2_lantern_7', x: 1392, y: 734, r: 6, kind: 'lantern_post' },
];

const CH2_COVER_ZONES: CoverZone[] = [
  { id: 'ch2_golpata_nw', x: 540, y: 270, r: 62, kind: 'golpata', label: 'গোলপাতা ঝাড়ের আড়াল' },
  { id: 'ch2_golpata_bridge_n', x: 855, y: 410, r: 68, kind: 'golpata', label: 'সাঁকোর পাড়ে গোলপাতা' },
  { id: 'ch2_golpata_ne', x: 1020, y: 345, r: 64, kind: 'golpata', label: 'গোলপাতা ঝাড়ের আড়াল' },
  { id: 'ch2_golpata_east', x: 1210, y: 415, r: 58, kind: 'golpata', label: 'খাড়ির ধারের গোলপাতা' },
  { id: 'ch2_golpata_bridge_s', x: 605, y: 765, r: 66, kind: 'golpata', label: 'গোলপাতা ঝাড়ের আড়াল' },
  { id: 'ch2_golpata_jetty', x: 1082, y: 718, r: 68, kind: 'golpata', label: 'জেটির গোলপাতা আড়াল' },
  { id: 'ch2_hay_sw', x: 515, y: 865, r: 46, kind: 'haystack', label: 'খড়ের স্তূপের আড়াল' },
  { id: 'ch2_boat_cover', x: 1045, y: 816, r: 44, kind: 'boat_cover', label: 'উল্টানো নৌকার আড়াল' },
];

const CH2_LANTERNS: LanternLight[] = [
  { x: 346, y: 270, radius: 190, color: 'rgba(255, 224, 152, 0.28)', flickerPhase: 0.6 },
  { x: 552, y: 465, radius: 205, color: 'rgba(255, 208, 128, 0.30)', flickerPhase: 2.1 },
  { x: 742, y: 590, radius: 190, color: 'rgba(255, 220, 145, 0.26)', flickerPhase: 1.3 },
  { x: 1218, y: 242, radius: 185, color: 'rgba(130, 222, 220, 0.25)', flickerPhase: 1.7 },
  { x: 1212, y: 734, radius: 195, color: 'rgba(255, 214, 134, 0.32)', flickerPhase: 0.8 },
  { x: 1392, y: 734, radius: 175, color: 'rgba(255, 204, 118, 0.30)', flickerPhase: 3.9 },
];

const CHAPTER_2: ChapterConfig = {
  id: 2,
  codeLabel: 'অধ্যায় ২',
  title: 'সুন্দরবন ও উপকূলীয় খাল',
  regionLabel: 'খুলনা ও বরিশাল উপকূল',
  waterLabel: 'দক্ষিণ-পূর্ব খাল ↘',
  moodLabel: 'কুয়াশাচ্ছন্ন ভোর',
  weather: 'dawn_mist',
  waterMode: 'sundarban_creek',
  isWaterPoint: isCh2WaterPoint,
  getWaterProximity: (x, y) => {
    const dEast = Math.max(0, getCh2EastShoreX(y) - x);
    const dSouth = Math.max(0, getCh2SouthShoreY(x) - y);
    const dCreek = Math.max(0, Math.abs(y - getCh2CreekCenterY(x)) - CH2_CREEK_HALF_WIDTH);
    const nearest = Math.min(dEast, dSouth, dCreek);
    return Math.max(0, Math.min(1, 1 - nearest / 520));
  },
  getShoreX: getCh2EastShoreX,
  bridges: CH2_BRIDGES,
  boatAngle: -0.14,
  pierRect: { x: 1190, y: 742, w: 225, h: 74 },
  boatHome: { x: 1456, y: 778 },
  meetingPoint: { x: 1318, y: 778 },
  rafiSpawn: { x: 220, y: 210 },
  friendName: 'তানভীর',
  mentorName: 'ফজলু মাঝি',
  policeName: 'এসআই নাসির',
  courierName: 'কাদের শেখ',
  photoTimestamp: 'প্রমাণ #০২ · সুন্দরবন খাল জেটি · ভোর ০৫:৪৮',
  photoCaption: 'ভোরের কুয়াশায় কাঠের সাঁকোর ওপারে দক্ষিণ-পূর্ব জেটিতে কাদের ও ট্রলার মাঝির গোপন লেনদেন।',
  toastStart: 'উত্তর-পশ্চিমে খুঁটির ঘরের পাশে ফজলু মাঝির কাছে যান',
  toastRestart: 'নতুনভাবে শুরু হয়েছে — কাঠের সাঁকো পেরিয়ে গোলপাতা ঝাড়ে লুকিয়ে থাকুন',
  toastAfterBriefing: 'কাদেরকে অনুসরণ করে কাঠের সাঁকো পেরিয়ে দক্ষিণ-পূর্ব জেটিতে যান',
  toastMeeting: 'ভোরের ট্রলার লেনদেন চলছে! গোলপাতা ঝাড় থেকে ছবি তুলুন (E)',
  toastAllEvidence: 'সব প্রমাণ পাওয়া গেছে! ফজলু মাঝি বা উত্তর-পূর্ব নৌ-পুলিশ পোস্টে ফিরুন',
  toastNeedPhoto: '২টি সূত্র পাওয়া গেছে! এখন দক্ষিণ-পূর্ব জেটিতে ছবি তুলুন (E)',
  toastCameraHint: 'কাঠের সাঁকো পেরিয়ে দক্ষিণ-পূর্ব জেটির গোলপাতা ঝাড় থেকে ছবি তুলুন (E)',
  toastWaitMeeting: 'কাদের ট্রলার মাঝির সাথে দেখা করলেই E চেপে ছবি তুলুন',
  coverStealthTip: 'গোলপাতা ঝাড়, খড়ের স্তূপ বা উল্টানো নৌকার আড়ালে লুকিয়ে থাকুন।',
  palette: {
    bgOuter: '#12211e',
    groundStart: '#1f3630',
    groundMid: '#254239',
    groundEnd: '#1a2f29',
    grassTones: ['#203a32', '#28493d', '#193028', '#2d5244'],
    pathOuter: 'rgba(62, 58, 42, 0.72)',
    pathMain: '#695c44',
    pathCenter: 'rgba(162, 148, 114, 0.28)',
    shoreSand: '#5d553e',
    shoreWet: '#304940',
    waterNear: '#27595a',
    waterMid: '#1d4448',
    waterDeep: '#122c31',
    waterReflectTop: 'rgba(244, 214, 152, 0.10)',
    waterReflectMid: 'rgba(134, 210, 198, 0.12)',
    rippleColor: 'rgba(202, 232, 226, 0.24)',
    pierWood: '#594633',
    pierBeam: '#3f3021',
    pierPlankLine: '#2e2318',
    minimapGround: '#1a2e28',
    minimapWater: '#1e4a4c',
    vignetteTint: 'rgba(16, 28, 28, 0.46)',
  },
  dirtPaths: CH2_DIRT_PATHS,
  rectObstacles: CH2_RECT_OBSTACLES,
  circleObstacles: CH2_CIRCLE_OBSTACLES,
  coverZones: CH2_COVER_ZONES,
  lanternLights: CH2_LANTERNS,
  worldLabels: [
    { text: 'খুঁটির বসতি', x: 240, y: 66 },
    { text: 'নৌ-পুলিশ পোস্ট', x: 1190, y: 98 },
    { text: 'মাঝিদের টং', x: 548, y: 398 },
    { text: 'কাঠের সাঁকো', x: 742, y: 484 },
    { text: 'দক্ষিণ-পূর্ব ট্রলার জেটি', x: 1300, y: 716 },
    { text: 'উপকূলীয় খাল', x: 1620, y: 520 },
  ],
  createStaticNpcs: () => [
    {
      id: 'headmaster',
      name: 'ফজলু মাঝি',
      roleLabel: 'স্থানীয় বনরক্ষী ও মুরুব্বি',
      x: 315,
      y: 290,
      angle: Math.PI * 0.85,
      shirtColor: '#e0d6bf',
      bottomColor: '#2e4a42',
    },
    {
      id: 'police',
      name: 'এসআই নাসির',
      roleLabel: 'নৌ-পুলিশ পোস্ট',
      x: 1190,
      y: 275,
      angle: Math.PI * 0.5,
      shirtColor: '#2f5d6b',
      bottomColor: '#1b353e',
    },
    {
      id: 'boatman',
      name: 'ট্রলার মাঝি',
      roleLabel: 'অজ্ঞাত মাঝি',
      x: 1396,
      y: 778,
      angle: Math.PI,
      shirtColor: '#5e4f3e',
      bottomColor: '#253835',
    },
  ],
  createSuspects: () => [
    {
      id: 'courier',
      name: 'কাদের শেখ',
      roleLabel: 'সন্দেহভাজন বাহক',
      x: 560,
      y: 525,
      angle: 0,
      speed: 78,
      walkPhase: 0,
      waypointIndex: 1,
      pauseTimer: 0,
      isMeeting: false,
      visionRange: 215,
      visionHalfAngle: 0.46,
      shirtColor: '#6d392d',
      lungiColor: '#223a36',
      hairColor: '#171514',
      hasGamcha: true,
      alertLevel: 0,
      waypoints: [
        { x: 560, y: 525, pauseDuration: 2.2, lookAngle: 0.1 },
        { x: 742, y: 492, pauseDuration: 0.4, lookAngle: Math.PI * 0.5 },
        { x: 742, y: 690, pauseDuration: 0.5, lookAngle: 0 },
        { x: 985, y: 668, pauseDuration: 0.6, lookAngle: 0.2 },
        { x: 1140, y: 765, pauseDuration: 0.4, lookAngle: 0 },
        { x: 1308, y: 778, pauseDuration: 16.0, isMeeting: true, lookAngle: 0 },
        { x: 1140, y: 742, pauseDuration: 0.4, lookAngle: Math.PI },
        { x: 985, y: 658, pauseDuration: 0.5, lookAngle: Math.PI },
        { x: 742, y: 690, pauseDuration: 0.4, lookAngle: -Math.PI * 0.5 },
        { x: 742, y: 492, pauseDuration: 0.5, lookAngle: Math.PI },
      ],
    },
    {
      id: 'lookout',
      name: 'হারুন',
      roleLabel: 'পাহারাদার',
      x: 895,
      y: 295,
      angle: 0,
      speed: 65,
      walkPhase: 1.1,
      waypointIndex: 1,
      pauseTimer: 0,
      isMeeting: false,
      visionRange: 195,
      visionHalfAngle: 0.44,
      shirtColor: '#364d3e',
      lungiColor: '#2f2924',
      hairColor: '#171514',
      hasGamcha: false,
      alertLevel: 0,
      waypoints: [
        { x: 895, y: 295, pauseDuration: 2.0, lookAngle: Math.PI * 0.2 },
        { x: 1135, y: 365, pauseDuration: 2.2, lookAngle: Math.PI * 0.6 },
        { x: 1020, y: 445, pauseDuration: 2.0, lookAngle: Math.PI },
        { x: 825, y: 430, pauseDuration: 1.8, lookAngle: -Math.PI * 0.4 },
      ],
    },
  ],
  createClues: () => [
    {
      id: 'clue_sundarban_log',
      title: 'মাঝিদের টংয়ের পেছনে পাওয়া খালের হিসাব',
      locationLabel: 'মাঝিদের টংয়ের উত্তর গলি',
      quote: '“ভোরের জোয়ার নামতেই কাঠের সাঁকোর ওপারের জেটিতে ট্রলার থামবে। উপকূলের তরুণদের কাজের কথা বলে প্যাকেট পৌঁছে দেওয়ার দায়িত্ব কাদেরের।”',
      summary: 'চক্রটি ভোরের জোয়ার ও কাজের প্রলোভন দেখিয়ে উপকূলীয় কিশোরদের ব্যবহার করছে।',
      x: 540,
      y: 356,
      collected: false,
    },
    {
      id: 'clue_sundarban_net',
      title: 'জাল ঘরের পাশে ভেজা চিরকুট',
      locationLabel: 'সাঁকো পেরিয়ে জাল ঘরের পশ্চিমে',
      quote: '“মংলা ঘাটের চালান আজই খুলনার পথে যাবে। তানভীরকে ভোর পাঁচটায় দক্ষিণ-পূর্ব জেটির বাঁকে আসতে বলা হয়েছে।”',
      summary: 'তানভীর নামের এক কিশোরকে এই পাচার পথে ভুল বুঝিয়ে ডাকা হয়েছিল।',
      x: 758,
      y: 795,
      collected: false,
    },
  ],
  missionLabels: {
    [MissionStep.TALK_HEADMASTER]: {
      stepNum: 'ধাপ ১/৩',
      title: 'ফজলু মাঝির সাথে কথা বলুন',
      detail: 'উত্তর-পশ্চিম বসতিতে Space চেপে দায়িত্ব নিন',
    },
    [MissionStep.TAIL_AND_PHOTO]: {
      stepNum: 'ধাপ ২/৩',
      title: 'দক্ষিণ-পূর্ব জেটির ছবি তুলুন',
      detail: 'কাঠের সাঁকো পেরিয়ে গোলপাতা ঝাড় থেকে E চাপুন',
    },
    [MissionStep.COLLECT_CLUES]: {
      stepNum: 'ধাপ ৩/৩',
      title: '২টি উপকূলীয় সূত্র সংগ্রহ করুন',
      detail: 'টং ও জাল ঘরের পাশে Space চেপে সংগ্রহ করুন',
    },
    [MissionStep.REPORT_BACK]: {
      stepNum: 'চূড়ান্ত ধাপ',
      title: 'প্রমাণ জমা দিন',
      detail: 'ফজলু মাঝি অথবা নৌ-পুলিশ পোস্টে Space চাপুন',
    },
    [MissionStep.COMPLETED]: {
      stepNum: 'সম্পন্ন',
      title: 'অধ্যায় ২ সমাপ্ত',
      detail: 'উপকূলীয় খালের রুট ও তানভীরের উদ্ধার সম্পন্ন',
    },
  },
  briefingLines: [
    {
      speaker: 'ফজলু মাঝি',
      role: 'বনরক্ষী ও মুরুব্বি',
      character: 'headmaster',
      text: 'ভোরের কুয়াশা কাটতে না কাটতেই এলে, রাফি। এলাকার কিশোর তানভীর কয়েকদিন ধরে কাজের খোঁজে অচেনা লোকদের সাথে খালপাড়ে যাচ্ছে।',
    },
    {
      speaker: 'ফজলু মাঝি',
      role: 'বনরক্ষী ও মুরুব্বি',
      character: 'headmaster',
      text: 'মাঝিদের টংয়ের পাশে কাঠের সাঁকো পেরিয়ে দক্ষিণ-পূর্ব জেটিতে আজ ভোরবেলা গোপন চালান নামবে। কোনো ঝগড়া না করে সত্যিটা সামনে আনতে হবে।',
    },
    {
      speaker: 'রাফি',
      role: 'নীরব প্রহরী',
      character: 'rafi',
      text: 'মেঘনা পাড়ে আমরা প্রমাণ দিয়ে সাব্বিরকে বাঁচাতে পেরেছি, চাচা। এখানেও গোলপাতার আড়ালে থেকে আমি ছবি ও তথ্য তুলে আনব।',
    },
    {
      speaker: 'ফজলু মাঝি',
      role: 'বনরক্ষী ও মুরুব্বি',
      character: 'headmaster',
      text: 'সাবধানে থেকো! কাদের সাঁকো পেরিয়ে জেটিতে ট্রলার মাঝির সাথে দেখা করবে। E চেপে ছবি আর Space চেপে ২টি সূত্র নিয়ে আমার বা উত্তর-পূর্বে এসআই নাসিরের কাছে এসো।',
    },
  ],
  reminderLines: [
    {
      speaker: 'ফজলু মাঝি',
      role: 'বনরক্ষী ও মুরুব্বি',
      character: 'headmaster',
      text: 'কুয়াশা ঘন হচ্ছে—Shift চেপে ধীরে চলো, কাঠের সাঁকো পেরিয়ে গোলপাতা ঝাড়ে লুকিয়ে E চেপে জেটির ছবি তোলো ও Space চেপে ২টি সূত্র সংগ্রহ করো।',
    },
  ],
  victoryLines: [
    {
      speaker: 'এসআই নাসির',
      role: 'নৌ-পুলিশ পোস্ট',
      character: 'police',
      text: 'অসাধারণ কাজ, রাফি! এই ছবি আর ভোরের হিসাব পেয়ে আমরা উপকূলীয় খালের পাচার পথটা এখনই নজরদারিতে আনতে পারব।',
    },
    {
      speaker: 'ফজলু মাঝি',
      role: 'বনরক্ষী ও মুরুব্বি',
      character: 'headmaster',
      text: 'তানভীরকে খালের বাঁকে পাওয়া গেছে। ছেলেটা খুব ভয় পেয়েছে—এখন তুমি বলো, রাফি, ওর পাশে আমরা কীভাবে দাঁড়াব?',
    },
  ],
  defaultTrust: 40,
  defaultOutcomeTitle: 'উপকূলীয় খাল নিরাপদ হলো',
  defaultOutcomeSummary: 'সুন্দরবন অঞ্চলের গোপন পাচার পথটি শনাক্ত হয়েছে এবং তানভীর নিরাপদ আশ্রয়ে আছে।',
  defaultAwarenessMessage:
    'সহজ আয়ের প্রলোভনে কিশোরদের বিভ্রান্ত হতে দেবেন না। পরিবার ও সমাজের পাশে দাঁড়ানোই সবচেয়ে বড় প্রতিরোধ।',
  rescueChoice: {
    friendName: 'তানভীর',
    promptTitle: 'তানভীরের জন্য আপনার সিদ্ধান্ত',
    promptText:
      'তানভীর ভয়ে কাঁপছে এবং ভুল করে এই চক্রে জড়িয়ে পড়ায় অনুতপ্ত। প্রমাণ জমা দেওয়ার পর আপনি কীভাবে তানভীরকে সাহায্য করবেন?',
    options: [
      {
        id: 'family_counseling',
        title: 'পরিবার ও কাউন্সেলিংয়ের মাধ্যমে সহায়তা',
        subtitle: '+৪০ মানুষের আস্থা · সহমর্মী পুনর্বাসন',
        description:
          'তানভীরের বাবা-মা, ফজলু মাঝি ও একজন কাউন্সেলরের সাথে মিলে তাকে নতুন জীবন ও নিরাপদ কাজের পথ দেখিয়ে দিন।',
        trustDelta: 40,
        outcomeTitle: 'মানুষের আস্থা বেড়েছে · তানভীর ফিরছে নতুন জীবনে',
        outcomeSummary:
          'রাফির সহমর্মী সিদ্ধান্তে তানভীরের পরিবার তাকে বুকে টেনে নিয়েছে। নৌ-পুলিশ পাচারকারীদের বিরুদ্ধে ব্যবস্থা নিচ্ছে, আর তানভীর কাউন্সেলিং ও বৃত্তিমূলক প্রশিক্ষণের মাধ্যমে আবারও স্বপ্ন দেখছে।',
        awarenessMessage:
          'ভুল পথে পা বাড়ানো কিশোরদের শাস্তি নয়—পরিবারের ভালোবাসা, বিশ্বস্ত অভিভাবক ও সঠিক কাউন্সেলিং-ই তাদের ফিরিয়ে আনার সবচেয়ে বড় শক্তি।',
      },
      {
        id: 'authority_only',
        title: 'কেবল কর্তৃপক্ষকে দ্রুত অবহিত করা',
        subtitle: '+২০ মানুষের আস্থা · দ্রুত আইনি পদক্ষেপ',
        description:
          'তানভীর ও পাচারকারীদের সব তথ্য শুধু নৌ-পুলিশের হাতে দিয়ে দ্রুত খালের পথ বন্ধ করার ব্যবস্থা নিন।',
        trustDelta: 20,
        outcomeTitle: 'পাচার পথ বন্ধ হয়েছে · আইনি সহায়তা চলছে',
        outcomeSummary:
          'দ্রুত তথ্যের কারণে উপকূলীয় খালের চালানটি থামানো গেছে। তবে তানভীরের মনে ভয় কাটতে সময় লাগবে—তাই এসআই নাসির পরে তার পরিবারের সাথেও কথা বলার উদ্যোগ নিয়েছেন।',
        awarenessMessage:
          'আইনি পদক্ষেপ চক্র থামাতে জরুরি, তবে পাশাপাশি পরিবার ও বন্ধুদের আন্তরিক সহায়তা পেলে একজন তরুণ আরও দ্রুত স্বাভাবিক জীবনে ফিরতে পারে।',
      },
    ],
  },
  sceneIds: ['sundarban_canal', 'golpata_dock'],
  titleCamCenter: { x: 860, y: 540 },
  soundMood: 'dawn_mangrove',
};

// ---------------------------------------------------------------------------
// Chapter 3: Sylhet Terraced Tea Hills & Sprawling Northern Haor
// Completely flipped orientation: Haor fills North / Top-Right!
// ---------------------------------------------------------------------------
export function getCh3HaorShoreY(x: number): number {
  return 215 + (x / 1840) * 245 + Math.sin(x * 0.005) * 26;
}

export function isCh3WaterPoint(_x: number, y: number): boolean {
  return y < getCh3HaorShoreY(_x);
}

const CH3_DIRT_PATHS: Array<{ points: Vec2[]; width: number }> = [
  // Winding red-earth path from SW workers' quarters through Jalil Chacha up to NE stone jetty
  {
    width: 62,
    points: [
      { x: 230, y: 900 },
      { x: 430, y: 890 },
      { x: 595, y: 865 },
      { x: 825, y: 830 },
      { x: 1095, y: 745 },
      { x: 1245, y: 635 },
      { x: 1250, y: 400 },
    ],
  },
  // Path curving from central terrace NW to Haor Police Camp
  {
    width: 54,
    points: [
      { x: 595, y: 865 },
      { x: 350, y: 660 },
      { x: 260, y: 495 },
    ],
  },
  // Upper lakeside ridge connecting NW Police Camp to NE Stone Jetty
  {
    width: 50,
    points: [
      { x: 260, y: 495 },
      { x: 545, y: 425 },
      { x: 895, y: 425 },
      { x: 1245, y: 425 },
    ],
  },
  // SE hillside bend from Tea Estate Shop up to Stone Godown & Jetty
  {
    width: 54,
    points: [
      { x: 1340, y: 760 },
      { x: 1418, y: 620 },
      { x: 1260, y: 485 },
    ],
  },
  // Alley between terraced tea rows for Clue 1
  {
    width: 40,
    points: [
      { x: 825, y: 830 },
      { x: 1010, y: 745 },
      { x: 1095, y: 640 },
    ],
  },
];

const CH3_RECT_OBSTACLES: RectObstacle[] = [
  {
    id: 'ch3_police_post',
    x: 155,
    y: 340,
    w: 210,
    h: 108,
    kind: 'police_outpost',
    label: 'হাওর পুলিশ ক্যাম্প',
    roofColor: '#2c4156',
    hasLitWindow: true,
  },
  {
    id: 'ch3_bungalow_sw',
    x: 92,
    y: 958,
    w: 198,
    h: 102,
    kind: 'tea_bungalow',
    label: 'শ্রমিক আবাসন',
    roofColor: '#4b4546',
    hasLitWindow: true,
  },
  {
    id: 'ch3_bungalow_mid',
    x: 765,
    y: 520,
    w: 190,
    h: 102,
    kind: 'tea_bungalow',
    label: 'বাগান অফিস বাংলো',
    roofColor: '#4c3e3e',
    hasLitWindow: true,
  },
  {
    id: 'ch3_tea_stall',
    x: 1385,
    y: 825,
    w: 172,
    h: 74,
    kind: 'tea_stall',
    label: 'বাগান মোড়ের দোকান',
    roofColor: '#3f5348',
    hasLitWindow: true,
  },
  { id: 'ch3_bench_1', x: 1396, y: 908, w: 56, h: 16, kind: 'bench' },
  { id: 'ch3_bench_2', x: 1478, y: 908, w: 56, h: 16, kind: 'bench' },
  {
    id: 'ch3_storage_godown',
    x: 1535,
    y: 590,
    w: 172,
    h: 102,
    kind: 'hut',
    label: 'পাথর ও চায়ের গুদাম',
    roofColor: '#40484c',
    hasLitWindow: false,
  },
  { id: 'ch3_crate_jetty', x: 1300, y: 416, w: 42, h: 32, kind: 'crate' },
  { id: 'ch3_crate_sw', x: 320, y: 968, w: 42, h: 32, kind: 'crate' },
];

const CH3_CIRCLE_OBSTACLES: CircleObstacle[] = [
  // Tall tea-estate shade trees (ছায়াবৃক্ষ)
  { id: 'ch3_banyan', x: 535, y: 812, r: 26, canopyR: 98, kind: 'banyan_tree' },
  { id: 'ch3_shade_1', x: 375, y: 790, r: 19, canopyR: 62, kind: 'tree' },
  { id: 'ch3_shade_2', x: 695, y: 425, r: 18, canopyR: 60, kind: 'tree' },
  { id: 'ch3_shade_3', x: 1650, y: 855, r: 19, canopyR: 64, kind: 'tree' },
  { id: 'ch3_shade_4', x: 760, y: 965, r: 18, canopyR: 58, kind: 'tree' },
  { id: 'ch3_shade_5', x: 1120, y: 960, r: 18, canopyR: 56, kind: 'tree' },
  // Lantern posts
  { id: 'ch3_lantern_1', x: 582, y: 842, r: 6, kind: 'lantern_post' },
  { id: 'ch3_lantern_2', x: 260, y: 458, r: 6, kind: 'lantern_post' },
  { id: 'ch3_lantern_3', x: 1470, y: 812, r: 6, kind: 'lantern_post' },
  { id: 'ch3_lantern_4', x: 1204, y: 392, r: 6, kind: 'lantern_post' },
  { id: 'ch3_lantern_5', x: 1296, y: 232, r: 6, kind: 'lantern_post' },
  { id: 'ch3_lantern_6', x: 1510, y: 695, r: 6, kind: 'lantern_post' },
];

const CH3_COVER_ZONES: CoverZone[] = [
  { id: 'ch3_tea_sw', x: 435, y: 715, r: 72, kind: 'tea_row', label: 'টিলার চা-গাছের সারি' },
  { id: 'ch3_tea_sc', x: 685, y: 715, r: 72, kind: 'tea_row', label: 'চা-গাছের সারির আড়াল' },
  { id: 'ch3_tea_mid_w', x: 515, y: 525, r: 68, kind: 'tea_row', label: 'সবুজ চা-ঝোপের আড়াল' },
  { id: 'ch3_tea_mid_e', x: 982, y: 622, r: 70, kind: 'tea_row', label: 'চা-গাছের সারির আড়াল' },
  { id: 'ch3_tea_jetty_w', x: 1112, y: 478, r: 72, kind: 'tea_row', label: 'জেটির ধারের চা-ঝোপ' },
  { id: 'ch3_tea_jetty_e', x: 1368, y: 510, r: 72, kind: 'tea_row', label: 'টিলার চা-গাছের আড়াল' },
  { id: 'ch3_tea_se', x: 1225, y: 792, r: 66, kind: 'tea_row', label: 'চা-গাছের সারির আড়াল' },
  { id: 'ch3_tea_s', x: 895, y: 928, r: 64, kind: 'tea_row', label: 'সবুজ চা-ঝোপের আড়াল' },
];

const CH3_LANTERNS: LanternLight[] = [
  { x: 582, y: 842, radius: 195, color: 'rgba(255, 200, 118, 0.34)', flickerPhase: 0.3 },
  { x: 260, y: 458, radius: 185, color: 'rgba(128, 198, 255, 0.28)', flickerPhase: 1.6 },
  { x: 1470, y: 812, radius: 210, color: 'rgba(255, 190, 98, 0.36)', flickerPhase: 2.2 },
  { x: 1204, y: 392, radius: 205, color: 'rgba(255, 196, 108, 0.38)', flickerPhase: 0.9 },
  { x: 1296, y: 232, radius: 185, color: 'rgba(255, 186, 92, 0.34)', flickerPhase: 4.1 },
  { x: 1510, y: 695, radius: 165, color: 'rgba(255, 194, 102, 0.28)', flickerPhase: 5.2 },
  { x: 860, y: 622, radius: 145, color: 'rgba(255, 206, 128, 0.22)', flickerPhase: 1.4 },
];

const CHAPTER_3: ChapterConfig = {
  id: 3,
  codeLabel: 'অধ্যায় ৩',
  title: 'সিলেটের হাওর ও চা-বাগান',
  regionLabel: 'সিলেট ও হাওর অঞ্চল',
  waterLabel: 'উত্তর হাওর ↑',
  moodLabel: 'বৃষ্টিভেজা সন্ধ্যা',
  weather: 'rainy_haor',
  waterMode: 'sylhet_haor',
  isWaterPoint: isCh3WaterPoint,
  getWaterProximity: (x, y) => {
    const dHaor = Math.max(0, y - getCh3HaorShoreY(x));
    return Math.max(0, Math.min(1, 1 - dHaor / 680));
  },
  getShoreX: () => WORLD_WIDTH,
  bridges: [],
  boatAngle: Math.PI / 2,
  pierRect: { x: 1212, y: 215, w: 76, h: 195 },
  boatHome: { x: 1250, y: 170 },
  meetingPoint: { x: 1250, y: 295 },
  rafiSpawn: { x: 230, y: 900 },
  friendName: 'নাহিদ',
  mentorName: 'জলিল চাচা',
  policeName: 'ওসি ফারুক',
  courierName: 'রফিক মিয়া',
  photoTimestamp: 'প্রমাণ #০৩ · উত্তর হাওর পাথর জেটি · সন্ধ্যা ০৬:১৯',
  photoCaption: 'বৃষ্টিস্নাত উত্তর হাওরের পাথরের জেটিতে রফিক ও হাওর মাঝির গোপন পার্সেল বিনিময়।',
  toastStart: 'দক্ষিণ-মধ্য টিলায় ছায়াবৃক্ষের নিচে জলিল চাচার কাছে যান',
  toastRestart: 'নতুনভাবে শুরু হয়েছে — চা-গাছের সারিতে লুকিয়ে উত্তর-পূর্বে এগোন',
  toastAfterBriefing: 'রফিককে অনুসরণ করে উত্তর-পূর্ব হাওরের পাথরের জেটিতে যান',
  toastMeeting: 'হাওর জেটিতে লেনদেন চলছে! চা-গাছের আড়াল থেকে ছবি তুলুন (E)',
  toastAllEvidence: 'সব প্রমাণ সংগ্রহ হয়েছে! জলিল চাচা বা উত্তর-পশ্চিম পুলিশ ক্যাম্পে ফিরুন',
  toastNeedPhoto: '২টি সূত্র সংগ্রহ সম্পন্ন! এখন হাওর জেটির ছবি তুলুন (E)',
  toastCameraHint: 'উত্তর-পূর্ব হাওরের পাথরের জেটির কাছের চা-ঝোপ থেকে ছবি তুলুন (E)',
  toastWaitMeeting: 'রফিক মাঝির সাথে দেখা করলে সাথে সাথে E চেপে ছবি তুলুন',
  coverStealthTip: 'টিলার সবুজ চা-গাছের সারিতে লুকিয়ে থাকুন।',
  palette: {
    bgOuter: '#0e1918',
    groundStart: '#172e28',
    groundMid: '#214236',
    groundEnd: '#142a22',
    grassTones: ['#1b372e', '#234739', '#142922', '#295240'],
    pathOuter: 'rgba(66, 48, 38, 0.72)',
    pathMain: '#6e5242',
    pathCenter: 'rgba(156, 128, 112, 0.30)',
    shoreSand: '#4f5a55',
    shoreWet: '#2b4046',
    waterNear: '#27485c',
    waterMid: '#1b354a',
    waterDeep: '#102133',
    waterReflectTop: 'rgba(156, 200, 232, 0.10)',
    waterReflectMid: 'rgba(251, 191, 36, 0.11)',
    rippleColor: 'rgba(196, 224, 240, 0.28)',
    pierWood: '#5c6064',
    pierBeam: '#3d4145',
    pierPlankLine: '#2d3136',
    minimapGround: '#162c25',
    minimapWater: '#1c384e',
    vignetteTint: 'rgba(8, 16, 24, 0.56)',
  },
  dirtPaths: CH3_DIRT_PATHS,
  rectObstacles: CH3_RECT_OBSTACLES,
  circleObstacles: CH3_CIRCLE_OBSTACLES,
  coverZones: CH3_COVER_ZONES,
  lanternLights: CH3_LANTERNS,
  worldLabels: [
    { text: 'বিস্তীর্ণ হাওর ও হিজল-করচ', x: 760, y: 155 },
    { text: 'হাওর পুলিশ ক্যাম্প', x: 260, y: 324 },
    { text: 'পাথরের জেটি', x: 1345, y: 265 },
    { text: 'টিলার ছায়াতলা', x: 560, y: 745 },
    { text: 'শ্রমিক আবাসন', x: 190, y: 942 },
    { text: 'বাগান মোড়', x: 1470, y: 806 },
  ],
  createStaticNpcs: () => [
    {
      id: 'headmaster',
      name: 'জলিল চাচা',
      roleLabel: 'চা-বাগানের প্রবীণ সর্দার',
      x: 595,
      y: 865,
      angle: Math.PI * 0.9,
      shirtColor: '#dcd5c7',
      bottomColor: '#2c3d3f',
    },
    {
      id: 'police',
      name: 'ওসি ফারুক',
      roleLabel: 'হাওর পুলিশ ক্যাম্প',
      x: 260,
      y: 495,
      angle: Math.PI * 0.5,
      shirtColor: '#2f5373',
      bottomColor: '#1c2f42',
    },
    {
      id: 'boatman',
      name: 'হাওর মাঝি',
      roleLabel: 'অজ্ঞাত মাঝি',
      x: 1250,
      y: 230,
      angle: Math.PI * 0.5,
      shirtColor: '#56595a',
      bottomColor: '#243440',
    },
  ],
  createSuspects: () => [
    {
      id: 'courier',
      name: 'রফিক মিয়া',
      roleLabel: 'সন্দেহভাজন বাহক',
      x: 1340,
      y: 760,
      angle: -Math.PI * 0.6,
      speed: 78,
      walkPhase: 0,
      waypointIndex: 1,
      pauseTimer: 0,
      isMeeting: false,
      visionRange: 210,
      visionHalfAngle: 0.46,
      shirtColor: '#6d303c',
      lungiColor: '#25323e',
      hairColor: '#171514',
      hasGamcha: true,
      alertLevel: 0,
      waypoints: [
        { x: 1340, y: 760, pauseDuration: 2.4, lookAngle: -Math.PI * 0.5 },
        { x: 1235, y: 665, pauseDuration: 0.5, lookAngle: -Math.PI * 0.4 },
        { x: 1250, y: 485, pauseDuration: 0.5, lookAngle: -Math.PI * 0.5 },
        { x: 1250, y: 302, pauseDuration: 16.0, isMeeting: true, lookAngle: -Math.PI * 0.5 },
        { x: 1250, y: 485, pauseDuration: 0.5, lookAngle: Math.PI * 0.3 },
        { x: 1418, y: 620, pauseDuration: 0.8, lookAngle: Math.PI * 0.6 },
      ],
    },
    {
      id: 'lookout',
      name: 'সেলিম',
      roleLabel: 'পাহারাদার',
      x: 620,
      y: 655,
      angle: 0,
      speed: 68,
      walkPhase: 1.5,
      waypointIndex: 1,
      pauseTimer: 0,
      isMeeting: false,
      visionRange: 198,
      visionHalfAngle: 0.44,
      shirtColor: '#36494c',
      lungiColor: '#2b2f36',
      hairColor: '#171514',
      hasGamcha: false,
      alertLevel: 0,
      waypoints: [
        { x: 620, y: 655, pauseDuration: 1.8, lookAngle: 0 },
        { x: 1030, y: 655, pauseDuration: 2.0, lookAngle: -Math.PI * 0.5 },
        { x: 1030, y: 445, pauseDuration: 2.0, lookAngle: Math.PI },
        { x: 620, y: 445, pauseDuration: 1.8, lookAngle: Math.PI * 0.5 },
      ],
    },
  ],
  createClues: () => [
    {
      id: 'clue_sylhet_slip',
      title: 'চা-বাগানের টিলার গলিতে বৃষ্টিভেজা চিরকুট',
      locationLabel: 'মাঝখানের চা-বাগানের গলি',
      quote: '“বৃষ্টি নামলে উত্তর হাওরের পাথরের জেটিতে কেউ থাকে না। চা-বাগানের ছাত্র নাহিদকে দিয়ে টিলার বাংলোর পাশে খামটা পৌঁছে দিতে হবে।”',
      summary: 'চক্রটি বৃষ্টির সন্ধ্যাকে আড়াল হিসেবে ব্যবহার করে স্কুল-কলেজগামী নাহিদকে ফাঁদে ফেলছে।',
      x: 1010,
      y: 745,
      collected: false,
    },
    {
      id: 'clue_sylhet_ledger',
      title: 'পাথর গুদামের পাশে পড়ে থাকা রসিদ খাতা',
      locationLabel: 'পূর্ব টিলার পাথর ও চায়ের গুদাম',
      quote: '“হাওরের ওপার থেকে আসা চালান আজ রাতেই বড় শহরে পাঠানো হবে। পাথরের জেটির লণ্ঠনের আলো দুইবার নিভলে নৌকা ছাড়বে।”',
      summary: 'সিলেটের হাওর রুটটি সরাসরি বিভাগীয় শহরের বড় সরবরাহ পথের সাথে যুক্ত।',
      x: 1475,
      y: 650,
      collected: false,
    },
  ],
  missionLabels: {
    [MissionStep.TALK_HEADMASTER]: {
      stepNum: 'ধাপ ১/৩',
      title: 'জলিল চাচার সাথে কথা বলুন',
      detail: 'দক্ষিণ-মধ্য টিলার ছায়াতলায় Space চাপুন',
    },
    [MissionStep.TAIL_AND_PHOTO]: {
      stepNum: 'ধাপ ২/৩',
      title: 'উত্তর হাওর জেটির ছবি তুলুন',
      detail: 'চা-গাছের সারিতে লুকিয়ে জেটিতে E চাপুন',
    },
    [MissionStep.COLLECT_CLUES]: {
      stepNum: 'ধাপ ৩/৩',
      title: '২টি চা-বাগানের সূত্র সংগ্রহ করুন',
      detail: 'টিলার গলি ও পাথর গুদামে Space চাপুন',
    },
    [MissionStep.REPORT_BACK]: {
      stepNum: 'চূড়ান্ত ধাপ',
      title: 'প্রমাণ জমা দিন',
      detail: 'জলিল চাচা বা পুলিশ ক্যাম্পে Space চাপুন',
    },
    [MissionStep.COMPLETED]: {
      stepNum: 'সম্পন্ন',
      title: 'অধ্যায় ৩ সমাপ্ত',
      detail: 'হাওরের রুট বন্ধ ও নাহিদের পাশে দাঁড়ানো সম্পন্ন',
    },
  },
  briefingLines: [
    {
      speaker: 'জলিল চাচা',
      role: 'চা-বাগানের প্রবীণ সর্দার',
      character: 'headmaster',
      text: 'বৃষ্টির সন্ধ্যায় আসার জন্য ধন্যবাদ, রাফি। আমাদের বাগানের মেধাবী ছাত্র নাহিদ কয়েকদিন ধরে চুপচাপ হয়ে গেছে—রফিক ওকে প্রায়ই হাওরের দিকে ডাকে।',
    },
    {
      speaker: 'জলিল চাচা',
      role: 'চা-বাগানের প্রবীণ সর্দার',
      character: 'headmaster',
      text: 'ওরা শান্ত চা-বাগানের টিলা আর উত্তরের বিস্তীর্ণ হাওর ব্যবহার করে তরুণদের ভুল পথে টানছে। আমাদের নীরবে প্রমাণ সংগ্রহ করে সব বন্ধ করতে হবে।',
    },
    {
      speaker: 'রাফি',
      role: 'নীরব প্রহরী',
      character: 'rafi',
      text: 'চাচা, আমি প্রস্তুত। সবুজ চা-গাছের সারিতে লুকিয়ে থাকলে বৃষ্টির ভেতর ওরা আমাকে দেখতে পাবে না। আমি ছবি আর সূত্র তুলে আনব।',
    },
    {
      speaker: 'জলিল চাচা',
      role: 'চা-বাগানের প্রবীণ সর্দার',
      character: 'headmaster',
      text: 'ভালো থেকো বাবা! উত্তর-পূর্বের পাথরের জেটিতে রফিক ও হাওর মাঝির দেখা হলে E চেপে ছবি তোলো, তারপর ২টি সূত্র Space চেপে নিয়ে আমার বা উত্তর-পশ্চিমে ওসি ফারুকের কাছে এসো।',
    },
  ],
  reminderLines: [
    {
      speaker: 'জলিল চাচা',
      role: 'চা-বাগানের প্রবীণ সর্দার',
      character: 'headmaster',
      text: 'বৃষ্টি বাড়ছে—Shift চেপে ধীরে টিলা বেয়ে এগোও, চা-গাছের সারিতে লুকিয়ে E চেপে উত্তর হাওর জেটির ছবি তোলো ও Space চেপে ২টি সূত্র সংগ্রহ করো।',
    },
  ],
  victoryLines: [
    {
      speaker: 'ওসি ফারুক',
      role: 'হাওর পুলিশ ক্যাম্প',
      character: 'police',
      text: 'চমৎকার বুদ্ধি ও সাহস দেখিয়েছ, রাফি! এই প্রমাণ থেকে আমরা হাওর হয়ে শহরের দিকে যাওয়া বড় রুটটি শনাক্ত করতে পেরেছি।',
    },
    {
      speaker: 'জলিল চাচা',
      role: 'চা-বাগানের প্রবীণ সর্দার',
      character: 'headmaster',
      text: 'নাহিদ আজ বাগান মোড়ে একা বসে ছিল। রাফি, এবার তুমি বলো—নাহিদকে স্বাভাবিক জীবনে ফেরাতে আমরা কী পদক্ষেপ নেব?',
    },
  ],
  defaultTrust: 40,
  defaultOutcomeTitle: 'হাওর ও চা-বাগান নিরাপদ হয়েছে',
  defaultOutcomeSummary: 'সিলেট অঞ্চলের পাচার রুটটি শনাক্ত হয়েছে এবং নাহিদ নিরাপদে তার পরিবারের কাছে ফিরছে।',
  defaultAwarenessMessage:
    'সঠিক সময়ে বন্ধুর পাশে দাঁড়ানো এবং বিশ্বস্ত বড়দের সাথে কথা বললে বড় বিপদ থেকেও নিরাপদে ফিরে আসা যায়।',
  rescueChoice: {
    friendName: 'নাহিদ',
    promptTitle: 'নাহিদের জন্য আপনার সিদ্ধান্ত',
    promptText:
      'বৃষ্টিভেজা সন্ধ্যায় নাহিদ নিজের ভুল বুঝতে পেরেছে, কিন্তু পরিবার ও বাগানের মানুষের সামনে দাঁড়াতে সে খুব লজ্জা ও ভয় পাচ্ছে। আপনি কী করবেন?',
    options: [
      {
        id: 'family_counseling',
        title: 'পরিবার, শিক্ষক ও কাউন্সেলিংয়ের সহায়তা',
        subtitle: '+৪০ মানুষের আস্থা · সহানুভূতিশীল প্রত্যাবর্তন',
        description:
          'জলিল চাচা ও নাহিদের পরিবারের সাথে খোলাখুলি কথা বলে তাকে কাউন্সেলিং ও পড়াশোনায় ফেরার নিরাপদ পরিবেশ তৈরি করুন।',
        trustDelta: 40,
        outcomeTitle: 'মানুষের আস্থা বেড়েছে · নাহিদ আবার ফিরছে কলেজে',
        outcomeSummary:
          'পরিবার ও বাগানের সবার সহমর্মিতায় নাহিদ ভয় কাটিয়ে উঠেছে। পুলিশ ক্যাম্প শহরের মূল রুটটিও বন্ধ করার প্রস্তুতি নিচ্ছে, আর নাহিদ আবারও পড়াশোনায় মন দিয়েছে।',
        awarenessMessage:
          'কিশোরদের ভয় বা লজ্জার কারণে একঘরে না করে ভালোবাসা, পরিবার ও কাউন্সেলিংয়ের মাধ্যমে পাশে দাঁড়ালেই গড়ে ওঠে নিরাপদ সমাজ।',
      },
      {
        id: 'authority_only',
        title: 'কেবল পুলিশ ক্যাম্পে তথ্য ও সুরক্ষা জমা',
        subtitle: '+২০ মানুষের আস্থা · দ্রুত নিরাপত্তা ব্যবস্থা',
        description:
          'শুধু পাচারকারীদের রসিদ ও ছবি ক্যাম্পে জমা দিয়ে হাওরের জেটিটি নিরাপদ করার ওপর জোর দিন।',
        trustDelta: 20,
        outcomeTitle: 'হাওরের পথ বন্ধ হয়েছে · তদন্ত এগোচ্ছে',
        outcomeSummary:
          'ওসি ফারুকের নেতৃত্বে হাওর জেটিতে দ্রুত নিরাপত্তা জোরদার হয়েছে। তবে নাহিদের মানসিক ভয় কাটাতে পরে জলিল চাচা তার বাড়িতে গিয়ে পরিবারকে বোঝানোর উদ্যোগ নেবেন।',
        awarenessMessage:
          'প্রশাসনের পাশাপাশি পরিবার ও বন্ধুদের সহানুভূতিই একজন তরুণকে আত্মবিশ্বাসের সাথে ফিরে আসতে সবচেয়ে বেশি সাহায্য করে।',
      },
    ],
  },
  sceneIds: ['sylhet_haor', 'tea_estate_path'],
  titleCamCenter: { x: 960, y: 520 },
  soundMood: 'rainy_haor',
};

export const CHAPTER_CONFIGS: Record<ChapterId, ChapterConfig> = {
  1: CHAPTER_1,
  2: CHAPTER_2,
  3: CHAPTER_3,
};

export { WORLD_HEIGHT, WORLD_WIDTH };
