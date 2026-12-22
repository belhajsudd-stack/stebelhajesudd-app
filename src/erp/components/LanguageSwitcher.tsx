import React, { useEffect, useRef, useState } from 'react';
import { Check, Globe } from 'lucide-react';
import { useApp } from '../store';
import { ERP_LANGUAGES, getLangMeta } from '../i18n';

export const LanguageSwitcher: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { state, setLanguage } = useApp();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const current = getLangMeta(state.settings.language);

  return (
    <div ref={ref} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Language"
        className={`rounded-xl bg-white dark:bg-white/5 border border-[#E8DDC8] dark:border-[#C9A86A]/25 text-[#111111] dark:text-white inline-flex items-center gap-1.5 font-semibold shadow-sm hover:border-[#9A7B4A] transition-colors whitespace-nowrap ${
          compact ? 'h-9 px-2.5 text-xs' : 'h-9 px-3 text-xs'
        }`}
      >
        <Globe className="w-3.5 h-3.5 text-[#9A7B4A] shrink-0" />
        <span>{compact ? current.shortCode : current.name}</span>
      </button>

      {open && (
        <div
          className="absolute end-0 mt-2 w-52 max-h-80 overflow-y-auto rounded-2xl bg-[#FFFDF9] dark:bg-[#1B1915] border border-[#E8DDC8] dark:border-[#C9A86A]/30 shadow-2xl py-1.5 z-50"
          role="menu"
        >
          {ERP_LANGUAGES.map((l) => {
            const active = state.settings.language === l.code;
            return (
              <button
                key={l.code}
                type="button"
                role="menuitem"
                onClick={() => {
                  setLanguage(l.code);
                  setOpen(false);
                }}
                className={`w-full px-3.5 py-2 text-start text-xs flex items-center justify-between gap-2 transition-colors ${
                  active
                    ? 'bg-[#FFF6E6] dark:bg-white/10 text-[#111111] dark:text-white font-bold'
                    : 'text-[#333333] dark:text-slate-200 hover:bg-[#FFF9EE] dark:hover:bg-white/5'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span>{l.flag}</span>
                  <span className="truncate">{l.name}</span>
                </span>
                {active && <Check className="w-3.5 h-3.5 text-[#9A7B4A] shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
