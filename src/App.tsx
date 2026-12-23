import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera,
  EyeOff,
  FileText,
  MessageCircle,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  CaughtModal,
  DialogueModal,
  EvidenceLogModal,
  TitleOverlay,
  VictoryModal,
} from './components/GameModals';
import { TouchControls } from './components/TouchControls';
import { GameEngine } from './game/engine';
import { loadProgress, saveProgress } from './game/storage';
import {
  ActiveDialogue,
  ClueNote,
  EvidencePhoto,
  GamePhase,
  HudSnapshot,
  MISSION_LABELS,
  MissionStep,
  SavedProgress,
  toBengaliDigits,
} from './game/types';

const INITIAL_HUD: HudSnapshot = {
  phase: GamePhase.TITLE,
  missionStep: MissionStep.TALK_HEADMASTER,
  suspicion: 0,
  peakSuspicion: 0,
  inCover: false,
  isSneaking: false,
  coverLabel: '',
  cluesCollected: 0,
  totalClues: 2,
  hasPhoto: false,
  meetingActive: false,
  inCameraRange: false,
  interactPrompt: null,
  caughtHint: '',
  toastText: null,
  muted: false,
  photo: null,
  clues: [],
  elapsedSeconds: 0,
};

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const minimapRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<GameEngine | null>(null);

  const [savedProgress, setSavedProgress] = useState<SavedProgress>(() => loadProgress());
  const [hud, setHud] = useState<HudSnapshot>(() => ({
    ...INITIAL_HUD,
    muted: loadProgress().muted,
  }));
  const [dialogue, setDialogue] = useState<ActiveDialogue | null>(null);
  const [shutterKey, setShutterKey] = useState(0);
  const [victoryStats, setVictoryStats] = useState<{
    peakSuspicion: number;
    elapsedSeconds: number;
    photo: EvidencePhoto | null;
    clues: ClueNote[];
  } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const initial = loadProgress();

    const engine = new GameEngine(
      canvas,
      {
        onHudUpdate: (snapshot) => setHud(snapshot),
        onDialogueChange: (active) => setDialogue(active),
        onShutterFlash: () => setShutterKey((k) => k + 1),
        onChapterComplete: (payload) => {
          setVictoryStats(payload);
          setSavedProgress((prev) => {
            const stealthScore = Math.max(0, 100 - payload.peakSuspicion);
            const next: SavedProgress = {
              chapterCompleted: true,
              bestStealthScore: Math.max(prev.bestStealthScore, stealthScore),
              bestTimeSeconds:
                prev.bestTimeSeconds === null
                  ? payload.elapsedSeconds
                  : Math.min(prev.bestTimeSeconds, payload.elapsedSeconds),
              savedPhoto: payload.photo ?? prev.savedPhoto,
              savedClueIds: payload.clues.filter((c) => c.collected).map((c) => c.id),
              muted: prev.muted,
              timesPlayed: prev.timesPlayed + 1,
            };
            saveProgress(next);
            return next;
          });
        },
      },
      initial.muted
    );

    engineRef.current = engine;
    engine.setMinimapCanvas(minimapRef.current);
    engine.start();

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  // Re-attach minimap canvas whenever playing HUD mounts/unmounts
  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.setMinimapCanvas(minimapRef.current);
    }
  }, [hud.phase]);

  const handleStart = useCallback(() => {
    setVictoryStats(null);
    engineRef.current?.startNewGame();
  }, []);

  const handleRetry = useCallback(() => {
    setVictoryStats(null);
    engineRef.current?.restartMission();
  }, []);

  const handleTitle = useCallback(() => {
    engineRef.current?.returnToTitle();
  }, []);

  const handleToggleMute = useCallback(() => {
    const nextMuted = engineRef.current?.toggleMute() ?? false;
    setSavedProgress((prev) => {
      const next = { ...prev, muted: nextMuted };
      saveProgress(next);
      return next;
    });
  }, []);

  const handleMoveVector = useCallback((x: number, y: number) => {
    engineRef.current?.setTouchMove(x, y);
  }, []);

  const handleToggleSneak = useCallback(() => {
    engineRef.current?.toggleSneak();
  }, []);

  const handlePrimaryAction = useCallback(() => {
    engineRef.current?.triggerPrimaryAction();
  }, []);

  const handleAdvanceDialogue = useCallback(() => {
    engineRef.current?.advanceDialogue();
  }, []);

  const handleOpenEvidence = useCallback(() => {
    engineRef.current?.openEvidenceLog();
  }, []);

  const handleCloseEvidence = useCallback(() => {
    engineRef.current?.closeEvidenceLog();
  }, []);

  const suspicionInt = Math.round(hud.suspicion);
  const suspicionStatus =
    suspicionInt >= 70
      ? { label: 'বিপদ', barColor: 'bg-[#dc4c3e]', textColor: 'text-[#ff8f85]' }
      : suspicionInt >= 30
      ? { label: 'সতর্ক', barColor: 'bg-[#f5a623]', textColor: 'text-[#f8d26a]' }
      : { label: 'নিরাপদ', barColor: 'bg-[#2e9e6e]', textColor: 'text-[#8ef0c0]' };

  const missionInfo = MISSION_LABELS[hud.missionStep];
  const isPlayOverlayVisible = hud.phase !== GamePhase.TITLE;

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#121a16]">
      {/* Live 2D Rural Bengal Canvas */}
      <canvas
        ref={canvasRef}
        className="block h-full w-full"
        aria-label="নীরব প্রহরী গেম স্ক্রিন"
      />

      {/* Camera Shutter Flash */}
      {shutterKey > 0 && (
        <div
          key={shutterKey}
          className="pointer-events-none fixed inset-0 z-50 bg-[#f8f5ec] animate-shutter"
        />
      )}

      {/* Active Gameplay HUD */}
      {isPlayOverlayVisible && (
        <header className="pointer-events-none fixed inset-x-0 top-0 z-20 flex items-start justify-between gap-2 px-3 pt-3 md:px-5 md:pt-4">
          {/* Left: Objective Tracker */}
          <div className="pointer-events-auto max-w-[46vw] rounded-lg border border-[#f4efe6]/15 bg-[#121a1d]/86 px-3 py-2 backdrop-blur-md sm:max-w-xs md:px-4 md:py-2.5">
            <div className="flex flex-wrap items-center gap-x-2 text-[11px] text-[#f5a623] md:text-xs">
              <span className="font-semibold">{missionInfo.stepNum}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums text-[#f4efe6]/70">
                ছবি {hud.hasPhoto ? '✓' : '০/১'} · সূত্র {toBengaliDigits(hud.cluesCollected)}/{toBengaliDigits(hud.totalClues)}
              </span>
            </div>
            <p className="mt-0.5 truncate text-xs font-semibold text-[#f4efe6] md:text-sm">
              {missionInfo.title}
            </p>
            <p className="mt-0.5 hidden text-xs text-[#f4efe6]/65 sm:block">
              {missionInfo.detail}
            </p>
          </div>

          {/* Center: Suspicion Meter (সন্দেহ মিটার) */}
          <div className="pointer-events-auto flex min-w-[116px] flex-col items-center rounded-lg border border-[#f4efe6]/15 bg-[#121a1d]/86 px-3 py-2 backdrop-blur-md sm:min-w-[190px] md:min-w-[230px]">
            <div className="flex w-full items-center justify-between gap-2 text-[11px] md:text-xs">
              <span className="font-semibold text-[#f4efe6]/90">সন্দেহ মিটার</span>
              <span className={`tabular-nums font-semibold ${suspicionStatus.textColor}`}>
                {suspicionStatus.label} · {toBengaliDigits(suspicionInt)}%
              </span>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#f4efe6]/15">
              <div
                style={{ width: `${suspicionInt}%` }}
                className={`h-full transition-all duration-100 ${suspicionStatus.barColor}`}
              />
            </div>
            {(hud.inCover || hud.isSneaking) && (
              <div className="mt-1 hidden items-center gap-1.5 text-[11px] text-[#8ef0c0] sm:flex">
                <EyeOff className="h-3 w-3" />
                <span>{hud.inCover ? 'লুকানো অবস্থা' : 'নিঃশব্দে চলা চালু'}</span>
              </div>
            )}
          </div>

          {/* Right: Controls & Minimap */}
          <div className="pointer-events-auto flex flex-col items-end gap-2">
            <div className="flex items-center gap-1.5 md:gap-2">
              <button
                type="button"
                onClick={handleOpenEvidence}
                className="flex h-10 items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-[#f4efe6]/15 bg-[#121a1d]/86 px-3 text-xs font-semibold text-[#f4efe6] backdrop-blur-md transition-colors hover:border-[#f5a623]/60 hover:text-[#f5a623]"
              >
                <FileText className="h-4 w-4" />
                <span className="hidden sm:inline">প্রমাণ নথি</span>
              </button>
              <button
                type="button"
                onClick={handleToggleMute}
                aria-label={hud.muted ? 'শব্দ চালু করুন' : 'শব্দ বন্ধ করুন'}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#f4efe6]/15 bg-[#121a1d]/86 text-[#f4efe6] backdrop-blur-md transition-colors hover:border-[#f5a623]/60 hover:text-[#f5a623]"
              >
                {hud.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </button>
            </div>

            {/* Corner Minimap */}
            <div className="hidden overflow-hidden rounded-lg border border-[#f4efe6]/20 bg-[#121a1d]/88 p-1 shadow-lg backdrop-blur-md sm:block">
              <canvas
                ref={minimapRef}
                width={156}
                height={95}
                className="block rounded"
                aria-label="গ্রামের মিনিম্যাপ"
              />
              <div className="flex items-center justify-between px-1 pt-0.5 text-[10px] text-[#f4efe6]/60">
                <span>মিনিম্যাপ</span>
                <span>মেঘনা পাড় →</span>
              </div>
            </div>
          </div>
        </header>
      )}

      {/* Brief Dynamic Hint Toast */}
      {hud.phase === GamePhase.PLAYING && hud.toastText && (
        <div className="pointer-events-none fixed inset-x-0 top-24 z-20 flex justify-center px-4 md:top-20">
          <div className="rounded-lg border border-[#f5a623]/35 bg-[#131b1f]/90 px-4 py-2 text-center text-xs font-medium text-[#f8d26a] shadow-lg backdrop-blur-sm md:text-sm">
            {hud.toastText}
          </div>
        </div>
      )}

      {/* Contextual Action Prompt (Desktop + Clickable) */}
      {hud.phase === GamePhase.PLAYING && hud.interactPrompt && (
        <div className="pointer-events-none fixed inset-x-0 bottom-36 z-20 flex justify-center px-4 md:bottom-8">
          <button
            type="button"
            onClick={handlePrimaryAction}
            className={`pointer-events-auto flex items-center gap-2.5 whitespace-nowrap shrink-0 rounded-lg border px-5 py-2.5 text-sm font-bold shadow-xl transition-transform active:scale-95 ${
              hud.interactPrompt.canExecute
                ? 'border-[#f5a623] bg-[#f5a623] text-[#141a18] hover:bg-[#ffb742]'
                : 'border-[#f4efe6]/25 bg-[#131b1f]/90 text-[#f4efe6]/85'
            }`}
          >
            {hud.interactPrompt.kind === 'camera' ? (
              <Camera className="h-4 w-4" />
            ) : hud.interactPrompt.kind === 'clue' ? (
              <FileText className="h-4 w-4" />
            ) : (
              <MessageCircle className="h-4 w-4" />
            )}
            <span>{hud.interactPrompt.label}</span>
            <span className="hidden rounded border border-current/30 px-1.5 py-0.5 text-[11px] font-semibold md:inline">
              {hud.interactPrompt.keyHint}
            </span>
          </button>
        </div>
      )}

      {/* Desktop Quiet Controls Strip */}
      {hud.phase === GamePhase.PLAYING && !hud.interactPrompt && (
        <div className="pointer-events-none fixed bottom-4 left-5 z-10 hidden items-center gap-3 text-xs text-[#f4efe6]/55 md:flex">
          <span>WASD / তীরচিহ্ন: হাঁটা</span>
          <span aria-hidden="true">·</span>
          <span>Shift: নিঃশব্দে চলা</span>
          <span aria-hidden="true">·</span>
          <span>E: কথা / ছবি / সূত্র</span>
          <span aria-hidden="true">·</span>
          <span>Tab: প্রমাণ নথি</span>
        </div>
      )}

      {/* Mobile Touch Controls */}
      {hud.phase === GamePhase.PLAYING && (
        <TouchControls
          isSneaking={hud.isSneaking}
          inCover={hud.inCover}
          interactPrompt={hud.interactPrompt}
          onMoveVector={handleMoveVector}
          onToggleSneak={handleToggleSneak}
          onPrimaryAction={handlePrimaryAction}
        />
      )}

      {/* Overlays & Modals */}
      {hud.phase === GamePhase.TITLE && (
        <TitleOverlay savedProgress={savedProgress} onStart={handleStart} />
      )}

      {hud.phase === GamePhase.DIALOGUE && dialogue && (
        <DialogueModal dialogue={dialogue} onAdvance={handleAdvanceDialogue} />
      )}

      {hud.phase === GamePhase.EVIDENCE_LOG && (
        <EvidenceLogModal
          photo={hud.photo}
          clues={hud.clues}
          onClose={handleCloseEvidence}
        />
      )}

      {hud.phase === GamePhase.CAUGHT && (
        <CaughtModal
          hint={hud.caughtHint}
          onRetry={handleRetry}
          onTitle={handleTitle}
        />
      )}

      {hud.phase === GamePhase.VICTORY && victoryStats && (
        <VictoryModal
          peakSuspicion={victoryStats.peakSuspicion}
          elapsedSeconds={victoryStats.elapsedSeconds}
          photo={victoryStats.photo}
          clues={victoryStats.clues}
          onReplay={handleRetry}
          onTitle={handleTitle}
        />
      )}
    </div>
  );
}
