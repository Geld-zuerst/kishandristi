import React from 'react';
import { Download, Globe, Wifi, WifiOff } from 'lucide-react';
import { BrandLogo } from './Illustrations';
import { TRANSLATIONS, type Language } from '../data/translations';

interface TopBarProps {
  lang: Language;
  onToggleLanguage: () => void;
  isOnline: boolean;
  canInstall: boolean;
  onInstallClick: () => void;
  onNavigateHome: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  lang,
  onToggleLanguage,
  isOnline,
  canInstall,
  onInstallClick,
  onNavigateHome,
}) => {
  const t = TRANSLATIONS[lang];

  return (
    <header className="sticky top-0 z-30 bg-[#1F5D3A] text-white shadow-md">
      <div className="max-w-4xl mx-auto px-3 sm:px-5 py-2.5 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onNavigateHome}
          className="flex items-center gap-2.5 text-left rounded-xl p-1 hover:bg-[#16442A] transition-colors cursor-pointer"
        >
          <BrandLogo className="w-10 h-10 shrink-0 rounded-xl ring-1 ring-white/25" />
          <div>
            <div className="font-bold text-base sm:text-lg leading-tight tracking-tight">
              {t.appName}
            </div>
            <div className="text-[11px] sm:text-xs text-[#E5B94B] font-medium leading-tight">
              Bihar Krishi Sahayak
            </div>
          </div>
        </button>

        <div className="flex items-center gap-2">
          {/* Visible Online/Offline Status Pill */}
          <div
            role="status"
            aria-live="polite"
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-bold border ${
              isOnline
                ? 'bg-[#2A784B] text-white border-[#72A85A]'
                : 'bg-[#8B5E3C] text-[#F7F4E8] border-[#E5B94B]'
            }`}
          >
            {isOnline ? (
              <Wifi className="w-3.5 h-3.5 text-[#E5B94B]" aria-hidden="true" />
            ) : (
              <WifiOff className="w-3.5 h-3.5 text-[#E5B94B]" aria-hidden="true" />
            )}
            <span className="hidden xs:inline sm:inline">
              {isOnline ? t.onlineBadge : t.offlineBadge}
            </span>
          </div>

          {canInstall && (
            <button
              type="button"
              onClick={onInstallClick}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[#E5B94B] text-[#1C2B21] text-xs font-bold hover:bg-[#d8ab3a] transition-colors cursor-pointer"
              title={t.installApp}
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{t.installApp}</span>
            </button>
          )}

          {/* Language Switch */}
          <button
            type="button"
            onClick={onToggleLanguage}
            aria-label={lang === 'hi' ? 'Switch to English' : 'हिंदी में बदलें'}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[40px] rounded-full bg-white text-[#1F5D3A] font-bold text-xs sm:text-sm shadow-sm hover:bg-[#F7F4E8] transition-colors cursor-pointer"
          >
            <Globe className="w-4 h-4 text-[#72A85A]" aria-hidden="true" />
            <span>{lang === 'hi' ? 'EN' : 'हिन्दी'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
