import { useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowRight, RotateCcw } from 'lucide-react';
import {
  HERO_ARTWORK,
  TIMELESS_NASEEHAT,
  getDailyCounsel,
} from './data/luqmanWisdom';
import { ArchivalImage } from './components/ArchivalImage';
import { SurahLuqmanReader } from './components/SurahLuqmanReader';
import { CounselArchiveSection } from './components/CounselArchiveSection';
import { ParablesSection } from './components/ParablesSection';
import { SavedJournalSection } from './components/SavedJournalSection';
import {
  ShareCardPayload,
  WisdomCardStudioModal,
} from './components/WisdomCardStudioModal';

const STORAGE_KEYS = {
  bookmarks: 'luqman_bookmarks_v1',
  read: 'luqman_read_v1',
  notes: 'luqman_notes_v1',
};

function readLocalJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const dailyCounsel = useMemo(() => getDailyCounsel(), []);

  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() =>
    readLocalJson<string[]>(STORAGE_KEYS.bookmarks, ['q-01', 'n-01'])
  );
  const [readIds, setReadIds] = useState<string[]>(() =>
    readLocalJson<string[]>(STORAGE_KEYS.read, [])
  );
  const [notesById, setNotesById] = useState<Record<string, string>>(() =>
    readLocalJson<Record<string, string>>(STORAGE_KEYS.notes, {})
  );
  const [scrollProgress, setScrollProgress] = useState(0);

  const [studioOpen, setStudioOpen] = useState(false);
  const [studioPayload, setStudioPayload] = useState<ShareCardPayload>({
    title: dailyCounsel.title,
    quote: dailyCounsel.quote,
    source: dailyCounsel.source,
    categoryLabel: dailyCounsel.categoryLabel,
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.bookmarks, JSON.stringify(bookmarkedIds));
    } catch {
      // ignore storage quota errors
    }
  }, [bookmarkedIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.read, JSON.stringify(readIds));
    } catch {
      // ignore storage quota errors
    }
  }, [readIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.notes, JSON.stringify(notesById));
    } catch {
      // ignore storage quota errors
    }
  }, [notesById]);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setScrollProgress(0);
        return;
      }
      setScrollProgress(Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)));
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleToggleBookmark = (id: string) => {
    setBookmarkedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleToggleRead = (id: string) => {
    setReadIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSaveNote = (id: string, note: string) => {
    setNotesById((prev) => ({ ...prev, [id]: note }));
  };

  const handleClearNote = (id: string) => {
    setNotesById((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const handleOpenCardStudio = (payload: ShareCardPayload) => {
    setStudioPayload(payload);
    setStudioOpen(true);
  };

  const handleOpenDailyWisdom = () => {
    handleOpenCardStudio({
      title: dailyCounsel.title,
      quote: dailyCounsel.quote,
      source: dailyCounsel.source,
      categoryLabel: `आज की नसीहत · ${dailyCounsel.categoryLabel}`,
    });
  };

  const handleResetProgress = () => {
    setReadIds([]);
    setBookmarkedIds([]);
    setNotesById({});
  };

  return (
    <div className="min-h-screen bg-[#FBF9F5] text-[#1C1917]">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-40 border-b border-[#1C1917]/10 bg-[#FBF9F5]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8 px-5 sm:px-8">
          {/* Zone 1: Single text wordmark */}
          <a
            href="#top"
            className="font-editorial text-xl tracking-tight text-[#1C1917] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#14532D]"
          >
            हिकमत-ए-लुकमान
          </a>

          {/* Zone 2: 4 concise single-line nav links */}
          <nav
            aria-label="मुख्य नेविगेशन"
            className="hidden items-center gap-7 text-sm text-[#44403C] md:flex"
          >
            <a
              href="#surah-luqman"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#14532D] hover:underline hover:underline-offset-4"
            >
              सूरह लुकमान
            </a>
            <a
              href="#naseehat-archive"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#14532D] hover:underline hover:underline-offset-4"
            >
              अनमोल नसीहतें
            </a>
            <a
              href="#parables"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#14532D] hover:underline hover:underline-offset-4"
            >
              जीवन प्रसंग
            </a>
            <a
              href="#saved-collection"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-[#14532D] hover:underline hover:underline-offset-4"
            >
              सहेजे गए
            </a>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handleOpenDailyWisdom}
              className="min-h-[40px] bg-[#14532D] px-4 py-2 text-xs font-medium text-[#FBF9F5] whitespace-nowrap shrink-0 transition-colors hover:bg-[#114425] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D] sm:px-5 sm:text-sm"
            >
              आज की नसीहत
            </button>
          </div>
        </div>

        {/* Thin Reading Depth Hairline */}
        <div className="h-[2px] w-full bg-transparent" aria-hidden="true">
          <div
            className="h-full bg-[#14532D] transition-[width] duration-150 ease-out"
            style={{ width: `${scrollProgress}%` }}
          />
        </div>
      </header>

      <main id="top">
        {/* Editorial Hero Marquee — Balanced 2-Column Split */}
        <section className="mx-auto max-w-[1200px] px-5 pt-10 pb-16 sm:px-8 sm:pt-14 sm:pb-24">
          <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Hero Text Column */}
            <div className="flex flex-col justify-between lg:col-span-6">
              <div>
                <p className="text-xs font-medium text-[#57534E]">
                  सूरह लुकमान · आयत 12–19 · कालजयी हिकमत संग्रह
                </p>

                <h1 className="font-editorial headline-balance mt-4 text-[clamp(2.25rem,4vw,3.5rem)] leading-[1.18] text-[#1C1917]">
                  हकीम लुकमान की अनमोल नसीहतें
                </h1>

                <p className="mt-5 max-w-xl text-base leading-[1.8] text-[#44403C] sm:text-[17px]">
                  ऐसी बातें जो हर इंसान को सीखनी चाहिए—ईमान की दृढ़ता, माता-पिता का सम्मान,
                  संयमित वाणी, विनम्र व्यवहार और संतुलित जीवन की वे कालजयी सीखें जो हर युग में
                  मनुष्य को दिशा दिखाती हैं।
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <a
                    href="#naseehat-archive"
                    className="inline-flex min-h-[44px] items-center gap-2 bg-[#14532D] px-6 py-2.5 text-sm font-medium text-[#FBF9F5] whitespace-nowrap transition-colors hover:bg-[#114425] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
                  >
                    <span>सभी 18 नसीहतें पढ़ें</span>
                    <ArrowDown className="h-4 w-4 shrink-0" />
                  </a>

                  <a
                    href="#surah-luqman"
                    className="inline-flex min-h-[44px] items-center gap-1.5 border border-[#1C1917]/15 bg-white px-5 py-2.5 text-sm font-medium text-[#1C1917] whitespace-nowrap transition-colors hover:bg-[#F3EFE7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
                  >
                    <span>सूरह लुकमान के मूल उपदेश</span>
                    <ArrowRight className="h-4 w-4 shrink-0" />
                  </a>
                </div>
              </div>

              {/* Quiet Daily Wisdom Preview Strip */}
              <div className="mt-10 border-t border-[#1C1917]/12 pt-6">
                <p className="text-xs font-medium text-[#854D0E]">
                  आज का चिंतन सूत्र · {dailyCounsel.categoryLabel}
                </p>
                <p className="font-editorial mt-2 text-lg leading-relaxed text-[#1C1917]">
                  {dailyCounsel.quote}
                </p>
              </div>
            </div>

            {/* Hero Visual Column */}
            <div className="flex flex-col lg:col-span-6">
              <ArchivalImage
                src={HERO_ARTWORK.imageUrl}
                alt={HERO_ARTWORK.alt}
                caption={HERO_ARTWORK.caption}
                className="h-full"
                aspectClass="aspect-[4/3] lg:h-full"
              />
            </div>
          </div>

          {/* Full-width Editorial Index Strip Below Hero Split */}
          <div className="mt-12 grid grid-cols-2 gap-6 border-y border-[#1C1917]/10 py-6 sm:grid-cols-4">
            <div>
              <p className="font-editorial text-2xl tabular-nums text-[#1C1917]">
                {TIMELESS_NASEEHAT.length}
              </p>
              <p className="mt-1 text-xs text-[#57534E]">संकलित अनमोल नसीहतें</p>
            </div>
            <div>
              <p className="font-editorial text-2xl tabular-nums text-[#1C1917]">08</p>
              <p className="mt-1 text-xs text-[#57534E]">सूरह लुकमान की मूल आयतें</p>
            </div>
            <div>
              <p className="font-editorial text-2xl tabular-nums text-[#1C1917]">06</p>
              <p className="mt-1 text-xs text-[#57534E]">जीवन के प्रमुख आयाम</p>
            </div>
            <div>
              <p className="font-editorial text-2xl tabular-nums text-[#1C1917]">03</p>
              <p className="mt-1 text-xs text-[#57534E]">ऐतिहासिक जीवन प्रसंग</p>
            </div>
          </div>
        </section>

        {/* Chapter 01: Historical Monograph — Asymmetric 70/30 Reading Canvas */}
        <section className="border-t border-[#1C1917]/10 py-16 sm:py-24">
          <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
              {/* Main Essay Column (70%) */}
              <div className="lg:col-span-8">
                <p className="text-xs font-medium text-[#14532D]">
                  अध्याय 01 · ऐतिहासिक परिचय
                </p>
                <h2 className="font-editorial headline-balance mt-2 text-3xl text-[#1C1917] sm:text-4xl">
                  हकीम लुकमान कौन थे और उनकी बातें आज भी क्यों प्रासंगिक हैं?
                </h2>

                <div className="mt-7 max-w-prose space-y-5 text-[15.5px] leading-[1.85] text-[#292524]">
                  <p className="first-letter:font-editorial first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:text-5xl first-letter:leading-none first-letter:text-[#14532D]">
                    हकीम लुकमान (लुकमान अल-हकीम) न किसी साम्राज्य के सम्राट थे और न ही
                    अकूत धन-संपत्ति के स्वामी; वे अत्यंत विनम्र पृष्ठभूमि से आने वाले एक
                    विवेकशील, सत्यनिष्ठ और गहन चिंतक थे। उनकी बुद्धिमत्ता, संयम और
                    दूरदर्शिता इतनी असाधारण थी कि पवित्र कुरआन का पूरा 31वाँ अध्याय—
                    <em>सूरह लुकमान</em>—उन्हीं के नाम पर समर्पित है।
                  </p>
                  <p>
                    इतिहासकारों के अनुसार वे हब्शा (प्राचीन नूबिया/इथियोपिया) से संबंध रखते
                    थे और साधारण परिश्रम से अपनी आजीविका चलाते थे। उनसे जब पूछा गया कि आप
                    इतने ऊँचे सम्मान और विवेक तक कैसे पहुँचे, तो उन्होंने तीन सरल सूत्र बताए:
                    सदा सच बोलना, अमानत में खयानत न करना और व्यर्थ की बातों को छोड़ देना।
                  </p>
                  <p>
                    आज के तेज़-रफ़्तार और शोरगुल भरे युग में—जहाँ धैर्य कम हो रहा है, रिश्ते
                    जल्दबाज़ी में टूट रहे हैं और अहंकार संवाद को कठिन बना रहा है—हकीम
                    लुकमान की नसीहतें किसी प्राचीन ग्रंथ के शब्द नहीं, बल्कि हर घर और हर
                    इंसान के लिए एक शांत, व्यावहारिक जीवन-दर्शिका हैं।
                  </p>
                </div>
              </div>

              {/* Margin Sidebar (30%) */}
              <aside className="space-y-6 border-t border-[#1C1917]/10 pt-8 lg:col-span-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
                <div>
                  <p className="text-xs font-semibold text-[#854D0E]">टिप्पणी 01 · हिकमत का अर्थ</p>
                  <p className="mt-2 text-sm leading-relaxed text-[#57534E]">
                    अरबी शब्द ‘हिकमत’ का अर्थ केवल ज्ञान नहीं, बल्कि सही समय पर सही बात कहने
                    और सही निर्णय लेने की व्यावहारिक समझ है।
                  </p>
                </div>

                <div className="border-t border-[#1C1917]/10 pt-6">
                  <p className="text-xs font-semibold text-[#854D0E]">टिप्पणी 02 · तीन आधार स्तंभ</p>
                  <dl className="mt-3 space-y-2.5 text-sm">
                    <div className="flex justify-between gap-4 border-b border-[#1C1917]/8 pb-2">
                      <dt className="text-[#57534E]">सत्यनिष्ठा</dt>
                      <dd className="font-medium text-[#1C1917]">सदा सच बोलना</dd>
                    </div>
                    <div className="flex justify-between gap-4 border-b border-[#1C1917]/8 pb-2">
                      <dt className="text-[#57534E]">विश्वसनीयता</dt>
                      <dd className="font-medium text-[#1C1917]">अमानत की रक्षा</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#57534E]">आत्म-संयम</dt>
                      <dd className="font-medium text-[#1C1917]">व्यर्थ चर्चा से दूरी</dd>
                    </div>
                  </dl>
                </div>

                <div className="border-t border-[#1C1917]/10 pt-6">
                  <p className="text-xs font-semibold text-[#14532D]">प्रमुख संदर्भ ग्रंथ</p>
                  <p className="mt-2 text-xs leading-relaxed text-[#57534E]">
                    पवित्र कुरआन (सूरह लुकमान, अध्याय 31, आयत 12–19) एवं प्राचीन अरबी व
                    फ़ारसी हिकमत परंपरा के प्रामाणिक संग्रह।
                  </p>
                </div>
              </aside>
            </div>
          </div>
        </section>

        {/* Chapter 02: Surah Luqman Interactive Reader */}
        <SurahLuqmanReader
          bookmarkedIds={bookmarkedIds}
          notesById={notesById}
          onToggleBookmark={handleToggleBookmark}
          onSaveNote={handleSaveNote}
          onOpenCardStudio={handleOpenCardStudio}
        />

        {/* Chapter 03: 18 Timeless Counsels Archive */}
        <CounselArchiveSection
          bookmarkedIds={bookmarkedIds}
          readIds={readIds}
          notesById={notesById}
          onToggleBookmark={handleToggleBookmark}
          onToggleRead={handleToggleRead}
          onSaveNote={handleSaveNote}
          onOpenCardStudio={handleOpenCardStudio}
        />

        {/* Chapter 04: Three Illustrated Parables */}
        <ParablesSection onOpenCardStudio={handleOpenCardStudio} />

        {/* Chapter 05: Saved Journal & Reading Progress */}
        <SavedJournalSection
          bookmarkedIds={bookmarkedIds}
          readIds={readIds}
          notesById={notesById}
          onToggleBookmark={handleToggleBookmark}
          onClearNote={handleClearNote}
          onOpenCardStudio={handleOpenCardStudio}
        />
      </main>

      {/* Quiet Institutional Footer */}
      <footer className="border-t border-[#1C1917]/12 bg-[#F3EFE7] py-12">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
            <div className="max-w-lg">
              <p className="font-editorial text-xl text-[#1C1917]">हिकमत-ए-लुकमान</p>
              <p className="mt-2 text-sm leading-relaxed text-[#57534E]">
                “यदि बोलना चाँदी है, तो सही अवसर पर ख़ामोश रहना सोना है।” — हर इंसान के
                अध्ययन, आत्म-चिंतन और सुंदर जीवन निर्माण के लिए संकलित।
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-xs text-[#57534E]">
              <a href="#top" className="hover:text-[#14532D] hover:underline">
                शीर्ष पर जाएँ
              </a>
              <a href="#surah-luqman" className="hover:text-[#14532D] hover:underline">
                सूरह लुकमान
              </a>
              <a href="#naseehat-archive" className="hover:text-[#14532D] hover:underline">
                18 नसीहतें
              </a>
              <button
                type="button"
                onClick={handleResetProgress}
                className="inline-flex items-center gap-1.5 text-[#57534E] hover:text-[#1C1917]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>अध्ययन प्रगति रीसेट करें</span>
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Downloadable PNG Wisdom Card Studio Modal */}
      <WisdomCardStudioModal
        isOpen={studioOpen}
        initialPayload={studioPayload}
        onClose={() => setStudioOpen(false)}
      />
    </div>
  );
}
