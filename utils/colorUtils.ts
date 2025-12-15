// Simple utility to generate random hex colors
export const generateRandomHex = (): string => {
  const hex = Math.floor(Math.random() * 16777215).toString(16);
  return `#${hex.padStart(6, '0').toUpperCase()}`;
};

// Determine if text should be black or white based on background luminance
export const getContrastColor = (hex: string): 'black' | 'white' => {
  const r = parseInt(hex.substring(1, 3), 16);
  const g = parseInt(hex.substring(3, 5), 16);
  const b = parseInt(hex.substring(5, 7), 16);
  const yiq = ((r * 299) + (g * 587) + (b * 114)) / 1000;
  return yiq >= 128 ? 'black' : 'white';
};

// Rudimentary color naming function (since we don't have a massive library)
export const getColorName = (hex: string): string => {
  // Convert hex to HSL would be better, but we'll use a simplified RGB check
  const r = parseInt(hex.substring(1, 3), 16);
  const g = parseInt(hex.substring(3, 5), 16);
  const b = parseInt(hex.substring(5, 7), 16);

  if (r > 200 && g > 200 && b > 200) return 'Porcelain White';
  if (r < 50 && g < 50 && b < 50) return 'Midnight Black';
  
  if (r > g && r > b) {
    if (g > 150) return 'Sunset Orange';
    if (b > 150) return 'Hot Pink';
    return 'Crimson Red';
  }
  if (g > r && g > b) {
    if (r > 150) return 'Lime Green';
    if (b > 150) return 'Cyan Teal';
    return 'Forest Green';
  }
  if (b > r && b > g) {
    if (r > 150) return 'Electric Violet';
    if (g > 150) return 'Sky Blue';
    return 'Royal Blue';
  }
  return 'Muted Gray';
};

export const generatePalette = (existingColors: any[] = [], count: number = 5): any[] => {
  const newColors = [];
  for (let i = 0; i < count; i++) {
    if (existingColors[i] && existingColors[i].isLocked) {
      newColors.push(existingColors[i]);
    } else {
      const hex = generateRandomHex();
      newColors.push({
        id: crypto.randomUUID(),
        hex,
        name: getColorName(hex),
        isLocked: false,
      });
    }
  }
  return newColors;
};