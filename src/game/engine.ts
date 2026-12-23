import { SoundEngine, SurfaceKind } from './audio';
import {
  CH2_CREEK_HALF_WIDTH,
  CHAPTER_CONFIGS,
  ChapterConfig,
  getCh2CreekCenterY,
  getCh2EastShoreX,
  getCh2SouthShoreY,
  getCh3HaorShoreY,
} from './chapters';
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
    for (let i = 0; i < 12; i++) {
      let hx = 1400;
      let hy = 400;
      if (ch.waterMode === 'sylhet_haor') {
        hx = 80 + Math.random() * (WORLD_WIDTH - 160);
        const shoreY = getCh3HaorShoreY(hx);
        hy = Math.max(24, shoreY - 26 - Math.random() * Math.max(40, shoreY - 56));
      } else if (ch.waterMode === 'sundarban_creek') {
        if (i < 8) {
          hy = 60 + Math.random() * (WORLD_HEIGHT - 160);
          hx = getCh2EastShoreX(hy) + 55 + Math.random() * 240;
        } else {
          hx = 120 + Math.random() * 1150;
          hy = getCh2SouthShoreY(hx) + 28 + Math.random() * 75;
        }
      } else {
        hx = ch.getShoreX(0) + 95 + Math.random() * 300;
        hy = Math.random() * WORLD_HEIGHT;
      }
      this.hyacinths.push({
        x: hx,
        y: hy,
        r: 8 + Math.random() * 10,
        speed: 12 + Math.random() * 10,
        phase: Math.random() * Math.PI * 2,
      });
    }

    this.grassTufts = [];
    const tones = ch.palette.grassTones;
    let attempts = 0;
    while (this.grassTufts.length < 210 && attempts < 900) {
      attempts++;
      const gx = 36 + Math.random() * (WORLD_WIDTH - 72);
      const gy = 36 + Math.random() * (WORLD_HEIGHT - 72);
      if (!ch.isWaterPoint(gx, gy) && !ch.isWaterPoint(gx + 14, gy) && !ch.isWaterPoint(gx, gy + 14)) {
        this.grassTufts.push({
          x: gx,
          y: gy,
          size: 4 + Math.random() * 6,
          tone: tones[this.grassTufts.length % tones.length],
        });
      }
    }

    this.rainDrops = [];
    this.rainRipples = [];
    if (ch.weather === 'rainy_haor') {
      for (let i = 0; i < 120; i++) {
        this.rainDrops.push({
          x: Math.random() * 1600,
          y: Math.random() * 980,
          len: 16 + Math.random() * 16,
          speed: 440 + Math.random() * 210,
          alpha: 0.16 + Math.random() * 0.18,
        });
      }
      for (let i = 0; i < 22; i++) {
        const rx = 50 + Math.random() * (WORLD_WIDTH - 100);
        const shoreY = ch.waterMode === 'sylhet_haor' ? getCh3HaorShoreY(rx) : WORLD_HEIGHT;
        const ry =
          ch.waterMode === 'sylhet_haor'
            ? 24 + Math.random() * Math.max(40, shoreY - 38)
            : 80 + Math.random() * (WORLD_HEIGHT - 160);
        this.rainRipples.push({
          x: ch.waterMode === 'sylhet_haor' ? rx : ch.getShoreX(ry) + 35 + Math.random() * 360,
          y: ry,
          r: Math.random() * 18,
          maxR: 16 + Math.random() * 15,
          alpha: 0.44,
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
      const isNorthHaor = this.chapter.waterMode === 'sylhet_haor';
      octx.translate(
        snapW / 2 - (isNorthHaor ? this.chapter.meetingPoint.x : this.chapter.meetingPoint.x + 28),
        snapH / 2 - (isNorthHaor ? this.chapter.meetingPoint.y - 36 : this.chapter.meetingPoint.y)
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

    const proximity = this.chapter.getWaterProximity(this.rafi.x, this.rafi.y);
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
      h.phase += dt * 1.4;
      if (this.chapter.waterMode === 'sylhet_haor') {
        h.x += h.speed * 0.55 * dt;
        if (h.x > WORLD_WIDTH + 40) {
          h.x = -35;
          const sy = getCh3HaorShoreY(0);
          h.y = Math.max(30, sy - 24 - Math.random() * Math.max(40, sy - 60));
        }
      } else if (this.chapter.waterMode === 'sundarban_creek') {
        h.y += h.speed * 0.7 * dt;
        if (h.y > WORLD_HEIGHT + 40) {
          h.y = -35;
          h.x = getCh2EastShoreX(0) + 55 + Math.random() * 240;
        }
      } else {
        h.y += h.speed * dt;
        if (h.y > WORLD_HEIGHT + 40) {
          h.y = -40;
          h.x = this.chapter.getShoreX(0) + 90 + Math.random() * 290;
        }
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
        rp.alpha = Math.max(0, 1 - rp.r / rp.maxR) * 0.44;
        if (rp.r >= rp.maxR) {
          if (this.chapter.waterMode === 'sylhet_haor') {
            const rx = 50 + Math.random() * (WORLD_WIDTH - 100);
            const shoreY = getCh3HaorShoreY(rx);
            rp.x = rx;
            rp.y = 24 + Math.random() * Math.max(40, shoreY - 38);
          } else {
            const ry = 80 + Math.random() * (WORLD_HEIGHT - 160);
            rp.x = this.chapter.getShoreX(ry) + 32 + Math.random() * 360;
            rp.y = ry;
          }
          rp.r = 1;
          rp.maxR = 14 + Math.random() * 14;
          rp.alpha = 0.44;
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

  private isOnWalkableDeck(x: number, y: number): boolean {
    const pier = this.chapter.pierRect;
    const isVerticalPier = this.chapter.waterMode === 'sylhet_haor';
    const onPier = isVerticalPier
      ? x >= pier.x + 6 && x <= pier.x + pier.w - 6 && y >= pier.y + 18 && y <= pier.y + pier.h + 12
      : x >= pier.x - 10 && x <= pier.x + pier.w - 24 && y >= pier.y + 6 && y <= pier.y + pier.h - 6;
    if (onPier) return true;

    for (const b of this.chapter.bridges) {
      if (x >= b.x + 4 && x <= b.x + b.w - 4 && y >= b.y - 8 && y <= b.y + b.h + 8) {
        return true;
      }
    }
    return false;
  }

  private getSurfaceUnder(x: number, y: number): SurfaceKind {
    if (this.rafi.inCover) return 'cover';
    const pier = this.chapter.pierRect;
    if (x >= pier.x && x <= pier.x + pier.w && y >= pier.y && y <= pier.y + pier.h) {
      return this.chapter.waterMode === 'sylhet_haor' ? 'dirt' : 'wood';
    }
    for (const b of this.chapter.bridges) {
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        return b.material === 'stone' ? 'dirt' : 'wood';
      }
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

  private isWaterBlocked(x: number, y: number, r: number): boolean {
    if (this.isOnWalkableDeck(x, y)) return false;
    const pad = Math.min(8, r * 0.55);
    return (
      this.chapter.isWaterPoint(x, y) ||
      this.chapter.isWaterPoint(x + pad, y) ||
      this.chapter.isWaterPoint(x - pad, y) ||
      this.chapter.isWaterPoint(x, y + pad) ||
      this.chapter.isWaterPoint(x, y - pad)
    );
  }

  private resolveCollisions(x: number, y: number, r: number): Vec2 {
    let rx = clamp(x, r + 24, WORLD_WIDTH - r - 24);
    let ry = clamp(y, r + 24, WORLD_HEIGHT - r - 24);

    if (this.chapter.waterMode === 'east_river') {
      if (!this.isOnWalkableDeck(rx, ry)) {
        const shoreLimit = this.chapter.getShoreX(ry) - r - 6;
        if (rx > shoreLimit) {
          rx = shoreLimit;
        }
      }
    } else if (this.isWaterBlocked(rx, ry, r)) {
      const prevX = this.rafi.x;
      const prevY = this.rafi.y;
      if (!this.isWaterBlocked(rx, prevY, r)) {
        ry = prevY;
      } else if (!this.isWaterBlocked(prevX, ry, r)) {
        rx = prevX;
      } else {
        rx = prevX;
        ry = prevY;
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
        !wp.isMeeting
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

    if (this.chapter.waterMode === 'sylhet_haor') {
      this.renderSylhetTeaTerraces(ctx);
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
    this.renderBridges(ctx);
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

  private renderSylhetTeaTerraces(ctx: CanvasRenderingContext2D): void {
    // Layered curved green tea-hill contour terraces across South & West slopes
    const terraces = [
      { cx: 340, cy: 960, rx: 560, ry: 310, rot: -0.18, fill: '#1b3d2f', rim: 'rgba(92, 168, 118, 0.22)' },
      { cx: 280, cy: 980, rx: 410, ry: 225, rot: -0.2, fill: '#224c38', rim: 'rgba(116, 198, 138, 0.25)' },
      { cx: 210, cy: 1020, rx: 270, ry: 145, rot: -0.22, fill: '#295b42', rim: 'rgba(140, 214, 158, 0.26)' },
      { cx: 980, cy: 760, rx: 480, ry: 230, rot: -0.12, fill: '#1a3a2d', rim: 'rgba(84, 156, 112, 0.18)' },
      { cx: 990, cy: 730, rx: 340, ry: 160, rot: -0.14, fill: '#204736', rim: 'rgba(104, 184, 128, 0.22)' },
      { cx: 1520, cy: 840, rx: 420, ry: 240, rot: 0.16, fill: '#1c3e2f', rim: 'rgba(92, 168, 118, 0.20)' },
      { cx: 1560, cy: 880, rx: 280, ry: 155, rot: 0.18, fill: '#234c3a', rim: 'rgba(116, 198, 138, 0.24)' },
    ];

    ctx.save();
    for (const t of terraces) {
      ctx.save();
      ctx.translate(t.cx, t.cy);
      ctx.rotate(t.rot);
      ctx.fillStyle = t.fill;
      ctx.beginPath();
      ctx.ellipse(0, 0, t.rx, t.ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = t.rim;
      ctx.lineWidth = 3;
      ctx.stroke();

      // Subtle terraced tea-row contour lines
      ctx.strokeStyle = 'rgba(72, 152, 102, 0.14)';
      ctx.lineWidth = 4;
      for (let k = 0.52; k <= 0.86; k += 0.17) {
        ctx.beginPath();
        ctx.ellipse(0, 0, t.rx * k, t.ry * k, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  private renderWater(ctx: CanvasRenderingContext2D): void {
    const ch = this.chapter;
    if (ch.waterMode === 'sundarban_creek') {
      this.renderSundarbanWater(ctx);
      return;
    }
    if (ch.waterMode === 'sylhet_haor') {
      this.renderSylhetHaorWater(ctx);
      return;
    }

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

    ctx.strokeStyle = 'rgba(220, 232, 230, 0.28)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let y = 0; y <= WORLD_HEIGHT; y += 20) {
      const x = ch.getShoreX(y) + 3 + Math.sin(this.elapsedClock * 2.2 + y * 0.04) * 3;
      if (y === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    this.renderHyacinths(ctx);
  }

  private renderSundarbanWater(ctx: CanvasRenderingContext2D): void {
    const pal = this.chapter.palette;

    // 1. East tidal canal muddy banks & water
    ctx.beginPath();
    ctx.moveTo(WORLD_WIDTH, 0);
    for (let y = 0; y <= WORLD_HEIGHT; y += 28) ctx.lineTo(getCh2EastShoreX(y) - 34, y);
    ctx.lineTo(WORLD_WIDTH, WORLD_HEIGHT);
    ctx.closePath();
    ctx.fillStyle = pal.shoreSand;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(WORLD_WIDTH, 0);
    for (let y = 0; y <= WORLD_HEIGHT; y += 28) ctx.lineTo(getCh2EastShoreX(y) - 10, y);
    ctx.lineTo(WORLD_WIDTH, WORLD_HEIGHT);
    ctx.closePath();
    ctx.fillStyle = pal.shoreWet;
    ctx.fill();

    // 2. South tidal canal muddy banks
    ctx.beginPath();
    ctx.moveTo(0, WORLD_HEIGHT);
    for (let x = 0; x <= WORLD_WIDTH; x += 28) ctx.lineTo(x, getCh2SouthShoreY(x) - 34);
    ctx.lineTo(WORLD_WIDTH, WORLD_HEIGHT);
    ctx.closePath();
    ctx.fillStyle = pal.shoreSand;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(0, WORLD_HEIGHT);
    for (let x = 0; x <= WORLD_WIDTH; x += 28) ctx.lineTo(x, getCh2SouthShoreY(x) - 10);
    ctx.lineTo(WORLD_WIDTH, WORLD_HEIGHT);
    ctx.closePath();
    ctx.fillStyle = pal.shoreWet;
    ctx.fill();

    // 3. Diagonal inland mangrove branch creek banks
    const creekPath = () => {
      ctx.beginPath();
      for (let x = -20; x <= WORLD_WIDTH + 20; x += 24) {
        const cy = getCh2CreekCenterY(x);
        if (x === -20) ctx.moveTo(x, cy);
        else ctx.lineTo(x, cy);
      }
    };
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    creekPath();
    ctx.strokeStyle = pal.shoreSand;
    ctx.lineWidth = CH2_CREEK_HALF_WIDTH * 2 + 52;
    ctx.stroke();

    creekPath();
    ctx.strokeStyle = pal.shoreWet;
    ctx.lineWidth = CH2_CREEK_HALF_WIDTH * 2 + 18;
    ctx.stroke();

    // 4. Water fills (East canal + South canal + Diagonal creek)
    const eastGrad = ctx.createLinearGradient(1260, 0, WORLD_WIDTH, 0);
    eastGrad.addColorStop(0, pal.waterNear);
    eastGrad.addColorStop(0.45, pal.waterMid);
    eastGrad.addColorStop(1, pal.waterDeep);

    ctx.beginPath();
    ctx.moveTo(WORLD_WIDTH, 0);
    for (let y = 0; y <= WORLD_HEIGHT; y += 28) ctx.lineTo(getCh2EastShoreX(y), y);
    ctx.lineTo(WORLD_WIDTH, WORLD_HEIGHT);
    ctx.closePath();
    ctx.fillStyle = eastGrad;
    ctx.fill();

    const southGrad = ctx.createLinearGradient(0, 860, 0, WORLD_HEIGHT);
    southGrad.addColorStop(0, pal.waterNear);
    southGrad.addColorStop(0.55, pal.waterMid);
    southGrad.addColorStop(1, pal.waterDeep);

    ctx.beginPath();
    ctx.moveTo(0, WORLD_HEIGHT);
    for (let x = 0; x <= WORLD_WIDTH; x += 28) ctx.lineTo(x, getCh2SouthShoreY(x));
    ctx.lineTo(WORLD_WIDTH, WORLD_HEIGHT);
    ctx.closePath();
    ctx.fillStyle = southGrad;
    ctx.fill();

    creekPath();
    ctx.strokeStyle = pal.waterNear;
    ctx.lineWidth = CH2_CREEK_HALF_WIDTH * 2;
    ctx.stroke();

    creekPath();
    ctx.strokeStyle = pal.waterMid;
    ctx.lineWidth = CH2_CREEK_HALF_WIDTH * 1.15;
    ctx.stroke();

    // Morning golden shimmer reflection
    const refl = ctx.createLinearGradient(1320, 0, 1780, WORLD_HEIGHT);
    refl.addColorStop(0, pal.waterReflectTop);
    refl.addColorStop(0.55, pal.waterReflectMid);
    refl.addColorStop(1, 'rgba(18, 44, 49, 0)');
    ctx.fillStyle = refl;
    ctx.fillRect(1260, 0, WORLD_WIDTH - 1260, WORLD_HEIGHT);

    // Animated ripples in East canal & South canal
    ctx.strokeStyle = pal.rippleColor;
    ctx.lineWidth = 1.8;
    for (let row = 0; row < 24; row++) {
      const y = ((row * 48 + this.elapsedClock * 15) % (WORLD_HEIGHT + 50)) - 25;
      const sx = getCh2EastShoreX(y) + 26 + (row % 4) * 76 + Math.sin(this.elapsedClock * 1.5 + row) * 12;
      ctx.beginPath();
      ctx.moveTo(sx, y);
      ctx.quadraticCurveTo(sx + 18, y + 5, sx + 40, y);
      ctx.stroke();
    }
    for (let i = 0; i < 14; i++) {
      const rx = ((i * 115 + this.elapsedClock * 20) % 1480) + 20;
      const ry = getCh2CreekCenterY(rx) + Math.sin(this.elapsedClock * 1.8 + i) * 12;
      if (rx < getCh2EastShoreX(ry) - 18) {
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx + 28, ry - 4);
        ctx.stroke();
      }
    }

    // Mangrove breathing roots (শ্বাসমূল) along wet muddy banks
    ctx.strokeStyle = '#3b4a33';
    ctx.lineWidth = 2;
    for (let x = 70; x < 1380; x += 62) {
      if (x > 670 && x < 815) continue; // Keep bridge landing clear
      const cy = getCh2CreekCenterY(x);
      for (const side of [-1, 1]) {
        const baseY = cy + side * (CH2_CREEK_HALF_WIDTH + 10);
        for (let k = -1; k <= 1; k++) {
          ctx.beginPath();
          ctx.moveTo(x + k * 7, baseY + side * 4);
          ctx.lineTo(x + k * 7, baseY - side * 5);
          ctx.stroke();
        }
      }
    }
    for (let y = 70; y < 860; y += 78) {
      if (y > 710 && y < 840) continue; // Keep trawler jetty clear
      const ex = getCh2EastShoreX(y) - 12;
      for (let k = -1; k <= 1; k++) {
        ctx.beginPath();
        ctx.moveTo(ex - 4, y + k * 8);
        ctx.lineTo(ex + 3, y + k * 8 - 7);
        ctx.stroke();
      }
    }

    // Lush floating Golpata islands in the wide eastern canal
    const islands = [
      { x: 1625, y: 185, r: 46 },
      { x: 1695, y: 365, r: 38 },
      { x: 1645, y: 965, r: 52 },
      { x: 295, y: 1098, r: 42 },
    ];
    for (const isl of islands) {
      ctx.fillStyle = pal.shoreWet;
      ctx.beginPath();
      ctx.ellipse(isl.x, isl.y, isl.r * 1.15, isl.r * 0.85, 0.2, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + Math.sin(this.elapsedClock + isl.x) * 0.04;
        ctx.save();
        ctx.translate(isl.x, isl.y);
        ctx.rotate(a);
        ctx.fillStyle = i % 2 === 0 ? '#1c513e' : '#2a6f56';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(isl.r * 0.45, -10, isl.r * 0.88, 0);
        ctx.quadraticCurveTo(isl.r * 0.45, 10, 0, 0);
        ctx.fill();
        ctx.restore();
      }
    }

    this.renderHyacinths(ctx);
  }

  private renderSylhetHaorWater(ctx: CanvasRenderingContext2D): void {
    const pal = this.chapter.palette;

    // Wet muddy pebble bank along the sprawling Northern Haor shoreline
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(WORLD_WIDTH, 0);
    for (let x = WORLD_WIDTH; x >= 0; x -= 28) ctx.lineTo(x, getCh3HaorShoreY(x) + 36);
    ctx.closePath();
    ctx.fillStyle = pal.shoreSand;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(WORLD_WIDTH, 0);
    for (let x = WORLD_WIDTH; x >= 0; x -= 28) ctx.lineTo(x, getCh3HaorShoreY(x) + 12);
    ctx.closePath();
    ctx.fillStyle = pal.shoreWet;
    ctx.fill();

    // Haor deep slate-blue water
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(WORLD_WIDTH, 0);
    for (let x = WORLD_WIDTH; x >= 0; x -= 28) ctx.lineTo(x, getCh3HaorShoreY(x));
    ctx.closePath();
    const haorGrad = ctx.createLinearGradient(0, 0, 0, 440);
    haorGrad.addColorStop(0, pal.waterDeep);
    haorGrad.addColorStop(0.52, pal.waterMid);
    haorGrad.addColorStop(1, pal.waterNear);
    ctx.fillStyle = haorGrad;
    ctx.fill();

    // Distant misty blue-green northern Meghalaya/Sylhet horizon hills
    ctx.save();
    ctx.fillStyle = 'rgba(28, 56, 70, 0.72)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    for (let x = 0; x <= WORLD_WIDTH; x += 60) {
      const h = 42 + Math.sin(x * 0.0045) * 18 + Math.cos(x * 0.009) * 10;
      ctx.lineTo(x, h);
    }
    ctx.lineTo(WORLD_WIDTH, 0);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(42, 76, 88, 0.48)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    for (let x = 0; x <= WORLD_WIDTH; x += 60) {
      const h = 24 + Math.cos(x * 0.0052 + 1.1) * 14;
      ctx.lineTo(x, h);
    }
    ctx.lineTo(WORLD_WIDTH, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Subtle rain reflection sheen across Haor
    const refl = ctx.createLinearGradient(0, 20, WORLD_WIDTH, 390);
    refl.addColorStop(0, pal.waterReflectTop);
    refl.addColorStop(0.65, pal.waterReflectMid);
    refl.addColorStop(1, 'rgba(16, 33, 51, 0)');
    ctx.fillStyle = refl;
    ctx.fillRect(0, 0, WORLD_WIDTH, 460);

    // Animated horizontal Haor ripples
    ctx.strokeStyle = pal.rippleColor;
    ctx.lineWidth = 1.8;
    for (let i = 0; i < 32; i++) {
      const rx = ((i * 78 + this.elapsedClock * 20) % (WORLD_WIDTH + 60)) - 30;
      const shoreY = getCh3HaorShoreY(rx);
      const ry = 28 + ((i * 37) % Math.max(40, Math.floor(shoreY - 46)));
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.quadraticCurveTo(rx + 22, ry + 4, rx + 46, ry);
      ctx.stroke();
    }

    // Shoreline foam line
    ctx.strokeStyle = 'rgba(205, 228, 240, 0.30)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let x = 0; x <= WORLD_WIDTH; x += 24) {
      const y = getCh3HaorShoreY(x) - 2 + Math.sin(this.elapsedClock * 2.2 + x * 0.03) * 3;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Raindrop ripples
    ctx.lineWidth = 1.4;
    for (const rp of this.rainRipples) {
      ctx.strokeStyle = `rgba(210, 232, 248, ${rp.alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(rp.x, rp.y, rp.r * 1.25, rp.r * 0.72, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Submerged Hizal / Koroch (হিজল-করচ) trees standing in the Haor water
    const hizalTrees = [
      { x: 185, y: 125, r: 30 },
      { x: 430, y: 158, r: 34 },
      { x: 645, y: 112, r: 28 },
      { x: 895, y: 175, r: 36 },
      { x: 1035, y: 132, r: 26 },
      { x: 1515, y: 175, r: 34 },
      { x: 1690, y: 245, r: 30 },
    ];
    for (const t of hizalTrees) {
      const pulse = Math.sin(this.elapsedClock * 2.1 + t.x * 0.05) * 4;
      ctx.strokeStyle = 'rgba(186, 222, 240, 0.25)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(t.x, t.y + 8, 18 + pulse, 10 + pulse * 0.5, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#3b2e24';
      ctx.fillRect(t.x - 4, t.y - 8, 8, 18);

      const sway = Math.sin(this.elapsedClock * 1.1 + t.x * 0.02) * 3;
      ctx.fillStyle = 'rgba(28, 66, 52, 0.88)';
      ctx.beginPath();
      ctx.arc(t.x + sway, t.y - 16, t.r * 0.72, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(44, 96, 70, 0.78)';
      ctx.beginPath();
      ctx.arc(t.x - 10 + sway, t.y - 10, t.r * 0.48, 0, Math.PI * 2);
      ctx.arc(t.x + 12 + sway, t.y - 12, t.r * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }

    this.renderHyacinths(ctx);
  }

  private renderHyacinths(ctx: CanvasRenderingContext2D): void {
    for (const h of this.hyacinths) {
      const hx = h.x + Math.sin(h.phase) * 5;
      ctx.fillStyle = 'rgba(42, 76, 48, 0.85)';
      ctx.beginPath();
      ctx.ellipse(hx, h.y, h.r * 1.25, h.r * 0.85, h.phase * 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle =
        this.chapter.waterMode === 'sylhet_haor'
          ? 'rgba(232, 198, 218, 0.65)'
          : 'rgba(164, 134, 188, 0.65)';
      ctx.beginPath();
      ctx.arc(hx + 2, h.y - 2, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private renderBridges(ctx: CanvasRenderingContext2D): void {
    for (const b of this.chapter.bridges) {
      ctx.save();
      // Drop shadow on creek water
      ctx.fillStyle = 'rgba(6, 16, 18, 0.48)';
      ctx.fillRect(b.x + 6, b.y + 8, b.w, b.h);

      // Timber support pilings
      ctx.fillStyle = '#332418';
      for (let py = b.y + 22; py <= b.y + b.h - 20; py += 46) {
        ctx.fillRect(b.x - 5, py - 5, 10, 10);
        ctx.fillRect(b.x + b.w - 5, py - 5, 10, 10);
      }

      // Bridge deck
      ctx.fillStyle = b.material === 'stone' ? '#62686c' : '#6c4d31';
      ctx.fillRect(b.x, b.y, b.w, b.h);

      // Individual planks across bridge
      ctx.strokeStyle = b.material === 'stone' ? '#3d4146' : '#3a2717';
      ctx.lineWidth = 2;
      for (let py = b.y + 10; py < b.y + b.h; py += 12) {
        ctx.beginPath();
        ctx.moveTo(b.x, py);
        ctx.lineTo(b.x + b.w, py);
        ctx.stroke();
      }

      // Side bamboo/wood handrails
      ctx.fillStyle = '#4a331f';
      ctx.fillRect(b.x, b.y, 7, b.h);
      ctx.fillRect(b.x + b.w - 7, b.y, 7, b.h);
      ctx.fillStyle = '#8b6844';
      ctx.fillRect(b.x + 1, b.y, 3, b.h);
      ctx.fillRect(b.x + b.w - 4, b.y, 3, b.h);

      ctx.restore();
    }
  }

  private renderPierAndBoat(ctx: CanvasRenderingContext2D): void {
    const pier = this.chapter.pierRect;
    const pal = this.chapter.palette;
    const isVerticalPier = this.chapter.waterMode === 'sylhet_haor';

    ctx.fillStyle = 'rgba(8, 16, 20, 0.45)';
    ctx.fillRect(pier.x + 4, pier.y + 8, pier.w, pier.h);

    ctx.fillStyle = pal.pierBeam;
    if (isVerticalPier) {
      for (let y = pier.y + 12; y <= pier.y + pier.h - 10; y += 40) {
        ctx.fillRect(pier.x - 5, y - 4, pier.w + 10, 8);
      }
    } else {
      for (let x = pier.x + 12; x <= pier.x + pier.w - 10; x += 38) {
        ctx.fillRect(x - 4, pier.y - 5, 8, pier.h + 10);
      }
    }

    ctx.fillStyle = pal.pierWood;
    ctx.fillRect(pier.x, pier.y, pier.w, pier.h);
    ctx.strokeStyle = pal.pierPlankLine;
    ctx.lineWidth = 2;
    if (isVerticalPier) {
      for (let y = pier.y; y < pier.y + pier.h; y += 22) {
        ctx.beginPath();
        ctx.moveTo(pier.x, y);
        ctx.lineTo(pier.x + pier.w, y);
        ctx.stroke();
      }
      ctx.fillStyle = pal.pierBeam;
      ctx.fillRect(pier.x, pier.y, 6, pier.h);
      ctx.fillRect(pier.x + pier.w - 6, pier.y, 6, pier.h);
    } else {
      for (let x = pier.x; x < pier.x + pier.w; x += 14) {
        ctx.beginPath();
        ctx.moveTo(x, pier.y);
        ctx.lineTo(x, pier.y + pier.h);
        ctx.stroke();
      }
      ctx.fillStyle = pal.pierBeam;
      ctx.fillRect(pier.x, pier.y, pier.w, 6);
      ctx.fillRect(pier.x, pier.y + pier.h - 6, pier.w, 6);
    }

    const bobY = Math.sin(this.elapsedClock * 1.9) * 3.5;
    const bobAngle = Math.sin(this.elapsedClock * 1.2) * 0.035;
    const bx = this.chapter.boatHome.x;
    const by = this.chapter.boatHome.y + bobY;

    ctx.strokeStyle = '#9a8468';
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (isVerticalPier) {
      ctx.moveTo(pier.x + pier.w / 2, pier.y + 8);
      ctx.quadraticCurveTo(bx - 18, by + 34, bx - 16, by + 22);
    } else {
      ctx.moveTo(pier.x + pier.w - 6, pier.y + 12);
      ctx.quadraticCurveTo(bx - 42, by - 36, bx - 44, by - 22);
    }
    ctx.stroke();

    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(bobAngle + this.chapter.boatAngle);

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

    if (ch.waterMode === 'sundarban_creek') {
      ctx.fillStyle = ch.palette.minimapWater;
      ctx.beginPath();
      ctx.moveTo(mw, 0);
      for (let y = 0; y <= WORLD_HEIGHT; y += 60) ctx.lineTo(getCh2EastShoreX(y) * sx, y * sy);
      ctx.lineTo(mw, mh);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(0, mh);
      for (let x = 0; x <= WORLD_WIDTH; x += 60) ctx.lineTo(x * sx, getCh2SouthShoreY(x) * sy);
      ctx.lineTo(mw, mh);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = ch.palette.minimapWater;
      ctx.lineWidth = Math.max(4, CH2_CREEK_HALF_WIDTH * 2 * sy);
      ctx.beginPath();
      for (let x = 0; x <= WORLD_WIDTH; x += 40) {
        const py = getCh2CreekCenterY(x) * sy;
        if (x === 0) ctx.moveTo(x * sx, py);
        else ctx.lineTo(x * sx, py);
      }
      ctx.stroke();

      ctx.fillStyle = '#9a7048';
      for (const b of ch.bridges) {
        ctx.fillRect(b.x * sx, b.y * sy, Math.max(4, b.w * sx), Math.max(6, b.h * sy));
      }
    } else if (ch.waterMode === 'sylhet_haor') {
      // Subtle curved green tea terraces on minimap
      ctx.fillStyle = 'rgba(44, 118, 78, 0.35)';
      ctx.beginPath();
      ctx.ellipse(340 * sx, 940 * sy, 460 * sx, 240 * sy, -0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(1010 * sx, 740 * sy, 360 * sx, 165 * sy, -0.12, 0, Math.PI * 2);
      ctx.fill();

      // Northern Haor water
      ctx.fillStyle = ch.palette.minimapWater;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(mw, 0);
      for (let x = WORLD_WIDTH; x >= 0; x -= 60) ctx.lineTo(x * sx, getCh3HaorShoreY(x) * sy);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(mw, 0);
      for (let y = 0; y <= WORLD_HEIGHT; y += 80) {
        ctx.lineTo(ch.getShoreX(y) * sx, y * sy);
      }
      ctx.lineTo(mw, mh);
      ctx.closePath();
      ctx.fillStyle = ch.palette.minimapWater;
      ctx.fill();
    }

    // Pier/jetty marker on minimap
    ctx.fillStyle = ch.waterMode === 'sylhet_haor' ? '#8c949c' : '#8d6844';
    ctx.fillRect(
      ch.pierRect.x * sx,
      ch.pierRect.y * sy,
      Math.max(4, ch.pierRect.w * sx),
      Math.max(4, ch.pierRect.h * sy)
    );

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
