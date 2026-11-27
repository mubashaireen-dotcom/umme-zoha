import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  FileUp,
  RefreshCw,
  ScanLine,
  Sparkles,
  SwitchCamera,
  Upload,
} from 'lucide-react';
import { SAMPLE_PRODUCE_ITEMS } from '../data/demoData';
import type { SampleProduceItem } from '../types/inspection';

interface ScannerViewProps {
  onAnalyzeFile: (file: File | Blob | string, meta: { productHint?: string; batchCode?: string }) => Promise<void>;
  onInspectSample: (sample: SampleProduceItem) => Promise<void>;
  onLoadDemoFallback: () => void;
  isAnalyzing: boolean;
  errorState: { message: string; aiUnavailable: boolean } | null;
  onClearError: () => void;
}

type InputMode = 'upload' | 'camera';

export function ScannerView({
  onAnalyzeFile,
  onInspectSample,
  onLoadDemoFallback,
  isAnalyzing,
  errorState,
  onClearError,
}: ScannerViewProps) {
  const [mode, setMode] = useState<InputMode>('upload');
  const [isDragging, setIsDragging] = useState(false);
  const [selectedPreviewUrl, setSelectedPreviewUrl] = useState<string | null>(null);
  const [selectedBlob, setSelectedBlob] = useState<Blob | null>(null);
  const [productHint, setProductHint] = useState('');
  const [batchCode, setBatchCode] = useState('');

  // Camera state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  }, []);

  const startCamera = useCallback(
    async (preferredFacing: 'environment' | 'user') => {
      stopCamera();
      setCameraError(null);
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError('Camera capture is not supported in this browser. Please upload an image file instead.');
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: preferredFacing }, width: { ideal: 1280 }, height: { ideal: 960 } },
          audio: false,
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        setCameraActive(true);
      } catch {
        setCameraError(
          'Unable to access camera. Check browser camera permissions or switch to Photo Upload.'
        );
      }
    },
    [stopCamera]
  );

  useEffect(() => {
    if (mode === 'camera' && !selectedPreviewUrl) {
      startCamera(facingMode);
    } else {
      stopCamera();
    }
    return () => {
      stopCamera();
    };
  }, [mode, facingMode, selectedPreviewUrl, startCamera, stopCamera]);

  useEffect(() => {
    return () => {
      if (selectedPreviewUrl && selectedPreviewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(selectedPreviewUrl);
      }
    };
  }, [selectedPreviewUrl]);

  const handleFileSelection = (file: File | undefined) => {
    if (!file) return;
    onClearError();
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      alert('Please select a JPEG, PNG, or WebP image.');
      return;
    }
    if (selectedPreviewUrl && selectedPreviewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(selectedPreviewUrl);
    }
    const url = URL.createObjectURL(file);
    setSelectedPreviewUrl(url);
    setSelectedBlob(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer.files?.[0];
    handleFileSelection(dropped);
  };

  const handleCaptureFrame = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    onClearError();

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        if (selectedPreviewUrl && selectedPreviewUrl.startsWith('blob:')) {
          URL.revokeObjectURL(selectedPreviewUrl);
        }
        const url = URL.createObjectURL(blob);
        setSelectedPreviewUrl(url);
        setSelectedBlob(blob);
        stopCamera();
      },
      'image/jpeg',
      0.92
    );
  };

  const handleResetSelection = () => {
    onClearError();
    if (selectedPreviewUrl && selectedPreviewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(selectedPreviewUrl);
    }
    setSelectedPreviewUrl(null);
    setSelectedBlob(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmitInspection = async () => {
    if (!selectedBlob) return;
    await onAnalyzeFile(selectedBlob, {
      productHint: productHint.trim() || undefined,
      batchCode: batchCode.trim() || undefined,
    });
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 space-y-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-slate-200 pb-6">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">
            AI Food Quality Scanner
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 max-w-2xl">
            Upload a produce photograph or capture one directly with your camera. Our AI inspects
            color uniformity, bruising, decay, and ripeness to generate a graded quality report.
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-100/80 p-1 shrink-0 self-start">
          <button
            type="button"
            onClick={() => {
              onClearError();
              setMode('upload');
            }}
            className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'upload'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Upload className="h-3.5 w-3.5" />
            Photo Upload
          </button>
          <button
            type="button"
            onClick={() => {
              onClearError();
              setMode('camera');
            }}
            className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'camera'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Camera className="h-3.5 w-3.5" />
            Live Camera
          </button>
        </div>
      </div>

      {/* Error Alert Banner */}
      {errorState && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50/90 p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-semibold text-rose-900">
                {errorState.aiUnavailable
                  ? 'AI Image Analysis Unavailable'
                  : 'Inspection Could Not Proceed'}
              </h2>
              <p className="mt-0.5 text-sm text-rose-800">{errorState.message}</p>
            </div>
          </div>

          {errorState.aiUnavailable && (
            <button
              type="button"
              onClick={onLoadDemoFallback}
              className="inline-flex items-center gap-2 rounded-lg border border-rose-300 bg-white px-4 py-2 text-xs font-semibold text-rose-800 hover:bg-rose-100 whitespace-nowrap shrink-0 cursor-pointer"
            >
              View Demonstration Sample
            </button>
          )}
        </div>
      )}

      {/* Main Scanner Grid */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Left: Dropzone / Camera / Preview Stage */}
        <div className="lg:col-span-7">
          {selectedPreviewUrl ? (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
              <div className="relative aspect-[4/3] w-full bg-slate-100 overflow-hidden">
                <img
                  src={selectedPreviewUrl}
                  alt="Selected produce ready for AI inspection"
                  className="h-full w-full object-contain"
                />
                {isAnalyzing && (
                  <div className="absolute inset-0 bg-slate-950/35 backdrop-blur-[1px] flex flex-col items-center justify-center">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 h-20 bg-gradient-to-b from-transparent via-emerald-400/45 to-transparent border-b-2 border-emerald-400 animate-scan-sweep"
                    />
                    <div className="relative z-10 rounded-xl border border-white/25 bg-slate-900/85 px-5 py-3.5 text-center text-white shadow-lg">
                      <p className="text-sm font-semibold">Running Optical Quality Analysis</p>
                      <p className="mt-1 text-xs text-emerald-300 font-mono">
                        Mapping surface defects &amp; estimating freshness...
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between gap-4 border-t border-slate-200 bg-white px-5 py-3.5">
                <span className="text-xs text-slate-500">
                  Image ready for AI inspection · Max resolution normalized
                </span>
                <button
                  type="button"
                  disabled={isAnalyzing}
                  onClick={handleResetSelection}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 disabled:opacity-50 cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Replace Photo
                </button>
              </div>
            </div>
          ) : mode === 'upload' ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-10 text-center transition-colors duration-150 min-h-[380px] ${
                isDragging
                  ? 'border-emerald-500 bg-emerald-50/70'
                  : 'border-slate-300 bg-slate-50/60 hover:border-emerald-400 hover:bg-emerald-50/30'
              }`}
            >
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl border border-emerald-200 bg-white text-emerald-600 shadow-sm">
                <FileUp className="h-6 w-6" />
              </div>
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Drop produce photo here
              </h2>
              <p className="mt-1.5 text-sm text-slate-600 max-w-sm">
                Supports crisp close-ups of fruits, vegetables, leafy greens, or packed produce in
                JPEG, PNG, or WebP format.
              </p>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => handleFileSelection(e.target.files?.[0])}
                className="sr-only"
                id="produce-file-input"
              />
              <label
                htmlFor="produce-file-input"
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 cursor-pointer"
              >
                <Upload className="h-4 w-4" />
                Choose Image File
              </label>
              <p className="mt-3 text-xs text-slate-400">
                Tip: Bright, even lighting improves bruise and discoloration detection.
              </p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-950">
              <div className="relative aspect-[4/3] w-full flex items-center justify-center bg-slate-900">
                {cameraError ? (
                  <div className="p-8 text-center text-white max-w-sm space-y-3">
                    <Camera className="mx-auto h-8 w-8 text-slate-400" />
                    <p className="text-sm text-slate-200">{cameraError}</p>
                    <button
                      type="button"
                      onClick={() => startCamera(facingMode)}
                      className="rounded-lg border border-slate-600 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
                    >
                      Retry Camera
                    </button>
                  </div>
                ) : (
                  <video
                    ref={videoRef}
                    playsInline
                    muted
                    className="h-full w-full object-cover"
                  />
                )}
              </div>

              <div className="flex items-center justify-between gap-4 bg-white px-5 py-3.5 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() =>
                    setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'))
                  }
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <SwitchCamera className="h-4 w-4" />
                  Flip Camera
                </button>

                <button
                  type="button"
                  disabled={!cameraActive}
                  onClick={handleCaptureFrame}
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-40 cursor-pointer"
                >
                  <Camera className="h-4 w-4" />
                  Capture Photo
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right: Inspection Parameters & Submit */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl border border-slate-200/80 glass-surface p-6 space-y-5 shadow-sm">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Inspection Metadata
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Optional context helps label reports in your batch history.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="product-hint"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Produce Name or Variety (Optional)
                </label>
                <input
                  id="product-hint"
                  type="text"
                  maxLength={80}
                  value={productHint}
                  onChange={(e) => setProductHint(e.target.value)}
                  placeholder="e.g., Organic Gala Apples, Roma Tomatoes"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>

              <div>
                <label
                  htmlFor="batch-code"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Lot / Batch Identifier (Optional)
                </label>
                <input
                  id="batch-code"
                  type="text"
                  maxLength={32}
                  value={batchCode}
                  onChange={(e) => setBatchCode(e.target.value)}
                  placeholder="Auto-generated if left blank"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-mono text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            </div>

            <button
              type="button"
              disabled={!selectedBlob || isAnalyzing}
              onClick={handleSubmitInspection}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed cursor-pointer"
            >
              <ScanLine className="h-4 w-4" />
              {isAnalyzing ? 'Inspecting Produce...' : 'Analyze Quality & Grade'}
            </button>

            <p className="text-xs text-slate-500 leading-relaxed">
              Visual grading provides an automated estimate of surface freshness and visible defects.
              It does not verify internal firmness or microbiological safety.
            </p>
          </div>

          {/* Quick Demo Samples Launcher */}
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-semibold text-slate-900">
                Quick-Test Studio Samples
              </h3>
              <span className="text-xs text-slate-500">Real AI Scan</span>
            </div>

            <div className="space-y-2.5">
              {SAMPLE_PRODUCE_ITEMS.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  disabled={isAnalyzing}
                  onClick={() => onInspectSample(sample)}
                  className="flex w-full items-center gap-3.5 rounded-xl border border-slate-200 bg-white p-2.5 text-left transition-colors hover:border-emerald-400 hover:bg-emerald-50/30 disabled:opacity-50 cursor-pointer"
                >
                  <img
                    src={sample.imageUrl}
                    alt={sample.title}
                    referrerPolicy="no-referrer"
                    className="h-12 w-16 rounded-lg object-cover shrink-0 border border-slate-100"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-900 truncate">{sample.title}</p>
                    <p className="text-xs text-slate-500 truncate">{sample.expectedCondition}</p>
                  </div>
                  <Sparkles className="h-4 w-4 text-emerald-600 shrink-0 mr-1" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
