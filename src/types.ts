export interface Writing {
  id: string;
  title: string;
  content: string; // HTML rich text from editing sheet
  published: boolean;
  createdAt: number;
  updatedAt: number;
}

export type ThemeMode = "bright" | "dark";

export type BaseColor = "red" | "green" | "blue" | "yellow" | "orange" | "white" | "black";

export interface ReaderSettings {
  fontSize: number; // in pixels, e.g. 18
  fontColor: BaseColor | "default";
  bgColor: BaseColor | "default";
  themeMode: ThemeMode;
}

// Map color names to exact, vibrant, and accessible Hex/CSS values
export const COLOR_MAP: Record<BaseColor, string> = {
  red: "#ef4444",    // CSS red
  green: "#22c55e",  // CSS green
  blue: "#3b82f6",   // CSS blue
  yellow: "#eab308", // CSS yellow
  orange: "#f97316", // CSS orange
  white: "#ffffff",  // CSS white
  black: "#000000"   // CSS black
};

// Map color names to nice readable background colors (either solid or reading-safe shades)
export const BG_COLOR_MAP: Record<BaseColor, string> = {
  red: "#fee2e2",    // red-100 for high readability
  green: "#dcfce7",  // green-100
  blue: "#dbeafe",   // blue-100
  yellow: "#fef9c3", // yellow-100
  orange: "#ffedd5", // orange-100
  white: "#ffffff",
  black: "#111827"   // gray-900 (vibrant black)
};
