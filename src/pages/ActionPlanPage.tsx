import React, { useState } from 'react';
import {
  AlertOctagon,
  ArrowLeft,
  Ban,
  CheckSquare,
  Eye,
  Globe,
  Loader2,
  PhoneCall,
  Send,
  ShieldCheck,
  Sparkles,
  Sprout,
  WifiOff,
} from 'lucide-react';
import { BIHAR_DISTRICTS } from '../data/biharDistricts';
import { CROP_OPTIONS, GROWTH_STAGES } from '../data/crops';
import cropKnowledge from '../data/cropKnowledge.json';
import { TRANSLATIONS, type Language } from '../data/translations';
import { requestOnlineFollowUp, requestOnlineSecondOpinion } from '../lib/onlineAssistant';
import type { CropAssessmentReport, FollowUpMessage, GeminiSecondOpinion } from '../types/assessment';

interface ActionPlanPageProps {
  lang: Language;
  isOnline: boolean;
  report: CropAssessmentReport;
  onBackToResult: () => void;
  onUpdateReport: (updated: CropAssessmentReport) => Promise<void>;
}

type KnowledgeClassEntry = (typeof cropKnowledge.classes)[keyof typeof cropKnowledge.classes];

export const ActionPlanPage: React.FC<ActionPlanPageProps> = ({
  lang,
  isOnline,
  report,
  onBackToResult,
  onUpdateReport,
}) => {
  const t = TRANSLATIONS[lang];
  const district = BIHAR_DISTRICTS.find((d) => d.id === report.districtId) ?? BIHAR_DISTRICTS[25];
  const crop = CROP_OPTIONS.find((c) => c.id === report.cropId);
  const stage = GROWTH_STAGES.find((s) => s.id === report.growthStageId);

  const classesMap = cropKnowledge.classes as Record<string, KnowledgeClassEntry>;
  const guide =
    report.status === 'assessed' && report.guidanceClassId !== null
      ? classesMap[String(report.guidanceClassId)]
      : undefined;

  const fallback = cropKnowledge.generalFallback;

  const immediate = guide
    ? lang === 'hi'
      ? guide.immediatePrecautionsHi
      : guide.immediatePrecautionsEn
    : lang === 'hi'
    ? fallback.immediatePrecautionsHi
    : fallback.immediatePrecautionsEn;

  const inspect = guide
    ? lang === 'hi'
      ? guide.inspectMonitorHi
      : guide.inspectMonitorEn
    : lang === 'hi'
    ? fallback.inspectMonitorHi
    : fallback.inspectMonitorEn;

  const preventive = guide
    ? lang === 'hi'
      ? guide.preventiveMeasuresHi
      : guide.preventiveMeasuresEn
    : lang === 'hi'
    ? fallback.preventiveMeasuresHi
    : fallback.preventiveMeasuresEn;

  const avoid = guide
    ? lang === 'hi'
      ? guide.avoidWhenUncertainHi
      : guide.avoidWhenUncertainEn
    : lang === 'hi'
    ? fallback.avoidWhenUncertainHi
    : fallback.avoidWhenUncertainEn;

  const expertReferral = guide
    ? lang === 'hi'
      ? guide.expertReferralHi
      : guide.expertReferralEn
    : lang === 'hi'
    ? fallback.expertReferralHi
    : fallback.expertReferralEn;

  // Optional Gemini Online Second Opinion state
  const [consentChecked, setConsentChecked] = useState(false);
  const [geminiLoading, setGeminiLoading] = useState(false);
  const [geminiError, setGeminiError] = useState<string | null>(null);
  const [followUpInput, setFollowUpInput] = useState('');
  const [followUpLoading, setFollowUpLoading] = useState(false);
  const [followUpError, setFollowUpError] = useState<string | null>(null);

  const handleRequestGemini = async () => {
    if (!consentChecked || !isOnline) return;
    setGeminiLoading(true);
    setGeminiError(null);

    try {
      const localSummary = report.localPrediction?.rawLabel
        ? `${report.localPrediction.rawLabel} (band: ${report.localPrediction.confidenceBand}, status: ${report.status})`
        : `Status: ${report.status}`;

      const result: GeminiSecondOpinion = await requestOnlineSecondOpinion({
        imageDataUrl: report.imageThumbnailDataUrl,
        cropName: crop ? `${crop.nameEn} (${crop.nameHi})` : report.cropId,
        districtName: `${district.nameEn} (${district.nameHi})`,
        growthStageName: stage ? `${stage.nameEn} (${stage.nameHi})` : report.growthStageId,
        farmerSymptoms: report.farmerSymptoms,
        localPredictionSummary: localSummary,
        language: lang,
      });

      await onUpdateReport({
        ...report,
        geminiSecondOpinion: result,
      });
    } catch (err) {
      setGeminiError(
        err instanceof Error
          ? err.message
          : lang === 'hi'
          ? 'ऑनलाइन दूसरी राय प्राप्त करने में समस्या आई। ऊपर दी गई ऑफ़लाइन सलाह उपलब्ध है।'
          : 'Could not fetch online second opinion. Offline guidance above remains available.'
      );
    } finally {
      setGeminiLoading(false);
    }
  };

  const handleSendFollowUp = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = followUpInput.trim();
    if (!q || !isOnline) return;

    setFollowUpLoading(true);
    setFollowUpError(null);

    try {
      const summary =
        report.geminiSecondOpinion?.possible_condition ||
        (guide ? guide.nameEn : 'Uncertain offline assessment');

      const res = await requestOnlineFollowUp({
        question: q,
        cropName: crop ? `${crop.nameEn} (${crop.nameHi})` : report.cropId,
        districtName: `${district.nameEn} (${district.nameHi})`,
        growthStageName: stage ? stage.nameEn : report.growthStageId,
        assessmentSummary: summary,
        language: lang,
      });

      const userMsg: FollowUpMessage = {
        id: `${Date.now()}-u`,
        role: 'user',
        text: q,
        createdAt: new Date().toISOString(),
      };
      const botMsg: FollowUpMessage = {
        id: `${Date.now()}-a`,
        role: 'assistant',
        text: res.answer,
        createdAt: res.createdAt,
      };

      await onUpdateReport({
        ...report,
        followUpMessages: [...(report.followUpMessages ?? []), userMsg, botMsg],
      });
      setFollowUpInput('');
    } catch (err) {
      setFollowUpError(
        err instanceof Error
          ? err.message
          : lang === 'hi'
          ? 'ऑनलाइन उत्तर नहीं मिल सका।'
          : 'Could not get online answer.'
      );
    } finally {
      setFollowUpLoading(false);
    }
  };

  return (
    <div className="space-y-5 pb-12">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBackToResult}
          className="tap-target inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-[#D9D2BC] text-[#1F5D3A] font-bold text-sm hover:bg-[#ECE6D0] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>{t.backBtn}</span>
        </button>

        <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#E9F3E4] text-[#1F5D3A]">
          {lang === 'hi' ? 'ऑफ़लाइन सलाह पैक v1.0' : 'Offline Knowledge Pack v1.0'}
        </span>
      </div>

      <header className="rounded-2xl bg-[#1F5D3A] text-white p-5 shadow-sm space-y-1">
        <h1 className="text-xl sm:text-2xl font-extrabold">{t.actionPlanTitle}</h1>
        <p className="text-sm text-[#E9F3E4]">
          {guide
            ? lang === 'hi'
              ? guide.nameHi
              : guide.nameEn
            : lang === 'hi'
            ? 'सामान्य सुरक्षित खेत-जाँच योजना'
            : 'General Safe Field-Scouting Plan'}
        </p>
      </header>

      {/* 1. Immediate Precautions */}
      <section className="rounded-2xl bg-white border border-[#D9D2BC] p-4 sm:p-5 shadow-sm space-y-3">
        <h2 className="font-bold text-base text-[#1F5D3A] flex items-center gap-2">
          <CheckSquare className="w-5 h-5 text-[#72A85A]" aria-hidden="true" />
          <span>{t.immediatePrecautions}</span>
        </h2>
        <ul className="space-y-2 text-sm sm:text-base text-[#1C2B21] list-disc list-inside">
          {immediate.map((item) => (
            <li key={item} className="leading-relaxed">
              {item}
            </li>
          ))}
        </ul>
      </section>

      {/* 2. Inspect & Monitor */}
      <section className="rounded-2xl bg-white border border-[#D9D2BC] p-4 sm:p-5 shadow-sm space-y-3">
        <h2 className="font-bold text-base text-[#1F5D3A] flex items-center gap-2">
          <Eye className="w-5 h-5 text-[#72A85A]" aria-hidden="true" />
          <span>{t.inspectMonitor}</span>
        </h2>
        <ul className="space-y-2 text-sm sm:text-base text-[#1C2B21] list-disc list-inside">
          {inspect.map((item) => (
            <li key={item} className="leading-relaxed">
              {item}
            </li>
          ))}
        </ul>
      </section>

      {/* 3. Preventive Measures */}
      <section className="rounded-2xl bg-white border border-[#D9D2BC] p-4 sm:p-5 shadow-sm space-y-3">
        <h2 className="font-bold text-base text-[#1F5D3A] flex items-center gap-2">
          <Sprout className="w-5 h-5 text-[#72A85A]" aria-hidden="true" />
          <span>{t.preventiveMeasures}</span>
        </h2>
        <ul className="space-y-2 text-sm sm:text-base text-[#1C2B21] list-disc list-inside">
          {preventive.map((item) => (
            <li key={item} className="leading-relaxed">
              {item}
            </li>
          ))}
        </ul>
      </section>

      {/* 4. What to Avoid */}
      <section className="rounded-2xl bg-[#FCF5DF] border-2 border-[#E5B94B] p-4 sm:p-5 shadow-sm space-y-3">
        <h2 className="font-bold text-base text-[#6B4A10] flex items-center gap-2">
          <Ban className="w-5 h-5 text-[#8B5E3C]" aria-hidden="true" />
          <span>{t.avoidWhenUncertain}</span>
        </h2>
        <ul className="space-y-2 text-sm sm:text-base text-[#5C4115] list-disc list-inside">
          {avoid.map((item) => (
            <li key={item} className="leading-relaxed font-medium">
              {item}
            </li>
          ))}
        </ul>
      </section>

      {/* 5. Expert Referral (District KVK + Helpline) */}
      <section className="rounded-2xl bg-[#F3EAE2] border border-[#8B5E3C]/50 p-4 sm:p-5 shadow-sm space-y-3">
        <h2 className="font-bold text-base text-[#8B5E3C] flex items-center gap-2">
          <AlertOctagon className="w-5 h-5" aria-hidden="true" />
          <span>{t.expertHelpTitle}</span>
        </h2>
        <p className="text-sm sm:text-base text-[#1C2B21] leading-relaxed">{expertReferral}</p>
        <div className="rounded-xl bg-white border border-[#D9D2BC] p-3.5 space-y-1.5">
          <div className="text-sm font-bold text-[#1F5D3A]">
            {lang === 'hi' ? district.kvkNameHi : district.kvkNameEn}
          </div>
          <div className="text-xs text-[#526358]">
            {lang === 'hi' ? district.zoneHi : district.zoneEn}
          </div>
          <a
            href="tel:18001801551"
            className="tap-target mt-2 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1F5D3A] text-white font-bold text-sm hover:bg-[#16442A]"
          >
            <PhoneCall className="w-4 h-4 text-[#E5B94B]" aria-hidden="true" />
            <span>{t.kisanHelpline}</span>
          </a>
        </div>
      </section>

      {/* 6. Optional Online Gemini Second Opinion */}
      <section className="rounded-2xl bg-white border-2 border-[#D9D2BC] p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-bold text-base sm:text-lg text-[#1F5D3A] flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#E5B94B]" aria-hidden="true" />
              <span>{t.geminiTitle}</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#526358] mt-1">{t.geminiSubtitle}</p>
          </div>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F7F4E8] border border-[#D9D2BC] text-[11px] font-bold text-[#526358] shrink-0">
            <Globe className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{lang === 'hi' ? 'केवल ऑनलाइन' : 'Online Only'}</span>
          </span>
        </div>

        {!isOnline && !report.geminiSecondOpinion && (
          <div className="rounded-xl bg-[#F7F4E8] border border-[#D9D2BC] p-3.5 flex items-start gap-2.5 text-sm text-[#526358]">
            <WifiOff className="w-5 h-5 text-[#8B5E3C] shrink-0 mt-0.5" aria-hidden="true" />
            <span>{t.geminiOfflineNote}</span>
          </div>
        )}

        {isOnline && !report.geminiSecondOpinion && (
          <div className="space-y-3">
            <label className="flex items-start gap-3 p-3.5 rounded-xl bg-[#F7F4E8] border border-[#D9D2BC] cursor-pointer">
              <input
                type="checkbox"
                checked={consentChecked}
                onChange={(e) => setConsentChecked(e.target.checked)}
                className="w-5 h-5 mt-0.5 accent-[#1F5D3A] shrink-0"
              />
              <span className="text-xs sm:text-sm text-[#1C2B21] leading-relaxed">
                {t.geminiConsentText}
              </span>
            </label>

            <button
              type="button"
              disabled={!consentChecked || geminiLoading}
              onClick={handleRequestGemini}
              className="tap-target-lg w-full rounded-xl bg-[#72A85A] hover:bg-[#5f9348] disabled:opacity-50 text-white font-bold text-sm sm:text-base px-5 py-3 flex items-center justify-center gap-2 cursor-pointer"
            >
              {geminiLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                  <span>{t.geminiLoading}</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 text-[#E5B94B]" aria-hidden="true" />
                  <span>{t.geminiRequestBtn}</span>
                </>
              )}
            </button>

            {geminiError && (
              <div
                role="alert"
                className="rounded-xl bg-[#FBEAE8] border border-[#C75B4B] p-3 text-xs sm:text-sm text-[#8E2A1E] font-medium"
              >
                {geminiError}
              </div>
            )}
          </div>
        )}

        {report.geminiSecondOpinion && (
          <div className="space-y-4 pt-2 border-t border-[#D9D2BC]">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#E9F3E4] border border-[#72A85A] text-xs font-bold text-[#1F5D3A]">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>{t.geminiOnlineBadge}</span>
            </div>

            <div className="rounded-xl bg-[#F7F4E8] p-4 space-y-2">
              <div className="font-bold text-base text-[#1F5D3A]">
                {report.geminiSecondOpinion.possible_condition}
              </div>
              <p className="text-sm text-[#1C2B21] leading-relaxed">
                {lang === 'hi'
                  ? report.geminiSecondOpinion.explanation_hindi
                  : report.geminiSecondOpinion.explanation_english}
              </p>
              <div className="text-xs text-[#526358] flex flex-wrap gap-3 pt-1">
                <span>
                  {lang === 'hi' ? 'विश्वास स्तर:' : 'Confidence:'}{' '}
                  <strong>{report.geminiSecondOpinion.confidence}</strong>
                </span>
                <span>
                  {lang === 'hi' ? 'तीव्रता:' : 'Severity:'}{' '}
                  <strong>{report.geminiSecondOpinion.severity}</strong>
                </span>
              </div>
            </div>

            {report.geminiSecondOpinion.observed_symptoms?.length > 0 && (
              <div>
                <h3 className="font-bold text-sm text-[#1F5D3A] mb-1">
                  {lang === 'hi' ? 'फोटो में दिखे लक्षण (Gemini अवलोकन):' : 'Observed in Photo:'}
                </h3>
                <ul className="text-sm text-[#1C2B21] list-disc list-inside space-y-1">
                  {report.geminiSecondOpinion.observed_symptoms.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
            )}

            {report.geminiSecondOpinion.evidence_and_limitations?.length > 0 && (
              <div>
                <h3 className="font-bold text-sm text-[#8B5E3C] mb-1">
                  {lang === 'hi' ? 'प्रमाण और सीमाएँ:' : 'Evidence & Limitations:'}
                </h3>
                <ul className="text-sm text-[#526358] list-disc list-inside space-y-1">
                  {report.geminiSecondOpinion.evidence_and_limitations.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
            )}

            {report.geminiSecondOpinion.additional_questions?.length > 0 && (
              <div>
                <h3 className="font-bold text-sm text-[#1F5D3A] mb-1">
                  {lang === 'hi' ? 'पुष्टि के लिए उपयोगी प्रश्न:' : 'Helpful Questions to Check:'}
                </h3>
                <ul className="text-sm text-[#1C2B21] list-disc list-inside space-y-1">
                  {report.geminiSecondOpinion.additional_questions.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Follow-up questions */}
            <div className="pt-3 border-t border-[#D9D2BC] space-y-3">
              <div className="font-bold text-sm text-[#1F5D3A]">{t.geminiFollowUpLabel}</div>

              {report.followUpMessages && report.followUpMessages.length > 0 && (
                <div className="space-y-2">
                  {report.followUpMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`p-3 rounded-xl text-sm ${
                        msg.role === 'user'
                          ? 'bg-[#E9F3E4] text-[#1F5D3A] font-semibold ml-6'
                          : 'bg-[#F7F4E8] text-[#1C2B21] mr-6 border border-[#D9D2BC]'
                      }`}
                    >
                      {msg.text}
                    </div>
                  ))}
                </div>
              )}

              {isOnline ? (
                <form onSubmit={handleSendFollowUp} className="flex gap-2">
                  <input
                    type="text"
                    value={followUpInput}
                    onChange={(e) => setFollowUpInput(e.target.value)}
                    placeholder={t.geminiFollowUpPlaceholder}
                    className="tap-target flex-1 rounded-xl bg-[#F7F4E8] border border-[#D9D2BC] px-3.5 py-2 text-sm text-[#1C2B21]"
                  />
                  <button
                    type="submit"
                    disabled={followUpLoading || !followUpInput.trim()}
                    className="tap-target px-4 rounded-xl bg-[#1F5D3A] text-white font-bold text-sm inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                  >
                    {followUpLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                    <span className="hidden sm:inline">{t.geminiFollowUpSend}</span>
                  </button>
                </form>
              ) : (
                <p className="text-xs text-[#526358]">
                  {lang === 'hi'
                    ? 'नए सवाल पूछने के लिए इंटरनेट कनेक्शन आवश्यक है। पुराने जवाब ऑफ़लाइन पढ़े जा सकते हैं।'
                    : 'Internet connection is needed for new questions. Saved replies remain readable offline.'}
                </p>
              )}

              {followUpError && (
                <p className="text-xs text-[#8E2A1E] font-medium">{followUpError}</p>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
