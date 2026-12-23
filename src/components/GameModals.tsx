import React from 'react';
import {
  Camera,
  CheckCircle2,
  FileText,
  HeartHandshake,
  RotateCcw,
  ShieldAlert,
  X,
} from 'lucide-react';
import {
  ActiveDialogue,
  ClueNote,
  EvidencePhoto,
  SavedProgress,
  toBengaliDigits,
} from '../game/types';

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${toBengaliDigits(m)} মি. ${toBengaliDigits(s.toString().padStart(2, '0'))} সে.`;
}

interface TitleOverlayProps {
  savedProgress: SavedProgress;
  onStart: () => void;
}

export const TitleOverlay: React.FC<TitleOverlayProps> = ({ savedProgress, onStart }) => {
  return (
    <div className="fixed inset-0 z-30 flex flex-col justify-between bg-gradient-to-t from-[#0d1413]/92 via-[#0e1615]/58 to-[#0d1413]/68 px-6 py-8 md:px-14 md:py-12">
      <div className="flex items-center justify-between text-xs text-[#f4efe6]/75 md:text-sm">
        <span>অধ্যায় ১ · মেঘনা পাড়ের খেয়াঘাট</span>
        {savedProgress.chapterCompleted && (
          <span className="tabular-nums text-[#8ef0c0]">
            সর্বোচ্চ গোপনীয়তা {toBengaliDigits(savedProgress.bestStealthScore)}%
          </span>
        )}
      </div>

      <div className="max-w-xl animate-modal">
        <h1 className="font-display text-5xl font-bold tracking-tight text-[#f4efe6] [text-wrap:balance] sm:text-6xl md:text-7xl">
          নীরব প্রহরী
        </h1>
        <p className="mt-3 text-lg font-medium text-[#f5a623] md:text-xl">
          মেঘনা পাড়ের খেয়াঘাট
        </p>
        <p className="mt-5 max-w-lg text-base leading-relaxed text-[#f4efe6]/85 md:text-lg">
          সন্ধ্যা নামছে গ্রামে। বন্ধু সাব্বিরকে এক গোপন চক্রের ফাঁদ থেকে বাঁচাতে রাফির কাছে কোনো অস্ত্র নেই—আছে কেবল বুদ্ধি, নীরবতা আর একটি ক্যামেরা।
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-5">
          <button
            type="button"
            onClick={onStart}
            className="whitespace-nowrap shrink-0 rounded-md bg-[#f5a623] px-8 py-3.5 text-base font-bold text-[#141a18] transition-colors hover:bg-[#ffb742] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f5a623]"
          >
            {savedProgress.chapterCompleted ? 'আবার খেলুন' : 'খেলা শুরু করুন'}
          </button>
          <span className="text-xs text-[#f4efe6]/70 sm:text-sm">
            WASD / তীরচিহ্ন: হাঁটা · Shift: নিঃশব্দে চলা · E: কথা বা ছবি
          </span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#f4efe6]/60">
        <span>কোনো সহিংসতা নেই</span>
        <span aria-hidden="true">·</span>
        <span>সম্পূর্ণ বাংলা সচেতনতামূলক অভিযান</span>
        <span aria-hidden="true">·</span>
        <span>অগ্রগতি স্বয়ংক্রিয়ভাবে সংরক্ষিত হয়</span>
      </div>
    </div>
  );
};

interface DialogueModalProps {
  dialogue: ActiveDialogue;
  onAdvance: () => void;
}

export const DialogueModal: React.FC<DialogueModalProps> = ({ dialogue, onAdvance }) => {
  const line = dialogue.lines[dialogue.lineIndex];
  const isLast = dialogue.lineIndex === dialogue.lines.length - 1;

  return (
    <div className="fixed inset-x-0 bottom-4 z-40 flex justify-center px-4 md:bottom-8">
      <div className="w-full max-w-2xl animate-modal rounded-xl border border-[#f5a623]/35 bg-[#131b1f]/95 p-5 shadow-2xl backdrop-blur-md md:p-6">
        <div className="flex items-baseline justify-between gap-4 border-b border-[#f4efe6]/10 pb-2.5">
          <div className="flex flex-wrap items-baseline gap-2">
            <h2 className="font-display text-lg font-bold text-[#f5a623] md:text-xl">
              {line.speaker}
            </h2>
            <span className="text-xs text-[#f4efe6]/60">· {line.role}</span>
          </div>
          <span className="tabular-nums text-xs text-[#f4efe6]/55">
            {toBengaliDigits(dialogue.lineIndex + 1)}/{toBengaliDigits(dialogue.lines.length)}
          </span>
        </div>

        <p className="mt-3.5 text-base leading-relaxed text-[#f4efe6] md:text-lg">
          {line.text}
        </p>

        <div className="mt-5 flex items-center justify-between gap-4">
          <span className="hidden text-xs text-[#f4efe6]/50 sm:inline">
            Space / E অথবা বাটনে চাপ দিন
          </span>
          <button
            type="button"
            onClick={onAdvance}
            className="ml-auto whitespace-nowrap shrink-0 rounded-md bg-[#f5a623] px-6 py-2.5 text-sm font-bold text-[#141a18] transition-colors hover:bg-[#ffb742]"
          >
            {isLast ? 'বুঝেছি' : 'পরবর্তী'}
          </button>
        </div>
      </div>
    </div>
  );
};

interface EvidenceLogModalProps {
  photo: EvidencePhoto | null;
  clues: ClueNote[];
  onClose: () => void;
}

export const EvidenceLogModal: React.FC<EvidenceLogModalProps> = ({
  photo,
  clues,
  onClose,
}) => {
  const collectedCount = clues.filter((c) => c.collected).length;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#090e10]/78 p-4 backdrop-blur-sm">
      <div className="max-h-[88vh] w-full max-w-2xl animate-modal overflow-y-auto rounded-xl border border-[#f4efe6]/15 bg-[#151e22] p-5 shadow-2xl md:p-7">
        <div className="flex items-start justify-between gap-4 border-b border-[#f4efe6]/10 pb-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#f4efe6]">প্রমাণ নথি</h2>
            <p className="mt-1 text-xs text-[#f4efe6]/65 sm:text-sm">
              ছবি: {photo ? 'সংরক্ষিত' : 'বাকি'} · গোপন সূত্র: {toBengaliDigits(collectedCount)}/{toBengaliDigits(clues.length)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="flex h-10 w-10 items-center justify-center rounded-md border border-[#f4efe6]/15 text-[#f4efe6]/80 transition-colors hover:bg-[#f4efe6]/10 hover:text-[#f4efe6]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Photographic Evidence */}
        <div className="mt-5">
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#f5a623]">
            <Camera className="h-4 w-4" />
            <span>খেয়াঘাটের গোপন ছবি</span>
          </div>
          {photo ? (
            <div className="overflow-hidden rounded-lg border border-[#f4efe6]/15 bg-[#0e1416]">
              {photo.dataUrl ? (
                <img
                  src={photo.dataUrl}
                  alt="খেয়াঘাটের গোপন সাক্ষাতের ছবি"
                  className="w-full object-cover"
                />
              ) : (
                <div className="flex h-40 items-center justify-center text-sm text-[#f4efe6]/60">
                  ছবি সংরক্ষিত হয়েছে
                </div>
              )}
              <div className="p-3.5">
                <p className="text-sm leading-relaxed text-[#f4efe6]/90">{photo.caption}</p>
                <p className="mt-1 text-xs text-[#f4efe6]/55">{photo.capturedAtLabel}</p>
              </div>
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-[#f4efe6]/20 bg-[#10171a] px-5 py-8 text-center text-sm text-[#f4efe6]/60">
              এখনও কোনো ছবি তোলা হয়নি। খেয়াঘাটের বাঁশঝাড়ে লুকিয়ে থেকে মাঝি ও মন্টুর সাক্ষাতের সময় E বাটনে চাপ দিন।
            </div>
          )}
        </div>

        {/* Clue Notes */}
        <div className="mt-6">
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#f5a623]">
            <FileText className="h-4 w-4" />
            <span>সংগৃহীত গোপন সূত্র</span>
          </div>
          <div className="space-y-3">
            {clues.map((clue) => (
              <div
                key={clue.id}
                className="rounded-lg border border-[#f4efe6]/12 bg-[#10171a] p-4"
              >
                {clue.collected ? (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-[#f4efe6]">{clue.title}</h3>
                      <span className="flex items-center gap-1 text-xs text-[#8ef0c0]">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        পাওয়া গেছে
                      </span>
                    </div>
                    <p className="mt-2 font-display text-sm leading-relaxed text-[#f8d26a]">
                      {clue.quote}
                    </p>
                    <p className="mt-1.5 text-xs text-[#f4efe6]/70">{clue.summary}</p>
                  </>
                ) : (
                  <p className="text-sm text-[#f4efe6]/50">
                    অজানা সূত্র · স্থান: {clue.locationLabel}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="whitespace-nowrap shrink-0 rounded-md bg-[#f4efe6] px-6 py-2.5 text-sm font-bold text-[#141a18] transition-colors hover:bg-white"
          >
            খেলায় ফিরুন
          </button>
        </div>
      </div>
    </div>
  );
};

interface CaughtModalProps {
  hint: string;
  onRetry: () => void;
  onTitle: () => void;
}

export const CaughtModal: React.FC<CaughtModalProps> = ({ hint, onRetry, onTitle }) => {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#120908]/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md animate-modal rounded-xl border border-[#dc4c3e]/45 bg-[#1b1414] p-6 text-center shadow-2xl">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#dc4c3e]/20 text-[#ff867a]">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h2 className="font-display mt-4 text-2xl font-bold text-[#f4efe6]">
          সন্দেহভাজনরা টের পেয়ে গেছে
        </h2>
        <p className="mt-2 text-sm text-[#f4efe6]/75">
          রাফি সাবধানে পিছিয়ে এসেছে—কেউ চিনতে পারেনি। আবার একটু বেশি সতর্ক হয়ে চেষ্টা করুন।
        </p>

        <div className="mt-5 rounded-lg border border-[#f5a623]/25 bg-[#121719] p-4 text-left text-sm leading-relaxed text-[#f8d26a]">
          <strong className="block text-[#f5a623]">পরামর্শ:</strong>
          {hint}
        </div>

        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={onRetry}
            className="flex items-center gap-2 whitespace-nowrap shrink-0 rounded-md bg-[#f5a623] px-6 py-2.5 text-sm font-bold text-[#141a18] transition-colors hover:bg-[#ffb742]"
          >
            <RotateCcw className="h-4 w-4" />
            আবার চেষ্টা করুন
          </button>
          <button
            type="button"
            onClick={onTitle}
            className="whitespace-nowrap shrink-0 rounded-md border border-[#f4efe6]/20 px-4 py-2.5 text-sm font-medium text-[#f4efe6]/85 hover:bg-[#f4efe6]/10"
          >
            মূল পর্দা
          </button>
        </div>
      </div>
    </div>
  );
};

interface VictoryModalProps {
  peakSuspicion: number;
  elapsedSeconds: number;
  photo: EvidencePhoto | null;
  clues: ClueNote[];
  onReplay: () => void;
  onTitle: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  peakSuspicion,
  elapsedSeconds,
  photo,
  clues,
  onReplay,
  onTitle,
}) => {
  const stealthScore = Math.max(0, 100 - peakSuspicion);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#0a1410]/85 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-2xl animate-modal overflow-y-auto rounded-xl border border-[#2e9e6e]/40 bg-[#141e1b] p-6 shadow-2xl md:p-8">
        <div className="flex items-center gap-3 text-[#8ef0c0]">
          <HeartHandshake className="h-7 w-7 shrink-0" />
          <span className="text-sm font-semibold">অধ্যায় ১ সমাপ্ত · মেঘনা পাড়ের খেয়াঘাট</span>
        </div>

        <h2 className="font-display mt-3 text-3xl font-bold text-[#f4efe6] [text-wrap:balance]">
          সাব্বিরকে বাঁচানোর প্রথম ধাপ সফল
        </h2>
        <p className="mt-3 text-base leading-relaxed text-[#f4efe6]/85">
          রাফির সংগৃহীত ছবি ও দুটি গোপন সূত্রের সাহায্যে পুলিশ ফাঁড়ি খেয়াঘাটের পাচার পথটি বন্ধ করতে পেরেছে। শফিকুল স্যার ও পরিবারের ভালোবাসায় সাব্বির আবারও স্কুলে ও বন্ধুদের মাঝে ফিরে আসার সাহস পাচ্ছে।
        </p>

        {/* Unboxed tabular stats row */}
        <div className="mt-6 grid grid-cols-3 gap-4 border-y border-[#f4efe6]/12 py-4">
          <div>
            <p className="text-xs text-[#f4efe6]/60">গোপনীয়তা স্কোর</p>
            <p className="tabular-nums mt-1 text-2xl font-bold text-[#8ef0c0]">
              {toBengaliDigits(stealthScore)}%
            </p>
          </div>
          <div>
            <p className="text-xs text-[#f4efe6]/60">ব্যয়িত সময়</p>
            <p className="tabular-nums mt-1 text-2xl font-bold text-[#f4efe6]">
              {formatDuration(elapsedSeconds)}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#f4efe6]/60">জমা প্রমাণ</p>
            <p className="tabular-nums mt-1 text-2xl font-bold text-[#f5a623]">
              {toBengaliDigits(clues.filter((c) => c.collected).length + (photo ? 1 : 0))}/{toBengaliDigits(clues.length + 1)}
            </p>
          </div>
        </div>

        {/* Captured photo recap */}
        {photo?.dataUrl && (
          <div className="mt-5 overflow-hidden rounded-lg border border-[#f4efe6]/15 bg-[#0e1513]">
            <img
              src={photo.dataUrl}
              alt="সংগৃহীত প্রমাণ ছবি"
              className="max-h-56 w-full object-cover"
            />
            <p className="px-4 py-2.5 text-xs text-[#f4efe6]/75">{photo.caption}</p>
          </div>
        )}

        {/* Heartfelt Youth Awareness Message */}
        <div className="mt-5 rounded-lg border border-[#f5a623]/25 bg-[#101816] p-4">
          <h3 className="text-sm font-bold text-[#f5a623]">তরুণদের জন্য একটি বার্তা</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[#f4efe6]/85">
            মাদকের ফাঁদে কোনো বন্ধু জড়িয়ে পড়লে তাকে এড়িয়ে যাবেন না, আবার নিজেও একা ঝুঁকি নেবেন না। বিশ্বস্ত শিক্ষক, অভিভাবক বা স্থানীয় প্রশাসনের কাছে দ্রুত জানান—সঠিক সময়ের একটুকু সাহস একটি সুন্দর জীবন বাঁচাতে পারে।
          </p>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={onTitle}
            className="whitespace-nowrap shrink-0 rounded-md border border-[#f4efe6]/20 px-5 py-2.5 text-sm font-medium text-[#f4efe6]/85 hover:bg-[#f4efe6]/10"
          >
            মূল পর্দা
          </button>
          <button
            type="button"
            onClick={onReplay}
            className="whitespace-nowrap shrink-0 rounded-md bg-[#f5a623] px-6 py-2.5 text-sm font-bold text-[#141a18] transition-colors hover:bg-[#ffb742]"
          >
            পুনরায় খেলুন
          </button>
        </div>
      </div>
    </div>
  );
};
