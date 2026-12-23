import React, { useEffect, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Compass,
  EyeOff,
  FileText,
  HeartHandshake,
  HelpCircle,
  MessageCircle,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Volume2,
  X,
} from 'lucide-react';
import { CHAPTER_CONFIGS } from '../game/chapters';
import { getCompletedPlayableCount, getTotalCampaignTrust } from '../game/storage';
import {
  ActiveDialogue,
  ChapterId,
  CHARACTER_PORTRAITS,
  ClueNote,
  EvidencePhoto,
  RescueChoiceOption,
  SavedProgress,
  toBengaliDigits,
} from '../game/types';
import { getCharacterTickPitch } from '../game/voice';
import { InvestigationBoardTab, SceneCardsTab } from './InvestigationBoard';

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${toBengaliDigits(m)} মি. ${toBengaliDigits(s.toString().padStart(2, '0'))} সে.`;
}

interface TitleOverlayProps {
  activeChapterId: ChapterId;
  savedProgress: SavedProgress;
  onStart: () => void;
  onOpenMap: () => void;
}

export const TitleOverlay: React.FC<TitleOverlayProps> = ({
  activeChapterId,
  savedProgress,
  onStart,
  onOpenMap,
}) => {
  const chapter = CHAPTER_CONFIGS[activeChapterId];
  const chapterProg = savedProgress.chapters[activeChapterId];
  const totalTrust = getTotalCampaignTrust(savedProgress);
  const completedCount = getCompletedPlayableCount(savedProgress);

  return (
    <div className="fixed inset-0 z-30 flex flex-col justify-between bg-gradient-to-t from-[#090f18]/94 via-[#0a131c]/62 to-[#090f18]/72 px-6 py-8 md:px-14 md:py-12">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#f4efe6]/85 md:text-sm">
        <span>
          {chapter.codeLabel} · {chapter.title}
        </span>
        {(completedCount > 0 || totalTrust > 0) && (
          <span className="tabular-nums font-semibold text-[#8ef0c0]">
            অভিযান সম্পন্ন {toBengaliDigits(completedCount)}/৩ · মানুষের আস্থা{' '}
            {toBengaliDigits(totalTrust)}
          </span>
        )}
      </div>

      <div className="max-w-xl animate-modal">
        <h1 className="font-display text-5xl font-bold tracking-tight text-[#f4efe6] [text-wrap:balance] sm:text-6xl md:text-7xl">
          নীরব প্রহরী
        </h1>
        <p className="mt-3 text-lg font-semibold text-[#fbbf24] md:text-xl">
          {chapter.title} · {chapter.moodLabel}
        </p>
        <p className="mt-5 max-w-lg text-base leading-relaxed text-[#f4efe6]/90 md:text-lg">
          মেঘনা পাড়ের গ্রাম থেকে সুন্দরবন ও সিলেটের হাওর—বন্ধুদের গোপন চক্রের ফাঁদ থেকে বাঁচাতে রাফির কাছে কোনো অস্ত্র নেই, আছে কেবল বুদ্ধি, নীরবতা আর একটি ক্যামেরা।
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3.5">
          <button
            type="button"
            onClick={onStart}
            className="whitespace-nowrap shrink-0 rounded-xl border-2 border-[#fbbf24] bg-[#f5a623] px-7 py-3.5 text-base font-bold text-[#141a18] shadow-[0_0_24px_rgba(245,166,35,0.35)] transition-all hover:bg-[#ffc04d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#fbbf24]"
          >
            {chapterProg?.completed ? 'আবার খেলুন' : 'খেলা শুরু করুন'}
          </button>
          <button
            type="button"
            onClick={onOpenMap}
            className="flex items-center gap-2 whitespace-nowrap shrink-0 rounded-xl border-2 border-[#38bdf8]/75 bg-[#0a101c]/90 px-6 py-3.5 text-base font-bold text-[#bae6fd] shadow-lg backdrop-blur-md transition-all hover:border-[#38bdf8] hover:bg-[#0e2a3d]"
          >
            <Compass className="h-5 w-5 text-[#38bdf8]" />
            <span>অভিযান ম্যাপ</span>
          </button>
        </div>

        <p className="mt-4 text-xs text-[#cbd5e1] sm:text-sm">
          WASD: হাঁটা · Shift: চুপিচুপি · E: ছবি · Space: কথা / সূত্র
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#cbd5e1]/75">
        <span>কোনো সহিংসতা নেই</span>
        <span aria-hidden="true">·</span>
        <span>সম্পূর্ণ বাংলা কণ্ঠ ও বাঁশির আবহ</span>
        <span aria-hidden="true">·</span>
        <span>১–৩ নম্বর অধ্যায় এখনই খেলতে পারেন</span>
      </div>
    </div>
  );
};

interface DialogueModalProps {
  dialogue: ActiveDialogue;
  voiceEnabled: boolean;
  isSpeaking: boolean;
  voiceSource: 'tts' | 'browser' | 'none';
  onTypewriterTick: (pitch: number) => void;
  onReplayVoice: () => void;
  onAdvance: () => void;
}

export const DialogueModal: React.FC<DialogueModalProps> = ({
  dialogue,
  voiceEnabled,
  isSpeaking,
  voiceSource,
  onTypewriterTick,
  onReplayVoice,
  onAdvance,
}) => {
  const line = dialogue.lines[dialogue.lineIndex];
  const isLast = dialogue.lineIndex === dialogue.lines.length - 1;
  const portraitSrc = CHARACTER_PORTRAITS[line.character] ?? CHARACTER_PORTRAITS.narrator;
  const [displayedLen, setDisplayedLen] = useState(0);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setDisplayedLen(0);
    setImgFailed(false);
    const total = line.text.length;
    const pitch = getCharacterTickPitch(line.character);
    const timer = window.setInterval(() => {
      setDisplayedLen((prev) => {
        if (prev >= total) {
          window.clearInterval(timer);
          return prev;
        }
        const next = Math.min(total, prev + 2);
        if (next % 4 === 0 && !isSpeaking) {
          onTypewriterTick(pitch);
        }
        return next;
      });
    }, 26);
    return () => window.clearInterval(timer);
  }, [dialogue.id, dialogue.lineIndex, line.text, line.character, onTypewriterTick, isSpeaking]);

  const fullShown = displayedLen >= line.text.length;
  const visibleText = line.text.slice(0, displayedLen);

  const handleActionClick = () => {
    if (!fullShown) {
      setDisplayedLen(line.text.length);
      return;
    }
    onAdvance();
  };

  return (
    <div className="fixed inset-x-0 bottom-5 z-40 flex justify-center px-4 md:bottom-8">
      <div className="w-full max-w-3xl animate-modal rounded-2xl border-2 border-[#fbbf24]/55 bg-[#0a101c]/94 p-4 shadow-[0_18px_50px_rgba(0,0,0,0.72)] backdrop-blur-md md:p-6">
        <div className="flex items-start gap-4 md:gap-5">
          <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 border-[#fbbf24]/60 bg-[#131d2c] shadow-lg sm:h-24 sm:w-24 md:h-28 md:w-28">
            {!imgFailed ? (
              <img
                src={portraitSrc}
                alt={line.speaker}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#1b2b3d] to-[#0e1722] text-2xl font-bold text-[#fbbf24]">
                {line.speaker.charAt(0)}
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#f4efe6]/12 pb-2">
              <div className="flex flex-wrap items-baseline gap-2">
                <h2 className="font-display text-lg font-bold text-[#fbbf24] md:text-xl">
                  {line.speaker}
                </h2>
                <span className="text-xs font-medium text-[#cbd5e1]">· {line.role}</span>
              </div>
              <div className="flex items-center gap-3">
                {voiceEnabled && (
                  <button
                    type="button"
                    onClick={onReplayVoice}
                    className={`flex items-center gap-1 whitespace-nowrap rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                      isSpeaking
                        ? 'border-[#38bdf8] bg-[#38bdf8]/20 text-[#bae6fd]'
                        : 'border-[#f4efe6]/20 bg-[#11192a] text-[#cbd5e1] hover:border-[#fbbf24]/60 hover:text-[#fbbf24]'
                    }`}
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                    <span>
                      {isSpeaking
                        ? voiceSource === 'tts'
                          ? 'উন্নত কণ্ঠ...'
                          : 'শোনানো হচ্ছে...'
                        : 'আবার শুনুন'}
                    </span>
                  </button>
                )}
                <span className="tabular-nums text-xs text-[#94a3b8]">
                  {toBengaliDigits(dialogue.lineIndex + 1)}/{toBengaliDigits(dialogue.lines.length)}
                </span>
              </div>
            </div>

            <p className="mt-3 min-h-[3.2rem] text-base leading-relaxed text-[#f4efe6] md:text-lg">
              {visibleText}
            </p>

            <div className="mt-4 flex items-center justify-between gap-3">
              <span className="hidden text-xs text-[#94a3b8] sm:inline">
                Space অথবা Enter চাপুন
              </span>
              <button
                type="button"
                onClick={handleActionClick}
                className="ml-auto whitespace-nowrap shrink-0 rounded-xl border-2 border-[#fbbf24] bg-[#f5a623] px-6 py-2 text-sm font-bold text-[#141a18] transition-colors hover:bg-[#ffc04d]"
              >
                {!fullShown ? 'পুরো লেখা' : isLast ? 'বুঝেছি' : 'পরবর্তী'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface RulesModalProps {
  chapterId: ChapterId;
  onOpenMap: () => void;
  onClose: () => void;
}

export const RulesModal: React.FC<RulesModalProps> = ({ chapterId, onOpenMap, onClose }) => {
  const ch = CHAPTER_CONFIGS[chapterId];
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#060a12]/80 p-4 backdrop-blur-sm">
      <div className="max-h-[88vh] w-full max-w-xl animate-modal overflow-y-auto rounded-2xl border-2 border-[#f4efe6]/20 bg-[#0a101c]/95 p-6 shadow-2xl md:p-7">
        <div className="flex items-start justify-between gap-4 border-b border-[#f4efe6]/12 pb-3.5">
          <div className="flex items-center gap-2.5 text-[#fbbf24]">
            <HelpCircle className="h-6 w-6 shrink-0" />
            <h2 className="font-display text-2xl font-bold text-[#f4efe6]">খেলার নিয়ম ও কন্ট্রোল</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#f4efe6]/20 text-[#f4efe6]/85 hover:bg-[#f4efe6]/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-4 text-sm leading-relaxed text-[#e2e8f0]">
          <div className="rounded-xl border border-[#f4efe6]/12 bg-[#11192a]/85 p-4">
            <h3 className="font-bold text-[#fbbf24]">
              {ch.codeLabel}: {ch.title} — অভিযানের ৩টি ধাপ
            </h3>
            <ol className="mt-2 list-decimal space-y-1.5 pl-5">
              <li>
                <strong>{ch.mentorName}</strong>-এর কাছে গিয়ে <strong>Space</strong> চেপে দায়িত্ব বুঝে নিন।
              </li>
              <li>
                সন্দেহভাজন <strong>{ch.courierName}</strong>-কে লুকিয়ে অনুসরণ করুন; জেটি বা ঘাটে সাক্ষাতের সময় <strong>E</strong> চেপে ছবি তুলুন।
              </li>
              <li>
                ২টি আলোকিত গোপন সূত্র <strong>Space</strong> চেপে সংগ্রহ করে <strong>{ch.mentorName}</strong> অথবা <strong>{ch.policeName}</strong>-এর কাছে জমা দিন।
              </li>
            </ol>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex items-start gap-3 rounded-xl border border-[#2e9e6e]/40 bg-[#0d1f1e]/80 p-3.5">
              <EyeOff className="mt-0.5 h-5 w-5 shrink-0 text-[#5eead4]" />
              <div>
                <p className="font-bold text-[#f4efe6]">চুপিচুপি (Shift)</p>
                <p className="mt-0.5 text-xs text-[#cbd5e1]">{ch.coverStealthTip}</p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-xl border border-[#fbbf24]/45 bg-[#231b0b]/80 p-3.5">
              <Camera className="mt-0.5 h-5 w-5 shrink-0 text-[#fde68a]" />
              <div>
                <p className="font-bold text-[#f4efe6]">ছবি তুলুন (E)</p>
                <p className="mt-0.5 text-xs text-[#cbd5e1]">
                  সাক্ষাত চলার সময় ক্যামেরা বাটনটি উজ্জ্বল হয়ে উঠবে—তখন চাপুন।
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-xl border border-[#38bdf8]/45 bg-[#0c2436]/80 p-3.5">
              <MessageCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#7dd3fc]" />
              <div>
                <p className="font-bold text-[#f4efe6]">কথা / সূত্র (Space)</p>
                <p className="mt-0.5 text-xs text-[#cbd5e1]">
                  {ch.mentorName}, {ch.policeName} বা চিরকুটের পাশে গিয়ে Space চাপুন।
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-xl border border-[#f4efe6]/18 bg-[#11192a]/85 p-3.5">
              <FileText className="mt-0.5 h-5 w-5 shrink-0 text-[#cbd5e1]" />
              <div>
                <p className="font-bold text-[#f4efe6]">প্রমাণ নোট (Tab)</p>
                <p className="mt-0.5 text-xs text-[#cbd5e1]">
                  ছবি, গোপন চিরকুট, দৃশ্যপট ও তদন্ত বোর্ড যেকোনো সময় দেখতে পারেন।
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onOpenMap}
            className="flex items-center gap-1.5 whitespace-nowrap rounded-xl border-2 border-[#38bdf8]/60 bg-[#0d2233] px-4 py-2.5 text-sm font-bold text-[#bae6fd] hover:border-[#38bdf8]"
          >
            <Compass className="h-4 w-4" />
            <span>অভিযান ম্যাপ</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="whitespace-nowrap rounded-xl border-2 border-[#fbbf24] bg-[#f5a623] px-6 py-2.5 text-sm font-bold text-[#141a18] hover:bg-[#ffc04d]"
          >
            খেলায় ফিরুন
          </button>
        </div>
      </div>
    </div>
  );
};

interface EvidenceLogModalProps {
  chapterId: ChapterId;
  photo: EvidencePhoto | null;
  clues: ClueNote[];
  onClose: () => void;
}

export const EvidenceLogModal: React.FC<EvidenceLogModalProps> = ({
  chapterId,
  photo,
  clues,
  onClose,
}) => {
  const [tab, setTab] = useState<'evidence' | 'scenes' | 'board'>('evidence');
  const collectedCount = clues.filter((c) => c.collected).length;
  const ch = CHAPTER_CONFIGS[chapterId];

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#060a12]/82 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-4xl animate-modal overflow-y-auto rounded-2xl border-2 border-[#f4efe6]/20 bg-[#0a101c]/95 p-5 shadow-2xl md:p-7">
        <div className="flex items-start justify-between gap-4 border-b border-[#f4efe6]/12 pb-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#f4efe6]">
              প্রমাণ নোট · {ch.codeLabel}
            </h2>
            <p className="mt-1 text-xs text-[#cbd5e1] sm:text-sm">
              মোট সংগৃহীত: {toBengaliDigits(collectedCount + (photo ? 1 : 0))}/
              {toBengaliDigits(clues.length + 1)} · ছবি: {photo ? 'সংরক্ষিত' : 'বাকি'} · সূত্র:{' '}
              {toBengaliDigits(collectedCount)}/{toBengaliDigits(clues.length)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#f4efe6]/20 text-[#f4efe6]/85 transition-colors hover:bg-[#f4efe6]/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div
          role="tablist"
          aria-label="প্রমাণ নোট বিভাগ"
          className="mt-4 flex flex-wrap items-center gap-1.5 rounded-xl border border-[#f4efe6]/14 bg-[#0d1422] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'evidence'}
            onClick={() => setTab('evidence')}
            className={`whitespace-nowrap rounded-lg px-4 py-2 text-xs font-bold transition-colors sm:text-sm ${
              tab === 'evidence'
                ? 'bg-[#f5a623] text-[#141a18]'
                : 'text-[#cbd5e1] hover:bg-[#f4efe6]/10 hover:text-white'
            }`}
          >
            সংগৃহীত প্রমাণ
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'scenes'}
            onClick={() => setTab('scenes')}
            className={`whitespace-nowrap rounded-lg px-4 py-2 text-xs font-bold transition-colors sm:text-sm ${
              tab === 'scenes'
                ? 'bg-[#f5a623] text-[#141a18]'
                : 'text-[#cbd5e1] hover:bg-[#f4efe6]/10 hover:text-white'
            }`}
          >
            দৃশ্যপট
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'board'}
            onClick={() => setTab('board')}
            className={`whitespace-nowrap rounded-lg px-4 py-2 text-xs font-bold transition-colors sm:text-sm ${
              tab === 'board'
                ? 'bg-[#38bdf8] text-[#08131d]'
                : 'text-[#cbd5e1] hover:bg-[#f4efe6]/10 hover:text-white'
            }`}
          >
            তদন্ত বোর্ড
          </button>
        </div>

        <div className="mt-5">
          {tab === 'evidence' && (
            <>
              <div>
                <div className="mb-2 flex items-center gap-2 text-sm font-bold text-[#fbbf24]">
                  <Camera className="h-4 w-4" />
                  <span>গোপন সাক্ষাতের ছবি</span>
                </div>
                {photo ? (
                  <div className="overflow-hidden rounded-xl border border-[#f4efe6]/18 bg-[#0e1522]">
                    {photo.dataUrl ? (
                      <img
                        src={photo.dataUrl}
                        alt="সংগৃহীত গোপন সাক্ষাতের ছবি"
                        className="w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-40 items-center justify-center text-sm text-[#cbd5e1]">
                        ছবি সংরক্ষিত হয়েছে
                      </div>
                    )}
                    <div className="p-3.5">
                      <p className="text-sm leading-relaxed text-[#f4efe6]">{photo.caption}</p>
                      <p className="mt-1 text-xs text-[#94a3b8]">{photo.capturedAtLabel}</p>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-[#f4efe6]/25 bg-[#101827] px-5 py-8 text-center text-sm text-[#cbd5e1]">
                    এখনও কোনো ছবি তোলা হয়নি। সাক্ষাতের সময় নিরাপদ আড়াল থেকে E বাটনে চাপ দিন।
                  </div>
                )}
              </div>

              <div className="mt-6">
                <div className="mb-2 flex items-center gap-2 text-sm font-bold text-[#fbbf24]">
                  <FileText className="h-4 w-4" />
                  <span>সংগৃহীত গোপন সূত্র</span>
                </div>
                <div className="space-y-3">
                  {clues.map((clue) => (
                    <div
                      key={clue.id}
                      className="rounded-xl border border-[#f4efe6]/14 bg-[#101827] p-4"
                    >
                      {clue.collected ? (
                        <>
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-sm font-bold text-[#f4efe6]">{clue.title}</h3>
                            <span className="flex items-center gap-1 text-xs font-semibold text-[#8ef0c0]">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              পাওয়া গেছে
                            </span>
                          </div>
                          <p className="mt-2 font-display text-sm leading-relaxed text-[#fde68a]">
                            {clue.quote}
                          </p>
                          <p className="mt-1.5 text-xs text-[#cbd5e1]">{clue.summary}</p>
                        </>
                      ) : (
                        <p className="text-sm text-[#94a3b8]">
                          অজানা সূত্র · স্থান: {clue.locationLabel}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {tab === 'scenes' && <SceneCardsTab chapterId={chapterId} />}

          {tab === 'board' && (
            <InvestigationBoardTab chapterId={chapterId} hasPhoto={Boolean(photo)} clues={clues} />
          )}
        </div>

        <div className="mt-6 flex justify-end border-t border-[#f4efe6]/10 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="whitespace-nowrap shrink-0 rounded-xl bg-[#f4efe6] px-6 py-2.5 text-sm font-bold text-[#141a18] transition-colors hover:bg-white"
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
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#120908]/82 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md animate-modal rounded-2xl border-2 border-[#ef4444]/60 bg-[#140e12]/95 p-6 text-center shadow-2xl">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#dc4c3e]/25 text-[#fca5a5]">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h2 className="font-display mt-4 text-2xl font-bold text-[#f4efe6]">
          সন্দেহভাজনরা টের পেয়ে গেছে
        </h2>
        <p className="mt-2 text-sm text-[#cbd5e1]">
          রাফি সাবধানে পিছিয়ে এসেছে—কেউ চিনতে পারেনি। আবার একটু বেশি সতর্ক হয়ে চেষ্টা করুন।
        </p>

        <div className="mt-5 rounded-xl border border-[#fbbf24]/30 bg-[#0a101c] p-4 text-left text-sm leading-relaxed text-[#fde68a]">
          <strong className="block text-[#fbbf24]">পরামর্শ:</strong>
          {hint}
        </div>

        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={onRetry}
            className="flex items-center gap-2 whitespace-nowrap shrink-0 rounded-xl border-2 border-[#fbbf24] bg-[#f5a623] px-6 py-2.5 text-sm font-bold text-[#141a18] transition-colors hover:bg-[#ffc04d]"
          >
            <RotateCcw className="h-4 w-4" />
            আবার চেষ্টা করুন
          </button>
          <button
            type="button"
            onClick={onTitle}
            className="whitespace-nowrap shrink-0 rounded-xl border-2 border-[#f4efe6]/20 px-4 py-2.5 text-sm font-semibold text-[#f4efe6]/90 hover:bg-[#f4efe6]/10"
          >
            মূল পর্দা
          </button>
        </div>
      </div>
    </div>
  );
};

interface RescueChoiceModalProps {
  chapterId: ChapterId;
  onChoose: (option: RescueChoiceOption) => void;
}

export const RescueChoiceModal: React.FC<RescueChoiceModalProps> = ({ chapterId, onChoose }) => {
  const ch = CHAPTER_CONFIGS[chapterId];
  const rc = ch.rescueChoice;
  if (!rc) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#060c14]/88 p-4 backdrop-blur-md">
      <div className="w-full max-w-2xl animate-modal rounded-2xl border-2 border-[#fbbf24]/55 bg-[#0a101c]/95 p-6 shadow-2xl md:p-8">
        <div className="flex items-center gap-2.5 text-[#5eead4]">
          <HeartHandshake className="h-6 w-6 shrink-0" />
          <span className="text-xs font-bold sm:text-sm">
            {ch.codeLabel} · মানুষের আস্থা ও উদ্ধার সিদ্ধান্ত
          </span>
        </div>

        <h2 className="font-display mt-3 text-2xl font-bold text-[#f4efe6] md:text-3xl">
          {rc.promptTitle}
        </h2>
        <p className="mt-2.5 text-sm leading-relaxed text-[#e2e8f0] md:text-base">
          {rc.promptText}
        </p>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {rc.options.map((opt, idx) => {
            const isEmpathetic = idx === 0;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChoose(opt)}
                className={`flex flex-col rounded-2xl border-2 p-5 text-left transition-all ${
                  isEmpathetic
                    ? 'border-[#10b981]/65 bg-[#0d221f] hover:border-[#34d399] hover:shadow-[0_0_24px_rgba(16,185,129,0.22)]'
                    : 'border-[#38bdf8]/50 bg-[#0d1c2e] hover:border-[#38bdf8] hover:shadow-[0_0_20px_rgba(56,189,248,0.2)]'
                }`}
              >
                <div className="flex items-center gap-2">
                  {isEmpathetic ? (
                    <HeartHandshake className="h-5 w-5 text-[#5eead4]" />
                  ) : (
                    <ShieldCheck className="h-5 w-5 text-[#7dd3fc]" />
                  )}
                  <span
                    className={`text-xs font-bold ${
                      isEmpathetic ? 'text-[#8ef0c0]' : 'text-[#bae6fd]'
                    }`}
                  >
                    {opt.subtitle}
                  </span>
                </div>
                <h3 className="font-display mt-2.5 text-lg font-bold text-[#f4efe6]">
                  {opt.title}
                </h3>
                <p className="mt-2 flex-1 text-xs leading-relaxed text-[#cbd5e1] sm:text-sm">
                  {opt.description}
                </p>
                <span
                  className={`mt-4 inline-flex items-center justify-center rounded-xl px-4 py-2 text-xs font-bold ${
                    isEmpathetic
                      ? 'bg-[#10b981] text-[#052019]'
                      : 'bg-[#38bdf8] text-[#071826]'
                  }`}
                >
                  এই সিদ্ধান্ত নিন
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

interface VictoryModalProps {
  chapterId: ChapterId;
  peakSuspicion: number;
  elapsedSeconds: number;
  trustEarned: number;
  totalCampaignTrust: number;
  outcomeTitle: string;
  outcomeSummary: string;
  awarenessMessage: string;
  photo: EvidencePhoto | null;
  clues: ClueNote[];
  onOpenMap: () => void;
  onReplay: () => void;
  onTitle: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  chapterId,
  peakSuspicion,
  elapsedSeconds,
  trustEarned,
  totalCampaignTrust,
  outcomeTitle,
  outcomeSummary,
  awarenessMessage,
  photo,
  clues,
  onOpenMap,
  onReplay,
  onTitle,
}) => {
  const stealthScore = Math.max(0, 100 - peakSuspicion);
  const ch = CHAPTER_CONFIGS[chapterId];

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#071112]/86 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-2xl animate-modal overflow-y-auto rounded-2xl border-2 border-[#2dd4bf]/45 bg-[#0a101c]/95 p-6 shadow-2xl md:p-8">
        <div className="flex items-center gap-3 text-[#5eead4]">
          <HeartHandshake className="h-7 w-7 shrink-0" />
          <span className="text-sm font-semibold">
            {ch.codeLabel} সমাপ্ত · {ch.title}
          </span>
        </div>

        <h2 className="font-display mt-3 text-3xl font-bold text-[#f4efe6] [text-wrap:balance]">
          {outcomeTitle}
        </h2>
        <p className="mt-3 text-base leading-relaxed text-[#e2e8f0]">{outcomeSummary}</p>

        <div className="mt-6 grid grid-cols-2 gap-4 border-y border-[#f4efe6]/14 py-4 sm:grid-cols-4">
          <div>
            <p className="text-xs text-[#94a3b8]">গোপনীয়তা স্কোর</p>
            <p className="tabular-nums mt-1 text-2xl font-bold text-[#5eead4]">
              {toBengaliDigits(stealthScore)}%
            </p>
          </div>
          <div>
            <p className="text-xs text-[#94a3b8]">মানুষের আস্থা</p>
            <p className="tabular-nums mt-1 text-2xl font-bold text-[#8ef0c0]">
              +{toBengaliDigits(trustEarned)}
            </p>
            <p className="text-[11px] text-[#94a3b8]">মোট {toBengaliDigits(totalCampaignTrust)}</p>
          </div>
          <div>
            <p className="text-xs text-[#94a3b8]">ব্যয়িত সময়</p>
            <p className="tabular-nums mt-1 text-xl font-bold text-[#f4efe6]">
              {formatDuration(elapsedSeconds)}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#94a3b8]">জমা প্রমাণ</p>
            <p className="tabular-nums mt-1 text-2xl font-bold text-[#fbbf24]">
              {toBengaliDigits(clues.filter((c) => c.collected).length + (photo ? 1 : 0))}/
              {toBengaliDigits(clues.length + 1)}
            </p>
          </div>
        </div>

        {photo?.dataUrl && (
          <div className="mt-5 overflow-hidden rounded-xl border border-[#f4efe6]/18 bg-[#0e1522]">
            <img
              src={photo.dataUrl}
              alt="সংগৃহীত প্রমাণ ছবি"
              className="max-h-56 w-full object-cover"
            />
            <p className="px-4 py-2.5 text-xs text-[#cbd5e1]">{photo.caption}</p>
          </div>
        )}

        <div className="mt-5 rounded-xl border border-[#fbbf24]/30 bg-[#11192a] p-4">
          <h3 className="text-sm font-bold text-[#fbbf24]">তরুণদের জন্য একটি বার্তা</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[#e2e8f0]">{awarenessMessage}</p>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={onTitle}
            className="whitespace-nowrap shrink-0 rounded-xl border-2 border-[#f4efe6]/20 px-4 py-2.5 text-sm font-semibold text-[#f4efe6]/90 hover:bg-[#f4efe6]/10"
          >
            মূল পর্দা
          </button>
          <button
            type="button"
            onClick={onOpenMap}
            className="flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl border-2 border-[#38bdf8]/75 bg-[#0c2638] px-5 py-2.5 text-sm font-bold text-[#bae6fd] transition-colors hover:border-[#38bdf8] hover:bg-[#123852]"
          >
            <Compass className="h-4 w-4" />
            <span>অভিযান ম্যাপ</span>
          </button>
          <button
            type="button"
            onClick={onReplay}
            className="whitespace-nowrap shrink-0 rounded-xl border-2 border-[#fbbf24] bg-[#f5a623] px-6 py-2.5 text-sm font-bold text-[#141a18] transition-colors hover:bg-[#ffc04d]"
          >
            পুনরায় খেলুন
          </button>
        </div>
      </div>
    </div>
  );
};
