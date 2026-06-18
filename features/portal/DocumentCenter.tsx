import { FileText, UploadCloud, Download, CreditCard, ShieldCheck } from 'lucide-react';
import { Project, Document, Invoice } from '../../types';

interface DocumentCenterProps {
  project: Project | null;
}

export default function DocumentCenter({ project }: DocumentCenterProps) {
  const getStatusColor = (status: string) => {
    switch (status?.toUpperCase()) {
      case 'COMPLETED': case 'PAID': case 'ONLINE': case 'APPROVED': return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20';
      case 'IN_PROGRESS': case 'PENDING': case 'BUSY': case 'DRAFT': return 'text-amber-500 bg-amber-500/10 border-amber-500/20';
      case 'OVERDUE': case 'AWAY': case 'CANCELLED': return 'text-rose-500 bg-rose-500/10 border-rose-500/20';
      default: return 'text-slate-400 bg-slate-500/10 border-slate-500/20';
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-in fade-in duration-500">
      
      {/* Left Column: Document Center */}
      <div className="space-y-6">
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <FileText size={18} className="text-blue-500"/> Document Center
            </h3>
            <button className="flex items-center gap-2 px-3 py-1.5 bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 rounded-lg text-xs font-bold transition-colors">
              <UploadCloud size={14} /> Upload File
            </button>
          </div>

          {project?.documents?.length === 0 ? (
            <div className="border-2 border-dashed border-slate-800 rounded-xl p-12 text-center text-slate-500">
              <FileText size={32} className="mx-auto mb-3 opacity-50" />
              <p className="text-sm font-medium">No documents uploaded yet.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {project?.documents?.map((doc: Document, i: number) => (
                <div key={i} className="flex items-center justify-between p-3 bg-slate-950 border border-slate-800/60 rounded-xl hover:border-blue-500/30 transition-colors group">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-500/10 rounded-lg text-blue-400"><FileText size={16}/></div>
                    <div>
                      <p className="text-sm font-bold text-slate-200 group-hover:text-white transition-colors">{doc.name}</p>
                      <div className="flex items-center gap-2 mt-0.5 text-[10px] text-slate-500">
                        <span className="bg-slate-800 px-1.5 py-0.5 rounded">{doc.type || 'General'}</span>
                        <span>{doc.date}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
                      <Download size={16}/>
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
          <CreditCard size={18} className="text-emerald-500"/> Invoice Center
        </h3>
        
        {project?.invoices?.length === 0 ? (
          <div className="flex-1 border-2 border-dashed border-slate-800 rounded-xl p-12 text-center text-slate-500 flex flex-col items-center justify-center">
            <CreditCard size={32} className="mx-auto mb-3 opacity-50" />
            <p className="text-sm font-medium">No invoices generated for this project.</p>
          </div>
        ) : (
          <div className="space-y-3 flex-1">
            {project?.invoices?.map((inv: Invoice, i: number) => (
              <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-slate-950 border border-slate-800/60 rounded-xl hover:border-emerald-500/30 transition-colors gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-bold text-white">{inv.number}</span>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${getStatusColor(inv.status)}`}>
                      {inv.status}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-500">Issued: {inv.date}</p>
                </div>
                <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2 w-full sm:w-auto">
                  <span className="text-sm font-bold text-slate-200">{inv.amount}</span>
                  {inv.status === 'PENDING' ? (
                    <button className="text-[10px] bg-blue-600 hover:bg-blue-500 text-white px-4 py-1.5 rounded-lg transition-colors shadow-lg">Checkout</button>
                  ) : (
                    <button className="text-[10px] text-slate-400 hover:text-white border border-slate-700 hover:bg-slate-800 px-3 py-1.5 rounded-lg transition-colors">Download PDF</button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
        
        {/* Enterprise Payment Gateway Trust Badge */}
        <div className="mt-6 pt-6 border-t border-slate-800/50 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <ShieldCheck size={16} className="text-emerald-500" />
            <span className="text-xs text-slate-400">256-bit Encrypted Transactions</span>
          </div>
          <div className="flex items-center gap-2 opacity-60 hover:opacity-100 grayscale hover:grayscale-0 transition-all duration-300">
            <div className="px-3 py-1 bg-[#020617] border border-slate-800 rounded-md text-[10px] font-black tracking-widest text-blue-400">PAYSTACK</div>
            <div className="px-3 py-1 bg-[#020617] border border-slate-800 rounded-md text-[10px] font-black tracking-widest text-indigo-400">STRIPE</div>
            <div className="px-3 py-1 bg-[#020617] border border-slate-800 rounded-md text-[10px] font-black tracking-widest text-amber-500">FLUTTERWAVE</div>
          </div>
        </div>

      </div>
    </div>
  );
}