import React from 'react';
import { Image, Share2 } from 'lucide-react';

interface ToolbarProps {
  onExportImage: () => void;
}

const Toolbar: React.FC<ToolbarProps> = ({ onExportImage }) => {
  return (
    <div className="bg-white border-t border-gray-200 h-16 flex items-center justify-between px-6 shrink-0 z-40">
      {/* Left: Hint */}
      <div className="hidden md:flex items-center text-gray-500 text-sm font-medium">
        <span>Pressione</span>
        <span className="mx-2 px-2 py-1 bg-gray-100 border border-gray-300 rounded text-xs font-bold text-gray-700">Espaço</span>
        <span>para gerar</span>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2 ml-auto">
        
        <button 
          onClick={onExportImage}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-gray-700 hover:bg-gray-100 text-sm font-bold transition-colors"
        >
          <Image size={18} />
          <span className="hidden sm:inline">Imagem</span>
        </button>

        <button className="flex items-center gap-2 px-4 py-2 ml-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold transition-colors shadow-lg shadow-blue-500/30">
          <Share2 size={18} />
          <span>Exportar</span>
        </button>
      </div>
    </div>
  );
};

export default Toolbar;