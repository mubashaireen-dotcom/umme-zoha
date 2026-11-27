import { useMemo, useState } from 'react';
import { Download, FileSpreadsheet, Search, Trash2 } from 'lucide-react';
import type { AppSection, InspectionReport, QualityGrade } from '../types/inspection';
import { exportInspectionsCsv } from '../utils/inspectionApi';

interface HistoryViewProps {
  reports: InspectionReport[];
  onSelectReport: (report: InspectionReport) => void;
  onDeleteReport: (id: string) => void;
  onClearHistory: () => void;
  onLoadDemoDataset: () => void;
  onNavigate: (section: AppSection) => void;
}

const GRADE_TEXT_COLOR: Record<QualityGrade, string> = {
  A: 'text-emerald-700',
  B: 'text-teal-700',
  C: 'text-amber-700',
  D: 'text-rose-700',
};

export function HistoryView({
  reports,
  onSelectReport,
  onDeleteReport,
  onClearHistory,
  onLoadDemoDataset,
  onNavigate,
}: HistoryViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [gradeFilter, setGradeFilter] = useState<'ALL' | QualityGrade>('ALL');
  const [confirmClear, setConfirmClear] = useState(false);

  const filteredReports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reports.filter((r) => {
      if (gradeFilter !== 'ALL' && r.grade !== gradeFilter) return false;
      if (!q) return true;
      return (
        r.productName.toLowerCase().includes(q) ||
        r.variety.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q) ||
        r.batchCode.toLowerCase().includes(q)
      );
    });
  }, [reports, searchQuery, gradeFilter]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-slate-200 pb-6">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">
            Inspection History
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Review past produce inspections, filter by quality grade, or export records to CSV.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {reports.length > 0 && (
            <button
              type="button"
              onClick={() => exportInspectionsCsv(filteredReports)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
          )}
          <button
            type="button"
            onClick={onLoadDemoDataset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" />
            Load Demo Samples
          </button>
          {reports.length > 0 && !confirmClear && (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 cursor-pointer whitespace-nowrap"
            >
              Clear All
            </button>
          )}
          {confirmClear && (
            <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5">
              <span className="text-xs font-medium text-rose-800">Confirm clear?</span>
              <button
                type="button"
                onClick={() => {
                  onClearHistory();
                  setConfirmClear(false);
                }}
                className="text-xs font-bold text-rose-700 hover:underline cursor-pointer"
              >
                Yes, Clear
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="text-xs font-medium text-slate-600 hover:underline cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search produce, variety, batch..."
            aria-label="Search inspection history"
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          />
        </div>

        <div className="inline-flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-slate-100/80 p-1">
          {(['ALL', 'A', 'B', 'C', 'D'] as const).map((grade) => {
            const active = gradeFilter === grade;
            return (
              <button
                key={grade}
                type="button"
                onClick={() => setGradeFilter(grade)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {grade === 'ALL' ? 'All Grades' : `Grade ${grade}`}
              </button>
            );
          })}
        </div>
      </div>

      {/* Empty State or Table */}
      {reports.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-12 text-center space-y-4">
          <h2 className="font-display text-xl font-semibold text-slate-900">
            No Saved Inspections Yet
          </h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Every AI inspection you run is saved here automatically. Run your first scan or load
            clearly labeled demonstration samples to explore filtering and reporting.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('scanner')}
              className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 cursor-pointer"
            >
              Scan First Produce Item
            </button>
            <button
              type="button"
              onClick={onLoadDemoDataset}
              className="rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Load Demonstration Samples
            </button>
          </div>
        </div>
      ) : filteredReports.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center space-y-2">
          <p className="font-display text-base font-semibold text-slate-900">
            No matching inspections
          </p>
          <p className="text-sm text-slate-500">
            Try clearing your search query or switching back to All Grades.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50/80 text-xs font-semibold text-slate-600">
                <tr>
                  <th scope="col" className="px-5 py-3.5">
                    Produce Item
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Category
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Grade
                  </th>
                  <th scope="col" className="px-4 py-3.5 text-right">
                    Freshness
                  </th>
                  <th scope="col" className="px-4 py-3.5 text-right">
                    Defects
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Data Source
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Inspected
                  </th>
                  <th scope="col" className="px-5 py-3.5 text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredReports.map((report) => (
                  <tr
                    key={report.id}
                    className="hover:bg-slate-50/75 transition-colors"
                  >
                    <td className="px-5 py-3">
                      <button
                        type="button"
                        onClick={() => onSelectReport(report)}
                        className="flex items-center gap-3 text-left group cursor-pointer"
                      >
                        <img
                          src={report.imageDataUrl}
                          alt={report.productName}
                          referrerPolicy="no-referrer"
                          className="h-10 w-12 rounded-lg object-cover border border-slate-200 shrink-0"
                        />
                        <div>
                          <p className="font-semibold text-slate-900 group-hover:text-emerald-700">
                            {report.productName}
                          </p>
                          <p className="text-xs text-slate-500 font-mono">
                            {report.batchCode} · {report.variety}
                          </p>
                        </div>
                      </button>
                    </td>
                    <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                      {report.category}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={`font-semibold ${GRADE_TEXT_COLOR[report.grade]}`}>
                        Grade {report.grade} · {report.gradeLabel}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                      {report.freshnessScore} / 100
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-slate-600 tabular-nums whitespace-nowrap">
                      {report.defects.length}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-xs">
                      {report.isDemoData ? (
                        <span className="font-medium text-amber-700">Demonstration Data</span>
                      ) : (
                        <span className="font-medium text-emerald-700">AI Analysis</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500 font-mono tabular-nums whitespace-nowrap">
                      {new Date(report.inspectedAt).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => onSelectReport(report)}
                          className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
                        >
                          View Report
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteReport(report.id)}
                          aria-label={`Delete inspection ${report.batchCode}`}
                          className="rounded p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
