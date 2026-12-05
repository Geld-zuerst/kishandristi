import type { GeminiSecondOpinion } from '../types/assessment';

export async function requestOnlineSecondOpinion(params: {
  imageDataUrl: string;
  cropName: string;
  districtName: string;
  growthStageName: string;
  farmerSymptoms: string;
  localPredictionSummary: string;
  language: 'hi' | 'en';
}): Promise<GeminiSecondOpinion> {
  const res = await fetch('/api/second-opinion', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Request failed (${res.status})`);
  }
  return data as GeminiSecondOpinion;
}

export async function requestOnlineFollowUp(params: {
  question: string;
  cropName: string;
  districtName: string;
  growthStageName: string;
  assessmentSummary: string;
  language: 'hi' | 'en';
}): Promise<{ answer: string; modelUsed: string; createdAt: string }> {
  const res = await fetch('/api/follow-up', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Request failed (${res.status})`);
  }
  return data;
}

export async function checkOnlineKnowledgeVersion(): Promise<{
  knowledgeVersion: string;
  modelVersion: string;
  lastReviewed: string;
  geminiConfigured: boolean;
}> {
  const res = await fetch('/api/knowledge-version');
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}
