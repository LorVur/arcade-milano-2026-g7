// src/components/QrScannerWidget.tsx
import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { QRCodeSVG } from 'qrcode.react';
import { Camera, CameraOff, QrCode, Search } from 'lucide-react';

interface Props {
  onScanSuccess: (ticketId: string) => void;
  loading: boolean;
}

export const QrScannerWidget: React.FC<Props> = ({ onScanSuccess, loading }) => {
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [manualCode, setManualCode] = useState('');
  const [showTestQrs, setShowTestQrs] = useState(true);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const lastScannedRef = useRef<string>('');

  const stopCamera = async () => {
    if (scannerRef.current && scannerRef.current.isScanning) {
      try {
        await scannerRef.current.stop();
      } catch {
        // ignora errori di stop
      }
    }
    setCameraActive(false);
  };

  const startCamera = async () => {
    setCameraError(null);
    try {
      const scanner = new Html5Qrcode('qr-reader-box');
      scannerRef.current = scanner;
      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (decodedText) => {
          const clean = decodedText.trim().toUpperCase();
          if (clean && clean !== lastScannedRef.current) {
            lastScannedRef.current = clean;
            onScanSuccess(clean);
            setTimeout(() => {
              lastScannedRef.current = '';
            }, 3000);
          }
        },
        () => {}
      );
      setCameraActive(true);
    } catch {
      setCameraError(
        'Fotocamera non disponibile (su mobile richiede HTTPS o localhost). Usa i QR di test o l’inserimento manuale qui sotto.'
      );
      setCameraActive(false);
    }
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualCode.trim()) {
      onScanSuccess(manualCode.trim().toUpperCase());
      setManualCode('');
    }
  };

  return (
    <div className="bg-arcade-navy border border-arcade-border rounded-2xl p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-base text-arcade-text flex items-center gap-2">
          <QrCode className="w-5 h-5 text-arcade-accent" />
          Scanner Biglietto Visitatore
        </h2>
        <button
          type="button"
          onClick={cameraActive ? stopCamera : startCamera}
          className={`px-3 py-1.5 rounded-xl text-xs font-medium flex items-center gap-1.5 transition ${
            cameraActive
              ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
              : 'bg-arcade-primary hover:bg-arcade-primary-hover text-white'
          }`}
        >
          {cameraActive ? <CameraOff className="w-4 h-4" /> : <Camera className="w-4 h-4" />}
          {cameraActive ? 'Spegni Camera' : 'Attiva Camera'}
        </button>
      </div>

      {/* Area Fotocamera */}
      <div
        id="qr-reader-box"
        className={`w-full overflow-hidden rounded-xl bg-arcade-deep border border-arcade-border ${
          cameraActive ? 'min-h-[250px]' : 'hidden'
        }`}
      />

      {cameraError && (
        <div className="text-xs text-amber-300 bg-amber-950/60 border border-amber-500/40 p-3 rounded-xl">
          {cameraError}
        </div>
      )}

      {/* Fallback inserimento manuale */}
      <form onSubmit={handleManualSubmit} className="flex gap-2">
        <input
          type="text"
          value={manualCode}
          onChange={(e) => setManualCode(e.target.value)}
          placeholder="ID Biglietto (es. T26000004 o T26000001)"
          className="flex-1 bg-arcade-deep text-arcade-text border border-arcade-border rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-arcade-accent"
        />
        <button
          type="submit"
          disabled={loading || !manualCode.trim()}
          className="bg-arcade-primary hover:bg-arcade-primary-hover disabled:opacity-50 text-white px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-1.5 transition"
        >
          <Search className="w-4 h-4" />
          Valida
        </button>
      </form>

      {/* QR Code di Test a schermo per la Demo */}
      <div className="pt-2 border-t border-arcade-border">
        <button
          type="button"
          onClick={() => setShowTestQrs(!showTestQrs)}
          className="text-xs text-arcade-accent hover:text-arcade-accent-hover font-medium transition"
        >
          {showTestQrs ? 'Nascondi QR di test demo' : 'Mostra QR di test demo (Adulto vs Ridotto)'}
        </button>

        {showTestQrs && (
          <div className="grid grid-cols-3 gap-2 mt-3">
            {[
              { id: 'T26000004', label: 'Adulto (35-44)', badge: 'bg-arcade-accent/20 text-arcade-accent' },
              { id: 'T26000001', label: 'Minore (0-7)', badge: 'bg-amber-500/20 text-amber-300' },
              { id: 'T26999999', label: 'Inesistente', badge: 'bg-rose-500/20 text-rose-300' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onScanSuccess(item.id)}
                className="bg-arcade-deep hover:bg-arcade-navy-light border border-arcade-border rounded-xl p-2 flex flex-col items-center gap-1.5 transition"
              >
                <div className="bg-arcade-text p-1.5 rounded-lg">
                  <QRCodeSVG value={item.id} size={64} fgColor="#020D18" bgColor="#EAF5FF" />
                </div>
                <span className="text-[11px] font-mono font-bold text-arcade-text">{item.id}</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${item.badge}`}>
                  {item.label}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};