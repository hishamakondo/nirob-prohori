import {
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
  getShoreX: (y: number) => number;
  pierRect: { x: number; y: number; w: number; h: number };
  boatHome: Vec2;
  meetingPoint: Vec2;
  rafiSpawn: Vec2;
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
  /** Position inside the stylized SVG map (viewBox="0 0 420 500") */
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
    teaser: 'ভোরের কুয়াশায় জোয়ারের খাল ধরে চলা পাচার রুট। গোলপাতার ঝাড়ে লুকিয়ে ছবি তুলুন ও কিশোর তানভীরকে ফিরিয়ে আনুন।',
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
    mood: 'বৃষ্টিভেজা হাওর ও চা-বাগান সন্ধ্যা',
    weatherLabel: 'বৃষ্টিসন্ধ্যা',
    friendName: 'নাহিদ',
    teaser: 'ঝিরঝিরে বৃষ্টির ভেতর সবুজ চা-গাছের সারিতে লুকিয়ে হাওরের পাথরের জেটিতে গোপন লেনদেন ক্যামেরাবন্দি করুন।',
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
// Chapter 1: Meghna River Ghat (exact Step 1–3 preserved)
// ---------------------------------------------------------------------------
const CHAPTER_1: ChapterConfig = {
  id: 1,
  codeLabel: 'অধ্যায় ১',
  title: 'মেঘনা পাড়ের খেয়াঘাট',
  regionLabel: 'মেঘনা পাড় · চাঁদপুর',
  waterLabel: 'মেঘনা পাড় →',
  moodLabel: 'উষ্ণ গোধূলি',
  weather: 'dusk_fireflies',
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
  getShoreX: getRiverShoreX,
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
// Chapter 2: Sundarbans & Coastal Canal (Khulna / Barishal — Misty Dawn)
// ---------------------------------------------------------------------------
function getSundarbanShoreX(y: number): number {
  return 1310 + Math.sin(y * 0.0058) * 52 + Math.cos(y * 0.0105) * 18;
}

const CH2_DIRT_PATHS: Array<{ points: Vec2[]; width: number }> = [
  {
    width: 72,
    points: [
      { x: 110, y: 635 },
      { x: 320, y: 628 },
      { x: 545, y: 605 },
      { x: 760, y: 552 },
      { x: 1005, y: 545 },
      { x: 1200, y: 552 },
      { x: 1300, y: 552 },
    ],
  },
  {
    width: 54,
    points: [
      { x: 295, y: 628 },
      { x: 295, y: 445 },
      { x: 300, y: 318 },
    ],
  },
  {
    width: 58,
    points: [
      { x: 300, y: 368 },
      { x: 515, y: 375 },
      { x: 765, y: 382 },
      { x: 995, y: 358 },
      { x: 1150, y: 410 },
      { x: 1210, y: 552 },
    ],
  },
  {
    width: 52,
    points: [
      { x: 765, y: 382 },
      { x: 755, y: 555 },
      { x: 785, y: 785 },
      { x: 1045, y: 768 },
      { x: 1185, y: 645 },
      { x: 1215, y: 556 },
    ],
  },
  {
    width: 44,
    points: [
      { x: 645, y: 352 },
      { x: 685, y: 228 },
      { x: 870, y: 224 },
      { x: 945, y: 332 },
    ],
  },
];

const CH2_RECT_OBSTACLES: RectObstacle[] = [
  {
    id: 'ch2_police_post',
    x: 195,
    y: 162,
    w: 210,
    h: 108,
    kind: 'police_outpost',
    label: 'নৌ-পুলিশ পোস্ট',
    roofColor: '#2c4d54',
    hasLitWindow: true,
  },
  {
    id: 'ch2_stilt_nw',
    x: 485,
    y: 175,
    w: 158,
    h: 96,
    kind: 'stilt_hut',
    label: 'খুঁটির ঘর',
    roofColor: '#4c5b4a',
    hasLitWindow: true,
  },
  {
    id: 'ch2_tea_stall',
    x: 680,
    y: 290,
    w: 168,
    h: 72,
    kind: 'tea_stall',
    label: 'মাঝিদের টং',
    roofColor: '#4b5b49',
    hasLitWindow: true,
  },
  {
    id: 'ch2_stilt_north',
    x: 965,
    y: 132,
    w: 165,
    h: 100,
    kind: 'stilt_hut',
    label: 'মাছের আড়ত',
    roofColor: '#574e3d',
    hasLitWindow: true,
  },
  {
    id: 'ch2_stilt_sw',
    x: 480,
    y: 860,
    w: 176,
    h: 105,
    kind: 'stilt_hut',
    label: 'জেলে কুটির',
    roofColor: '#4b5444',
    hasLitWindow: true,
  },
  {
    id: 'ch2_storage',
    x: 930,
    y: 845,
    w: 172,
    h: 102,
    kind: 'stilt_hut',
    label: 'জাল ও মালামাল ঘর',
    roofColor: '#49473a',
    hasLitWindow: false,
  },
  { id: 'ch2_bench_1', x: 690, y: 376, w: 58, h: 18, kind: 'bench' },
  { id: 'ch2_bench_2', x: 780, y: 376, w: 58, h: 18, kind: 'bench' },
  { id: 'ch2_crate_n', x: 1228, y: 468, w: 42, h: 34, kind: 'crate' },
  { id: 'ch2_crate_s', x: 1236, y: 618, w: 46, h: 36, kind: 'crate' },
];

const CH2_CIRCLE_OBSTACLES: CircleObstacle[] = [
  { id: 'ch2_banyan', x: 288, y: 536, r: 28, canopyR: 112, kind: 'banyan_tree' },
  { id: 'ch2_tree_1', x: 132, y: 420, r: 18, canopyR: 58, kind: 'tree' },
  { id: 'ch2_tree_2', x: 145, y: 905, r: 19, canopyR: 64, kind: 'tree' },
  { id: 'ch2_tree_3', x: 420, y: 468, r: 16, canopyR: 50, kind: 'tree' },
  { id: 'ch2_tree_4', x: 1190, y: 195, r: 18, canopyR: 60, kind: 'tree' },
  { id: 'ch2_tree_5', x: 1185, y: 935, r: 20, canopyR: 62, kind: 'tree' },
  { id: 'ch2_tree_6', x: 805, y: 988, r: 18, canopyR: 56, kind: 'tree' },
  { id: 'ch2_lantern_1', x: 356, y: 575, r: 6, kind: 'lantern_post' },
  { id: 'ch2_lantern_2', x: 410, y: 292, r: 6, kind: 'lantern_post' },
  { id: 'ch2_lantern_3', x: 858, y: 356, r: 6, kind: 'lantern_post' },
  { id: 'ch2_lantern_4', x: 1292, y: 504, r: 6, kind: 'lantern_post' },
  { id: 'ch2_lantern_5', x: 1445, y: 506, r: 6, kind: 'lantern_post' },
  { id: 'ch2_lantern_6', x: 912, y: 838, r: 6, kind: 'lantern_post' },
];

const CH2_COVER_ZONES: CoverZone[] = [
  { id: 'ch2_golpata_w', x: 615, y: 515, r: 72, kind: 'golpata', label: 'গোলপাতা ঝাড়ের আড়াল' },
  { id: 'ch2_golpata_m', x: 935, y: 435, r: 74, kind: 'golpata', label: 'গোলপাতা ঝাড়ের আড়াল' },
  { id: 'ch2_golpata_gn', x: 1175, y: 434, r: 74, kind: 'golpata', label: 'খালপাড়ের গোলপাতা' },
  { id: 'ch2_golpata_gs', x: 1152, y: 725, r: 76, kind: 'golpata', label: 'গোলপাতা ঝাড়ের আড়াল' },
  { id: 'ch2_hay_1', x: 445, y: 700, r: 50, kind: 'haystack', label: 'খড়ের স্তূপের আড়াল' },
  { id: 'ch2_golpata_s', x: 835, y: 682, r: 54, kind: 'golpata', label: 'ম্যানগ্রোভ ঝোপের আড়াল' },
  { id: 'ch2_boat_cover', x: 1244, y: 700, r: 56, kind: 'boat_cover', label: 'উল্টানো নৌকার আড়াল' },
];

const CH2_LANTERNS: LanternLight[] = [
  { x: 356, y: 575, radius: 195, color: 'rgba(255, 224, 152, 0.28)', flickerPhase: 0.6 },
  { x: 410, y: 292, radius: 165, color: 'rgba(130, 222, 220, 0.22)', flickerPhase: 1.5 },
  { x: 765, y: 360, radius: 205, color: 'rgba(255, 208, 128, 0.30)', flickerPhase: 2.1 },
  { x: 1292, y: 504, radius: 190, color: 'rgba(255, 214, 134, 0.30)', flickerPhase: 0.8 },
  { x: 1445, y: 506, radius: 165, color: 'rgba(255, 204, 118, 0.28)', flickerPhase: 3.9 },
  { x: 912, y: 838, radius: 160, color: 'rgba(255, 210, 128, 0.24)', flickerPhase: 4.5 },
];

const CHAPTER_2: ChapterConfig = {
  id: 2,
  codeLabel: 'অধ্যায় ২',
  title: 'সুন্দরবন ও উপকূলীয় খাল',
  regionLabel: 'খুলনা ও বরিশাল উপকূল',
  waterLabel: 'উপকূলীয় খাল →',
  moodLabel: 'কুয়াশাচ্ছন্ন ভোর',
  weather: 'dawn_mist',
  friendName: 'তানভীর',
  mentorName: 'ফজলু মাঝি',
  policeName: 'এসআই নাসির',
  courierName: 'কাদের শেখ',
  photoTimestamp: 'প্রমাণ #০২ · সুন্দরবন খাল · ভোর ০৫:৪৮',
  photoCaption: 'ভোরের কুয়াশায় উপকূলীয় কাঠের জেটিতে কাদের ও অজ্ঞাত ট্রলার মাঝির গোপন লেনদেন।',
  toastStart: 'খুঁটির গাছের নিচে ফজলু মাঝির কাছে যান',
  toastRestart: 'নতুনভাবে শুরু হয়েছে — গোলপাতা ঝাড়ের আড়াল ব্যবহার করুন',
  toastAfterBriefing: 'কাদেরকে নিঃশব্দে অনুসরণ করে খালের জেটিতে যান',
  toastMeeting: 'ভোরের লেনদেন চলছে! গোলপাতা ঝাড় থেকে ছবি তুলুন (E)',
  toastAllEvidence: 'সব প্রমাণ সংগ্রহ হয়েছে! ফজলু মাঝি বা নৌ-পুলিশ পোস্টে ফিরুন',
  toastNeedPhoto: '২টি সূত্র পাওয়া গেছে! এখন জেটির সাক্ষাতের ছবি তুলুন (E)',
  toastCameraHint: 'খালপাড়ের গোলপাতা ঝাড় বা নৌকার আড়ালে গিয়ে ছবি তুলুন (E)',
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
    shoreSand: '#67614c',
    shoreWet: '#35504a',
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
  getShoreX: getSundarbanShoreX,
  pierRect: { x: 1275, y: 515, w: 195, h: 74 },
  boatHome: { x: 1510, y: 552 },
  meetingPoint: { x: 1365, y: 552 },
  rafiSpawn: { x: 215, y: 690 },
  dirtPaths: CH2_DIRT_PATHS,
  rectObstacles: CH2_RECT_OBSTACLES,
  circleObstacles: CH2_CIRCLE_OBSTACLES,
  coverZones: CH2_COVER_ZONES,
  lanternLights: CH2_LANTERNS,
  worldLabels: [
    { text: 'বটতলা ঘাট', x: 288, y: 408 },
    { text: 'নৌ-পুলিশ পোস্ট', x: 300, y: 145 },
    { text: 'মাঝিদের টং', x: 764, y: 270 },
    { text: 'কাঠের জেটি', x: 1385, y: 484 },
    { text: 'উপকূলীয় খাল', x: 1625, y: 310 },
  ],
  createStaticNpcs: () => [
    {
      id: 'headmaster',
      name: 'ফজলু মাঝি',
      roleLabel: 'স্থানীয় বনরক্ষী ও মুরুব্বি',
      x: 332,
      y: 616,
      angle: Math.PI * 0.85,
      shirtColor: '#e0d6bf',
      bottomColor: '#2e4a42',
    },
    {
      id: 'police',
      name: 'এসআই নাসির',
      roleLabel: 'নৌ-পুলিশ পোস্ট',
      x: 300,
      y: 318,
      angle: Math.PI * 0.5,
      shirtColor: '#2f5d6b',
      bottomColor: '#1b353e',
    },
    {
      id: 'boatman',
      name: 'ট্রলার মাঝি',
      roleLabel: 'অজ্ঞাত মাঝি',
      x: 1445,
      y: 555,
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
      x: 765,
      y: 418,
      angle: Math.PI * 0.5,
      speed: 74,
      walkPhase: 0,
      waypointIndex: 1,
      pauseTimer: 0,
      isMeeting: false,
      visionRange: 215,
      visionHalfAngle: 0.47,
      shirtColor: '#6d392d',
      lungiColor: '#223a36',
      hairColor: '#171514',
      hasGamcha: true,
      alertLevel: 0,
      waypoints: [
        { x: 765, y: 418, pauseDuration: 3.0, lookAngle: Math.PI * 0.45 },
        { x: 945, y: 515, pauseDuration: 1.0, lookAngle: 0.1 },
        { x: 1155, y: 552, pauseDuration: 0.6, lookAngle: 0 },
        { x: 1360, y: 552, pauseDuration: 16.0, isMeeting: true, lookAngle: 0 },
        { x: 1155, y: 505, pauseDuration: 0.5, lookAngle: Math.PI },
        { x: 1005, y: 392, pauseDuration: 1.5, lookAngle: Math.PI * 0.8 },
      ],
    },
    {
      id: 'lookout',
      name: 'হারুন',
      roleLabel: 'পাহারাদার',
      x: 755,
      y: 745,
      angle: 0,
      speed: 65,
      walkPhase: 1.1,
      waypointIndex: 1,
      pauseTimer: 0,
      isMeeting: false,
      visionRange: 200,
      visionHalfAngle: 0.46,
      shirtColor: '#364d3e',
      lungiColor: '#2f2924',
      hairColor: '#171514',
      hasGamcha: false,
      alertLevel: 0,
      waypoints: [
        { x: 755, y: 748, pauseDuration: 2.0, lookAngle: Math.PI * 0.1 },
        { x: 1035, y: 748, pauseDuration: 2.4, lookAngle: Math.PI * 0.5 },
        { x: 1010, y: 572, pauseDuration: 2.0, lookAngle: Math.PI },
        { x: 750, y: 552, pauseDuration: 1.8, lookAngle: Math.PI * 0.65 },
      ],
    },
  ],
  createClues: () => [
    {
      id: 'clue_sundarban_log',
      title: 'মাঝিদের টংয়ের পেছনে পাওয়া খালের হিসাব',
      locationLabel: 'মাঝিদের টংয়ের উত্তর গলি',
      quote: '“ভোরের জোয়ার নামতেই বড় গোলপাতা ঘাটে ট্রলার থামবে। উপকূলের তরুণদের কাজের কথা বলে প্যাকেট পৌঁছে দেওয়ার দায়িত্ব কাদেরের।”',
      summary: 'চক্রটি ভোরের জোয়ার ও কাজের প্রলোভন দেখিয়ে উপকূলীয় কিশোরদের ব্যবহার করছে।',
      x: 830,
      y: 222,
      collected: false,
    },
    {
      id: 'clue_sundarban_net',
      title: 'জাল ও মালামাল ঘরের পাশে ভেজা চিরকুট',
      locationLabel: 'দক্ষিণ জেলে কুটিরের ওদিকে',
      quote: '“মংলা ঘাটের চালান আজই খুলনার পথে যাবে। তানভীরকে ভোর পাঁচটায় খালের বাঁকে আসতে বলা হয়েছে।”',
      summary: 'তানভীর নামের এক কিশোরকে এই পাচার পথে ভুল বুঝিয়ে ডাকা হয়েছিল।',
      x: 1040,
      y: 795,
      collected: false,
    },
  ],
  missionLabels: {
    [MissionStep.TALK_HEADMASTER]: {
      stepNum: 'ধাপ ১/৩',
      title: 'ফজলু মাঝির সাথে কথা বলুন',
      detail: 'বটতলায় গিয়ে Space চেপে দায়িত্ব বুঝে নিন',
    },
    [MissionStep.TAIL_AND_PHOTO]: {
      stepNum: 'ধাপ ২/৩',
      title: 'ভোরের ট্রলার সাক্ষাতের ছবি তুলুন',
      detail: 'গোলপাতা ঝাড়ে লুকিয়ে সাক্ষাতের সময় E চাপুন',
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
      text: 'শুনতে পেয়েছি, জোয়ারের খাল দিয়ে আজ ভোরবেলা গোপন কিছু চালান পাচার হবে। কোনো ঝামেলা না করে আমাদের সত্যিটা সামনে আনতে হবে।',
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
      text: 'সাবধানে থেকো! কাদের কিছুক্ষণের মধ্যেই কাঠের জেটিতে ট্রলার মাঝির সাথে দেখা করবে। E চেপে ছবি আর Space চেপে ২টি সূত্র নিয়ে আমার বা এসআই নাসিরের কাছে এসো।',
    },
  ],
  reminderLines: [
    {
      speaker: 'ফজলু মাঝি',
      role: 'বনরক্ষী ও মুরুব্বি',
      character: 'headmaster',
      text: 'কুয়াশা ঘন হচ্ছে—Shift চেপে ধীরে চলো, গোলপাতা ঝাড়ে লুকিয়ে E চেপে জেটির ছবি তোলো এবং Space চেপে ২টি সূত্র সংগ্রহ করো।',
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
  titleCamCenter: { x: 1120, y: 540 },
  soundMood: 'dawn_mangrove',
};

// ---------------------------------------------------------------------------
// Chapter 3: Sylhet Haor & Tea Garden (Rainy Evening)
// ---------------------------------------------------------------------------
function getSylhetShoreX(y: number): number {
  return 1350 + Math.sin(y * 0.0048) * 34 - Math.cos(y * 0.008) * 18;
}

const CH3_DIRT_PATHS: Array<{ points: Vec2[]; width: number }> = [
  {
    width: 70,
    points: [
      { x: 115, y: 642 },
      { x: 335, y: 632 },
      { x: 550, y: 608 },
      { x: 775, y: 558 },
      { x: 1020, y: 562 },
      { x: 1225, y: 566 },
      { x: 1338, y: 566 },
    ],
  },
  {
    width: 56,
    points: [
      { x: 310, y: 632 },
      { x: 310, y: 450 },
      { x: 315, y: 315 },
    ],
  },
  {
    width: 58,
    points: [
      { x: 315, y: 365 },
      { x: 535, y: 382 },
      { x: 785, y: 388 },
      { x: 1025, y: 362 },
      { x: 1185, y: 405 },
      { x: 1235, y: 560 },
    ],
  },
  {
    width: 52,
    points: [
      { x: 780, y: 388 },
      { x: 772, y: 558 },
      { x: 795, y: 785 },
      { x: 1060, y: 775 },
      { x: 1200, y: 660 },
      { x: 1238, y: 566 },
    ],
  },
  {
    width: 44,
    points: [
      { x: 680, y: 358 },
      { x: 710, y: 242 },
      { x: 890, y: 238 },
      { x: 960, y: 345 },
    ],
  },
];

const CH3_RECT_OBSTACLES: RectObstacle[] = [
  {
    id: 'ch3_police_post',
    x: 205,
    y: 160,
    w: 210,
    h: 108,
    kind: 'police_outpost',
    label: 'হাওর পুলিশ ক্যাম্প',
    roofColor: '#2c4156',
    hasLitWindow: true,
  },
  {
    id: 'ch3_bungalow_nw',
    x: 485,
    y: 145,
    w: 195,
    h: 108,
    kind: 'tea_bungalow',
    label: 'টিলা বাংলো',
    roofColor: '#4c3e3e',
    hasLitWindow: true,
  },
  {
    id: 'ch3_tea_stall',
    x: 715,
    y: 305,
    w: 162,
    h: 70,
    kind: 'tea_stall',
    label: 'বাগান মোড়ের দোকান',
    roofColor: '#3f5348',
    hasLitWindow: true,
  },
  {
    id: 'ch3_bungalow_north',
    x: 975,
    y: 125,
    w: 190,
    h: 108,
    kind: 'tea_bungalow',
    label: 'চা-পাতা প্রক্রিয়াকরণ ঘর',
    roofColor: '#445047',
    hasLitWindow: true,
  },
  {
    id: 'ch3_bungalow_sw',
    x: 490,
    y: 865,
    w: 185,
    h: 108,
    kind: 'tea_bungalow',
    label: 'শ্রমিক আবাসন',
    roofColor: '#4b4546',
    hasLitWindow: true,
  },
  {
    id: 'ch3_storage',
    x: 950,
    y: 860,
    w: 185,
    h: 102,
    kind: 'hut',
    label: 'পাথর ও চায়ের গুদাম',
    roofColor: '#40484c',
    hasLitWindow: false,
  },
  { id: 'ch3_bench_1', x: 722, y: 388, w: 56, h: 18, kind: 'bench' },
  { id: 'ch3_bench_2', x: 810, y: 388, w: 56, h: 18, kind: 'bench' },
  { id: 'ch3_crate_n', x: 1265, y: 472, w: 42, h: 34, kind: 'crate' },
  { id: 'ch3_crate_s', x: 1272, y: 625, w: 46, h: 36, kind: 'crate' },
];

const CH3_CIRCLE_OBSTACLES: CircleObstacle[] = [
  { id: 'ch3_banyan', x: 296, y: 545, r: 28, canopyR: 112, kind: 'banyan_tree' },
  { id: 'ch3_tree_1', x: 140, y: 415, r: 18, canopyR: 58, kind: 'tree' },
  { id: 'ch3_tree_2', x: 150, y: 905, r: 20, canopyR: 62, kind: 'tree' },
  { id: 'ch3_tree_3', x: 425, y: 468, r: 16, canopyR: 50, kind: 'tree' },
  { id: 'ch3_tree_4', x: 1230, y: 190, r: 18, canopyR: 58, kind: 'tree' },
  { id: 'ch3_tree_5', x: 1240, y: 935, r: 19, canopyR: 62, kind: 'tree' },
  { id: 'ch3_tree_6', x: 830, y: 990, r: 18, canopyR: 56, kind: 'tree' },
  { id: 'ch3_lantern_1', x: 362, y: 582, r: 6, kind: 'lantern_post' },
  { id: 'ch3_lantern_2', x: 422, y: 292, r: 6, kind: 'lantern_post' },
  { id: 'ch3_lantern_3', x: 890, y: 366, r: 6, kind: 'lantern_post' },
  { id: 'ch3_lantern_4', x: 1330, y: 515, r: 6, kind: 'lantern_post' },
  { id: 'ch3_lantern_5', x: 1478, y: 516, r: 6, kind: 'lantern_post' },
  { id: 'ch3_lantern_6', x: 932, y: 848, r: 6, kind: 'lantern_post' },
];

const CH3_COVER_ZONES: CoverZone[] = [
  { id: 'ch3_tea_w', x: 620, y: 520, r: 72, kind: 'tea_row', label: 'চা-গাছের সারির আড়াল' },
  { id: 'ch3_tea_m', x: 965, y: 425, r: 74, kind: 'tea_row', label: 'চা-গাছের সারির আড়াল' },
  { id: 'ch3_tea_gn', x: 1212, y: 445, r: 76, kind: 'tea_row', label: 'টিলার চা-বাগানের আড়াল' },
  { id: 'ch3_tea_gs', x: 1195, y: 725, r: 76, kind: 'tea_row', label: 'চা-গাছের সারির আড়াল' },
  { id: 'ch3_tea_sw', x: 455, y: 710, r: 52, kind: 'tea_row', label: 'চা-ঝোপের আড়াল' },
  { id: 'ch3_tea_s', x: 835, y: 675, r: 54, kind: 'tea_row', label: 'চা-গাছের সারির আড়াল' },
  { id: 'ch3_tea_n', x: 1120, y: 290, r: 50, kind: 'tea_row', label: 'সবুজ চা-ঝোপের আড়াল' },
  { id: 'ch3_boat_cover', x: 1284, y: 700, r: 54, kind: 'boat_cover', label: 'ভেজা নৌকার আড়াল' },
];

const CH3_LANTERNS: LanternLight[] = [
  { x: 362, y: 582, radius: 195, color: 'rgba(255, 200, 118, 0.34)', flickerPhase: 0.3 },
  { x: 422, y: 292, radius: 175, color: 'rgba(128, 198, 255, 0.28)', flickerPhase: 1.6 },
  { x: 796, y: 368, radius: 215, color: 'rgba(255, 190, 98, 0.36)', flickerPhase: 2.2 },
  { x: 1330, y: 515, radius: 205, color: 'rgba(255, 196, 108, 0.36)', flickerPhase: 0.9 },
  { x: 1478, y: 516, radius: 170, color: 'rgba(255, 186, 92, 0.32)', flickerPhase: 4.1 },
  { x: 932, y: 848, radius: 165, color: 'rgba(255, 194, 102, 0.30)', flickerPhase: 5.2 },
  { x: 580, y: 252, radius: 130, color: 'rgba(255, 206, 128, 0.24)', flickerPhase: 1.4 },
];

const CHAPTER_3: ChapterConfig = {
  id: 3,
  codeLabel: 'অধ্যায় ৩',
  title: 'সিলেটের হাওর ও চা-বাগান',
  regionLabel: 'সিলেট ও হাওর অঞ্চল',
  waterLabel: 'হাওর পাড় →',
  moodLabel: 'বৃষ্টিভেজা সন্ধ্যা',
  weather: 'rainy_haor',
  friendName: 'নাহিদ',
  mentorName: 'জলিল চাচা',
  policeName: 'ওসি ফারুক',
  courierName: 'রফিক মিয়া',
  photoTimestamp: 'প্রমাণ #০৩ · সিলেটের হাওর জেটি · সন্ধ্যা ০৬:১৯',
  photoCaption: 'বৃষ্টিস্নাত হাওরের পাথরের জেটিতে রফিক ও অজ্ঞাত নৌকার মাঝির গোপন পার্সেল বিনিময়।',
  toastStart: 'বটগাছের নিচে জলিল চাচার কাছে যান',
  toastRestart: 'নতুনভাবে শুরু হয়েছে — চা-গাছের সারিতে লুকিয়ে চলুন',
  toastAfterBriefing: 'বৃষ্টির ভেতর রফিককে অনুসরণ করে হাওর জেটিতে যান',
  toastMeeting: 'হাওর জেটিতে লেনদেন চলছে! চা-গাছের আড়াল থেকে ছবি তুলুন (E)',
  toastAllEvidence: 'সব প্রমাণ সংগ্রহ হয়েছে! জলিল চাচা বা পুলিশ ক্যাম্পে ফিরুন',
  toastNeedPhoto: '২টি সূত্র সংগ্রহ সম্পন্ন! এখন হাওর জেটির ছবি তুলুন (E)',
  toastCameraHint: 'হাওর পাড়ের চা-গাছ বা নৌকার আড়ালে গিয়ে ছবি তুলুন (E)',
  toastWaitMeeting: 'রফিক মাঝির সাথে দেখা করলে সাথে সাথে E চেপে ছবি তুলুন',
  coverStealthTip: 'সবুজ চা-গাছের সারি বা ভেজা নৌকার আড়ালে লুকিয়ে থাকুন।',
  palette: {
    bgOuter: '#0e1918',
    groundStart: '#172e28',
    groundMid: '#1f3d33',
    groundEnd: '#152a24',
    grassTones: ['#1b372e', '#234739', '#142922', '#295240'],
    pathOuter: 'rgba(54, 52, 48, 0.78)',
    pathMain: '#5d574d',
    pathCenter: 'rgba(138, 134, 126, 0.30)',
    shoreSand: '#59605d',
    shoreWet: '#2d3f44',
    waterNear: '#274458',
    waterMid: '#1a3247',
    waterDeep: '#102030',
    waterReflectTop: 'rgba(156, 200, 232, 0.08)',
    waterReflectMid: 'rgba(251, 191, 36, 0.12)',
    rippleColor: 'rgba(196, 224, 240, 0.28)',
    pierWood: '#5c6064',
    pierBeam: '#3d4145',
    pierPlankLine: '#2d3136',
    minimapGround: '#162c25',
    minimapWater: '#1c384e',
    vignetteTint: 'rgba(8, 16, 24, 0.56)',
  },
  getShoreX: getSylhetShoreX,
  pierRect: { x: 1315, y: 530, w: 185, h: 72 },
  boatHome: { x: 1540, y: 566 },
  meetingPoint: { x: 1396, y: 566 },
  rafiSpawn: { x: 225, y: 695 },
  dirtPaths: CH3_DIRT_PATHS,
  rectObstacles: CH3_RECT_OBSTACLES,
  circleObstacles: CH3_CIRCLE_OBSTACLES,
  coverZones: CH3_COVER_ZONES,
  lanternLights: CH3_LANTERNS,
  worldLabels: [
    { text: 'টিলার বটতলা', x: 296, y: 416 },
    { text: 'পুলিশ ক্যাম্প', x: 310, y: 142 },
    { text: 'বাগান মোড়', x: 796, y: 286 },
    { text: 'পাথরের জেটি', x: 1418, y: 496 },
    { text: 'বিস্তীর্ণ হাওর', x: 1650, y: 310 },
  ],
  createStaticNpcs: () => [
    {
      id: 'headmaster',
      name: 'জলিল চাচা',
      roleLabel: 'চা-বাগানের প্রবীণ সর্দার',
      x: 342,
      y: 625,
      angle: Math.PI * 0.88,
      shirtColor: '#dcd5c7',
      bottomColor: '#2c3d3f',
    },
    {
      id: 'police',
      name: 'ওসি ফারুক',
      roleLabel: 'হাওর পুলিশ ক্যাম্প',
      x: 315,
      y: 315,
      angle: Math.PI * 0.5,
      shirtColor: '#2f5373',
      bottomColor: '#1c2f42',
    },
    {
      id: 'boatman',
      name: 'হাওর মাঝি',
      roleLabel: 'অজ্ঞাত মাঝি',
      x: 1475,
      y: 568,
      angle: Math.PI,
      shirtColor: '#56595a',
      bottomColor: '#243440',
    },
  ],
  createSuspects: () => [
    {
      id: 'courier',
      name: 'রফিক মিয়া',
      roleLabel: 'সন্দেহভাজন বাহক',
      x: 785,
      y: 422,
      angle: Math.PI * 0.5,
      speed: 76,
      walkPhase: 0,
      waypointIndex: 1,
      pauseTimer: 0,
      isMeeting: false,
      visionRange: 210,
      visionHalfAngle: 0.48,
      shirtColor: '#6d303c',
      lungiColor: '#25323e',
      hairColor: '#171514',
      hasGamcha: true,
      alertLevel: 0,
      waypoints: [
        { x: 785, y: 422, pauseDuration: 3.0, lookAngle: Math.PI * 0.45 },
        { x: 965, y: 525, pauseDuration: 1.0, lookAngle: 0.1 },
        { x: 1185, y: 566, pauseDuration: 0.6, lookAngle: 0 },
        { x: 1388, y: 566, pauseDuration: 16.0, isMeeting: true, lookAngle: 0 },
        { x: 1185, y: 510, pauseDuration: 0.5, lookAngle: Math.PI },
        { x: 1025, y: 398, pauseDuration: 1.4, lookAngle: Math.PI * 0.8 },
      ],
    },
    {
      id: 'lookout',
      name: 'সেলিম',
      roleLabel: 'পাহারাদার',
      x: 775,
      y: 745,
      angle: 0,
      speed: 68,
      walkPhase: 1.5,
      waypointIndex: 1,
      pauseTimer: 0,
      isMeeting: false,
      visionRange: 200,
      visionHalfAngle: 0.46,
      shirtColor: '#36494c',
      lungiColor: '#2b2f36',
      hairColor: '#171514',
      hasGamcha: false,
      alertLevel: 0,
      waypoints: [
        { x: 775, y: 745, pauseDuration: 2.0, lookAngle: Math.PI * 0.1 },
        { x: 1065, y: 750, pauseDuration: 2.4, lookAngle: Math.PI * 0.5 },
        { x: 1035, y: 575, pauseDuration: 2.0, lookAngle: Math.PI },
        { x: 765, y: 560, pauseDuration: 1.8, lookAngle: Math.PI * 0.65 },
      ],
    },
  ],
  createClues: () => [
    {
      id: 'clue_sylhet_slip',
      title: 'বাগান মোড়ের পেছনে বৃষ্টিভেজা চিরকুট',
      locationLabel: 'বাগান মোড়ের দোকানের পেছনে',
      quote: '“বৃষ্টি নামলে হাওরের পাথরের জেটিতে কেউ থাকে না। চা-বাগানের ছাত্র নাহিদকে দিয়ে টিলার বাংলোর পাশে খামটা পৌঁছে দিতে হবে।”',
      summary: 'চক্রটি বৃষ্টির সন্ধ্যাকে আড়াল হিসেবে ব্যবহার করে স্কুল-কলেজগামী নাহিদকে ফাঁদে ফেলছে।',
      x: 855,
      y: 240,
      collected: false,
    },
    {
      id: 'clue_sylhet_ledger',
      title: 'গুদামের পাশে পড়ে থাকা রসিদ খাতা',
      locationLabel: 'দক্ষিণ পাথর ও চায়ের গুদামের কাছে',
      quote: '“হাওরের ওপার থেকে আসা চালান আজ রাতেই বড় শহরে পাঠানো হবে। পাথরের জেটির লণ্ঠনের আলো দুইবার নিভলে নৌকা ছাড়বে।”',
      summary: 'সিলেটের হাওর রুটটি সরাসরি বিভাগীয় শহরের বড় সরবরাহ পথের সাথে যুক্ত।',
      x: 1060,
      y: 800,
      collected: false,
    },
  ],
  missionLabels: {
    [MissionStep.TALK_HEADMASTER]: {
      stepNum: 'ধাপ ১/৩',
      title: 'জলিল চাচার সাথে কথা বলুন',
      detail: 'টিলার বটতলায় গিয়ে Space চেপে দায়িত্ব বুঝে নিন',
    },
    [MissionStep.TAIL_AND_PHOTO]: {
      stepNum: 'ধাপ ২/৩',
      title: 'হাওর জেটির গোপন সাক্ষাতের ছবি তুলুন',
      detail: 'চা-গাছের সারিতে লুকিয়ে সাক্ষাতের সময় E চাপুন',
    },
    [MissionStep.COLLECT_CLUES]: {
      stepNum: 'ধাপ ৩/৩',
      title: '২টি চা-বাগানের সূত্র সংগ্রহ করুন',
      detail: 'বাগান মোড় ও গুদামের পাশে Space চাপুন',
    },
    [MissionStep.REPORT_BACK]: {
      stepNum: 'চূড়ান্ত ধাপ',
      title: 'প্রমাণ জমা দিন',
      detail: 'জলিল চাচা অথবা পুলিশ ক্যাম্পে Space চাপুন',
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
      text: 'এভাবেই ওরা শান্ত বাগান আর হাওরের আড়াল ব্যবহার করে তরুণদের ভুল পথে টানছে। আমাদের নীরবে প্রমাণ সংগ্রহ করে সব বন্ধ করতে হবে।',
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
      text: 'ভালো থেকো বাবা! পাথরের জেটিতে রফিক ও হাওর মাঝির দেখা হলে E চেপে ছবি তোলো, তারপর ২টি সূত্র Space চেপে নিয়ে আমার বা ওসি ফারুকের কাছে এসো।',
    },
  ],
  reminderLines: [
    {
      speaker: 'জলিল চাচা',
      role: 'চা-বাগানের প্রবীণ সর্দার',
      character: 'headmaster',
      text: 'বৃষ্টি বাড়ছে—Shift চেপে ধীরে এগোও, চা-গাছের সারিতে লুকিয়ে E চেপে জেটির ছবি তোলো ও Space চেপে ২টি সূত্র সংগ্রহ করো।',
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
  titleCamCenter: { x: 1140, y: 540 },
  soundMood: 'rainy_haor',
};

export const CHAPTER_CONFIGS: Record<ChapterId, ChapterConfig> = {
  1: CHAPTER_1,
  2: CHAPTER_2,
  3: CHAPTER_3,
};

export { WORLD_HEIGHT, WORLD_WIDTH };
