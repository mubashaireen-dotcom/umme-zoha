import { useMemo, useState } from 'react';
import { BarChart3, Camera, FileSpreadsheet, Info } from 'lucide-react';
import type { AppSection, InspectionReport, QualityGrade } from '../types/inspection';

interface DashboardViewProps {
  reports: InspectionReport[];
  onSelectReport: (report: InspectionReport) => void;
  onLoadDemoDataset: () => void;
  onNavigate: (section: AppSection) => void;
}

const GRADE_CONFIG: {
  grade: QualityGrade;
  label: string;
  color: string;
  textColor: string;
}[] = [
  { grade: 'A', label: 'Grade A (Premium)', color: '#16a34a', textColor: 'text-emerald-700' },
  { grade: 'B', label: 'Grade B (Good)', color: '#0d9488', textColor: 'text-teal-700' },
  { grade: 'C', label: 'Grade C (Average)', color: '#d97706', textColor: 'text-amber-700' },
  { grade: 'D', label: 'Grade D (Rejected)', color: '#e11d48', textColor: 'text-rose-700' },
];

export function DashboardView({
  reports,
  onSelectReport,
  onLoadDemoDataset,
  onNavigate,
}: DashboardViewProps) {
  const [hoveredTrendIdx, setHoveredTrendIdx] = useState<number | null>(null);

  const stats = useMemo(() => {
    const total = reports.length;
    if (total === 0) {
      return {
        total: 0,
        avgFreshness: 0,
        passRate: 0,
        totalDefects: 0,
        demoCount: 0,
        gradeCounts: { A: 0, B: 0, C: 0, D: 0 } as Record<QualityGrade, number>,
        foodTypes: [] as { category: string; count: number; avgFreshness: number }[],
        trendPoints: [] as InspectionReport[],
      };
    }

    const gradeCounts: Record<QualityGrade, number> = { A: 0, B: 0, C: 0, D: 0 };
    const categoryMap = new Map<string, { count: number; freshnessSum: number }>();
    let freshnessSum = 0;
    let totalDefects = 0;
    let demoCount = 0;

    for (const r of reports) {
      gradeCounts[r.grade] += 1;
      freshnessSum += r.freshnessScore;
      totalDefects += r.defects.length;
      if (r.isDemoData) demoCount += 1;

      const existing = categoryMap.get(r.category) || { count: 0, freshnessSum: 0 };
      categoryMap.set(r.category, {
        count: existing.count + 1,
        freshnessSum: existing.freshnessSum + r.freshnessScore,
      });
    }

    const foodTypes = Array.from(categoryMap.entries())
      .map(([category, data]) => ({
        category,
        count: data.count,
        avgFreshness: Math.round(data.freshnessSum / data.count),
      }))
      .sort((a, b) => b.count - a.count);

    const trendPoints = [...reports]
      .sort((a, b) => new Date(a.inspectedAt).getTime() - new Date(b.inspectedAt).getTime())
      .slice(-12);

    return {
      total,
      avgFreshness: Math.round(freshnessSum / total),
      passRate: Math.round(((gradeCounts.A + gradeCounts.B) / total) * 100),
      totalDefects,
      demoCount,
      gradeCounts,
      foodTypes,
      trendPoints,
    };
  }, [reports]);

  if (reports.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-12 text-center space-y-4">
          <BarChart3 className="mx-auto h-10 w-10 text-emerald-600" />
          <h1 className="font-display text-2xl font-bold text-slate-900">
            Quality Analytics Dashboard
          </h1>
          <p className="text-sm text-slate-600 max-w-lg mx-auto">
            Analytics charts, grade distributions, and freshness trends populate automatically from
            your produce inspections. Scan an item or load labeled demonstration data to explore.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('scanner')}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 cursor-pointer"
            >
              <Camera className="h-4 w-4" />
              Scan Produce Item
            </button>
            <button
              type="button"
              onClick={onLoadDemoDataset}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <FileSpreadsheet className="h-4 w-4" />
              Load Demonstration Data
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Compute SVG Donut arcs for Grade Distribution
  const donutRadius = 56;
  const donutCircumference = 2 * Math.PI * donutRadius;
  let runningOffset = 0;
  const donutSegments = GRADE_CONFIG.map((cfg) => {
    const count = stats.gradeCounts[cfg.grade];
    const ratio = stats.total > 0 ? count / stats.total : 0;
    const strokeLength = ratio * donutCircumference;
    const seg = {
      ...cfg,
      count,
      percentage: Math.round(ratio * 100),
      dashArray: `${strokeLength} ${donutCircumference - strokeLength}`,
      dashOffset: -runningOffset,
    };
    runningOffset += strokeLength;
    return seg;
  });

  // Compute SVG Trend Line geometry
  const chartW = 540;
  const chartH = 190;
  const padX = 28;
  const padY = 22;
  const plotW = chartW - padX * 2;
  const plotH = chartH - padY * 2;
  const trendCoords = stats.trendPoints.map((pt, idx) => {
    const x =
      stats.trendPoints.length === 1
        ? padX + plotW / 2
        : padX + (idx / (stats.trendPoints.length - 1)) * plotW;
    const y = padY + ((100 - pt.freshnessScore) / 100) * plotH;
    return { x, y, report: pt };
  });
  const linePath = trendCoords
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const areaPath =
    trendCoords.length > 1
      ? `${linePath} L ${trendCoords[trendCoords.length - 1].x.toFixed(1)} ${(
          padY + plotH
        ).toFixed(1)} L ${trendCoords[0].x.toFixed(1)} ${(padY + plotH).toFixed(1)} Z`
      : '';

  const maxCategoryCount = Math.max(...stats.foodTypes.map((f) => f.count), 1);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-slate-200 pb-6">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">
            Quality Assurance Dashboard
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Aggregated food grading distribution, produce categories, and freshness performance.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('scanner')}
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer whitespace-nowrap self-start"
        >
          <Camera className="h-3.5 w-3.5" />
          New AI Scan
        </button>
      </div>

      {stats.demoCount > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs sm:text-sm text-amber-900 flex items-center gap-2.5">
          <Info className="h-4 w-4 text-amber-700 shrink-0" />
          <span>
            Dashboard includes{' '}
            <strong className="font-mono tabular-nums">{stats.demoCount}</strong> clearly labeled
            demonstration sample {stats.demoCount === 1 ? 'record' : 'records'} alongside live AI
            inspections.
          </span>
        </div>
      )}

      {/* KPI Strip */}
      <section aria-label="Summary metrics" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 glass-surface p-5">
          <p className="text-xs font-medium text-slate-500">Total Inspections</p>
          <p className="mt-2 font-mono text-3xl font-bold text-slate-900 tabular-nums">
            {stats.total}
          </p>
          <p className="mt-1 text-xs text-slate-500">Recorded produce batches</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 glass-surface p-5">
          <p className="text-xs font-medium text-slate-500">Avg Freshness Score</p>
          <p className="mt-2 font-mono text-3xl font-bold text-emerald-700 tabular-nums">
            {stats.avgFreshness}
            <span className="text-base font-normal text-slate-400"> / 100</span>
          </p>
          <p className="mt-1 text-xs text-slate-500">Estimated visual quality mean</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 glass-surface p-5">
          <p className="text-xs font-medium text-slate-500">Retail Pass Rate (A &amp; B)</p>
          <p className="mt-2 font-mono text-3xl font-bold text-slate-900 tabular-nums">
            {stats.passRate}%
          </p>
          <p className="mt-1 text-xs text-slate-500">Eligible for standard market display</p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 glass-surface p-5">
          <p className="text-xs font-medium text-slate-500">Visible Defects Mapped</p>
          <p className="mt-2 font-mono text-3xl font-bold text-slate-900 tabular-nums">
            {stats.totalDefects}
          </p>
          <p className="mt-1 text-xs text-slate-500">Surface blemishes flagged across batches</p>
        </div>
      </section>

      {/* Charts Row */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Grade Distribution Chart */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Grade Distribution
            </h2>
            <p className="text-xs text-slate-500">Share of inspected batches by Grade A–D</p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="relative flex h-40 w-40 items-center justify-center shrink-0">
              <svg viewBox="0 0 144 144" className="h-40 w-40 -rotate-90" aria-label="Grade distribution chart">
                <circle
                  cx="72"
                  cy="72"
                  r={donutRadius}
                  fill="none"
                  stroke="#f1f5f9"
                  strokeWidth="16"
                />
                {donutSegments.map((seg) =>
                  seg.count > 0 ? (
                    <circle
                      key={seg.grade}
                      cx="72"
                      cy="72"
                      r={donutRadius}
                      fill="none"
                      stroke={seg.color}
                      strokeWidth="16"
                      strokeDasharray={seg.dashArray}
                      strokeDashoffset={seg.dashOffset}
                    />
                  ) : null
                )}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
                  {stats.total}
                </span>
                <span className="text-[11px] text-slate-500">Batches</span>
              </div>
            </div>

            <div className="w-full space-y-3">
              {donutSegments.map((seg) => (
                <div key={seg.grade} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className={`font-semibold ${seg.textColor}`}>{seg.label}</span>
                    <span className="font-mono text-slate-700 tabular-nums">
                      {seg.count} ({seg.percentage}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${seg.percentage}%`,
                        backgroundColor: seg.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Freshness Trend Chart */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 flex flex-col justify-between space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Freshness Score Trajectory
              </h2>
              <p className="text-xs text-slate-500">
                Recent {stats.trendPoints.length} inspections plotted chronologically
              </p>
            </div>
            {hoveredTrendIdx !== null && trendCoords[hoveredTrendIdx] && (
              <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-right">
                <p className="text-xs font-semibold text-slate-900">
                  {trendCoords[hoveredTrendIdx].report.productName} · Grade{' '}
                  {trendCoords[hoveredTrendIdx].report.grade}
                </p>
                <p className="font-mono text-xs text-emerald-700 tabular-nums">
                  Score: {trendCoords[hoveredTrendIdx].report.freshnessScore} / 100
                </p>
              </div>
            )}
          </div>

          <div className="w-full overflow-hidden">
            <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full h-48 overflow-visible">
              <defs>
                <linearGradient id="freshnessFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#16a34a" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#16a34a" stopOpacity="0.01" />
                </linearGradient>
              </defs>

              {/* Horizontal Reference Grid */}
              {[0, 25, 50, 75, 100].map((val) => {
                const y = padY + ((100 - val) / 100) * plotH;
                return (
                  <g key={val}>
                    <line
                      x1={padX}
                      y1={y}
                      x2={chartW - padX}
                      y2={y}
                      stroke="#e2e8f0"
                      strokeDasharray={val === 50 ? '4 4' : undefined}
                      strokeWidth="1"
                    />
                    <text
                      x={padX - 6}
                      y={y + 3}
                      textAnchor="end"
                      className="fill-slate-400 text-[10px] font-mono"
                    >
                      {val}
                    </text>
                  </g>
                );
              })}

              {areaPath && <path d={areaPath} fill="url(#freshnessFill)" />}
              {trendCoords.length > 1 && (
                <path
                  d={linePath}
                  fill="none"
                  stroke="#16a34a"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {trendCoords.map((pt, idx) => {
                const isHovered = hoveredTrendIdx === idx;
                return (
                  <g key={pt.report.id}>
                    {isHovered && (
                      <line
                        x1={pt.x}
                        y1={padY}
                        x2={pt.x}
                        y2={padY + plotH}
                        stroke="#94a3b8"
                        strokeDasharray="3 3"
                        strokeWidth="1"
                      />
                    )}
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isHovered ? 6 : 4}
                      fill="#ffffff"
                      stroke="#16a34a"
                      strokeWidth="2.5"
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredTrendIdx(idx)}
                      onMouseLeave={() => setHoveredTrendIdx(null)}
                      onClick={() => onSelectReport(pt.report)}
                    />
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      </section>

      {/* Food Types Breakdown & Recent Inspections */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Inspected Food Types */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 space-y-5">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Inspected Food Types
            </h2>
            <p className="text-xs text-slate-500">Volume and mean freshness by produce category</p>
          </div>

          <div className="space-y-4">
            {stats.foodTypes.map((item) => {
              const widthPct = Math.round((item.count / maxCategoryCount) * 100);
              return (
                <div key={item.category} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800">{item.category}</span>
                    <span className="font-mono text-slate-500 tabular-nums">
                      {item.count} {item.count === 1 ? 'batch' : 'batches'} · Avg {item.avgFreshness}/100
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-emerald-600"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Inspection Results */}
        <div className="lg:col-span-7 overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Recent Inspection Results
              </h2>
              <p className="text-xs text-slate-500">Click any inspection row to open full report</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
            >
              View All →
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-100 text-left text-sm">
              <thead className="bg-slate-50/70 text-xs font-semibold text-slate-500">
                <tr>
                  <th scope="col" className="px-6 py-3">
                    Produce
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Grade
                  </th>
                  <th scope="col" className="px-4 py-3 text-right">
                    Freshness
                  </th>
                  <th scope="col" className="px-6 py-3 text-right">
                    Source
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {reports.slice(0, 6).map((r) => (
                  <tr
                    key={r.id}
                    onClick={() => onSelectReport(r)}
                    className="hover:bg-emerald-50/35 cursor-pointer transition-colors"
                  >
                    <td className="px-6 py-2.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={r.imageDataUrl}
                          alt={r.productName}
                          referrerPolicy="no-referrer"
                          className="h-8 w-10 rounded object-cover border border-slate-200 shrink-0"
                        />
                        <div>
                          <p className="font-medium text-slate-900 text-sm">{r.productName}</p>
                          <p className="text-[11px] font-mono text-slate-500">{r.batchCode}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-2.5 whitespace-nowrap text-xs font-semibold">
                      <span
                        className={
                          r.grade === 'A'
                            ? 'text-emerald-700'
                            : r.grade === 'B'
                              ? 'text-teal-700'
                              : r.grade === 'C'
                                ? 'text-amber-700'
                                : 'text-rose-700'
                        }
                      >
                        Grade {r.grade} · {r.gradeLabel}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-right font-mono text-xs font-semibold text-slate-900 tabular-nums">
                      {r.freshnessScore} / 100
                    </td>
                    <td className="px-6 py-2.5 text-right text-xs">
                      {r.isDemoData ? (
                        <span className="text-amber-700 font-medium">Demo</span>
                      ) : (
                        <span className="text-emerald-700 font-medium">Live AI</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
