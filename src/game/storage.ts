import { ChapterId, ChapterProgress, SavedProgress } from './types';

const STORAGE_KEY = 'nirob_prohori_campaign_v3';

export function createEmptyChapterProgress(): ChapterProgress {
  return {
    completed: false,
    bestStealthScore: 0,
    bestTimeSeconds: null,
    trustEarned: 0,
    choiceId: null,
    savedPhoto: null,
    savedClueIds: [],
  };
}

function createDefaultChapters(): Record<ChapterId, ChapterProgress> {
  return {
    1: createEmptyChapterProgress(),
    2: createEmptyChapterProgress(),
    3: createEmptyChapterProgress(),
  };
}

const DEFAULT_PROGRESS: SavedProgress = {
  chapterCompleted: false,
  bestStealthScore: 0,
  bestTimeSeconds: null,
  savedPhoto: null,
  savedClueIds: [],
  chapters: createDefaultChapters(),
  lastChapterId: 1,
  muted: false,
  masterVolume: 0.78,
  voiceEnabled: true,
  enhancedTtsEnabled: false,
  showTouchControls: false,
  timesPlayed: 0,
};

function sanitizeChapterProgress(raw: unknown): ChapterProgress {
  if (!raw || typeof raw !== 'object') {
    return createEmptyChapterProgress();
  }
  const p = raw as Partial<ChapterProgress>;
  return {
    completed: Boolean(p.completed),
    bestStealthScore: typeof p.bestStealthScore === 'number' ? p.bestStealthScore : 0,
    bestTimeSeconds: typeof p.bestTimeSeconds === 'number' ? p.bestTimeSeconds : null,
    trustEarned: typeof p.trustEarned === 'number' ? p.trustEarned : 0,
    choiceId:
      p.choiceId === 'family_counseling' ||
      p.choiceId === 'authority_only' ||
      p.choiceId === 'default'
        ? p.choiceId
        : null,
    savedPhoto: p.savedPhoto ?? null,
    savedClueIds: Array.isArray(p.savedClueIds) ? p.savedClueIds : [],
  };
}

export function loadProgress(): SavedProgress {
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ||
      window.localStorage.getItem('nirob_prohori_chapter1_v2') ||
      window.localStorage.getItem('nirob_prohori_chapter1_v1');
    if (!raw) {
      return {
        ...DEFAULT_PROGRESS,
        chapters: createDefaultChapters(),
      };
    }

    const parsed = JSON.parse(raw) as Partial<SavedProgress>;
    const chapters = createDefaultChapters();

    if (parsed.chapters && typeof parsed.chapters === 'object') {
      chapters[1] = sanitizeChapterProgress(parsed.chapters[1]);
      chapters[2] = sanitizeChapterProgress(parsed.chapters[2]);
      chapters[3] = sanitizeChapterProgress(parsed.chapters[3]);
    } else if (parsed.chapterCompleted) {
      // Seamless migration from v1/v2 Chapter 1 save
      chapters[1] = {
        completed: true,
        bestStealthScore: typeof parsed.bestStealthScore === 'number' ? parsed.bestStealthScore : 0,
        bestTimeSeconds: typeof parsed.bestTimeSeconds === 'number' ? parsed.bestTimeSeconds : null,
        trustEarned: 35,
        choiceId: 'default',
        savedPhoto: parsed.savedPhoto ?? null,
        savedClueIds: Array.isArray(parsed.savedClueIds) ? parsed.savedClueIds : [],
      };
    }

    const lastChapterId: ChapterId =
      parsed.lastChapterId === 2 || parsed.lastChapterId === 3 ? parsed.lastChapterId : 1;

    return {
      chapterCompleted: Boolean(parsed.chapterCompleted || chapters[1].completed),
      bestStealthScore: Math.max(
        typeof parsed.bestStealthScore === 'number' ? parsed.bestStealthScore : 0,
        chapters[1].bestStealthScore
      ),
      bestTimeSeconds:
        typeof parsed.bestTimeSeconds === 'number'
          ? parsed.bestTimeSeconds
          : chapters[1].bestTimeSeconds,
      savedPhoto: parsed.savedPhoto ?? chapters[1].savedPhoto,
      savedClueIds:
        Array.isArray(parsed.savedClueIds) && parsed.savedClueIds.length > 0
          ? parsed.savedClueIds
          : chapters[1].savedClueIds,
      chapters,
      lastChapterId,
      muted: Boolean(parsed.muted),
      masterVolume:
        typeof parsed.masterVolume === 'number'
          ? Math.max(0, Math.min(1, parsed.masterVolume))
          : 0.78,
      voiceEnabled: parsed.voiceEnabled !== undefined ? Boolean(parsed.voiceEnabled) : true,
      enhancedTtsEnabled: Boolean(parsed.enhancedTtsEnabled),
      showTouchControls: Boolean(parsed.showTouchControls),
      timesPlayed: typeof parsed.timesPlayed === 'number' ? parsed.timesPlayed : 0,
    };
  } catch {
    return {
      ...DEFAULT_PROGRESS,
      chapters: createDefaultChapters(),
    };
  }
}

export function saveProgress(progress: SavedProgress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

export function getTotalCampaignTrust(progress: SavedProgress): number {
  return (
    (progress.chapters[1]?.trustEarned ?? 0) +
    (progress.chapters[2]?.trustEarned ?? 0) +
    (progress.chapters[3]?.trustEarned ?? 0)
  );
}

export function getCompletedPlayableCount(progress: SavedProgress): number {
  let count = 0;
  if (progress.chapters[1]?.completed) count += 1;
  if (progress.chapters[2]?.completed) count += 1;
  if (progress.chapters[3]?.completed) count += 1;
  return count;
}
