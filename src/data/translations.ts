export type Language = 'hi' | 'en';

export interface Translations {
  appName: string;
  appTagline: string;
  offlineBadge: string;
  onlineBadge: string;
  modelReady: string;
  modelLoading: string;
  modelNotCached: string;
  downloadOfflinePack: string;
  installApp: string;
  navHome: string;
  navAssess: string;
  navGuidance: string;
  navReports: string;
  heroTitle: string;
  heroSubtitle: string;
  primaryCta: string;
  secondaryReportsCta: string;
  secondaryGuidanceCta: string;
  offlinePromiseTitle: string;
  offlinePromiseBody: string;
  supportedScopeTitle: string;
  supportedScopeBody: string;
  disclaimerBanner: string;
  stepDistrict: string;
  stepCrop: string;
  stepStage: string;
  stepSymptoms: string;
  stepPhoto: string;
  selectDistrictLabel: string;
  selectDistrictPlaceholder: string;
  selectCropLabel: string;
  selectStageLabel: string;
  symptomsLabel: string;
  symptomsPlaceholder: string;
  cameraButton: string;
  galleryButton: string;
  replacePhoto: string;
  removePhoto: string;
  analyzeButton: string;
  analyzingMessage: string;
  localAnalysisNote: string;
  photoTipsTitle: string;
  photoTips: string[];
  resultTitle: string;
  modelPredictionLabel: string;
  farmerReportedLabel: string;
  confidenceEstimateLabel: string;
  limitationsLabel: string;
  alternativesLabel: string;
  viewActionPlan: string;
  newCheck: string;
  saveConfirmedNote: string;
  unableToAssessTitle: string;
  lowConfidenceTitle: string;
  unsupportedCropTitle: string;
  unsupportedImageTitle: string;
  actionPlanTitle: string;
  immediatePrecautions: string;
  inspectMonitor: string;
  preventiveMeasures: string;
  avoidWhenUncertain: string;
  expertHelpTitle: string;
  kisanHelpline: string;
  geminiTitle: string;
  geminiSubtitle: string;
  geminiOfflineNote: string;
  geminiConsentText: string;
  geminiRequestBtn: string;
  geminiLoading: string;
  geminiOnlineBadge: string;
  geminiFollowUpLabel: string;
  geminiFollowUpPlaceholder: string;
  geminiFollowUpSend: string;
  reportsTitle: string;
  reportsEmptyTitle: string;
  reportsEmptyBody: string;
  openReport: string;
  deleteReport: string;
  confirmDelete: string;
  guidanceLibraryTitle: string;
  guidanceLibrarySubtitle: string;
  checkUpdatesBtn: string;
  updateAvailable: string;
  upToDate: string;
  confidenceHigh: string;
  confidenceMedium: string;
  confidenceLow: string;
  confidenceUncertain: string;
  noSymptomsEntered: string;
  backBtn: string;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  hi: {
    appName: 'किसानदृष्टि AI',
    appTagline: 'समस्या देखें। फसल को समझें। उपज बचाएँ।',
    offlineBadge: 'ऑफ़लाइन मोड',
    onlineBadge: 'ऑनलाइन उपलब्ध',
    modelReady: 'ऑफ़लाइन AI मॉडल तैयार',
    modelLoading: 'AI मॉडल लोड हो रहा है...',
    modelNotCached: 'ऑफ़लाइन पैक सहेजें',
    downloadOfflinePack: 'ऑफ़लाइन AI पैक डाउनलोड करें (4.6 MB)',
    installApp: 'फ़ोन में इंस्टॉल करें',
    navHome: 'होम',
    navAssess: 'फसल जाँच',
    navGuidance: 'सलाह',
    navReports: 'रिपोर्ट्स',
    heroTitle: 'बिना इंटरनेट के अपनी फसल की पत्ती जाँचें',
    heroSubtitle:
      'बिहार के किसानों के लिए सरल हिंदी और अंग्रेज़ी में ऑफ़लाइन फसल-स्वास्थ्य सहायता। फोटो खींचें, संभावित समस्या समझें और सुरक्षित सलाह पाएँ।',
    primaryCta: 'मेरी फसल जाँचें',
    secondaryReportsCta: 'सहेजी गई रिपोर्ट्स',
    secondaryGuidanceCta: 'फसल सलाह पुस्तिका',
    offlinePromiseTitle: 'इंटरनेट न होने पर भी काम करता है',
    offlinePromiseBody:
      'आपकी फोटो आपके फ़ोन से बाहर नहीं जाती। मुख्य पत्ती जाँच, सलाह और पुरानी रिपोर्ट्स बिना नेटवर्क के खुलती हैं।',
    supportedScopeTitle: 'ऑफ़लाइन AI किन फसलों के लिए है?',
    supportedScopeBody:
      'अभी स्थानीय मॉडल मक्का, आलू, टमाटर, शिमला मिर्च और कद्दू वर्गीय पत्तियों की प्रमुख स्थितियों पर प्रशिक्षित है। धान, गेहूँ या अन्य फसलों के लिए हम गलत अनुमान नहीं दिखाते — सुरक्षित जाँच और KVK सलाह देते हैं।',
    disclaimerBanner:
      'यह एक सहायक उपकरण है, पक्का चिकित्सकीय निदान नहीं। बिना विशेषज्ञ सलाह के किसी कीटनाशक या दवा का छिड़काव न करें।',
    stepDistrict: '1. अपना जिला चुनें',
    stepCrop: '2. फसल चुनें',
    stepStage: '3. फसल की अवस्था चुनें',
    stepSymptoms: '4. आपने क्या लक्षण देखे? (वैकल्पिक)',
    stepPhoto: '5. पत्ती का साफ़ फोटो लें या चुनें',
    selectDistrictLabel: 'बिहार का जिला',
    selectDistrictPlaceholder: 'जिला चुनें...',
    selectCropLabel: 'फसल का नाम',
    selectStageLabel: 'वृद्धि अवस्था',
    symptomsLabel: 'किसान द्वारा देखे गए लक्षण',
    symptomsPlaceholder:
      'जैसे: निचली पत्तियों पर भूरे धब्बे, पत्ती मुड़ रही है, पीलापन या कीड़े दिखे...',
    cameraButton: 'कैमरे से फोटो लें',
    galleryButton: 'गैलरी से चुनें',
    replacePhoto: 'फोटो बदलें',
    removePhoto: 'हटाएँ',
    analyzeButton: 'फसल का विश्लेषण करें',
    analyzingMessage: 'आपके फ़ोन पर स्थानीय AI मॉडल से जाँच हो रही है...',
    localAnalysisNote: 'यह जाँच पूरी तरह ऑफ़लाइन आपके डिवाइस पर होती है — डेटा खर्च नहीं होगा।',
    photoTipsTitle: 'साफ़ फोटो के आसान नियम',
    photoTips: [
      'दिन की अच्छी रोशनी में एक प्रभावित पत्ती का नज़दीकी फोटो लें।',
      'कैमरा स्थिर रखें ताकि पत्ती के धब्बे धुंधले न दिखें।',
      'बैकग्राउंड में बहुत ज़्यादा मिट्टी, पैर या अन्य पौधे न आएँ।',
    ],
    resultTitle: 'फसल जाँच परिणाम',
    modelPredictionLabel: 'स्थानीय AI मॉडल का अनुमान',
    farmerReportedLabel: 'आपके द्वारा बताए गए लक्षण',
    confidenceEstimateLabel: 'मॉडल अनुमान स्तर (सत्यापित निदान नहीं)',
    limitationsLabel: 'सीमाएँ और सावधानियाँ',
    alternativesLabel: 'अन्य संभावित कारण (मिलते-जुलते लक्षण)',
    viewActionPlan: 'सुरक्षित कार्य-योजना और सलाह देखें',
    newCheck: 'नई फसल जाँच करें',
    saveConfirmedNote: 'यह रिपोर्ट आपके फ़ोन (ऑफ़लाइन) में सुरक्षित सहेज ली गई है।',
    unableToAssessTitle: 'ऑफ़लाइन AI से पक्का आकलन संभव नहीं',
    lowConfidenceTitle: 'मॉडल इस फोटो पर निश्चित नहीं है (कम विश्वास स्तर)',
    unsupportedCropTitle: 'यह फसल स्थानीय ऑफ़लाइन AI मॉडल में शामिल नहीं है',
    unsupportedImageTitle: 'फोटो साफ़ नहीं या पत्ती स्पष्ट नहीं दिख रही',
    actionPlanTitle: 'सुरक्षित कार्य-योजना एवं देखभाल',
    immediatePrecautions: 'तत्काल सुरक्षित सावधानियाँ',
    inspectMonitor: 'खेत में क्या जाँचें और निगरानी करें',
    preventiveMeasures: 'बचाव के सुरक्षित उपाय',
    avoidWhenUncertain: 'अनिश्चित स्थिति में क्या न करें',
    expertHelpTitle: 'कृषि विशेषज्ञ से कब और कहाँ मदद लें',
    kisanHelpline: 'किसान कॉल सेंटर (टोल-फ्री): 1800-180-1551',
    geminiTitle: 'ऑनलाइन दूसरी राय (वैकल्पिक Gemini सहायक)',
    geminiSubtitle:
      'इंटरनेट उपलब्ध होने पर आप अपनी फोटो और विवरण भेजकर Gemini से विस्तृत दूसरी राय ले सकते हैं।',
    geminiOfflineNote:
      'अभी इंटरनेट उपलब्ध नहीं है। ऑफ़लाइन मुख्य सलाह और कार्य-योजना ऊपर पूरी तरह उपलब्ध है।',
    geminiConsentText:
      'मैं सहमत हूँ कि मेरी चुनी हुई फसल फोटो, जिला, अवस्था और लक्षण ऑनलाइन दूसरी राय के लिए सुरक्षित सर्वर के ज़रिए Gemini सेवा को भेजे जाएँ।',
    geminiRequestBtn: 'ऑनलाइन दूसरी राय प्राप्त करें',
    geminiLoading: 'ऑनलाइन Gemini सहायक से दूसरी राय ली जा रही है...',
    geminiOnlineBadge: 'ऑनलाइन Gemini से प्राप्त उत्तर (सत्यापित विशेषज्ञ सलाह का विकल्प नहीं)',
    geminiFollowUpLabel: 'आगे का सवाल पूछें (ऑनलाइन)',
    geminiFollowUpPlaceholder: 'जैसे: इस अवस्था में सिंचाई कब करें या KVK से क्या पूछें?',
    geminiFollowUpSend: 'सवाल भेजें',
    reportsTitle: 'सहेजी गई फसल रिपोर्ट्स',
    reportsEmptyTitle: 'अभी कोई रिपोर्ट सहेजी नहीं गई है',
    reportsEmptyBody:
      'जब आप किसी फसल की जाँच करेंगे, तो वह अपने-आप आपके फ़ोन में सहेजी जाएगी ताकि आप बिना इंटरनेट के भी उसे दोबारा देख सकें।',
    openReport: 'रिपोर्ट खोलें',
    deleteReport: 'हटाएँ',
    confirmDelete: 'क्या आप इस रिपोर्ट को फ़ोन से हटाना चाहते हैं?',
    guidanceLibraryTitle: 'ऑफ़लाइन फसल सलाह पुस्तिका',
    guidanceLibrarySubtitle:
      'सभी समर्थित फसलों की जानकारी आपके फ़ोन में पहले से सहेजी गई है — इंटरनेट के बिना पढ़ें।',
    checkUpdatesBtn: 'नए अपडेट जाँचें (ऑनलाइन)',
    updateAvailable: 'नया सलाह पैक उपलब्ध है',
    upToDate: 'आपका ऑफ़लाइन ज्ञान पैक पूरी तरह अद्यतन (v1.0.0) है',
    confidenceHigh: 'उच्च मॉडल मिलान (फिर भी आँखों से पुष्टि करें)',
    confidenceMedium: 'मध्यम मॉडल मिलान (अन्य कारण भी संभव)',
    confidenceLow: 'कम मॉडल मिलान (निश्चित नहीं)',
    confidenceUncertain: 'अनिश्चित / अपर्याप्त प्रमाण',
    noSymptomsEntered: 'कोई अतिरिक्त लक्षण दर्ज नहीं किए गए।',
    backBtn: 'वापस जाएँ',
  },
  en: {
    appName: 'KisanDrishti AI',
    appTagline: 'See the problem. Understand the crop. Save the harvest.',
    offlineBadge: 'Offline Mode',
    onlineBadge: 'Online Available',
    modelReady: 'Offline AI Model Ready',
    modelLoading: 'Loading AI model...',
    modelNotCached: 'Save Offline Pack',
    downloadOfflinePack: 'Download Offline AI Pack (4.6 MB)',
    installApp: 'Install App',
    navHome: 'Home',
    navAssess: 'Check Crop',
    navGuidance: 'Guidance',
    navReports: 'Reports',
    heroTitle: 'Check your crop leaf even without internet',
    heroSubtitle:
      'Offline-first crop-health assistant for farmers across Bihar in simple Hindi and English. Capture a leaf photo, understand possible issues, and read safe guidance.',
    primaryCta: 'Check My Crop',
    secondaryReportsCta: 'Saved Reports',
    secondaryGuidanceCta: 'Crop Guidance',
    offlinePromiseTitle: 'Works even when network is down',
    offlinePromiseBody:
      'Your photos stay on your phone for core assessment. Crop guidance and saved reports open cleanly offline.',
    supportedScopeTitle: 'Which crops does offline AI cover?',
    supportedScopeBody:
      'The local model is trained for key leaf conditions on Maize, Potato, Tomato, Bell Pepper, and Squash. For Paddy, Wheat, or other crops, we never fake a guess — we show safe scouting guidance and optional online review.',
    disclaimerBanner:
      'Decision-support tool only, not a definitive diagnosis. Never apply pesticides or chemical dosages without qualified agricultural advice.',
    stepDistrict: '1. Select your district',
    stepCrop: '2. Select crop',
    stepStage: '3. Select growth stage',
    stepSymptoms: '4. What symptoms did you notice? (Optional)',
    stepPhoto: '5. Capture or choose a clear leaf photo',
    selectDistrictLabel: 'Bihar District',
    selectDistrictPlaceholder: 'Choose district...',
    selectCropLabel: 'Crop Name',
    selectStageLabel: 'Growth Stage',
    symptomsLabel: 'Farmer-reported symptoms',
    symptomsPlaceholder:
      'e.g., brown spots on lower leaves, leaf curling, yellowing, or insects seen...',
    cameraButton: 'Take Photo (Camera)',
    galleryButton: 'Choose from Gallery',
    replacePhoto: 'Replace Photo',
    removePhoto: 'Remove',
    analyzeButton: 'Analyze Crop',
    analyzingMessage: 'Running local AI model on your device...',
    localAnalysisNote: 'Runs 100% locally on your device — zero mobile data used.',
    photoTipsTitle: 'Simple tips for a clear photo',
    photoTips: [
      'Take a close-up of one affected leaf in good daylight.',
      'Hold steady so leaf spots are sharp and in focus.',
      'Avoid cluttered soil, shoes, or distant sky in the frame.',
    ],
    resultTitle: 'Assessment Result',
    modelPredictionLabel: 'Local AI Model Prediction',
    farmerReportedLabel: 'Farmer-Reported Symptoms',
    confidenceEstimateLabel: 'Model Estimate Level (Not a verified probability)',
    limitationsLabel: 'Limitations & Caveats',
    alternativesLabel: 'Alternative Explanations',
    viewActionPlan: 'Open Safe Action Plan',
    newCheck: 'Start New Check',
    saveConfirmedNote: 'This report has been saved locally on your device for offline access.',
    unableToAssessTitle: 'Unable to Assess Reliably Offline',
    lowConfidenceTitle: 'Low Model Confidence — Uncertain Result',
    unsupportedCropTitle: 'Crop Outside Local Offline Model Coverage',
    unsupportedImageTitle: 'Image Unclear or Not Suitable for Leaf Analysis',
    actionPlanTitle: 'Safe Action Plan & Care',
    immediatePrecautions: 'Safe Immediate Precautions',
    inspectMonitor: 'What to Inspect & Monitor',
    preventiveMeasures: 'Preventive Measures',
    avoidWhenUncertain: 'What to Avoid When Uncertain',
    expertHelpTitle: 'When & How to Seek Expert Help',
    kisanHelpline: 'Kisan Call Centre (Toll-Free): 1800-180-1551',
    geminiTitle: 'Optional Online Second Opinion (Gemini)',
    geminiSubtitle:
      'When connected to the internet, you may optionally send this photo and crop context for a Gemini second opinion.',
    geminiOfflineNote:
      'You are currently offline. Your local guidance and action plan above remain fully usable.',
    geminiConsentText:
      'I consent to send my selected crop photo, district, growth stage, and symptom notes to our secure server for an optional online Gemini second opinion.',
    geminiRequestBtn: 'Request Online Second Opinion',
    geminiLoading: 'Asking online Gemini assistant for a second opinion...',
    geminiOnlineBadge: 'Online Gemini Second Opinion (Not a substitute for a local agronomist)',
    geminiFollowUpLabel: 'Ask a follow-up question (Online)',
    geminiFollowUpPlaceholder: 'e.g., What should I ask my KVK officer when I visit?',
    geminiFollowUpSend: 'Send Question',
    reportsTitle: 'Saved Crop Reports',
    reportsEmptyTitle: 'No saved reports yet',
    reportsEmptyBody:
      'Completed crop assessments are automatically saved on your device so you can reopen them anytime offline.',
    openReport: 'Open Report',
    deleteReport: 'Delete',
    confirmDelete: 'Delete this saved report from your device?',
    guidanceLibraryTitle: 'Offline Crop Guidance Library',
    guidanceLibrarySubtitle:
      'Reviewed guidance for all supported conditions is stored locally on your device — readable without internet.',
    checkUpdatesBtn: 'Check for Guidance Updates (Online)',
    updateAvailable: 'A newer guidance pack is available',
    upToDate: 'Your offline knowledge pack is up to date (v1.0.0)',
    confidenceHigh: 'Stronger model match (still verify visually)',
    confidenceMedium: 'Moderate model match (consider alternatives)',
    confidenceLow: 'Low model match (uncertain)',
    confidenceUncertain: 'Uncertain / Insufficient evidence',
    noSymptomsEntered: 'No additional symptoms entered.',
    backBtn: 'Back',
  },
};
