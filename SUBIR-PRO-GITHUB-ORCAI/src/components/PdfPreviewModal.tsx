import React, { useEffect, useState } from 'react';
import { ArrowLeft, Download, Send, X } from 'lucide-react';
import type { Quote, ServiceDefinition, UserSettings } from '../types';
import { generateQuotePdfPreview, padQuoteNumber } from '../utils/format';

interface PdfPreviewModalProps {
  quote: Quote;
  settings: UserSettings;
  services: ServiceDefinition[];
  onClose: () => void;
  onSendWhatsApp: () => void;
}

export const PdfPreviewModal: React.FC<PdfPreviewModalProps> = ({
  quote,
  settings,
  services,
  onClose,
  onSendWhatsApp,
}) => {
  const [loading, setLoading] = useState(true);
  const [pdfData, setPdfData] = useState<{
    blobUrl: string;
    fileName: string;
    download: () => void;
  } | null>(null);

  useEffect(() => {
    let active = true;
    let createdUrl = '';
    setLoading(true);
    generateQuotePdfPreview(quote, settings, services).then((res) => {
      if (!active) {
        URL.revokeObjectURL(res.blobUrl);
        return;
      }
      createdUrl = res.blobUrl;
      setPdfData(res);
      setLoading(false);
    });
    return () => {
      active = false;
      if (createdUrl) URL.revokeObjectURL(createdUrl);
    };
  }, [quote, settings, services]);

  return (
    <div className="fixed inset-0 z-50 bg-[#F4F6F8] flex flex-col">
      <header className="bg-[#0B2A3C] text-white px-4 py-3.5 shrink-0">
        <div className="max-w-lg mx-auto flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="flex items-center gap-1.5 text-base font-bold text-white min-h-[44px]"
          >
            <ArrowLeft className="w-5 h-5" />
            Voltar
          </button>
          <span className="titulo text-lg">
            PDF · Nº {padQuoteNumber(quote.number)}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="p-1.5 text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-hidden p-4 pb-28">
        <div className="max-w-lg mx-auto h-full">
          {loading || !pdfData ? (
            <div className="card-obra h-full flex flex-col items-center justify-center p-6 text-center space-y-3">
              <div className="w-10 h-10 rounded-full border-4 border-[#F47B20] border-t-transparent animate-spin" />
              <p className="text-lg font-bold text-[#0B2A3C]">Gerando PDF...</p>
            </div>
          ) : (
            <div className="card-obra h-full overflow-hidden flex flex-col">
              <iframe
                title={`PDF Orçamento ${padQuoteNumber(quote.number)}`}
                src={pdfData.blobUrl}
                className="w-full flex-1 border-0 bg-white"
              />
            </div>
          )}
        </div>
      </main>

      <div className="fixed bottom-0 inset-x-0 bg-white border-t border-[#E2E8F0] px-4 py-3 z-50">
        <div className="max-w-lg mx-auto grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={!pdfData}
            onClick={() => pdfData?.download()}
            className="min-h-[52px] rounded-2xl bg-[#0B2A3C] text-white font-bold text-base flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Download className="w-5 h-5" />
            Baixar
          </button>
          <button
            type="button"
            onClick={onSendWhatsApp}
            className="min-h-[52px] rounded-2xl bg-[#25D366] text-white px-3 font-bold text-sm sm:text-base flex items-center justify-center gap-1.5"
          >
            <Send className="w-4 h-4 shrink-0" />
            Mandar no WhatsApp
          </button>
        </div>
      </div>
    </div>
  );
};
