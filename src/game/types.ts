export enum GamePhase {
  TITLE = 'TITLE',
  PLAYING = 'PLAYING',
  DIALOGUE = 'DIALOGUE',
  EVIDENCE_LOG = 'EVIDENCE_LOG',
  CAUGHT = 'CAUGHT',
  VICTORY = 'VICTORY',
}

export enum MissionStep {
  TALK_HEADMASTER = 'TALK_HEADMASTER',
  TAIL_AND_PHOTO = 'TAIL_AND_PHOTO',
  COLLECT_CLUES = 'COLLECT_CLUES',
  REPORT_BACK = 'REPORT_BACK',
  COMPLETED = 'COMPLETED',
}

export interface Vec2 {
  x: number;
  y: number;
}

export interface RectObstacle {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'hut' | 'tea_stall' | 'police_outpost' | 'crate' | 'bench' | 'pier_rail';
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
  kind: 'bamboo' | 'haystack' | 'boat_cover';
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
  alertLevel: number; // 0..1 local visual cue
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
  keyHint: string;
  kind: 'talk' | 'camera' | 'clue' | 'report';
  canExecute: boolean;
}

export interface HudSnapshot {
  phase: GamePhase;
  missionStep: MissionStep;
  suspicion: number; // 0..100
  peakSuspicion: number;
  inCover: boolean;
  isSneaking: boolean;
  coverLabel: string;
  cluesCollected: number;
  totalClues: number;
  hasPhoto: boolean;
  meetingActive: boolean;
  inCameraRange: boolean;
  interactPrompt: InteractPrompt | null;
  caughtHint: string;
  toastText: string | null;
  muted: boolean;
  photo: EvidencePhoto | null;
  clues: ClueNote[];
  elapsedSeconds: number;
}

export interface SavedProgress {
  chapterCompleted: boolean;
  bestStealthScore: number; // 100 - peakSuspicion
  bestTimeSeconds: number | null;
  savedPhoto: EvidencePhoto | null;
  savedClueIds: string[];
  muted: boolean;
  timesPlayed: number;
}

export const WORLD_WIDTH = 1840;
export const WORLD_HEIGHT = 1120;

export const MISSION_LABELS: Record<MissionStep, { stepNum: string; title: string; detail: string }> = {
  [MissionStep.TALK_HEADMASTER]: {
    stepNum: 'ধাপ ১/৩',
    title: 'শফিকুল স্যারের সাথে কথা বলুন',
    detail: 'বটগাছের নিচে প্রধান শিক্ষকের কাছে যান',
  },
  [MissionStep.TAIL_AND_PHOTO]: {
    stepNum: 'ধাপ ২/৩',
    title: 'খেয়াঘাটের গোপন সাক্ষাতের ছবি তুলুন',
    detail: 'বাঁশঝাড়ে লুকিয়ে থেকে মাঝি ও সন্দেহভাজনের ছবি তুলুন',
  },
  [MissionStep.COLLECT_CLUES]: {
    stepNum: 'ধাপ ৩/৩',
    title: '২টি গোপন সূত্র সংগ্রহ করুন',
    detail: 'ঝলমলে আলোর চিহ্ন অনুসরণ করে চিরকুট ও খাতা নিন',
  },
  [MissionStep.REPORT_BACK]: {
    stepNum: 'চূড়ান্ত ধাপ',
    title: 'প্রমাণ জমা দিন',
    detail: 'শফিকুল স্যার অথবা পুলিশ ফাঁড়িতে গিয়ে সব প্রমাণ দিন',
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
    text: 'রাফি, ভালো সময়ে এসেছ বাবা। তোমার বন্ধু সাব্বিরকে নিয়ে আমি খুব চিন্তিত—কয়েকদিন ধরে সে সন্ধ্যায় খেয়াঘাটের দিকে যাচ্ছে।',
  },
  {
    speaker: 'শফিকুল স্যার',
    role: 'প্রধান শিক্ষক',
    text: 'গ্রামের একটি গোপন চক্র তরুণদের ফাঁদে ফেলার চেষ্টা করছে। আমাদের কোনো ঝুঁকি নেওয়া যাবে না—না কোনো ঝগড়া, না মুখোমুখি তর্ক।',
  },
  {
    speaker: 'রাফি',
    role: 'দশম শ্রেণির ছাত্র',
    text: 'চিন্তা করবেন না স্যার, আমি সাব্বিরকে একা ছাড়ব না। আমার কাছে পুরোনো ক্যামেরা ফোনটা আছে—লুকিয়ে প্রমাণ তুলে আনব।',
  },
  {
    speaker: 'শফিকুল স্যার',
    role: 'প্রধান শিক্ষক',
    text: 'সাবধানে যাও! চায়ের দোকানের সামনে থেকে এক সন্দেহভাজন লোক প্রতিদিন সন্ধ্যার পর খেয়াঘাটে মাঝির সাথে দেখা করে। বাঁশঝাড় বা খড়ের গাদায় লুকিয়ে তার ছবি তোলো, তারপর আশপাশের ২টি গোপন সূত্র সংগ্রহ করে আমার বা পুলিশ ফাঁড়িতে ফিরে এসো।',
  },
];

export const HEADMASTER_REMINDER_LINES: DialogueLine[] = [
  {
    speaker: 'শফিকুল স্যার',
    role: 'প্রধান শিক্ষক',
    text: 'সন্ধ্যার অন্ধকার ঘনিয়ে আসছে। Shift চেপে আস্তে চলো, আর বাঁশঝাড়ে লুকিয়ে থেকে ক্যামেরা বাটন (E) দিয়ে ঘাটের ছবি তোলো।',
  },
];

export const REPORT_VICTORY_LINES: DialogueLine[] = [
  {
    speaker: 'শফিকুল স্যার ও ওসি কামাল',
    role: 'বিদ্যালয় ও পুলিশ ফাঁড়ি',
    text: 'দারুণ সাহস আর বুদ্ধিমত্তার পরিচয় দিয়েছ, রাফি! এই ছবি আর দুটি গোপন সূত্র আমাদের চক্রটির পুরো রুট শনাক্ত করতে সাহায্য করবে।',
  },
  {
    speaker: 'ওসি কামাল',
    role: 'পুলিশ ফাঁড়ি',
    text: 'আজ রাতেই আমরা ঘাটে অভিযান চালিয়ে পথটা বন্ধ করে দেব। আর তোমার বন্ধু সাব্বির? তার পরিবারকে সঙ্গে নিয়ে কাউন্সেলিংয়ের মাধ্যমে তাকে নতুন জীবন ফিরিয়ে দেব।',
  },
  {
    speaker: 'রাফি',
    role: 'নীরব প্রহরী',
    text: 'সাব্বিরের পাশে থাকতে পারাটাই আমার সবচেয়ে বড় জয়। নীরব থেকেও যে সত্যের পক্ষে লড়া যায়, আজ সেটা বুঝতে পারলাম।',
  },
];

export const CAUGHT_HINTS = {
  visionCone: 'সন্দেহভাজনের লালচে-হলুদ দৃষ্টিসীমা এড়িয়ে চলুন। বাঁশঝাড়, খড়ের গাদা বা ঘাটের নৌকার আড়ালে দাঁড়ালে তারা আপনাকে দূর থেকে দেখতে পাবে না।',
  closeNoise: 'তাদের খুব কাছ দিয়ে দ্রুত হাঁটলে পায়ের শব্দে তারা পেছনে তাকাতে পারে। Shift চেপে (বা "লুকিয়ে চলুন" বাটনে ট্যাপ করে) নিঃশব্দে হাঁটুন।',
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
