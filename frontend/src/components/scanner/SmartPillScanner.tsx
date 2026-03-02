import { useState, useRef } from 'react';
import { ArrowLeft, Camera, Upload, Loader2, RotateCcw, Check, Image as ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useCamera } from '../../camera/useCamera';
import { detectTablets } from '../../services/imageProcessingService';

interface SmartPillScannerProps {
  onBack: () => void;
  onConfirm: (data: { name?: string; totalTablets?: number }) => void;
}

type ScannerState = 'camera' | 'processing' | 'confirmed';

export default function SmartPillScanner({ onBack, onConfirm }: SmartPillScannerProps) {
  const [scannerState, setScannerState] = useState<ScannerState>('camera');
  const [capturedImageUrl, setCapturedImageUrl] = useState<string | null>(null);
  const [detectedCount, setDetectedCount] = useState<number>(0);
  const [detectedName, setDetectedName] = useState<string>('');
  const [editCount, setEditCount] = useState<string>('');
  const [editName, setEditName] = useState<string>('');
  const [error, setError] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    isActive,
    isLoading: cameraLoading,
    error: cameraError,
    startCamera,
    stopCamera,
    capturePhoto,
    videoRef,
    canvasRef,
  } = useCamera({ facingMode: 'environment', quality: 0.9, format: 'image/jpeg' });

  const processImage = async (file: File) => {
    setScannerState('processing');
    setError('');
    try {
      const url = URL.createObjectURL(file);
      setCapturedImageUrl(url);
      const result = await detectTablets(file);
      setDetectedCount(result.tabletCount);
      setDetectedName(result.medicineName);
      setEditCount(String(result.tabletCount));
      setEditName(result.medicineName);
      setScannerState('confirmed');
    } catch {
      setError('Failed to process image. Please try again.');
      setScannerState('camera');
    }
  };

  const handleCapture = async () => {
    const file = await capturePhoto();
    if (file) {
      await stopCamera();
      await processImage(file);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await processImage(file);
    }
    // Reset input
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleRetake = () => {
    if (capturedImageUrl) {
      URL.revokeObjectURL(capturedImageUrl);
      setCapturedImageUrl(null);
    }
    setScannerState('camera');
    setError('');
  };

  const handleConfirm = () => {
    const count = parseInt(editCount);
    onConfirm({
      name: editName.trim() || undefined,
      totalTablets: isNaN(count) || count <= 0 ? undefined : count,
    });
  };

  return (
    <div className="flex flex-col min-h-full pb-8 page-transition">
      {/* Header */}
      <div className="flex items-center gap-3 px-5 pt-6 pb-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={onBack}
          className="w-10 h-10 rounded-2xl"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Smart Pill Scanner</h1>
          <p className="text-sm text-muted-foreground">Detect tablets automatically</p>
        </div>
      </div>

      {scannerState === 'camera' && (
        <div className="px-5 flex flex-col gap-4">
          {/* Camera preview */}
          <div
            className="relative w-full rounded-3xl overflow-hidden bg-black"
            style={{ aspectRatio: '4/3', minHeight: '240px' }}
          >
            <video
              ref={videoRef}
              className="w-full h-full object-cover"
              playsInline
              muted
              autoPlay
            />
            <canvas ref={canvasRef} className="hidden" />

            {!isActive && !cameraLoading && !cameraError && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/60">
                <Camera className="w-12 h-12 text-white/60" />
                <p className="text-white/80 text-base font-medium">Camera not started</p>
              </div>
            )}

            {cameraLoading && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/60">
                <Loader2 className="w-10 h-10 text-white animate-spin" />
              </div>
            )}

            {cameraError && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/70 px-6 text-center">
                <Camera className="w-10 h-10 text-white/50 mb-1" />
                <p className="text-white font-semibold text-base">{cameraError.message}</p>
                <p className="text-white/60 text-sm">Use the Gallery button to upload an image instead</p>
              </div>
            )}

            {/* Overlay guide */}
            {isActive && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-48 h-48 border-2 border-white/50 rounded-3xl" />
              </div>
            )}
          </div>

          {error && (
            <div className="bg-danger/10 border border-danger/20 rounded-xl p-3 text-danger text-sm">
              {error}
            </div>
          )}

          {/* Camera controls */}
          <div className="flex gap-3">
            {!isActive ? (
              <Button
                onClick={startCamera}
                disabled={cameraLoading}
                className="flex-1 h-12 rounded-2xl bg-mint hover:bg-mint/90 text-white font-semibold text-base"
              >
                {cameraLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <><Camera className="w-5 h-5 mr-2" /> Start Camera</>
                )}
              </Button>
            ) : (
              <Button
                onClick={handleCapture}
                disabled={cameraLoading}
                className="flex-1 h-14 rounded-2xl bg-mint hover:bg-mint/90 text-white font-bold text-lg"
              >
                <Camera className="w-6 h-6 mr-2" /> Capture
              </Button>
            )}

            <Button
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              className="h-12 px-4 rounded-2xl border-2 font-semibold"
            >
              <Upload className="w-5 h-5 mr-2" /> Gallery
            </Button>
          </div>

          <div className="bg-sky-light dark:bg-sky/10 rounded-2xl p-4">
            <div className="flex items-start gap-2">
              <ImageIcon className="w-5 h-5 text-sky flex-shrink-0 mt-0.5" />
              <p className="text-sm text-foreground/80">
                Point the camera at a medicine strip and capture. The scanner will count visible
                tablets and try to read the medicine name.
              </p>
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileUpload}
          />
        </div>
      )}

      {scannerState === 'processing' && (
        <div className="flex-1 flex flex-col items-center justify-center gap-6 px-5 py-20">
          <div className="w-24 h-24 rounded-full bg-mint-light dark:bg-mint/20 flex items-center justify-center">
            <Loader2 className="w-12 h-12 text-mint animate-spin" />
          </div>
          <div className="text-center">
            <p className="font-display text-xl font-bold text-foreground">Analyzing image...</p>
            <p className="text-muted-foreground text-base mt-1">Detecting tablets and reading text</p>
          </div>
        </div>
      )}

      {scannerState === 'confirmed' && (
        <div className="px-5 flex flex-col gap-5">
          {/* Captured image */}
          {capturedImageUrl && (
            <div
              className="w-full rounded-3xl overflow-hidden"
              style={{ aspectRatio: '4/3', maxHeight: '240px' }}
            >
              <img src={capturedImageUrl} alt="Captured" className="w-full h-full object-cover" />
            </div>
          )}

          {/* Detection results banner */}
          <div className="bg-mint-light dark:bg-mint/10 rounded-2xl p-4">
            <p className="font-display font-bold text-lg text-foreground mb-1">Scan Results</p>
            <p className="text-sm text-muted-foreground">
              Review and edit the detected values before saving.
            </p>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-base font-semibold">
                Detected Tablet Count
                {detectedCount > 0 && (
                  <span className="ml-2 text-xs bg-mint-light text-mint px-2 py-0.5 rounded-full font-bold">
                    Auto-detected: {detectedCount}
                  </span>
                )}
              </Label>
              <Input
                type="number"
                value={editCount}
                onChange={e => setEditCount(e.target.value)}
                className="h-12 text-base rounded-xl"
                min="1"
                placeholder="Enter tablet count"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-base font-semibold">
                Medicine Name
                {detectedName && (
                  <span className="ml-2 text-xs bg-lavender-light text-lavender px-2 py-0.5 rounded-full font-bold">
                    From image
                  </span>
                )}
              </Label>
              <Input
                type="text"
                value={editName}
                onChange={e => setEditName(e.target.value)}
                className="h-12 text-base rounded-xl"
                placeholder="Enter medicine name"
              />
            </div>
          </div>

          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={handleRetake}
              className="flex-1 h-12 rounded-2xl border-2 font-semibold text-base"
            >
              <RotateCcw className="w-4 h-4 mr-2" /> Retake
            </Button>
            <Button
              onClick={handleConfirm}
              className="flex-1 h-12 rounded-2xl bg-mint hover:bg-mint/90 text-white font-bold text-base"
            >
              <Check className="w-5 h-5 mr-2" /> Confirm
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
