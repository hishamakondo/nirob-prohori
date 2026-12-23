import React, { useCallback, useRef, useState } from 'react';
import { Camera, EyeOff, FileText, Footprints, MessageCircle } from 'lucide-react';
import { InteractPrompt } from '../game/types';

interface TouchControlsProps {
  isSneaking: boolean;
  inCover: boolean;
  interactPrompt: InteractPrompt | null;
  onMoveVector: (x: number, y: number) => void;
  onToggleSneak: () => void;
  onPrimaryAction: () => void;
}

const STICK_MAX_RADIUS = 38;

export const TouchControls: React.FC<TouchControlsProps> = ({
  isSneaking,
  inCover,
  interactPrompt,
  onMoveVector,
  onToggleSneak,
  onPrimaryAction,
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

  const actionKind = interactPrompt?.kind ?? 'camera';
  const actionReady = Boolean(interactPrompt?.canExecute);

  const ActionIcon =
    actionKind === 'talk' || actionKind === 'report'
      ? MessageCircle
      : actionKind === 'clue'
      ? FileText
      : Camera;

  const actionLabel =
    actionKind === 'talk'
      ? 'কথা'
      : actionKind === 'report'
      ? 'জমা দিন'
      : actionKind === 'clue'
      ? 'সূত্র নিন'
      : 'ছবি';

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex items-end justify-between px-4 pb-5 md:hidden">
      {/* Virtual Thumbstick */}
      <div
        ref={baseRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={resetStick}
        onPointerCancel={resetStick}
        role="application"
        aria-label="হাঁটার জয়স্টিক"
        className="pointer-events-auto relative flex h-28 w-28 touch-none items-center justify-center rounded-full border border-[#f4efe6]/20 bg-[#141c1f]/65 backdrop-blur-sm"
      >
        <div className="h-12 w-12 rounded-full border border-dashed border-[#f4efe6]/20" />
        <div
          style={{
            transform: `translate(${knob.x}px, ${knob.y}px)`,
          }}
          className="absolute h-12 w-12 rounded-full border border-[#f5a623]/70 bg-[#f5a623]/30 shadow-md transition-transform duration-75"
        />
      </div>

      {/* Right Action Buttons */}
      <div className="pointer-events-auto flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleSneak}
          aria-pressed={isSneaking}
          className={`flex h-16 w-16 flex-col items-center justify-center rounded-full border text-xs font-semibold transition-colors active:scale-95 ${
            isSneaking || inCover
              ? 'border-[#2e9e6e] bg-[#2e9e6e]/30 text-[#c9fae2]'
              : 'border-[#f4efe6]/25 bg-[#141c1f]/75 text-[#f4efe6]'
          }`}
        >
          {isSneaking ? <EyeOff className="mb-0.5 h-5 w-5" /> : <Footprints className="mb-0.5 h-5 w-5" />}
          <span className="whitespace-nowrap">{isSneaking ? 'নিঃশব্দ' : 'হাঁটা'}</span>
        </button>

        <button
          type="button"
          onClick={onPrimaryAction}
          className={`flex h-18 w-18 flex-col items-center justify-center rounded-full border text-xs font-bold transition-all active:scale-95 ${
            actionReady
              ? 'border-[#f5a623] bg-[#f5a623] text-[#141a18] shadow-lg'
              : 'border-[#f4efe6]/25 bg-[#141c1f]/75 text-[#f4efe6]/80'
          }`}
        >
          <ActionIcon className="mb-0.5 h-6 w-6" />
          <span className="whitespace-nowrap">{actionLabel}</span>
        </button>
      </div>
    </div>
  );
};
