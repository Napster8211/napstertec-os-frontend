import { useState } from 'react';
import { Image as ImageIcon, Maximize2, X } from 'lucide-react';
import { Project } from '../../types';

interface ProjectGalleryProps {
  project: Project | null;
}

export default function ProjectGallery({ project }: ProjectGalleryProps) {
  // Isolate the Lightbox state to this component to prevent global re-renders
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  return (
    <>
      {/* FULL SCREEN LIGHTBOX OVERLAY */}
      {selectedImage && (
        <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex items-center justify-center animate-in fade-in duration-200">
          <button 
            onClick={() => setSelectedImage(null)} 
            className="absolute top-6 right-6 text-slate-400 hover:text-white bg-slate-900/50 p-3 rounded-full transition-all"
          >
            <X size={24} />
          </button>
          <img 
            src={selectedImage} 
            alt="Preview" 
            className="max-w-[90vw] max-h-[90vh] object-contain rounded-xl border border-slate-800 shadow-2xl" 
          />
        </div>
      )}

      {/* GALLERY INTERFACE */}
      <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 sm:p-8 min-h-[500px] animate-in fade-in duration-500">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <ImageIcon size={20} className="text-purple-500"/> Project Gallery
            </h3>
            <p className="text-sm text-slate-400 mt-1">Visual assets, UI mockups, and deployment screenshots.</p>
          </div>
          <div className="flex gap-2 w-full sm:w-auto overflow-x-auto no-scrollbar pb-1">
            <button className="px-4 py-1.5 text-xs font-bold bg-blue-600/10 text-blue-400 border border-blue-500/20 rounded-lg whitespace-nowrap">All Assets</button>
            <button className="px-4 py-1.5 text-xs font-bold text-slate-400 hover:bg-slate-800 hover:text-white rounded-lg transition-colors whitespace-nowrap">Mockups</button>
            <button className="px-4 py-1.5 text-xs font-bold text-slate-400 hover:bg-slate-800 hover:text-white rounded-lg transition-colors whitespace-nowrap">Staging</button>
          </div>
        </div>
        
        {project?.gallery?.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed border-slate-800 rounded-xl text-slate-500">
            <ImageIcon size={48} className="mb-4 opacity-50" />
            <p className="text-sm font-medium">No visual assets have been uploaded to the gallery yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {project?.gallery?.map((img: any, i: number) => (
              <div 
                key={i} 
                onClick={() => setSelectedImage(img.url)} 
                className="group relative aspect-video bg-slate-950 border border-slate-800 rounded-xl overflow-hidden cursor-pointer shadow-lg hover:border-blue-500/50 transition-all"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center">
                   <ImageIcon size={24} className="text-slate-700" />
                </div>
                <div className="absolute inset-0 bg-[#020617]/0 group-hover:bg-[#020617]/60 transition-all duration-300 flex items-center justify-center">
                  <Maximize2 size={24} className="text-white opacity-0 group-hover:opacity-100 transition-opacity transform scale-50 group-hover:scale-100 duration-300" />
                </div>
                <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/90 to-transparent">
                  <p className="text-white font-bold text-xs truncate">{img.title || `Asset_${i}.png`}</p>
                  <p className="text-[10px] text-slate-400">{img.category || 'UI Mockup'}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}