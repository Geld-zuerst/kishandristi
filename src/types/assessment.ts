import type { CropId } from '../data/crops';
import type { Language } from '../data/translations';

export type AssessmentOutcomeStatus =
  | 'assessed'
  | 'low_confidence'
  | 'unsupported_crop'
  | 'unsupported_image'
  | 'model_unavailable';

export type ConfidenceBand = 'high' | 'medium' | 'low' | 'uncertain';

export interface ImageQualityReport {
  isUsable: boolean;
  reasonCode?: 'too_small' | 'too_dark' | 'overexposed' | 'too_blurry' | 'non_plant_scene';
  width: number;
  height: number;
  meanBrightness: number;
  blurVariance: number;
  foliageRatio: number;
}

export interface ModelCandidate {
  classId: number;
  rawLabel: string;
  cropId: CropId | 'non-bihar-model-class';
  score: number; // Softmax estimate — never presented as verified probability
}

export interface LocalModelPrediction {
  modelId: string;
  modelVersion: string;
  topClassId: number | null;
  rawLabel: string | null;
  predictedCropMatch: boolean;
  confidenceBand: ConfidenceBand;
  rawTopScore: number;
  selectedCropTopCandidate: ModelCandidate | null;
  topCandidates: ModelCandidate[];
  inferenceTimeMs: number;
  limitationsNoteEn: string;
  limitationsNoteHi: string;
}

export interface GeminiSecondOpinion {
  requestedAt: string;
  modelUsed: string;
  input_valid: boolean;
  possible_condition: string;
  confidence: string;
  severity: string;
  observed_symptoms: string[];
  possible_causes: string[];
  alternative_explanations: string[];
  evidence_and_limitations: string[];
  immediate_actions: string[];
  preventive_measures: string[];
  expert_help_needed: boolean;
  additional_questions: string[];
  explanation_hindi: string;
  explanation_english: string;
}

export interface FollowUpMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  createdAt: string;
}

export interface CropAssessmentReport {
  id: string;
  createdAt: string;
  districtId: string;
  cropId: CropId;
  growthStageId: string;
  farmerSymptoms: string;
  imageThumbnailDataUrl: string;
  imageQuality: ImageQualityReport;
  status: AssessmentOutcomeStatus;
  guidanceClassId: number | null;
  localPrediction: LocalModelPrediction | null;
  geminiSecondOpinion?: GeminiSecondOpinion;
  followUpMessages?: FollowUpMessage[];
}

export interface UserPreferences {
  language: Language;
  lastDistrictId: string;
  offlinePackVersion?: string;
  knowledgeVersion: string;
}
