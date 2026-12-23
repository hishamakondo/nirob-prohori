import React, { useEffect, useState } from 'react';
import {
  Compass,
  Loader2,
  Paintbrush,
  Send,
  Sparkles,
} from 'lucide-react';
import {
  askInvestigator,
  generateOrLoadSceneCard,
  getCachedSceneImage,
  INVESTIGATION_TARGETS,
  InvestigationReply,
  InvestigatorTarget,
  SCENE_CARDS,
  SceneId,
} from '../game/aiClient';
import { CHARACTER_PORTRAITS, ClueNote } from '../game/types';
import { SceneArtwork } from './SceneArtwork';

interface SceneCardsTabProps {
  // Keeps props minimal and reusable
}

export const SceneCardsTab: React.FC<SceneCardsTabProps> = () => {
  const [images, setImages] = useState<Partial<Record<SceneId, string>>>({});
  const [loadingId, setLoadingId] = useState<SceneId | null>(null);
  const [notices, setNotices] = useState<Partial<Record<SceneId, string>>>({});

  // Load any previously cached AI scene images from IndexedDB on mount
  useEffect(() => {
    let mounted = true;
    void Promise.all(
      SCENE_CARDS.map(async (card) => {
        const cached = await getCachedSceneImage(card.id);
        return { id: card.id, cached };
      })
    ).then((results) => {
      if (!mounted) return;
      const loaded: Partial<Record<SceneId, string>> = {};
      for (const r of results) {
        if (r.cached) loaded[r.id] = r.cached;
      }
      if (Object.keys(loaded).length > 0) {
        setImages((prev) => ({ ...loaded, ...prev }));
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const handleGenerateScene = async (sceneId: SceneId) => {
    if (loadingId) return;
    setLoadingId(sceneId);
    setNotices((prev) => ({ ...prev, [sceneId]: undefined }));
    const res = await generateOrLoadSceneCard(sceneId);
    setLoadingId(null);

    if (res.imageDataUrl) {
      setImages((prev) => ({ ...prev, [sceneId]: res.imageDataUrl! }));
      setNotices((prev) => ({
        ...prev,
        [sceneId]:
          res.source === 'cache'
            ? 'ক্যাশ থেকে সংরক্ষিত দৃশ্য দেখানো হচ্ছে।'
            : 'এআই দিয়ে নতুন জলরঙের দৃশ্য তৈরি ও সংরক্ষণ করা হয়েছে।',
      }));
    } else if (res.message) {
      setNotices((prev) => ({ ...prev, [sceneId]: res.message }));
    }
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-[#cbd5e1]">
        মেঘনা পাড়ের গুরুত্বপূর্ণ তিনটি স্থানের সন্ধ্যার দৃশ্যপট। চাইলে যেকোনো স্থানের জন্য এআই দিয়ে জলরঙের চিত্র তৈরি করতে পারেন—একবার তৈরি হলে ব্রাউজারে স্থায়ীভাবে সংরক্ষিত থাকবে।
      </p>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SCENE_CARDS.map((card) => {
          const generatedUrl = images[card.id];
          const isBusy = loadingId === card.id;
          const notice = notices[card.id];

          return (
            <div
              key={card.id}
              className="flex flex-col overflow-hidden rounded-xl border border-[#f4efe6]/16 bg-[#101827]"
            >
              <div className="relative aspect-video w-full overflow-hidden bg-[#0e1522]">
                {generatedUrl ? (
                  <img
                    src={generatedUrl}
                    alt={card.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <SceneArtwork sceneId={card.id} />
                )}
                {isBusy && (
                  <div className="absolute inset-0 flex items-center justify-center bg-[#0a101c]/75 backdrop-blur-xs">
                    <Loader2 className="h-6 w-6 animate-spin text-[#fbbf24]" />
                  </div>
                )}
              </div>

              <div className="flex flex-1 flex-col p-3.5">
                <h3 className="font-display text-base font-bold text-[#f4efe6]">
                  {card.title}
                </h3>
                <p className="text-xs text-[#fbbf24]">{card.subtitle}</p>
                <p className="mt-2 flex-1 text-xs leading-relaxed text-[#cbd5e1]">
                  {card.description}
                </p>

                {notice && (
                  <p className="mt-2 text-[11px] leading-snug text-[#fde68a]/90">
                    {notice}
                  </p>
                )}

                <button
                  type="button"
                  disabled={Boolean(loadingId) || Boolean(generatedUrl)}
                  onClick={() => handleGenerateScene(card.id)}
                  className={`mt-3 flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border text-xs font-bold transition-colors ${
                    generatedUrl
                      ? 'cursor-default border-[#2e9e6e]/45 bg-[#0f2622] text-[#8ef0c0]'
                      : isBusy
                      ? 'cursor-wait border-[#fbbf24]/50 bg-[#2b200d] text-[#fde68a]'
                      : 'border-[#fbbf24]/55 bg-[#1b1918] text-[#fde68a] hover:border-[#fbbf24] hover:bg-[#35260c]'
                  }`}
                >
                  {generatedUrl ? (
                    <span>এআই দৃশ্য সংরক্ষিত</span>
                  ) : isBusy ? (
                    <span>দৃশ্য আঁকা হচ্ছে...</span>
                  ) : (
                    <>
                      <Paintbrush className="h-3.5 w-3.5" />
                      <span>এআই দিয়ে দৃশ্য আঁকুন</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

interface InvestigationBoardTabProps {
  hasPhoto: boolean;
  clues: ClueNote[];
}

export const InvestigationBoardTab: React.FC<InvestigationBoardTabProps> = ({
  hasPhoto,
  clues,
}) => {
  const [selectedTarget, setSelectedTarget] = useState<InvestigatorTarget>('headmaster');
  const [question, setQuestion] = useState('');
  const [busy, setBusy] = useState(false);
  const [history, setHistory] = useState<InvestigationReply[]>([
    {
      target: 'analyze',
      speaker: 'রাফির তদন্ত নোট',
      source: 'fallback',
      answer:
        'প্রধান শিক্ষক শফিকুল স্যার, চায়ের দোকানদার করিমন চাচা অথবা ওসি কামালকে প্রশ্ন করুন—কিংবা "সূত্র বিশ্লেষণ করুন" বাটনে ক্লিক করে সংগৃহীত প্রমাণের সারসংক্ষেপ জানুন।',
    },
  ]);

  const activeProfile =
    INVESTIGATION_TARGETS.find((t) => t.id === selectedTarget) ?? INVESTIGATION_TARGETS[0];
  const collectedIds = clues.filter((c) => c.collected).map((c) => c.id);

  const runQuery = async (target: InvestigatorTarget, qText: string) => {
    const cleaned = qText.trim();
    if (!cleaned || busy) return;
    setBusy(true);
    const reply = await askInvestigator({
      target,
      question: cleaned,
      hasPhoto,
      collectedClueIds: collectedIds,
    });
    setBusy(false);
    setHistory((prev) => [reply, ...prev.slice(0, 5)]);
    setQuestion('');
  };

  const handleAnalyze = () => {
    void runQuery('analyze', 'এখন পর্যন্ত পাওয়া ছবি ও সূত্রগুলো বিশ্লেষণ করে পরবর্তী করণীয় বলো।');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runQuery(selectedTarget, question);
  };

  return (
    <div className="space-y-4">
      {/* NPC Selector + Smart Clue Analysis Action */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[#f4efe6]/14 bg-[#0d1422] p-1">
          {INVESTIGATION_TARGETS.map((npc) => {
            const active = selectedTarget === npc.id;
            return (
              <button
                key={npc.id}
                type="button"
                onClick={() => setSelectedTarget(npc.id)}
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  active
                    ? 'bg-[#38bdf8] text-[#08131d]'
                    : 'text-[#cbd5e1] hover:bg-[#f4efe6]/10 hover:text-white'
                }`}
              >
                {npc.name}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleAnalyze}
          disabled={busy}
          className="flex h-9 items-center gap-1.5 whitespace-nowrap rounded-xl border-2 border-[#fbbf24]/60 bg-[#2b200d] px-3.5 text-xs font-bold text-[#fde68a] transition-colors hover:border-[#fbbf24] hover:bg-[#3f2e10] disabled:opacity-50"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>সূত্র বিশ্লেষণ করুন</span>
        </button>
      </div>

      {/* Guided Suggested Bengali Questions */}
      <div>
        <p className="mb-1.5 text-xs text-[#94a3b8]">
          {activeProfile.name} ({activeProfile.role}) — প্রস্তাবিত প্রশ্ন:
        </p>
        <div className="flex flex-wrap gap-2">
          {activeProfile.suggestedQuestions.map((sq) => (
            <button
              key={sq}
              type="button"
              disabled={busy}
              onClick={() => void runQuery(selectedTarget, sq)}
              className="rounded-lg border border-[#f4efe6]/16 bg-[#101827] px-3 py-1.5 text-left text-xs text-[#e2e8f0] transition-colors hover:border-[#38bdf8]/65 hover:text-[#bae6fd] disabled:opacity-50"
            >
              {sq}
            </button>
          ))}
        </div>
      </div>

      {/* Custom Bengali Question Form */}
      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <input
          type="text"
          value={question}
          maxLength={220}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder={`${activeProfile.name}-কে বাংলায় প্রশ্ন লিখুন...`}
          className="h-11 flex-1 rounded-xl border-2 border-[#f4efe6]/18 bg-[#0d1422] px-3.5 text-sm text-[#f4efe6] placeholder:text-[#64748b] focus:border-[#38bdf8] focus:outline-none"
        />
        <button
          type="submit"
          disabled={busy || !question.trim()}
          className="flex h-11 items-center gap-1.5 whitespace-nowrap rounded-xl border-2 border-[#38bdf8] bg-[#0c2d42] px-4 text-xs font-bold text-[#bae6fd] transition-colors hover:bg-[#12405e] disabled:opacity-45"
        >
          {busy ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
          <span>জিজ্ঞাসা করুন</span>
        </button>
      </form>

      {/* Replies History */}
      <div className="space-y-3">
        {history.map((item, idx) => {
          const portrait =
            item.target === 'headmaster'
              ? CHARACTER_PORTRAITS.headmaster
              : item.target === 'police'
              ? CHARACTER_PORTRAITS.police
              : item.target === 'tea_owner'
              ? CHARACTER_PORTRAITS.narrator
              : CHARACTER_PORTRAITS.rafi;

          return (
            <div
              key={`${item.target}-${idx}`}
              className="flex items-start gap-3 rounded-xl border border-[#f4efe6]/14 bg-[#101827] p-3.5"
            >
              <img
                src={portrait}
                alt={item.speaker}
                referrerPolicy="no-referrer"
                className="h-11 w-11 shrink-0 rounded-lg border border-[#fbbf24]/45 object-cover"
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 text-xs">
                  <span className="font-bold text-[#fbbf24]">{item.speaker}</span>
                  <span aria-hidden="true" className="text-[#64748b]">·</span>
                  <span className="flex items-center gap-1 text-[#94a3b8]">
                    <Compass className="h-3 w-3" />
                    {item.source === 'ai' ? 'এআই উত্তর' : 'মাঠের নোট'}
                  </span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-[#f4efe6]">
                  {item.answer}
                </p>
                {item.note && (
                  <p className="mt-1 text-[11px] text-[#94a3b8]">{item.note}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
