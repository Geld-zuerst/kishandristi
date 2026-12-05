import React, { useCallback, useEffect, useState } from 'react';
import { BottomNav, type AppRoute } from './components/BottomNav';
import { TopBar } from './components/TopBar';
import type { CropId } from './data/crops';
import type { Language } from './data/translations';
import {
  deleteReport,
  getAllReports,
  getPreferences,
  savePreferences,
  saveReport,
} from './db/kisanDb';
import { createThumbnailDataUrl, runOfflineCropAssessment } from './lib/cropInference';
import {
  checkOfflinePackStatus,
  downloadOfflinePack,
  type OfflinePackStatus,
} from './lib/offlineCache';
import { ActionPlanPage } from './pages/ActionPlanPage';
import { AssessPage } from './pages/AssessPage';
import { GuidancePage } from './pages/GuidancePage';
import { HomePage } from './pages/HomePage';
import { ReportsPage } from './pages/ReportsPage';
import { ResultPage } from './pages/ResultPage';
import type { CropAssessmentReport } from './types/assessment';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export const App: React.FC = () => {
  const [lang, setLang] = useState<Language>('hi');
  const [districtId, setDistrictId] = useState<string>('patna');
  const [route, setRoute] = useState<AppRoute>('home');
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  const [reports, setReports] = useState<CropAssessmentReport[]>([]);
  const [activeReport, setActiveReport] = useState<CropAssessmentReport | null>(null);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);

  const [offlinePack, setOfflinePack] = useState<OfflinePackStatus>({
    modelCached: false,
    runtimeCached: false,
    allReady: false,
    cachedCount: 0,
    totalCount: 5,
  });
  const [downloadingPack, setDownloadingPack] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState<{ done: number; total: number } | null>(
    null
  );
  const [packError, setPackError] = useState<string | null>(null);

  // Sync HTML lang attribute
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Load initial preferences, reports, and cache readiness
  useEffect(() => {
    let mounted = true;
    (async () => {
      const [prefs, savedReports, packStatus] = await Promise.all([
        getPreferences(),
        getAllReports(),
        checkOfflinePackStatus(),
      ]);
      if (!mounted) return;
      setLang(prefs.language);
      setDistrictId(prefs.lastDistrictId);
      setReports(savedReports);
      setOfflinePack(packStatus);

      // Quietly warm offline AI cache in the background when online if not yet cached
      if (navigator.onLine && !packStatus.allReady) {
        downloadOfflinePack()
          .then((updated) => {
            if (mounted) setOfflinePack(updated);
          })
          .catch(() => {
            // Silent background warm failure is okay; user can trigger manually
          });
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  // Online/Offline and PWA install listeners
  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    const onAppInstalled = () => setInstallPrompt(null);

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  const navigate = useCallback((next: AppRoute) => {
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleToggleLanguage = async () => {
    const next: Language = lang === 'hi' ? 'en' : 'hi';
    setLang(next);
    await savePreferences({ language: next });
  };

  const handleChangeDistrict = async (nextDistrictId: string) => {
    setDistrictId(nextDistrictId);
    await savePreferences({ lastDistrictId: nextDistrictId });
  };

  const handleInstallClick = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  };

  const handleDownloadOfflinePack = async () => {
    setDownloadingPack(true);
    setPackError(null);
    setDownloadProgress({ done: 0, total: 5 });
    try {
      const status = await downloadOfflinePack((done, total) => {
        setDownloadProgress({ done, total });
      });
      setOfflinePack(status);
    } catch {
      setPackError(
        lang === 'hi'
          ? 'ऑफ़लाइन AI पैक डाउनलोड नहीं हो सका। कृपया इंटरनेट जाँचें।'
          : 'Could not download offline AI pack. Please check your connection.'
      );
    } finally {
      setDownloadingPack(false);
    }
  };

  const handleRunAssessment = async (input: {
    districtId: string;
    cropId: CropId;
    growthStageId: string;
    farmerSymptoms: string;
    imageFile: File;
    previewUrl: string;
  }) => {
    setIsAnalyzing(true);
    setAnalyzeError(null);

    try {
      const [thumbnailDataUrl, assessment] = await Promise.all([
        createThumbnailDataUrl(input.imageFile, 520),
        runOfflineCropAssessment(input.imageFile, input.cropId),
      ]);

      const report: CropAssessmentReport = {
        id:
          typeof crypto !== 'undefined' && crypto.randomUUID
            ? crypto.randomUUID()
            : `kd-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        createdAt: new Date().toISOString(),
        districtId: input.districtId,
        cropId: input.cropId,
        growthStageId: input.growthStageId,
        farmerSymptoms: input.farmerSymptoms,
        imageThumbnailDataUrl: thumbnailDataUrl,
        imageQuality: assessment.imageQuality,
        status: assessment.status,
        guidanceClassId: assessment.guidanceClassId,
        localPrediction: assessment.localPrediction,
      };

      await saveReport(report);
      const updatedReports = await getAllReports();
      setReports(updatedReports);
      setActiveReport(report);

      // Refresh cache status after inference
      checkOfflinePackStatus().then(setOfflinePack).catch(() => null);
      navigate('result');
    } catch (err) {
      setAnalyzeError(
        err instanceof Error
          ? err.message
          : lang === 'hi'
          ? 'फोटो का विश्लेषण नहीं हो सका। कृपया दूसरी फोटो आज़माएँ।'
          : 'Could not analyze the selected image. Please try another photo.'
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleUpdateReport = async (updated: CropAssessmentReport) => {
    await saveReport(updated);
    setActiveReport(updated);
    const updatedList = await getAllReports();
    setReports(updatedList);
  };

  const handleDeleteReport = async (id: string) => {
    await deleteReport(id);
    const updatedList = await getAllReports();
    setReports(updatedList);
    if (activeReport?.id === id) {
      setActiveReport(null);
      navigate('reports');
    }
  };

  const handleOpenReport = (report: CropAssessmentReport) => {
    setActiveReport(report);
    navigate('result');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F4E8] text-[#1C2B21]">
      <TopBar
        lang={lang}
        onToggleLanguage={handleToggleLanguage}
        isOnline={isOnline}
        canInstall={Boolean(installPrompt)}
        onInstallClick={handleInstallClick}
        onNavigateHome={() => navigate('home')}
      />

      <main className="flex-1 w-full max-w-4xl mx-auto px-3.5 sm:px-6 pt-4 pb-24">
        {route === 'home' && (
          <HomePage
            lang={lang}
            isOnline={isOnline}
            districtId={districtId}
            onChangeDistrict={handleChangeDistrict}
            offlinePack={offlinePack}
            downloadingPack={downloadingPack}
            downloadProgress={downloadProgress}
            packError={packError}
            onDownloadOfflinePack={handleDownloadOfflinePack}
            onStartCheck={() => navigate('assess')}
            onOpenReports={() => navigate('reports')}
            onOpenGuidance={() => navigate('guidance')}
            reportsCount={reports.length}
          />
        )}

        {route === 'assess' && (
          <AssessPage
            lang={lang}
            districtId={districtId}
            onChangeDistrict={handleChangeDistrict}
            onRunAssessment={handleRunAssessment}
            isAnalyzing={isAnalyzing}
            analyzeError={analyzeError}
          />
        )}

        {route === 'result' && activeReport && (
          <ResultPage
            lang={lang}
            report={activeReport}
            onOpenActionPlan={() => navigate('action-plan')}
            onNewAssessment={() => navigate('assess')}
          />
        )}

        {route === 'action-plan' && activeReport && (
          <ActionPlanPage
            lang={lang}
            isOnline={isOnline}
            report={activeReport}
            onBackToResult={() => navigate('result')}
            onUpdateReport={handleUpdateReport}
          />
        )}

        {route === 'guidance' && <GuidancePage lang={lang} isOnline={isOnline} />}

        {route === 'reports' && (
          <ReportsPage
            lang={lang}
            reports={reports}
            onOpenReport={handleOpenReport}
            onDeleteReport={handleDeleteReport}
            onStartNewCheck={() => navigate('assess')}
          />
        )}
      </main>

      <BottomNav
        currentRoute={route}
        onNavigate={navigate}
        lang={lang}
        reportsCount={reports.length}
      />
    </div>
  );
};

export default App;
