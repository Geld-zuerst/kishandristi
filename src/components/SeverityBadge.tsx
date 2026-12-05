import React from 'react';
import { AlertTriangle, CheckCircle2, HelpCircle, ShieldAlert } from 'lucide-react';
import type { ConfidenceBand } from '../types/assessment';
import type { Language } from '../data/translations';
import { TRANSLATIONS } from '../data/translations';

export const ConfidenceBadge: React.FC<{ band: ConfidenceBand; lang: Language }> = ({ band, lang }) => {
  const t = TRANSLATIONS[lang];
  const config: Record<
    ConfidenceBand,
    { label: string; bg: string; text: string; border: string; Icon: React.ComponentType<{ className?: string }> }
  > = {
    high: {
      label: t.confidenceHigh,
      bg: 'bg-[#E9F3E4]',
      text: 'text-[#1F5D3A]',
      border: 'border-[#72A85A]',
      Icon: CheckCircle2,
    },
    medium: {
      label: t.confidenceMedium,
      bg: 'bg-[#FCF5DF]',
      text: 'text-[#6B4A10]',
      border: 'border-[#E5B94B]',
      Icon: AlertTriangle,
    },
    low: {
      label: t.confidenceLow,
      bg: 'bg-[#F3EAE2]',
      text: 'text-[#734A2C]',
      border: 'border-[#8B5E3C]',
      Icon: HelpCircle,
    },
    uncertain: {
      label: t.confidenceUncertain,
      bg: 'bg-[#F3EAE2]',
      text: 'text-[#734A2C]',
      border: 'border-[#8B5E3C]',
      Icon: ShieldAlert,
    },
  };

  const { label, bg, text, border, Icon } = config[band];
  return (
    <span
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-sm font-semibold ${bg} ${text} ${border}`}
    >
      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
};

export const SeverityPill: React.FC<{ severity: 'low' | 'medium' | 'high'; lang: Language }> = ({
  severity,
  lang,
}) => {
  const labels = {
    low: { hi: 'सामान्य / निगरानी रखें', en: 'Low / Monitor' },
    medium: { hi: 'मध्यम ध्यान आवश्यक', en: 'Moderate Attention' },
    high: { hi: 'शीघ्र विशेषज्ञ सलाह लें', en: 'Urgent Expert Check' },
  };
  const styles = {
    low: { bg: 'bg-[#E9F3E4] text-[#1F5D3A] border-[#72A85A]', Icon: CheckCircle2 },
    medium: { bg: 'bg-[#FCF5DF] text-[#6B4A10] border-[#E5B94B]', Icon: AlertTriangle },
    high: { bg: 'bg-[#FBEAE8] text-[#8E2A1E] border-[#C75B4B]', Icon: ShieldAlert },
  };
  const { bg, Icon } = styles[severity];

  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-bold ${bg}`}>
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{labels[severity][lang]}</span>
    </span>
  );
};
