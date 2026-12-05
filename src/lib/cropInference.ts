import * as ort from 'onnxruntime-web/wasm';
import { CROP_OPTIONS, MODEL_CLASS_CROP_MAP, type CropId } from '../data/crops';
import type {
  AssessmentOutcomeStatus,
  ConfidenceBand,
  ImageQualityReport,
  LocalModelPrediction,
  ModelCandidate,
} from '../types/assessment';
import { fetchAndCacheAsset } from './offlineCache';

const MODEL_ID = 'onnx-community/mobilenet_v2_1.0_224-plant-disease-identification-ONNX';
const MODEL_VERSION = 'fp16-v1';
const MODEL_URL = '/models/plant_disease_fp16.onnx';
const MODEL_CACHE_NAME = 'kisandrishti-models-v1';

let sessionPromise: Promise<ort.InferenceSession> | null = null;

async function getInferenceSession(): Promise<ort.InferenceSession> {
  if (!sessionPromise) {
    sessionPromise = (async () => {
      ort.env.wasm.wasmPaths = '/ort/';
      ort.env.wasm.numThreads = 1;

      // Ensure ORT assets are cached when online so subsequent offline runs succeed
      await Promise.all([
        fetchAndCacheAsset('/ort/ort-wasm-simd-threaded.mjs', 'kisandrishti-ort-v1').catch(() => null),
        fetchAndCacheAsset('/ort/ort-wasm-simd-threaded.wasm', 'kisandrishti-ort-v1').catch(() => null),
      ]);

      const response = await fetchAndCacheAsset(MODEL_URL, MODEL_CACHE_NAME);
      const buffer = await response.arrayBuffer();
      return ort.InferenceSession.create(new Uint8Array(buffer), {
        executionProviders: ['wasm'],
      });
    })().catch((err) => {
      sessionPromise = null;
      throw err;
    });
  }
  return sessionPromise;
}

function loadImageElement(fileOrDataUrl: File | string): Promise<{ img: HTMLImageElement; cleanup?: () => void }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    let objectUrl: string | undefined;

    img.onload = () => {
      resolve({
        img,
        cleanup: objectUrl ? () => URL.revokeObjectURL(objectUrl!) : undefined,
      });
    };
    img.onerror = () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      reject(new Error('Unable to decode image'));
    };

    if (typeof fileOrDataUrl === 'string') {
      img.src = fileOrDataUrl;
    } else {
      objectUrl = URL.createObjectURL(fileOrDataUrl);
      img.src = objectUrl;
    }
  });
}

export async function createThumbnailDataUrl(file: File, maxSide = 480): Promise<string> {
  const { img, cleanup } = await loadImageElement(file);
  try {
    const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D unavailable');
    ctx.drawImage(img, 0, 0, w, h);
    return canvas.toDataURL('image/jpeg', 0.82);
  } finally {
    cleanup?.();
  }
}

/**
 * Evaluates image dimensions, brightness, blur (Laplacian variance), and foliage-hue presence,
 * and builds the 224x224 center-cropped NCHW float32 tensor matching preprocessor_config.json.
 */
export function preprocessAndInspectImage(img: HTMLImageElement): {
  quality: ImageQualityReport;
  tensorData: Float32Array;
} {
  const width = img.naturalWidth;
  const height = img.naturalHeight;

  // Step 1: Resize shortest edge to 256 and center-crop 224x224 (per preprocessor_config.json)
  const shortest = Math.min(width, height);
  const scale = shortest > 0 ? 256 / shortest : 1;
  const resizedW = Math.max(224, Math.round(width * scale));
  const resizedH = Math.max(224, Math.round(height * scale));

  const resizeCanvas = document.createElement('canvas');
  resizeCanvas.width = resizedW;
  resizeCanvas.height = resizedH;
  const rCtx = resizeCanvas.getContext('2d');
  if (!rCtx) throw new Error('Canvas 2D unavailable');
  rCtx.drawImage(img, 0, 0, resizedW, resizedH);

  const cropX = Math.floor((resizedW - 224) / 2);
  const cropY = Math.floor((resizedH - 224) / 2);
  const imageData = rCtx.getImageData(cropX, cropY, 224, 224);
  const pixels = imageData.data;

  const numPixels = 224 * 224;
  const tensorData = new Float32Array(3 * numPixels);
  const gray = new Float32Array(numPixels);

  let sumBrightness = 0;
  let foliagePixels = 0;

  for (let i = 0; i < numPixels; i++) {
    const r = pixels[i * 4];
    const g = pixels[i * 4 + 1];
    const b = pixels[i * 4 + 2];

    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    gray[i] = lum;
    sumBrightness += lum;

    // Conservative plant/soil/leaf color presence heuristic (green, olive, yellow-brown, dry leaf)
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    const sat = maxC > 0 ? (maxC - minC) / maxC : 0;
    const isLeafGreen = g >= r * 0.92 && g > b * 1.04 && sat > 0.12;
    const isYellowOrBrownSpot = r >= b * 1.15 && g >= b * 1.05 && sat > 0.18 && lum > 30 && lum < 235;
    if (isLeafGreen || isYellowOrBrownSpot) {
      foliagePixels += 1;
    }

    // preprocessor_config.json: rescale 1/255, mean=[0.5,0.5,0.5], std=[0.5,0.5,0.5]
    tensorData[i] = r / 127.5 - 1.0;
    tensorData[numPixels + i] = g / 127.5 - 1.0;
    tensorData[2 * numPixels + i] = b / 127.5 - 1.0;
  }

  const meanBrightness = sumBrightness / numPixels;
  const foliageRatio = foliagePixels / numPixels;

  // Laplacian variance on 224x224 center region (subsampled by 2 for speed)
  let lapSum = 0;
  let lapSqSum = 0;
  let lapCount = 0;
  for (let y = 2; y < 222; y += 2) {
    for (let x = 2; x < 222; x += 2) {
      const idx = y * 224 + x;
      const lap =
        4 * gray[idx] - gray[idx - 1] - gray[idx + 1] - gray[idx - 224] - gray[idx + 224];
      lapSum += lap;
      lapSqSum += lap * lap;
      lapCount += 1;
    }
  }
  const lapMean = lapCount > 0 ? lapSum / lapCount : 0;
  const blurVariance = lapCount > 0 ? lapSqSum / lapCount - lapMean * lapMean : 0;

  let isUsable = true;
  let reasonCode: ImageQualityReport['reasonCode'];

  if (width < 100 || height < 100) {
    isUsable = false;
    reasonCode = 'too_small';
  } else if (meanBrightness < 24) {
    isUsable = false;
    reasonCode = 'too_dark';
  } else if (meanBrightness > 246) {
    isUsable = false;
    reasonCode = 'overexposed';
  } else if (blurVariance < 14) {
    isUsable = false;
    reasonCode = 'too_blurry';
  } else if (foliageRatio < 0.03 && blurVariance < 80) {
    isUsable = false;
    reasonCode = 'non_plant_scene';
  }

  return {
    quality: {
      isUsable,
      reasonCode,
      width,
      height,
      meanBrightness: Math.round(meanBrightness),
      blurVariance: Math.round(blurVariance),
      foliageRatio: Number(foliageRatio.toFixed(3)),
    },
    tensorData,
  };
}

function softmax(logits: Float32Array | number[]): number[] {
  let max = -Infinity;
  for (let i = 0; i < logits.length; i++) {
    if (logits[i] > max) max = logits[i];
  }
  const exps = new Array<number>(logits.length);
  let sum = 0;
  for (let i = 0; i < logits.length; i++) {
    const val = Math.exp(logits[i] - max);
    exps[i] = val;
    sum += val;
  }
  for (let i = 0; i < logits.length; i++) {
    exps[i] = sum > 0 ? exps[i] / sum : 0;
  }
  return exps;
}

export async function runOfflineCropAssessment(
  imageInput: File | string,
  selectedCropId: CropId
): Promise<{
  status: AssessmentOutcomeStatus;
  imageQuality: ImageQualityReport;
  guidanceClassId: number | null;
  localPrediction: LocalModelPrediction | null;
}> {
  const cropMeta = CROP_OPTIONS.find((c) => c.id === selectedCropId);
  const { img, cleanup } = await loadImageElement(imageInput);

  let quality: ImageQualityReport;
  let tensorData: Float32Array;
  try {
    const inspected = preprocessAndInspectImage(img);
    quality = inspected.quality;
    tensorData = inspected.tensorData;
  } finally {
    cleanup?.();
  }

  // Gate 1: Unsupported crop selected by farmer (e.g., Paddy, Wheat, Other)
  if (!cropMeta || !cropMeta.offlineAiSupported) {
    return {
      status: 'unsupported_crop',
      imageQuality: quality,
      guidanceClassId: null,
      localPrediction: null,
    };
  }

  // Gate 2: Unclear or unusable image
  if (!quality.isUsable) {
    return {
      status: 'unsupported_image',
      imageQuality: quality,
      guidanceClassId: null,
      localPrediction: null,
    };
  }

  // Gate 3: Genuine browser ONNX inference
  let session: ort.InferenceSession;
  try {
    session = await getInferenceSession();
  } catch {
    return {
      status: 'model_unavailable',
      imageQuality: quality,
      guidanceClassId: null,
      localPrediction: null,
    };
  }

  const startMs = performance.now();
  const inputName = session.inputNames[0] ?? 'pixel_values';
  const outputName = session.outputNames[0] ?? 'logits';
  const inputTensor = new ort.Tensor('float32', tensorData, [1, 3, 224, 224]);
  const outputMap = await session.run({ [inputName]: inputTensor });
  const rawLogits = outputMap[outputName].data as Float32Array;
  const inferenceTimeMs = Math.round(performance.now() - startMs);

  const probs = softmax(rawLogits);
  const ranked: ModelCandidate[] = probs
    .map((score, classId) => {
      const mapping = MODEL_CLASS_CROP_MAP[classId];
      return {
        classId,
        rawLabel: mapping?.rawLabel ?? `Class ${classId}`,
        cropId: mapping?.cropId ?? 'non-bihar-model-class',
        score,
      };
    })
    .sort((a, b) => b.score - a.score);

  const top1 = ranked[0];
  const top2 = ranked[1];
  const topCandidates = ranked.slice(0, 3);
  const selectedCropTopCandidate = ranked.find((c) => c.cropId === selectedCropId) ?? null;
  const predictedCropMatch = top1.cropId === selectedCropId;

  let confidenceBand: ConfidenceBand = 'uncertain';
  let status: AssessmentOutcomeStatus = 'low_confidence';
  let guidanceClassId: number | null = null;
  let limitationsNoteEn =
    'Trained on PlantVillage leaf images (38 classes). Field backgrounds, multiple overlapping symptoms, or non-leaf problems can reduce accuracy.';
  let limitationsNoteHi =
    'यह मॉडल PlantVillage पत्तियों की तस्वीरों पर प्रशिक्षित है। खेत की पृष्ठभूमि, एक से अधिक लक्षण या जड़/तने की समस्या होने पर सटीकता कम हो सकती है।';

  if (predictedCropMatch && top1.score >= 0.72 && top1.score - (top2?.score ?? 0) >= 0.15) {
    confidenceBand = 'high';
    status = 'assessed';
    guidanceClassId = top1.classId;
  } else if (predictedCropMatch && top1.score >= 0.45) {
    confidenceBand = 'medium';
    status = 'assessed';
    guidanceClassId = top1.classId;
  } else if (!predictedCropMatch) {
    confidenceBand = 'uncertain';
    status = 'low_confidence';
    limitationsNoteEn = `You selected ${cropMeta.nameEn}, but the visual pattern in this photo did not strongly match ${cropMeta.nameEn} classes (closest model match was "${top1.rawLabel}"). Please retake a clear close-up of a single leaf.`;
    limitationsNoteHi = `आपने ${cropMeta.nameHi} चुना है, लेकिन फोटो के लक्षण ${cropMeta.nameHi} की प्रशिक्षित श्रेणियों से स्पष्ट रूप से मेल नहीं खाए। कृपया एक ही पत्ती का साफ़ नज़दीकी फोटो दोबारा लें।`;
  } else {
    confidenceBand = 'low';
    status = 'low_confidence';
    limitationsNoteEn =
      'The model score is too low or split between multiple conditions to suggest a specific label reliably. Showing safe general guidance instead.';
    limitationsNoteHi =
      'मॉडल का अनुमान कई श्रेणियों में बँटा हुआ या बहुत कम है, इसलिए कोई एक नाम पक्के तौर पर नहीं दिखाया जा रहा। नीचे सुरक्षित सामान्य सलाह दी गई है।';
  }

  // Extra safety caveat for Squash (model has only Powdery Mildew, no Healthy class)
  if (selectedCropId === 'squash' && status === 'assessed') {
    confidenceBand = 'medium';
    limitationsNoteEn +=
      ' Important: the local model has NO "Healthy Squash" class — verify visually that white powdery coating is actually present before taking action.';
    limitationsNoteHi +=
      ' महत्वपूर्ण: स्थानीय मॉडल में "स्वस्थ कद्दू" की श्रेणी नहीं है — किसी भी कदम से पहले अपनी आँखों से पुष्टि करें कि पत्ती पर सफ़ेद पाउडर वास्तव में दिख रहा है।';
  }

  return {
    status,
    imageQuality: quality,
    guidanceClassId,
    localPrediction: {
      modelId: MODEL_ID,
      modelVersion: MODEL_VERSION,
      topClassId: top1.classId,
      rawLabel: top1.rawLabel,
      predictedCropMatch,
      confidenceBand,
      rawTopScore: Number(top1.score.toFixed(4)),
      selectedCropTopCandidate,
      topCandidates,
      inferenceTimeMs,
      limitationsNoteEn,
      limitationsNoteHi,
    },
  };
}
