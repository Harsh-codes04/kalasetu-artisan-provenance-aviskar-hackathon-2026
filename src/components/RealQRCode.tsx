import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { Download, Printer, AlertTriangle, QrCode } from 'lucide-react';
import type { ArtisanProduct } from '../types';

interface RealQRCodeProps {
  product?: ArtisanProduct;
  productId?: string;
  productName?: string;
  artisanName?: string;
  giRegNumber?: string;
  size?: number;
  className?: string;
  showActions?: boolean;
  showDownload?: boolean;
  showPrintLabel?: boolean;
  language?: 'en' | 'hi';
}

export const RealQRCode: React.FC<RealQRCodeProps> = ({
  product,
  productId,
  productName,
  artisanName,
  giRegNumber,
  size = 140,
  className = '',
  showActions,
  showDownload = true,
  showPrintLabel = true,
}) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);

  const effectiveId = product?.id || productId || 'KS-DEMO-001';
  const effectiveName = product?.name || productName || 'Artisan Craft';
  const effectiveArtisan = product?.artisanName || artisanName || 'Master Craftsman';
  const effectiveGi = product?.giRegNumber || giRegNumber || 'GI Reg #Official';

  // Verification URL that any smartphone camera or standard QR scanner can open
  const verificationUrl = typeof window !== 'undefined'
    ? `${window.location.origin}${window.location.pathname}#/verify/${effectiveId}`
    : `https://kalasetu.gov.in/#/verify/${effectiveId}`;

  useEffect(() => {
    QRCode.toDataURL(verificationUrl, {
      errorCorrectionLevel: 'M',
      margin: 1,
      width: size * 2, // high-res for crisp display & scan
      color: {
        dark: '#000000',
        light: '#FFFFFF',
      },
    })
      .then((url) => setQrDataUrl(url))
      .catch((err) => console.error('Failed to generate real QR code:', err));
  }, [verificationUrl, size]);

  const handleDownloadQR = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.download = `KalaSetu-QR-${effectiveId}.png`;
    link.href = qrDataUrl;
    link.click();
  };

  const handleTriggerPrint = () => {
    window.print();
  };

  const enableDownload = showActions !== undefined ? showActions : showDownload;
  const enablePrint = showActions !== undefined ? showActions : showPrintLabel;

  return (
    <div className={`flex flex-col items-center gap-3 ${className}`}>
      {/* High-Contrast Real QR Display */}
      <div className="relative p-2.5 bg-white rounded-2xl shadow-xl border-2 border-amber-500/40 group transition-transform duration-200 hover:scale-105">
        {qrDataUrl ? (
          <img
            src={qrDataUrl}
            alt={`KalaSetu Cryptographic QR for ${effectiveId}`}
            style={{ width: size, height: size }}
            className="rounded-lg object-contain block"
          />
        ) : (
          <div
            style={{ width: size, height: size }}
            className="flex items-center justify-center bg-slate-100 rounded-lg text-slate-400 font-mono text-xs"
          >
            Generating QR...
          </div>
        )}
      </div>

      {/* Action Buttons: Download & Print Packaging Label */}
      {(enableDownload || enablePrint) && (
        <div className="flex items-center gap-2">
          {enableDownload && (
            <button
              onClick={handleDownloadQR}
              className="px-2.5 py-1.5 rounded-lg bg-[#0B0D12] hover:bg-amber-500/20 text-slate-300 hover:text-amber-400 border border-[#2A2F3D] text-[11px] font-mono transition-all flex items-center gap-1 active:scale-95"
              title="Download QR code image (PNG) for packaging or testing"
            >
              <Download className="w-3.5 h-3.5" />
              <span>PNG</span>
            </button>
          )}

          {enablePrint && (
            <button
              onClick={() => setIsPrintModalOpen(true)}
              className="px-2.5 py-1.5 rounded-lg bg-[#0B0D12] hover:bg-amber-500/20 text-slate-300 hover:text-amber-400 border border-[#2A2F3D] text-[11px] font-mono transition-all flex items-center gap-1 active:scale-95"
              title="Preview and print formal physical packaging label"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Label</span>
            </button>
          )}
        </div>
      )}

      {/* Printable Packaging Tag Modal */}
      {isPrintModalOpen && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-[#151922] border border-[#2A2F3D] rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#2A2F3D]">
              <div className="flex items-center gap-2">
                <QrCode className="w-5 h-5 text-amber-400" />
                <h3 className="text-sm font-bold text-white font-heritage">
                  Printable Product Packaging Tag
                </h3>
              </div>
              <button
                onClick={() => setIsPrintModalOpen(false)}
                className="text-xs text-slate-400 hover:text-white font-mono"
              >
                ✕ Close
              </button>
            </div>

            {/* Packaging Label Preview (Paper Card Style) */}
            <div id="printable-packaging-label" className="bg-white text-black p-5 rounded-2xl shadow-inner border-2 border-dashed border-amber-600/60 space-y-3 font-sans">
              <div className="text-center border-b pb-2">
                <span className="text-[10px] font-mono uppercase tracking-widest text-amber-800 block font-bold">
                  Government of India GI Certified
                </span>
                <h2 className="text-base font-extrabold text-black font-serif">
                  KalaSetu (कलासेतु)
                </h2>
                <p className="text-[9px] text-gray-600">
                  Cryptographic Trust & Provenance Registry
                </p>
              </div>

              <div className="flex items-center gap-4 py-1">
                <img
                  src={qrDataUrl}
                  alt="Packaging Tag QR"
                  className="w-24 h-24 object-contain rounded border"
                />
                <div className="space-y-1 text-[11px] leading-tight">
                  <div className="font-bold text-gray-900">{effectiveName}</div>
                  <div className="text-gray-700">Artisan: <strong>{effectiveArtisan}</strong></div>
                  <div className="text-amber-900 font-bold font-mono">{effectiveGi}</div>
                  <div className="text-[10px] font-mono text-gray-500">ID: {effectiveId}</div>
                </div>
              </div>

              <div className="border-t pt-2 text-[9px] text-center text-gray-600 space-y-0.5">
                <p className="font-semibold text-gray-800">
                  Scan with any smartphone camera to verify authentic handcraft ledger
                </p>
                <p className="font-mono text-[8px] text-gray-500">
                  Zero Synthetic Fake • Non-Toxic Botanical Heritage
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <div className="text-[11px] text-slate-400 font-mono flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                <span>Ready for 300 DPI thermal label printers</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsPrintModalOpen(false)}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono font-bold"
                >
                  Cancel
                </button>
                <button
                  onClick={handleTriggerPrint}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-mono font-bold transition-all flex items-center gap-1.5 shadow-lg shadow-amber-500/20 active:scale-95"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Tag</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
