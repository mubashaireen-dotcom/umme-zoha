import { useState } from 'react';
import { ArrowRight, Camera, CheckCircle2, Leaf, ScanSearch, ShieldAlert } from 'lucide-react';
import { HERO_IMAGE_URL, SAMPLE_PRODUCE_ITEMS } from '../data/demoData';
import type { AppSection, SampleProduceItem } from '../types/inspection';

interface HomeViewProps {
  onNavigate: (section: AppSection) => void;
  onInspectSample: (sample: SampleProduceItem) => void;
  isScanningSampleId: string | null;
  totalInspections: number;
}

const GRADING_STANDARDS = [
  {
    grade: 'Grade A',
    tier: 'Premium',
    range: '85 – 100',
    criteria: 'Uniform color, firm surface geometry, intact stems, zero visible bruising or decay.',
    routing: 'Direct fresh retail display and long-haul cold storage.',
    accentClass: 'text-emerald-700',
    borderClass: 'border-emerald-200',
    surfaceClass: 'bg-emerald-50/70',
  },
  {
    grade: 'Grade B',
    tier: 'Good',
    range: '68 – 84',
    criteria: 'Minor cosmetic marks or slight ripeness variation without structural compromise.',
    routing: 'Standard grocery distribution with normal rotation.',
    accentClass: 'text-teal-700',
    borderClass: 'border-teal-200',
    surfaceClass: 'bg-teal-50/60',
  },
  {
    grade: 'Grade C',
    tier: 'Average',
    range: '45 – 67',
    criteria: 'Moderate bruising, sugar spotting, or early wilting reducing shelf window.',
    routing: 'Priority markdown, culinary prep, or juice processing.',
    accentClass: 'text-amber-700',
    borderClass: 'border-amber-200',
    surfaceClass: 'bg-amber-50/60',
  },
  {
    grade: 'Grade D',
    tier: 'Rejected',
    range: '0 – 44',
    criteria: 'Visible mold, deep skin splits, soft rot, or advanced tissue breakdown.',
    routing: 'Immediate culling and organic compost / feed diversion.',
    accentClass: 'text-rose-700',
    borderClass: 'border-rose-200',
    surfaceClass: 'bg-rose-50/60',
  },
];

export function HomeView({
  onNavigate,
  onInspectSample,
  isScanningSampleId,
  totalInspections,
}: HomeViewProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14 space-y-16">
      {/* Hero Split Section */}
      <section className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-between rounded-2xl border border-slate-200/80 glass-surface p-7 sm:p-10 shadow-sm">
          <div className="space-y-5">
            <p className="text-xs font-medium tracking-wide text-emerald-700">
              Smart Agriculture · Automated Produce Quality Assurance
            </p>
            <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-slate-900 leading-[1.12] [text-wrap:balance]">
              Visual food inspection that grades freshness and catches defects in seconds
            </h1>
            <p className="text-base text-slate-600 leading-relaxed max-w-xl">
              Upload or capture a photo of fruits, vegetables, or agricultural produce. FoodGrade AI
              maps surface blemishes, estimates freshness out of 100, assigns an A–D quality grade,
              and recommends cold-chain storage to cut post-harvest waste.
            </p>
          </div>

          <div className="mt-8 space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('scanner')}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-emerald-700 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
              >
                <Camera className="h-4 w-4" />
                Open AI Scanner
              </button>
              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition-colors duration-150 hover:bg-slate-50 hover:text-slate-900 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
              >
                View Quality Dashboard
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-slate-200/80 pt-4 text-xs text-slate-500">
              <span>Grade A–D Classification</span>
              <span aria-hidden="true">·</span>
              <span>Bounding Defect Markers</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-slate-700">
                {totalInspections} Stored {totalInspections === 1 ? 'Inspection' : 'Inspections'}
              </span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 relative overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-50 min-h-[300px] lg:min-h-0">
          {!heroImgFailed ? (
            <img
              src={HERO_IMAGE_URL}
              alt="Fresh organic apples, vine tomatoes, avocados, and spinach prepared on a clean inspection surface"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-emerald-50 to-slate-100 p-8 text-center">
              <Leaf className="h-10 w-10 text-emerald-600 mb-3" />
              <p className="font-display text-base font-semibold text-slate-800">
                Agricultural Optical Inspection Surface
              </p>
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/75 via-slate-950/35 to-transparent p-6 text-white">
            <p className="text-xs font-medium text-emerald-200">
              Optical Surface Screening · Estimated Visual Grading
            </p>
            <p className="mt-1 text-sm text-white/95">
              Detects bruising, discoloration, skin cracking, and ripeness stage from a single frame.
            </p>
          </div>
        </div>
      </section>

      {/* 4-Column Capability Strip */}
      <section aria-label="Core inspection capabilities" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200/80 glass-subtle p-5">
          <ScanSearch className="h-5 w-5 text-emerald-600 mb-3" />
          <h2 className="font-display text-base font-semibold text-slate-900">
            Defect Pinpointing
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
            Overlays numbered coordinate boxes directly onto detected bruises, splits, and mold spots.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200/80 glass-subtle p-5">
          <CheckCircle2 className="h-5 w-5 text-emerald-600 mb-3" />
          <h2 className="font-display text-base font-semibold text-slate-900">
            0–100 Freshness Index
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
            Scores visible skin tension, color uniformity, and ripeness with clear explanatory notes.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200/80 glass-subtle p-5">
          <Leaf className="h-5 w-5 text-emerald-600 mb-3" />
          <h2 className="font-display text-base font-semibold text-slate-900">
            Waste-Saving Routing
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
            Matches each grade to retail display, quick culinary processing, or organic diversion.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200/80 glass-subtle p-5">
          <ShieldAlert className="h-5 w-5 text-emerald-600 mb-3" />
          <h2 className="font-display text-base font-semibold text-slate-900">
            Cold-Chain Guidance
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
            Specifies target temperature, relative humidity, ethylene caution, and shelf-life window.
          </p>
        </div>
      </section>

      {/* Interactive Live Sample Produce Gallery */}
      <section className="space-y-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between border-b border-slate-200 pb-4">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
              Try Live AI Inspection on Sample Produce
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Select a studio sample below to send the real image through the AI vision grading pipeline.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('scanner')}
            className="text-sm font-semibold text-emerald-700 hover:text-emerald-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Or upload your own photo →
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {SAMPLE_PRODUCE_ITEMS.map((sample) => {
            const isBusy = isScanningSampleId === sample.id;
            return (
              <div
                key={sample.id}
                className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-shadow duration-150 hover:shadow-md"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-slate-50 border-b border-slate-100">
                  <img
                    src={sample.imageUrl}
                    alt={sample.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <span>{sample.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{sample.expectedCondition}</span>
                    </div>
                    <h3 className="mt-1.5 font-display text-lg font-semibold text-slate-900">
                      {sample.title}
                    </h3>
                    <p className="mt-1 text-sm text-slate-600">{sample.subtitle}</p>
                  </div>
                  <button
                    type="button"
                    disabled={isScanningSampleId !== null}
                    onClick={() => onInspectSample(sample)}
                    className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg border border-emerald-600 bg-emerald-50/50 px-4 py-2.5 text-sm font-semibold text-emerald-700 transition-colors duration-150 hover:bg-emerald-600 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {isBusy ? 'Analyzing with AI...' : 'Run Live AI Scan'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Automated Food Grading Rubric */}
      <section className="space-y-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
              Standardized Grade A–D Rubric
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Consistent classification criteria calibrated for optical post-harvest inspection.
            </p>
          </div>
          <p className="text-xs text-slate-500 max-w-md">
            Note: Image-based grading is a visual surface estimate and does not replace physical
            firmness, Brix sugar, or laboratory microbial testing.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {GRADING_STANDARDS.map((item) => (
            <div
              key={item.grade}
              className={`rounded-xl border ${item.borderClass} ${item.surfaceClass} p-5 flex flex-col justify-between`}
            >
              <div>
                <div className="flex items-baseline justify-between">
                  <span className={`font-display text-lg font-bold ${item.accentClass}`}>
                    {item.grade} · {item.tier}
                  </span>
                  <span className="font-mono text-xs font-medium text-slate-600 tabular-nums">
                    {item.range}
                  </span>
                </div>
                <p className="mt-2.5 text-sm text-slate-700 leading-relaxed">{item.criteria}</p>
              </div>
              <p className="mt-4 border-t border-slate-200/70 pt-3 text-xs text-slate-600">
                Action: {item.routing}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
