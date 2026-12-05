import React from 'react';
import {
  AlertTriangle,
  BookOpen,
  Camera,
  CheckCircle2,
  Download,
  FolderCheck,
  HardDriveDownload,
  MapPin,
  ShieldCheck,
  Sparkles,
  WifiOff,
} from 'lucide-react';
import { FieldHeroIllustration } from '../components/Illustrations';
import { BIHAR_DISTRICTS } from '../data/biharDistricts';
import { CROP_OPTIONS } from '../data/crops';
import { TRANSLATIONS, type Language } from '../data/translations';
import type { OfflinePackStatus } from '../lib/offlineCache';

interface HomePageProps {
  lang: Language;
  isOnline: boolean;
  districtId: string;
  onChangeDistrict: (id: string) => void;
  offlinePack: OfflinePackStatus;
  downloadingPack: boolean;
  downloadProgress: { done: number; total: number } | null;
  packError: string | null;
  onDownloadOfflinePack: () => void;
  onStartCheck: () => void;
  onOpenReports: () => void;
  onOpenGuidance: () => void;
  reportsCount: number;
}

export const HomePage: React.FC<HomePageProps> = ({
  lang,
  isOnline,
  districtId,
  onChangeDistrict,
  offlinePack,
  downloadingPack,
  downloadProgress,
  packError,
  onDownloadOfflinePack,
  onStartCheck,
  onOpenReports,
  onOpenGuidance,
  reportsCount,
}) => {
  const t = TRANSLATIONS[lang];
  const supportedCrops = CROP_OPTIONS.filter((c) => c.offlineAiSupported);
  const activeDistrict = BIHAR_DISTRICTS.find((d) => d.id === districtId) ?? BIHAR_DISTRICTS[25];

  return (
    <div className="space-y-5 pb-8">
      {/* Hero Card */}
      <section className="rounded-3xl bg-white border border-[#D9D2BC] shadow-sm overflow-hidden">
        <div className="krishi-pattern px-5 pt-6 pb-5 sm:px-7 sm:pt-7 grid md:grid-cols-[1.35fr_0.85fr] gap-5 items-center">
          <div className="space-y-3.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E9F3E4] text-[#1F5D3A] text-xs font-bold border border-[#72A85A]/50">
              <ShieldCheck className="w-4 h-4 text-[#1F5D3A]" aria-hidden="true" />
              <span>{t.appTagline}</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1F5D3A] leading-snug">
              {t.heroTitle}
            </h1>

            <p className="text-sm sm:text-base text-[#526358] leading-relaxed">
              {t.heroSubtitle}
            </p>

            {/* Primary CTA */}
            <div className="pt-1 flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={onStartCheck}
                className="tap-target-lg w-full sm:w-auto inline-flex items-center justify-center gap-3 px-6 py-3.5 rounded-2xl bg-[#1F5D3A] hover:bg-[#16442A] text-white font-bold text-base sm:text-lg shadow-md transition-colors cursor-pointer"
              >
                <Camera className="w-6 h-6 text-[#E5B94B]" aria-hidden="true" />
                <span>{t.primaryCta}</span>
              </button>

              <button
                type="button"
                onClick={onOpenReports}
                className="tap-target-lg w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[#F7F4E8] hover:bg-[#ECE6D0] text-[#1F5D3A] font-bold text-sm sm:text-base border border-[#D9D2BC] transition-colors cursor-pointer"
              >
                <FolderCheck className="w-5 h-5 text-[#72A85A]" aria-hidden="true" />
                <span>
                  {t.secondaryReportsCta} ({reportsCount})
                </span>
              </button>
            </div>
          </div>

          <div className="flex justify-center">
            <FieldHeroIllustration className="w-60 sm:w-72 h-auto" />
          </div>
        </div>

        {/* Quick District Selector Bar */}
        <div className="bg-[#F7F4E8] border-t border-[#D9D2BC] px-5 py-3.5 sm:px-7 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 text-sm font-bold text-[#8B5E3C]">
            <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
            <label htmlFor="home-district-select">
              {lang === 'hi' ? 'आपका जिला (बिहार):' : 'Your Bihar District:'}
            </label>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <select
              id="home-district-select"
              value={districtId}
              onChange={(e) => onChangeDistrict(e.target.value)}
              className="tap-target rounded-xl bg-white border border-[#D9D2BC] px-3 py-2 text-sm font-semibold text-[#1C2B21] min-w-[220px]"
            >
              {BIHAR_DISTRICTS.map((d) => (
                <option key={d.id} value={d.id}>
                  {lang === 'hi' ? d.nameHi : d.nameEn}
                </option>
              ))}
            </select>
            <span className="text-xs text-[#526358]">
              {lang === 'hi' ? activeDistrict.kvkNameHi : activeDistrict.kvkNameEn}
            </span>
          </div>
        </div>
      </section>

      {/* Offline AI Readiness Card */}
      <section className="rounded-2xl bg-white border border-[#D9D2BC] p-4 sm:p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div
              className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                offlinePack.allReady ? 'bg-[#E9F3E4] text-[#1F5D3A]' : 'bg-[#FCF5DF] text-[#8B5E3C]'
              }`}
            >
              {offlinePack.allReady ? (
                <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
              ) : (
                <HardDriveDownload className="w-6 h-6" aria-hidden="true" />
              )}
            </div>
            <div>
              <h2 className="font-bold text-base text-[#1F5D3A]">
                {offlinePack.allReady ? t.modelReady : t.offlinePromiseTitle}
              </h2>
              <p className="text-xs sm:text-sm text-[#526358] mt-0.5">
                {offlinePack.allReady
                  ? t.offlinePromiseBody
                  : lang === 'hi'
                  ? 'ऑफ़लाइन पत्ती जाँच के लिए एक बार छोटा AI पैक (लगभग 17 MB कुल मॉडल + इंजन) सहेज लें।'
                  : 'Save the compact AI model & engine once to inspect crop leaves in airplane mode.'}
              </p>
              {!isOnline && !offlinePack.allReady && (
                <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#8B5E3C]">
                  <WifiOff className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {lang === 'hi'
                      ? 'AI पैक डाउनलोड करने के लिए एक बार इंटरनेट से जुड़ें। सलाह पुस्तिका और रिपोर्ट्स अभी भी खुलेंगी।'
                      : 'Connect once to cache the AI model files. Guidance & saved reports still work offline.'}
                  </span>
                </p>
              )}
              {packError && (
                <p className="mt-1.5 text-xs font-semibold text-[#8E2A1E]">{packError}</p>
              )}
            </div>
          </div>

          {!offlinePack.allReady && (
            <button
              type="button"
              disabled={downloadingPack || !isOnline}
              onClick={onDownloadOfflinePack}
              className="tap-target shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#E5B94B] hover:bg-[#d8ab3a] disabled:opacity-50 text-[#1C2B21] font-bold text-sm shadow-sm cursor-pointer"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>
                {downloadingPack && downloadProgress
                  ? `${lang === 'hi' ? 'डाउनलोड हो रहा है' : 'Downloading'} (${downloadProgress.done}/${downloadProgress.total})`
                  : lang === 'hi'
                  ? 'ऑफ़लाइन AI सहेजें'
                  : 'Save Offline AI'}
              </span>
            </button>
          )}
        </div>
      </section>

      {/* Supported Crops Scope & Quick Links */}
      <div className="grid sm:grid-cols-2 gap-4">
        <section className="rounded-2xl bg-white border border-[#D9D2BC] p-4 sm:p-5 shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-[#1F5D3A] font-bold text-base">
            <Sparkles className="w-5 h-5 text-[#72A85A]" aria-hidden="true" />
            <h2>{t.supportedScopeTitle}</h2>
          </div>
          <p className="text-xs sm:text-sm text-[#526358] leading-relaxed">
            {t.supportedScopeBody}
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            {supportedCrops.map((crop) => (
              <span
                key={crop.id}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E9F3E4] text-[#1F5D3A] text-xs font-bold border border-[#72A85A]/40"
              >
                <span>{crop.emoji}</span>
                <span>{lang === 'hi' ? crop.nameHi : crop.nameEn}</span>
              </span>
            ))}
          </div>
        </section>

        <section className="rounded-2xl bg-white border border-[#D9D2BC] p-4 sm:p-5 shadow-sm flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-[#1F5D3A] font-bold text-base">
              <BookOpen className="w-5 h-5 text-[#8B5E3C]" aria-hidden="true" />
              <h2>{t.secondaryGuidanceCta}</h2>
            </div>
            <p className="text-xs sm:text-sm text-[#526358] leading-relaxed">
              {t.guidanceLibrarySubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenGuidance}
            className="tap-target w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#72A85A] hover:bg-[#5f9348] text-white font-bold text-sm transition-colors cursor-pointer"
          >
            <BookOpen className="w-4 h-4" aria-hidden="true" />
            <span>{t.secondaryGuidanceCta}</span>
          </button>
        </section>
      </div>

      {/* Safety Disclaimer Banner */}
      <aside className="rounded-2xl bg-[#FCF5DF] border border-[#E5B94B] p-4 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-[#8B5E3C] shrink-0 mt-0.5" aria-hidden="true" />
        <p className="text-xs sm:text-sm text-[#5C4115] font-medium leading-relaxed">
          {t.disclaimerBanner}
        </p>
      </aside>
    </div>
  );
};
