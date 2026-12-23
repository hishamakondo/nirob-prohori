import React, { useCallback, useRef, useState } from 'react';
import { Camera, EyeOff, FileText, Footprints, MessageCircle } from 'lucide-react';
import { InteractPrompt } from '../game/types';

interface TouchControlsProps {
  isSneaking: boolean;
  inCover: boolean;
  cameraPrompt: InteractPrompt | null;
  inspectPrompt: InteractPrompt | null;
  forceVisible: boolean;
  onMoveVector: (x: number, y: number) => void;
  onToggleSneak: () => void;
  onCameraAction: () => void;
  onInspectAction: () => void;
}

const STICK_MAX_RADIUS = 38;

export const TouchControls: React.FC<TouchControlsProps> = ({
  isSneaking,
  inCover,
  cameraPrompt,
  inspectPrompt,
  forceVisible,
  onMoveVector,
  onToggleSneak,
  onCameraAction,
  onInspectAction,
}) => {
  const baseRef = useRef<HTMLDivElement>(null);
  const pointerIdRef = useRef<number | null>(null);
  const [knob, setKnob] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const updateFromClient = useCallback(
    (clientX: number, clientY: number) => {
      const el = baseRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = clientX - cx;
      const dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      const clamped = Math.min(dist, STICK_MAX_RADIUS);
      const angle = Math.atan2(dy, dx);
      const kx = Math.cos(angle) * clamped;
      const ky = Math.sin(angle) * clamped;
      setKnob({ x: kx, y: ky });
      onMoveVector(kx / STICK_MAX_RADIUS, ky / STICK_MAX_RADIUS);
    },
    [onMoveVector]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== null) return;
    pointerIdRef.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClient(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;
    updateFromClient(e.clientX, e.clientY);
  };

  const resetStick = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;
    pointerIdRef.current = null;
    setKnob({ x: 0, y: 0 });
    onMoveVector(0, 0);
  };

  const cameraReady = Boolean(cameraPrompt?.canExecute);
  const inspectReady = Boolean(inspectPrompt?.canExecute);
  const InspectIcon = inspectPrompt?.kind === 'clue' ? FileText : MessageCircle;
  const visibilityClass = forceVisible ? 'flex' : 'flex md:hidden';

  return (
    <div
      className={`pointer-events-none fixed inset-x-0 z-20 items-end justify-between px-4 ${visibilityClass} ${
        forceVisible ? 'bottom-24 md:bottom-24' : 'bottom-5'
      }`}
    >
      {/* Virtual Thumbstick */}
      <div
        ref={baseRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={resetStick}
        onPointerCancel={resetStick}
        role="application"
        aria-label="হাঁটার জয়স্টিক"
        className="pointer-events-auto relative flex h-28 w-28 touch-none items-center justify-center rounded-full border-2 border-[#f4efe6]/28 bg-[#0a101c]/82 shadow-xl backdrop-blur-md"
      >
        <div className="h-12 w-12 rounded-full border border-dashed border-[#f4efe6]/25" />
        <div
          style={{
            transform: `translate(${knob.x}px, ${knob.y}px)`,
          }}
          className="absolute h-12 w-12 rounded-full border-2 border-[#fbbf24] bg-[#f5a623]/35 shadow-md transition-transform duration-75"
        />
      </div>

      {/* Right Action Buttons: Sneak, Inspect (Space), Camera (E) */}
      <div className="pointer-events-auto flex items-end gap-2.5">
        <button
          type="button"
          onClick={onToggleSneak}
          aria-pressed={isSneaking || inCover}
          className={`flex h-15 w-15 flex-col items-center justify-center rounded-full border-2 text-[11px] font-bold shadow-lg backdrop-blur-md transition-all active:scale-95 ${
            isSneaking || inCover
              ? 'border-[#2dd4bf] bg-[#0f3430]/92 text-[#99f6e4] shadow-[0_0_16px_rgba(45,212,191,0.4)]'
              : 'border-[#2e9e6e]/65 bg-[#0a101c]/88 text-[#f4efe6]'
          }`}
        >
          {isSneaking || inCover ? (
            <EyeOff className="mb-0.5 h-4 w-4" />
          ) : (
            <Footprints className="mb-0.5 h-4 w-4" />
          )}
          <span className="whitespace-nowrap">{isSneaking || inCover ? 'নিঃশব্দ' : 'হাঁটা'}</span>
        </button>

        <button
          type="button"
          onClick={onInspectAction}
          className={`flex h-16 w-16 flex-col items-center justify-center rounded-full border-2 text-[11px] font-bold shadow-lg backdrop-blur-md transition-all active:scale-95 ${
            inspectReady
              ? 'border-[#38bdf8] bg-[#0c2d42]/95 text-[#bae6fd] shadow-[0_0_18px_rgba(56,189,248,0.5)]'
              : 'border-[#f4efe6]/25 bg-[#0a101c]/85 text-[#f4efe6]/75'
          }`}
        >
          <InspectIcon className="mb-0.5 h-5 w-5" />
          <span className="whitespace-nowrap">
            {inspectPrompt?.kind === 'clue' ? 'সূত্র' : 'কথা'}
          </span>
        </button>

        <button
          type="button"
          onClick={onCameraAction}
          className={`flex h-18 w-18 flex-col items-center justify-center rounded-full border-2 text-[11px] font-bold shadow-xl backdrop-blur-md transition-all active:scale-95 ${
            cameraReady
              ? 'animate-pulse border-[#fbbf24] bg-[#f5a623] text-[#141a18] shadow-[0_0_22px_rgba(251,191,36,0.65)]'
              : 'border-[#f5a623]/60 bg-[#0a101c]/88 text-[#fde68a]'
          }`}
        >
          <Camera className="mb-0.5 h-6 w-6" />
          <span className="whitespace-nowrap">ছবি</span>
        </button>
      </div>
    </div>
  );
};
