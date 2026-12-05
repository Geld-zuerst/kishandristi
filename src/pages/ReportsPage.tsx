import React from 'react';
import { Calendar, Camera, Eye, FolderOpen, MapPin, Trash2 } from 'lucide-react';
import { BIHAR_DISTRICTS } from '../data/biharDistricts';
import { CROP_OPTIONS } from '../data/crops';
import cropKnowledge from '../data/cropKnowledge.json';
import { TRANSLATIONS, type Language } from '../data/translations';
import type { CropAssessmentReport } from '../types/assessment';

interface ReportsPageProps {
  lang: Language;
  reports: CropAssessmentReport[];
  onOpenReport: (report: CropAssessmentReport) => void;
  onDeleteReport: (id: string) => void;
  onStartNewCheck: () => void;
}

type KnowledgeClassEntry = (typeof cropKnowledge.classes)[keyof typeof cropKnowledge.classes];

export const ReportsPage: React.FC<ReportsPageProps> = ({
  lang,
  reports,
  onOpenReport,
  onDeleteReport,
  onStartNewCheck,
}) => {
  const t = TRANSLATIONS[lang];
  const classesMap = cropKnowledge.classes as Record<string, KnowledgeClassEntry>;

  const handleDelete = (id: string) => {
    if (window.confirm(t.confirmDelete)) {
      onDeleteReport(id);
    }
  };

  return (
    <div className="space-y-5 pb-10">
      <header className="space-y-1">
        <h1 className="text-2xl font-extrabold text-[#1F5D3A]">{t.reportsTitle}</h1>
        <p className="text-xs sm:text-sm text-[#526358]">
          {lang === 'hi'
            ? 'ये सभी रिपोर्ट्स आपके फ़ोन में सहेजी गई हैं और बिना इंटरनेट के खुलती हैं।'
            : 'All reports are saved locally on your device and open cleanly offline.'}
        </p>
      </header>

      {reports.length === 0 ? (
        <section className="rounded-3xl bg-white border border-[#D9D2BC] p-8 text-center shadow-sm space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-[#F7F4E8] border border-[#D9D2BC] flex items-center justify-center mx-auto text-[#8B5E3C]">
            <FolderOpen className="w-8 h-8" aria-hidden="true" />
          </div>
          <h2 className="text-lg font-bold text-[#1F5D3A]">{t.reportsEmptyTitle}</h2>
          <p className="text-sm text-[#526358] max-w-md mx-auto leading-relaxed">
            {t.reportsEmptyBody}
          </p>
          <button
            type="button"
            onClick={onStartNewCheck}
            className="tap-target-lg inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#1F5D3A] hover:bg-[#16442A] text-white font-bold text-base cursor-pointer"
          >
            <Camera className="w-5 h-5 text-[#E5B94B]" aria-hidden="true" />
            <span>{t.primaryCta}</span>
          </button>
        </section>
      ) : (
        <div className="space-y-3">
          {reports.map((report) => {
            const crop = CROP_OPTIONS.find((c) => c.id === report.cropId);
            const district = BIHAR_DISTRICTS.find((d) => d.id === report.districtId);
            const guide =
              report.guidanceClassId !== null
                ? classesMap[String(report.guidanceClassId)]
                : undefined;

            const title =
              report.status === 'assessed' && guide
                ? lang === 'hi'
                  ? guide.nameHi
                  : guide.nameEn
                : report.status === 'unsupported_crop'
                ? t.unsupportedCropTitle
                : report.status === 'unsupported_image'
                ? t.unsupportedImageTitle
                : t.lowConfidenceTitle;

            const dateStr = new Date(report.createdAt).toLocaleString(
              lang === 'hi' ? 'hi-IN' : 'en-IN',
              { dateStyle: 'medium', timeStyle: 'short' }
            );

            return (
              <article
                key={report.id}
                className="rounded-2xl bg-white border border-[#D9D2BC] p-3.5 sm:p-4 shadow-sm flex flex-col sm:flex-row gap-3.5 items-stretch sm:items-center"
              >
                <img
                  src={report.imageThumbnailDataUrl}
                  alt={crop ? (lang === 'hi' ? crop.nameHi : crop.nameEn) : report.cropId}
                  className="w-full sm:w-24 h-36 sm:h-24 object-cover rounded-xl border border-[#D9D2BC] shrink-0 bg-[#F7F4E8]"
                />

                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#526358]">
                    <span className="inline-flex items-center gap-1 font-bold text-[#1F5D3A] bg-[#E9F3E4] px-2.5 py-0.5 rounded-full">
                      <span>{crop?.emoji}</span>
                      <span>{crop ? (lang === 'hi' ? crop.nameHi : crop.nameEn) : report.cropId}</span>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{district ? (lang === 'hi' ? district.nameHi : district.nameEn) : report.districtId}</span>
                    </span>
                  </div>

                  <h2 className="font-bold text-base text-[#1C2B21] truncate">{title}</h2>

                  <div className="flex items-center gap-1.5 text-xs text-[#526358]">
                    <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{dateStr}</span>
                  </div>
                </div>

                <div className="flex sm:flex-col gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenReport(report)}
                    className="tap-target flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#1F5D3A] hover:bg-[#16442A] text-white font-bold text-sm cursor-pointer"
                  >
                    <Eye className="w-4 h-4" aria-hidden="true" />
                    <span>{t.openReport}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(report.id)}
                    aria-label={`${t.deleteReport} ${title}`}
                    className="tap-target inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FBEAE8] hover:bg-[#f7d8d4] text-[#8E2A1E] font-bold text-sm cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                    <span>{t.deleteReport}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
