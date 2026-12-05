import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Image as ImageIcon,
  Info,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { BIHAR_DISTRICTS } from '../data/biharDistricts';
import { CROP_OPTIONS, GROWTH_STAGES, type CropId } from '../data/crops';
import { TRANSLATIONS, type Language } from '../data/translations';

interface AssessPageProps {
  lang: Language;
  districtId: string;
  onChangeDistrict: (id: string) => void;
  onRunAssessment: (input: {
    districtId: string;
    cropId: CropId;
    growthStageId: string;
    farmerSymptoms: string;
    imageFile: File;
    previewUrl: string;
  }) => Promise<void>;
  isAnalyzing: boolean;
  analyzeError: string | null;
}

const SYMPTOM_CHIPS: Array<{ hi: string; en: string }> = [
  { hi: 'पत्तियों पर भूरे धब्बे', en: 'Brown spots on leaves' },
  { hi: 'पत्ती पीली पड़ रही है', en: 'Leaves turning yellow' },
  { hi: 'पत्ती मुड़ या सिकुड़ रही है', en: 'Leaf curling/cupping' },
  { hi: 'सफ़ेद चूर्ण / फफूंद', en: 'White powder / mould' },
  { hi: 'पत्तियाँ झुलसी या सूखी दिखती हैं', en: 'Scorched / blighted patches' },
  { hi: 'छोटे कीट या जाला दिखा', en: 'Tiny insects or webbing' },
];

export const AssessPage: React.FC<AssessPageProps> = ({
  lang,
  districtId,
  onChangeDistrict,
  onRunAssessment,
  isAnalyzing,
  analyzeError,
}) => {
  const t = TRANSLATIONS[lang];
  const [cropId, setCropId] = useState<CropId>('maize');
  const [growthStageId, setGrowthStageId] = useState<string>('vegetative');
  const [farmerSymptoms, setFarmerSymptoms] = useState<string>('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const selectedCrop = CROP_OPTIONS.find((c) => c.id === cropId)!;

  const handleFilePicked = (file: File | undefined) => {
    setFileError(null);
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setFileError(
        lang === 'hi'
          ? 'कृपया केवल फोटो फ़ाइल (JPG, PNG, WebP) चुनें।'
          : 'Please choose an image file only (JPG, PNG, WebP).'
      );
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    const nextUrl = URL.createObjectURL(file);
    setSelectedFile(file);
    setPreviewUrl(nextUrl);
  };

  const handleRemoveImage = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl(null);
    setFileError(null);
  };

  const toggleChip = (chipText: string) => {
    setFarmerSymptoms((prev) => {
      if (prev.includes(chipText)) return prev;
      return prev.trim() ? `${prev.trim()}, ${chipText}` : chipText;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile || !previewUrl) {
      setFileError(
        lang === 'hi'
          ? 'आगे बढ़ने से पहले कृपया पत्ती का एक फोटो लें या चुनें।'
          : 'Please capture or select a crop leaf photo before analyzing.'
      );
      return;
    }

    await onRunAssessment({
      districtId,
      cropId,
      growthStageId,
      farmerSymptoms: farmerSymptoms.trim(),
      imageFile: selectedFile,
      previewUrl,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 pb-10">
      <div className="rounded-2xl bg-[#E9F3E4] border border-[#72A85A]/60 px-4 py-3 flex items-center gap-3">
        <ShieldCheck className="w-5 h-5 text-[#1F5D3A] shrink-0" aria-hidden="true" />
        <p className="text-xs sm:text-sm font-semibold text-[#1F5D3A]">
          {t.localAnalysisNote}
        </p>
      </div>

      {/* Step 1: District */}
      <section className="rounded-2xl bg-white border border-[#D9D2BC] p-4 sm:p-5 shadow-sm space-y-3">
        <label htmlFor="assess-district" className="block font-bold text-base text-[#1F5D3A]">
          {t.stepDistrict}
        </label>
        <select
          id="assess-district"
          value={districtId}
          onChange={(e) => onChangeDistrict(e.target.value)}
          className="tap-target w-full rounded-xl bg-[#F7F4E8] border border-[#D9D2BC] px-3.5 py-3 text-base font-semibold text-[#1C2B21]"
        >
          {BIHAR_DISTRICTS.map((d) => (
            <option key={d.id} value={d.id}>
              {lang === 'hi' ? `${d.nameHi} (${d.nameEn})` : `${d.nameEn} (${d.nameHi})`}
            </option>
          ))}
        </select>
      </section>

      {/* Step 2: Crop */}
      <section className="rounded-2xl bg-white border border-[#D9D2BC] p-4 sm:p-5 shadow-sm space-y-3">
        <div className="font-bold text-base text-[#1F5D3A]">{t.stepCrop}</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {CROP_OPTIONS.map((crop) => {
            const active = crop.id === cropId;
            return (
              <button
                key={crop.id}
                type="button"
                onClick={() => setCropId(crop.id)}
                className={`tap-target text-left p-3.5 rounded-2xl border-2 transition-all flex items-start gap-3 cursor-pointer ${
                  active
                    ? 'border-[#1F5D3A] bg-[#E9F3E4] shadow-sm'
                    : 'border-[#D9D2BC] bg-[#F7F4E8]/60 hover:bg-[#F7F4E8]'
                }`}
              >
                <span className="text-2xl leading-none shrink-0 mt-0.5">{crop.emoji}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm sm:text-base text-[#1C2B21]">
                      {lang === 'hi' ? crop.nameHi : crop.nameEn}
                    </span>
                    {active && <CheckCircle2 className="w-5 h-5 text-[#1F5D3A] shrink-0" />}
                  </div>
                  <div className="mt-1">
                    {crop.offlineAiSupported ? (
                      <span className="inline-block text-[11px] font-bold px-2 py-0.5 rounded-full bg-white text-[#1F5D3A] border border-[#72A85A]/60">
                        {lang === 'hi' ? 'ऑफ़लाइन AI समर्थित' : 'Offline AI Supported'}
                      </span>
                    ) : (
                      <span className="inline-block text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#FCF5DF] text-[#734A2C] border border-[#E5B94B]">
                        {lang === 'hi' ? 'ऑफ़लाइन AI दायरे से बाहर' : 'Outside Offline AI'}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div
          className={`rounded-xl p-3 text-xs sm:text-sm flex items-start gap-2 ${
            selectedCrop.offlineAiSupported
              ? 'bg-[#F7F4E8] text-[#526358]'
              : 'bg-[#FCF5DF] text-[#6B4A10] border border-[#E5B94B]'
          }`}
        >
          <Info className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{lang === 'hi' ? selectedCrop.scopeNoteHi : selectedCrop.scopeNoteEn}</span>
        </div>
      </section>

      {/* Step 3: Growth Stage */}
      <section className="rounded-2xl bg-white border border-[#D9D2BC] p-4 sm:p-5 shadow-sm space-y-3">
        <div className="font-bold text-base text-[#1F5D3A]">{t.stepStage}</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {GROWTH_STAGES.map((stage) => {
            const active = stage.id === growthStageId;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => setGrowthStageId(stage.id)}
                className={`tap-target text-left p-3 rounded-xl border-2 transition-colors cursor-pointer ${
                  active
                    ? 'border-[#1F5D3A] bg-[#E9F3E4]'
                    : 'border-[#D9D2BC] bg-white hover:bg-[#F7F4E8]'
                }`}
              >
                <div className="font-bold text-sm text-[#1C2B21]">
                  {lang === 'hi' ? stage.nameHi : stage.nameEn}
                </div>
                <div className="text-xs text-[#526358] mt-0.5">
                  {lang === 'hi' ? stage.hintHi : stage.hintEn}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Step 4: Farmer Symptoms (Optional) */}
      <section className="rounded-2xl bg-white border border-[#D9D2BC] p-4 sm:p-5 shadow-sm space-y-3">
        <label htmlFor="farmer-symptoms" className="block font-bold text-base text-[#1F5D3A]">
          {t.stepSymptoms}
        </label>
        <div className="flex flex-wrap gap-2">
          {SYMPTOM_CHIPS.map((chip) => {
            const label = chip[lang];
            const added = farmerSymptoms.includes(label);
            return (
              <button
                key={label}
                type="button"
                onClick={() => toggleChip(label)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                  added
                    ? 'bg-[#1F5D3A] text-white border-[#1F5D3A]'
                    : 'bg-[#F7F4E8] text-[#1C2B21] border-[#D9D2BC] hover:bg-[#ECE6D0]'
                }`}
              >
                + {label}
              </button>
            );
          })}
        </div>
        <textarea
          id="farmer-symptoms"
          rows={3}
          value={farmerSymptoms}
          onChange={(e) => setFarmerSymptoms(e.target.value)}
          placeholder={t.symptomsPlaceholder}
          className="w-full rounded-xl bg-[#F7F4E8] border border-[#D9D2BC] p-3 text-sm sm:text-base text-[#1C2B21]"
        />
      </section>

      {/* Step 5: Camera / Gallery Upload */}
      <section className="rounded-2xl bg-white border border-[#D9D2BC] p-4 sm:p-5 shadow-sm space-y-4">
        <div className="font-bold text-base text-[#1F5D3A]">{t.stepPhoto}</div>

        {/* Hidden file inputs */}
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => handleFilePicked(e.target.files?.[0])}
        />
        <input
          ref={galleryInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => handleFilePicked(e.target.files?.[0])}
        />

        {!previewUrl ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              className="tap-target-lg rounded-2xl bg-[#1F5D3A] hover:bg-[#16442A] text-white font-bold text-base px-5 py-4 flex items-center justify-center gap-3 shadow-sm cursor-pointer"
            >
              <Camera className="w-6 h-6 text-[#E5B94B]" aria-hidden="true" />
              <span>{t.cameraButton}</span>
            </button>

            <button
              type="button"
              onClick={() => galleryInputRef.current?.click()}
              className="tap-target-lg rounded-2xl bg-[#F7F4E8] hover:bg-[#ECE6D0] text-[#1F5D3A] border-2 border-[#72A85A] font-bold text-base px-5 py-4 flex items-center justify-center gap-3 cursor-pointer"
            >
              <ImageIcon className="w-6 h-6 text-[#72A85A]" aria-hidden="true" />
              <span>{t.galleryButton}</span>
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="relative rounded-2xl overflow-hidden border border-[#D9D2BC] bg-[#F7F4E8] max-h-80 flex items-center justify-center">
              <img
                src={previewUrl}
                alt={lang === 'hi' ? 'चुनी गई फसल पत्ती का फोटो' : 'Selected crop leaf photo'}
                className="max-h-80 w-auto object-contain"
              />
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => galleryInputRef.current?.click()}
                className="tap-target flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#F7F4E8] hover:bg-[#ECE6D0] text-[#1F5D3A] border border-[#D9D2BC] font-bold text-sm cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                <span>{t.replacePhoto}</span>
              </button>

              <button
                type="button"
                onClick={handleRemoveImage}
                className="tap-target inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#FBEAE8] hover:bg-[#f7d8d4] text-[#8E2A1E] border border-[#C75B4B]/40 font-bold text-sm cursor-pointer"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
                <span>{t.removePhoto}</span>
              </button>
            </div>
          </div>
        )}

        {/* Photo Tips */}
        <div className="rounded-xl bg-[#F7F4E8] border border-[#D9D2BC] p-3.5 space-y-1.5">
          <div className="font-bold text-xs sm:text-sm text-[#8B5E3C]">{t.photoTipsTitle}</div>
          <ul className="text-xs sm:text-sm text-[#526358] space-y-1 list-disc list-inside">
            {t.photoTips.map((tip) => (
              <li key={tip}>{tip}</li>
            ))}
          </ul>
        </div>

        {(fileError || analyzeError) && (
          <div
            role="alert"
            className="rounded-xl bg-[#FBEAE8] border border-[#C75B4B] p-3.5 flex items-start gap-2.5 text-sm font-semibold text-[#8E2A1E]"
          >
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{fileError || analyzeError}</span>
          </div>
        )}
      </section>

      {/* Analyze Action */}
      <button
        type="submit"
        disabled={isAnalyzing}
        className="tap-target-lg w-full rounded-2xl bg-[#1F5D3A] hover:bg-[#16442A] disabled:opacity-70 text-white font-extrabold text-lg px-6 py-4 shadow-md flex items-center justify-center gap-3 transition-colors cursor-pointer"
      >
        {isAnalyzing ? (
          <>
            <Loader2 className="w-6 h-6 animate-spin text-[#E5B94B]" aria-hidden="true" />
            <span>{t.analyzingMessage}</span>
          </>
        ) : (
          <>
            <Sparkles className="w-6 h-6 text-[#E5B94B]" aria-hidden="true" />
            <span>{t.analyzeButton}</span>
          </>
        )}
      </button>
    </form>
  );
};
