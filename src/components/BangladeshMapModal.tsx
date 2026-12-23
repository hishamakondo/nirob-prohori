import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Compass,
  HeartHandshake,
  Lock,
  MapPin,
  Play,
  X,
} from 'lucide-react';
import { CAMPAIGN_CHAPTERS, CampaignChapterMeta } from '../game/chapters';
import { getCompletedPlayableCount, getTotalCampaignTrust } from '../game/storage';
import { ChapterId, SavedProgress, toBengaliDigits } from '../game/types';

interface BangladeshMapModalProps {
  activeChapterId: ChapterId;
  savedProgress: SavedProgress;
  onSelectChapter: (chapterId: ChapterId) => void;
  onClose: () => void;
}

const ROUTE_SEGMENTS: Array<[number, number]> = [
  [1, 2],
  [1, 3],
  [3, 6],
  [6, 4],
  [1, 7],
  [7, 5],
  [6, 8],
  [8, 1],
];

export const BangladeshMapModal: React.FC<BangladeshMapModalProps> = ({
  activeChapterId,
  savedProgress,
  onSelectChapter,
  onClose,
}) => {
  const [selectedId, setSelectedId] = useState<number>(activeChapterId);
  const selectedChapter: CampaignChapterMeta =
    CAMPAIGN_CHAPTERS.find((c) => c.id === selectedId) ?? CAMPAIGN_CHAPTERS[0];

  const totalTrust = getTotalCampaignTrust(savedProgress);
  const completedCount = getCompletedPlayableCount(savedProgress);
  const selectedProgress = selectedChapter.playableId
    ? savedProgress.chapters[selectedChapter.playableId]
    : null;

  const findChapter = (id: number) => CAMPAIGN_CHAPTERS.find((c) => c.id === id);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#060b14]/86 p-3 backdrop-blur-md md:p-6">
      <div className="flex max-h-[92vh] w-full max-w-5xl animate-modal flex-col overflow-hidden rounded-2xl border-2 border-[#fbbf24]/45 bg-[#0a101c]/95 shadow-[0_24px_70px_rgba(0,0,0,0.75)]">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#f4efe6]/12 px-5 py-4 md:px-7">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#fbbf24]">
              <Compass className="h-4 w-4" />
              <span>গ্রাম থেকে দেশ · বাংলাদেশ অভিযান</span>
            </div>
            <h2 className="font-display mt-1 text-2xl font-bold text-[#f4efe6] md:text-3xl">
              বাংলাদেশ মিশন ম্যাপ
            </h2>
            <p className="mt-1 text-xs text-[#cbd5e1] sm:text-sm">
              সম্পন্ন: {toBengaliDigits(completedCount)}/৩ অধ্যায় · মোট মানুষের আস্থা:{' '}
              <span className="tabular-nums font-bold text-[#5eead4]">
                {toBengaliDigits(totalTrust)}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#f4efe6]/20 text-[#f4efe6]/85 transition-colors hover:bg-[#f4efe6]/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Main Content Grid */}
        <div className="grid flex-1 overflow-y-auto lg:grid-cols-[1.06fr_1fr]">
          {/* Left: Stylized SVG Map of Bangladesh */}
          <div className="relative flex items-center justify-center bg-gradient-to-b from-[#0d1726] via-[#0f1d2d] to-[#0b1521] p-4 md:p-6">
            <svg
              viewBox="0 0 420 500"
              className="h-auto max-h-[430px] w-full max-w-[390px] select-none drop-shadow-[0_12px_30px_rgba(0,0,0,0.55)]"
              aria-label="বাংলাদেশের অভিযান মানচিত্র"
            >
              <defs>
                <linearGradient id="bdLand" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#1b3c35" />
                  <stop offset="55%" stopColor="#173332" />
                  <stop offset="100%" stopColor="#14292e" />
                </linearGradient>
                <radialGradient id="bdGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0.12" />
                  <stop offset="100%" stopColor="#0f1d2d" stopOpacity="0" />
                </radialGradient>
              </defs>

              <circle cx="210" cy="260" r="195" fill="url(#bdGlow)" />

              {/* Stylized recognizable silhouette of Bangladesh */}
              <path
                d="M118,46 L154,54 L182,78 L226,96 L274,106 L312,126 L346,154 L336,184 L300,206 L282,238 L292,272 L308,308 L334,344 L348,408 L322,424 L306,388 L288,360 L268,358 L254,384 L232,394 L208,382 L182,402 L148,408 L128,390 L118,356 L108,314 L92,282 L82,248 L72,216 L66,184 L82,158 L98,132 L106,102 L98,74 Z"
                fill="url(#bdLand)"
                stroke="#38bdf8"
                strokeOpacity="0.35"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />

              {/* Subtle Jamuna, Padma, and Meghna rivers */}
              <path
                d="M148,58 Q166,120 174,178 Q180,218 202,248 Q228,284 236,338 Q242,365 232,392"
                fill="none"
                stroke="#38bdf8"
                strokeOpacity="0.24"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <path
                d="M78,194 Q130,222 184,244 Q212,256 232,292"
                fill="none"
                stroke="#38bdf8"
                strokeOpacity="0.2"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <path
                d="M322,162 Q284,186 254,226 Q234,254 226,288"
                fill="none"
                stroke="#38bdf8"
                strokeOpacity="0.2"
                strokeWidth="3.5"
                strokeLinecap="round"
              />

              {/* Bay of Bengal label */}
              <text
                x="220"
                y="454"
                textAnchor="middle"
                fill="#7dd3fc"
                fillOpacity="0.45"
                fontSize="13"
                fontFamily="Hind Siliguri, sans-serif"
              >
                বঙ্গোপসাগর
              </text>

              {/* Connecting Campaign Route Arcs */}
              {ROUTE_SEGMENTS.map(([aId, bId]) => {
                const a = findChapter(aId);
                const b = findChapter(bId);
                if (!a || !b) return null;
                const bothPlayable = a.playable && b.playable;
                return (
                  <line
                    key={`${aId}-${bId}`}
                    x1={a.mapX}
                    y1={a.mapY}
                    x2={b.mapX}
                    y2={b.mapY}
                    stroke={bothPlayable ? '#fbbf24' : '#94a3b8'}
                    strokeOpacity={bothPlayable ? 0.58 : 0.25}
                    strokeWidth={bothPlayable ? 2.2 : 1.4}
                    strokeDasharray={bothPlayable ? '6 5' : '4 6'}
                  />
                );
              })}

              {/* Interactive Chapter Pins (1–8) */}
              {CAMPAIGN_CHAPTERS.map((ch) => {
                const isSelected = ch.id === selectedId;
                const isCompleted = ch.playableId
                  ? savedProgress.chapters[ch.playableId].completed
                  : false;

                const pinFill = ch.playable
                  ? isCompleted
                    ? '#10b981'
                    : '#f5a623'
                  : '#334155';
                const ringStroke = isSelected
                  ? '#ffffff'
                  : ch.playable
                  ? isCompleted
                    ? '#6ee7b7'
                    : '#fde68a'
                  : '#64748b';

                return (
                  <g
                    key={ch.id}
                    transform={`translate(${ch.mapX}, ${ch.mapY})`}
                    className="cursor-pointer"
                    role="button"
                    tabIndex={0}
                    aria-label={`${ch.code}: ${ch.title}`}
                    onClick={() => setSelectedId(ch.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedId(ch.id);
                      }
                    }}
                  >
                    {ch.playable && (
                      <circle
                        r={isSelected ? 22 : 17}
                        fill={isCompleted ? '#10b981' : '#f5a623'}
                        opacity={isSelected ? 0.3 : 0.16}
                      />
                    )}
                    <circle
                      r={isSelected ? 14 : 11.5}
                      fill={pinFill}
                      stroke={ringStroke}
                      strokeWidth={isSelected ? 3 : 2}
                    />
                    <text
                      y="4.5"
                      textAnchor="middle"
                      fill={ch.playable ? '#0b1218' : '#e2e8f0'}
                      fontSize="12"
                      fontWeight="700"
                      fontFamily="Hind Siliguri, sans-serif"
                    >
                      {toBengaliDigits(ch.id)}
                    </text>
                  </g>
                );
              })}
            </svg>

            <div className="pointer-events-none absolute bottom-3 left-4 flex flex-wrap items-center gap-x-3 text-[11px] text-[#cbd5e1]">
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#f5a623]" />
                খেলার জন্য উন্মুক্ত (১–৩)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#10b981]" />
                সম্পন্ন
              </span>
              <span className="flex items-center gap-1.5">
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#334155]" />
                শীঘ্রই আসছে
              </span>
            </div>
          </div>

          {/* Right: Chapter Detail Card & Quick Chapter Selector */}
          <div className="flex flex-col justify-between gap-5 border-t border-[#f4efe6]/12 p-5 lg:border-l lg:border-t-0 md:p-7">
            <div>
              {/* Playable Quick Row */}
              <div className="flex flex-wrap gap-1.5 border-b border-[#f4efe6]/12 pb-4">
                {CAMPAIGN_CHAPTERS.map((ch) => {
                  const selected = ch.id === selectedId;
                  const done = ch.playableId
                    ? savedProgress.chapters[ch.playableId].completed
                    : false;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => setSelectedId(ch.id)}
                      className={`flex h-9 items-center gap-1 whitespace-nowrap rounded-lg border px-2.5 text-xs font-bold transition-colors ${
                        selected
                          ? 'border-[#fbbf24] bg-[#f5a623] text-[#141a18]'
                          : ch.playable
                          ? done
                            ? 'border-[#10b981]/55 bg-[#0e2620] text-[#8ef0c0] hover:border-[#34d399]'
                            : 'border-[#f4efe6]/20 bg-[#111a2b] text-[#f4efe6] hover:border-[#fbbf24]/60'
                          : 'border-[#f4efe6]/10 bg-[#0d1422] text-[#64748b] hover:text-[#cbd5e1]'
                      }`}
                    >
                      <span>{toBengaliDigits(ch.id)}</span>
                      {done && !selected && <CheckCircle2 className="h-3.5 w-3.5" />}
                      {!ch.playable && <Lock className="h-3 w-3" />}
                    </button>
                  );
                })}
              </div>

              {/* Selected Chapter Info */}
              <div className="mt-5">
                <div className="flex flex-wrap items-center gap-x-2 text-xs font-semibold text-[#fbbf24]">
                  <span>{selectedChapter.code}</span>
                  <span aria-hidden="true" className="text-[#64748b]">·</span>
                  <span>{selectedChapter.weatherLabel}</span>
                  {selectedChapter.friendName && (
                    <>
                      <span aria-hidden="true" className="text-[#64748b]">·</span>
                      <span className="text-[#5eead4]">
                        সাহায্যের বন্ধু: {selectedChapter.friendName}
                      </span>
                    </>
                  )}
                </div>

                <h3 className="font-display mt-2 text-2xl font-bold text-[#f4efe6]">
                  {selectedChapter.title}
                </h3>

                <div className="mt-1.5 flex items-center gap-1.5 text-xs text-[#cbd5e1]">
                  <MapPin className="h-3.5 w-3.5 text-[#38bdf8]" />
                  <span>{selectedChapter.region}</span>
                  <span aria-hidden="true" className="text-[#64748b]">·</span>
                  <span>{selectedChapter.mood}</span>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-[#e2e8f0]">
                  {selectedChapter.teaser}
                </p>

                {/* Chapter Progress Stats (for playable chapters) */}
                {selectedProgress && (
                  <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl border border-[#f4efe6]/14 bg-[#101827] p-4">
                    <div>
                      <p className="text-[11px] text-[#94a3b8]">অবস্থা ও গোপনীয়তা</p>
                      <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-[#f4efe6]">
                        {selectedProgress.completed ? (
                          <>
                            <CheckCircle2 className="h-4 w-4 text-[#10b981]" />
                            <span className="tabular-nums text-[#8ef0c0]">
                              সম্পন্ন · {toBengaliDigits(selectedProgress.bestStealthScore)}%
                            </span>
                          </>
                        ) : (
                          <>
                            <Clock className="h-4 w-4 text-[#fbbf24]" />
                            <span className="text-[#fde68a]">খেলার জন্য প্রস্তুত</span>
                          </>
                        )}
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] text-[#94a3b8]">মানুষের আস্থা</p>
                      <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-[#5eead4]">
                        <HeartHandshake className="h-4 w-4" />
                        <span className="tabular-nums">
                          {selectedProgress.trustEarned > 0
                            ? `+${toBengaliDigits(selectedProgress.trustEarned)}`
                            : '০'}
                        </span>
                      </p>
                    </div>
                  </div>
                )}

                {!selectedChapter.playable && (
                  <div className="mt-5 rounded-xl border border-[#f4efe6]/14 bg-[#101827] p-4 text-sm leading-relaxed text-[#cbd5e1]">
                    <p className="font-bold text-[#fde68a]">পরবর্তী আপডেটে আসছে</p>
                    <p className="mt-1 text-xs text-[#94a3b8]">
                      এই অঞ্চলের মানচিত্র, চরিত্র ও নতুন গোপন তদন্ত মিশন নির্মাণাধীন রয়েছে। আপাতত ১, ২ ও ৩ নম্বর অধ্যায় যেকোনো ক্রমে খেলতে পারেন।
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Action Footer */}
            <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#f4efe6]/12 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="whitespace-nowrap rounded-xl border-2 border-[#f4efe6]/20 px-4 py-2.5 text-sm font-semibold text-[#f4efe6]/90 transition-colors hover:bg-[#f4efe6]/10"
              >
                ফিরে যান
              </button>
              {selectedChapter.playable && selectedChapter.playableId ? (
                <button
                  type="button"
                  onClick={() => onSelectChapter(selectedChapter.playableId!)}
                  className="flex items-center gap-2 whitespace-nowrap rounded-xl border-2 border-[#fbbf24] bg-[#f5a623] px-6 py-2.5 text-sm font-bold text-[#141a18] shadow-[0_0_20px_rgba(245,166,35,0.3)] transition-colors hover:bg-[#ffc04d]"
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>
                    {selectedProgress?.completed ? 'আবার অভিযান শুরু করুন' : 'অভিযান শুরু করুন'}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled
                  className="flex cursor-not-allowed items-center gap-2 whitespace-nowrap rounded-xl border-2 border-[#f4efe6]/14 bg-[#11192a] px-6 py-2.5 text-sm font-bold text-[#64748b]"
                >
                  <Lock className="h-4 w-4" />
                  <span>শীঘ্রই আসছে</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
