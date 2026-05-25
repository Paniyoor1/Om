import React from "react";
import { Writing, ReaderSettings, COLOR_MAP, BG_COLOR_MAP } from "../types";
import { Clock, BookOpen, ChevronRight, FileText } from "lucide-react";

interface ReaderPaneProps {
  writing: Writing | null;
  settings: ReaderSettings;
  onOpenToc: () => void; // For mobile toggle
}

export default function ReaderPane({ writing, settings, onOpenToc }: ReaderPaneProps) {
  if (!writing) {
    return (
      <div className="flex-grow flex flex-col items-center justify-center p-8 bg-[#FDFBF7] dark:bg-stone-900 text-center space-y-4">
        <div className="w-16 h-16 bg-emerald-100/50 dark:bg-emerald-950/40 rounded-full flex items-center justify-center text-emerald-700 dark:text-emerald-400">
          <BookOpen className="w-8 h-8" />
        </div>
        <div className="space-y-1 max-w-sm">
          <h3 className="font-sans font-bold text-lg text-stone-950 dark:text-stone-100">
            Welcome to LipiSutra
          </h3>
          <p className="text-xs text-stone-500 dark:text-stone-450 leading-relaxed font-sans">
            Select a manuscript sheet from the index on the side to start reading. Use the Reading Toolbar at the top right to adjust layout theme, font scales, and background paper comfort.
          </p>
        </div>
        <button
          onClick={onOpenToc}
          className="md:hidden px-4 py-2 bg-black hover:bg-stone-850 text-white font-bold text-xs rounded-full transition-all cursor-pointer"
        >
          Back
        </button>
      </div>
    );
  }

  // Formatting settings overrides
  const contentStyle: React.CSSProperties = {
    fontSize: `${settings.fontSize}px`,
    lineHeight: "1.75",
  };

  const isDark = settings.themeMode === "dark";

  // Assign font color if user override exists (default adapts to theme)
  const defaultFontColor = isDark ? "#f5f5f4" : "#191715";
  const fontColorVal = settings.fontColor !== "default" ? COLOR_MAP[settings.fontColor] : defaultFontColor;
  contentStyle.color = fontColorVal;

  // Assign background color if user override exists (default adapts to theme)
  const isCustomBg = settings.bgColor !== "default";
  const paperBgColor = isCustomBg 
    ? BG_COLOR_MAP[settings.bgColor] 
    : (isDark ? "#1c1917" : "#ffffff");

  // Custom styling rules for rich content tags inside contentEditable result
  // If user sets a custom text or background color, we may need to handle contrast, or just apply it directly
  const paperStyle: React.CSSProperties = {
    backgroundColor: paperBgColor,
    color: fontColorVal,
  };

  return (
    <div className="flex-grow flex flex-col h-full bg-stone-100 dark:bg-stone-950 overflow-y-auto">
      {/* Mobile Table of Contents Banner is now Back Button index banner */}
      <div className="md:hidden py-2 px-4 bg-white dark:bg-stone-900 border-b border-stone-200 dark:border-stone-800 flex items-center gap-2 font-bold">
        <button
          onClick={onOpenToc}
          className="text-xs font-bold text-black dark:text-white flex items-center gap-1 cursor-pointer"
        >
          Back
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
        <div className="w-[1px] h-3 bg-stone-300 dark:bg-stone-700 mx-1" />
        <span className="text-xs text-stone-500 line-clamp-1">{writing.title}</span>
      </div>

      <div className="flex-1 p-6 md:p-8 max-w-4xl mx-auto w-full">
        {/* The Writing Paper Card */}
        <article
          id={`reader-paper-card-${writing.id}`}
          className="shadow-lg rounded-2xl p-6 md:p-12 border border-stone-200 dark:border-stone-800 transition-all"
          style={paperStyle}
        >
          {/* Header */}
          <div className="pb-6 mb-6 border-b border-stone-200/60 dark:border-stone-800">
            <h1
              className="text-3xl font-sans font-bold tracking-tight mb-3 leading-tight"
              style={{
                color: fontColorVal,
              }}
              id={`reader-sheet-heading-${writing.id}`}
            >
              {writing.title}
            </h1>
            
            <div className="flex flex-wrap items-center gap-4 text-[11px] text-stone-400 dark:text-stone-500 font-mono">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                Published {new Date(writing.updatedAt).toLocaleDateString()}
              </span>
              <span className="flex items-center gap-1">
                <FileText className="w-3.5 h-3.5" />
                Manuscript Card
              </span>
            </div>
          </div>

          {/* Core Content Layer (No input editing, only viewing) */}
          <div
            id="reader-rendered-content"
            className="prose dark:prose-invert max-w-none break-words font-serif text-stone-800 dark:text-stone-100 prose-stone leading-relaxed"
            style={contentStyle}
            dangerouslySetInnerHTML={{ __html: writing.content }}
          />
        </article>
      </div>
    </div>
  );
}
