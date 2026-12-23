import { SavedProgress } from './types';

const STORAGE_KEY = 'nirob_prohori_chapter1_v2';

const DEFAULT_PROGRESS: SavedProgress = {
  chapterCompleted: false,
  bestStealthScore: 0,
  bestTimeSeconds: null,
  savedPhoto: null,
  savedClueIds: [],
  muted: false,
  masterVolume: 0.78,
  voiceEnabled: true,
  enhancedTtsEnabled: false,
  showTouchControls: false,
  timesPlayed: 0,
};

export function loadProgress(): SavedProgress {
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ||
      window.localStorage.getItem('nirob_prohori_chapter1_v1');
    if (!raw) {
      return { ...DEFAULT_PROGRESS };
    }
    const parsed = JSON.parse(raw) as Partial<SavedProgress>;
    return {
      chapterCompleted: Boolean(parsed.chapterCompleted),
      bestStealthScore: typeof parsed.bestStealthScore === 'number' ? parsed.bestStealthScore : 0,
      bestTimeSeconds: typeof parsed.bestTimeSeconds === 'number' ? parsed.bestTimeSeconds : null,
      savedPhoto: parsed.savedPhoto ?? null,
      savedClueIds: Array.isArray(parsed.savedClueIds) ? parsed.savedClueIds : [],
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
    return { ...DEFAULT_PROGRESS };
  }
}

export function saveProgress(progress: SavedProgress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}
