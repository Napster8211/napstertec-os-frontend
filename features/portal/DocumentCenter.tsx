import { useRef, useState } from 'react';
import { FileText, UploadCloud, Download, CreditCard, AlertCircle, CheckCircle2 } from 'lucide-react';
import { Project, Document, Invoice } from '../../types';
import { apiClient } from '../../services/apiClient';
import {
  MAX_UPLOAD_BYTES,
  downloadWithAuth,
  formatInvoiceAmount,
  formatPortalDate,
  getPortalErrorMessage,
  readFileAsDataUrl,
} from './portalHelpers';

interface DocumentCenterProps {
  project: Project | null;
  onRefresh?: () => Promise<void>;
}

export default function DocumentCenter({ project, onRefresh }: DocumentCenterProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  const getStatusColor = (status: string) => {
    switch (status?.toUpperCase()) {
      case 'COMPLETED':
      case 'PAID':
      case 'ONLINE':
      case 'APPROVED':
        return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
      case 'IN_PROGRESS':
      case 'PENDING':
      case 'BUSY':
      case 'DRAFT':
        return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
      case 'OVERDUE':
      case 'AWAY':
      case 'CANCELLED':
        return 'text-rose-500 bg-rose-500/10 border-rose-500/20';
      default:
        return 'text-slate-400 bg-slate-500/10 border-slate-500/20';
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadError(null);
    setUploadSuccess(null);

    if (file.size > MAX_UPLOAD_BYTES) {
      setUploadError('File is too large. Maximum size is 5 MB.');
      return;
    }

    setIsUploading(true);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      await apiClient('/client/documents', {
        method: 'POST',
        data: {
          fileName: file.name,
          fileType: file.type || 'application/octet-stream',
          dataUrl,
        },
      });
      setUploadSuccess('File uploaded successfully.');
      if (onRefresh) {
        try {
          await onRefresh();
        } catch {
          setUploadSuccess('File uploaded. Refresh the page to see the updated list.');
        }
      }
    } catch (err) {
      setUploadError(getPortalErrorMessage(err, 'Could not upload the file. Please try again.'));
    } finally {
      setIsUploading(false);
    }
  };

  const handleDownload = async (doc: Document) => {
    setDownloadError(null);
    if (!doc.downloadUrl) {
      setDownloadError('This file is not available for download.');
      return;
    }
    setDownloadingId(doc.id);
    try {
      await downloadWithAuth(doc.downloadUrl, doc.fileName);
    } catch (err) {
      setDownloadError(getPortalErrorMessage(err, 'Could not download the file. Please try again.'));
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-in fade-in duration-500">
      {/* Left Column: Document Center */}
      <div className="space-y-6">
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <FileText size={18} className="text-blue-500" /> Document Center
            </h3>
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              onChange={handleFileChange}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="flex items-center gap-2 px-3 py-1.5 bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 rounded-lg text-xs font-bold transition-colors disabled:opacity-50"
            >
              {isUploading ? (
                <div className="w-3.5 h-3.5 border-2 border-blue-400/30 border-t-blue-400 rounded-full animate-spin" />
              ) : (
                <UploadCloud size={14} />
              )}
              {isUploading ? 'Uploading...' : 'Upload File'}
            </button>
          </div>

          {uploadError && (
            <div className="mb-4 flex items-start gap-2 text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2">
              <AlertCircle size={14} className="mt-0.5 shrink-0" />
              <span>{uploadError}</span>
            </div>
          )}
          {uploadSuccess && (
            <div className="mb-4 flex items-start gap-2 text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-lg px-3 py-2">
              <CheckCircle2 size={14} className="mt-0.5 shrink-0" />
              <span>{uploadSuccess}</span>
            </div>
          )}
          {downloadError && (
            <div className="mb-4 flex items-start gap-2 text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2">
              <AlertCircle size={14} className="mt-0.5 shrink-0" />
              <span>{downloadError}</span>
            </div>
          )}

          {!project?.documents?.length ? (
            <div className="border-2 border-dashed border-slate-800 rounded-xl p-12 text-center text-slate-500">
              <FileText size={32} className="mx-auto mb-3 opacity-50" />
              <p className="text-sm font-medium">No documents uploaded yet.</p>
              <p className="text-xs mt-1">Use Upload File to share a document with your team (up to 5 MB).</p>
            </div>
          ) : (
            <div className="space-y-3">
              {project.documents.map((doc) => (
                <div key={doc.id} className="flex items-center justify-between p-3 bg-slate-950 border border-slate-800/60 rounded-xl hover:border-blue-500/30 transition-colors group">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-2 bg-blue-500/10 rounded-lg text-blue-400 shrink-0"><FileText size={16} /></div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-200 group-hover:text-white transition-colors truncate">{doc.fileName}</p>
                      <div className="flex items-center gap-2 mt-0.5 text-[10px] text-slate-500 flex-wrap">
                        <span className="bg-slate-800 px-1.5 py-0.5 rounded">{doc.fileType || 'General'}</span>
                        <span>{formatPortalDate(doc.createdAt)}</span>
                        {doc.uploadedBy?.fullName && <span>by {doc.uploadedBy.fullName}</span>}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleDownload(doc)}
                      disabled={downloadingId === doc.id}
                      title="Download"
                      aria-label={`Download ${doc.fileName}`}
                      className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors disabled:opacity-50"
                    >
                      {downloadingId === doc.id ? (
                        <div className="w-4 h-4 border-2 border-slate-400/30 border-t-slate-400 rounded-full animate-spin" />
                      ) : (
                        <Download size={16} />
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right Column: Invoice Center */}
      <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 flex flex-col">
        <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
          <CreditCard size={18} className="text-emerald-500" /> Invoice Center
        </h3>

        {!project?.invoices?.length ? (
          <div className="flex-1 border-2 border-dashed border-slate-800 rounded-xl p-12 text-center text-slate-500 flex flex-col items-center justify-center">
            <CreditCard size={32} className="mx-auto mb-3 opacity-50" />
            <p className="text-sm font-medium">No invoices generated for this project.</p>
          </div>
        ) : (
          <div className="space-y-3 flex-1">
            {project.invoices.map((inv: Invoice) => (
              <div key={inv.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-slate-950 border border-slate-800/60 rounded-xl hover:border-emerald-500/30 transition-colors gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-bold text-white">{inv.invoiceNumber}</span>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${getStatusColor(inv.status)}`}>
                      {inv.status}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-500">Issued: {formatPortalDate(inv.issueDate)}</p>
                </div>
                <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2 w-full sm:w-auto">
                  <span className="text-sm font-bold text-slate-200">{formatInvoiceAmount(inv.amount)}</span>
                  {inv.pdfUrl ? (
                    <a
                      href={inv.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[10px] text-slate-400 hover:text-white border border-slate-700 hover:bg-slate-800 px-3 py-1.5 rounded-lg transition-colors"
                    >
                      Open PDF
                    </a>
                  ) : (
                    <span className="text-[10px] text-slate-500">PDF not available</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        <p className="mt-6 pt-6 border-t border-slate-800/50 text-xs text-slate-400">
          Payments are arranged with your account manager.
        </p>
      </div>
    </div>
  );
}
