import React, { useRef } from 'react';
import { Lock, Unlock, Settings2, Copy, Check } from 'lucide-react';
import { Color } from '../types';
import { getContrastColor } from '../utils/colorUtils';

interface PaletteColumnProps {
  color: Color;
  onToggleLock: (id: string) => void;
  onUpdateColor: (id: string, newHex: string) => void;
}

const PaletteColumn: React.FC<PaletteColumnProps> = ({ color, onToggleLock, onUpdateColor }) => {
  const [copied, setCopied] = React.useState(false);
  const colorInputRef = useRef<HTMLInputElement>(null);
  const textColor = getContrastColor(color.hex);
  
  const handleCopy = () => {
    navigator.clipboard.writeText(color.hex);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleSettingsClick = () => {
    colorInputRef.current?.click();
  };

  const handleColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onUpdateColor(color.id, e.target.value.toUpperCase());
  };

  const textColorClass = textColor === 'white' ? 'text-white' : 'text-slate-900';
  const iconClass = `p-3 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md transition-all duration-200 cursor-pointer ${textColor === 'white' ? 'text-white' : 'text-slate-900'}`;

  return (
    <div 
      className="relative flex-1 h-full flex flex-col justify-end group transition-all duration-300 ease-in-out hover:flex-[1.5]"
      style={{ backgroundColor: color.hex }}
    >
      {/* Hidden Color Input */}
      <input
        ref={colorInputRef}
        type="color"
        value={color.hex}
        onChange={handleColorChange}
        className="absolute opacity-0 pointer-events-none w-0 h-0"
        aria-label="Color picker"
      />

      {/* Hover Overlay Controls */}
      <div className="absolute inset-0 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 gap-4 z-10">
        <button onClick={() => onToggleLock(color.id)} className={iconClass} title={color.isLocked ? "Unlock" : "Lock"}>
          {color.isLocked ? <Lock size={24} /> : <Unlock size={24} />}
        </button>
        
        <button onClick={handleSettingsClick} className={iconClass} title="Adjust Color">
          <Settings2 size={24} />
        </button>
        
        <button onClick={handleCopy} className={iconClass} title="Copy Hex">
          {copied ? <Check size={24} /> : <Copy size={24} />}
        </button>
      </div>

      {/* Color Info */}
      <div className={`p-8 pb-12 flex flex-col items-center text-center ${textColorClass} z-20`}>
        <h2 
          className="text-4xl lg:text-5xl font-extrabold tracking-tight mb-2 uppercase select-all cursor-pointer"
          onClick={handleCopy}
          title="Click to copy"
        >
          {color.hex.replace('#', '')}
        </h2>
        <p className="text-sm font-semibold opacity-80 uppercase tracking-widest">
          {color.name}
        </p>
        {color.isLocked && (
          <div className="mt-4 opacity-50">
            <Lock size={16} />
          </div>
        )}
      </div>
    </div>
  );
};

export default PaletteColumn;