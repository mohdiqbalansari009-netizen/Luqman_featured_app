import { useEffect, useState } from 'react';
import { Check, Copy, Download, Shuffle, X } from 'lucide-react';
import { TIMELESS_NASEEHAT } from '../data/luqmanWisdom';

export interface ShareCardPayload {
  title: string;
  quote: string;
  source: string;
  categoryLabel: string;
  arabic?: string;
}

interface WisdomCardStudioModalProps {
  isOpen: boolean;
  initialPayload: ShareCardPayload;
  onClose: () => void;
}

type CardThemeId = 'paper' | 'emerald' | 'charcoal';

interface CardTheme {
  id: CardThemeId;
  label: string;
  bg: string;
  border: string;
  textPrimary: string;
  textMuted: string;
  accent: string;
  previewBgClass: string;
  previewTextClass: string;
  previewMutedClass: string;
  previewBorderClass: string;
  previewAccentClass: string;
}

const CARD_THEMES: CardTheme[] = [
  {
    id: 'paper',
    label: 'अभिलेखागार काग़ज़',
    bg: '#FBF9F5',
    border: '#D6CEBE',
    textPrimary: '#1C1917',
    textMuted: '#57534E',
    accent: '#14532D',
    previewBgClass: 'bg-[#FBF9F5]',
    previewTextClass: 'text-[#1C1917]',
    previewMutedClass: 'text-[#57534E]',
    previewBorderClass: 'border-[#D6CEBE]',
    previewAccentClass: 'text-[#14532D]',
  },
  {
    id: 'emerald',
    label: 'पन्ना स्याही',
    bg: '#133A26',
    border: '#2E6247',
    textPrimary: '#F7F4EE',
    textMuted: '#C7D9CE',
    accent: '#D9B675',
    previewBgClass: 'bg-[#133A26]',
    previewTextClass: 'text-[#F7F4EE]',
    previewMutedClass: 'text-[#C7D9CE]',
    previewBorderClass: 'border-[#2E6247]',
    previewAccentClass: 'text-[#D9B675]',
  },
  {
    id: 'charcoal',
    label: 'रात्रि कांस्य',
    bg: '#1C1917',
    border: '#44403C',
    textPrimary: '#F5F2EB',
    textMuted: '#C4BCB2',
    accent: '#D6B06C',
    previewBgClass: 'bg-[#1C1917]',
    previewTextClass: 'text-[#F5F2EB]',
    previewMutedClass: 'text-[#C4BCB2]',
    previewBorderClass: 'border-[#44403C]',
    previewAccentClass: 'text-[#D6B06C]',
  },
];

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let currentLine = '';

  for (const word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    if (ctx.measureText(testLine).width > maxWidth && currentLine) {
      lines.push(currentLine);
      currentLine = word;
    } else {
      currentLine = testLine;
    }
  }
  if (currentLine) {
    lines.push(currentLine);
  }
  return lines;
}

export function WisdomCardStudioModal({
  isOpen,
  initialPayload,
  onClose,
}: WisdomCardStudioModalProps) {
  const [payload, setPayload] = useState<ShareCardPayload>(initialPayload);
  const [themeId, setThemeId] = useState<CardThemeId>('paper');
  const [includeSource, setIncludeSource] = useState(true);
  const [copied, setCopied] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    setPayload(initialPayload);
  }, [initialPayload]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const activeTheme = CARD_THEMES.find((t) => t.id === themeId) ?? CARD_THEMES[0];

  const handleShuffleCounsel = () => {
    const candidates = TIMELESS_NASEEHAT.filter((item) => item.quote !== payload.quote);
    const chosen = candidates[Math.floor(Math.random() * candidates.length)] ?? TIMELESS_NASEEHAT[0];
    setPayload({
      title: chosen.title,
      quote: chosen.quote,
      source: chosen.source,
      categoryLabel: chosen.categoryLabel,
    });
  };

  const handleCopyText = async () => {
    const formatted = `${payload.title}\n\n${payload.quote}\n\n— हकीम लुकमान (${payload.source})`;
    try {
      await navigator.clipboard.writeText(formatted);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadPng = async () => {
    setIsDownloading(true);
    try {
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }

      const canvas = document.createElement('canvas');
      const width = 1080;
      const height = 1350;
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Background
      ctx.fillStyle = activeTheme.bg;
      ctx.fillRect(0, 0, width, height);

      // Outer & inner hairline manuscript frames
      ctx.strokeStyle = activeTheme.border;
      ctx.lineWidth = 2;
      ctx.strokeRect(56, 56, width - 112, height - 112);

      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 1;
      ctx.strokeRect(72, 72, width - 144, height - 144);
      ctx.globalAlpha = 1;

      // Top metadata header
      ctx.fillStyle = activeTheme.accent;
      ctx.font = '600 24px "Noto Sans Devanagari", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`हिकमत-ए-लुकमान  ·  ${payload.categoryLabel}`, width / 2, 162);

      // Hairline ornament
      ctx.strokeStyle = activeTheme.border;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(width / 2 - 90, 198);
      ctx.lineTo(width / 2 + 90, 198);
      ctx.stroke();

      let cursorY = 300;

      // Optional Arabic verse
      if (payload.arabic) {
        ctx.fillStyle = activeTheme.accent;
        ctx.font = '400 38px "Amiri", serif';
        ctx.direction = 'rtl';
        const arabicLines = wrapCanvasText(ctx, payload.arabic, width - 240);
        arabicLines.slice(0, 3).forEach((line) => {
          ctx.fillText(line, width / 2, cursorY);
          cursorY += 64;
        });
        ctx.direction = 'ltr';
        cursorY += 28;
      }

      // Title
      ctx.fillStyle = activeTheme.textPrimary;
      ctx.font = '400 48px "Tiro Devanagari Hindi", Georgia, serif';
      const titleLines = wrapCanvasText(ctx, payload.title, width - 220);
      titleLines.forEach((line) => {
        ctx.fillText(line, width / 2, cursorY);
        cursorY += 68;
      });

      cursorY += 36;

      // Quote body
      ctx.fillStyle = activeTheme.textMuted;
      ctx.font = '400 34px "Noto Sans Devanagari", sans-serif';
      const quoteLines = wrapCanvasText(ctx, payload.quote, width - 230);
      quoteLines.forEach((line) => {
        ctx.fillText(line, width / 2, cursorY);
        cursorY += 56;
      });

      // Bottom divider & signature
      const footerY = height - 185;
      ctx.strokeStyle = activeTheme.border;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(140, footerY - 56);
      ctx.lineTo(width - 140, footerY - 56);
      ctx.stroke();

      ctx.fillStyle = activeTheme.textPrimary;
      ctx.font = '400 30px "Tiro Devanagari Hindi", Georgia, serif';
      ctx.fillText('— हकीम लुकमान की अनमोल नसीहत', width / 2, footerY);

      if (includeSource) {
        ctx.fillStyle = activeTheme.textMuted;
        ctx.font = '400 22px "Noto Sans Devanagari", sans-serif';
        ctx.fillText(payload.source, width / 2, footerY + 46);
      }

      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = 'hakeem-luqman-naseehat.png';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/60 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="studio-modal-title"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-4xl overflow-y-auto border border-[#1C1917]/15 bg-[#FBF9F5] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#1C1917]/10 px-6 py-4 sm:px-8">
          <div>
            <p className="text-xs text-[#57534E]">आज की नसीहत · शेयर कार्ड स्टूडियो</p>
            <h2
              id="studio-modal-title"
              className="font-editorial mt-0.5 text-xl text-[#1C1917] sm:text-2xl"
            >
              नसीहत कार्ड सहेजें और साझा करें
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="बंद करें"
            className="flex h-10 w-10 items-center justify-center border border-[#1C1917]/12 text-[#44403C] transition-colors hover:bg-[#EFEAE0] hover:text-[#1C1917] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-8 p-6 sm:p-8 lg:grid-cols-12">
          {/* Card Preview */}
          <div className="lg:col-span-7">
            <div
              className={`relative flex min-h-[380px] flex-col justify-between border p-7 transition-colors duration-200 sm:p-10 ${activeTheme.previewBgClass} ${activeTheme.previewBorderClass}`}
            >
              <div
                className={`pointer-events-none absolute inset-3 border opacity-45 ${activeTheme.previewBorderClass}`}
                aria-hidden="true"
              />

              <div className="relative z-10 text-center">
                <p className={`text-xs font-medium tracking-wide ${activeTheme.previewAccentClass}`}>
                  हिकमत-ए-लुकमान · {payload.categoryLabel}
                </p>
                <div
                  className={`mx-auto my-4 h-px w-16 opacity-60 ${
                    themeId === 'paper' ? 'bg-[#D6CEBE]' : 'bg-white/30'
                  }`}
                />
              </div>

              <div className="relative z-10 my-4 space-y-4 text-center">
                {payload.arabic && (
                  <p
                    dir="rtl"
                    className={`font-arabic text-xl leading-loose sm:text-2xl ${activeTheme.previewAccentClass}`}
                  >
                    {payload.arabic}
                  </p>
                )}
                <h3
                  className={`font-editorial headline-balance text-2xl leading-snug sm:text-[1.75rem] ${activeTheme.previewTextClass}`}
                >
                  {payload.title}
                </h3>
                <p
                  className={`mx-auto max-w-lg text-sm leading-relaxed sm:text-base ${activeTheme.previewMutedClass}`}
                >
                  {payload.quote}
                </p>
              </div>

              <div
                className={`relative z-10 border-t pt-5 text-center ${
                  themeId === 'paper' ? 'border-[#1C1917]/12' : 'border-white/15'
                }`}
              >
                <p className={`font-editorial text-sm ${activeTheme.previewTextClass}`}>
                  — हकीम लुकमान की अनमोल नसीहत
                </p>
                {includeSource && (
                  <p className={`mt-1 text-xs ${activeTheme.previewMutedClass}`}>
                    {payload.source}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="flex flex-col justify-between gap-6 lg:col-span-5">
            <div className="space-y-6">
              <div>
                <p className="text-xs font-medium text-[#57534E]">कार्ड की शैली चुनें</p>
                <div className="mt-2.5 grid grid-cols-1 gap-2">
                  {CARD_THEMES.map((t) => {
                    const selected = t.id === themeId;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setThemeId(t.id)}
                        className={`flex min-h-[44px] items-center justify-between border px-4 py-2.5 text-left text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D] ${
                          selected
                            ? 'border-[#14532D] bg-[#14532D]/8 font-medium text-[#14532D]'
                            : 'border-[#1C1917]/12 bg-white text-[#292524] hover:border-[#1C1917]/30'
                        }`}
                      >
                        <span className="whitespace-nowrap">{t.label}</span>
                        <span
                          className="h-4 w-4 border border-[#1C1917]/20"
                          style={{ backgroundColor: t.bg }}
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-[#1C1917]/10 pt-5">
                <label className="flex cursor-pointer items-center justify-between gap-3 text-sm text-[#292524]">
                  <span>संदर्भ (स्रोत) कार्ड पर दिखाएँ</span>
                  <input
                    type="checkbox"
                    checked={includeSource}
                    onChange={(e) => setIncludeSource(e.target.checked)}
                    className="h-4 w-4 accent-[#14532D]"
                  />
                </label>
              </div>

              <div className="border-t border-[#1C1917]/10 pt-5">
                <button
                  type="button"
                  onClick={handleShuffleCounsel}
                  className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 border border-[#1C1917]/15 bg-[#F3EFE7] px-4 py-2 text-sm font-medium text-[#1C1917] transition-colors hover:bg-[#EAE3D5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
                >
                  <Shuffle className="h-4 w-4 shrink-0" />
                  <span className="whitespace-nowrap">दूसरी अनमोल नसीहत चुनें</span>
                </button>
              </div>
            </div>

            <div className="space-y-2.5 border-t border-[#1C1917]/10 pt-5">
              <button
                type="button"
                onClick={handleDownloadPng}
                disabled={isDownloading}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 bg-[#14532D] px-5 py-2.5 text-sm font-medium text-[#FBF9F5] transition-colors hover:bg-[#114425] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
              >
                <Download className="h-4 w-4 shrink-0" />
                <span className="whitespace-nowrap">
                  {isDownloading ? 'कार्ड तैयार हो रहा है...' : 'PNG इमेज डाउनलोड करें'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleCopyText}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 border border-[#1C1917]/15 bg-white px-5 py-2.5 text-sm font-medium text-[#1C1917] transition-colors hover:bg-[#F3EFE7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14532D]"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 shrink-0 text-[#14532D]" />
                    <span className="whitespace-nowrap text-[#14532D]">टेक्स्ट कॉपी हो गया</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 shrink-0" />
                    <span className="whitespace-nowrap">नसीहत का टेक्स्ट कॉपी करें</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
