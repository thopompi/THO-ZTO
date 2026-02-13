
import React, { useEffect, useRef } from 'react';
import { Html5QrcodeScanner, Html5QrcodeSupportedFormats } from 'https://esm.sh/html5-qrcode';
import { AppLanguage } from '../types';
import { translations } from '../constants/translations';

interface Props {
  onScan: (decodedText: string) => void;
  onClose: () => void;
  language: AppLanguage;
}

const BarcodeScanner: React.FC<Props> = ({ onScan, onClose, language }) => {
  const t = translations[language];
  const scannerRef = useRef<Html5QrcodeScanner | null>(null);

  useEffect(() => {
    // Configuration optimisée pour les codes-barres logistiques
    const formatsToSupport = [
      Html5QrcodeSupportedFormats.CODE_128,
      Html5QrcodeSupportedFormats.CODE_39,
      Html5QrcodeSupportedFormats.EAN_13,
      Html5QrcodeSupportedFormats.EAN_8,
      Html5QrcodeSupportedFormats.QR_CODE,
      Html5QrcodeSupportedFormats.UPC_A,
      Html5QrcodeSupportedFormats.UPC_E,
      Html5QrcodeSupportedFormats.ITF
    ];

    scannerRef.current = new Html5QrcodeScanner(
      "reader",
      { 
        fps: 10, 
        qrbox: { width: 250, height: 150 },
        aspectRatio: 1.0,
        formatsToSupport: formatsToSupport
      },
      /* verbose= */ false
    );

    scannerRef.current.render(
      (decodedText) => {
        onScan(decodedText);
        // On arrête automatiquement après un succès
        if (scannerRef.current) {
          scannerRef.current.clear().catch(err => console.error("Error clearing scanner", err));
        }
      },
      (errorMessage) => {
        // Optionnel: on peut loguer les erreurs de non-détection ici
      }
    );

    return () => {
      if (scannerRef.current) {
        scannerRef.current.clear().catch(err => console.error("Error clearing scanner on unmount", err));
      }
    };
  }, [onScan]);

  return (
    <div className="fixed inset-0 bg-black/90 z-[110] flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl overflow-hidden shadow-2xl">
        <div className="p-4 bg-slate-800 text-white flex justify-between items-center">
          <h3 className="font-bold flex items-center">
            <i className="fas fa-barcode mr-2"></i>
            {t.scanBarcode}
          </h3>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/10">
            <i className="fas fa-times"></i>
          </button>
        </div>
        
        <div id="reader" className="w-full"></div>
        
        <div className="p-6 text-center bg-slate-50">
          <p className="text-slate-500 text-sm mb-4">
            {t.iaPhotoInfo}
          </p>
          <button 
            onClick={onClose}
            className="bg-rose-500 text-white font-bold py-2 px-6 rounded-lg shadow-md hover:bg-rose-600 transition-all"
          >
            {t.stopScan}
          </button>
        </div>
      </div>
    </div>
  );
};

export default BarcodeScanner;
