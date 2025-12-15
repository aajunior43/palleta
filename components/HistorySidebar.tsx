import React from 'react';
import { History } from 'lucide-react';
import { Palette } from '../types';

interface HistorySidebarProps {
  history: Palette[];
  onSelectPalette: (palette: Palette) => void;
}

const HistorySidebar: React.FC<HistorySidebarProps> = ({ history, onSelectPalette }) => {
  return (
    <div className="hidden md:flex flex-col w-16 h-full bg-white border-r border-gray-200 items-center py-6 z-30">
        <div className="mb-6 text-gray-400 hover:text-gray-800 cursor-pointer">
            <History size={24} />
        </div>
        
        <div className="w-8 h-[1px] bg-gray-200 mb-6"></div>

        <div className="flex-1 flex flex-col gap-4 overflow-y-auto no-scrollbar w-full items-center pb-4">
            {history.map((palette) => (
                <div 
                    key={palette.id}
                    onClick={() => onSelectPalette(palette)}
                    className="w-8 h-8 rounded-full overflow-hidden cursor-pointer ring-2 ring-transparent hover:ring-blue-500 transition-all shadow-sm flex flex-col"
                >
                    {palette.colors.map((c) => (
                        <div key={c.id} style={{ backgroundColor: c.hex }} className="flex-1 w-full" />
                    ))}
                </div>
            ))}
        </div>
    </div>
  );
};

export default HistorySidebar;