import React from "react";
import { BaseColor, ReaderSettings, COLOR_MAP, BG_COLOR_MAP } from "../types";
import { Plus, Minus, Sun, Moon, Type, Layout, RefreshCw } from "lucide-react";

interface SettingsPanelProps {
  settings: ReaderSettings;
  onUpdate: (updater: (prev: ReaderSettings) => ReaderSettings) => void;
  onReset: () => void;
}

export default function SettingsPanel({ settings, onUpdate, onReset }: SettingsPanelProps) {
  const colors: BaseColor[] = ["red", "green", "blue", "yellow", "orange", "white", "black"];

  const handleFontSizeChange = (increment: boolean) => {
    onUpdate((prev) => {
      const step = 2;
      const nextSize = increment ? prev.fontSize + step : prev.fontSize - step;
      return {
        ...prev,
        fontSize: Math.min(Math.max(nextSize, 12), 48), // Keep size between 12px and 48px
      };
    });
  };

  const handleFontColorChange = (color: BaseColor | "default") => {
    onUpdate((prev) => ({ ...prev, fontColor: color }));
  };

  const handleBgColorChange = (color: BaseColor | "default") => {
    onUpdate((prev) => ({ ...prev, bgColor: color }));
  };

  const handleThemeChange = (mode: "bright" | "dark") => {
    onUpdate((prev) => ({ ...prev, themeMode: mode }));
  };

  return (
    <div
      id="reader-settings-box"
      className="p-6 bg-stone-950 text-white rounded-2xl shadow-2xl border border-stone-800 w-80 space-y-6 animate-in fade-in slide-in-from-top-4 duration-200"
    >
      <div className="flex items-center justify-between border-b pb-3 border-stone-800">
        <h3 className="font-sans font-bold text-sm text-white flex items-center gap-2">
          <Type className="w-4 h-4 text-white" />
          Reading Comfort Toolbar
        </h3>
        <button
          onClick={onReset}
          className="text-xs text-stone-300 hover:text-white border border-white/60 hover:border-white px-2.5 py-1 rounded-lg hover:bg-stone-900 transition-all flex items-center gap-1 cursor-pointer font-bold"
          title="Reset back to default styling"
        >
          <RefreshCw className="w-3 h-3" />
          Reset
        </button>
      </div>

      {/* Font Size adjustments */}
      <div className="space-y-2">
        <label className="text-[10.5px] uppercase tracking-wider text-white font-extrabold block mb-2">
          Font Scale
        </label>
        <div className="flex items-center gap-3">
          <button
            onClick={() => handleFontSizeChange(false)}
            className="flex-1 py-1.5 px-3 flex justify-center items-center rounded-lg border border-white/60 bg-stone-900 hover:bg-stone-800 text-stone-200 transition-all font-bold cursor-pointer"
            id="btn-font-decrease"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <span className="font-mono text-center w-14 font-bold text-white text-sm">
            {settings.fontSize}px
          </span>
          <button
            onClick={() => handleFontSizeChange(true)}
            className="flex-1 py-1.5 px-3 flex justify-center items-center rounded-lg border border-white/60 bg-stone-900 hover:bg-stone-800 text-stone-200 transition-all font-bold cursor-pointer"
            id="btn-font-increase"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Font Color selections */}
      <div className="space-y-2">
        <label className="text-[10.5px] uppercase tracking-wider text-white font-extrabold block mb-2">
          Text Coloring
        </label>
        <div className="grid grid-cols-4 gap-1.5">
          <button
            onClick={() => handleFontColorChange("default")}
            className={`py-1 text-[11px] rounded-lg border text-center font-extrabold transition-all cursor-pointer ${
              settings.fontColor === "default"
                ? "border-2 border-white bg-emerald-950 text-emerald-300"
                : "border-white/60 bg-stone-900 text-stone-400 hover:border-white hover:text-stone-200"
            }`}
          >
            Default
          </button>
          {colors.map((c) => (
            <button
              key={`font-${c}`}
              onClick={() => handleFontColorChange(c)}
              className={`py-1 text-[11px] rounded-lg border text-center capitalize transition-all flex items-center justify-center gap-1 cursor-pointer font-bold ${
                settings.fontColor === c
                  ? "border-2 border-white ring-2 ring-emerald-500/20 bg-stone-900"
                  : "border-white/60 bg-stone-900 text-stone-400 hover:border-white hover:text-stone-200"
              }`}
              style={{ color: c === "black" ? "#ffffff" : COLOR_MAP[c] }}
            >
              <span
                className="w-2 h-2 rounded-full inline-block border border-stone-700/40"
                style={{ backgroundColor: COLOR_MAP[c] }}
              />
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Background Color selections */}
      <div className="space-y-2">
        <label className="text-[10.5px] uppercase tracking-wider text-white font-extrabold block mb-2">
          Background Colour
        </label>
        <div className="grid grid-cols-4 gap-1.5">
          <button
            onClick={() => handleBgColorChange("default")}
            className={`py-1 text-[11px] rounded-lg border text-center font-extrabold transition-all cursor-pointer ${
              settings.bgColor === "default"
                ? "border-2 border-white bg-emerald-950 text-emerald-300"
                : "border-white/60 bg-stone-900 text-stone-400 hover:border-white hover:text-stone-200"
            }`}
          >
            Default
          </button>
          {colors.map((c) => (
            <button
              key={`bg-${c}`}
              onClick={() => handleBgColorChange(c)}
              className={`py-1 text-[11px] rounded-lg border text-center capitalize transition-all flex items-center justify-center gap-1 cursor-pointer font-bold ${
                settings.bgColor === c
                  ? "border-2 border-white ring-2 ring-emerald-500/25"
                  : "border-white/60 text-stone-400 hover:border-white hover:text-stone-200"
              }`}
              style={{
                backgroundColor: BG_COLOR_MAP[c],
                color: c === "white" ? "#1c1917" : c === "black" ? "#fdfbf7" : "#2d2a25",
              }}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Dark and Bright themes */}
      <div className="space-y-2">
        <label className="text-[10.5px] uppercase tracking-wider text-white font-extrabold block mb-2">
          Display Theme Mode
        </label>
        <div className="flex gap-2">
          <button
            onClick={() => handleThemeChange("bright")}
            className={`flex-grow py-2 px-3 flex items-center justify-center gap-1.5 text-xs rounded-lg font-bold transition-all cursor-pointer ${
              settings.themeMode === "bright"
                ? "border-2 border-white bg-stone-900 text-white shadow-sm"
                : "border-white/60 bg-stone-900 text-stone-400 hover:bg-stone-800 hover:text-white"
            }`}
          >
            <Sun className="w-3.5 h-3.5 text-amber-400" />
            Bright Mode
          </button>
          <button
            onClick={() => handleThemeChange("dark")}
            className={`flex-grow py-2 px-3 flex items-center justify-center gap-1.5 text-xs rounded-lg font-bold transition-all cursor-pointer ${
              settings.themeMode === "dark"
                ? "border-2 border-white bg-stone-900 text-white shadow-sm"
                : "border-white/60 bg-stone-900 text-stone-400 hover:bg-stone-800 hover:text-white"
            }`}
          >
            <Moon className="w-3.5 h-3.5 text-indigo-400" />
            Dark Mode
          </button>
        </div>
      </div>
    </div>
  );
}
