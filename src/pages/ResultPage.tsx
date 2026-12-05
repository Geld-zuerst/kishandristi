import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Camera,
  CheckCircle2,
  Cpu,
  HelpCircle,
  Info,
  MessageSquareText,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { ConfidenceBadge, SeverityPill } from '../components/SeverityBadge';
import { BIHAR_DISTRICTS } from '../data/biharDistricts';
import { CROP_OPTIONS, GROWTH_STAGES } from '../data/crops';
import cropKnowledge from '../data/cropKnowledge.json';
import { TRANSLATIONS, type Language } from '../data/translations';
import type { CropAssessmentReport, ImageQualityReport } from '../types/assessment';

interface ResultPageProps {
  lang: Language;
  report: CropAssessmentReport;
  onOpenActionPlan: () => void;
  onNewAssessment: () => void;
}

type KnowledgeClassEntry = (typeof cropKnowledge.classes)[keyof typeof cropKnowledge.classes];

function getQualityMessage(q: ImageQualityReport, lang: Language): string {
  switch (q.reasonCode) {
    case 'too_small':
      return lang === 'hi'
        ? 'फोटो का आकार बहुत छोटा है। कृपया कैमरे से साफ और बड़ा फोटो लें।'
        : 'Image resolution is too small. Please take a clearer full-size photo.';
    case 'too_dark':
      return lang === 'hi'
        ? 'फोटो में रोशनी बहुत कम है। दिन के उजाले में पत्ती का फोटो लें।'
        : 'Photo is too dark. Please capture the leaf in bright daylight.';
    case 'overexposed':
      return lang === 'hi'
        ? 'फोटो बहुत ज़्यादा चमकदार/सफ़ेद है। सीधी चमक से बचाकर फोटो लें।'
        : 'Photo is overexposed/washed out. Avoid harsh direct glare.';
    case 'too_blurry':
      return lang === 'hi'
        ? 'फोटो धुंधला है, जिससे पत्ती के धब्बे साफ नहीं दिख रहे। कैमरा स्थिर रखकर दोबारा फोटो लें।'
        : 'Photo appears too blurry to inspect leaf details. Hold steady and retake.';
    case 'non_plant_scene':
      return lang === 'hi'
        ? 'फोटो में फसल की पत्ती स्पष्ट नहीं दिख रही। कृपया एक प्रभावित पत्ती को केंद्र में रखकर फोटो लें।'
        : 'A clear plant leaf could not be detected in this photo. Please center one leaf in frame.';
    default:
      return lang === 'hi'
        ? 'फोटो विश्लेषण के लिए उपयुक्त नहीं है।'
        : 'Image could not be processed reliably.';
  }
}

export const ResultPage: React.FC<ResultPageProps> = ({
  lang,
  report,
  onOpenActionPlan,
  onNewAssessment,
}) => {
  const t = TRANSLATIONS[lang];
  const district = BIHAR_DISTRICTS.find((d) => d.id === report.districtId);
  const crop = CROP_OPTIONS.find((c) => c.id === report.cropId);
  const stage = GROWTH_STAGES.find((s) => s.id === report.growthStageId);

  const classesMap = cropKnowledge.classes as Record<string, KnowledgeClassEntry>;
  const matchedGuide =
    report.guidanceClassId !== null ? classesMap[String(report.guidanceClassId)] : undefined;

  const pred = report.localPrediction;

  return (
    <div className="space-y-5 pb-10">
      {/* Header Context Card */}
      <section className="rounded-2xl bg-white border border-[#D9D2BC] p-4 sm:p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row gap-4 items-start">
          <img
            src={report.imageThumbnailDataUrl}
            alt={lang === 'hi' ? 'जाँची गई पत्ती' : 'Assessed crop leaf'}
            className="w-full sm:w-36 h-44 sm:h-36 object-cover rounded-xl border border-[#D9D2BC] shrink-0 bg-[#F7F4E8]"
          />
          <div className="flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E9F3E4] text-[#1F5D3A] text-xs font-bold">
                <Cpu className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{lang === 'hi' ? 'ऑफ़लाइन डिवाइस जाँच' : 'On-Device Offline Check'}</span>
              </span>
              {pred && (
                <span className="text-xs text-[#526358] font-medium">
                  ({pred.inferenceTimeMs} ms)
                </span>
              )}
            </div>

            <h1 className="text-xl font-extrabold text-[#1F5D3A]">{t.resultTitle}</h1>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 text-xs sm:text-sm text-[#526358]">
              <div>
                <strong className="text-[#1C2B21]">{lang === 'hi' ? 'फसल:' : 'Crop:'}</strong>{' '}
                {crop ? (lang === 'hi' ? crop.nameHi : crop.nameEn) : report.cropId}
              </div>
              <div>
                <strong className="text-[#1C2B21]">{lang === 'hi' ? 'जिला:' : 'District:'}</strong>{' '}
                {district ? (lang === 'hi' ? district.nameHi : district.nameEn) : report.districtId}
              </div>
              <div>
                <strong className="text-[#1C2B21]">{lang === 'hi' ? 'अवस्था:' : 'Stage:'}</strong>{' '}
                {stage ? (lang === 'hi' ? stage.nameHi : stage.nameEn) : report.growthStageId}
              </div>
            </div>

            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1F5D3A]">
              <CheckCircle2 className="w-4 h-4 text-[#72A85A]" aria-hidden="true" />
              <span>{t.saveConfirmedNote}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Outcome Card: Assessed vs Low Confidence vs Unsupported */}
      {report.status === 'assessed' && matchedGuide && pred && (
        <section className="rounded-2xl bg-white border-2 border-[#72A85A] p-4 sm:p-5 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wide text-[#526358]">
              {t.modelPredictionLabel}
            </span>
            <SeverityPill severity={matchedGuide.severityHint as 'low' | 'medium' | 'high'} lang={lang} />
          </div>

          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#1F5D3A]">
              {lang === 'hi' ? matchedGuide.nameHi : matchedGuide.nameEn}
            </h2>
            <p className="text-xs text-[#526358] mt-0.5">
              {lang === 'hi' ? 'मॉडल श्रेणी:' : 'Supported class label:'} {matchedGuide.rawLabel}
            </p>
          </div>

          <p className="text-sm sm:text-base text-[#1C2B21] leading-relaxed">
            {lang === 'hi' ? matchedGuide.summaryHi : matchedGuide.summaryEn}
          </p>

          {/* Confidence Estimate (explicitly NOT a verified probability) */}
          <div className="rounded-xl bg-[#F7F4E8] border border-[#D9D2BC] p-3.5 space-y-2">
            <div className="text-xs font-bold text-[#526358]">{t.confidenceEstimateLabel}</div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <ConfidenceBadge band={pred.confidenceBand} lang={lang} />
              <span className="text-xs font-mono font-bold text-[#526358]">
                {lang === 'hi' ? 'मॉडल स्कोर:' : 'Model score:'} {Math.round(pred.rawTopScore * 100)}%
              </span>
            </div>
            <p className="text-xs text-[#526358]">
              {lang === 'hi'
                ? 'नोट: यह केवल कंप्यूटर मॉडल का मिलान अंक है, कोई पक्की प्रयोगशाला जाँच नहीं।'
                : 'Note: This score reflects pattern similarity in the local model, not a verified clinical probability.'}
            </p>
          </div>

          {/* Alternative Explanations */}
          <div className="space-y-2">
            <h3 className="font-bold text-sm text-[#8B5E3C] flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4" aria-hidden="true" />
              <span>{t.alternativesLabel}</span>
            </h3>
            <ul className="text-sm text-[#1C2B21] space-y-1.5 list-disc list-inside bg-[#F3EAE2]/60 rounded-xl p-3.5">
              {(lang === 'hi'
                ? matchedGuide.alternativeExplanationsHi
                : matchedGuide.alternativeExplanationsEn
              ).map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {report.status === 'low_confidence' && (
        <section className="rounded-2xl bg-[#FCF5DF] border-2 border-[#E5B94B] p-4 sm:p-5 shadow-sm space-y-3">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-6 h-6 text-[#8B5E3C] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-[#6B4A10]">
                {t.lowConfidenceTitle}
              </h2>
              <p className="text-sm text-[#5C4115] mt-1">
                {pred
                  ? lang === 'hi'
                    ? pred.limitationsNoteHi
                    : pred.limitationsNoteEn
                  : cropKnowledge.generalFallback[lang === 'hi' ? 'summaryHi' : 'summaryEn']}
              </p>
            </div>
          </div>

          {pred && pred.topCandidates.length > 0 && (
            <div className="rounded-xl bg-white/80 border border-[#E5B94B]/60 p-3 text-xs text-[#526358] space-y-1">
              <div className="font-bold text-[#1C2B21]">
                {lang === 'hi'
                  ? 'असत्यापित शीर्ष मॉडल मिलान (केवल संदर्भ हेतु):'
                  : 'Unverified top model guesses (reference only):'}
              </div>
              {pred.topCandidates.map((c) => (
                <div key={c.classId} className="flex justify-between">
                  <span>{c.rawLabel}</span>
                  <span className="font-mono">{Math.round(c.score * 100)}%</span>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {report.status === 'unsupported_crop' && (
        <section className="rounded-2xl bg-[#FCF5DF] border-2 border-[#E5B94B] p-4 sm:p-5 shadow-sm space-y-3">
          <div className="flex items-start gap-3">
            <Info className="w-6 h-6 text-[#8B5E3C] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-[#6B4A10]">
                {t.unsupportedCropTitle}
              </h2>
              <p className="text-sm text-[#5C4115] mt-1 leading-relaxed">
                {lang === 'hi'
                  ? 'हम गलत या मनगढ़ंत पहचान नहीं दिखाते। आपका स्थानीय मॉडल केवल मक्का, आलू, टमाटर, शिमला मिर्च और कद्दू वर्गीय पत्तियों पर प्रशिक्षित है। नीचे दी गई सुरक्षित खेत-जाँच योजना देखें या इंटरनेट होने पर Gemini से दूसरी राय लें।'
                  : 'We refuse to fabricate a guess. The local model is trained only on Maize, Potato, Tomato, Bell Pepper, and Squash. Review the safe scouting action plan below or request an online Gemini second opinion when connected.'}
              </p>
            </div>
          </div>
        </section>
      )}

      {report.status === 'unsupported_image' && (
        <section className="rounded-2xl bg-[#FBEAE8] border-2 border-[#C75B4B] p-4 sm:p-5 shadow-sm space-y-3">
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-6 h-6 text-[#8E2A1E] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-[#8E2A1E]">
                {t.unsupportedImageTitle}
              </h2>
              <p className="text-sm text-[#6B1F16] mt-1">
                {getQualityMessage(report.imageQuality, lang)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onNewAssessment}
            className="tap-target inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#1F5D3A] text-white font-bold text-sm cursor-pointer"
          >
            <Camera className="w-4 h-4" aria-hidden="true" />
            <span>{lang === 'hi' ? 'साफ़ फोटो दोबारा लें' : 'Retake Clear Photo'}</span>
          </button>
        </section>
      )}

      {report.status === 'model_unavailable' && (
        <section className="rounded-2xl bg-[#FCF5DF] border-2 border-[#E5B94B] p-4 sm:p-5 shadow-sm space-y-2">
          <h2 className="font-extrabold text-base text-[#6B4A10]">
            {lang === 'hi'
              ? 'ऑफ़लाइन AI मॉडल फ़ाइल फ़ोन में कैश नहीं मिली'
              : 'Offline AI model file is not cached on this device yet'}
          </h2>
          <p className="text-sm text-[#5C4115]">
            {lang === 'hi'
              ? 'कृपया एक बार इंटरनेट से जुड़कर होम पेज से "ऑफ़लाइन AI सहेजें" दबाएँ। तब तक आप नीचे सुरक्षित सामान्य सलाह देख सकते हैं।'
              : 'Please connect briefly and tap "Save Offline AI" on the Home screen. Meanwhile, you can read the safe scouting plan below.'}
          </p>
        </section>
      )}

      {/* Farmer-Reported Symptoms (Strictly Separated from Model Output) */}
      <section className="rounded-2xl bg-white border border-[#D9D2BC] p-4 sm:p-5 shadow-sm space-y-2">
        <h3 className="font-bold text-sm sm:text-base text-[#1F5D3A] flex items-center gap-2">
          <MessageSquareText className="w-5 h-5 text-[#72A85A]" aria-hidden="true" />
          <span>{t.farmerReportedLabel}</span>
        </h3>
        <p className="text-sm text-[#1C2B21] bg-[#F7F4E8] rounded-xl p-3">
          {report.farmerSymptoms || t.noSymptomsEntered}
        </p>
      </section>

      {/* Limitations */}
      {pred && (
        <section className="rounded-2xl bg-white border border-[#D9D2BC] p-4 sm:p-5 shadow-sm space-y-2">
          <h3 className="font-bold text-sm text-[#8B5E3C]">{t.limitationsLabel}</h3>
          <p className="text-xs sm:text-sm text-[#526358] leading-relaxed">
            {lang === 'hi' ? pred.limitationsNoteHi : pred.limitationsNoteEn}
          </p>
        </section>
      )}

      {/* Online Gemini Badge if already fetched */}
      {report.geminiSecondOpinion && (
        <section className="rounded-2xl bg-[#E9F3E4] border border-[#72A85A] p-4 space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1F5D3A]">
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span>{t.geminiOnlineBadge}</span>
          </div>
          <p className="text-sm text-[#1C2B21]">
            {lang === 'hi'
              ? report.geminiSecondOpinion.explanation_hindi
              : report.geminiSecondOpinion.explanation_english}
          </p>
        </section>
      )}

      {/* Navigation Actions */}
      <div className="flex flex-col sm:flex-row gap-3 pt-1">
        <button
          type="button"
          onClick={onOpenActionPlan}
          className="tap-target-lg flex-1 rounded-2xl bg-[#1F5D3A] hover:bg-[#16442A] text-white font-extrabold text-base px-6 py-4 shadow-md flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>{t.viewActionPlan}</span>
          <ArrowRight className="w-5 h-5 text-[#E5B94B]" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onNewAssessment}
          className="tap-target-lg rounded-2xl bg-white hover:bg-[#F7F4E8] text-[#1F5D3A] border border-[#D9D2BC] font-bold text-base px-5 py-4 flex items-center justify-center gap-2 cursor-pointer"
        >
          <Camera className="w-5 h-5 text-[#72A85A]" aria-hidden="true" />
          <span>{t.newCheck}</span>
        </button>
      </div>
    </div>
  );
};
