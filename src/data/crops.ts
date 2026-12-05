export type CropId =
  | 'maize'
  | 'potato'
  | 'tomato'
  | 'bell-pepper'
  | 'squash'
  | 'paddy'
  | 'wheat'
  | 'other';

export interface CropOption {
  id: CropId;
  nameEn: string;
  nameHi: string;
  emoji: string;
  offlineAiSupported: boolean;
  supportedClassIds: number[];
  scopeNoteEn: string;
  scopeNoteHi: string;
}

export interface GrowthStageOption {
  id: string;
  nameEn: string;
  nameHi: string;
  hintEn: string;
  hintHi: string;
}

export const CROP_OPTIONS: CropOption[] = [
  {
    id: 'maize',
    nameEn: 'Maize (Corn)',
    nameHi: 'मक्का (भुट्टा)',
    emoji: '🌽',
    offlineAiSupported: true,
    supportedClassIds: [7, 8, 9, 10],
    scopeNoteEn: 'Covers Gray Leaf Spot, Common Rust, Northern Leaf Blight, and Healthy leaf.',
    scopeNoteHi: 'ग्रे लीफ स्पॉट, रतुआ (कॉमन रस्ट), नॉर्दर्न लीफ ब्लाइट और स्वस्थ पत्ती की पहचान।',
  },
  {
    id: 'potato',
    nameEn: 'Potato',
    nameHi: 'आलू',
    emoji: '🥔',
    offlineAiSupported: true,
    supportedClassIds: [20, 21, 22],
    scopeNoteEn: 'Covers Early Blight, Late Blight, and Healthy leaf.',
    scopeNoteHi: 'अगेती झुलसा (अर्ली ब्लाइट), पछेती झुलसा (लेट ब्लाइट) और स्वस्थ पत्ती।',
  },
  {
    id: 'tomato',
    nameEn: 'Tomato',
    nameHi: 'टमाटर',
    emoji: '🍅',
    offlineAiSupported: true,
    supportedClassIds: [28, 29, 30, 31, 32, 33, 34, 35, 36, 37],
    scopeNoteEn: 'Covers 9 common leaf conditions (blights, leaf spots, viruses, mites) and Healthy leaf.',
    scopeNoteHi: 'झुलसा, धब्बा रोग, मोज़ेक/लीफ कर्ल वायरस, मकड़ी (माइट्स) और स्वस्थ पत्ती।',
  },
  {
    id: 'bell-pepper',
    nameEn: 'Bell Pepper / Shimla Mirch',
    nameHi: 'शिमला मिर्च',
    emoji: '🫑',
    offlineAiSupported: true,
    supportedClassIds: [18, 19],
    scopeNoteEn: 'Covers Bacterial Spot and Healthy leaf.',
    scopeNoteHi: 'बैक्टीरियल स्पॉट (जीवाणु धब्बा) और स्वस्थ पत्ती की पहचान।',
  },
  {
    id: 'squash',
    nameEn: 'Squash / Pumpkin Family',
    nameHi: 'कद्दू / लौकी वर्गीय',
    emoji: '🎃',
    offlineAiSupported: true,
    supportedClassIds: [25],
    scopeNoteEn: 'Offline model covers Powdery Mildew only; healthy leaves may show as uncertain.',
    scopeNoteHi: 'ऑफ़लाइन मॉडल में केवल पाउडरी मिल्ड्यू (चूर्णिल आसिता) शामिल है।',
  },
  {
    id: 'paddy',
    nameEn: 'Paddy / Rice (Offline AI Not Covered)',
    nameHi: 'धान (ऑफ़लाइन AI उपलब्ध नहीं)',
    emoji: '🌾',
    offlineAiSupported: false,
    supportedClassIds: [],
    scopeNoteEn: 'Local offline model is not trained on Paddy. Safe guidance & online second opinion available.',
    scopeNoteHi: 'स्थानीय ऑफ़लाइन मॉडल धान पर प्रशिक्षित नहीं है। सुरक्षित सलाह और ऑनलाइन विकल्प उपलब्ध।',
  },
  {
    id: 'wheat',
    nameEn: 'Wheat (Offline AI Not Covered)',
    nameHi: 'गेहूँ (ऑफ़लाइन AI उपलब्ध नहीं)',
    emoji: '🌾',
    offlineAiSupported: false,
    supportedClassIds: [],
    scopeNoteEn: 'Local offline model is not trained on Wheat. Safe guidance & online second opinion available.',
    scopeNoteHi: 'स्थानीय ऑफ़लाइन मॉडल गेहूँ पर प्रशिक्षित नहीं है। सुरक्षित सलाह और ऑनलाइन विकल्प उपलब्ध।',
  },
  {
    id: 'other',
    nameEn: 'Other Bihar Crop (Mango, Litchi, Pulses, Mustard)',
    nameHi: 'अन्य फसल (आम, लीची, दलहन, सरसों आदि)',
    emoji: '🌱',
    offlineAiSupported: false,
    supportedClassIds: [],
    scopeNoteEn: 'Not covered by the local offline model. Safe inspection checklist & KVK referral shown.',
    scopeNoteHi: 'स्थानीय ऑफ़लाइन मॉडल में शामिल नहीं। सुरक्षित जाँच और KVK मार्गदर्शन उपलब्ध।',
  },
];

export const GROWTH_STAGES: GrowthStageOption[] = [
  {
    id: 'seedling',
    nameEn: 'Seedling / Nursery',
    nameHi: 'अंकुरण / बिचड़ा अवस्था',
    hintEn: 'First 2–3 weeks after sowing/transplanting',
    hintHi: 'बुवाई या रोपाई के शुरुआती 2–3 सप्ताह',
  },
  {
    id: 'vegetative',
    nameEn: 'Vegetative / Leaf Growth',
    nameHi: 'वानस्पतिक / पत्तियों का विकास',
    hintEn: 'Active stem and leaf growth stage',
    hintHi: 'पत्ते और तने तेज़ी से बढ़ने की अवस्था',
  },
  {
    id: 'flowering',
    nameEn: 'Flowering / Tasseling',
    nameHi: 'फूल या मंजर आने की अवस्था',
    hintEn: 'Flowering, pollination, or cob emergence',
    hintHi: 'फूल आने या परागण की संवेदनशील अवस्था',
  },
  {
    id: 'fruiting',
    nameEn: 'Fruiting / Tuber / Grain Filling',
    nameHi: 'फल, कंद या दाना भरने की अवस्था',
    hintEn: 'Pod, fruit, cob, or tuber development',
    hintHi: 'फल, आलू कंद या मक्का दाना बनने का समय',
  },
  {
    id: 'maturity',
    nameEn: 'Maturity / Near Harvest',
    nameHi: 'पकने / कटाई के नज़दीक',
    hintEn: 'Crop nearing harvest',
    hintHi: 'फसल कटाई के करीब है',
  },
];

// Full 38-class label mapping from public/models/model_config.json
export const MODEL_CLASS_CROP_MAP: Record<number, { rawLabel: string; cropId: CropId | 'non-bihar-model-class' }> = {
  0: { rawLabel: 'Apple Scab', cropId: 'non-bihar-model-class' },
  1: { rawLabel: 'Apple with Black Rot', cropId: 'non-bihar-model-class' },
  2: { rawLabel: 'Cedar Apple Rust', cropId: 'non-bihar-model-class' },
  3: { rawLabel: 'Healthy Apple', cropId: 'non-bihar-model-class' },
  4: { rawLabel: 'Healthy Blueberry Plant', cropId: 'non-bihar-model-class' },
  5: { rawLabel: 'Cherry with Powdery Mildew', cropId: 'non-bihar-model-class' },
  6: { rawLabel: 'Healthy Cherry Plant', cropId: 'non-bihar-model-class' },
  7: { rawLabel: 'Corn (Maize) with Cercospora and Gray Leaf Spot', cropId: 'maize' },
  8: { rawLabel: 'Corn (Maize) with Common Rust', cropId: 'maize' },
  9: { rawLabel: 'Corn (Maize) with Northern Leaf Blight', cropId: 'maize' },
  10: { rawLabel: 'Healthy Corn (Maize) Plant', cropId: 'maize' },
  11: { rawLabel: 'Grape with Black Rot', cropId: 'non-bihar-model-class' },
  12: { rawLabel: 'Grape with Esca (Black Measles)', cropId: 'non-bihar-model-class' },
  13: { rawLabel: 'Grape with Isariopsis Leaf Spot', cropId: 'non-bihar-model-class' },
  14: { rawLabel: 'Healthy Grape Plant', cropId: 'non-bihar-model-class' },
  15: { rawLabel: 'Orange with Citrus Greening', cropId: 'non-bihar-model-class' },
  16: { rawLabel: 'Peach with Bacterial Spot', cropId: 'non-bihar-model-class' },
  17: { rawLabel: 'Healthy Peach Plant', cropId: 'non-bihar-model-class' },
  18: { rawLabel: 'Bell Pepper with Bacterial Spot', cropId: 'bell-pepper' },
  19: { rawLabel: 'Healthy Bell Pepper Plant', cropId: 'bell-pepper' },
  20: { rawLabel: 'Potato with Early Blight', cropId: 'potato' },
  21: { rawLabel: 'Potato with Late Blight', cropId: 'potato' },
  22: { rawLabel: 'Healthy Potato Plant', cropId: 'potato' },
  23: { rawLabel: 'Healthy Raspberry Plant', cropId: 'non-bihar-model-class' },
  24: { rawLabel: 'Healthy Soybean Plant', cropId: 'non-bihar-model-class' },
  25: { rawLabel: 'Squash with Powdery Mildew', cropId: 'squash' },
  26: { rawLabel: 'Strawberry with Leaf Scorch', cropId: 'non-bihar-model-class' },
  27: { rawLabel: 'Healthy Strawberry Plant', cropId: 'non-bihar-model-class' },
  28: { rawLabel: 'Tomato with Bacterial Spot', cropId: 'tomato' },
  29: { rawLabel: 'Tomato with Early Blight', cropId: 'tomato' },
  30: { rawLabel: 'Tomato with Late Blight', cropId: 'tomato' },
  31: { rawLabel: 'Tomato with Leaf Mold', cropId: 'tomato' },
  32: { rawLabel: 'Tomato with Septoria Leaf Spot', cropId: 'tomato' },
  33: { rawLabel: 'Tomato with Spider Mites or Two-spotted Spider Mite', cropId: 'tomato' },
  34: { rawLabel: 'Tomato with Target Spot', cropId: 'tomato' },
  35: { rawLabel: 'Tomato Yellow Leaf Curl Virus', cropId: 'tomato' },
  36: { rawLabel: 'Tomato Mosaic Virus', cropId: 'tomato' },
  37: { rawLabel: 'Healthy Tomato Plant', cropId: 'tomato' },
};
