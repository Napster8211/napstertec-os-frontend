import { Image as ImageIcon } from 'lucide-react';

export default function ProjectGallery() {
  return (
    <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 sm:p-8 min-h-[500px] animate-in fade-in duration-500">
      <div className="mb-8">
        <h3 className="text-xl font-bold text-white flex items-center gap-2">
          <ImageIcon size={20} className="text-purple-500" /> Project Gallery
        </h3>
        <p className="text-sm text-slate-400 mt-1">Visual assets, UI mockups, and deployment screenshots.</p>
      </div>

      <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed border-slate-800 rounded-xl text-slate-500">
        <ImageIcon size={48} className="mb-4 opacity-50" />
        <p className="text-sm font-medium">No gallery items yet</p>
        <p className="text-xs mt-1">Gallery items from your team will appear here when available.</p>
      </div>
    </div>
  );
}
