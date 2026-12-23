import { CharacterVoiceId } from './types';

interface CachedAudio {
  audioBase64: string;
  mimeType: string;
}

const DB_NAME = 'nirob_prohori_voice_cache';
const STORE_NAME = 'tts_clips';

const VOICE_TUNING: Record<CharacterVoiceId, { pitch: number; rate: number; tickPitch: number }> = {
  rafi: { pitch: 1.08, rate: 1.0, tickPitch: 540 },
  headmaster: { pitch: 0.86, rate: 0.9, tickPitch: 360 },
  police: { pitch: 0.92, rate: 0.95, tickPitch: 410 },
  narrator: { pitch: 1.0, rate: 0.94, tickPitch: 460 },
};

export function getCharacterTickPitch(character: CharacterVoiceId): number {
  return VOICE_TUNING[character]?.tickPitch ?? 460;
}

function hashKey(character: CharacterVoiceId, text: string): string {
  let h = 2166136261;
  const input = `${character}::${text}`;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `bn_${(h >>> 0).toString(36)}`;
}

function openCacheDb(): Promise<IDBDatabase | null> {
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

async function readIdbClip(key: string): Promise<CachedAudio | null> {
  const db = await openCacheDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => resolve((req.result as CachedAudio) ?? null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function writeIdbClip(key: string, clip: CachedAudio): Promise<void> {
  const db = await openCacheDb();
  if (!db) return;
  try {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(clip, key);
  } catch {
    // Ignore IndexedDB quota errors
  }
}

export class BengaliVoiceManager {
  private memCache = new Map<string, CachedAudio>();
  private currentAudio: HTMLAudioElement | null = null;
  private activeToken = 0;
  private rateLimitedUntil = 0;
  private serverTtsAvailable: boolean | null = null;

  public async checkServerAvailability(): Promise<boolean> {
    if (this.serverTtsAvailable !== null) return this.serverTtsAvailable;
    try {
      const res = await fetch('/api/tts/status');
      if (!res.ok) {
        this.serverTtsAvailable = false;
        return false;
      }
      const data = (await res.json()) as { available?: boolean };
      this.serverTtsAvailable = Boolean(data.available);
      return this.serverTtsAvailable;
    } catch {
      this.serverTtsAvailable = false;
      return false;
    }
  }

  public stop(): void {
    this.activeToken += 1;
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.currentTime = 0;
      this.currentAudio = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  public async speak(
    text: string,
    character: CharacterVoiceId,
    options: {
      enabled: boolean;
      useEnhancedTts: boolean;
      volume: number;
      onStateChange?: (speaking: boolean, source: 'tts' | 'browser' | 'none') => void;
    }
  ): Promise<void> {
    this.stop();
    if (!options.enabled || options.volume <= 0 || !text.trim()) {
      options.onStateChange?.(false, 'none');
      return;
    }

    const token = this.activeToken;

    // Try optional server-side Gemini TTS (cached in memory + IndexedDB)
    if (options.useEnhancedTts && Date.now() > this.rateLimitedUntil) {
      const key = hashKey(character, text);
      let clip = this.memCache.get(key) ?? (await readIdbClip(key));
      if (!clip) {
        const available = await this.checkServerAvailability();
        if (available && token === this.activeToken) {
          try {
            const res = await fetch('/api/tts', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ text, character }),
            });
            if (res.status === 429) {
              // Back off gracefully for 60s on quota limits
              this.rateLimitedUntil = Date.now() + 60_000;
            } else if (res.ok) {
              const data = (await res.json()) as Partial<CachedAudio>;
              if (data.audioBase64) {
                clip = {
                  audioBase64: data.audioBase64,
                  mimeType: data.mimeType || 'audio/wav',
                };
                this.memCache.set(key, clip);
                void writeIdbClip(key, clip);
              }
            }
          } catch {
            // Fall through silently to browser SpeechSynthesis
          }
        }
      }

      if (clip && token === this.activeToken) {
        const audio = new Audio(`data:${clip.mimeType};base64,${clip.audioBase64}`);
        audio.volume = Math.max(0.05, Math.min(1, options.volume));
        this.currentAudio = audio;
        options.onStateChange?.(true, 'tts');
        audio.onended = () => {
          if (token === this.activeToken) {
            options.onStateChange?.(false, 'none');
          }
        };
        audio.onerror = () => {
          if (token === this.activeToken) {
            this.speakWithBrowser(text, character, options.volume, token, options.onStateChange);
          }
        };
        try {
          await audio.play();
          return;
        } catch {
          // Autoplay or audio decode error -> fallback to SpeechSynthesis
        }
      }
    }

    if (token === this.activeToken) {
      this.speakWithBrowser(text, character, options.volume, token, options.onStateChange);
    }
  }

  private speakWithBrowser(
    text: string,
    character: CharacterVoiceId,
    volume: number,
    token: number,
    onStateChange?: (speaking: boolean, source: 'tts' | 'browser' | 'none') => void
  ): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      onStateChange?.(false, 'none');
      return;
    }

    try {
      const synth = window.speechSynthesis;
      synth.cancel();

      const voices = synth.getVoices();
      const bnVoice =
        voices.find((v) => v.lang.toLowerCase().startsWith('bn-bd')) ||
        voices.find((v) => v.lang.toLowerCase().startsWith('bn-in')) ||
        voices.find((v) => v.lang.toLowerCase().startsWith('bn'));

      if (!bnVoice && voices.length > 0) {
        // Avoid reading Bengali with a wrong-language English voice awkwardly
        onStateChange?.(false, 'none');
        return;
      }

      const tune = VOICE_TUNING[character] ?? VOICE_TUNING.narrator;
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = bnVoice?.lang || 'bn-BD';
      if (bnVoice) utter.voice = bnVoice;
      utter.pitch = tune.pitch;
      utter.rate = tune.rate;
      utter.volume = Math.max(0.05, Math.min(1, volume));

      utter.onstart = () => {
        if (token === this.activeToken) onStateChange?.(true, 'browser');
      };
      utter.onend = () => {
        if (token === this.activeToken) onStateChange?.(false, 'none');
      };
      utter.onerror = () => {
        if (token === this.activeToken) onStateChange?.(false, 'none');
      };

      synth.speak(utter);
    } catch {
      onStateChange?.(false, 'none');
    }
  }
}
