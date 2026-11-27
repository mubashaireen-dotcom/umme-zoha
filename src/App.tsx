import { useEffect, useState } from 'react';
import { DashboardView } from './components/DashboardView';
import { Header } from './components/Header';
import { HistoryView } from './components/HistoryView';
import { HomeView } from './components/HomeView';
import { ResultsView } from './components/ResultsView';
import { ScannerView } from './components/ScannerView';
import { DEMONSTRATION_REPORTS } from './data/demoData';
import type { AppSection, InspectionReport, SampleProduceItem } from './types/inspection';
import {
  InspectionApiError,
  loadStoredInspections,
  prepareImageForInspection,
  runAiInspection,
  saveStoredInspections,
} from './utils/inspectionApi';

export default function App() {
  const [activeSection, setActiveSection] = useState<AppSection>('home');
  const [reports, setReports] = useState<InspectionReport[]>(() => loadStoredInspections());
  const [activeReportId, setActiveReportId] = useState<string | null>(() => {
    const initial = loadStoredInspections();
    return initial[0]?.id ?? null;
  });

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [scanningSampleId, setScanningSampleId] = useState<string | null>(null);
  const [errorState, setErrorState] = useState<{ message: string; aiUnavailable: boolean } | null>(
    null
  );

  useEffect(() => {
    saveStoredInspections(reports);
  }, [reports]);

  const activeReport =
    reports.find((r) => r.id === activeReportId) ?? reports[0] ?? null;

  const handleAnalyzeSource = async (
    source: File | Blob | string,
    meta: { productHint?: string; batchCode?: string } = {}
  ) => {
    setIsAnalyzing(true);
    setErrorState(null);
    try {
      const prepared = await prepareImageForInspection(source);
      const report = await runAiInspection({
        imageBase64: prepared.base64,
        mimeType: prepared.mimeType,
        dataUrl: prepared.dataUrl,
        productHint: meta.productHint,
        batchCode: meta.batchCode,
      });

      setReports((prev) => [report, ...prev]);
      setActiveReportId(report.id);
      setActiveSection('results');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      if (err instanceof InspectionApiError) {
        setErrorState({ message: err.message, aiUnavailable: err.aiUnavailable });
      } else {
        setErrorState({
          message:
            err instanceof Error
              ? err.message
              : 'Unable to process image for quality inspection.',
          aiUnavailable: true,
        });
      }
      setActiveSection('scanner');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleInspectSample = async (sample: SampleProduceItem) => {
    setScanningSampleId(sample.id);
    try {
      await handleAnalyzeSource(sample.imageUrl, { productHint: sample.title });
    } finally {
      setScanningSampleId(null);
    }
  };

  const handleLoadDemoReport = () => {
    const sampleReport = DEMONSTRATION_REPORTS[1]; // Vine Tomatoes with clear defect markers
    setReports((prev) => {
      const exists = prev.some((r) => r.id === sampleReport.id);
      return exists ? prev : [sampleReport, ...prev];
    });
    setActiveReportId(sampleReport.id);
    setErrorState(null);
    setActiveSection('results');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoadDemoDataset = () => {
    setReports((prev) => {
      const existingIds = new Set(prev.map((r) => r.id));
      const newDemos = DEMONSTRATION_REPORTS.filter((d) => !existingIds.has(d.id));
      return [...newDemos, ...prev];
    });
    if (!activeReportId) {
      setActiveReportId(DEMONSTRATION_REPORTS[0].id);
    }
  };

  const handleSelectReport = (report: InspectionReport) => {
    setActiveReportId(report.id);
    setActiveSection('results');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteReport = (id: string) => {
    setReports((prev) => {
      const next = prev.filter((r) => r.id !== id);
      if (activeReportId === id) {
        setActiveReportId(next[0]?.id ?? null);
      }
      return next;
    });
  };

  const handleClearHistory = () => {
    setReports([]);
    setActiveReportId(null);
  };

  const handleNavigate = (section: AppSection) => {
    setErrorState(null);
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-white via-[#F9FBFA] to-white text-slate-900">
      <Header
        activeSection={activeSection}
        onNavigate={handleNavigate}
        hasActiveResult={Boolean(activeReport)}
      />

      <main className="flex-1">
        {activeSection === 'home' && (
          <HomeView
            onNavigate={handleNavigate}
            onInspectSample={handleInspectSample}
            isScanningSampleId={scanningSampleId}
            totalInspections={reports.length}
          />
        )}

        {activeSection === 'scanner' && (
          <ScannerView
            onAnalyzeFile={handleAnalyzeSource}
            onInspectSample={handleInspectSample}
            onLoadDemoFallback={handleLoadDemoReport}
            isAnalyzing={isAnalyzing || scanningSampleId !== null}
            errorState={errorState}
            onClearError={() => setErrorState(null)}
          />
        )}

        {activeSection === 'results' && (
          <ResultsView
            report={activeReport}
            onNavigate={handleNavigate}
            onLoadDemoReport={handleLoadDemoReport}
          />
        )}

        {activeSection === 'history' && (
          <HistoryView
            reports={reports}
            onSelectReport={handleSelectReport}
            onDeleteReport={handleDeleteReport}
            onClearHistory={handleClearHistory}
            onLoadDemoDataset={handleLoadDemoDataset}
            onNavigate={handleNavigate}
          />
        )}

        {activeSection === 'dashboard' && (
          <DashboardView
            reports={reports}
            onSelectReport={handleSelectReport}
            onLoadDemoDataset={handleLoadDemoDataset}
            onNavigate={handleNavigate}
          />
        )}
      </main>

      <footer className="border-t border-slate-200/80 bg-white py-6 no-print">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>FoodGrade AI · Automated Produce Quality Assurance</p>
          <p>
            Visual image grading provides an automated estimate and does not replace laboratory
            food-safety testing.
          </p>
        </div>
      </footer>
    </div>
  );
}
