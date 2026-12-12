import { useState } from 'react';
import { Bookmark, Check, Copy, Image as ImageIcon, Trash2 } from 'lucide-react';
import { QURANIC_COUNSELS, TIMELESS_NASEEHAT } from '../data/luqmanWisdom';
import { ShareCardPayload } from './WisdomCardStudioModal';

interface SavedJournalSectionProps {
  bookmarkedIds: string[];
  readIds: string[];
  notesById: Record<string, string>;
  onToggleBookmark: (id: string) => void;
  onClearNote: (id: string) => void;
  onOpenCardStudio: (payload: ShareCardPayload) => void;
}

interface UnifiedSavedItem {
  id: string;
  title: string;
  quote: string;
  source: string;
  categoryLabel: string;
  arabic?: string;
}

export function SavedJournalSection({
  bookmarkedIds,
  readIds,
  notesById,
  onToggleBookmark,
  onClearNote,
  onOpenCardStudio,
}: SavedJournalSectionProps) {
  const [copiedJournal, setCopiedJournal] = useState(false);

  const allItems: UnifiedSavedItem[] = [
    ...QURANIC_COUNSELS.map((q) => ({
      id: q.id,
      title: q.title,
      quote: q.translation,
      source: q.ayahRef,
      categoryLabel: q.shortTitle,
      arabic: q.arabic,
    })),
    ...TIMELESS_NASEEHAT.map((n) => ({
      id: n.id,
      title: n.title,
      quote: n.quote,
      source: n.source,
      categoryLabel: n.categoryLabel,
    })),
  ];

  const bookmarkedItems = allItems.filter((item) => bookmarkedIds.includes(item.id));
  const notedItems = allItems.filter(
    (item) => notesById[item.id] && notesById[item.id].trim().length > 0
  );

  const totalCounsels = TIMELESS_NASEEHAT.length;
  const readCount = TIMELESS_NASEEHAT.filter((n) => readIds.includes(n.id)).length;
  const progressPercent = Math.round((readCount / totalCounsels) * 100);

  const handleCopyJournal = async () => {
    const lines: string[] = ['हिकमत-ए-लुकमान — मेरी सहेजी गई नसीहतें और चिंतन नोट्स', ''];

    if (bookmarkedItems.length > 0) {
      lines.push('सहेजी गई नसीहतें:');
      bookmarkedItems.forEach((item, index) => {
        lines.push(`${index + 1}. ${item.title}`);
        lines.push(`   ${item.quote} (${item.source})`);
      });
      lines.push('');
    }

    if (notedItems.length > 0) {
      lines.push('मेरे निजी चिंतन नोट्स:');
      notedItems.forEach((item, index) => {
        lines.push(`${index + 1}. ${item.title}`);
        lines.push(`   नोट: ${notesById[item.id]}`);
      });
    }

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedJournal(true);
      window.setTimeout(() => setCopiedJournal(false), 2200);
    } catch {
      setCopiedJournal(false);
    }
  };

  return (
    <section id="saved-collection" className="scroll-mt-20 border-t border-[#1C1917]/10 py-16 sm:py-24">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[#1C1917]/10 pb-8 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-medium text-[#14532D]">
              अध्याय 05 · निजी अध्ययन पुस्तिका · स्थानीय संग्रह
            </p>
            <h2 className="font-editorial headline-balance mt-2 text-3xl text-[#1C1917] sm:text-4xl">
              सहेजी गई नसीहतें और आपके चिंतन नोट्स
            </h2>
          </div>

          {(bookmarkedItems.length > 0 || notedItems.length > 0) && (
            <button
              type="button"
              onClick={handleCopyJournal}
              className="inline-flex min-h-[42px] items-center gap-2 border border-[#1C1917]/15 bg-white px-4 py-2 text-xs font-medium text-[#1C1917] whitespace-nowrap transition-colors hover:bg-[#F3EFE7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
            >
              {copiedJournal ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#14532D]" />
                  <span className="text-[#14532D]">पूरी पुस्तिका कॉपी हो गई</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>सहेजे गए नोट्स कॉपी करें</span>
                </>
              )}
            </button>
          )}
        </div>

        {/* Clean 3-column Reading Summary Strip */}
        <div className="mt-8 grid grid-cols-1 gap-4 border-b border-[#1C1917]/10 pb-8 sm:grid-cols-3">
          <div className="border border-[#1C1917]/10 bg-white p-5">
            <p className="text-xs text-[#57534E]">अध्ययन की प्रगति</p>
            <p className="font-editorial mt-1.5 text-2xl tabular-nums text-[#1C1917]">
              {readCount} / {totalCounsels}{' '}
              <span className="font-sans text-sm text-[#57534E]">({progressPercent}%)</span>
            </p>
            <div className="mt-3 h-1.5 w-full bg-[#EFEAE0]">
              <div
                className="h-full bg-[#14532D] transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          <div className="border border-[#1C1917]/10 bg-white p-5">
            <p className="text-xs text-[#57534E]">सहेजी गई नसीहतें</p>
            <p className="font-editorial mt-1.5 text-2xl tabular-nums text-[#1C1917]">
              {bookmarkedItems.length}
            </p>
            <p className="mt-2 text-xs text-[#78716C]">
              पसंदीदा उपदेशों का आपका व्यक्तिगत संग्रह
            </p>
          </div>

          <div className="border border-[#1C1917]/10 bg-white p-5">
            <p className="text-xs text-[#57534E]">लिखे गए आत्म-चिंतन नोट्स</p>
            <p className="font-editorial mt-1.5 text-2xl tabular-nums text-[#1C1917]">
              {notedItems.length}
            </p>
            <p className="mt-2 text-xs text-[#78716C]">
              आपके ब्राउज़र में निजी रूप से सुरक्षित
            </p>
          </div>
        </div>

        {/* Two Columns: Saved Bookmarks & Reflection Notes */}
        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h3 className="font-editorial text-xl text-[#1C1917]">सहेजी गई नसीहतें</h3>
            {bookmarkedItems.length === 0 ? (
              <div className="mt-4 border border-[#1C1917]/10 bg-[#F3EFE7]/50 p-6">
                <p className="text-sm leading-relaxed text-[#57534E]">
                  अभी कोई नसीहत सहेजी नहीं गई है। ऊपर किसी भी नसीहत या सूरह लुकमान के उपदेश
                  पर <strong>सहेजें</strong> बटन दबाएँ ताकि वह यहाँ आपकी अध्ययन सूची में जुड़ सके।
                </p>
              </div>
            ) : (
              <div className="mt-4 divide-y divide-[#1C1917]/10 border border-[#1C1917]/12 bg-white">
                {bookmarkedItems.map((item) => (
                  <div key={item.id} className="p-5 sm:p-6">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs text-[#57534E]">
                          {item.categoryLabel} · {item.source}
                        </p>
                        <h4 className="font-editorial mt-1 text-lg text-[#1C1917]">
                          {item.title}
                        </h4>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            onOpenCardStudio({
                              title: item.title,
                              quote: item.quote,
                              source: item.source,
                              categoryLabel: item.categoryLabel,
                              arabic: item.arabic,
                            })
                          }
                          aria-label="कार्ड बनाएँ"
                          className="inline-flex h-9 w-9 items-center justify-center border border-[#1C1917]/12 text-[#44403C] hover:bg-[#F3EFE7]"
                        >
                          <ImageIcon className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onToggleBookmark(item.id)}
                          aria-label="सहेजे गए से हटाएँ"
                          className="inline-flex h-9 w-9 items-center justify-center border border-[#1C1917]/12 text-[#14532D] hover:bg-[#F3EFE7]"
                        >
                          <Bookmark className="h-3.5 w-3.5" fill="currentColor" />
                        </button>
                      </div>
                    </div>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#44403C]">
                      {item.quote}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5">
            <h3 className="font-editorial text-xl text-[#1C1917]">आपके चिंतन नोट्स</h3>
            {notedItems.length === 0 ? (
              <div className="mt-4 border border-[#1C1917]/10 bg-[#F3EFE7]/50 p-6">
                <p className="text-sm leading-relaxed text-[#57534E]">
                  किसी भी नसीहत या सूरह लुकमान के उपदेश में अपना विचार लिखने पर वह यहाँ
                  सुव्यवस्थित रूप से दिखाई देगा।
                </p>
              </div>
            ) : (
              <div className="mt-4 divide-y divide-[#1C1917]/10 border border-[#1C1917]/12 bg-white">
                {notedItems.map((item) => (
                  <div key={item.id} className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-xs font-medium text-[#14532D]">{item.title}</p>
                      <button
                        type="button"
                        onClick={() => onClearNote(item.id)}
                        aria-label="नोट हटाएँ"
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center text-[#78716C] hover:text-[#1C1917]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-[#292524]">
                      {notesById[item.id]}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
