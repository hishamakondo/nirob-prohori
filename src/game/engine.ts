import { SoundEngine, SurfaceKind } from './audio';
import { CHAPTER_CONFIGS, ChapterConfig } from './chapters';
import {
  ActiveDialogue,
  CAUGHT_HINTS,
  ChapterId,
  ClueNote,
  CoverZone,
  EvidencePhoto,
  GamePhase,
  HudSnapshot,
  InteractPrompt,
  MissionStep,
  StaticNpc,
  SuspectNpc,
  toBengaliDigits,
  Vec2,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from './types';

interface Firefly {
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
  size: number;
}

interface MistPuff {
  x: number;
  y: number;
  rx: number;
  ry: number;
  speed: number;
  alpha: number;
}

interface WaterHyacinth {
  x: number;
  y: number;
  r: number;
  speed: number;
  phase: number;
}

interface GrassTuft {
  x: number;
  y: number;
  size: number;
  tone: string;
}

interface RainDrop {
  x: number;
  y: number;
  len: number;
  speed: number;
  alpha: number;
}

interface RainRipple {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
}

interface EngineCallbacks {
  onHudUpdate: (snapshot: HudSnapshot) => void;
  onDialogueChange: (dialogue: ActiveDialogue | null) => void;
  onShutterFlash: () => void;
  onChapterComplete: (payload: {
    chapterId: ChapterId;
    peakSuspicion: number;
    elapsedSeconds: number;
    photo: EvidencePhoto | null;
    clues: ClueNote[];
  }) => void;
}

const RAFI_RADIUS = 14;
const CAMERA_RANGE = 340;
const INTERACT_RANGE = 78;

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function dist(ax: number, ay: number, bx: number, by: number): number {
  return Math.hypot(bx - ax, by - ay);
}

function normalizeAngle(a: number): number {
  let out = a;
  while (out > Math.PI) out -= Math.PI * 2;
  while (out < -Math.PI) out += Math.PI * 2;
  return out;
}

function lerpAngle(current: number, target: number, t: number): number {
  const diff = normalizeAngle(target - current);
  return current + diff * t;
}

function segmentIntersectsRect(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  rx: number,
  ry: number,
  rw: number,
  rh: number
): boolean {
  let t0 = 0;
  let t1 = 1;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const p = [-dx, dx, -dy, dy];
  const q = [x1 - rx, rx + rw - x1, y1 - ry, ry + rh - y1];
  for (let i = 0; i < 4; i++) {
    if (Math.abs(p[i]) < 1e-8) {
      if (q[i] < 0) return false;
    } else {
      const t = q[i] / p[i];
      if (p[i] < 0) {
        if (t > t1) return false;
        if (t > t0) t0 = t;
      } else {
        if (t < t0) return false;
        if (t < t1) t1 = t;
      }
    }
  }
  return t0 <= t1;
}

export class GameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private minimapCanvas: HTMLCanvasElement | null = null;
  private minimapCtx: CanvasRenderingContext2D | null = null;
  private callbacks: EngineCallbacks;
  public sound: SoundEngine;

  private rafId: number | null = null;
  private lastTime = 0;
  private elapsedClock = 0;
  private missionTimer = 0;
  private lastHudPush = 0;
  private width = 1280;
  private height = 720;
  private dpr = 1;

  // Active Chapter
  private chapterId: ChapterId = 1;
  private chapter: ChapterConfig = CHAPTER_CONFIGS[1];

  // Game state
  private phase: GamePhase = GamePhase.TITLE;
  private phaseBeforeMap: GamePhase = GamePhase.TITLE;
  private missionStep: MissionStep = MissionStep.TALK_HEADMASTER;
  private suspicion = 0;
  private peakSuspicion = 0;
  private caughtHint = CAUGHT_HINTS.general;
  private lastSuspicionSource: 'vision' | 'noise' = 'vision';
  private toastText: string | null = null;
  private toastTimer = 0;
  private screenShake = 0;
  private cameraZoom = 1.05;

  // Player state
  private rafi = {
    x: 225,
    y: 695,
    angle: -0.25,
    walkPhase: 0,
    moving: false,
    inCover: false,
    coverLabel: '',
    sneakToggle: false,
    stepTimer: 0,
  };

  // Camera
  private cam = {
    x: 680,
    y: 540,
  };

  // Entities
  private staticNpcs: StaticNpc[] = [];
  private suspects: SuspectNpc[] = [];
  private clues: ClueNote[] = [];
  private evidencePhoto: EvidencePhoto | null = null;
  private activeDialogue: ActiveDialogue | null = null;

  // Input state
  private keys = new Set<string>();
  private touchMove: Vec2 = { x: 0, y: 0 };

  // Ambient details
  private fireflies: Firefly[] = [];
  private mistPuffs: MistPuff[] = [];
  private hyacinths: WaterHyacinth[] = [];
  private grassTufts: GrassTuft[] = [];
  private rainDrops: RainDrop[] = [];
  private rainRipples: RainRipple[] = [];

  constructor(
    canvas: HTMLCanvasElement,
    callbacks: EngineCallbacks,
    initialMuted = false,
    initialVolume = 0.78,
    initialChapterId: ChapterId = 1
  ) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Canvas 2D context not available');
    }
    this.ctx = context;
    this.callbacks = callbacks;
    this.sound = new SoundEngine(initialMuted, initialVolume);

    this.chapterId = initialChapterId;
    this.chapter = CHAPTER_CONFIGS[initialChapterId];
    this.resetWorldState();
    this.initAmbientProps();
    this.handleResize();
    this.bindEvents();
  }

  public setMinimapCanvas(canvas: HTMLCanvasElement | null): void {
    this.minimapCanvas = canvas;
    this.minimapCtx = canvas ? canvas.getContext('2d') : null;
  }

  public getActiveChapterId(): ChapterId {
    return this.chapterId;
  }

  public loadChapter(chapterId: ChapterId, startImmediately = true): void {
    this.sound.unlock();
    this.chapterId = chapterId;
    this.chapter = CHAPTER_CONFIGS[chapterId];
    this.resetWorldState();
    this.initAmbientProps();
    if (startImmediately) {
      this.phase = GamePhase.PLAYING;
      this.showToast(this.chapter.toastStart);
    } else {
      this.phase = GamePhase.TITLE;
    }
    this.pushHud(true);
  }

  private initAmbientProps(): void {
    const ch = this.chapter;
    const fireflyCount = ch.weather === 'dusk_fireflies' ? 42 : ch.weather === 'dawn_mist' ? 22 : 12;
    this.fireflies = [];
    for (let i = 0; i < fireflyCount; i++) {
      this.fireflies.push({
        x: 120 + Math.random() * 1350,
        y: 110 + Math.random() * 920,
        vx: (Math.random() - 0.5) * 18,
        vy: (Math.random() - 0.5) * 16,
        phase: Math.random() * Math.PI * 2,
        size: ch.weather === 'dawn_mist' ? 1.5 + Math.random() * 1.6 : 1.8 + Math.random() * 2.2,
      });
    }

    const mistCount = ch.weather === 'dawn_mist' ? 22 : ch.weather === 'rainy_haor' ? 14 : 12;
    this.mistPuffs = [];
    for (let i = 0; i < mistCount; i++) {
      this.mistPuffs.push({
        x: ch.weather === 'dawn_mist' ? 140 + Math.random() * 1680 : 1140 + Math.random() * 680,
        y: 60 + Math.random() * 980,
        rx: (ch.weather === 'dawn_mist' ? 145 : 95) + Math.random() * 115,
        ry: (ch.weather === 'dawn_mist' ? 48 : 34) + Math.random() * 34,
        speed: 6 + Math.random() * 11,
        alpha:
          ch.weather === 'dawn_mist'
            ? 0.065 + Math.random() * 0.065
            : 0.045 + Math.random() * 0.055,
      });
    }

    this.hyacinths = [];
    for (let i = 0; i < 9; i++) {
      this.hyacinths.push({
        x: ch.getShoreX(0) + 95 + Math.random() * 300,
        y: Math.random() * WORLD_HEIGHT,
        r: 9 + Math.random() * 10,
        speed: 14 + Math.random() * 10,
        phase: Math.random() * Math.PI * 2,
      });
    }

    this.grassTufts = [];
    const tones = ch.palette.grassTones;
    for (let i = 0; i < 190; i++) {
      const gx = 40 + Math.random() * 1310;
      const gy = 40 + Math.random() * (WORLD_HEIGHT - 80);
      if (gx < ch.getShoreX(gy) - 24) {
        this.grassTufts.push({
          x: gx,
          y: gy,
          size: 4 + Math.random() * 6,
          tone: tones[i % tones.length],
        });
      }
    }

    this.rainDrops = [];
    this.rainRipples = [];
    if (ch.weather === 'rainy_haor') {
      for (let i = 0; i < 110; i++) {
        this.rainDrops.push({
          x: Math.random() * 1600,
          y: Math.random() * 980,
          len: 16 + Math.random() * 16,
          speed: 440 + Math.random() * 210,
          alpha: 0.16 + Math.random() * 0.18,
        });
      }
      for (let i = 0; i < 14; i++) {
        const ry = 80 + Math.random() * (WORLD_HEIGHT - 160);
        this.rainRipples.push({
          x: ch.getShoreX(ry) + 35 + Math.random() * 360,
          y: ry,
          r: Math.random() * 18,
          maxR: 16 + Math.random() * 14,
          alpha: 0.4,
        });
      }
    }
  }

  private onKeyDown = (e: KeyboardEvent): void => {
    const code = e.code;
    if (
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'ArrowLeft' ||
      code === 'ArrowRight' ||
      code === 'Space'
    ) {
      e.preventDefault();
    }

    if (
      e.repeat &&
      (code === 'KeyE' || code === 'Space' || code === 'Enter' || code === 'Tab' || code === 'KeyL')
    ) {
      return;
    }

    this.keys.add(code);

    if (this.phase === GamePhase.DIALOGUE) {
      if (code === 'Space' || code === 'Enter') {
        this.advanceDialogue();
      }
      return;
    }

    if (this.phase === GamePhase.EVIDENCE_LOG) {
      if (code === 'Escape' || code === 'Tab' || code === 'KeyL') {
        this.closeEvidenceLog();
      }
      return;
    }

    if (this.phase === GamePhase.RULES) {
      if (code === 'Escape' || code === 'KeyH') {
        this.closeRules();
      }
      return;
    }

    if (this.phase === GamePhase.MAP) {
      if (code === 'Escape') {
        this.closeMap();
      }
      return;
    }

    if (this.phase === GamePhase.PLAYING) {
      if (code === 'KeyE') {
        this.triggerCameraAction();
      } else if (code === 'Space') {
        this.triggerInspectAction();
      } else if (code === 'Tab' || code === 'KeyL') {
        e.preventDefault();
        this.openEvidenceLog();
      } else if (code === 'KeyM') {
        this.toggleMute();
      }
    }
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
  };

  private onWindowBlur = (): void => {
    this.keys.clear();
    this.touchMove = { x: 0, y: 0 };
  };

  private handleResize = (): void => {
    const rect = this.canvas.parentElement?.getBoundingClientRect();
    this.width = Math.max(320, Math.floor(rect?.width ?? window.innerWidth));
    this.height = Math.max(320, Math.floor(rect?.height ?? window.innerHeight));
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
  };

  private bindEvents(): void {
    window.addEventListener('keydown', this.onKeyDown, { passive: false });
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onWindowBlur);
    window.addEventListener('resize', this.handleResize);
  }

  public destroy(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.sound.destroy();
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onWindowBlur);
    window.removeEventListener('resize', this.handleResize);
  }

  public start(): void {
    this.lastTime = performance.now();
    this.pushHud(true);
    const tick = (now: number) => {
      const rawDt = (now - this.lastTime) / 1000;
      this.lastTime = now;
      const dt = Math.min(rawDt, 0.05);
      this.update(dt);
      this.render();
      this.renderMinimap();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  public startNewGame(): void {
    this.sound.unlock();
    this.resetWorldState();
    this.phase = GamePhase.PLAYING;
    this.showToast(this.chapter.toastStart);
    this.pushHud(true);
  }

  public restartMission(): void {
    this.sound.unlock();
    this.resetWorldState();
    this.phase = GamePhase.PLAYING;
    this.showToast(this.chapter.toastRestart);
    this.pushHud(true);
  }

  public returnToTitle(): void {
    this.phase = GamePhase.TITLE;
    this.activeDialogue = null;
    this.callbacks.onDialogueChange(null);
    this.pushHud(true);
  }

  public openMap(): void {
    this.sound.unlock();
    this.sound.playDialogueBlip();
    if (this.phase !== GamePhase.MAP) {
      this.phaseBeforeMap =
        this.phase === GamePhase.RULES ||
        this.phase === GamePhase.VICTORY ||
        this.phase === GamePhase.RESCUE_CHOICE
          ? GamePhase.TITLE
          : this.phase;
    }
    this.phase = GamePhase.MAP;
    this.keys.clear();
    this.touchMove = { x: 0, y: 0 };
    this.pushHud(true);
  }

  public closeMap(): void {
    if (this.phase !== GamePhase.MAP) return;
    this.sound.playDialogueBlip();
    this.phase = this.phaseBeforeMap;
    this.pushHud(true);
  }

  public enterVictoryPhase(): void {
    if (this.phase !== GamePhase.RESCUE_CHOICE) return;
    this.phase = GamePhase.VICTORY;
    this.sound.playVictory();
    this.pushHud(true);
  }

  private resetWorldState(): void {
    const ch = this.chapter;
    this.missionStep = MissionStep.TALK_HEADMASTER;
    this.suspicion = 0;
    this.peakSuspicion = 0;
    this.missionTimer = 0;
    this.screenShake = 0;
    this.caughtHint = `${ch.coverStealthTip} ${CAUGHT_HINTS.general}`;
    this.lastSuspicionSource = 'vision';
    this.rafi = {
      x: ch.rafiSpawn.x,
      y: ch.rafiSpawn.y,
      angle: -0.25,
      walkPhase: 0,
      moving: false,
      inCover: false,
      coverLabel: '',
      sneakToggle: false,
      stepTimer: 0,
    };
    this.staticNpcs = ch.createStaticNpcs();
    this.suspects = ch.createSuspects();
    this.clues = ch.createClues();
    this.evidencePhoto = null;
    this.activeDialogue = null;
    this.callbacks.onDialogueChange(null);
    this.keys.clear();
    this.touchMove = { x: 0, y: 0 };
    this.cam.x = this.rafi.x;
    this.cam.y = this.rafi.y;
  }

  public setTouchMove(x: number, y: number): void {
    this.touchMove.x = clamp(x, -1, 1);
    this.touchMove.y = clamp(y, -1, 1);
  }

  public toggleSneak(): void {
    this.sound.unlock();
    this.rafi.sneakToggle = !this.rafi.sneakToggle;
    this.pushHud(true);
  }

  public toggleMute(): boolean {
    const muted = this.sound.toggleMute();
    this.pushHud(true);
    return muted;
  }

  public setVolume(vol: number): void {
    this.sound.unlock();
    this.sound.setVolume(vol);
    this.pushHud(true);
  }

  public openRules(): void {
    if (this.phase !== GamePhase.PLAYING) return;
    this.sound.unlock();
    this.sound.playDialogueBlip();
    this.phase = GamePhase.RULES;
    this.keys.clear();
    this.pushHud(true);
  }

  public closeRules(): void {
    if (this.phase !== GamePhase.RULES) return;
    this.sound.playDialogueBlip();
    this.phase = GamePhase.PLAYING;
    this.pushHud(true);
  }

  public openEvidenceLog(): void {
    if (this.phase !== GamePhase.PLAYING) return;
    this.sound.unlock();
    this.sound.playDialogueBlip();
    this.phase = GamePhase.EVIDENCE_LOG;
    this.keys.clear();
    this.pushHud(true);
  }

  public closeEvidenceLog(): void {
    if (this.phase !== GamePhase.EVIDENCE_LOG) return;
    this.sound.playDialogueBlip();
    this.phase = GamePhase.PLAYING;
    this.pushHud(true);
  }

  public advanceDialogue(): void {
    if (!this.activeDialogue) return;
    this.sound.playDialogueBlip();
    if (this.activeDialogue.lineIndex < this.activeDialogue.lines.length - 1) {
      this.activeDialogue = {
        ...this.activeDialogue,
        lineIndex: this.activeDialogue.lineIndex + 1,
      };
      this.callbacks.onDialogueChange(this.activeDialogue);
      return;
    }

    const action = this.activeDialogue.onCompleteAction;
    this.activeDialogue = null;
    this.callbacks.onDialogueChange(null);

    if (action === 'start_tail') {
      this.missionStep = MissionStep.TAIL_AND_PHOTO;
      const courier = this.suspects.find((s) => s.id === 'courier');
      if (courier && courier.waypoints.length > 0) {
        const startWp = courier.waypoints[0];
        courier.x = startWp.x;
        courier.y = startWp.y + 8;
        courier.waypointIndex = Math.min(1, courier.waypoints.length - 1);
        courier.pauseTimer = 0;
        courier.isMeeting = false;
      }
      this.phase = GamePhase.PLAYING;
      this.showToast(this.chapter.toastAfterBriefing);
    } else if (action === 'finish_chapter') {
      this.missionStep = MissionStep.COMPLETED;
      if (this.chapter.rescueChoice) {
        this.phase = GamePhase.RESCUE_CHOICE;
      } else {
        this.phase = GamePhase.VICTORY;
        this.sound.playVictory();
      }
      this.callbacks.onChapterComplete({
        chapterId: this.chapterId,
        peakSuspicion: Math.round(this.peakSuspicion),
        elapsedSeconds: Math.round(this.missionTimer),
        photo: this.evidencePhoto,
        clues: this.clues,
      });
    } else {
      this.phase = GamePhase.PLAYING;
    }
    this.pushHud(true);
  }

  private startDialogue(
    id: string,
    lines: ActiveDialogue['lines'],
    onCompleteAction: ActiveDialogue['onCompleteAction']
  ): void {
    this.sound.playDialogueBlip();
    this.keys.clear();
    this.touchMove = { x: 0, y: 0 };
    this.activeDialogue = {
      id,
      lines,
      lineIndex: 0,
      onCompleteAction,
    };
    this.phase = GamePhase.DIALOGUE;
    this.callbacks.onDialogueChange(this.activeDialogue);
    this.pushHud(true);
  }

  private showToast(text: string): void {
    this.toastText = text;
    this.toastTimer = 3.8;
    this.pushHud(true);
  }

  public isSneaking(): boolean {
    return this.rafi.sneakToggle || this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');
  }

  private getCourier(): SuspectNpc | undefined {
    return this.suspects.find((s) => s.id === 'courier');
  }

  private isMeetingActive(): boolean {
    const courier = this.getCourier();
    return Boolean(courier && courier.isMeeting);
  }

  private isInCameraRange(): boolean {
    return (
      dist(this.rafi.x, this.rafi.y, this.chapter.meetingPoint.x, this.chapter.meetingPoint.y) <=
      CAMERA_RANGE
    );
  }

  private getCameraPrompt(): InteractPrompt | null {
    if (this.phase !== GamePhase.PLAYING) return null;
    if (
      this.missionStep === MissionStep.TAIL_AND_PHOTO &&
      !this.evidencePhoto &&
      this.isInCameraRange()
    ) {
      const active = this.isMeetingActive();
      return {
        id: 'camera_ghat',
        label: active ? 'ছবি তুলুন!' : 'সাক্ষাতের অপেক্ষা...',
        keyHint: 'E',
        kind: 'camera',
        canExecute: active,
      };
    }
    return null;
  }

  private getInspectPrompt(): InteractPrompt | null {
    if (this.phase !== GamePhase.PLAYING) return null;

    const mentor = this.staticNpcs.find((n) => n.id === 'headmaster');
    const police = this.staticNpcs.find((n) => n.id === 'police');

    if (mentor && dist(this.rafi.x, this.rafi.y, mentor.x, mentor.y) < INTERACT_RANGE) {
      if (this.missionStep === MissionStep.TALK_HEADMASTER) {
        return {
          id: 'talk_headmaster',
          label: `${mentor.name}-এর সাথে কথা`,
          keyHint: 'Space',
          kind: 'talk',
          canExecute: true,
        };
      }
      if (this.missionStep === MissionStep.REPORT_BACK) {
        return {
          id: 'report_headmaster',
          label: 'প্রমাণ জমা দিন',
          keyHint: 'Space',
          kind: 'report',
          canExecute: true,
        };
      }
      return {
        id: 'remind_headmaster',
        label: 'পরামর্শ নিন',
        keyHint: 'Space',
        kind: 'talk',
        canExecute: true,
      };
    }

    if (
      police &&
      this.missionStep === MissionStep.REPORT_BACK &&
      dist(this.rafi.x, this.rafi.y, police.x, police.y) < INTERACT_RANGE + 14
    ) {
      return {
        id: 'report_police',
        label: `${police.name}-কে জমা দিন`,
        keyHint: 'Space',
        kind: 'report',
        canExecute: true,
      };
    }

    if (this.missionStep !== MissionStep.TALK_HEADMASTER) {
      for (const clue of this.clues) {
        if (!clue.collected && dist(this.rafi.x, this.rafi.y, clue.x, clue.y) < INTERACT_RANGE) {
          return {
            id: clue.id,
            label: 'গোপন সূত্র সংগ্রহ',
            keyHint: 'Space',
            kind: 'clue',
            canExecute: true,
          };
        }
      }
    }

    return null;
  }

  public triggerCameraAction(): void {
    this.sound.unlock();
    if (this.phase !== GamePhase.PLAYING) return;
    const camPrompt = this.getCameraPrompt();
    if (camPrompt && camPrompt.canExecute) {
      this.captureGhatPhoto();
      return;
    }
    if (this.evidencePhoto) {
      this.showToast('প্রমাণ ছবি ইতিমধ্যেই সংরক্ষণ করা হয়েছে');
    } else if (this.missionStep === MissionStep.TALK_HEADMASTER) {
      this.showToast(this.chapter.toastStart);
    } else if (this.isInCameraRange()) {
      this.showToast(this.chapter.toastWaitMeeting);
    } else {
      this.showToast(this.chapter.toastCameraHint);
    }
  }

  public triggerInspectAction(): void {
    this.sound.unlock();
    if (this.phase === GamePhase.DIALOGUE) {
      this.advanceDialogue();
      return;
    }
    if (this.phase !== GamePhase.PLAYING) return;
    const prompt = this.getInspectPrompt();
    if (!prompt) {
      this.showToast('কথা বলা বা সূত্র সংগ্রহের জন্য কাছাকাছি গিয়ে Space চাপুন');
      return;
    }

    if (prompt.id === 'talk_headmaster') {
      this.startDialogue(`ch${this.chapterId}_briefing`, this.chapter.briefingLines, 'start_tail');
    } else if (prompt.id === 'remind_headmaster') {
      this.startDialogue(`ch${this.chapterId}_reminder`, this.chapter.reminderLines, 'hint_only');
    } else if (prompt.id === 'report_headmaster' || prompt.id === 'report_police') {
      this.startDialogue(`ch${this.chapterId}_victory`, this.chapter.victoryLines, 'finish_chapter');
    } else if (prompt.kind === 'clue') {
      const clue = this.clues.find((c) => c.id === prompt.id);
      if (clue && !clue.collected) {
        clue.collected = true;
        this.sound.playCluePickup();
        const collectedCount = this.clues.filter((c) => c.collected).length;
        if (collectedCount >= this.clues.length && this.evidencePhoto) {
          this.missionStep = MissionStep.REPORT_BACK;
          this.showToast(this.chapter.toastAllEvidence);
        } else if (collectedCount >= this.clues.length && !this.evidencePhoto) {
          this.showToast(this.chapter.toastNeedPhoto);
        } else {
          this.showToast(
            `সূত্র সংগৃহীত (${toBengaliDigits(collectedCount)}/${toBengaliDigits(this.clues.length)}) — প্রমাণ নোটে দেখুন`
          );
        }
        this.pushHud(true);
      }
    }
  }

  private captureGhatPhoto(): void {
    this.sound.playCameraShutter();
    this.callbacks.onShutterFlash();
    this.screenShake = 6;

    const snapW = 520;
    const snapH = 340;
    const off = document.createElement('canvas');
    off.width = snapW;
    off.height = snapH;
    const octx = off.getContext('2d');
    if (octx) {
      octx.save();
      octx.translate(
        snapW / 2 - (this.chapter.meetingPoint.x + 28),
        snapH / 2 - this.chapter.meetingPoint.y
      );
      this.renderWorld(octx, true);
      octx.restore();

      const grad = octx.createRadialGradient(
        snapW / 2,
        snapH / 2,
        snapH * 0.25,
        snapW / 2,
        snapH / 2,
        snapW * 0.65
      );
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, 'rgba(10, 14, 16, 0.58)');
      octx.fillStyle = grad;
      octx.fillRect(0, 0, snapW, snapH);

      octx.strokeStyle = 'rgba(245, 166, 35, 0.9)';
      octx.lineWidth = 3;
      const m = 18;
      const len = 26;
      octx.beginPath();
      octx.moveTo(m, m + len);
      octx.lineTo(m, m);
      octx.lineTo(m + len, m);
      octx.moveTo(snapW - m - len, m);
      octx.lineTo(snapW - m, m);
      octx.lineTo(snapW - m, m + len);
      octx.moveTo(m, snapH - m - len);
      octx.lineTo(m, snapH - m);
      octx.lineTo(m + len, snapH - m);
      octx.moveTo(snapW - m - len, snapH - m);
      octx.lineTo(snapW - m, snapH - m);
      octx.lineTo(snapW - m, snapH - m - len);
      octx.stroke();

      octx.fillStyle = 'rgba(12, 18, 20, 0.74)';
      octx.fillRect(m, snapH - 46, snapW - m * 2, 28);
      octx.fillStyle = '#f5a623';
      octx.font = '600 13px "Hind Siliguri", sans-serif';
      octx.fillText(this.chapter.photoTimestamp, m + 12, snapH - 27);
    }

    let dataUrl = '';
    try {
      dataUrl = off.toDataURL('image/jpeg', 0.85);
    } catch {
      dataUrl = '';
    }

    this.evidencePhoto = {
      dataUrl,
      capturedAtLabel: this.chapter.photoTimestamp,
      caption: this.chapter.photoCaption,
    };

    const collectedCount = this.clues.filter((c) => c.collected).length;
    if (collectedCount >= this.clues.length) {
      this.missionStep = MissionStep.REPORT_BACK;
      this.showToast(this.chapter.toastAllEvidence);
    } else {
      this.missionStep = MissionStep.COLLECT_CLUES;
      this.showToast('ছবি সংরক্ষিত! এখন ২টি গোপন সূত্র সংগ্রহ করুন');
    }
    this.pushHud(true);
  }

  private getObjectiveTarget(): { x: number; y: number; color: string; label: string } | null {
    if (this.missionStep === MissionStep.TALK_HEADMASTER) {
      const hm = this.staticNpcs.find((n) => n.id === 'headmaster');
      return hm ? { x: hm.x, y: hm.y, color: '#f5a623', label: hm.name } : null;
    }
    if (this.missionStep === MissionStep.TAIL_AND_PHOTO) {
      const courier = this.getCourier();
      if (courier && courier.isMeeting) {
        return {
          x: this.chapter.meetingPoint.x,
          y: this.chapter.meetingPoint.y,
          color: '#f5a623',
          label: 'ছবি',
        };
      }
      if (courier && dist(this.rafi.x, this.rafi.y, courier.x, courier.y) > 220) {
        return { x: courier.x, y: courier.y, color: '#f5a623', label: courier.name };
      }
      return {
        x: this.chapter.meetingPoint.x,
        y: this.chapter.meetingPoint.y,
        color: '#f5a623',
        label: 'ঘাট',
      };
    }
    if (this.missionStep === MissionStep.COLLECT_CLUES) {
      let best: ClueNote | null = null;
      let bestD = Infinity;
      for (const c of this.clues) {
        if (!c.collected) {
          const d = dist(this.rafi.x, this.rafi.y, c.x, c.y);
          if (d < bestD) {
            bestD = d;
            best = c;
          }
        }
      }
      return best ? { x: best.x, y: best.y, color: '#f8d26a', label: 'সূত্র' } : null;
    }
    if (this.missionStep === MissionStep.REPORT_BACK) {
      const hm = this.staticNpcs.find((n) => n.id === 'headmaster');
      const pol = this.staticNpcs.find((n) => n.id === 'police');
      if (!hm || !pol) return null;
      const dHm = dist(this.rafi.x, this.rafi.y, hm.x, hm.y);
      const dPol = dist(this.rafi.x, this.rafi.y, pol.x, pol.y);
      const pick = dPol < dHm ? pol : hm;
      return { x: pick.x, y: pick.y, color: '#2e9e6e', label: 'প্রমাণ' };
    }
    return null;
  }

  private update(dt: number): void {
    this.elapsedClock += dt;

    if (this.toastTimer > 0) {
      this.toastTimer = Math.max(0, this.toastTimer - dt);
      if (this.toastTimer === 0) {
        this.toastText = null;
        this.pushHud(true);
      }
    }

    if (this.screenShake > 0) {
      this.screenShake = Math.max(0, this.screenShake - dt * 22);
    }

    this.updateAmbient(dt);

    if (this.phase === GamePhase.TITLE || this.phase === GamePhase.MAP) {
      const tc = this.chapter.titleCamCenter;
      this.cam.x = tc.x + Math.sin(this.elapsedClock * 0.14) * 160;
      this.cam.y = tc.y + Math.cos(this.elapsedClock * 0.11) * 52;
      this.cameraZoom = this.width < 700 ? 0.78 : 0.96;
      this.updateSuspects(dt * 0.72, false);
      return;
    }

    if (this.phase !== GamePhase.PLAYING) {
      return;
    }

    this.missionTimer += dt;
    this.updatePlayer(dt);
    this.updateSuspects(dt, true);
    this.updateDetection(dt);

    const shoreX = this.chapter.getShoreX(this.rafi.y);
    const proximity = 1 - clamp((shoreX - this.rafi.x) / 900, 0, 1);
    this.sound.setRiverProximity(proximity);

    const targetZoom = this.width < 680 ? 0.86 : 1.04;
    this.cameraZoom += (targetZoom - this.cameraZoom) * Math.min(1, dt * 4);
    const desiredX = this.rafi.x + Math.cos(this.rafi.angle) * 28;
    const desiredY = this.rafi.y + Math.sin(this.rafi.angle) * 18;
    this.cam.x += (desiredX - this.cam.x) * Math.min(1, dt * 5.2);
    this.cam.y += (desiredY - this.cam.y) * Math.min(1, dt * 5.2);

    const halfViewW = this.width / (2 * this.cameraZoom);
    const halfViewH = this.height / (2 * this.cameraZoom);
    this.cam.x = clamp(
      this.cam.x,
      Math.min(WORLD_WIDTH / 2, halfViewW),
      Math.max(WORLD_WIDTH / 2, WORLD_WIDTH - halfViewW)
    );
    this.cam.y = clamp(
      this.cam.y,
      Math.min(WORLD_HEIGHT / 2, halfViewH),
      Math.max(WORLD_HEIGHT / 2, WORLD_HEIGHT - halfViewH)
    );

    const now = performance.now();
    if (now - this.lastHudPush > 80) {
      this.pushHud(false);
    }
  }

  private updateAmbient(dt: number): void {
    for (const f of this.fireflies) {
      f.phase += dt * (2.2 + f.size * 0.4);
      f.x += (f.vx + Math.sin(f.phase * 0.7) * 8) * dt;
      f.y += (f.vy + Math.cos(f.phase * 0.6) * 8) * dt;
      if (f.x < 60) f.x = 1480;
      if (f.x > 1520) f.x = 80;
      if (f.y < 60) f.y = WORLD_HEIGHT - 80;
      if (f.y > WORLD_HEIGHT - 60) f.y = 80;
    }
    for (const m of this.mistPuffs) {
      m.y += m.speed * dt;
      if (this.chapter.weather === 'dawn_mist') {
        m.x += m.speed * 0.45 * dt;
        if (m.x > WORLD_WIDTH + 160) m.x = -120;
      }
      if (m.y > WORLD_HEIGHT + 120) m.y = -120;
    }
    for (const h of this.hyacinths) {
      h.y += h.speed * dt;
      h.phase += dt * 1.4;
      if (h.y > WORLD_HEIGHT + 40) {
        h.y = -40;
        h.x = this.chapter.getShoreX(0) + 90 + Math.random() * 290;
      }
    }
    if (this.chapter.weather === 'rainy_haor') {
      for (const d of this.rainDrops) {
        d.x -= d.speed * 0.24 * dt;
        d.y += d.speed * dt;
        if (d.y > Math.max(this.height, 960)) {
          d.y = -30;
          d.x = Math.random() * (Math.max(this.width, 1500) + 260);
        }
        if (d.x < -60) {
          d.x = Math.max(this.width, 1500) + 120;
        }
      }
      for (const rp of this.rainRipples) {
        rp.r += dt * 18;
        rp.alpha = Math.max(0, 1 - rp.r / rp.maxR) * 0.42;
        if (rp.r >= rp.maxR) {
          const ry = 80 + Math.random() * (WORLD_HEIGHT - 160);
          rp.x = this.chapter.getShoreX(ry) + 32 + Math.random() * 360;
          rp.y = ry;
          rp.r = 1;
          rp.maxR = 14 + Math.random() * 14;
          rp.alpha = 0.42;
        }
      }
    }
  }

  private updatePlayer(dt: number): void {
    let ix = this.touchMove.x;
    let iy = this.touchMove.y;

    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) ix -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) ix += 1;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) iy -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) iy += 1;

    const mag = Math.hypot(ix, iy);
    const sneaking = this.isSneaking();
    const speed = sneaking ? 108 : 178;

    if (mag > 0.08) {
      const nx = ix / Math.max(1, mag);
      const ny = iy / Math.max(1, mag);
      const targetAngle = Math.atan2(ny, nx);
      this.rafi.angle = lerpAngle(this.rafi.angle, targetAngle, Math.min(1, dt * 12));

      const nextX = this.rafi.x + nx * speed * dt;
      const nextY = this.rafi.y + ny * speed * dt;
      const resolved = this.resolveCollisions(nextX, nextY, RAFI_RADIUS);
      this.rafi.x = resolved.x;
      this.rafi.y = resolved.y;
      this.rafi.moving = true;
      this.rafi.walkPhase += dt * (sneaking ? 6.8 : 10.6);

      this.rafi.stepTimer -= dt;
      if (this.rafi.stepTimer <= 0) {
        this.rafi.stepTimer = sneaking ? 0.44 : 0.29;
        this.sound.playFootstep(this.getSurfaceUnder(this.rafi.x, this.rafi.y), sneaking);
      }
    } else {
      this.rafi.moving = false;
      this.rafi.stepTimer = 0.08;
    }

    let cover: CoverZone | null = null;
    for (const z of this.chapter.coverZones) {
      if (dist(this.rafi.x, this.rafi.y, z.x, z.y) <= z.r) {
        cover = z;
        break;
      }
    }
    this.rafi.inCover = Boolean(cover);
    this.rafi.coverLabel = cover?.label ?? '';
  }

  private getSurfaceUnder(x: number, y: number): SurfaceKind {
    if (this.rafi.inCover) return 'cover';
    const pier = this.chapter.pierRect;
    if (x >= pier.x && x <= pier.x + pier.w && y >= pier.y && y <= pier.y + pier.h) {
      return 'wood';
    }
    for (const p of this.chapter.dirtPaths) {
      for (let i = 0; i < p.points.length - 1; i++) {
        const a = p.points[i];
        const b = p.points[i + 1];
        const l2 = (b.x - a.x) ** 2 + (b.y - a.y) ** 2;
        if (l2 === 0) continue;
        const t = clamp(((x - a.x) * (b.x - a.x) + (y - a.y) * (b.y - a.y)) / l2, 0, 1);
        const px = a.x + t * (b.x - a.x);
        const py = a.y + t * (b.y - a.y);
        if (dist(x, y, px, py) <= p.width * 0.55) {
          return 'dirt';
        }
      }
    }
    return 'grass';
  }

  private resolveCollisions(x: number, y: number, r: number): Vec2 {
    let rx = clamp(x, r + 24, WORLD_WIDTH - r - 24);
    let ry = clamp(y, r + 24, WORLD_HEIGHT - r - 24);

    const pier = this.chapter.pierRect;
    const onPier =
      rx >= pier.x - 10 &&
      rx <= pier.x + pier.w - 30 &&
      ry >= pier.y + 8 &&
      ry <= pier.y + pier.h - 8;

    if (!onPier) {
      const shoreLimit = this.chapter.getShoreX(ry) - r - 6;
      if (rx > shoreLimit) {
        rx = shoreLimit;
      }
    }

    for (const rect of this.chapter.rectObstacles) {
      const nearestX = clamp(rx, rect.x, rect.x + rect.w);
      const nearestY = clamp(ry, rect.y, rect.y + rect.h);
      const dx = rx - nearestX;
      const dy = ry - nearestY;
      const d = Math.hypot(dx, dy);
      if (d < r) {
        if (d > 0.0001) {
          rx = nearestX + (dx / d) * r;
          ry = nearestY + (dy / d) * r;
        } else {
          const left = rx - rect.x;
          const right = rect.x + rect.w - rx;
          const top = ry - rect.y;
          const bottom = rect.y + rect.h - ry;
          const min = Math.min(left, right, top, bottom);
          if (min === left) rx = rect.x - r;
          else if (min === right) rx = rect.x + rect.w + r;
          else if (min === top) ry = rect.y - r;
          else ry = rect.y + rect.h + r;
        }
      }
    }

    for (const c of this.chapter.circleObstacles) {
      const dx = rx - c.x;
      const dy = ry - c.y;
      const d = Math.hypot(dx, dy);
      const minD = r + c.r;
      if (d < minD && d > 0.0001) {
        rx = c.x + (dx / d) * minD;
        ry = c.y + (dy / d) * minD;
      }
    }

    return { x: rx, y: ry };
  }

  private updateSuspects(dt: number, checkGhatShortcut: boolean): void {
    for (const npc of this.suspects) {
      const wp = npc.waypoints[npc.waypointIndex];
      if (!wp) continue;

      if (npc.pauseTimer > 0) {
        npc.pauseTimer = Math.max(0, npc.pauseTimer - dt);
        npc.isMeeting = Boolean(wp.isMeeting && npc.pauseTimer > 0);
        if (wp.lookAngle !== undefined) {
          const scan = npc.isMeeting ? 0 : Math.sin(this.elapsedClock * 1.4) * 0.35;
          npc.angle = lerpAngle(npc.angle, wp.lookAngle + scan, Math.min(1, dt * 3));
        }
        if (npc.pauseTimer === 0) {
          npc.isMeeting = false;
          npc.waypointIndex = (npc.waypointIndex + 1) % npc.waypoints.length;
        }
        continue;
      }

      const dx = wp.x - npc.x;
      const dy = wp.y - npc.y;
      const d = Math.hypot(dx, dy);

      let speedMult = 1;
      if (
        checkGhatShortcut &&
        npc.id === 'courier' &&
        this.missionStep === MissionStep.TAIL_AND_PHOTO &&
        !this.evidencePhoto &&
        this.isInCameraRange() &&
        npc.waypointIndex !== 3
      ) {
        speedMult = 1.65;
      }

      if (d < 8) {
        npc.x = wp.x;
        npc.y = wp.y;
        npc.pauseTimer = wp.pauseDuration ?? 0.6;
        npc.isMeeting = Boolean(wp.isMeeting);
        if (npc.isMeeting && this.missionStep === MissionStep.TAIL_AND_PHOTO && !this.evidencePhoto) {
          this.showToast(this.chapter.toastMeeting);
        }
      } else {
        const vx = (dx / d) * npc.speed * speedMult;
        const vy = (dy / d) * npc.speed * speedMult;
        npc.x += vx * dt;
        npc.y += vy * dt;
        npc.angle = lerpAngle(npc.angle, Math.atan2(dy, dx), Math.min(1, dt * 7));
        npc.walkPhase += dt * 7.2 * speedMult;
      }
    }
  }

  private hasLineOfSight(ax: number, ay: number, bx: number, by: number): boolean {
    for (const rect of this.chapter.rectObstacles) {
      if (rect.kind === 'bench') continue;
      if (segmentIntersectsRect(ax, ay, bx, by, rect.x, rect.y, rect.w, rect.h)) {
        return false;
      }
    }
    return true;
  }

  private updateDetection(dt: number): void {
    const sneaking = this.isSneaking();
    let maxGainRate = 0;

    for (const npc of this.suspects) {
      const d = dist(npc.x, npc.y, this.rafi.x, this.rafi.y);
      let seen = false;
      let heard = false;

      const effectiveRange = this.rafi.inCover ? 56 : npc.visionRange;
      if (d <= effectiveRange) {
        const angleToRafi = Math.atan2(this.rafi.y - npc.y, this.rafi.x - npc.x);
        const angleDiff = Math.abs(normalizeAngle(angleToRafi - npc.angle));
        if (angleDiff <= npc.visionHalfAngle) {
          if (this.hasLineOfSight(npc.x, npc.y, this.rafi.x, this.rafi.y)) {
            seen = true;
          }
        }
      }

      if (!this.rafi.inCover && !sneaking && this.rafi.moving && d < 86) {
        heard = true;
      }

      if (seen) {
        const closeness = 1 - clamp(d / npc.visionRange, 0, 0.85);
        const rate = 28 + closeness * 48;
        if (rate > maxGainRate) {
          maxGainRate = rate;
          this.lastSuspicionSource = 'vision';
        }
        npc.alertLevel = Math.min(1, npc.alertLevel + dt * 2.6);
      } else if (heard) {
        const rate = 30;
        if (rate > maxGainRate) {
          maxGainRate = rate;
          this.lastSuspicionSource = 'noise';
        }
        npc.alertLevel = Math.min(1, npc.alertLevel + dt * 2.1);
        const angleToRafi = Math.atan2(this.rafi.y - npc.y, this.rafi.x - npc.x);
        npc.angle = lerpAngle(npc.angle, angleToRafi, Math.min(1, dt * 1.4));
      } else {
        npc.alertLevel = Math.max(0, npc.alertLevel - dt * 1.2);
      }
    }

    if (maxGainRate > 0) {
      this.suspicion = Math.min(100, this.suspicion + maxGainRate * dt);
      if (this.suspicion > this.peakSuspicion) {
        this.peakSuspicion = this.suspicion;
      }
    } else {
      const coolRate = this.rafi.inCover ? 26 : 16;
      this.suspicion = Math.max(0, this.suspicion - coolRate * dt);
    }

    this.sound.setSuspicionLevel(this.suspicion);

    if (this.suspicion >= 100) {
      this.suspicion = 100;
      this.peakSuspicion = 100;
      this.phase = GamePhase.CAUGHT;
      this.screenShake = 10;
      this.caughtHint =
        this.lastSuspicionSource === 'noise'
          ? CAUGHT_HINTS.closeNoise
          : `${this.chapter.coverStealthTip} ${CAUGHT_HINTS.visionCone}`;
      this.sound.playCaught();
      this.pushHud(true);
    }
  }

  private pushHud(force: boolean): void {
    const now = performance.now();
    if (!force && now - this.lastHudPush < 70) return;
    this.lastHudPush = now;
    this.callbacks.onHudUpdate({
      phase: this.phase,
      activeChapterId: this.chapterId,
      missionStep: this.missionStep,
      suspicion: this.suspicion,
      peakSuspicion: this.peakSuspicion,
      inCover: this.rafi.inCover,
      isSneaking: this.isSneaking(),
      coverLabel: this.rafi.coverLabel,
      cluesCollected: this.clues.filter((c) => c.collected).length,
      totalClues: this.clues.length,
      hasPhoto: Boolean(this.evidencePhoto),
      meetingActive: this.isMeetingActive(),
      inCameraRange: this.isInCameraRange(),
      cameraPrompt: this.getCameraPrompt(),
      inspectPrompt: this.getInspectPrompt(),
      caughtHint: this.caughtHint,
      toastText: this.toastText,
      muted: this.sound.isMuted(),
      masterVolume: this.sound.getVolume(),
      photo: this.evidencePhoto,
      clues: this.clues.map((c) => ({ ...c })),
      elapsedSeconds: Math.round(this.missionTimer),
    });
  }

  // ---------------------------------------------------------------------------
  // RENDERING
  // ---------------------------------------------------------------------------

  private render(): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    ctx.fillStyle = this.chapter.palette.bgOuter;
    ctx.fillRect(0, 0, this.width, this.height);

    const shakeX = this.screenShake > 0 ? (Math.random() - 0.5) * this.screenShake : 0;
    const shakeY = this.screenShake > 0 ? (Math.random() - 0.5) * this.screenShake : 0;

    ctx.save();
    ctx.translate(this.width / 2 + shakeX, this.height / 2 + shakeY);
    ctx.scale(this.cameraZoom, this.cameraZoom);
    ctx.translate(-this.cam.x, -this.cam.y);

    this.renderWorld(ctx, false);

    ctx.restore();

    // Screen-space atmospheric weather layer
    if (this.chapter.weather === 'dawn_mist') {
      this.renderDawnSunlightShafts(ctx);
    } else if (this.chapter.weather === 'rainy_haor') {
      this.renderRainOverlay(ctx);
    }

    const vig = ctx.createRadialGradient(
      this.width / 2,
      this.height / 2,
      Math.min(this.width, this.height) * 0.32,
      this.width / 2,
      this.height / 2,
      Math.max(this.width, this.height) * 0.72
    );
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    if (this.suspicion > 45) {
      const pulse = 0.5 + Math.sin(this.elapsedClock * 8) * 0.5;
      const dangerAlpha = 0.25 + ((this.suspicion - 45) / 55) * 0.35 + pulse * 0.08;
      vig.addColorStop(1, `rgba(115, 24, 18, ${dangerAlpha.toFixed(3)})`);
    } else {
      vig.addColorStop(1, this.chapter.palette.vignetteTint);
    }
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, this.width, this.height);

    ctx.restore();
  }

  private renderDawnSunlightShafts(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    const grad = ctx.createLinearGradient(this.width * 0.75, 0, this.width * 0.2, this.height * 0.9);
    grad.addColorStop(0, 'rgba(255, 224, 152, 0.14)');
    grad.addColorStop(0.5, 'rgba(190, 232, 220, 0.05)');
    grad.addColorStop(1, 'rgba(255, 224, 152, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);
    ctx.restore();
  }

  private renderRainOverlay(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.lineWidth = 1.25;
    for (const d of this.rainDrops) {
      ctx.strokeStyle = `rgba(196, 222, 244, ${d.alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(d.x - d.len * 0.24, d.y + d.len);
      ctx.stroke();
    }
    ctx.restore();
  }

  private renderWorld(ctx: CanvasRenderingContext2D, snapshotMode: boolean): void {
    const pal = this.chapter.palette;
    const groundGrad = ctx.createLinearGradient(0, 0, 1450, WORLD_HEIGHT);
    groundGrad.addColorStop(0, pal.groundStart);
    groundGrad.addColorStop(0.55, pal.groundMid);
    groundGrad.addColorStop(1, pal.groundEnd);
    ctx.fillStyle = groundGrad;
    ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

    for (const t of this.grassTufts) {
      ctx.fillStyle = t.tone;
      ctx.beginPath();
      ctx.ellipse(t.x, t.y, t.size * 1.4, t.size * 0.7, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const p of this.chapter.dirtPaths) {
      ctx.strokeStyle = pal.pathOuter;
      ctx.lineWidth = p.width + 18;
      ctx.beginPath();
      ctx.moveTo(p.points[0].x, p.points[0].y);
      for (let i = 1; i < p.points.length; i++) ctx.lineTo(p.points[i].x, p.points[i].y);
      ctx.stroke();

      ctx.strokeStyle = pal.pathMain;
      ctx.lineWidth = p.width;
      ctx.beginPath();
      ctx.moveTo(p.points[0].x, p.points[0].y);
      for (let i = 1; i < p.points.length; i++) ctx.lineTo(p.points[i].x, p.points[i].y);
      ctx.stroke();

      ctx.strokeStyle = pal.pathCenter;
      ctx.lineWidth = p.width * 0.48;
      ctx.beginPath();
      ctx.moveTo(p.points[0].x, p.points[0].y);
      for (let i = 1; i < p.points.length; i++) ctx.lineTo(p.points[i].x, p.points[i].y);
      ctx.stroke();
    }

    this.renderWater(ctx);
    this.renderPierAndBoat(ctx);

    if (!snapshotMode) {
      for (const npc of this.suspects) {
        this.renderVisionCone(ctx, npc);
      }
      this.renderClues(ctx);
    }

    this.renderStructuresBase(ctx);

    for (const sNpc of this.staticNpcs) {
      this.renderStaticNpc(ctx, sNpc);
    }
    for (const npc of this.suspects) {
      this.renderSuspectNpc(ctx, npc, snapshotMode);
    }

    const courier = this.getCourier();
    if (courier && courier.isMeeting) {
      const boatman = this.staticNpcs.find((n) => n.id === 'boatman');
      if (boatman) {
        const px = (courier.x + boatman.x) / 2;
        const py = (courier.y + boatman.y) / 2 + Math.sin(this.elapsedClock * 3) * 1.5;
        ctx.fillStyle = '#c89b62';
        ctx.strokeStyle = '#5c3f20';
        ctx.lineWidth = 1.6;
        ctx.fillRect(px - 8, py - 6, 16, 12);
        ctx.strokeRect(px - 8, py - 6, 16, 12);
      }
    }

    if (!snapshotMode) {
      this.renderRafi(ctx);
      this.renderGuidingArrow(ctx);
    }

    this.renderStructuresRoof(ctx);
    this.renderCoverZones(ctx);
    this.renderTreesAndPosts(ctx);
    this.renderLanternGlows(ctx);
    this.renderMistAndFireflies(ctx);

    if (!snapshotMode) {
      this.renderWorldLabels(ctx);
    }
  }

  private renderWater(ctx: CanvasRenderingContext2D): void {
    const ch = this.chapter;
    const pal = ch.palette;

    ctx.beginPath();
    ctx.moveTo(WORLD_WIDTH, 0);
    for (let y = 0; y <= WORLD_HEIGHT; y += 28) {
      ctx.lineTo(ch.getShoreX(y) - 34, y);
    }
    ctx.lineTo(WORLD_WIDTH, WORLD_HEIGHT);
    ctx.closePath();
    ctx.fillStyle = pal.shoreSand;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(WORLD_WIDTH, 0);
    for (let y = 0; y <= WORLD_HEIGHT; y += 28) {
      ctx.lineTo(ch.getShoreX(y) - 10, y);
    }
    ctx.lineTo(WORLD_WIDTH, WORLD_HEIGHT);
    ctx.closePath();
    ctx.fillStyle = pal.shoreWet;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(WORLD_WIDTH, 0);
    for (let y = 0; y <= WORLD_HEIGHT; y += 28) {
      ctx.lineTo(ch.getShoreX(y), y);
    }
    ctx.lineTo(WORLD_WIDTH, WORLD_HEIGHT);
    ctx.closePath();
    const waterGrad = ctx.createLinearGradient(1300, 0, WORLD_WIDTH, 0);
    waterGrad.addColorStop(0, pal.waterNear);
    waterGrad.addColorStop(0.35, pal.waterMid);
    waterGrad.addColorStop(1, pal.waterDeep);
    ctx.fillStyle = waterGrad;
    ctx.fill();

    const reflectGrad = ctx.createLinearGradient(1340, 0, 1780, WORLD_HEIGHT);
    reflectGrad.addColorStop(0, pal.waterReflectTop);
    reflectGrad.addColorStop(0.5, pal.waterReflectMid);
    reflectGrad.addColorStop(1, 'rgba(30, 58, 78, 0)');
    ctx.fillStyle = reflectGrad;
    ctx.fill();

    ctx.strokeStyle = pal.rippleColor;
    ctx.lineWidth = 2;
    for (let row = 0; row < 28; row++) {
      const y = ((row * 44 + this.elapsedClock * 18) % (WORLD_HEIGHT + 60)) - 30;
      const sx = ch.getShoreX(y) + 28 + (row % 5) * 78 + Math.sin(this.elapsedClock * 1.6 + row) * 14;
      ctx.beginPath();
      ctx.moveTo(sx, y);
      ctx.quadraticCurveTo(sx + 20, y + 6, sx + 44, y);
      ctx.stroke();
    }

    // Raindrop ripples on haor water in Chapter 3
    if (ch.weather === 'rainy_haor') {
      ctx.lineWidth = 1.4;
      for (const rp of this.rainRipples) {
        ctx.strokeStyle = `rgba(210, 232, 248, ${rp.alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(rp.x, rp.y, rp.r * 1.25, rp.r * 0.72, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    ctx.strokeStyle = 'rgba(220, 232, 230, 0.28)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let y = 0; y <= WORLD_HEIGHT; y += 20) {
      const x = ch.getShoreX(y) + 3 + Math.sin(this.elapsedClock * 2.2 + y * 0.04) * 3;
      if (y === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    for (const h of this.hyacinths) {
      const hx = h.x + Math.sin(h.phase) * 5;
      ctx.fillStyle = 'rgba(42, 76, 48, 0.85)';
      ctx.beginPath();
      ctx.ellipse(hx, h.y, h.r * 1.25, h.r * 0.85, h.phase * 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(164, 134, 188, 0.65)';
      ctx.beginPath();
      ctx.arc(hx + 2, h.y - 2, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private renderPierAndBoat(ctx: CanvasRenderingContext2D): void {
    const pier = this.chapter.pierRect;
    const pal = this.chapter.palette;

    ctx.fillStyle = 'rgba(8, 16, 20, 0.45)';
    ctx.fillRect(pier.x + 4, pier.y + 8, pier.w, pier.h);

    ctx.fillStyle = pal.pierBeam;
    for (let x = pier.x + 12; x <= pier.x + pier.w - 10; x += 38) {
      ctx.fillRect(x - 4, pier.y - 5, 8, pier.h + 10);
    }

    ctx.fillStyle = pal.pierWood;
    ctx.fillRect(pier.x, pier.y, pier.w, pier.h);
    ctx.strokeStyle = pal.pierPlankLine;
    ctx.lineWidth = 2;
    for (let x = pier.x; x < pier.x + pier.w; x += 14) {
      ctx.beginPath();
      ctx.moveTo(x, pier.y);
      ctx.lineTo(x, pier.y + pier.h);
      ctx.stroke();
    }
    ctx.fillStyle = pal.pierBeam;
    ctx.fillRect(pier.x, pier.y, pier.w, 6);
    ctx.fillRect(pier.x, pier.y + pier.h - 6, pier.w, 6);

    const bobY = Math.sin(this.elapsedClock * 1.9) * 3.5;
    const bobAngle = Math.sin(this.elapsedClock * 1.2) * 0.035;
    const bx = this.chapter.boatHome.x;
    const by = this.chapter.boatHome.y + bobY;

    ctx.strokeStyle = '#9a8468';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pier.x + pier.w - 6, pier.y + 12);
    ctx.quadraticCurveTo(bx - 42, by - 36, bx - 44, by - 22);
    ctx.stroke();

    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(bobAngle + 0.08);

    ctx.fillStyle = 'rgba(7, 15, 22, 0.5)';
    ctx.beginPath();
    ctx.ellipse(6, 10, 34, 86, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = this.chapterId === 2 ? '#4c3e2c' : this.chapterId === 3 ? '#463f3c' : '#5c3c24';
    ctx.strokeStyle = '#241a14';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, -84);
    ctx.quadraticCurveTo(36, -34, 30, 0);
    ctx.quadraticCurveTo(36, 34, 0, 84);
    ctx.quadraticCurveTo(-36, 34, -30, 0);
    ctx.quadraticCurveTo(-36, -34, 0, -84);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#332418';
    ctx.beginPath();
    ctx.moveTo(0, -68);
    ctx.quadraticCurveTo(24, -28, 22, 0);
    ctx.quadraticCurveTo(24, 28, 0, 68);
    ctx.quadraticCurveTo(-24, 28, -22, 0);
    ctx.quadraticCurveTo(-24, -28, 0, -68);
    ctx.closePath();
    ctx.fill();

    // Woven hood (ছই)
    ctx.fillStyle = this.chapterId === 2 ? '#6b6f47' : this.chapterId === 3 ? '#5f5c54' : '#8b6f47';
    ctx.strokeStyle = '#3c3121';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-22, -26, 44, 52, 8);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(40, 32, 20, 0.55)';
    for (let ry = -16; ry <= 16; ry += 8) {
      ctx.beginPath();
      ctx.moveTo(-21, ry);
      ctx.lineTo(21, ry);
      ctx.stroke();
    }

    ctx.fillStyle = '#ffcb6b';
    ctx.beginPath();
    ctx.arc(0, -56, 4.5, 0, Math.PI * 2);
    ctx.fill();
    const lg = ctx.createRadialGradient(0, -56, 2, 0, -56, 48);
    lg.addColorStop(0, 'rgba(255, 194, 92, 0.45)');
    lg.addColorStop(1, 'rgba(255, 194, 92, 0)');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(0, -56, 48, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  private renderVisionCone(ctx: CanvasRenderingContext2D, npc: SuspectNpc): void {
    const startA = npc.angle - npc.visionHalfAngle;
    const endA = npc.angle + npc.visionHalfAngle;

    const grad = ctx.createRadialGradient(npc.x, npc.y, 12, npc.x, npc.y, npc.visionRange);
    if (npc.alertLevel > 0.35 || this.suspicion > 55) {
      grad.addColorStop(0, 'rgba(220, 76, 62, 0.48)');
      grad.addColorStop(1, 'rgba(220, 76, 62, 0.04)');
    } else if (npc.alertLevel > 0.05) {
      grad.addColorStop(0, 'rgba(245, 166, 35, 0.42)');
      grad.addColorStop(1, 'rgba(245, 166, 35, 0.04)');
    } else {
      grad.addColorStop(0, 'rgba(250, 214, 120, 0.28)');
      grad.addColorStop(1, 'rgba(250, 214, 120, 0.02)');
    }

    const steps = 24;
    ctx.beginPath();
    ctx.moveTo(npc.x, npc.y);
    for (let i = 0; i <= steps; i++) {
      const a = startA + ((endA - startA) * i) / steps;
      let rayLen = npc.visionRange;
      for (let r = 24; r <= npc.visionRange; r += 16) {
        const tx = npc.x + Math.cos(a) * r;
        const ty = npc.y + Math.sin(a) * r;
        if (!this.hasLineOfSight(npc.x, npc.y, tx, ty)) {
          rayLen = Math.max(20, r - 8);
          break;
        }
      }
      ctx.lineTo(npc.x + Math.cos(a) * rayLen, npc.y + Math.sin(a) * rayLen);
    }
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.strokeStyle =
      npc.alertLevel > 0.35 ? 'rgba(220, 76, 62, 0.65)' : 'rgba(250, 214, 120, 0.32)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  private renderClues(ctx: CanvasRenderingContext2D): void {
    const showHighlight = this.missionStep !== MissionStep.TALK_HEADMASTER;
    for (const clue of this.clues) {
      if (clue.collected) continue;
      const pulse = 0.5 + Math.sin(this.elapsedClock * 4.2) * 0.5;
      if (showHighlight) {
        const glow = ctx.createRadialGradient(clue.x, clue.y, 4, clue.x, clue.y, 38 + pulse * 10);
        glow.addColorStop(0, 'rgba(248, 210, 106, 0.55)');
        glow.addColorStop(1, 'rgba(248, 210, 106, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(clue.x, clue.y, 38 + pulse * 10, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.save();
      ctx.translate(clue.x, clue.y);
      ctx.rotate(-0.18 + Math.sin(this.elapsedClock * 2) * 0.06);
      ctx.fillStyle = '#f2e6c9';
      ctx.strokeStyle = '#9c783d';
      ctx.lineWidth = 1.5;
      ctx.fillRect(-10, -12, 20, 24);
      ctx.strokeRect(-10, -12, 20, 24);
      ctx.fillStyle = '#755b33';
      ctx.fillRect(-6, -6, 12, 2);
      ctx.fillRect(-6, -1, 10, 2);
      ctx.fillRect(-6, 4, 12, 2);
      ctx.restore();
    }
  }

  private renderStructuresBase(ctx: CanvasRenderingContext2D): void {
    for (const r of this.chapter.rectObstacles) {
      if (r.kind === 'bench') {
        ctx.fillStyle = 'rgba(0,0,0,0.32)';
        ctx.fillRect(r.x + 3, r.y + 4, r.w, r.h);
        ctx.fillStyle = '#6a4b2f';
        ctx.strokeStyle = '#3a2716';
        ctx.lineWidth = 1.5;
        ctx.fillRect(r.x, r.y, r.w, r.h);
        ctx.strokeRect(r.x, r.y, r.w, r.h);
      } else if (r.kind === 'crate') {
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.fillRect(r.x + 4, r.y + 5, r.w, r.h);
        ctx.fillStyle = '#785735';
        ctx.strokeStyle = '#3b2916';
        ctx.lineWidth = 2;
        ctx.fillRect(r.x, r.y, r.w, r.h);
        ctx.strokeRect(r.x, r.y, r.w, r.h);
        ctx.beginPath();
        ctx.moveTo(r.x, r.y);
        ctx.lineTo(r.x + r.w, r.y + r.h);
        ctx.moveTo(r.x + r.w, r.y);
        ctx.lineTo(r.x, r.y + r.h);
        ctx.stroke();
      }
    }
  }

  private renderStructuresRoof(ctx: CanvasRenderingContext2D): void {
    for (const r of this.chapter.rectObstacles) {
      if (
        r.kind !== 'hut' &&
        r.kind !== 'tea_stall' &&
        r.kind !== 'police_outpost' &&
        r.kind !== 'stilt_hut' &&
        r.kind !== 'tea_bungalow'
      ) {
        continue;
      }

      ctx.fillStyle = 'rgba(8, 12, 12, 0.45)';
      ctx.fillRect(r.x + 10, r.y + 12, r.w, r.h);

      // Wooden stilts underneath Sundarbans huts
      if (r.kind === 'stilt_hut') {
        ctx.fillStyle = '#3b2f21';
        for (let sx = r.x + 12; sx <= r.x + r.w - 16; sx += 36) {
          ctx.fillRect(sx, r.y + r.h - 4, 8, 14);
        }
      }

      // Veranda strip on Sylhet tea bungalow
      if (r.kind === 'tea_bungalow') {
        ctx.fillStyle = '#c8bfb0';
        ctx.fillRect(r.x + 4, r.y + r.h - 14, r.w - 8, 14);
      } else {
        ctx.fillStyle = r.kind === 'police_outpost' ? '#9ba7ad' : '#857058';
        ctx.fillRect(r.x, r.y + r.h - 14, r.w, 14);
      }

      if (r.hasLitWindow) {
        ctx.fillStyle = '#ffbe5c';
        ctx.fillRect(r.x + r.w * 0.25, r.y + r.h - 10, 22, 6);
        if (r.kind === 'tea_stall' || r.kind === 'tea_bungalow') {
          ctx.fillRect(r.x + r.w * 0.62, r.y + r.h - 10, 24, 6);
        }
      }

      ctx.fillStyle = r.roofColor ?? '#554942';
      ctx.strokeStyle = '#25211e';
      ctx.lineWidth = 2.5;
      ctx.fillRect(r.x - 4, r.y - 4, r.w + 8, r.h - 4);
      ctx.strokeRect(r.x - 4, r.y - 4, r.w + 8, r.h - 4);

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 1.5;
      for (let x = r.x + 8; x < r.x + r.w; x += 12) {
        ctx.beginPath();
        ctx.moveTo(x, r.y - 2);
        ctx.lineTo(x, r.y + r.h - 10);
        ctx.stroke();
      }

      ctx.fillStyle = 'rgba(22, 18, 16, 0.45)';
      ctx.fillRect(r.x - 4, r.y + (r.h - 14) / 2 - 2, r.w + 8, 5);

      if (r.kind === 'tea_stall') {
        for (let i = 0; i < 3; i++) {
          const prog = (this.elapsedClock * 0.7 + i * 0.33) % 1;
          ctx.fillStyle = `rgba(244, 239, 230, ${(0.28 * (1 - prog)).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(
            r.x + 48 + Math.sin(this.elapsedClock * 2 + i) * 6,
            r.y + r.h - prog * 28,
            5 + prog * 8,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
      }

      if (r.kind === 'police_outpost') {
        ctx.fillStyle = '#296591';
        ctx.fillRect(r.x + 12, r.y + 8, r.w - 24, 8);
      }
    }
  }

  private renderCoverZones(ctx: CanvasRenderingContext2D): void {
    for (const z of this.chapter.coverZones) {
      const playerInside = dist(this.rafi.x, this.rafi.y, z.x, z.y) <= z.r;
      ctx.save();
      ctx.globalAlpha = playerInside ? 0.56 : 0.96;

      if (z.kind === 'bamboo') {
        ctx.fillStyle = 'rgba(10, 18, 12, 0.48)';
        ctx.beginPath();
        ctx.arc(z.x + 6, z.y + 8, z.r, 0, Math.PI * 2);
        ctx.fill();

        const sway = Math.sin(this.elapsedClock * 1.4 + z.x * 0.01) * 4;
        for (let i = 0; i < 9; i++) {
          const a = (i / 9) * Math.PI * 2 + 0.3;
          const rad = z.r * (i % 2 === 0 ? 0.52 : 0.34);
          const lx = z.x + Math.cos(a) * rad + sway;
          const ly = z.y + Math.sin(a) * rad;
          ctx.fillStyle = i % 2 === 0 ? '#1d4a2b' : '#28613a';
          ctx.beginPath();
          ctx.arc(lx, ly, z.r * 0.44, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#5f8f47';
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          ctx.beginPath();
          ctx.arc(
            z.x + Math.cos(a) * (z.r * 0.36) + sway * 1.1,
            z.y + Math.sin(a) * (z.r * 0.36),
            4.2,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
      } else if (z.kind === 'golpata') {
        // Sundarbans fan-shaped mangrove fronds (গোলপাতা ঝাড়)
        ctx.fillStyle = 'rgba(8, 22, 18, 0.5)';
        ctx.beginPath();
        ctx.arc(z.x + 5, z.y + 7, z.r, 0, Math.PI * 2);
        ctx.fill();

        const sway = Math.sin(this.elapsedClock * 1.2 + z.x * 0.012) * 3.5;
        const frondCount = 10;
        for (let i = 0; i < frondCount; i++) {
          const a = (i / frondCount) * Math.PI * 2 + sway * 0.015;
          ctx.save();
          ctx.translate(z.x, z.y);
          ctx.rotate(a);
          ctx.fillStyle = i % 2 === 0 ? '#1a4c3b' : '#276850';
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(z.r * 0.48, -14, z.r * 0.96, 0);
          ctx.quadraticCurveTo(z.r * 0.48, 14, 0, 0);
          ctx.fill();
          ctx.strokeStyle = 'rgba(130, 198, 152, 0.25)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(z.r * 0.85, 0);
          ctx.stroke();
          ctx.restore();
        }
        ctx.fillStyle = '#153b2e';
        ctx.beginPath();
        ctx.arc(z.x, z.y, 12, 0, Math.PI * 2);
        ctx.fill();
      } else if (z.kind === 'tea_row') {
        // Sylhet terraced manicured tea hedges (চা-গাছের সারি)
        ctx.fillStyle = 'rgba(8, 18, 14, 0.48)';
        ctx.beginPath();
        ctx.arc(z.x + 5, z.y + 6, z.r, 0, Math.PI * 2);
        ctx.fill();

        const rows = [-0.52, 0, 0.52];
        for (let i = 0; i < rows.length; i++) {
          const ry = z.y + rows[i] * z.r;
          const rw = i === 1 ? z.r * 0.92 : z.r * 0.72;
          ctx.fillStyle = '#1a4f34';
          ctx.beginPath();
          ctx.roundRect(z.x - rw, ry - 14, rw * 2, 28, 14);
          ctx.fill();
          ctx.fillStyle = '#2c764e';
          ctx.beginPath();
          ctx.roundRect(z.x - rw + 8, ry - 9, rw * 2 - 16, 14, 7);
          ctx.fill();
          ctx.fillStyle = '#52a36e';
          ctx.beginPath();
          ctx.roundRect(z.x - rw + 18, ry - 6, rw * 2 - 36, 5, 3);
          ctx.fill();
        }
      } else if (z.kind === 'haystack') {
        ctx.fillStyle = 'rgba(12, 14, 10, 0.45)';
        ctx.beginPath();
        ctx.arc(z.x + 6, z.y + 7, z.r, 0, Math.PI * 2);
        ctx.fill();

        const hg = ctx.createRadialGradient(z.x - 10, z.y - 10, 6, z.x, z.y, z.r);
        hg.addColorStop(0, '#d8aa50');
        hg.addColorStop(0.65, '#a87d32');
        hg.addColorStop(1, '#6f4e1c');
        ctx.fillStyle = hg;
        ctx.beginPath();
        ctx.arc(z.x, z.y, z.r, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = 'rgba(72, 48, 16, 0.4)';
        ctx.lineWidth = 2;
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(z.x + Math.cos(a) * 8, z.y + Math.sin(a) * 8);
          ctx.lineTo(z.x + Math.cos(a) * (z.r - 4), z.y + Math.sin(a) * (z.r - 4));
          ctx.stroke();
        }
      } else {
        ctx.fillStyle = 'rgba(18, 34, 24, 0.32)';
        ctx.beginPath();
        ctx.arc(z.x, z.y, z.r, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.translate(z.x + 8, z.y - 6);
        ctx.rotate(-0.35);
        ctx.fillStyle = '#5a3b24';
        ctx.strokeStyle = '#2d1c10';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, 32, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 220, 170, 0.16)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-24, 0);
        ctx.lineTo(24, 0);
        ctx.stroke();
        ctx.restore();

        const sacks = [
          { dx: -18, dy: 14, rx: 14, ry: 9, rot: 0.2 },
          { dx: -4, dy: 20, rx: 12, ry: 8, rot: -0.3 },
          { dx: -22, dy: 2, rx: 11, ry: 7, rot: 0.5 },
        ];
        for (const s of sacks) {
          ctx.fillStyle = '#9c8358';
          ctx.strokeStyle = '#4e3f27';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.ellipse(z.x + s.dx, z.y + s.dy, s.rx, s.ry, s.rot, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }

        ctx.strokeStyle = 'rgba(46, 158, 110, 0.5)';
        ctx.setLineDash([6, 6]);
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(z.x, z.y, z.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      if (playerInside) {
        ctx.globalAlpha = 0.85;
        ctx.strokeStyle = '#2e9e6e';
        ctx.setLineDash([7, 5]);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(z.x, z.y, z.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.restore();
    }
  }

  private renderTreesAndPosts(ctx: CanvasRenderingContext2D): void {
    for (const c of this.chapter.circleObstacles) {
      if (c.kind === 'lantern_post') {
        ctx.fillStyle = '#3b2c1d';
        ctx.beginPath();
        ctx.arc(c.x, c.y, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffcb6b';
        ctx.beginPath();
        ctx.arc(c.x, c.y, 3.2, 0, Math.PI * 2);
        ctx.fill();
        continue;
      }

      const canopyR = c.canopyR ?? 56;
      const sway = Math.sin(this.elapsedClock * 0.9 + c.x * 0.01) * 3;
      const playerNear = dist(this.rafi.x, this.rafi.y, c.x, c.y) < canopyR;

      ctx.fillStyle = 'rgba(8, 12, 10, 0.42)';
      ctx.beginPath();
      ctx.arc(c.x + 12, c.y + 12, canopyR * 0.95, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#4a3525';
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.globalAlpha = playerNear ? 0.52 : 0.94;
      const lobes = c.kind === 'banyan_tree' ? 11 : 7;
      for (let i = 0; i < lobes; i++) {
        const a = (i / lobes) * Math.PI * 2;
        const distR = canopyR * (c.kind === 'banyan_tree' ? 0.42 : 0.36);
        ctx.fillStyle = i % 2 === 0 ? '#1b3e26' : this.chapterId === 2 ? '#235947' : '#265332';
        ctx.beginPath();
        ctx.arc(
          c.x + Math.cos(a) * distR + sway,
          c.y + Math.sin(a) * distR,
          canopyR * (c.kind === 'banyan_tree' ? 0.55 : 0.58),
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
      ctx.restore();
    }
  }

  private renderCharacter(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    angle: number,
    walkPhase: number,
    shirtColor: string,
    bottomColor: string,
    opts?: {
      crouch?: boolean;
      alpha?: number;
      hasGamcha?: boolean;
      hasCamera?: boolean;
      isHeadmaster?: boolean;
      isPolice?: boolean;
    }
  ): void {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = opts?.alpha ?? 1;

    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    ctx.beginPath();
    ctx.ellipse(2, 6, opts?.crouch ? 13 : 15, opts?.crouch ? 9 : 11, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.rotate(angle);
    const swing = Math.sin(walkPhase) * (opts?.crouch ? 3.5 : 5.5);
    const scale = opts?.crouch ? 0.88 : 1;
    ctx.scale(scale, scale);

    ctx.fillStyle = bottomColor;
    ctx.beginPath();
    ctx.ellipse(swing, -6, 6, 4, 0, 0, Math.PI * 2);
    ctx.ellipse(-swing, 6, 6, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = shirtColor;
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(-8, -13, 16, 26, 7);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = shirtColor;
    ctx.beginPath();
    ctx.ellipse(-swing * 0.7, -14, 5, 3.5, 0, 0, Math.PI * 2);
    ctx.ellipse(swing * 0.7, 14, 5, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();

    if (opts?.hasGamcha) {
      ctx.fillStyle = '#c83e37';
      ctx.fillRect(-3, -13, 6, 26);
    }

    if (opts?.hasCamera) {
      ctx.fillStyle = '#2d3748';
      ctx.fillRect(6, 5, 6, 8);
      ctx.fillStyle = '#f5a623';
      ctx.beginPath();
      ctx.arc(10, 9, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = opts?.isHeadmaster ? '#c89b72' : '#b7825a';
    ctx.beginPath();
    ctx.arc(1, 0, 8.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = opts?.isPolice
      ? '#1d3247'
      : opts?.isHeadmaster
      ? '#d6d4cf'
      : '#1a1716';
    ctx.beginPath();
    ctx.arc(-1, 0, 8.4, Math.PI * 0.45, Math.PI * 1.55);
    ctx.fill();
    if (opts?.isPolice) {
      ctx.fillStyle = '#142535';
      ctx.beginPath();
      ctx.ellipse(4, 0, 5.5, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  private renderRafi(ctx: CanvasRenderingContext2D): void {
    const sneaking = this.isSneaking();
    if (this.rafi.inCover || sneaking) {
      ctx.strokeStyle = this.rafi.inCover
        ? 'rgba(46, 158, 110, 0.85)'
        : 'rgba(244, 239, 230, 0.35)';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(this.rafi.x, this.rafi.y, 20, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    this.renderCharacter(
      ctx,
      this.rafi.x,
      this.rafi.y,
      this.rafi.angle,
      this.rafi.moving ? this.rafi.walkPhase : 0,
      '#2c6e8f',
      '#27333d',
      {
        crouch: sneaking || this.rafi.inCover,
        alpha: this.rafi.inCover ? 0.48 : 1,
        hasCamera: true,
      }
    );

    if (this.rafi.inCover) {
      ctx.font = '600 12px "Hind Siliguri", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#8ef0c0';
      ctx.fillText('লুকানো অবস্থা', this.rafi.x, this.rafi.y - 26);
    }
  }

  private renderStaticNpc(ctx: CanvasRenderingContext2D, npc: StaticNpc): void {
    const isObjective =
      (npc.id === 'headmaster' &&
        (this.missionStep === MissionStep.TALK_HEADMASTER ||
          this.missionStep === MissionStep.REPORT_BACK)) ||
      (npc.id === 'police' && this.missionStep === MissionStep.REPORT_BACK);

    if (isObjective) {
      const pulse = 0.5 + Math.sin(this.elapsedClock * 4.5) * 0.5;
      ctx.strokeStyle = this.missionStep === MissionStep.REPORT_BACK ? '#2e9e6e' : '#f5a623';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(npc.x, npc.y, 22 + pulse * 8, 0, Math.PI * 2);
      ctx.stroke();
    }

    this.renderCharacter(
      ctx,
      npc.x,
      npc.y,
      npc.angle,
      0,
      npc.shirtColor,
      npc.bottomColor,
      {
        isHeadmaster: npc.id === 'headmaster',
        isPolice: npc.id === 'police',
      }
    );

    ctx.font = '600 12px "Hind Siliguri", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f4efe6';
    ctx.fillText(npc.name, npc.x, npc.y - 24);
  }

  private renderSuspectNpc(
    ctx: CanvasRenderingContext2D,
    npc: SuspectNpc,
    snapshotMode: boolean
  ): void {
    this.renderCharacter(
      ctx,
      npc.x,
      npc.y,
      npc.angle,
      npc.pauseTimer > 0 ? 0 : npc.walkPhase,
      npc.shirtColor,
      npc.lungiColor,
      { hasGamcha: npc.hasGamcha }
    );

    if (!snapshotMode && npc.alertLevel > 0.15) {
      ctx.font = '700 18px "Hind Siliguri", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = npc.alertLevel > 0.55 ? '#ff5a4d' : '#f5a623';
      ctx.fillText(npc.alertLevel > 0.55 ? '!' : '?', npc.x, npc.y - 26);
    }

    if (!snapshotMode) {
      ctx.font = '600 11px "Hind Siliguri", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(244, 239, 230, 0.85)';
      ctx.fillText(npc.name, npc.x, npc.y + 30);
    }
  }

  private renderGuidingArrow(ctx: CanvasRenderingContext2D): void {
    const target = this.getObjectiveTarget();
    if (!target) return;
    const d = dist(this.rafi.x, this.rafi.y, target.x, target.y);
    if (d < 85) return;

    const a = Math.atan2(target.y - this.rafi.y, target.x - this.rafi.x);
    const orbit = 38;
    const ax = this.rafi.x + Math.cos(a) * orbit;
    const ay = this.rafi.y + Math.sin(a) * orbit;

    ctx.save();
    ctx.translate(ax, ay);
    ctx.rotate(a);
    ctx.fillStyle = target.color;
    ctx.strokeStyle = '#121a16';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(10, 0);
    ctx.lineTo(-6, -6);
    ctx.lineTo(-3, 0);
    ctx.lineTo(-6, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  private renderLanternGlows(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const l of this.chapter.lanternLights) {
      const flicker = 0.92 + Math.sin(this.elapsedClock * 5.2 + l.flickerPhase) * 0.08;
      const r = l.radius * flicker;
      const g = ctx.createRadialGradient(l.x, l.y, 4, l.x, l.y, r);
      g.addColorStop(0, l.color);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(l.x, l.y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private renderMistAndFireflies(ctx: CanvasRenderingContext2D): void {
    const mistRgb = this.chapter.weather === 'dawn_mist' ? '210, 232, 224' : '182, 208, 212';
    for (const m of this.mistPuffs) {
      ctx.fillStyle = `rgba(${mistRgb}, ${m.alpha})`;
      ctx.beginPath();
      ctx.ellipse(m.x, m.y, m.rx, m.ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const f of this.fireflies) {
      const alpha = 0.25 + (Math.sin(f.phase) * 0.5 + 0.5) * 0.72;
      ctx.fillStyle = `rgba(246, 224, 118, ${(alpha * 0.35).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.size * 3.4, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(255, 244, 176, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private renderWorldLabels(ctx: CanvasRenderingContext2D): void {
    ctx.font = '600 13px "Hind Siliguri", sans-serif';
    ctx.textAlign = 'center';
    for (const l of this.chapter.worldLabels) {
      ctx.fillStyle = 'rgba(244, 239, 230, 0.55)';
      ctx.fillText(l.text, l.x, l.y);
    }
  }

  private renderMinimap(): void {
    if (!this.minimapCanvas || !this.minimapCtx) return;
    if (this.phase === GamePhase.TITLE || this.phase === GamePhase.MAP) return;

    const ch = this.chapter;
    const ctx = this.minimapCtx;
    const mw = this.minimapCanvas.width;
    const mh = this.minimapCanvas.height;
    const sx = mw / WORLD_WIDTH;
    const sy = mh / WORLD_HEIGHT;

    ctx.clearRect(0, 0, mw, mh);
    ctx.fillStyle = ch.palette.minimapGround;
    ctx.fillRect(0, 0, mw, mh);

    ctx.beginPath();
    ctx.moveTo(mw, 0);
    for (let y = 0; y <= WORLD_HEIGHT; y += 80) {
      ctx.lineTo(ch.getShoreX(y) * sx, y * sy);
    }
    ctx.lineTo(mw, mh);
    ctx.closePath();
    ctx.fillStyle = ch.palette.minimapWater;
    ctx.fill();

    ctx.strokeStyle = 'rgba(130, 102, 72, 0.7)';
    ctx.lineWidth = 3;
    for (const p of ch.dirtPaths) {
      ctx.beginPath();
      ctx.moveTo(p.points[0].x * sx, p.points[0].y * sy);
      for (let i = 1; i < p.points.length; i++) {
        ctx.lineTo(p.points[i].x * sx, p.points[i].y * sy);
      }
      ctx.stroke();
    }

    for (const z of ch.coverZones) {
      ctx.fillStyle = z.kind === 'haystack' ? 'rgba(204, 158, 72, 0.55)' : 'rgba(46, 158, 110, 0.55)';
      ctx.beginPath();
      ctx.arc(z.x * sx, z.y * sy, Math.max(3, z.r * sx), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = 'rgba(110, 116, 120, 0.75)';
    for (const r of ch.rectObstacles) {
      if (r.kind === 'bench' || r.kind === 'crate') continue;
      ctx.fillRect(r.x * sx, r.y * sy, Math.max(3, r.w * sx), Math.max(3, r.h * sy));
    }

    for (const c of this.clues) {
      if (c.collected) continue;
      ctx.fillStyle = '#f8d26a';
      ctx.beginPath();
      ctx.arc(c.x * sx, c.y * sy, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    const target = this.getObjectiveTarget();
    if (target) {
      const pulse = 0.5 + Math.sin(this.elapsedClock * 5) * 0.5;
      ctx.strokeStyle = target.color;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(target.x * sx, target.y * sy, 5 + pulse * 4, 0, Math.PI * 2);
      ctx.stroke();
    }

    for (const npc of this.suspects) {
      ctx.fillStyle = 'rgba(220, 76, 62, 0.25)';
      ctx.beginPath();
      ctx.moveTo(npc.x * sx, npc.y * sy);
      ctx.arc(npc.x * sx, npc.y * sy, 14, npc.angle - npc.visionHalfAngle, npc.angle + npc.visionHalfAngle);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#ef5345';
      ctx.beginPath();
      ctx.arc(npc.x * sx, npc.y * sy, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(this.rafi.x * sx, this.rafi.y * sy, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3cb4df';
    ctx.beginPath();
    ctx.arc(this.rafi.x * sx, this.rafi.y * sy, 2.3, 0, Math.PI * 2);
    ctx.fill();
  }
}
