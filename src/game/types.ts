export type ChapterId = 1 | 2 | 3;

export type WeatherKind = 'dusk_fireflies' | 'dawn_mist' | 'rainy_haor';

export type WaterMode = 'east_river' | 'sundarban_creek' | 'sylhet_haor';

export enum GamePhase {
  TITLE = 'TITLE',
  MAP = 'MAP',
  PLAYING = 'PLAYING',
  DIALOGUE = 'DIALOGUE',
  EVIDENCE_LOG = 'EVIDENCE_LOG',
  RULES = 'RULES',
  CAUGHT = 'CAUGHT',
  RESCUE_CHOICE = 'RESCUE_CHOICE',
  VICTORY = 'VICTORY',
}

export enum MissionStep {
  TALK_HEADMASTER = 'TALK_HEADMASTER',
  TAIL_AND_PHOTO = 'TAIL_AND_PHOTO',
  COLLECT_CLUES = 'COLLECT_CLUES',
  REPORT_BACK = 'REPORT_BACK',
  COMPLETED = 'COMPLETED',
}

export type CharacterVoiceId = 'rafi' | 'headmaster' | 'police' | 'narrator';

export const CHARACTER_PORTRAITS: Record<CharacterVoiceId, string> = {
  rafi: '/src/assets/images/portrait_rafi_1798026664047.jpg',
  headmaster: '/src/assets/images/portrait_headmaster_1798026662447.jpg',
  police: '/src/assets/images/portrait_police_oc_1798026663206.jpg',
  narrator: '/src/assets/images/portrait_narrator_1798026665355.jpg',
};

export function getCharacterTickPitch(character: CharacterVoiceId): number {
  switch (character) {
    case 'rafi':
      return 1.12;
    case 'headmaster':
      return 0.86;
    case 'police':
      return 0.94;
    default:
      return 1.0;
  }
}

export interface Vec2 {
  x: number;
  y: number;
}

export interface BridgeRect {
  x: number;
  y: number;
  w: number;
  h: number;
  orientation: 'horizontal' | 'vertical';
  material?: 'wood' | 'stone';
  label?: string;
}

export interface RectObstacle {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind:
    | 'hut'
    | 'tea_stall'
    | 'police_outpost'
    | 'crate'
    | 'bench'
    | 'pier_rail'
    | 'stilt_hut'
    | 'tea_bungalow';
  label?: string;
  roofColor?: string;
  hasLitWindow?: boolean;
}

export interface CircleObstacle {
  id: string;
  x: number;
  y: number;
  r: number;
  canopyR?: number;
  kind: 'banyan_tree' | 'tree' | 'lantern_post' | 'boat_crate';
}

export interface CoverZone {
  id: string;
  x: number;
  y: number;
  r: number;
  kind: 'bamboo' | 'haystack' | 'boat_cover' | 'golpata' | 'tea_row';
  label: string;
}

export interface LanternLight {
  x: number;
  y: number;
  radius: number;
  color: string;
  flickerPhase: number;
}

export interface Waypoint {
  x: number;
  y: number;
  pauseDuration?: number;
  isMeeting?: boolean;
  lookAngle?: number;
}

export interface SuspectNpc {
  id: 'courier' | 'lookout';
  name: string;
  roleLabel: string;
  x: number;
  y: number;
  angle: number;
  speed: number;
  walkPhase: number;
  waypoints: Waypoint[];
  waypointIndex: number;
  pauseTimer: number;
  isMeeting: boolean;
  visionRange: number;
  visionHalfAngle: number;
  shirtColor: string;
  lungiColor: string;
  hairColor: string;
  hasGamcha?: boolean;
  alertLevel: number;
}

export interface StaticNpc {
  id: 'headmaster' | 'police' | 'boatman';
  name: string;
  roleLabel: string;
  x: number;
  y: number;
  angle: number;
  shirtColor: string;
  bottomColor: string;
}

export interface ClueNote {
  id: string;
  title: string;
  locationLabel: string;
  quote: string;
  summary: string;
  x: number;
  y: number;
  collected: boolean;
}

export interface EvidencePhoto {
  dataUrl: string;
  capturedAtLabel: string;
  caption: string;
}

export interface DialogueLine {
  speaker: string;
  role: string;
  character: CharacterVoiceId;
  text: string;
}

export interface ActiveDialogue {
  id: string;
  lines: DialogueLine[];
  lineIndex: number;
  onCompleteAction: 'start_tail' | 'finish_chapter' | 'hint_only';
}

export interface InteractPrompt {
  id: string;
  label: string;
  keyHint: 'E' | 'Space';
  kind: 'talk' | 'camera' | 'clue' | 'report';
  canExecute: boolean;
}

export interface RescueChoiceOption {
  id: 'family_counseling' | 'authority_only';
  title: string;
  subtitle: string;
  description: string;
  trustDelta: number;
  outcomeTitle: string;
  outcomeSummary: string;
  awarenessMessage: string;
}

export interface ChapterRescueChoice {
  friendName: string;
  promptTitle: string;
  promptText: string;
  options: [RescueChoiceOption, RescueChoiceOption];
}

export interface ChapterProgress {
  completed: boolean;
  bestStealthScore: number;
  bestTimeSeconds: number | null;
  trustEarned: number;
  choiceId: 'family_counseling' | 'authority_only' | 'default' | null;
  savedPhoto: EvidencePhoto | null;
  savedClueIds: string[];
}

export interface HudSnapshot {
  phase: GamePhase;
  activeChapterId: ChapterId;
  missionStep: MissionStep;
  suspicion: number;
  peakSuspicion: number;
  inCover: boolean;
  isSneaking: boolean;
  coverLabel: string;
  cluesCollected: number;
  totalClues: number;
  hasPhoto: boolean;
  meetingActive: boolean;
  inCameraRange: boolean;
  cameraPrompt: InteractPrompt | null;
  inspectPrompt: InteractPrompt | null;
  caughtHint: string;
  toastText: string | null;
  muted: boolean;
  masterVolume: number;
  photo: EvidencePhoto | null;
  clues: ClueNote[];
  elapsedSeconds: number;
}

export interface SavedProgress {
  chapterCompleted: boolean;
  bestStealthScore: number;
  bestTimeSeconds: number | null;
  savedPhoto: EvidencePhoto | null;
  savedClueIds: string[];
  chapters: Record<ChapterId, ChapterProgress>;
  lastChapterId: ChapterId;
  muted: boolean;
  masterVolume: number;
  showTouchControls: boolean;
  timesPlayed: number;
}

export const WORLD_WIDTH = 1840;
export const WORLD_HEIGHT = 1120;

export const MISSION_LABELS: Record<MissionStep, { stepNum: string; title: string; detail: string }> = {
  [MissionStep.TALK_HEADMASTER]: {
    stepNum: 'ধাপ ১/৩',
    title: 'শফিকুল স্যারের সাথে কথা বলুন',
    detail: 'বটগাছের নিচে গিয়ে Space চেপে কথা বলুন',
  },
  [MissionStep.TAIL_AND_PHOTO]: {
    stepNum: 'ধাপ ২/৩',
    title: 'খেয়াঘাটের গোপন সাক্ষাতের ছবি তুলুন',
    detail: 'বাঁশঝাড়ে লুকিয়ে থেকে সাক্ষাতের সময় E চাপুন',
  },
  [MissionStep.COLLECT_CLUES]: {
    stepNum: 'ধাপ ৩/৩',
    title: '২টি গোপন সূত্র সংগ্রহ করুন',
    detail: 'আলোকিত চিরকুট ও খাতার পাশে গিয়ে Space চাপুন',
  },
  [MissionStep.REPORT_BACK]: {
    stepNum: 'চূড়ান্ত ধাপ',
    title: 'প্রমাণ জমা দিন',
    detail: 'শফিকুল স্যার অথবা পুলিশ ফাঁড়িতে Space চাপুন',
  },
  [MissionStep.COMPLETED]: {
    stepNum: 'সম্পন্ন',
    title: 'অধ্যায় ১ সমাপ্ত',
    detail: 'সাব্বিরকে বাঁচানোর প্রথম ধাপ সফল হয়েছে',
  },
};

export const HEADMASTER_BRIEFING_LINES: DialogueLine[] = [
  {
    speaker: 'শফিকুল স্যার',
    role: 'প্রধান শিক্ষক',
    character: 'headmaster',
    text: 'রাফি, ভালো সময়ে এসেছ বাবা। তোমার বন্ধু সাব্বিরকে নিয়ে আমি খুব চিন্তিত—কয়েকদিন ধরে সে সন্ধ্যায় খেয়াঘাটের দিকে যাচ্ছে।',
  },
  {
    speaker: 'শফিকুল স্যার',
    role: 'প্রধান শিক্ষক',
    character: 'headmaster',
    text: 'গ্রামের একটি গোপন চক্র তরুণদের ফাঁদে ফেলার চেষ্টা করছে। আমাদের কোনো ঝুঁকি নেওয়া যাবে না—না কোনো ঝগড়া, না মুখোমুখি তর্ক।',
  },
  {
    speaker: 'রাফি',
    role: 'দশম শ্রেণির ছাত্র',
    character: 'rafi',
    text: 'চিন্তা করবেন না স্যার, আমি সাব্বিরকে একা ছাড়ব না। আমার কাছে ক্যামেরাটা আছে—লুকিয়ে প্রমাণ তুলে আনব।',
  },
  {
    speaker: 'শফিকুল স্যার',
    role: 'প্রধান শিক্ষক',
    character: 'headmaster',
    text: 'সাবধানে যাও! চায়ের দোকানের সামনে থেকে মন্টু সন্ধ্যার পর খেয়াঘাটে মাঝির সাথে দেখা করে। বাঁশঝাড়ে লুকিয়ে E চেপে তার ছবি তোলো, তারপর ২টি গোপন সূত্র Space চেপে নিয়ে আমার বা পুলিশ ফাঁড়িতে এসো।',
  },
];

export const HEADMASTER_REMINDER_LINES: DialogueLine[] = [
  {
    speaker: 'শফিকুল স্যার',
    role: 'প্রধান শিক্ষক',
    character: 'headmaster',
    text: 'সন্ধ্যার অন্ধকার ঘনিয়ে আসছে। Shift চেপে নিঃশব্দে চলো, বাঁশঝাড়ে লুকিয়ে E চেপে ঘাটের ছবি তোলো এবং Space চেপে সূত্র সংগ্রহ করো।',
  },
];

export const REPORT_VICTORY_LINES: DialogueLine[] = [
  {
    speaker: 'ওসি কামাল',
    role: 'পুলিশ ফাঁড়ি',
    character: 'police',
    text: 'দারুণ সাহস আর বুদ্ধিমত্তার পরিচয় দিয়েছ, রাফি! এই ছবি আর দুটি গোপন সূত্র আমাদের চক্রটির পুরো রুট শনাক্ত করতে সাহায্য করবে।',
  },
  {
    speaker: 'শফিকুল স্যার',
    role: 'প্রধান শিক্ষক',
    character: 'headmaster',
    text: 'আজ রাতেই ঘাটের পথটা বন্ধ করে দেওয়া হবে। আর সাব্বিরকে পরিবার ও কাউন্সেলিংয়ের মাধ্যমে আমরা নতুন জীবন ফিরিয়ে দেব।',
  },
  {
    speaker: 'রাফি',
    role: 'নীরব প্রহরী',
    character: 'rafi',
    text: 'সাব্বিরের পাশে থাকতে পারাটাই আমার সবচেয়ে বড় জয়। নীরব থেকেও যে সত্যের পক্ষে লড়া যায়, আজ সেটা বুঝতে পারলাম।',
  },
];

export const CAUGHT_HINTS = {
  visionCone: 'সন্দেহভাজনের লালচে-হলুদ দৃষ্টিসীমা এড়িয়ে চলুন। আড়ালের জায়গা (বাঁশঝাড়, গোলপাতা, চা-গাছ বা নৌকা)-এ দাঁড়ালে তারা আপনাকে দূর থেকে দেখতে পাবে না।',
  closeNoise: 'তাদের খুব কাছ দিয়ে দ্রুত হাঁটলে পায়ের শব্দে তারা পেছনে তাকাতে পারে। Shift চেপে (বা "চুপিচুপি" বাটনে ক্লিক করে) নিঃশব্দে হাঁটুন।',
  general: 'ধৈর্য ধরে সন্দেহভাজন লোকটির যাওয়ার পথ পর্যবেক্ষণ করুন। মিনিম্যাপের হলুদ বিন্দু ও রাফির পাশের তীরচিহ্ন আপনাকে নিরাপদ পথ দেখাবে।',
};

export function toBengaliDigits(value: number | string): string {
  const map: Record<string, string> = {
    '0': '০',
    '1': '১',
    '2': '২',
    '3': '৩',
    '4': '৪',
    '5': '৫',
    '6': '৬',
    '7': '৭',
    '8': '৮',
    '9': '৯',
  };
  return String(value).replace(/[0-9]/g, (ch) => map[ch] ?? ch);
}
