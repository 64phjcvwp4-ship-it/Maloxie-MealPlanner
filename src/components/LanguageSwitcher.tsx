import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe } from 'lucide-react';
import { LANGUAGE_OPTIONS } from '../i18n/translations';
import { useTranslation } from '../i18n/LanguageContext';

interface LanguageSwitcherProps {
  compact?: boolean;
  align?: 'left' | 'right';
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  compact = false,
  align = 'right',
}) => {
  const { locale, setLocale, t, languageOption } = useTranslation();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${t.languageLabel}: ${languageOption.nativeName}`}
        title={`${t.languageLabel}: ${languageOption.nativeName}`}
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-[#2E2D24]/85 hover:bg-[#2E2D24] border border-[#D9D0CB]/30 text-xs font-medium text-[#FAF8F6] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E4A88E]/70"
      >
        <Globe className="w-3.5 h-3.5 text-[#E4A88E] shrink-0" />
        <span className="font-mono text-[11px] tracking-wider">
          {compact ? languageOption.shortCode : languageOption.nativeName}
        </span>
        <ChevronDown
          className={`w-3 h-3 text-[#D9D0CB] transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={t.languageLabel}
          className={`absolute ${
            align === 'left' ? 'left-0' : 'right-0'
          } mt-2 w-52 rounded-2xl bg-[#2E2D24]/96 backdrop-blur-md border border-[#D9D0CB]/25 shadow-2xl p-1.5 space-y-0.5 z-50 text-[#FAF8F6]`}
        >
          <div className="px-2.5 py-1 text-[10px] font-mono uppercase tracking-[0.16em] text-[#D9D0CB]/65">
            {t.languageLabel}
          </div>
          {LANGUAGE_OPTIONS.map((option) => {
            const isSelected = option.code === locale;
            return (
              <button
                key={option.code}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  setLocale(option.code);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-left text-xs transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#B86B4B] text-[#FAF8F6] font-semibold'
                    : 'text-[#E5DFDA] hover:bg-[#3B392D] hover:text-[#FAF8F6]'
                }`}
              >
                <div className="min-w-0 flex items-center gap-2">
                  <span className="font-mono text-[10px] uppercase opacity-75 w-5 shrink-0">
                    {option.shortCode}
                  </span>
                  <span className="truncate">{option.nativeName}</span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {option.nativeName !== option.englishName && (
                    <span
                      className={`text-[10px] ${
                        isSelected ? 'text-[#FAF8F6]/85' : 'text-[#D9D0CB]/65'
                      }`}
                    >
                      {option.englishName}
                    </span>
                  )}
                  {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
