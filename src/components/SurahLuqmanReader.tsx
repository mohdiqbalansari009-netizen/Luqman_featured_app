import { useEffect, useState } from 'react';
import {
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Image as ImageIcon,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { QURANIC_COUNSELS, QuranicCounsel } from '../data/luqmanWisdom';
import { ShareCardPayload } from './WisdomCardStudioModal';

interface SurahLuqmanReaderProps {
  bookmarkedIds: string[];
  notesById: Record<string, string>;
  onToggleBookmark: (id: string) => void;
  onSaveNote: (id: string, note: string) => void;
  onOpenCardStudio: (payload: ShareCardPayload) => void;
}

export function SurahLuqmanReader({
  bookmarkedIds,
  notesById,
  onToggleBookmark,
  onSaveNote,
  onOpenCardStudio,
}: SurahLuqmanReaderProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [noteSavedFeedback, setNoteSavedFeedback] = useState(false);

  const counsel: QuranicCounsel = QURANIC_COUNSELS[activeIndex];
  const isBookmarked = bookmarkedIds.includes(counsel.id);
  const currentNote = notesById[counsel.id] ?? '';

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const stopSpeech = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingId(null);
  };

  const handleSelectChapter = (idx: number) => {
    stopSpeech();
    setActiveIndex(idx);
    setNoteSavedFeedback(false);
  };

  const handleToggleSpeech = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speakingId === counsel.id) {
      stopSpeech();
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(
      `${counsel.title}। ${counsel.translation}। ${counsel.practicalMeaning}`
    );
    utterance.lang = 'hi-IN';
    utterance.rate = 0.94;
    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);
    setSpeakingId(counsel.id);
    window.speechSynthesis.speak(utterance);
  };

  const handleCopy = async () => {
    const text = `${counsel.ayahRef}\n${counsel.arabic}\n\n${counsel.translation}\n\nसार: ${counsel.essence}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(counsel.id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setCopiedId(null);
    }
  };

  const handleNoteChange = (value: string) => {
    onSaveNote(counsel.id, value);
    setNoteSavedFeedback(true);
    window.setTimeout(() => setNoteSavedFeedback(false), 1400);
  };

  return (
    <section
      id="surah-luqman"
      className="scroll-mt-20 border-t border-[#1C1917]/10 bg-[#F3EFE7]/65 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        {/* Section Heading */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#1C1917]/10 pb-8 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#14532D]">
              अध्याय 02 · मूल कुरआनी संवाद · सूरह 31, आयत 12–19
            </p>
            <h2 className="font-editorial headline-balance mt-2 text-3xl text-[#1C1917] sm:text-4xl">
              सूरह लुकमान की आठ आधारभूत नसीहतें
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#57534E]">
            जब हकीम लुकमान ने अपने पुत्र को जीवन के सबसे ज़रूरी सिद्धांत सिखाए—ईमान से लेकर
            माता-पिता के सम्मान, विनम्रता और मधुर वाणी तक का क्रमबद्ध मार्गदर्शन।
          </p>
        </div>

        {/* Interactive Chapter Selector Tabs */}
        <div
          className="mt-8 flex items-center gap-1.5 overflow-x-auto pb-2"
          role="tablist"
          aria-label="सूरह लुकमान की नसीहतें"
        >
          {QURANIC_COUNSELS.map((item, index) => {
            const isActive = index === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSelectChapter(index)}
                className={`min-h-[42px] shrink-0 whitespace-nowrap border px-3.5 py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D] ${
                  isActive
                    ? 'border-[#14532D] bg-[#14532D] font-medium text-[#FBF9F5]'
                    : 'border-[#1C1917]/12 bg-[#FBF9F5] text-[#44403C] hover:border-[#1C1917]/30 hover:text-[#1C1917]'
                }`}
              >
                <span className="tabular-nums">{item.number}.</span> {item.shortTitle}
              </button>
            );
          })}
        </div>

        {/* Active Scholarly Plate */}
        <div className="mt-6 border border-[#1C1917]/12 bg-[#FBF9F5]">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left 70% — Manuscript Verse & Commentary */}
            <div className="p-6 sm:p-10 lg:col-span-8 lg:border-r lg:border-[#1C1917]/10">
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#57534E]">
                <span className="tabular-nums">
                  उपदेश {counsel.number} / 08 · {counsel.ayahRef}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      handleSelectChapter(
                        (activeIndex - 1 + QURANIC_COUNSELS.length) % QURANIC_COUNSELS.length
                      )
                    }
                    aria-label="पिछला उपदेश"
                    className="inline-flex h-9 w-9 items-center justify-center border border-[#1C1917]/12 text-[#292524] transition-colors hover:bg-[#F3EFE7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleSelectChapter((activeIndex + 1) % QURANIC_COUNSELS.length)
                    }
                    aria-label="अगला उपदेश"
                    className="inline-flex h-9 w-9 items-center justify-center border border-[#1C1917]/12 text-[#292524] transition-colors hover:bg-[#F3EFE7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <h3 className="font-editorial headline-balance mt-5 text-2xl leading-snug text-[#1C1917] sm:text-3xl">
                {counsel.title}
              </h3>

              {/* Arabic Calligraphy Block */}
              <div className="mt-7 border-y border-[#1C1917]/10 py-6">
                <p
                  dir="rtl"
                  lang="ar"
                  className="font-arabic text-right text-2xl leading-[2.1] text-[#14532D] sm:text-3xl"
                >
                  {counsel.arabic}
                </p>
                <p className="mt-3 text-xs leading-relaxed text-[#57534E]">
                  उच्चारण: {counsel.transliteration}
                </p>
              </div>

              {/* Hindi Translation */}
              <div className="mt-6 space-y-4">
                <p className="font-editorial text-lg leading-relaxed text-[#1C1917] sm:text-xl">
                  “{counsel.translation}”
                </p>

                <div className="pt-2">
                  <h4 className="text-xs font-semibold text-[#14532D]">
                    आज के जीवन में इसका व्यावहारिक अर्थ
                  </h4>
                  <p className="mt-2 max-w-prose text-[15px] leading-[1.8] text-[#292524]">
                    {counsel.practicalMeaning}
                  </p>
                </div>
              </div>

              {/* Action Row */}
              <div className="mt-8 flex flex-wrap items-center gap-2.5 border-t border-[#1C1917]/10 pt-6">
                <button
                  type="button"
                  onClick={() => onToggleBookmark(counsel.id)}
                  className={`inline-flex min-h-[40px] items-center gap-2 border px-4 py-2 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D] ${
                    isBookmarked
                      ? 'border-[#14532D] bg-[#14532D] text-[#FBF9F5]'
                      : 'border-[#1C1917]/15 bg-white text-[#1C1917] hover:bg-[#F3EFE7]'
                  }`}
                >
                  <Bookmark className="h-3.5 w-3.5 shrink-0" />
                  <span>{isBookmarked ? 'सहेजा गया' : 'सहेजें'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleToggleSpeech}
                  className="inline-flex min-h-[40px] items-center gap-2 border border-[#1C1917]/15 bg-white px-4 py-2 text-xs font-medium text-[#1C1917] whitespace-nowrap transition-colors hover:bg-[#F3EFE7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
                >
                  {speakingId === counsel.id ? (
                    <>
                      <VolumeX className="h-3.5 w-3.5 shrink-0 text-[#14532D]" />
                      <span>सुनना रोकें</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-3.5 w-3.5 shrink-0" />
                      <span>हिन्दी में सुनें</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onOpenCardStudio({
                      title: counsel.title,
                      quote: counsel.translation,
                      source: counsel.ayahRef,
                      categoryLabel: counsel.shortTitle,
                      arabic: counsel.arabic,
                    })
                  }
                  className="inline-flex min-h-[40px] items-center gap-2 border border-[#1C1917]/15 bg-white px-4 py-2 text-xs font-medium text-[#1C1917] whitespace-nowrap transition-colors hover:bg-[#F3EFE7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
                >
                  <ImageIcon className="h-3.5 w-3.5 shrink-0" />
                  <span>कार्ड बनाएं</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex min-h-[40px] items-center gap-2 border border-[#1C1917]/15 bg-white px-4 py-2 text-xs font-medium text-[#1C1917] whitespace-nowrap transition-colors hover:bg-[#F3EFE7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
                >
                  {copiedId === counsel.id ? (
                    <>
                      <Check className="h-3.5 w-3.5 shrink-0 text-[#14532D]" />
                      <span className="text-[#14532D]">कॉपी हुआ</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 shrink-0" />
                      <span>कॉपी करें</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Right 30% — Marginalia & Personal Reflection */}
            <aside className="flex flex-col justify-between bg-[#F7F4EE] p-6 sm:p-8 lg:col-span-4">
              <div className="space-y-6">
                <div>
                  <p className="text-xs font-semibold text-[#854D0E]">केंद्रीय सूत्र</p>
                  <p className="font-editorial mt-2 text-lg leading-relaxed text-[#1C1917]">
                    {counsel.essence}
                  </p>
                </div>

                <div className="border-t border-[#1C1917]/10 pt-6">
                  <p className="text-xs font-semibold text-[#14532D]">आत्म-चिंतन का प्रश्न</p>
                  <p className="mt-2 text-sm leading-relaxed text-[#292524]">
                    {counsel.reflectionQuestion}
                  </p>
                </div>

                <div className="border-t border-[#1C1917]/10 pt-6">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor={`reflection-note-${counsel.id}`}
                      className="text-xs font-medium text-[#57534E]"
                    >
                      आपका निजी चिंतन नोट
                    </label>
                    {noteSavedFeedback && (
                      <span className="text-xs text-[#14532D]">सहेजा गया</span>
                    )}
                  </div>
                  <textarea
                    id={`reflection-note-${counsel.id}`}
                    rows={4}
                    value={currentNote}
                    onChange={(e) => handleNoteChange(e.target.value)}
                    placeholder="इस नसीहत पर अपना विचार या आज का संकल्प लिखें..."
                    className="mt-2 w-full resize-none border border-[#1C1917]/15 bg-[#FBF9F5] p-3 text-sm leading-relaxed text-[#1C1917] placeholder:text-[#78716C] focus:border-[#14532D] focus:outline-none"
                  />
                  <p className="mt-1.5 text-xs text-[#78716C]">
                    नोट आपके इसी ब्राउज़र में स्वतः सुरक्षित रहते हैं।
                  </p>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </section>
  );
}
