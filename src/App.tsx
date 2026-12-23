import { useCallback, useEffect, useRef, useState } from 'react';
import {
  FileText,
  HelpCircle,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ActionDock } from './components/ActionDock';
import {
  CaughtModal,
  DialogueModal,
  EvidenceLogModal,
  RulesModal,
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
import { BengaliVoiceManager } from './game/voice';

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
  cameraPrompt: null,
  inspectPrompt: null,
  caughtHint: '',
  toastText: null,
  muted: false,
  masterVolume: 0.78,
  photo: null,
  clues: [],
  elapsedSeconds: 0,
};

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const minimapRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const voiceRef = useRef<BengaliVoiceManager | null>(null);

  const [savedProgress, setSavedProgress] = useState<SavedProgress>(() => loadProgress());
  const [hud, setHud] = useState<HudSnapshot>(() => {
    const initial = loadProgress();
    return {
      ...INITIAL_HUD,
      muted: initial.muted,
      masterVolume: initial.masterVolume,
    };
  });
  const [dialogue, setDialogue] = useState<ActiveDialogue | null>(null);
  const [shutterKey, setShutterKey] = useState(0);
  const [soundMenuOpen, setSoundMenuOpen] = useState(false);
  const [voiceMenuOpen, setVoiceMenuOpen] = useState(false);
  const [serverTtsAvailable, setServerTtsAvailable] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceSource, setVoiceSource] = useState<'tts' | 'browser' | 'none'>('none');
  const [victoryStats, setVictoryStats] = useState<{
    peakSuspicion: number;
    elapsedSeconds: number;
    photo: EvidencePhoto | null;
    clues: ClueNote[];
  } | null>(null);

  const persist = useCallback((updater: (prev: SavedProgress) => SavedProgress) => {
    setSavedProgress((prev) => {
      const next = updater(prev);
      saveProgress(next);
      return next;
    });
  }, []);

  useEffect(() => {
    const voice = new BengaliVoiceManager();
    voiceRef.current = voice;
    void voice.checkServerAvailability().then((ok) => setServerTtsAvailable(ok));
    return () => {
      voice.stop();
      voiceRef.current = null;
    };
  }, []);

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
          persist((prev) => {
            const stealthScore = Math.max(0, 100 - payload.peakSuspicion);
            return {
              ...prev,
              chapterCompleted: true,
              bestStealthScore: Math.max(prev.bestStealthScore, stealthScore),
              bestTimeSeconds:
                prev.bestTimeSeconds === null
                  ? payload.elapsedSeconds
                  : Math.min(prev.bestTimeSeconds, payload.elapsedSeconds),
              savedPhoto: payload.photo ?? prev.savedPhoto,
              savedClueIds: payload.clues.filter((c) => c.collected).map((c) => c.id),
              timesPlayed: prev.timesPlayed + 1,
            };
          });
        },
      },
      initial.muted,
      initial.masterVolume
    );

    engineRef.current = engine;
    engine.setMinimapCanvas(minimapRef.current);
    engine.start();

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, [persist]);

  // Speak Bengali dialogue line whenever active line changes
  const speakActiveLine = useCallback(
    (active: ActiveDialogue | null) => {
      const voice = voiceRef.current;
      if (!voice) return;
      if (!active) {
        voice.stop();
        setIsSpeaking(false);
        setVoiceSource('none');
        return;
      }
      const line = active.lines[active.lineIndex];
      if (!line) return;
      void voice.speak(line.text, line.character, {
        enabled: savedProgress.voiceEnabled && !hud.muted,
        useEnhancedTts: savedProgress.enhancedTtsEnabled,
        volume: hud.masterVolume,
        onStateChange: (speaking, source) => {
          setIsSpeaking(speaking);
          setVoiceSource(source);
        },
      });
    },
    [savedProgress.voiceEnabled, savedProgress.enhancedTtsEnabled, hud.muted, hud.masterVolume]
  );

  useEffect(() => {
    speakActiveLine(dialogue);
  }, [dialogue?.id, dialogue?.lineIndex]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!dialogue) {
      voiceRef.current?.stop();
    }
  }, [dialogue]);

  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.setMinimapCanvas(minimapRef.current);
    }
  }, [hud.phase]);

  const closeMenus = () => {
    setSoundMenuOpen(false);
    setVoiceMenuOpen(false);
  };

  const handleStart = useCallback(() => {
    closeMenus();
    setVictoryStats(null);
    engineRef.current?.startNewGame();
  }, []);

  const handleRetry = useCallback(() => {
    closeMenus();
    setVictoryStats(null);
    engineRef.current?.restartMission();
  }, []);

  const handleTitle = useCallback(() => {
    closeMenus();
    voiceRef.current?.stop();
    engineRef.current?.returnToTitle();
  }, []);

  const handleToggleMute = useCallback(() => {
    const nextMuted = engineRef.current?.toggleMute() ?? false;
    if (nextMuted) voiceRef.current?.stop();
    persist((prev) => ({ ...prev, muted: nextMuted }));
  }, [persist]);

  const handleVolumeChange = useCallback(
    (vol: number) => {
      engineRef.current?.setVolume(vol);
      persist((prev) => ({ ...prev, masterVolume: vol, muted: vol === 0 ? true : false }));
    },
    [persist]
  );

  const handleToggleVoice = useCallback(() => {
    persist((prev) => {
      const nextEnabled = !prev.voiceEnabled;
      if (!nextEnabled) voiceRef.current?.stop();
      return { ...prev, voiceEnabled: nextEnabled };
    });
  }, [persist]);

  const handleToggleEnhancedTts = useCallback(() => {
    persist((prev) => ({ ...prev, enhancedTtsEnabled: !prev.enhancedTtsEnabled }));
  }, [persist]);

  const handleToggleTouchControls = useCallback(() => {
    persist((prev) => ({ ...prev, showTouchControls: !prev.showTouchControls }));
  }, [persist]);

  const handleMoveVector = useCallback((x: number, y: number) => {
    engineRef.current?.setTouchMove(x, y);
  }, []);

  const handleToggleSneak = useCallback(() => {
    engineRef.current?.toggleSneak();
  }, []);

  const handleCameraAction = useCallback(() => {
    closeMenus();
    engineRef.current?.triggerCameraAction();
  }, []);

  const handleInspectAction = useCallback(() => {
    closeMenus();
    engineRef.current?.triggerInspectAction();
  }, []);

  const handleAdvanceDialogue = useCallback(() => {
    engineRef.current?.advanceDialogue();
  }, []);

  const handleReplayVoice = useCallback(() => {
    speakActiveLine(dialogue);
  }, [speakActiveLine, dialogue]);

  const handleTypewriterTick = useCallback((pitch: number) => {
    engineRef.current?.sound.playTypewriterTick(pitch);
  }, []);

  const handleOpenEvidence = useCallback(() => {
    closeMenus();
    engineRef.current?.openEvidenceLog();
  }, []);

  const handleCloseEvidence = useCallback(() => {
    engineRef.current?.closeEvidenceLog();
  }, []);

  const handleOpenRules = useCallback(() => {
    closeMenus();
    engineRef.current?.openRules();
  }, []);

  const handleCloseRules = useCallback(() => {
    engineRef.current?.closeRules();
  }, []);

  const suspicionInt = Math.round(hud.suspicion);
  const suspicionStatus =
    suspicionInt >= 70
      ? {
          label: 'বিপদ',
          barColor: 'bg-[#ef4444]',
          textColor: 'text-[#fca5a5]',
          borderColor: 'border-[#ef4444]/70',
        }
      : suspicionInt >= 30
      ? {
          label: 'সতর্ক',
          barColor: 'bg-[#f59e0b]',
          textColor: 'text-[#fde68a]',
          borderColor: 'border-[#f59e0b]/70',
        }
      : {
          label: 'নিরাপদ',
          barColor: 'bg-[#10b981]',
          textColor: 'text-[#6ee7b7]',
          borderColor: 'border-[#10b981]/55',
        };

  const missionInfo = MISSION_LABELS[hud.missionStep];
  const totalCollectedCount = hud.cluesCollected + (hud.hasPhoto ? 1 : 0);
  const totalRequiredCount = hud.totalClues + 1;
  const isPlayOverlayVisible = hud.phase !== GamePhase.TITLE;

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#0e1514]">
      {/* Live 2D Rural Bengal Canvas */}
      <canvas
        ref={canvasRef}
        onClick={closeMenus}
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

      {/* Uncluttered High-Contrast Dusk Glassmorphism Top Bar */}
      {isPlayOverlayVisible && (
        <header className="pointer-events-none fixed inset-x-0 top-0 z-20 flex items-start justify-between gap-2 px-3 pt-3 md:gap-3 md:px-5 md:pt-4">
          {/* LEFT: Suspicion Meter + Compact Mission Objective Card */}
          <div className="pointer-events-auto flex flex-col gap-2 sm:flex-row sm:items-stretch">
            <div
              className={`flex min-w-[148px] flex-col justify-center rounded-xl border-2 ${suspicionStatus.borderColor} bg-[#0a101c]/90 px-3.5 py-2 shadow-[0_8px_24px_rgba(0,0,0,0.48)] backdrop-blur-md sm:min-w-[195px]`}
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-[#f4efe6]">সন্দেহ মিটার</span>
                <span className={`tabular-nums font-bold ${suspicionStatus.textColor}`}>
                  {suspicionStatus.label} · {toBengaliDigits(suspicionInt)}%
                </span>
              </div>
              <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#f4efe6]/15">
                <div
                  style={{ width: `${suspicionInt}%` }}
                  className={`h-full transition-all duration-100 ${suspicionStatus.barColor}`}
                />
              </div>
            </div>

            <div className="max-w-[54vw] rounded-xl border-2 border-[#f4efe6]/18 bg-[#0a101c]/90 px-3.5 py-2 shadow-[0_8px_24px_rgba(0,0,0,0.48)] backdrop-blur-md sm:max-w-[260px]">
              <p className="text-[11px] font-bold text-[#fbbf24]">
                {missionInfo.stepNum} · {missionInfo.title}
              </p>
              <p className="mt-0.5 hidden text-xs text-[#cbd5e1] sm:block">
                {missionInfo.detail}
              </p>
            </div>
          </div>

          {/* RIGHT: Distinct Labeled Quick-Menu Buttons + Corner Minimap */}
          <div className="pointer-events-auto flex flex-col items-end gap-2">
            <div className="flex flex-wrap items-center justify-end gap-1.5 md:gap-2">
              {/* প্রমাণ নোট */}
              <button
                type="button"
                onClick={handleOpenEvidence}
                className="flex h-11 items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl border-2 border-[#fbbf24]/55 bg-[#0a101c]/90 px-3 text-xs font-bold text-[#f4efe6] shadow-lg backdrop-blur-md transition-all hover:border-[#fbbf24] hover:shadow-[0_0_16px_rgba(251,191,36,0.28)]"
              >
                <FileText className="h-4 w-4 text-[#fbbf24]" />
                <span className="hidden sm:inline">প্রমাণ নোট</span>
                <span className="tabular-nums rounded-md bg-[#fbbf24]/20 px-1.5 py-0.5 text-[11px] font-bold text-[#fde68a]">
                  {toBengaliDigits(totalCollectedCount)}/{toBengaliDigits(totalRequiredCount)}
                </span>
              </button>

              {/* সাউন্ড */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setVoiceMenuOpen(false);
                    setSoundMenuOpen((v) => !v);
                  }}
                  aria-expanded={soundMenuOpen}
                  className={`flex h-11 items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl border-2 px-3 text-xs font-bold shadow-lg backdrop-blur-md transition-all ${
                    hud.muted
                      ? 'border-[#ef4444]/60 bg-[#0a101c]/90 text-[#fca5a5]'
                      : 'border-[#f4efe6]/22 bg-[#0a101c]/90 text-[#f4efe6] hover:border-[#2dd4bf]'
                  }`}
                >
                  {hud.muted ? (
                    <VolumeX className="h-4 w-4" />
                  ) : (
                    <Volume2 className="h-4 w-4 text-[#5eead4]" />
                  )}
                  <span className="hidden lg:inline">সাউন্ড</span>
                </button>
                {soundMenuOpen && (
                  <div className="absolute right-0 top-13 z-30 w-56 rounded-xl border-2 border-[#f4efe6]/22 bg-[#0a101c]/95 p-3.5 shadow-2xl backdrop-blur-md">
                    <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#f4efe6]">
                      <span>আবহ ও শব্দ</span>
                      <button
                        type="button"
                        onClick={handleToggleMute}
                        className="rounded-md border border-[#f4efe6]/20 px-2 py-1 text-[11px] text-[#5eead4] hover:bg-[#f4efe6]/10"
                      >
                        {hud.muted ? 'চালু করুন' : 'মিউট করুন'}
                      </button>
                    </div>
                    <div className="mt-3">
                      <div className="mb-1 flex justify-between text-[11px] text-[#cbd5e1]">
                        <span>ভলিউম</span>
                        <span className="tabular-nums">
                          {toBengaliDigits(Math.round((hud.muted ? 0 : hud.masterVolume) * 100))}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.05}
                        value={hud.muted ? 0 : hud.masterVolume}
                        onChange={(e) => handleVolumeChange(Number(e.target.value))}
                        aria-label="মাস্টার ভলিউম"
                        className="w-full accent-[#fbbf24]"
                      />
                    </div>
                    <p className="mt-2 text-[10px] leading-snug text-[#94a3b8]">
                      মেঘনার ঢেউ, পাখি, ঝিঁঝিঁপোকা, বাঁশির সুর ও পদক্ষেপের শব্দ।
                    </p>
                  </div>
                )}
              </div>

              {/* ভয়েস */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setSoundMenuOpen(false);
                    setVoiceMenuOpen((v) => !v);
                  }}
                  aria-expanded={voiceMenuOpen}
                  className={`flex h-11 items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl border-2 px-3 text-xs font-bold shadow-lg backdrop-blur-md transition-all ${
                    savedProgress.voiceEnabled
                      ? 'border-[#38bdf8]/60 bg-[#0a101c]/90 text-[#bae6fd] hover:border-[#38bdf8]'
                      : 'border-[#f4efe6]/20 bg-[#0a101c]/90 text-[#94a3b8]'
                  }`}
                >
                  {savedProgress.voiceEnabled ? (
                    <Mic className="h-4 w-4 text-[#38bdf8]" />
                  ) : (
                    <MicOff className="h-4 w-4" />
                  )}
                  <span className="hidden lg:inline">ভয়েস</span>
                </button>
                {voiceMenuOpen && (
                  <div className="absolute right-0 top-13 z-30 w-60 rounded-xl border-2 border-[#f4efe6]/22 bg-[#0a101c]/95 p-3.5 shadow-2xl backdrop-blur-md">
                    <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#f4efe6]">
                      <span>বাংলা সংলাপ কণ্ঠ</span>
                      <button
                        type="button"
                        onClick={handleToggleVoice}
                        className="rounded-md border border-[#38bdf8]/40 px-2 py-1 text-[11px] text-[#7dd3fc] hover:bg-[#38bdf8]/15"
                      >
                        {savedProgress.voiceEnabled ? 'চালু' : 'বন্ধ'}
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={handleToggleEnhancedTts}
                      disabled={!serverTtsAvailable}
                      className={`mt-3 flex w-full items-center justify-between rounded-lg border px-2.5 py-2 text-left text-[11px] font-semibold transition-colors ${
                        !serverTtsAvailable
                          ? 'cursor-not-allowed border-[#f4efe6]/10 bg-[#11192a] text-[#64748b]'
                          : savedProgress.enhancedTtsEnabled
                          ? 'border-[#fbbf24]/60 bg-[#fbbf24]/15 text-[#fde68a]'
                          : 'border-[#f4efe6]/20 bg-[#11192a] text-[#cbd5e1] hover:border-[#fbbf24]/50'
                      }`}
                    >
                      <span>উন্নত এআই কণ্ঠ (TTS)</span>
                      <span>
                        {!serverTtsAvailable
                          ? 'অপ্রাপ্য'
                          : savedProgress.enhancedTtsEnabled
                          ? 'চালু'
                          : 'বন্ধ'}
                      </span>
                    </button>
                    <p className="mt-2 text-[10px] leading-snug text-[#94a3b8]">
                      ডিফল্টভাবে ব্রাউজারের ফ্রি বাংলা কণ্ঠ (bn-BD / bn-IN) ব্যবহৃত হয়। উন্নত কণ্ঠ ব্যর্থ হলে স্বয়ংক্রিয়ভাবে ব্রাউজার কণ্ঠে ফিরে আসে।
                    </p>
                  </div>
                )}
              </div>

              {/* নিয়ম (?) */}
              <button
                type="button"
                onClick={handleOpenRules}
                className="flex h-11 items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl border-2 border-[#f4efe6]/22 bg-[#0a101c]/90 px-3 text-xs font-bold text-[#f4efe6] shadow-lg backdrop-blur-md transition-all hover:border-[#fbbf24] hover:text-[#fde68a]"
              >
                <HelpCircle className="h-4 w-4 text-[#fbbf24]" />
                <span className="hidden sm:inline">নিয়ম</span>
              </button>
            </div>

            {/* Corner Minimap */}
            <div className="hidden overflow-hidden rounded-xl border-2 border-[#f4efe6]/20 bg-[#0a101c]/90 p-1.5 shadow-xl backdrop-blur-md sm:block">
              <canvas
                ref={minimapRef}
                width={156}
                height={95}
                className="block rounded-md"
                aria-label="গ্রামের মিনিম্যাপ"
              />
              <div className="flex items-center justify-between px-1 pt-1 text-[10px] font-medium text-[#cbd5e1]">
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
          <div className="rounded-xl border-2 border-[#fbbf24]/50 bg-[#0a101c]/92 px-4 py-2 text-center text-xs font-semibold text-[#fde68a] shadow-xl backdrop-blur-md md:text-sm">
            {hud.toastText}
          </div>
        </div>
      )}

      {/* PC-First Bottom Center Action Dock */}
      {hud.phase === GamePhase.PLAYING && (
        <ActionDock
          isSneaking={hud.isSneaking}
          inCover={hud.inCover}
          hasPhoto={hud.hasPhoto}
          showTouchControls={savedProgress.showTouchControls}
          cameraPrompt={hud.cameraPrompt}
          inspectPrompt={hud.inspectPrompt}
          onToggleSneak={handleToggleSneak}
          onCameraAction={handleCameraAction}
          onInspectAction={handleInspectAction}
          onToggleTouchControls={handleToggleTouchControls}
        />
      )}

      {/* Mobile Touch Controls (auto-shown on mobile, optional toggle on desktop) */}
      {hud.phase === GamePhase.PLAYING && (
        <TouchControls
          isSneaking={hud.isSneaking}
          inCover={hud.inCover}
          cameraPrompt={hud.cameraPrompt}
          inspectPrompt={hud.inspectPrompt}
          forceVisible={savedProgress.showTouchControls}
          onMoveVector={handleMoveVector}
          onToggleSneak={handleToggleSneak}
          onCameraAction={handleCameraAction}
          onInspectAction={handleInspectAction}
        />
      )}

      {/* Overlays & Modals */}
      {hud.phase === GamePhase.TITLE && (
        <TitleOverlay savedProgress={savedProgress} onStart={handleStart} />
      )}

      {hud.phase === GamePhase.DIALOGUE && dialogue && (
        <DialogueModal
          dialogue={dialogue}
          voiceEnabled={savedProgress.voiceEnabled && !hud.muted}
          isSpeaking={isSpeaking}
          voiceSource={voiceSource}
          onTypewriterTick={handleTypewriterTick}
          onReplayVoice={handleReplayVoice}
          onAdvance={handleAdvanceDialogue}
        />
      )}

      {hud.phase === GamePhase.EVIDENCE_LOG && (
        <EvidenceLogModal
          photo={hud.photo}
          clues={hud.clues}
          onClose={handleCloseEvidence}
        />
      )}

      {hud.phase === GamePhase.RULES && <RulesModal onClose={handleCloseRules} />}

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
