import React, { useState, useEffect, useCallback } from 'react';
import { Palette as PaletteIcon, Sparkles, Loader2, SlidersHorizontal } from 'lucide-react';
import { Color, Palette } from './types';
import { generatePalette } from './utils/colorUtils';
import PaletteColumn from './components/PaletteColumn';
import HistorySidebar from './components/HistorySidebar';
import Toolbar from './components/Toolbar';
import { GoogleGenAI, Type } from "@google/genai";

const STYLES = ['Any', 'Modern', 'Vintage', 'Pastel', 'Neon', 'Dark', 'Light', 'Warm', 'Cool', 'Earth Tones', 'Cyberpunk', 'Nature', 'Minimalist'];

const App: React.FC = () => {
  const [colors, setColors] = useState<Color[]>([]);
  const [history, setHistory] = useState<Palette[]>([]);
  // historyIndex is kept for internal tracking if needed, but undo button is removed
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [inputPrompt, setInputPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  
  // Advanced AI options
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [negativePrompt, setNegativePrompt] = useState('');
  const [selectedStyle, setSelectedStyle] = useState('Any');

  // Initial load
  useEffect(() => {
    const initialColors = generatePalette([], 5);
    setColors(initialColors);
    addToHistory(initialColors);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addToHistory = (newColors: Color[]) => {
    const newPalette: Palette = {
      id: crypto.randomUUID(),
      colors: JSON.parse(JSON.stringify(newColors)), // Deep copy
      timestamp: Date.now()
    };
    
    setHistory(prev => [newPalette, ...prev].slice(0, 20)); // Keep last 20
    setHistoryIndex(0);
  };

  const handleGenerate = useCallback(() => {
    setColors(prevColors => {
      const newColors = generatePalette(prevColors, 5);
      addToHistory(newColors);
      return newColors;
    });
  }, []);

  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (event.code === 'Space') {
      // Don't generate if typing in an input
      if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') return;
      event.preventDefault();
      handleGenerate();
    }
  }, [handleGenerate]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const toggleLock = (id: string) => {
    setColors(prev => prev.map(c => 
      c.id === id ? { ...c, isLocked: !c.isLocked } : c
    ));
  };

  const updateColor = (id: string, newHex: string) => {
    setColors(prev => prev.map(c => 
      c.id === id ? { ...c, hex: newHex } : c
    ));
  };

  const restorePalette = (palette: Palette) => {
    setColors(palette.colors);
    // Find index of this palette
    const index = history.findIndex(p => p.id === palette.id);
    if (index !== -1) setHistoryIndex(index);
    // Reset inputs when restoring
    setInputPrompt('');
    setNegativePrompt('');
    setSelectedStyle('Any');
  };

  const handleExportImage = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1920;
    canvas.height = 1080;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const columnWidth = canvas.width / colors.length;

    colors.forEach((color, index) => {
      // Draw background
      ctx.fillStyle = color.hex;
      ctx.fillRect(index * columnWidth, 0, columnWidth, canvas.height);

      // Determine text color for contrast
      const r = parseInt(color.hex.substring(1, 3), 16);
      const g = parseInt(color.hex.substring(3, 5), 16);
      const b = parseInt(color.hex.substring(5, 7), 16);
      const yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000;
      ctx.fillStyle = yiq >= 128 ? '#000000' : '#FFFFFF';

      // Draw Hex
      ctx.font = 'bold 64px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(color.hex, index * columnWidth + columnWidth / 2, canvas.height / 2);
      
      // Draw Name
      ctx.font = '500 32px Inter, sans-serif';
      ctx.fillText(color.name, index * columnWidth + columnWidth / 2, canvas.height / 2 + 60);
    });

    // Create download link
    const link = document.createElement('a');
    link.download = `ColorAI-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const handleAiGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputPrompt.trim()) return;

    setIsGenerating(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      let finalPrompt = `Generate a beautiful and cohesive color palette of 5 colors based on this description: "${inputPrompt}".`;
      
      if (selectedStyle !== 'Any') {
        finalPrompt += ` \nStyle preference: ${selectedStyle}.`;
      }
      
      if (negativePrompt.trim()) {
        finalPrompt += ` \nConstraint - Strictly avoid these colors or characteristics: ${negativePrompt}.`;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: finalPrompt,
        config: {
          systemInstruction: "You are an expert color theorist and graphic designer. Your goal is to create aesthetically pleasing, accessible, and meaningful color palettes. Pay close attention to the user's negative constraints and style preferences.",
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              palette: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    hex: { type: Type.STRING, description: "The hex code of the color (e.g., #FFFFFF)" },
                    name: { type: Type.STRING, description: "A creative name for the color" }
                  },
                  required: ["hex", "name"]
                }
              }
            }
          }
        }
      });

      const jsonText = response.text;
      if (jsonText) {
        const data = JSON.parse(jsonText);
        if (data.palette && Array.isArray(data.palette)) {
          const newColors: Color[] = data.palette.slice(0, 5).map((c: any) => ({
            id: crypto.randomUUID(),
            hex: c.hex.toUpperCase(),
            name: c.name,
            isLocked: false
          }));
          
          setColors(newColors);
          addToHistory(newColors);
          // Don't clear main prompt so user can tweak, but maybe clear advanced if we want? 
          // Let's keep them for refinement.
        }
      }
    } catch (error) {
      console.error("Failed to generate palette:", error);
      alert("Não foi possível gerar a paleta. Tente novamente.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-white">
      {/* Header */}
      <header className="h-16 border-b border-gray-200 flex items-center justify-between px-6 shrink-0 z-50 bg-white">
        <div className="flex items-center gap-3">
            <div className="text-blue-600">
             <PaletteIcon size={28} />
            </div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">ColorAI</h1>
        </div>
        <div className="flex items-center gap-4">
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden relative">
        
        {/* Left Sidebar */}
        <div className="absolute left-4 top-20 bottom-24 z-40 hidden md:block rounded-2xl bg-white border border-gray-200 shadow-xl overflow-hidden">
             <HistorySidebar history={history} onSelectPalette={restorePalette} />
        </div>

        {/* Floating AI Input */}
        <div className="absolute top-6 left-0 right-0 flex justify-center z-30 px-4 pointer-events-none">
            <div className="pointer-events-auto w-full max-w-2xl">
              <form 
                onSubmit={handleAiGenerate}
                className="bg-white/90 backdrop-blur-lg border border-gray-200 p-2 rounded-xl shadow-2xl transition-all focus-within:ring-2 focus-within:ring-blue-500/50 flex flex-col gap-2"
              >
                  {/* Top Row: Main Input */}
                  <div className="flex items-center gap-2">
                    <div className="pl-3 text-blue-600">
                        <Sparkles size={20} />
                    </div>
                    <input 
                        type="text" 
                        placeholder="Descreva um humor, tema ou conceito..."
                        className="flex-1 bg-transparent border-none outline-none text-gray-800 placeholder-gray-400 text-sm md:text-base h-10 w-full"
                        value={inputPrompt}
                        onChange={(e) => setInputPrompt(e.target.value)}
                        disabled={isGenerating}
                    />
                    
                    <button 
                      type="button"
                      onClick={() => setShowAdvanced(!showAdvanced)}
                      className={`p-2 rounded-lg transition-colors ${showAdvanced ? 'bg-blue-100 text-blue-600' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'}`}
                      title="Opções Avançadas"
                    >
                      <SlidersHorizontal size={18} />
                    </button>

                    <button 
                      type="submit" 
                      disabled={isGenerating}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-bold text-sm transition-colors shadow-lg shadow-blue-500/25 flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        {isGenerating ? (
                          <>
                            <Loader2 size={16} className="animate-spin" />
                            <span className="hidden sm:inline">Gerando...</span>
                          </>
                        ) : (
                          <>
                            <span className="hidden sm:inline">Gerar</span>
                            <Sparkles size={16} className="sm:hidden" />
                          </>
                        )}
                    </button>
                  </div>

                  {/* Bottom Row: Advanced Options */}
                  {showAdvanced && (
                    <div className="flex flex-col sm:flex-row gap-3 pt-2 pb-1 px-1 border-t border-gray-100 animate-in fade-in slide-in-from-top-2 duration-200">
                       <div className="flex-1">
                          <label className="text-xs font-semibold text-gray-500 ml-1 mb-1 block">Estilo</label>
                          <select 
                            value={selectedStyle} 
                            onChange={(e) => setSelectedStyle(e.target.value)}
                            className="w-full h-9 rounded-md border border-gray-200 text-sm px-2 text-gray-700 focus:outline-none focus:border-blue-500 bg-white"
                          >
                            {STYLES.map(s => <option key={s} value={s}>{s}</option>)}
                          </select>
                       </div>
                       <div className="flex-[2]">
                          <label className="text-xs font-semibold text-gray-500 ml-1 mb-1 block">Evitar (Opcional)</label>
                          <input 
                             type="text" 
                             value={negativePrompt}
                             onChange={(e) => setNegativePrompt(e.target.value)}
                             placeholder="Ex: cores escuras, vermelho, neon..."
                             className="w-full h-9 rounded-md border border-gray-200 text-sm px-3 text-gray-700 focus:outline-none focus:border-blue-500 placeholder-gray-400"
                          />
                       </div>
                    </div>
                  )}
              </form>
            </div>
        </div>

        {/* Color Strips */}
        <div className="flex-1 flex flex-col md:flex-row h-full w-full">
            {colors.map((color) => (
                <PaletteColumn 
                    key={color.id} 
                    color={color} 
                    onToggleLock={toggleLock}
                    onUpdateColor={updateColor}
                />
            ))}
        </div>

      </div>

      {/* Bottom Toolbar */}
      <Toolbar 
        onExportImage={handleExportImage} 
      />
    </div>
  );
};

export default App;