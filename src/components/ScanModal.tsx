import React, { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import jsQR from 'jsqr';
import { Camera, X, CheckCircle, Sparkles, AlertCircle, RefreshCw, KeyRound, VideoOff } from 'lucide-react';
import type { ArtisanProduct } from '../types';
import { CraftImage } from './CraftImage';

interface ScanModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: ArtisanProduct[];
  onSelectProduct: (product: ArtisanProduct) => void;
  onScanPassportId?: (passportId: string) => Promise<boolean> | boolean | Promise<void> | void;
  language: 'en' | 'hi';
}

export const ScanModal: React.FC<ScanModalProps> = ({
  isOpen,
  onClose,
  products,
  onSelectProduct,
  onScanPassportId,
  language,
}) => {
  // Mode: 'camera' | 'sample' | 'manual'
  const [scanMode, setScanMode] = useState<'camera' | 'sample' | 'manual'>('camera');
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [decodedData, setDecodedData] = useState<string | null>(null);
  const [manualInput, setManualInput] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  // Sample simulation state
  const [selectedTarget, setSelectedTarget] = useState<ArtisanProduct>(products[0]);
  const [simulatedProgress, setSimulatedProgress] = useState(0);
  const [isSimulating, setIsSimulating] = useState(true);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const hasScannedRef = useRef(false);

  // Stop camera tracks helper
  const stopCameraStream = useCallback(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  }, []);

  // Process decoded QR text / URL
  const handleDecodedPassport = useCallback(
    (scannedText: string) => {
      if (hasScannedRef.current) return;
      hasScannedRef.current = true;
      setDecodedData(scannedText);
      stopCameraStream();

      // Extract Passport ID from URL or raw text (e.g. KS-VNS-2026-001)
      let matchedId = scannedText.trim();
      const match = scannedText.match(/(KS-[A-Z0-9]+-\d{4}-\d+)/i);
      if (match) {
        matchedId = match[1].toUpperCase();
      } else {
        const hashMatch = scannedText.match(/#(?:\/|)verify\/([A-Z0-9-]+)/i);
        if (hashMatch) {
          matchedId = hashMatch[1].toUpperCase();
        }
      }

      // Check if product exists in loaded list
      const found = products.find((p) => p.id.toUpperCase() === matchedId.toUpperCase());

      setTimeout(async () => {
        setIsSearching(true);
        if (onScanPassportId) {
          const success = await onScanPassportId(matchedId);
          setIsSearching(false);
          if (success !== false) {
            onClose();
          } else {
            setSearchError(`Passport "${matchedId}" was not found in the PostgreSQL database.`);
            hasScannedRef.current = false;
          }
        } else if (found) {
          onSelectProduct(found);
          setIsSearching(false);
          onClose();
        } else {
          setIsSearching(false);
          setSearchError(`Passport "${matchedId}" was not found.`);
          hasScannedRef.current = false;
        }
      }, 700);
    },
    [products, onSelectProduct, onScanPassportId, onClose, stopCameraStream]
  );

  // QR Scanning Loop using jsQR
  const scanQrFrame = useCallback(() => {
    if (!videoRef.current || !canvasRef.current || hasScannedRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (video.readyState === video.HAVE_ENOUGH_DATA) {
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (ctx) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height, {
          inversionAttempts: 'dontInvert',
        });

        if (code && code.data) {
          handleDecodedPassport(code.data);
          return;
        }
      }
    }

    animationFrameRef.current = requestAnimationFrame(scanQrFrame);
  }, [handleDecodedPassport]);

  // Start real camera stream
  const startCamera = useCallback(async () => {
    setCameraError(null);
    hasScannedRef.current = false;
    setDecodedData(null);

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      setCameraError('Camera API (getUserMedia) not supported in this browser or insecure context.');
      setScanMode('sample');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });

      streamRef.current = stream;
      setCameraActive(true);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.setAttribute('playsinline', 'true');
        await videoRef.current.play();
        animationFrameRef.current = requestAnimationFrame(scanQrFrame);
      }
    } catch (err: any) {
      console.warn('Camera access denied or unavailable:', err);
      setCameraError(
        err.name === 'NotAllowedError'
          ? 'Camera permission denied by user. Switched to offline sample mode.'
          : 'Hardware camera unavailable. Switched to sample verification mode.'
      );
      setCameraActive(false);
      setScanMode('sample');
    }
  }, [scanQrFrame]);

  // Lifecycle when modal opens/closes
  useEffect(() => {
    if (!isOpen) {
      stopCameraStream();
      setDecodedData(null);
      hasScannedRef.current = false;
      setSearchError(null);
      setIsSearching(false);
      return;
    }

    setSearchError(null);
    setIsSearching(false);
    setManualInput('');
    // Default to camera mode on open
    setScanMode('camera');
    startCamera();

    // Escape listener
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      stopCameraStream();
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose, startCamera, stopCameraStream]);

  // Clean up on component unmount
  useEffect(() => {
    return () => {
      stopCameraStream();
    };
  }, [stopCameraStream]);

  // Simulated scan progress when in sample mode
  useEffect(() => {
    if (scanMode !== 'sample' || !isOpen) return;

    setIsSimulating(true);
    setSimulatedProgress(0);

    const interval = setInterval(() => {
      setSimulatedProgress((prev) => {
        const next = prev + 15;
        if (next >= 100) {
          clearInterval(interval);
          setIsSimulating(false);
          return 100;
        }
        return next;
      });
    }, 140);

    return () => clearInterval(interval);
  }, [scanMode, selectedTarget, isOpen]);

  if (!isOpen) return null;

  const handleConfirmSampleScan = () => {
    onSelectProduct(selectedTarget);
    onClose();
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const query = manualInput.trim().toUpperCase();
    if (!query) return;

    setIsSearching(true);
    setSearchError(null);

    try {
      if (onScanPassportId) {
        const success = await onScanPassportId(query);
        setIsSearching(false);
        if (success !== false) {
          onClose();
          return;
        } else {
          setSearchError(`Passport "${query}" was not found in the Supabase PostgreSQL ledger or local registry.`);
          return;
        }
      }

      const found = products.find((p) => p.id.toUpperCase() === query);
      if (found) {
        onSelectProduct(found);
        setIsSearching(false);
        onClose();
      } else {
        setIsSearching(false);
        setSearchError(`Passport "${query}" was not found in the local registry.`);
      }
    } catch (err: any) {
      setIsSearching(false);
      setSearchError(err?.message || 'Search error');
    }
  };

  const modalContent = (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[9999] w-screen h-screen flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto animate-fade-in"
      style={{ margin: 0 }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg bg-[#151922] border border-[#2A2F3D] rounded-2xl p-5 sm:p-6 shadow-2xl overflow-y-auto max-h-[92vh] my-auto"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 text-slate-400 hover:text-slate-100 bg-[#0B0D12] rounded-lg border border-[#2A2F3D] transition-colors"
          title="Close (Esc)"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-center gap-2.5 mb-3.5 pr-10">
          <div className="p-2 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400 shrink-0">
            <Camera className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-100 font-heritage leading-tight">
              {language === 'en'
                ? 'Camera QR Scanner & Hologram Verification'
                : 'कैमरा क्यूआर स्कैनर एवं होलोग्राम सत्यापन'}
            </h3>
            <p className="text-[11px] sm:text-xs text-slate-400 mt-0.5 line-clamp-1">
              {cameraActive
                ? 'Live WebRTC Video Stream Active (Standard QR Code Decoder)'
                : 'Offline Sample Specimen Verification Mode'}
            </p>
          </div>
        </div>

        {/* Mode Selector Tabs */}
        <div className="flex rounded-xl bg-[#0B0D12] p-1 border border-[#2A2F3D] mb-3 text-xs font-mono">
          <button
            onClick={() => {
              setScanMode('camera');
              startCamera();
            }}
            className={`flex-1 py-1.5 rounded-lg font-semibold transition-all flex items-center justify-center gap-1.5 ${
              scanMode === 'camera'
                ? 'bg-amber-500 text-black shadow font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Live Camera</span>
          </button>

          <button
            onClick={() => {
              stopCameraStream();
              setScanMode('sample');
            }}
            className={`flex-1 py-1.5 rounded-lg font-semibold transition-all flex items-center justify-center gap-1.5 ${
              scanMode === 'sample'
                ? 'bg-amber-500 text-black shadow font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Demo Sample</span>
          </button>

          <button
            onClick={() => {
              stopCameraStream();
              setScanMode('manual');
            }}
            className={`flex-1 py-1.5 rounded-lg font-semibold transition-all flex items-center justify-center gap-1.5 ${
              scanMode === 'manual'
                ? 'bg-amber-500 text-black shadow font-bold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Manual ID</span>
          </button>
        </div>

        {/* Hidden Canvas for QR frame analysis */}
        <canvas ref={canvasRef} style={{ display: 'none' }} />

        {/* VIEW 1: Live WebRTC Camera Stream */}
        {scanMode === 'camera' && (
          <div className="relative w-full h-56 sm:h-64 bg-[#0B0D12] rounded-xl border border-amber-500/30 overflow-hidden flex items-center justify-center">
            {cameraActive ? (
              <>
                <video
                  ref={videoRef}
                  className="w-full h-full object-cover"
                  autoPlay
                  playsInline
                  muted
                />
                {/* Laser scan line */}
                <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-amber-400 to-transparent laser-beam shadow-[0_0_15px_#F59E0B] z-20 pointer-events-none" />

                {/* Reticle brackets */}
                <div className="absolute inset-8 border border-amber-500/40 pointer-events-none rounded-lg flex flex-col justify-between p-2">
                  <div className="flex justify-between">
                    <div className="w-6 h-6 border-t-2 border-l-2 border-amber-400" />
                    <div className="w-6 h-6 border-t-2 border-r-2 border-amber-400" />
                  </div>
                  <div className="flex justify-between">
                    <div className="w-6 h-6 border-b-2 border-l-2 border-amber-400" />
                    <div className="w-6 h-6 border-b-2 border-r-2 border-amber-400" />
                  </div>
                </div>

                <div className="absolute bottom-2 inset-x-0 text-center pointer-events-none">
                  <span className="bg-black/75 text-amber-300 px-3 py-1 rounded-full text-[10px] font-mono border border-amber-500/30">
                    Align physical packaging QR code within reticle
                  </span>
                </div>
              </>
            ) : (
              <div className="p-4 text-center space-y-2">
                <VideoOff className="w-8 h-8 text-amber-400/60 mx-auto" />
                <p className="text-xs text-slate-300 font-mono">
                  {cameraError || 'Initializing video feed...'}
                </p>
                <button
                  onClick={startCamera}
                  className="px-3 py-1.5 rounded-lg bg-amber-500/20 text-amber-300 text-xs font-mono border border-amber-500/40 hover:bg-amber-500 hover:text-black transition-colors"
                >
                  <RefreshCw className="w-3 h-3 inline mr-1" /> Retry Camera
                </button>
              </div>
            )}

            {/* Decoded Success Banner */}
            {decodedData && (
              <div className="absolute inset-0 bg-emerald-950/95 flex flex-col items-center justify-center p-4 text-center z-30 animate-fade-in">
                <CheckCircle className="w-10 h-10 text-emerald-400 mb-2" />
                <span className="text-xs font-mono font-bold text-emerald-300">
                  QR Code Successfully Decoded!
                </span>
                <p className="text-xs text-slate-200 font-mono truncate max-w-xs mt-1">
                  {decodedData}
                </p>
              </div>
            )}
          </div>
        )}

        {/* VIEW 2: Demo Sample Specimen Simulation */}
        {scanMode === 'sample' && (
          <div className="relative w-full h-56 sm:h-64 bg-[#0B0D12] rounded-xl border border-amber-500/30 overflow-hidden flex items-center justify-center">
            {isSimulating && (
              <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-red-500 to-transparent laser-beam shadow-[0_0_15px_#EF4444] z-20" />
            )}

            {/* Target Card */}
            <div className="text-center p-4 z-10">
              <CraftImage
                src={selectedTarget.imageThumbnail}
                alt={selectedTarget.name}
                category={selectedTarget.category}
                className="w-24 h-24 object-cover rounded-xl mx-auto border-2 border-amber-400/40 opacity-90 shadow-inner mb-3"
              />
              {isSimulating ? (
                <div className="space-y-1">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-mono font-bold bg-amber-500/10 border border-amber-500/40 text-amber-300 rounded-full animate-pulse">
                    <Sparkles className="w-3.5 h-3.5" />
                    Resolving GI Microprint: {simulatedProgress}%
                  </span>
                  <p className="text-[11px] text-slate-400 font-mono mt-1">
                    Target: {selectedTarget.id}
                  </p>
                </div>
              ) : (
                <div className="space-y-1">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-mono font-bold bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 rounded-full">
                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                    Decoded Successfully!
                  </span>
                  <p className="text-xs text-amber-400 font-semibold truncate max-w-xs mx-auto">
                    {selectedTarget.name}
                  </p>
                </div>
              )}
            </div>

            <div className="absolute inset-0 bg-[radial-gradient(#F59E0B_1px,transparent_1px)] [background-size:16px_16px] opacity-15 pointer-events-none" />
          </div>
        )}

        {/* VIEW 3: Manual Passport ID Form */}
        {scanMode === 'manual' && (
          <form onSubmit={handleManualSubmit} className="space-y-3 py-4">
            <label className="text-xs font-mono text-slate-300 block">
              Enter Any Registered Passport ID:
            </label>
            <input
              type="text"
              value={manualInput}
              onChange={(e) => {
                setManualInput(e.target.value);
                if (searchError) setSearchError(null);
              }}
              placeholder="e.g. KS-VNS-2026-001 or KS-BST-2026-004"
              className="w-full bg-[#0B0D12] border border-[#2A2F3D] focus:border-amber-500/60 rounded-xl px-4 py-2.5 text-xs text-slate-100 font-mono outline-none"
              autoFocus
            />

            {searchError && (
              <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-300 text-xs font-mono flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{searchError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSearching}
              className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold font-mono transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isSearching ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Verifying with PostgreSQL...</span>
                </>
              ) : (
                <span>Search & Load Passport</span>
              )}
            </button>
          </form>
        )}

        {/* Specimen Picker (Active in Sample Mode) */}
        {scanMode === 'sample' && (
          <div className="mt-3">
            <label className="text-xs text-slate-400 mb-1.5 block font-medium">
              Select Sample Specimen in Front of Virtual Sensor:
            </label>
            <div className="grid grid-cols-2 gap-2 max-h-28 overflow-y-auto">
              {products.slice(0, 6).map((p) => (
                <button
                  key={p.id}
                  onClick={() => {
                    setSelectedTarget(p);
                    setIsSimulating(true);
                    setSimulatedProgress(0);
                  }}
                  className={`text-left p-2 rounded-lg text-xs border transition-all ${
                    selectedTarget.id === p.id
                      ? 'bg-amber-500/15 border-amber-500 text-amber-300'
                      : 'bg-[#0B0D12] border-[#2A2F3D] text-slate-300 hover:border-slate-500'
                  }`}
                >
                  <div className="font-semibold truncate">{p.id}</div>
                  <div className="text-[10px] text-slate-400 truncate">{p.name}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Disclaimer Note */}
        <div className="mt-3 flex items-center gap-1.5 text-[10px] text-slate-400 font-mono bg-[#0B0D12] p-2 rounded-lg border border-[#2A2F3D]">
          <AlertCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span>
            {cameraActive
              ? 'Real-time camera frames decoded client-side using jsQR (No cloud upload).'
              : 'Camera unavailable or inactive. Sample mode runs realistic verification benchmark.'}
          </span>
        </div>

        {/* Action button */}
        <div className="mt-4 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white bg-[#0B0D12] border border-[#2A2F3D] rounded-lg transition-colors"
          >
            Cancel
          </button>
          {scanMode === 'sample' && (
            <button
              onClick={handleConfirmSampleScan}
              disabled={isSimulating}
              className={`px-5 py-2 text-xs font-bold rounded-lg flex items-center gap-2 transition-all shadow-lg ${
                isSimulating
                  ? 'bg-slate-700 text-slate-400 cursor-not-allowed opacity-60'
                  : 'bg-gradient-to-r from-amber-500 to-amber-600 text-black hover:from-amber-400 hover:to-amber-500 shadow-amber-500/20 active:scale-95'
              }`}
            >
              <CheckCircle className="w-4 h-4" />
              <span>Load Verified Passport</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
};
export default ScanModal;
