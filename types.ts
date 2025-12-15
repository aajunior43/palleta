export interface Color {
  id: string;
  hex: string;
  name: string;
  isLocked: boolean;
}

export interface Palette {
  id: string;
  colors: Color[];
  timestamp: number;
}