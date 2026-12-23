import React from 'react';
import {
  Camera,
  EyeOff,
  FileText,
  Footprints,
  Gamepad2,
  MessageCircle,
  Move,
} from 'lucide-react';
import { InteractPrompt } from '../game/types';

interface ActionDockProps {
  isSneaking: boolean;
  inCover: boolean;
  hasPhoto: boolean;
  showTouchControls: boolean;
  cameraPrompt: InteractPrompt | null;
  inspectPrompt: InteractPrompt | null;
  onToggleSneak: () => void;
  onCameraAction: () => void;
  onInspectAction: () => void;
  onToggleTouchControls: () => void;
}

export const ActionDock: React.FC<ActionDockProps> = ({
  isSneaking,
  inCover,
  hasPhoto,
  showTouchControls,
  cameraPrompt,
  inspectPrompt,
  onToggleSneak,
  onCameraAction,
  onInspectAction,
  onToggleTouchControls,
}) => {
  const stealthActive = isSneaking || inCover;
  const cameraReady = Boolean(cameraPrompt?.canExecute);
  const cameraWaiting = Boolean(cameraPrompt && !cameraPrompt.canExecute);
  const inspectReady = Boolean(inspectPrompt?.canExecute);

  const InspectIcon = inspectPrompt?.kind === 'clue' ? FileText : MessageCircle;
  const inspectTitle =
    inspectPrompt?.kind === 'clue'
      ? 'সূত্র সংগ্রহ'
      : inspectPrompt?.kind === 'report'
      ? 'প্রমাণ জমা'
      : inspectPrompt?.kind === 'talk'
      ? 'কথা বলুন'
      : 'কথা / পরীক্ষা';

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-20 hidden justify-center px-4 md:flex">
      <nav
        aria-label="খেলার অ্যাকশন ডক"
        className="pointer-events-auto flex items-stretch gap-2.5 rounded-2xl border-2 border-[#f4efe6]/18 bg-[#0a101c]/90 p-2 shadow-[0_14px_38px_rgba(0,0,0,0.62)] backdrop-blur-md"
      >
        {/* 1. Movement Guide + optional Touch D-Pad toggle */}
        <div className="flex min-h-[58px] items-center gap-3 rounded-xl border-2 border-[#f4efe6]/14 bg-[#11192a]/85 px-3.5 py-2">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#f4efe6]/10 text-[#cbd5e1]">
            <Move className="h-5 w-5" />
          </div>
          <div className="flex flex-col">
            <span className="whitespace-nowrap text-sm font-bold text-[#f4efe6]">হাঁটা</span>
            <span className="whitespace-nowrap text-[11px] font-medium text-[#cbd5e1]">
              <kbd className="rounded border border-[#f4efe6]/25 bg-[#0a101c] px-1.5 py-0.5 text-[10px] font-bold text-[#f4efe6]">
                WASD
              </kbd>{' '}
              /{' '}
              <kbd className="rounded border border-[#f4efe6]/25 bg-[#0a101c] px-1.5 py-0.5 text-[10px] font-bold text-[#f4efe6]">
                তীর
              </kbd>
            </span>
          </div>
          <button
            type="button"
            onClick={onToggleTouchControls}
            aria-pressed={showTouchControls}
            title="স্ক্রিনে টাচ কন্ট্রোল চালু বা বন্ধ করুন"
            className={`ml-1 flex h-9 items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border px-2.5 text-[11px] font-semibold transition-colors ${
              showTouchControls
                ? 'border-[#38bdf8] bg-[#38bdf8]/20 text-[#bae6fd]'
                : 'border-[#f4efe6]/20 bg-[#0a101c]/70 text-[#cbd5e1] hover:border-[#f4efe6]/45 hover:text-white'
            }`}
          >
            <Gamepad2 className="h-3.5 w-3.5" />
            <span>টাচ</span>
          </button>
        </div>

        {/* 2. Sneak / Stealth Button (Shift) */}
        <button
          type="button"
          onClick={onToggleSneak}
          aria-pressed={stealthActive}
          className={`group flex min-h-[58px] items-center gap-3 whitespace-nowrap shrink-0 rounded-xl border-2 px-4 py-2 text-left transition-all active:scale-[0.98] ${
            stealthActive
              ? 'border-[#2dd4bf] bg-[#0f3430]/92 shadow-[0_0_20px_rgba(45,212,191,0.34)]'
              : 'border-[#2e9e6e]/65 bg-[#0d1f1e]/85 hover:border-[#34d399] hover:shadow-[0_0_16px_rgba(52,211,153,0.22)]'
          }`}
        >
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
              stealthActive
                ? 'bg-[#2dd4bf]/25 text-[#99f6e4]'
                : 'bg-[#2e9e6e]/20 text-[#6ee7b7]'
            }`}
          >
            {stealthActive ? <EyeOff className="h-5 w-5" /> : <Footprints className="h-5 w-5" />}
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-[#f4efe6]">চুপিচুপি</span>
              <kbd className="rounded border border-[#2dd4bf]/45 bg-[#0a101c] px-1.5 py-0.5 text-[10px] font-bold text-[#99f6e4]">
                Shift
              </kbd>
            </div>
            <span
              className={`text-[11px] font-semibold ${
                stealthActive ? 'text-[#5eead4]' : 'text-[#86efac]/80'
              }`}
            >
              {inCover
                ? 'লুকানো চালু'
                : isSneaking
                ? 'লুকানো চালু (নিঃশব্দ)'
                : 'আড়াল ও নিঃশব্দ চলা'}
            </span>
          </div>
        </button>

        {/* 3. Camera Photo Button (E) */}
        <button
          type="button"
          onClick={onCameraAction}
          className={`flex min-h-[58px] items-center gap-3 whitespace-nowrap shrink-0 rounded-xl border-2 px-4 py-2 text-left transition-all active:scale-[0.98] ${
            cameraReady
              ? 'animate-pulse border-[#fbbf24] bg-[#422b08]/95 shadow-[0_0_24px_rgba(251,191,36,0.52)] hover:bg-[#52360a]'
              : hasPhoto
              ? 'border-[#2e9e6e]/55 bg-[#0f221d]/80 text-[#a7f3d0]'
              : cameraWaiting
              ? 'border-[#f5a623]/80 bg-[#2b200d]/90 hover:border-[#fbbf24]'
              : 'border-[#f5a623]/55 bg-[#1b1918]/85 hover:border-[#fbbf24] hover:shadow-[0_0_16px_rgba(245,166,35,0.22)]'
          }`}
        >
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
              cameraReady
                ? 'bg-[#fbbf24] text-[#141a18]'
                : hasPhoto
                ? 'bg-[#2e9e6e]/25 text-[#86efac]'
                : 'bg-[#f5a623]/20 text-[#fcd34d]'
            }`}
          >
            <Camera className="h-5 w-5" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-[#f4efe6]">ছবি তুলুন</span>
              <kbd className="rounded border border-[#fbbf24]/55 bg-[#0a101c] px-1.5 py-0.5 text-[10px] font-bold text-[#fde68a]">
                E
              </kbd>
            </div>
            <span
              className={`text-[11px] font-semibold ${
                cameraReady
                  ? 'text-[#fde68a]'
                  : hasPhoto
                  ? 'text-[#86efac]'
                  : 'text-[#fcd34d]/80'
              }`}
            >
              {cameraReady
                ? 'এখনই ছবি তুলুন!'
                : hasPhoto
                ? 'ছবি সংরক্ষিত ✓'
                : cameraWaiting
                ? 'সাক্ষাতের অপেক্ষা...'
                : 'ঘাটের সাক্ষাৎ তুলুন'}
            </span>
          </div>
        </button>

        {/* 4. Talk / Inspect / Clue Button (Space) */}
        <button
          type="button"
          onClick={onInspectAction}
          className={`flex min-h-[58px] items-center gap-3 whitespace-nowrap shrink-0 rounded-xl border-2 px-4 py-2 text-left transition-all active:scale-[0.98] ${
            inspectReady
              ? 'border-[#38bdf8] bg-[#0c2d42]/95 shadow-[0_0_22px_rgba(56,189,248,0.44)] hover:bg-[#113954]'
              : 'border-[#f4efe6]/18 bg-[#11192a]/70 opacity-75 hover:opacity-100 hover:border-[#38bdf8]/45'
          }`}
        >
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
              inspectReady
                ? 'bg-[#38bdf8] text-[#08131d]'
                : 'bg-[#f4efe6]/10 text-[#94a3b8]'
            }`}
          >
            <InspectIcon className="h-5 w-5" />
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-[#f4efe6]">{inspectTitle}</span>
              <kbd
                className={`rounded border px-1.5 py-0.5 text-[10px] font-bold ${
                  inspectReady
                    ? 'border-[#7dd3fc] bg-[#0a101c] text-[#bae6fd]'
                    : 'border-[#f4efe6]/20 bg-[#0a101c] text-[#cbd5e1]'
                }`}
              >
                Space
              </kbd>
            </div>
            <span
              className={`text-[11px] font-semibold ${
                inspectReady ? 'text-[#bae6fd]' : 'text-[#94a3b8]'
              }`}
            >
              {inspectReady ? inspectPrompt?.label : 'কাছাকাছি কিছু নেই'}
            </span>
          </div>
        </button>
      </nav>
    </div>
  );
};
