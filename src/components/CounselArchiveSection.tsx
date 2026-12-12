import { useMemo, useState } from 'react';
import {
  Bookmark,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Image as ImageIcon,
  Search,
  X,
} from 'lucide-react';
import {
  TIMELESS_NASEEHAT,
  TimelessCounsel,
  WISDOM_CATEGORIES,
  WisdomCategoryId,
} from '../data/luqmanWisdom';
import { ShareCardPayload } from './WisdomCardStudioModal';

interface CounselArchiveSectionProps {
  bookmarkedIds: string[];
  readIds: string[];
  notesById: Record<string, string>;
  onToggleBookmark: (id: string) => void;
  onToggleRead: (id: string) => void;
  onSaveNote: (id: string, note: string) => void;
  onOpenCardStudio: (payload: ShareCardPayload) => void;
}

type FontScale = 'normal' | 'large';

export function CounselArchiveSection({
  bookmarkedIds,
  readIds,
  notesById,
  onToggleBookmark,
  onToggleRead,
  onSaveNote,
  onOpenCardStudio,
}: CounselArchiveSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<WisdomCategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [expandedIds, setExpandedIds] = useState<string[]>(['n-01', 'n-02']);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [fontScale, setFontScale] = useState<FontScale>('normal');

  const filteredCounsels = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return TIMELESS_NASEEHAT.filter((item) => {
      if (selectedCategory !== 'all' && item.categoryId !== selectedCategory) {
        return false;
      }
      if (onlyBookmarked && !bookmarkedIds.includes(item.id)) {
        return false;
      }
      if (!query) return true;
      return (
        item.title.toLowerCase().includes(query) ||
        item.quote.toLowerCase().includes(query) ||
        item.explanation.toLowerCase().includes(query) ||
        item.categoryLabel.toLowerCase().includes(query)
      );
    });
  }, [selectedCategory, searchQuery, onlyBookmarked, bookmarkedIds]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleCopy = async (item: TimelessCounsel) => {
    const formatted = `${item.number}. ${item.title}\n\n${item.quote}\n\n— हकीम लुकमान (${item.source})`;
    try {
      await navigator.clipboard.writeText(formatted);
      setCopiedId(item.id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setCopiedId(null);
    }
  };

  const resetFilters = () => {
    setSelectedCategory('all');
    setSearchQuery('');
    setOnlyBookmarked(false);
  };

  const readCount = TIMELESS_NASEEHAT.filter((item) => readIds.includes(item.id)).length;

  return (
    <section id="naseehat-archive" className="scroll-mt-20 border-t border-[#1C1917]/10 py-16 sm:py-24">
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        {/* Section Heading */}
        <div className="flex flex-col justify-between gap-6 border-b border-[#1C1917]/10 pb-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#14532D]">
              अध्याय 03 · 18 अनमोल नसीहतें · जीवन के छह आयाम
            </p>
            <h2 className="font-editorial headline-balance mt-2 text-3xl text-[#1C1917] sm:text-4xl">
              ऐसी बातें जो हर इंसान को सीखनी चाहिए
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-[#57534E]">
            <span className="tabular-nums">
              अध्ययन प्रगति: <strong className="font-semibold text-[#1C1917]">{readCount} / {TIMELESS_NASEEHAT.length}</strong> पूर्ण
            </span>
            <span aria-hidden="true">·</span>
            <div className="inline-flex items-center border border-[#1C1917]/12 bg-white p-0.5">
              <button
                type="button"
                onClick={() => setFontScale('normal')}
                className={`min-h-[32px] px-2.5 text-xs whitespace-nowrap transition-colors ${
                  fontScale === 'normal'
                    ? 'bg-[#14532D] font-medium text-[#FBF9F5]'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                सामान्य अक्षर
              </button>
              <button
                type="button"
                onClick={() => setFontScale('large')}
                className={`min-h-[32px] px-2.5 text-xs whitespace-nowrap transition-colors ${
                  fontScale === 'large'
                    ? 'bg-[#14532D] font-medium text-[#FBF9F5]'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                बड़े अक्षर
              </button>
            </div>
          </div>
        </div>

        {/* Workspace Filter Toolbar */}
        <div className="mt-8 space-y-5">
          {/* Category Segmented Controls */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {WISDOM_CATEGORIES.map((category) => {
              const isSelected = selectedCategory === category.id;
              const count =
                category.id === 'all'
                  ? TIMELESS_NASEEHAT.length
                  : TIMELESS_NASEEHAT.filter((c) => c.categoryId === category.id).length;

              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => setSelectedCategory(category.id)}
                  className={`min-h-[42px] shrink-0 whitespace-nowrap border px-3.5 py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D] ${
                    isSelected
                      ? 'border-[#14532D] bg-[#14532D] font-medium text-[#FBF9F5]'
                      : 'border-[#1C1917]/12 bg-white text-[#44403C] hover:border-[#1C1917]/30 hover:text-[#1C1917]'
                  }`}
                >
                  {category.label}{' '}
                  <span
                    className={`ml-1 tabular-nums text-xs ${
                      isSelected ? 'text-[#FBF9F5]/80' : 'text-[#78716C]'
                    }`}
                  >
                    ({count})
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search & Saved Filter Row */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-md">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#78716C]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="विषय या शब्द खोजें (जैसे: ख़ामोशी, धैर्य, माता-पिता)..."
                className="min-h-[44px] w-full border border-[#1C1917]/15 bg-white py-2 pr-10 pl-10 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:border-[#14532D] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="खोज साफ़ करें"
                  className="absolute top-1/2 right-2.5 flex h-7 w-7 -translate-y-1/2 items-center justify-center text-[#78716C] hover:text-[#1C1917]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center justify-between gap-4 sm:justify-end">
              <button
                type="button"
                onClick={() => setOnlyBookmarked((prev) => !prev)}
                className={`inline-flex min-h-[42px] items-center gap-2 border px-4 py-2 text-sm whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D] ${
                  onlyBookmarked
                    ? 'border-[#14532D] bg-[#14532D]/10 font-medium text-[#14532D]'
                    : 'border-[#1C1917]/15 bg-white text-[#44403C] hover:bg-[#F3EFE7]'
                }`}
              >
                <Bookmark className="h-4 w-4 shrink-0" />
                <span>केवल सहेजी गई नसीहतें</span>
              </button>

              <p className="tabular-nums text-xs text-[#57534E] whitespace-nowrap">
                {filteredCounsels.length} नसीहतें उपलब्ध
              </p>
            </div>
          </div>
        </div>

        {/* Archive List / Grid */}
        {filteredCounsels.length === 0 ? (
          <div className="mt-10 border border-[#1C1917]/12 bg-[#F3EFE7]/50 px-6 py-14 text-center">
            <p className="font-editorial text-xl text-[#1C1917]">
              इस खोज के अनुसार कोई नसीहत नहीं मिली
            </p>
            <p className="mt-2 text-sm text-[#57534E]">
              कृपया दूसरा शब्द आज़माएँ या सभी श्रेणियाँ देखने के लिए फ़िल्टर रीसेट करें।
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 inline-flex min-h-[42px] items-center border border-[#14532D] bg-[#14532D] px-5 py-2 text-sm font-medium text-[#FBF9F5] transition-colors hover:bg-[#114425]"
            >
              सभी नसीहतें दिखाएँ
            </button>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            {filteredCounsels.map((item) => {
              const isExpanded = expandedIds.includes(item.id);
              const isBookmarked = bookmarkedIds.includes(item.id);
              const isRead = readIds.includes(item.id);
              const noteValue = notesById[item.id] ?? '';

              return (
                <article
                  key={item.id}
                  className={`flex flex-col justify-between border transition-colors ${
                    isRead
                      ? 'border-[#14532D]/30 bg-[#F7FAF7]'
                      : 'border-[#1C1917]/12 bg-white'
                  } p-6 sm:p-7`}
                >
                  <div>
                    {/* Quiet Unboxed Metadata */}
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#57534E]">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="tabular-nums font-semibold text-[#14532D]">
                          {item.number}.
                        </span>
                        <span>{item.categoryLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.source}</span>
                      </div>
                      {isRead && (
                        <span className="inline-flex items-center gap-1 font-medium text-[#14532D]">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>पढ़ा गया</span>
                        </span>
                      )}
                    </div>

                    {/* Title */}
                    <h3
                      className={`font-editorial headline-balance mt-3 leading-snug text-[#1C1917] ${
                        fontScale === 'large' ? 'text-2xl' : 'text-xl'
                      }`}
                    >
                      {item.title}
                    </h3>

                    {/* Quote */}
                    <p
                      className={`mt-4 leading-[1.8] text-[#292524] ${
                        fontScale === 'large' ? 'text-[17px]' : 'text-[15px]'
                      }`}
                    >
                      {item.quote}
                    </p>

                    {/* Expandable Deep Reading */}
                    {isExpanded && (
                      <div className="mt-5 space-y-4 border-t border-[#1C1917]/10 pt-5">
                        <div>
                          <p className="text-xs font-semibold text-[#14532D]">
                            गहन भावार्थ
                          </p>
                          <p
                            className={`mt-1.5 leading-[1.8] text-[#44403C] ${
                              fontScale === 'large' ? 'text-base' : 'text-sm'
                            }`}
                          >
                            {item.explanation}
                          </p>
                        </div>

                        <div className="border-t border-[#1C1917]/8 pt-4">
                          <p className="text-xs font-semibold text-[#854D0E]">
                            आज का व्यावहारिक अभ्यास
                          </p>
                          <p className="mt-1.5 text-sm leading-relaxed text-[#292524]">
                            {item.dailyPractice}
                          </p>
                        </div>

                        <div className="border-t border-[#1C1917]/8 pt-4">
                          <label
                            htmlFor={`note-${item.id}`}
                            className="block text-xs font-medium text-[#57534E]"
                          >
                            आत्म-चिंतन: {item.reflectionPrompt}
                          </label>
                          <textarea
                            id={`note-${item.id}`}
                            rows={2}
                            value={noteValue}
                            onChange={(e) => onSaveNote(item.id, e.target.value)}
                            placeholder="अपना छोटा चिंतन नोट लिखें..."
                            className="mt-2 w-full resize-none border border-[#1C1917]/15 bg-[#FBF9F5] p-2.5 text-sm text-[#1C1917] placeholder:text-[#78716C] focus:border-[#14532D] focus:outline-none"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Card Footer Controls */}
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[#1C1917]/10 pt-4">
                    <button
                      type="button"
                      onClick={() => toggleExpand(item.id)}
                      className="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-medium text-[#14532D] whitespace-nowrap hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
                    >
                      <span>{isExpanded ? 'संक्षेप में देखें' : 'विस्तार से समझें'}</span>
                      {isExpanded ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )}
                    </button>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onToggleRead(item.id)}
                        className={`inline-flex min-h-[36px] items-center gap-1.5 border px-2.5 py-1 text-xs whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D] ${
                          isRead
                            ? 'border-[#14532D] bg-[#14532D] text-[#FBF9F5]'
                            : 'border-[#1C1917]/15 text-[#44403C] hover:bg-[#F3EFE7]'
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                        <span>{isRead ? 'पढ़ लिया' : 'पढ़ा चिह्नित करें'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleBookmark(item.id)}
                        aria-label={isBookmarked ? 'सहेजे गए से हटाएँ' : 'नसीहत सहेजें'}
                        className={`inline-flex h-9 w-9 items-center justify-center border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D] ${
                          isBookmarked
                            ? 'border-[#14532D] bg-[#14532D]/10 text-[#14532D]'
                            : 'border-[#1C1917]/15 text-[#44403C] hover:bg-[#F3EFE7]'
                        }`}
                      >
                        <Bookmark
                          className="h-3.5 w-3.5"
                          fill={isBookmarked ? 'currentColor' : 'none'}
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCopy(item)}
                        aria-label="नसीहत कॉपी करें"
                        className="inline-flex h-9 w-9 items-center justify-center border border-[#1C1917]/15 text-[#44403C] transition-colors hover:bg-[#F3EFE7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
                      >
                        {copiedId === item.id ? (
                          <Check className="h-3.5 w-3.5 text-[#14532D]" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          onOpenCardStudio({
                            title: item.title,
                            quote: item.quote,
                            source: item.source,
                            categoryLabel: item.categoryLabel,
                          })
                        }
                        aria-label="शेयर कार्ड बनाएँ"
                        className="inline-flex h-9 w-9 items-center justify-center border border-[#1C1917]/15 text-[#44403C] transition-colors hover:bg-[#F3EFE7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
                      >
                        <ImageIcon className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
