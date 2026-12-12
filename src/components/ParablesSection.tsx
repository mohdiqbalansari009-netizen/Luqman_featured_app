import { Image as ImageIcon } from 'lucide-react';
import { FAMOUS_PARABLES } from '../data/luqmanWisdom';
import { ArchivalImage } from './ArchivalImage';
import { ShareCardPayload } from './WisdomCardStudioModal';

interface ParablesSectionProps {
  onOpenCardStudio: (payload: ShareCardPayload) => void;
}

export function ParablesSection({ onOpenCardStudio }: ParablesSectionProps) {
  return (
    <section
      id="parables"
      className="scroll-mt-20 border-t border-[#1C1917]/10 bg-[#F3EFE7]/65 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-[1200px] px-5 sm:px-8">
        {/* Heading */}
        <div className="flex flex-col justify-between gap-4 border-b border-[#1C1917]/10 pb-8 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#14532D]">
              अध्याय 04 · प्रसिद्ध जीवन प्रसंग · व्यावहारिक हिकमत
            </p>
            <h2 className="font-editorial headline-balance mt-2 text-3xl text-[#1C1917] sm:text-4xl">
              हकीम लुकमान के तीन कालजयी प्रसंग
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#57534E]">
            वे ऐतिहासिक कथाएँ जिन्होंने सदियों से साधारण मनुष्यों को वाणी, विवेक और मानसिक
            स्वतंत्रता का जीवंत पाठ पढ़ाया है।
          </p>
        </div>

        {/* Parable Spreads */}
        <div className="mt-12 space-y-16 sm:space-y-20">
          {FAMOUS_PARABLES.map((parable, index) => {
            const isReversed = index % 2 === 1;
            return (
              <article
                key={parable.id}
                className="grid grid-cols-1 items-start gap-8 border-b border-[#1C1917]/10 pb-16 last:border-b-0 last:pb-0 lg:grid-cols-12 lg:gap-12"
              >
                <div
                  className={`lg:col-span-5 ${isReversed ? 'lg:order-2' : 'lg:order-1'}`}
                >
                  <ArchivalImage
                    src={parable.imageUrl}
                    alt={`${parable.title} — ${parable.subtitle}`}
                    caption={parable.figureCaption}
                  />
                </div>

                <div
                  className={`lg:col-span-7 ${isReversed ? 'lg:order-1' : 'lg:order-2'}`}
                >
                  <p className="text-xs text-[#57534E]">
                    {parable.number} · {parable.subtitle}
                  </p>
                  <h3 className="font-editorial headline-balance mt-2 text-2xl text-[#1C1917] sm:text-3xl">
                    {parable.title}
                  </h3>

                  <div className="mt-5 max-w-prose space-y-4 text-[15px] leading-[1.85] text-[#292524]">
                    {parable.paragraphs.map((paragraph, pIndex) => (
                      <p key={pIndex}>{paragraph}</p>
                    ))}
                  </div>

                  {/* Pull-Quote Moral Takeaway with subtle top & bottom hairlines (no left accent border) */}
                  <div className="mt-7 border-y border-[#1C1917]/15 py-5">
                    <p className="text-xs font-semibold text-[#14532D]">प्रसंग का सार</p>
                    <p className="font-editorial mt-1.5 text-lg leading-relaxed text-[#1C1917]">
                      “{parable.moral}”
                    </p>
                  </div>

                  <div className="mt-5">
                    <button
                      type="button"
                      onClick={() =>
                        onOpenCardStudio({
                          title: parable.title,
                          quote: `“${parable.moral}”`,
                          source: `हकीम लुकमान · ${parable.number}`,
                          categoryLabel: parable.subtitle,
                        })
                      }
                      className="inline-flex min-h-[40px] items-center gap-2 border border-[#1C1917]/15 bg-[#FBF9F5] px-4 py-2 text-xs font-medium text-[#1C1917] whitespace-nowrap transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
                    >
                      <ImageIcon className="h-3.5 w-3.5 shrink-0" />
                      <span>इस सार का कार्ड बनाएँ</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
