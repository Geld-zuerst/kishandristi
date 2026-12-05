import React, { useState } from 'react';
import { BookOpen, CheckCircle2, ChevronDown, ChevronUp, Loader2, RefreshCw } from 'lucide-react';
import { CROP_OPTIONS, type CropId } from '../data/crops';
import cropKnowledge from '../data/cropKnowledge.json';
import { TRANSLATIONS, type Language } from '../data/translations';
import { SeverityPill } from '../components/SeverityBadge';
import { checkOnlineKnowledgeVersion } from '../lib/onlineAssistant';
import { saveKnowledgeMeta } from '../db/kisanDb';

interface GuidancePageProps {
  lang: Language;
  isOnline: boolean;
}

type KnowledgeClassEntry = (typeof cropKnowledge.classes)[keyof typeof cropKnowledge.classes];

export const GuidancePage: React.FC<GuidancePageProps> = ({ lang, isOnline }) => {
  const t = TRANSLATIONS[lang];
  const supportedCrops = CROP_OPTIONS.filter((c) => c.offlineAiSupported);
  const [selectedCrop, setSelectedCrop] = useState<CropId | 'all'>('all');
  const [expandedId, setExpandedId] = useState<number | null>(7);
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [updateMsg, setUpdateMsg] = useState<string | null>(null);

  const entries = Object.values(cropKnowledge.classes) as KnowledgeClassEntry[];
  const filtered =
    selectedCrop === 'all' ? entries : entries.filter((e) => e.cropId === selectedCrop);

  const handleCheckUpdate = async () => {
    setCheckingUpdate(true);
    setUpdateMsg(null);
    try {
      const remote = await checkOnlineKnowledgeVersion();
      await saveKnowledgeMeta({
        version: cropKnowledge.version,
        checkedAt: new Date().toISOString(),
        remoteLatestVersion: remote.knowledgeVersion,
      });
      if (remote.knowledgeVersion !== cropKnowledge.version) {
        setUpdateMsg(`${t.updateAvailable}: v${remote.knowledgeVersion}`);
      } else {
        setUpdateMsg(t.upToDate);
      }
    } catch {
      setUpdateMsg(
        lang === 'hi'
          ? 'अपडेट जाँच अभी उपलब्ध नहीं है। आपका स्थानीय सलाह पैक ऑफ़लाइन काम कर रहा है।'
          : 'Update check unavailable right now. Your local knowledge pack remains ready offline.'
      );
    } finally {
      setCheckingUpdate(false);
    }
  };

  return (
    <div className="space-y-5 pb-10">
      <header className="rounded-2xl bg-white border border-[#D9D2BC] p-4 sm:p-5 shadow-sm space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#1F5D3A] flex items-center gap-2">
              <BookOpen className="w-6 h-6 text-[#72A85A]" aria-hidden="true" />
              <span>{t.guidanceLibraryTitle}</span>
            </h1>
            <p className="text-xs sm:text-sm text-[#526358] mt-1">{t.guidanceLibrarySubtitle}</p>
          </div>
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#E9F3E4] text-[#1F5D3A] shrink-0">
            v{cropKnowledge.version}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            disabled={!isOnline || checkingUpdate}
            onClick={handleCheckUpdate}
            className="tap-target inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F7F4E8] hover:bg-[#ECE6D0] disabled:opacity-50 text-[#1F5D3A] border border-[#D9D2BC] text-xs sm:text-sm font-bold cursor-pointer"
          >
            {checkingUpdate ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <RefreshCw className="w-4 h-4" />
            )}
            <span>{t.checkUpdatesBtn}</span>
          </button>

          {updateMsg && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1F5D3A]">
              <CheckCircle2 className="w-4 h-4 text-[#72A85A]" />
              <span>{updateMsg}</span>
            </span>
          )}
        </div>
      </header>

      {/* Crop Filter Pills */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelectedCrop('all')}
          className={`tap-target px-4 py-2 rounded-full text-xs sm:text-sm font-bold border transition-colors cursor-pointer ${
            selectedCrop === 'all'
              ? 'bg-[#1F5D3A] text-white border-[#1F5D3A]'
              : 'bg-white text-[#1C2B21] border-[#D9D2BC]'
          }`}
        >
          {lang === 'hi' ? 'सभी फसलें' : 'All Crops'} ({entries.length})
        </button>

        {supportedCrops.map((crop) => (
          <button
            key={crop.id}
            type="button"
            onClick={() => setSelectedCrop(crop.id)}
            className={`tap-target px-4 py-2 rounded-full text-xs sm:text-sm font-bold border transition-colors cursor-pointer ${
              selectedCrop === crop.id
                ? 'bg-[#1F5D3A] text-white border-[#1F5D3A]'
                : 'bg-white text-[#1C2B21] border-[#D9D2BC]'
            }`}
          >
            {crop.emoji} {lang === 'hi' ? crop.nameHi : crop.nameEn}
          </button>
        ))}
      </div>

      {/* Accordion Guides */}
      <div className="space-y-3">
        {filtered.map((item) => {
          const open = expandedId === item.classId;
          return (
            <article
              key={item.classId}
              className="rounded-2xl bg-white border border-[#D9D2BC] shadow-sm overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setExpandedId(open ? null : item.classId)}
                aria-expanded={open}
                className="w-full text-left p-4 sm:p-5 flex items-center justify-between gap-3 hover:bg-[#F7F4E8]/60 transition-colors cursor-pointer"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <SeverityPill
                      severity={item.severityHint as 'low' | 'medium' | 'high'}
                      lang={lang}
                    />
                  </div>
                  <h2 className="font-bold text-base sm:text-lg text-[#1F5D3A]">
                    {lang === 'hi' ? item.nameHi : item.nameEn}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#526358]">
                    {lang === 'hi' ? item.summaryHi : item.summaryEn}
                  </p>
                </div>
                {open ? (
                  <ChevronUp className="w-5 h-5 text-[#1F5D3A] shrink-0" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-[#526358] shrink-0" />
                )}
              </button>

              {open && (
                <div className="px-4 pb-5 sm:px-5 space-y-4 border-t border-[#D9D2BC] pt-4 bg-[#F7F4E8]/40">
                  <div>
                    <h3 className="font-bold text-sm text-[#1F5D3A] mb-1">
                      {t.immediatePrecautions}
                    </h3>
                    <ul className="text-sm text-[#1C2B21] list-disc list-inside space-y-1">
                      {(lang === 'hi'
                        ? item.immediatePrecautionsHi
                        : item.immediatePrecautionsEn
                      ).map((x) => (
                        <li key={x}>{x}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h3 className="font-bold text-sm text-[#1F5D3A] mb-1">{t.inspectMonitor}</h3>
                    <ul className="text-sm text-[#1C2B21] list-disc list-inside space-y-1">
                      {(lang === 'hi' ? item.inspectMonitorHi : item.inspectMonitorEn).map((x) => (
                        <li key={x}>{x}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h3 className="font-bold text-sm text-[#1F5D3A] mb-1">
                      {t.preventiveMeasures}
                    </h3>
                    <ul className="text-sm text-[#1C2B21] list-disc list-inside space-y-1">
                      {(lang === 'hi' ? item.preventiveMeasuresHi : item.preventiveMeasuresEn).map(
                        (x) => (
                          <li key={x}>{x}</li>
                        )
                      )}
                    </ul>
                  </div>

                  <div className="rounded-xl bg-[#FCF5DF] border border-[#E5B94B] p-3">
                    <h3 className="font-bold text-sm text-[#6B4A10] mb-1">
                      {t.avoidWhenUncertain}
                    </h3>
                    <ul className="text-sm text-[#5C4115] list-disc list-inside space-y-1">
                      {(lang === 'hi' ? item.avoidWhenUncertainHi : item.avoidWhenUncertainEn).map(
                        (x) => (
                          <li key={x}>{x}</li>
                        )
                      )}
                    </ul>
                  </div>

                  <div className="rounded-xl bg-[#F3EAE2] border border-[#8B5E3C]/40 p-3 text-sm text-[#1C2B21]">
                    <strong className="text-[#8B5E3C]">{t.expertHelpTitle}: </strong>
                    {lang === 'hi' ? item.expertReferralHi : item.expertReferralEn}
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
};
