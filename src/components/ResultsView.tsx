import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Droplets,
  Eye,
  EyeOff,
  Info,
  Leaf,
  Printer,
  RotateCcw,
  Thermometer,
  Timer,
  Wind,
} from 'lucide-react';
import type { AppSection, DefectSeverity, InspectionReport, QualityGrade } from '../types/inspection';

interface ResultsViewProps {
  report: InspectionReport | null;
  onNavigate: (section: AppSection) => void;
  onLoadDemoReport: () => void;
}

const GRADE_STYLE_MAP: Record<
  QualityGrade,
  {
    bg: string;
    border: string;
    text: string;
    bar: string;
    summaryTitle: string;
  }
> = {
  A: {
    bg: 'bg-emerald-50/90',
    border: 'border-emerald-200',
    text: 'text-emerald-800',
    bar: 'bg-emerald-600',
    summaryTitle: 'Grade A · Premium Quality',
  },
  B: {
    bg: 'bg-teal-50/90',
    border: 'border-teal-200',
    text: 'text-teal-800',
    bar: 'bg-teal-600',
    summaryTitle: 'Grade B · Good Quality',
  },
  C: {
    bg: 'bg-amber-50/90',
    border: 'border-amber-200',
    text: 'text-amber-800',
    bar: 'bg-amber-500',
    summaryTitle: 'Grade C · Average Quality',
  },
  D: {
    bg: 'bg-rose-50/90',
    border: 'border-rose-200',
    text: 'text-rose-800',
    bar: 'bg-rose-600',
    summaryTitle: 'Grade D · Rejected / Cull',
  },
};

const SEVERITY_STYLES: Record<DefectSeverity, { box: string; pin: string; label: string }> = {
  Minor: {
    box: 'border-amber-400 bg-amber-400/15',
    pin: 'bg-amber-500 text-white',
    label: 'text-amber-700',
  },
  Moderate: {
    box: 'border-orange-500 bg-orange-500/20',
    pin: 'bg-orange-600 text-white',
    label: 'text-orange-700',
  },
  Severe: {
    box: 'border-rose-500 bg-rose-500/20',
    pin: 'bg-rose-600 text-white',
    label: 'text-rose-700',
  },
};

export function ResultsView({ report, onNavigate, onLoadDemoReport }: ResultsViewProps) {
  const [showMarkers, setShowMarkers] = useState(true);
  const [selectedDefectId, setSelectedDefectId] = useState<string | null>(null);

  if (!report) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-10 space-y-4">
          <Leaf className="mx-auto h-10 w-10 text-emerald-600" />
          <h1 className="font-display text-2xl font-bold text-slate-900">
            No Inspection Report Selected
          </h1>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Scan a fruit, vegetable, or food product in the AI Scanner—or load a clearly labeled
            demonstration report to preview defect markers and storage recommendations.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('scanner')}
              className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 cursor-pointer"
            >
              Open AI Scanner
            </button>
            <button
              type="button"
              onClick={onLoadDemoReport}
              className="rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Load Demonstration Report
            </button>
          </div>
        </div>
      </div>
    );
  }

  const gradeTheme = GRADE_STYLE_MAP[report.grade];
  const formattedDate = new Date(report.inspectedAt).toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const handleDownloadJson = () => {
    const exportPayload = { ...report, imageDataUrl: '[omitted-for-compact-export]' };
    const blob = new Blob([JSON.stringify(exportPayload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${report.batchCode.toLowerCase()}-inspection-report.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      {/* Top Action & Context Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between border-b border-slate-200 pb-6">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="font-mono text-slate-700">{report.batchCode}</span>
            <span aria-hidden="true">·</span>
            <span>{report.category}</span>
            <span aria-hidden="true">·</span>
            <span>Inspected {formattedDate}</span>
            {report.isDemoData && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-amber-700">Demonstration Data</span>
              </>
            )}
          </div>
          <h1 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-slate-900">
            {report.productName}{' '}
            <span className="font-normal text-slate-500 text-2xl">({report.variety})</span>
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 no-print shrink-0">
          <button
            type="button"
            onClick={handleDownloadJson}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            Export JSON
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" />
            Print Report
          </button>
          <button
            type="button"
            onClick={() => onNavigate('scanner')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            New Scan
          </button>
        </div>
      </div>

      {/* Explicit Demo Notice if Demonstration Data */}
      {report.isDemoData && (
        <div className="rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-sm text-amber-900 flex items-center gap-2.5">
          <Info className="h-4 w-4 text-amber-700 shrink-0" />
          <span>
            <strong>Demonstration Data:</strong> This is a pre-configured reference sample for
            evaluation. Upload or capture an image in the AI Scanner for live AI grading.
          </span>
        </div>
      )}

      {/* Main Split: Visual Defect Canvas + Grade & Freshness Scorecard */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Left: Annotated Image Canvas */}
        <div className="lg:col-span-7 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
            <div>
              <h2 className="font-display text-sm font-semibold text-slate-900">
                Visual Defect Detection Map
              </h2>
              <p className="text-xs text-slate-500">
                {report.defects.length === 0
                  ? 'No surface imperfections flagged on inspected frame'
                  : `${report.defects.length} visible surface ${
                      report.defects.length === 1 ? 'marker' : 'markers'
                    } mapped`}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowMarkers((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer no-print"
            >
              {showMarkers ? (
                <>
                  <EyeOff className="h-3.5 w-3.5" />
                  Hide Markers
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" />
                  Show Markers
                </>
              )}
            </button>
          </div>

          <div className="relative bg-slate-50">
            <div className="relative mx-auto w-full">
              <img
                src={report.imageDataUrl}
                alt={`Inspected ${report.productName}`}
                referrerPolicy="no-referrer"
                className="block w-full h-auto max-h-[520px] object-contain mx-auto"
              />

              {/* Defect Bounding Boxes & Pin Overlay */}
              {showMarkers &&
                report.defects.map((defect, index) => {
                  const [ymin, xmin, ymax, xmax] = defect.box_2d;
                  const top = `${ymin / 10}%`;
                  const left = `${xmin / 10}%`;
                  const height = `${Math.max(4, (ymax - ymin) / 10)}%`;
                  const width = `${Math.max(4, (xmax - xmin) / 10)}%`;
                  const style = SEVERITY_STYLES[defect.severity];
                  const isFocused = selectedDefectId === defect.id;

                  return (
                    <button
                      key={defect.id}
                      type="button"
                      onClick={() =>
                        setSelectedDefectId((prev) => (prev === defect.id ? null : defect.id))
                      }
                      style={{ top, left, width, height }}
                      aria-label={`Defect ${index + 1}: ${defect.label} (${defect.severity})`}
                      className={`absolute rounded-lg border-2 transition-transform duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-600 ${
                        style.box
                      } ${isFocused ? 'ring-4 ring-slate-900/20 scale-[1.02] z-20' : 'z-10'}`}
                    >
                      <span
                        className={`absolute -top-3 -left-3 flex h-6 w-6 items-center justify-center rounded-full text-xs font-mono font-bold shadow-sm ${style.pin}`}
                      >
                        {index + 1}
                      </span>
                    </button>
                  );
                })}
            </div>
          </div>
        </div>

        {/* Right: Primary Grading & Freshness Scorecard */}
        <div className="lg:col-span-5 space-y-5">
          {/* Grade Block */}
          <div className={`rounded-2xl border ${gradeTheme.border} ${gradeTheme.bg} p-6`}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-slate-600">Estimated Quality Grade</p>
                <h2 className={`mt-1 font-display text-3xl font-bold ${gradeTheme.text}`}>
                  {gradeTheme.summaryTitle}
                </h2>
              </div>
              <div
                className={`flex h-14 w-14 items-center justify-center rounded-xl border ${gradeTheme.border} bg-white font-display text-2xl font-extrabold ${gradeTheme.text} shrink-0`}
              >
                {report.grade}
              </div>
            </div>

            <p className="mt-3 text-xs text-slate-700 leading-relaxed border-t border-slate-200/70 pt-3">
              Estimate Notice: Image-based grading assesses visible surface cues only and should be
              paired with physical checks for final commercial release.
            </p>
          </div>

          {/* Freshness Score Progress Card */}
          <div className="rounded-2xl border border-slate-200/80 glass-surface p-6 space-y-4 shadow-sm">
            <div className="flex items-baseline justify-between">
              <div>
                <h3 className="font-display text-sm font-semibold text-slate-900">
                  Freshness Score
                </h3>
                <p className="text-xs text-slate-500">Ripeness Stage: {report.ripenessStage}</p>
              </div>
              <div className="text-right">
                <span className="font-mono text-3xl font-bold text-slate-900 tabular-nums">
                  {report.freshnessScore}
                </span>
                <span className="font-mono text-sm text-slate-400"> / 100</span>
              </div>
            </div>

            <div
              role="progressbar"
              aria-valuenow={report.freshnessScore}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Freshness score out of 100"
              className="h-3 w-full overflow-hidden rounded-full bg-slate-100"
            >
              <div
                className={`h-full rounded-full transition-all duration-500 ${gradeTheme.bar}`}
                style={{ width: `${report.freshnessScore}%` }}
              />
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">{report.freshnessExplanation}</p>
          </div>

          {/* Waste-Reduction Action */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-2">
            <p className="text-xs font-medium text-emerald-700">
              Recommended Routing &amp; Waste Prevention
            </p>
            <p className="font-display text-base font-semibold text-slate-900">
              {report.wasteReductionAction}
            </p>
            <p className="text-sm text-slate-600 leading-relaxed pt-1">{report.qualityAssessment}</p>
          </div>
        </div>
      </div>

      {/* Detected Defects Breakdown */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Detected Visible Defects
          </h2>
          <span className="font-mono text-xs text-slate-500 tabular-nums">
            {report.defects.length} {report.defects.length === 1 ? 'finding' : 'findings'}
          </span>
        </div>

        {report.defects.length === 0 ? (
          <div className="flex items-center gap-3 rounded-xl bg-emerald-50/70 border border-emerald-200 p-4 text-sm text-emerald-900">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
            <span>
              No visible surface bruises, mold, cracks, or significant discoloration were detected in
              this inspection frame.
            </span>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {report.defects.map((defect, index) => {
              const sevStyle = SEVERITY_STYLES[defect.severity];
              const isSelected = selectedDefectId === defect.id;
              return (
                <button
                  key={defect.id}
                  type="button"
                  onClick={() => {
                    setShowMarkers(true);
                    setSelectedDefectId((prev) => (prev === defect.id ? null : defect.id));
                  }}
                  className={`flex items-start gap-3.5 rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-emerald-500 bg-emerald-50/40'
                      : 'border-slate-200 bg-slate-50/40 hover:border-slate-300'
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-mono font-bold shrink-0 mt-0.5 ${sevStyle.pin}`}
                  >
                    {index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-display text-sm font-semibold text-slate-900">
                        {defect.label}
                      </span>
                      <span className={`text-xs font-semibold ${sevStyle.label}`}>
                        {defect.severity} · {defect.category}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                      {defect.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Suggested Storage Conditions */}
      <section className="rounded-2xl border border-slate-200/80 glass-subtle p-6 space-y-5">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between border-b border-slate-200/80 pb-3">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Suggested Storage Conditions
          </h2>
          <span className="text-xs text-slate-500">{report.storageConditions.storageSummary}</span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <Thermometer className="h-4 w-4 text-emerald-600" />
              Target Temperature
            </div>
            <p className="mt-2 font-mono text-sm font-semibold text-slate-900">
              {report.storageConditions.temperatureRange}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <Droplets className="h-4 w-4 text-emerald-600" />
              Relative Humidity
            </div>
            <p className="mt-2 font-mono text-sm font-semibold text-slate-900">
              {report.storageConditions.humidityRange}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <Timer className="h-4 w-4 text-emerald-600" />
              Estimated Shelf Life
            </div>
            <p className="mt-2 text-sm font-semibold text-slate-900">
              {report.storageConditions.shelfLifeEstimate}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <Wind className="h-4 w-4 text-emerald-600" />
              Ethylene Compatibility
            </div>
            <p className="mt-2 text-xs text-slate-700 leading-relaxed">
              {report.storageConditions.ethyleneNote}
            </p>
          </div>
        </div>

        <p className="flex items-start gap-2 text-xs text-slate-500 pt-1">
          <AlertCircle className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
          <span>{report.confidenceNote}</span>
        </p>
      </section>
    </div>
  );
}
