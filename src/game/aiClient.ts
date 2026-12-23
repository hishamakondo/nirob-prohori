import { CHARACTER_PORTRAITS, ChapterId } from './types';

export type SceneId =
  | 'meghna_ghat'
  | 'bamboo_grove'
  | 'tea_stall_alley'
  | 'sundarban_canal'
  | 'golpata_dock'
  | 'sylhet_haor'
  | 'tea_estate_path';

export type InvestigatorTarget = 'headmaster' | 'tea_owner' | 'police' | 'analyze';

export interface SceneCardMeta {
  id: SceneId;
  chapterId: ChapterId;
  title: string;
  subtitle: string;
  description: string;
}

export interface InvestigatorProfile {
  id: InvestigatorTarget;
  name: string;
  role: string;
  portrait?: string;
  suggestedQuestions: string[];
}

export interface InvestigationReply {
  target: InvestigatorTarget;
  speaker: string;
  answer: string;
  source: 'ai' | 'fallback';
  note?: string;
}

export const SCENE_CARDS: SceneCardMeta[] = [
  {
    id: 'meghna_ghat',
    chapterId: 1,
    title: 'মেঘনা খেয়াঘাট (সন্ধ্যা)',
    subtitle: 'কাঠের জেটি ও বাঁধা নৌকা',
    description: 'কুয়াশাচ্ছন্ন নদীর পাড়ে হ্যারিকেনের আলোয় সন্ধ্যায় গোপন সাক্ষাতের মূল স্থান।',
  },
  {
    id: 'bamboo_grove',
    chapterId: 1,
    title: 'বাঁশঝাড়ের ছায়াপথ',
    subtitle: 'নিরাপদ লুকানোর আড়াল',
    description: 'ঘন বাঁশের পাতার আড়ালে ও জোনাকির আলোয় চোখ এড়িয়ে নজরদারির পথ।',
  },
  {
    id: 'tea_stall_alley',
    chapterId: 1,
    title: 'চায়ের দোকানের গলি',
    subtitle: 'সন্দেহভাজনদের আড্ডা ও সূত্র',
    description: 'টিনের চালের দোকানের পেছনের নির্জন গলি—যেখানে প্রথম হিসাবের কাগজ পাওয়া যায়।',
  },
  {
    id: 'sundarban_canal',
    chapterId: 2,
    title: 'সুন্দরবন উপকূলীয় খাল (ভোর)',
    subtitle: 'কুয়াশা ও জোয়ারের বাঁক',
    description: 'ভোরের সোনালি কুয়াশায় ম্যানগ্রোভ খালের ভেতর দিয়ে চলা গোপন ট্রলার পথ।',
  },
  {
    id: 'golpata_dock',
    chapterId: 2,
    title: 'গোলপাতা ঝাড় ও কাঠের জেটি',
    subtitle: 'ভোরের আড়াল ও নজরদারি',
    description: 'ঘন গোলপাতা পাতার আড়াল থেকে কাঠের জেটির লেনদেন ক্যামেরাবন্দি করার নিরাপদ জায়গা।',
  },
  {
    id: 'sylhet_haor',
    chapterId: 3,
    title: 'সিলেটের হাওর জেটি (বৃষ্টিসন্ধ্যা)',
    subtitle: 'বৃষ্টি ও পাথরের ঘাট',
    description: 'ঝিরঝিরে বৃষ্টির ভেতর লণ্ঠনের আলোয় ঝলমল করা হাওরের পাথরের জেটি।',
  },
  {
    id: 'tea_estate_path',
    chapterId: 3,
    title: 'চা-বাগানের সবুজ সারি',
    subtitle: 'টিলা ও বৃষ্টির আড়াল',
    description: 'সুসজ্জিত চা-গাছের সারির ভেতর দিয়ে বাংলোর পেছনে যাওয়ার শান্ত নিরাপদ পথ।',
  },
];

export const INVESTIGATION_TARGETS_BY_CHAPTER: Record<ChapterId, InvestigatorProfile[]> = {
  1: [
    {
      id: 'headmaster',
      name: 'শফিকুল স্যার',
      role: 'প্রধান শিক্ষক',
      portrait: CHARACTER_PORTRAITS.headmaster,
      suggestedQuestions: [
        'সাব্বিরকে কীভাবে নিরাপদে ফিরিয়ে আনব?',
        'খেয়াঘাটে যাওয়ার সবচেয়ে নিরাপদ পথ কোনটি?',
        'এখন পর্যন্ত পাওয়া সূত্র নিয়ে কী করব?',
      ],
    },
    {
      id: 'tea_owner',
      name: 'করিমন চাচা',
      role: 'চায়ের দোকানদার',
      portrait: CHARACTER_PORTRAITS.narrator,
      suggestedQuestions: [
        'লাল গামছা পরা মন্টু কখন ঘাটের দিকে যায়?',
        'দোকানের পেছনের গলিতে কাউকে দেখেছেন?',
        'সাব্বির আজ সন্ধ্যায় এদিকে এসেছিল?',
      ],
    },
    {
      id: 'police',
      name: 'ওসি কামাল',
      role: 'পুলিশ ফাঁড়ি',
      portrait: CHARACTER_PORTRAITS.police,
      suggestedQuestions: [
        'কী ধরনের প্রমাণ পেলে ব্যবস্থা নেওয়া যাবে?',
        'আমি কীভাবে নিজেকে নিরাপদ রাখব?',
        'চক্রটি ধরা পড়লে সাব্বিরের কী হবে?',
      ],
    },
  ],
  2: [
    {
      id: 'headmaster',
      name: 'ফজলু মাঝি',
      role: 'বনরক্ষী ও মুরুব্বি',
      portrait: CHARACTER_PORTRAITS.headmaster,
      suggestedQuestions: [
        'তানভীরকে কীভাবে নিরাপদে ফিরিয়ে আনব?',
        'গোলপাতা ঝাড়ের কোন দিক দিয়ে জেটিতে যাব?',
        'এখন পর্যন্ত পাওয়া সূত্র কী বলছে?',
      ],
    },
    {
      id: 'tea_owner',
      name: 'মাঝিদের টংওয়ালা',
      role: 'খালপাড়ের দোকান',
      portrait: CHARACTER_PORTRAITS.narrator,
      suggestedQuestions: [
        'কাদের কখন ট্রলারের কাছে যায়?',
        'টংয়ের পেছনে কোনো কাগজ পড়ে থাকতে দেখেছেন?',
        'তানভীর ভোরবেলা এদিকে এসেছিল?',
      ],
    },
    {
      id: 'police',
      name: 'এসআই নাসির',
      role: 'নৌ-পুলিশ পোস্ট',
      portrait: CHARACTER_PORTRAITS.police,
      suggestedQuestions: [
        'উপকূলীয় খালের পথ বন্ধ করতে কী প্রমাণ চাই?',
        'তানভীরের পরিবারকে কীভাবে যুক্ত করব?',
        'আমি কীভাবে নিরাপদ থাকব?',
      ],
    },
  ],
  3: [
    {
      id: 'headmaster',
      name: 'জলিল চাচা',
      role: 'চা-বাগানের সর্দার',
      portrait: CHARACTER_PORTRAITS.headmaster,
      suggestedQuestions: [
        'নাহিদকে কীভাবে ভয়মুক্ত করে ফিরিয়ে আনব?',
        'চা-গাছের সারির আড়াল কীভাবে ব্যবহার করব?',
        'হাওরের পাথরের জেটিতে কী ঘটছে?',
      ],
    },
    {
      id: 'tea_owner',
      name: 'বাগান মোড়ের দোকানদার',
      role: 'দোকানদার',
      portrait: CHARACTER_PORTRAITS.narrator,
      suggestedQuestions: [
        'বৃষ্টিতে রফিক কোন পথে হাওরে যায়?',
        'দোকানের পেছনে কোনো চিরকুট দেখেছেন?',
        'নাহিদ আজ এদিকে এসেছিল?',
      ],
    },
    {
      id: 'police',
      name: 'ওসি ফারুক',
      role: 'হাওর পুলিশ ক্যাম্প',
      portrait: CHARACTER_PORTRAITS.police,
      suggestedQuestions: [
        'এই রুটটি কীভাবে বড় শহরের সাথে যুক্ত?',
        'নাহিদের জন্য কাউন্সেলিং কতটা জরুরি?',
        'কোন প্রমাণ পেলে ব্যবস্থা নেবেন?',
      ],
    },
  ],
};

export const INVESTIGATION_TARGETS: InvestigatorProfile[] = INVESTIGATION_TARGETS_BY_CHAPTER[1];

const DB_NAME = 'nirob_prohori_scene_cache_v1';
const STORE_NAME = 'scene_images';
const LS_META_KEY = 'nirob_prohori_scene_ids_v1';
const memorySceneCache = new Map<SceneId, string>();

function openSceneDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function getCachedSceneImage(sceneId: SceneId): Promise<string | null> {
  const mem = memorySceneCache.get(sceneId);
  if (mem) return mem;

  const db = await openSceneDb();
  if (!db) return null;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(sceneId);
      req.onsuccess = () => {
        const val = typeof req.result === 'string' ? req.result : null;
        if (val) memorySceneCache.set(sceneId, val);
        resolve(val);
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function saveCachedSceneImage(sceneId: SceneId, imageDataUrl: string): Promise<void> {
  memorySceneCache.set(sceneId, imageDataUrl);
  const db = await openSceneDb();
  if (db) {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(imageDataUrl, sceneId);
    } catch {
      // Ignore IndexedDB quota errors
    }
  }
  try {
    const raw = window.localStorage.getItem(LS_META_KEY);
    const list: string[] = raw ? JSON.parse(raw) : [];
    if (!list.includes(sceneId)) {
      list.push(sceneId);
      window.localStorage.setItem(LS_META_KEY, JSON.stringify(list));
    }
  } catch {
    // Ignore localStorage errors
  }
}

export async function generateOrLoadSceneCard(sceneId: SceneId): Promise<{
  imageDataUrl: string | null;
  source: 'cache' | 'ai' | 'fallback';
  message?: string;
}> {
  const cached = await getCachedSceneImage(sceneId);
  if (cached) {
    return { imageDataUrl: cached, source: 'cache' };
  }

  try {
    const res = await fetch('/api/ai/scene', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sceneId }),
    });

    if (res.status === 503) {
      return {
        imageDataUrl: null,
        source: 'fallback',
        message: 'সার্ভার এআই কী না থাকায় আঁকা গ্রামীণ দৃশ্য দেখানো হচ্ছে।',
      };
    }
    if (res.status === 429) {
      return {
        imageDataUrl: null,
        source: 'fallback',
        message: 'এই মুহূর্তে কোটা পূর্ণ—আঁকা গ্রামীণ দৃশ্য দেখানো হচ্ছে।',
      };
    }
    if (!res.ok) {
      return {
        imageDataUrl: null,
        source: 'fallback',
        message: 'নতুন দৃশ্য আঁকা যায়নি—সংরক্ষিত গ্রামীণ দৃশ্য দেখানো হচ্ছে।',
      };
    }

    const data = (await res.json()) as { imageDataUrl?: string };
    if (data.imageDataUrl) {
      await saveCachedSceneImage(sceneId, data.imageDataUrl);
      return { imageDataUrl: data.imageDataUrl, source: 'ai' };
    }
  } catch {
    // Seamless offline fallback
  }

  return {
    imageDataUrl: null,
    source: 'fallback',
    message: 'অফলাইন অবস্থায় আঁকা গ্রামীণ দৃশ্য দেখানো হচ্ছে।',
  };
}

function buildFallbackReply(
  chapterId: ChapterId,
  target: InvestigatorTarget,
  question: string,
  hasPhoto: boolean,
  collectedClueIds: string[]
): InvestigationReply {
  const q = question.toLowerCase();
  const clueCount = collectedClueIds.length;
  const profiles = INVESTIGATION_TARGETS_BY_CHAPTER[chapterId];
  const mentorName = profiles[0].name;
  const policeName = profiles[2].name;

  if (target === 'analyze') {
    if (hasPhoto && clueCount >= 2) {
      return {
        target,
        speaker: 'রাফির তদন্ত নোট',
        source: 'fallback',
        answer: `তিনটি প্রমাণই এখন মিলে গেছে! এখনই ${mentorName} অথবা ${policeName}-এর কাছে সব জমা দিয়ে পরের সিদ্ধান্ত নিন।`,
      };
    }
    if (hasPhoto && clueCount < 2) {
      return {
        target,
        speaker: 'রাফির তদন্ত নোট',
        source: 'fallback',
        answer:
          'ঘাটের সাক্ষাতের ছবি দারুণ প্রমাণ হিসেবে পাওয়া গেছে। এবার বাকি গোপন চিরকুট ও হিসাবগুলো Space চেপে সংগ্রহ করলে পুরো রুটটি পরিষ্কার হয়ে যাবে।',
      };
    }
    if (!hasPhoto && clueCount > 0) {
      return {
        target,
        speaker: 'রাফির তদন্ত নোট',
        source: 'fallback',
        answer:
          'লিখিত সূত্রগুলো গোপন লেনদেনের ইঙ্গিত দিচ্ছে। এবার নিরাপদ আড়ালে লুকিয়ে থেকে সাক্ষাতের সময় E চেপে ছবি তুলে ফেলুন।',
      };
    }
    return {
      target,
      speaker: 'রাফির তদন্ত নোট',
      source: 'fallback',
      answer: `তদন্ত শুরু করতে প্রথমে ${mentorName}-এর সাথে কথা বলুন, তারপর আড়াল নিয়ে সন্দেহভাজনের পিছু নিয়ে ছবি ও ২টি সূত্র সংগ্রহ করুন।`,
    };
  }

  if (chapterId === 2) {
    if (target === 'tea_owner') {
      return {
        target,
        speaker: 'মাঝিদের টংওয়ালা',
        source: 'fallback',
        answer:
          'ভোরের কুয়াশায় কাদের প্রায়ই টংয়ের পেছন দিয়ে কাঠের জেটিতে যায়। Shift চেপে নিঃশব্দে গোলপাতা ঝাড়ের আড়ালে গিয়ে দেখে এসো—কিন্তু সরাসরি সামনে পড়ো না!',
      };
    }
    if (target === 'police') {
      return {
        target,
        speaker: 'এসআই নাসির',
        source: 'fallback',
        answer:
          'খালের ট্রলারের ছবি আর দুটি সূত্র পেলেই আমরা দ্রুত রুটটি বন্ধ করতে পারব। আর তানভীরকে ভয় না দেখিয়ে পরিবার ও কাউন্সেলিংয়ের মাধ্যমে ফেরানোই আমাদের মূল লক্ষ্য।',
      };
    }
    return {
      target,
      speaker: 'ফজলু মাঝি',
      source: 'fallback',
      answer:
        'তানভীর ভালো ছেলে, কিন্তু কাজের প্রলোভনে ভুল পথে জড়াচ্ছে। গোলপাতা ঝাড়ে লুকিয়ে থেকে E চেপে জেটির ছবি আর Space চেপে সূত্রগুলো নিয়ে এসো।',
    };
  }

  if (chapterId === 3) {
    if (target === 'tea_owner') {
      return {
        target,
        speaker: 'বাগান মোড়ের দোকানদার',
        source: 'fallback',
        answer:
          'বৃষ্টি নামলেই রফিক দোকানের পেছনের গলি হয়ে পাথরের জেটিতে যায়। সবুজ চা-গাছের সারির আড়ালে থাকলে ওরা সহজে টের পাবে না।',
      };
    }
    if (target === 'police') {
      return {
        target,
        speaker: 'ওসি ফারুক',
        source: 'fallback',
        answer:
          'এই হাওর রুটটি বড় শহরের নেটওয়ার্কের সাথে যুক্ত। নিরাপদে থেকে ছবি ও রসিদ খাতা সংগ্রহ করে জমা দাও—আর নাহিদের পাশে সবাই মিলে দাঁড়াতে হবে।',
      };
    }
    return {
      target,
      speaker: 'জলিল চাচা',
      source: 'fallback',
      answer:
        'বৃষ্টিভেজা সন্ধ্যায় চা-গাছের সারির আড়ালে থাকলে তুমি নিরাপদ থাকবে। নাহিদকে ভয় থেকে মুক্তি দিতে আমাদের শান্তভাবে প্রমাণ সংগ্রহ করতে হবে।',
    };
  }

  // Chapter 1 default (OC Kamal unified!)
  if (target === 'tea_owner') {
    if (q.includes('সাব্বির')) {
      return {
        target,
        speaker: 'করিমন চাচা',
        source: 'fallback',
        answer:
          'সাব্বির আজ সন্ধ্যায় দুবার এদিক দিয়ে গেছে বাবা, চোখেমুখে বেশ দুশ্চিন্তা ছিল। আমি ওকে চায়ের জন্য ডাকলাম, কিন্তু সে কথা না বলেই নদীর দিকের পথে হেঁটে গেল।',
      };
    }
    if (q.includes('পেছন') || q.includes('গলি') || q.includes('কাগজ')) {
      return {
        target,
        speaker: 'করিমন চাচা',
        source: 'fallback',
        answer:
          'দোকানের উত্তর পাশের গলিটা সন্ধ্যার পর একেবারে ফাঁকা থাকে। একটু আগে দেখলাম মন্টু সেখানে দাঁড়িয়ে কিছু একটা খসখস করে লিখছিল—সাবধানে গিয়ে দেখে আসতে পারো, কিন্তু ওদের সামনে পড়ো না!',
      };
    }
    return {
      target,
      speaker: 'করিমন চাচা',
      source: 'fallback',
      answer:
        'লাল গামছা পরা মন্টু প্রায়ই চায়ের দোকানে বসে চারপাশে নজর রাখে। তারপর সন্ধ্যা ঘনিয়ে এলে বাঁশঝাড়ের পথ ধরে খেয়াঘাটের দিকে যায়—তুমি আড়াল নিয়ে ওর পিছু নিও।',
    };
  }

  if (target === 'police') {
    if (q.includes('সাব্বির')) {
      return {
        target,
        speaker: 'ওসি কামাল',
        source: 'fallback',
        answer:
          'চিন্তা করো না রাফি। যারা তরুণদের ফাঁদে ফেলে, আমরা তাদের বিরুদ্ধেই ব্যবস্থা নেব। আর সাব্বিরকে তার পরিবার ও প্রধান শিক্ষকের সাহায্যে কাউন্সেলিংয়ের মাধ্যমে নিরাপদে স্বাভাবিক জীবনে ফিরিয়ে আনব।',
      };
    }
    if (q.includes('নিরাপদ') || q.includes('ঝুঁকি')) {
      return {
        target,
        speaker: 'ওসি কামাল',
        source: 'fallback',
        answer:
          'তুমি কখনোই একা কোনো সন্দেহভাজনের মুখোমুখি হবে না। শুধু দূর থেকে বাঁশঝাড় বা খড়ের গাদার আড়ালে থেকে ছবি ও চিরকুট সংগ্রহ করে আমাদের হাতে দিয়ে যাও—বাকি দায়িত্ব পুলিশের।',
      };
    }
    return {
      target,
      speaker: 'ওসি কামাল',
      source: 'fallback',
      answer:
        'একটি স্পষ্ট ছবি—যেখানে ঘাটে লেনদেনের দৃশ্য দেখা যাচ্ছে—আর দুটি লিখিত সূত্র পেলেই আমরা দ্রুত আইনানুগ ব্যবস্থা নিতে পারব। তোমার সাহস আর বুদ্ধিমত্তার ওপর আমাদের ভরসা আছে।',
    };
  }

  if (q.includes('পথ') || q.includes('নিরাপদ')) {
    return {
      target,
      speaker: 'শফিকুল স্যার',
      source: 'fallback',
      answer:
        'মেঠো পথ ধরে সরাসরি যেও না, বাবা। Shift চেপে আস্তে আস্তে হাঁটো এবং খড়ের গাদা ও বাঁশঝাড়ের আড়াল ব্যবহার করো—খেয়াঘাটের উত্তর পাশের বাঁশঝাড় থেকে খুব সুন্দর ছবি তোলা যায়।',
    };
  }
  if (q.includes('সূত্র') || q.includes('প্রমাণ')) {
    return {
      target,
      speaker: 'শফিকুল স্যার',
      source: 'fallback',
      answer:
        hasPhoto && clueCount >= 2
          ? 'চমৎকার কাজ করেছ! ছবি ও দুটি সূত্রই পাওয়া গেছে—এখনই আমার কাছে বা পুলিশ ফাঁড়িতে ওসি কামালের কাছে এসে জমা দাও।'
          : 'খেয়াঘাটের ছবি ও দুটি গোপন সূত্র হাতে এলেই আমাদের প্রমাণ পূর্ণ হবে। ধৈর্য ধরে লুকিয়ে এগিয়ে যাও, কোনো তাড়াহুড়ো কোরো না।',
    };
  }
  return {
    target,
    speaker: 'শফিকুল স্যার',
    source: 'fallback',
    answer:
      'সাব্বির আমাদের ভালো ছেলে, কিন্তু ভুল সঙ্গের কারণে বিপদে পড়ছে। আমরা শান্তভাবে, বুদ্ধি ও সঠিক প্রমাণ দিয়ে ওকে রক্ষা করব—তুমি পাশে থাকলে ও অবশ্যই ফিরে আসবে।',
  };
}

export async function askInvestigator(payload: {
  chapterId: ChapterId;
  target: InvestigatorTarget;
  question: string;
  hasPhoto: boolean;
  collectedClueIds: string[];
}): Promise<InvestigationReply> {
  try {
    const res = await fetch('/api/ai/investigate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      const data = (await res.json()) as {
        answer?: string;
        speaker?: string;
      };
      if (data.answer && data.speaker) {
        return {
          target: payload.target,
          speaker: data.speaker,
          answer: data.answer,
          source: 'ai',
        };
      }
    }

    const fallback = buildFallbackReply(
      payload.chapterId,
      payload.target,
      payload.question,
      payload.hasPhoto,
      payload.collectedClueIds
    );
    if (res.status === 429) {
      return { ...fallback, note: 'কোটা সীমা পূর্ণ হওয়ায় মাঠের নোট থেকে উত্তর দেখানো হলো।' };
    }
    if (res.status === 503) {
      return { ...fallback, note: 'অফলাইন/মাঠের নোট থেকে উত্তর দেখানো হলো।' };
    }
    return fallback;
  } catch {
    return {
      ...buildFallbackReply(
        payload.chapterId,
        payload.target,
        payload.question,
        payload.hasPhoto,
        payload.collectedClueIds
      ),
      note: 'ইন্টারনেট সংযোগ ছাড়াই মাঠের নোট দেখানো হলো।',
    };
  }
}
