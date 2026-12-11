import { useEffect, useRef, useState } from 'react';
import { BrowserMultiFormatReader } from '@zxing/browser';
import { Camera, CameraOff, Keyboard, Search, X } from 'lucide-react';

const SAMPLE_BARCODES = [
  { code: '3017620422003', label: 'Nutella 400g' },
  { code: '5449000000996', label: 'Coca-Cola 330ml' },
  { code: '8901725121235', label: 'Amul Milk 1L' },
];

export default function BarcodeScannerModal({ isOpen, onClose, onDetected }) {
  const videoRef = useRef(null);
  const controlsRef = useRef(null);

  const [devices, setDevices] = useState([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState('');
  const [cameraError, setCameraError] = useState('');
  const [scanning, setScanning] = useState(false);
  const [manualCode, setManualCode] = useState('');

  const stopCamera = () => {
    if (controlsRef.current) {
      try {
        controlsRef.current.stop();
      } catch {
        // Ignore stop errors if already stopped
      }
      controlsRef.current = null;
    }
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
    setScanning(false);
  };

  useEffect(() => {
    if (!isOpen) {
      stopCamera();
      return;
    }

    let cancelled = false;
    const reader = new BrowserMultiFormatReader();

    const startScanner = async () => {
      setCameraError('');
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          setCameraError(
            'Camera access is unavailable in this browser context. You can enter a barcode manually below.'
          );
          return;
        }

        const videoDevices = await BrowserMultiFormatReader.listVideoInputDevices();
        if (cancelled) return;

        setDevices(videoDevices);
        const deviceToUse = selectedDeviceId || videoDevices[0]?.deviceId;
        if (!deviceToUse) {
          setCameraError('No camera device was detected. Please enter the barcode number manually below.');
          return;
        }

        if (!selectedDeviceId && videoDevices[0]?.deviceId) {
          setSelectedDeviceId(videoDevices[0].deviceId);
        }

        setScanning(true);
        const controls = await reader.decodeFromVideoDevice(
          deviceToUse,
          videoRef.current,
          (result, error) => {
            if (result && !cancelled) {
              const code = result.getText();
              stopCamera();
              onDetected(code);
            }
            // NotFoundException fires on every frame without a barcode — ignore silently
            if (error && error.name !== 'NotFoundException') {
              // Ignore transient frame decode errors
            }
          }
        );

        if (cancelled) {
          controls.stop();
        } else {
          controlsRef.current = controls;
        }
      } catch (err) {
        if (!cancelled) {
          setScanning(false);
          setCameraError(
            err?.message?.includes('Permission') || err?.name === 'NotAllowedError'
              ? 'Camera permission was denied. Enable camera access or enter the barcode manually below.'
              : 'Unable to start camera scanner. Enter the barcode manually below.'
          );
        }
      }
    };

    startScanner();

    return () => {
      cancelled = true;
      stopCamera();
    };
  }, [isOpen, selectedDeviceId]);

  if (!isOpen) return null;

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (!manualCode.trim()) return;
    stopCamera();
    onDetected(manualCode.trim());
    setManualCode('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Camera className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">ZXing Barcode Scanner</h3>
              <p className="text-xs text-slate-500">Point camera at a product barcode or enter manually</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Camera Viewport */}
        <div className="space-y-4 p-6">
          {devices.length > 1 && (
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600">Camera Source</label>
              <select
                value={selectedDeviceId}
                onChange={(e) => setSelectedDeviceId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 focus:border-emerald-500 focus:bg-white focus:outline-none"
              >
                {devices.map((d, idx) => (
                  <option key={d.deviceId} value={d.deviceId}>
                    {d.label || `Camera ${idx + 1}`}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-950">
            <video
              ref={videoRef}
              className={`h-full w-full object-cover ${cameraError ? 'hidden' : 'block'}`}
              muted
              playsInline
            />
            {!cameraError && scanning && (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <div className="h-36 w-64 rounded-xl border-2 border-emerald-400/90 shadow-[0_0_0_9999px_rgba(15,23,42,0.35)]">
                  <div className="mt-16 h-0.5 w-full animate-pulse bg-emerald-400" />
                </div>
              </div>
            )}
            {cameraError && (
              <div className="flex flex-col items-center justify-center px-6 text-center text-slate-300">
                <CameraOff className="mb-2.5 h-8 w-8 text-slate-400" />
                <p className="text-sm font-medium text-slate-200">Camera Unavailable</p>
                <p className="mt-1 text-xs text-slate-400">{cameraError}</p>
              </div>
            )}
          </div>

          {/* Manual Barcode Input */}
          <form onSubmit={handleManualSubmit} className="space-y-2.5">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
              <Keyboard className="h-3.5 w-3.5 text-emerald-600" />
              Enter Barcode Manually
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={manualCode}
                onChange={(e) => setManualCode(e.target.value)}
                placeholder="e.g. 3017620422003"
                className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
              >
                <Search className="h-4 w-4" />
                Lookup
              </button>
            </div>
          </form>

          {/* Quick Demo Barcodes */}
          <div className="rounded-xl bg-slate-50 p-3">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Quick Test Barcodes
            </p>
            <div className="flex flex-wrap gap-1.5">
              {SAMPLE_BARCODES.map((sample) => (
                <button
                  key={sample.code}
                  type="button"
                  onClick={() => {
                    stopCamera();
                    onDetected(sample.code);
                  }}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700"
                >
                  {sample.label} ({sample.code})
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
