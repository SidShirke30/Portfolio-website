import { useEffect } from 'react';
import { Download, ExternalLink, FileCheck2, X } from 'lucide-react';
import type { CertificateAsset } from '../config/profile';

export interface ActiveCertificateView {
  title: string;
  issuer: string;
  date: string;
  asset: CertificateAsset;
}

interface CertificateViewerModalProps {
  certificate: ActiveCertificateView | null;
  onClose: () => void;
}

export default function CertificateViewerModal({
  certificate,
  onClose,
}: CertificateViewerModalProps) {
  useEffect(() => {
    if (!certificate) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [certificate, onClose]);

  if (!certificate) return null;

  const { title, issuer, date, asset } = certificate;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="certificate-viewer-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl rounded-2xl border border-slate-700/80 bg-[#0A1020] p-5 sm:p-6 shadow-2xl max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-800">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-medium text-cyan-300">
              <FileCheck2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Verified Credential</span>
              {asset.credentialId && (
                <>
                  <span aria-hidden="true" className="text-slate-600">
                    ·
                  </span>
                  <span className="font-mono-code text-slate-300 truncate">
                    ID: {asset.credentialId}
                  </span>
                </>
              )}
            </div>
            <h3
              id="certificate-viewer-title"
              className="mt-1 font-display text-lg sm:text-xl font-bold text-white"
            >
              {title}
            </h3>
            <p className="mt-0.5 text-xs text-slate-400">
              {issuer} <span aria-hidden="true" className="mx-1.5 text-slate-600">·</span> {date}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close certificate preview"
            className="w-10 h-10 rounded-lg border border-slate-800 bg-slate-900 text-slate-300 hover:text-white hover:border-slate-700 flex items-center justify-center shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Certificate Document Display */}
        <div className="mt-4 flex-1 overflow-hidden rounded-xl border border-slate-800 bg-[#050812] flex items-center justify-center min-h-[340px]">
          {asset.type === 'image' ? (
            <img
              src={asset.url}
              alt={`${title} certificate issued by ${issuer}`}
              referrerPolicy="no-referrer"
              className="w-full h-auto max-h-[65vh] object-contain"
            />
          ) : (
            <iframe
              src={`${asset.url}#toolbar=0&navpanes=0&view=FitH`}
              title={`${title} certificate PDF`}
              className="w-full h-[64vh] bg-white rounded-xl"
            />
          )}
        </div>

        {/* Action Footer */}
        <div className="mt-4 pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={asset.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Open Full Certificate</span>
            </a>

            <a
              href={asset.url}
              download
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium text-slate-200 bg-slate-900 hover:bg-slate-800 border border-slate-700 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <Download className="w-3.5 h-3.5 text-cyan-300" aria-hidden="true" />
              <span>Download</span>
            </a>
          </div>

          {asset.verifyExternalUrl && (
            <a
              href={asset.verifyExternalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 hover:text-cyan-200 transition-colors whitespace-nowrap shrink-0"
            >
              <span>Official Issuer Verification</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
