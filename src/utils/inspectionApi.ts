import type { InspectionReport } from '../types/inspection';

const STORAGE_KEY = 'foodgrade_ai_inspections_v1';

export class InspectionApiError extends Error {
  aiUnavailable: boolean;
  code: string;

  constructor(message: string, aiUnavailable: boolean, code: string) {
    super(message);
    this.name = 'InspectionApiError';
    this.aiUnavailable = aiUnavailable;
    this.code = code;
  }
}

export async function prepareImageForInspection(
  source: File | Blob | string
): Promise<{ base64: string; mimeType: 'image/jpeg' | 'image/png' | 'image/webp'; dataUrl: string }> {
  let objectUrl: string | null = null;
  let imgSrc: string;

  if (typeof source === 'string') {
    imgSrc = source;
  } else {
    objectUrl = URL.createObjectURL(source);
    imgSrc = objectUrl;
  }

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.crossOrigin = 'anonymous';
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Failed to load image for inspection.'));
      image.src = imgSrc;
    });

    const maxDim = 1280;
    let width = img.naturalWidth || img.width;
    let height = img.naturalHeight || img.height;

    if (width > maxDim || height > maxDim) {
      const ratio = Math.min(maxDim / width, maxDim / height);
      width = Math.round(width * ratio);
      height = Math.round(height * ratio);
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Browser canvas context is unavailable.');
    }
    ctx.drawImage(img, 0, 0, width, height);

    const mimeType: 'image/jpeg' = 'image/jpeg';
    const dataUrl = canvas.toDataURL(mimeType, 0.88);
    const base64 = dataUrl.split(',')[1] || '';

    return { base64, mimeType, dataUrl };
  } finally {
    if (objectUrl) {
      URL.revokeObjectURL(objectUrl);
    }
  }
}

export async function runAiInspection(params: {
  imageBase64: string;
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  dataUrl: string;
  productHint?: string;
  batchCode?: string;
}): Promise<InspectionReport> {
  const response = await fetch('/api/inspect', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      imageBase64: params.imageBase64,
      mimeType: params.mimeType,
      productHint: params.productHint,
      batchCode: params.batchCode,
    }),
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new InspectionApiError(
      payload.error || 'AI inspection request failed.',
      Boolean(payload.aiUnavailable),
      payload.code || 'REQUEST_FAILED'
    );
  }

  return {
    ...payload.report,
    imageDataUrl: params.dataUrl,
    isDemoData: false,
  } as InspectionReport;
}

export function loadStoredInspections(): InspectionReport[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveStoredInspections(reports: InspectionReport[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reports.slice(0, 50)));
  } catch {
    // If quota is exceeded due to large images, trim oldest records and retry
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(reports.slice(0, 15)));
    } catch {
      // Ignore storage failure cleanly
    }
  }
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  const safe = /^[=+\-@]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function exportInspectionsCsv(reports: InspectionReport[]): void {
  const headers = [
    'Batch Code',
    'Product Name',
    'Variety',
    'Category',
    'Grade',
    'Grade Label',
    'Freshness Score',
    'Ripeness Stage',
    'Defect Count',
    'Storage Temp',
    'Shelf Life',
    'Source Type',
    'Inspection Date',
  ];

  const rows = reports.map((r) => [
    r.batchCode,
    r.productName,
    r.variety,
    r.category,
    `Grade ${r.grade}`,
    r.gradeLabel,
    r.freshnessScore,
    r.ripenessStage,
    r.defects.length,
    r.storageConditions.temperatureRange,
    r.storageConditions.shelfLifeEstimate,
    r.isDemoData ? 'Demonstration Data' : 'AI Analysis',
    r.inspectedAt,
  ]);

  const csvContent = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `foodgrade-ai-inspections-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
