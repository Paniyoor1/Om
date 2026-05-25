import React, { useRef, useEffect, useState } from "react";
import { Writing } from "../types";
import {
  Bold,
  Italic,
  Underline,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Heading1,
  Heading2,
  List,
  ListOrdered,
  Type,
  Highlighter,
  RotateCcw,
  RotateCw,
  Eraser,
  Save,
  Globe,
  Archive,
  ArrowLeft,
  Eye,
  Check
} from "lucide-react";

interface AdminEditorProps {
  writing: Writing;
  onSave: (id: string, updates: Partial<Writing>) => Promise<void>;
  onClose: () => void;
  onPreview: () => void;
}

export default function AdminEditor({ writing, onSave, onClose, onPreview }: AdminEditorProps) {
  const [title, setTitle] = useState(writing.title);
  const [published, setPublished] = useState(writing.published);
  const editorRef = useRef<HTMLDivElement>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showHighlightPicker, setShowHighlightPicker] = useState(false);
  const [showSizePicker, setShowSizePicker] = useState(false);
  const [tempSelectedSize, setTempSelectedSize] = useState<string | null>(null);

  // Enable modern CSS style generation instead of obsolete html tags
  useEffect(() => {
    try {
      document.execCommand("styleWithCSS", false, "true");
    } catch (e) {
      console.warn("CSS styles command not supported in browser:", e);
    }
  }, []);

  // Sync state if writing changes
  useEffect(() => {
    setTitle(writing.title);
    setPublished(writing.published);
    if (editorRef.current) {
      editorRef.current.innerHTML = writing.content;
    }
  }, [writing]);

  const execCommand = (command: string, value = "") => {
    if (editorRef.current) {
      editorRef.current.focus();
    }
    document.execCommand(command, false, value);
  };

  const formatBlockTo = (tagName: string) => {
    if (editorRef.current) {
      editorRef.current.focus();
    }
    const tag = tagName.toLowerCase().replace(/[<>]/g, "");
    try {
      document.execCommand("formatBlock", false, `<${tag.toUpperCase()}>`);
    } catch (e) {
      try {
        document.execCommand("formatBlock", false, tag);
      } catch (err) {
        console.error("formatBlock failed:", err);
      }
    }
  };

  const applyFontSize = (sizeValue: string) => {
    if (editorRef.current) {
      editorRef.current.focus();
    }
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;
    const range = selection.getRangeAt(0);
    if (!range || range.collapsed) return;
    
    try {
      const span = document.createElement("span");
      span.style.fontSize = sizeValue;
      const fragment = range.extractContents();
      span.appendChild(fragment);
      range.insertNode(span);
      
      selection.removeAllRanges();
      const newRange = document.createRange();
      newRange.selectNodeContents(span);
      selection.addRange(newRange);
    } catch (e) {
      console.error("applyFontSize font wrap failed:", e);
      document.execCommand("fontSize", false, "4");
    }
  };

  const fontSizes = [
    { name: "12px", value: "12px" },
    { name: "14px", value: "14px" },
    { name: "16px", value: "16px" },
    { name: "18px", value: "18px" },
    { name: "20px", value: "20px" },
    { name: "22px", value: "22px" },
    { name: "24px", value: "24px" },
    { name: "26px", value: "26px" },
    { name: "28px", value: "28px" },
    { name: "30px", value: "30px" },
    { name: "32px", value: "32px" },
    { name: "36px", value: "36px" },
    { name: "40px", value: "40px" },
    { name: "44px", value: "44px" },
    { name: "48px", value: "48px" }
  ];

  const handleSave = async (forcePublishState?: boolean) => {
    const nextPublished = forcePublishState !== undefined ? forcePublishState : published;
    setIsSaving(true);
    try {
      const currentContent = editorRef.current ? editorRef.current.innerHTML : "";
      await onSave(writing.id, {
        title: title.trim() || "Untitled Sheet",
        content: currentContent,
        published: nextPublished,
      });
      setPublished(nextPublished);
    } catch (err) {
      console.error("Save failure:", err);
    } finally {
      setIsSaving(false);
    }
  };

  const textColors = [
    { name: "Black", hex: "#000000" },
    { name: "Dark Gray", hex: "#4b5563" },
    { name: "Red", hex: "#ef4444" },
    { name: "Green", hex: "#10b981" },
    { name: "Blue", hex: "#3b82f6" },
    { name: "Yellow", hex: "#eab308" },
    { name: "Orange", hex: "#f97316" },
    { name: "White", hex: "#ffffff" }
  ];

  const highlightColors = [
    { name: "None", hex: "" },
    { name: "Yellow Highlight", hex: "#fef08a" },
    { name: "Green Highlight", hex: "#bbf7d0" },
    { name: "Blue Highlight", hex: "#bfdbfe" },
    { name: "Pink Highlight", hex: "#fbcfe8" },
    { name: "Orange Highlight", hex: "#fed7aa" }
  ];

  return (
    <div className="flex flex-col h-full bg-stone-100 dark:bg-stone-950 border-l border-stone-200 dark:border-stone-800">
      {/* Editor Header / Action Bar */}
      <div className="px-6 py-4 bg-white dark:bg-stone-900 border-b border-stone-200 dark:border-stone-800 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={onClose}
            className="p-2 -ml-2 rounded-full text-stone-500 hover:bg-stone-50 dark:hover:bg-stone-800 transition"
            title="Go back to list"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-stone-600 dark:text-stone-300 tracking-tight">Manuscript Writer</h2>
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-tight ${
                  published
                    ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900"
                    : "bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-900"
                }`}
              >
                {published ? "Published" : "Draft (Incomplete)"}
              </span>
            </div>
            <p className="text-[10px] text-stone-400">Changes sync instantly when hitting Draft or Publish</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Preview action */}
          <button
            onClick={onPreview}
            className="px-4 py-2 bg-stone-100 hover:bg-stone-200 dark:bg-stone-850 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-200 text-xs font-bold rounded-full transition-all flex items-center gap-1.5"
            title="View as reader"
          >
            <Eye className="w-3.5 h-3.5" />
            Reader View
          </button>

          {/* Save Draft Action */}
          <button
            onClick={() => handleSave(false)}
            disabled={isSaving}
            className="px-4 py-2 bg-white border border-stone-250 dark:border-stone-700 hover:bg-stone-50 dark:bg-stone-800 dark:hover:bg-stone-755 text-stone-700 dark:text-stone-200 text-xs font-bold rounded-full transition-all flex items-center gap-1.5 disabled:opacity-50"
            title="Save as Draft. This stays private from readers."
          >
            {isSaving ? (
              <span className="w-3.5 h-3.5 border-2 border-emerald-700 border-t-transparent rounded-full animate-spin" />
            ) : (
              <Archive className="w-3.5 h-3.5 text-amber-500" />
            )}
            Save Draft
          </button>

          {/* Publish Action */}
          <button
            onClick={() => handleSave(true)}
            disabled={isSaving}
            className={`px-5 py-2 text-xs font-bold rounded-full transition-all flex items-center gap-1.5 disabled:opacity-50 text-white ${
              published
                ? "bg-emerald-800 hover:bg-emerald-900 shadow-sm"
                : "bg-emerald-700 hover:bg-emerald-800 shadow-sm"
            }`}
            title="Publish to readers immediately"
          >
            <Globe className="w-3.5 h-3.5" />
            {published ? "Update Published" : "Publish Now"}
          </button>
        </div>
      </div>

      {/* Editor Main Controls Toolbar */}
      <div className="bg-stone-50 dark:bg-stone-900/60 px-6 py-2.5 border-b border-stone-200 dark:border-stone-800 flex flex-wrap gap-1.5 items-center">
        {/* Style selection */}
        <div className="flex bg-white dark:bg-stone-800 rounded-lg p-0.5 border border-stone-200 dark:border-stone-700">
          <button
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => execCommand("bold")}
            className="p-1.5 hover:bg-stone-100 dark:hover:bg-stone-700 rounded text-stone-700 dark:text-stone-200"
            title="Bold (Ctrl+B)"
          >
            <Bold className="w-4 h-4" />
          </button>
          <button
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => execCommand("italic")}
            className="p-1.5 hover:bg-stone-100 dark:hover:bg-stone-700 rounded text-stone-700 dark:text-stone-200"
            title="Italic (Ctrl+I)"
          >
            <Italic className="w-4 h-4" />
          </button>
          <button
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => execCommand("underline")}
            className="p-1.5 hover:bg-stone-100 dark:hover:bg-stone-700 rounded text-stone-700 dark:text-stone-200"
            title="Underline (Ctrl+U)"
          >
            <Underline className="w-4 h-4" />
          </button>
        </div>

        <div className="w-[1px] h-6 bg-stone-250 dark:bg-stone-700" />

        {/* Headings */}
        <div className="flex bg-white dark:bg-stone-800 rounded-lg p-0.5 border border-stone-200 dark:border-stone-700">
          <button
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => formatBlockTo("h1")}
            className="p-1.5 hover:bg-stone-100 dark:hover:bg-stone-700 rounded text-stone-700 dark:text-stone-200 font-bold text-xs"
            title="Heading 1"
          >
            <span className="flex items-center gap-0.5">
              <Heading1 className="w-4 h-4" />
            </span>
          </button>
          <button
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => formatBlockTo("h2")}
            className="p-1.5 hover:bg-stone-100 dark:hover:bg-stone-700 rounded text-stone-700 dark:text-stone-205 font-bold text-xs"
            title="Heading 2"
          >
            <span className="flex items-center gap-0.5">
              <Heading2 className="w-4 h-4" />
            </span>
          </button>
          <button
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => formatBlockTo("p")}
            className="p-1.5 hover:bg-stone-100 dark:hover:bg-stone-700 rounded text-stone-700 dark:text-stone-200 text-xs px-2 font-bold"
            title="Normal Paragraph text"
          >
            Normal
          </button>
        </div>

        <div className="w-[1px] h-6 bg-stone-250 dark:bg-stone-700" />

        {/* Alignments */}
        <div className="flex bg-white dark:bg-stone-800 rounded-lg p-0.5 border border-stone-200 dark:border-stone-700">
          <button
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => execCommand("justifyLeft")}
            className="p-1.5 hover:bg-stone-100 dark:hover:bg-stone-700 rounded text-stone-700 dark:text-stone-200"
            title="Align Left"
          >
            <AlignLeft className="w-4 h-4" />
          </button>
          <button
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => execCommand("justifyCenter")}
            className="p-1.5 hover:bg-stone-100 dark:hover:bg-stone-700 rounded text-stone-700 dark:text-stone-200"
            title="Align Center"
          >
            <AlignCenter className="w-4 h-4" />
          </button>
          <button
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => execCommand("justifyRight")}
            className="p-1.5 hover:bg-stone-100 dark:hover:bg-stone-700 rounded text-stone-700 dark:text-stone-200"
            title="Align Right"
          >
            <AlignRight className="w-4 h-4" />
          </button>
          <button
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => execCommand("justifyFull")}
            className="p-1.5 hover:bg-stone-100 dark:hover:bg-stone-700 rounded text-stone-700 dark:text-stone-200"
            title="Justify Align"
          >
            <AlignJustify className="w-4 h-4" />
          </button>
        </div>

        <div className="w-[1px] h-6 bg-stone-250 dark:bg-stone-700" />

        {/* Lists */}
        <div className="flex bg-white dark:bg-stone-800 rounded-lg p-0.5 border border-stone-200 dark:border-stone-700">
          <button
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => execCommand("insertUnorderedList")}
            className="p-1.5 hover:bg-stone-100 dark:hover:bg-stone-700 rounded text-stone-700 dark:text-stone-200"
            title="Bullet List"
          >
            <List className="w-4 h-4" />
          </button>
          <button
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => execCommand("insertOrderedList")}
            className="p-1.5 hover:bg-stone-100 dark:hover:bg-stone-700 rounded text-stone-700 dark:text-stone-200"
            title="Numbered List"
          >
            <ListOrdered className="w-4 h-4" />
          </button>
        </div>

        <div className="w-[1px] h-6 bg-stone-250 dark:bg-stone-700" />

        {/* Font Color dropdown picker */}
        <div className="relative">
          <button
            onClick={() => {
              setShowColorPicker(!showColorPicker);
              setShowHighlightPicker(false);
              setShowSizePicker(false);
            }}
            className="flex items-center gap-1.5 bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-lg px-3 py-1.5 text-xs text-stone-700 dark:text-stone-250 hover:bg-stone-50 dark:hover:bg-stone-700"
            title="Change Text Color"
          >
            <Type className="w-3.5 h-3.5 text-emerald-600" />
            <span className="font-bold">Text Color</span>
          </button>
          {showColorPicker && (
            <div className="absolute left-0 mt-1 z-40 bg-white dark:bg-stone-850 border border-stone-200 dark:border-stone-800 rounded-xl shadow-xl p-2.5 w-48 grid grid-cols-4 gap-1.5">
              {textColors.map((color) => (
                <button
                  key={color.hex}
                  onClick={() => {
                    execCommand("foreColor", color.hex);
                    setShowColorPicker(false);
                  }}
                  className="w-full h-8 rounded border border-stone-200 dark:border-stone-700 cursor-pointer"
                  style={{ backgroundColor: color.hex }}
                  title={color.name}
                />
              ))}
            </div>
          )}
        </div>

        {/* Highlight dropdown picker */}
        <div className="relative">
          <button
            onClick={() => {
              setShowHighlightPicker(!showHighlightPicker);
              setShowColorPicker(false);
              setShowSizePicker(false);
            }}
            className="flex items-center gap-1.5 bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-lg px-3 py-1.5 text-xs text-stone-700 dark:text-stone-250 hover:bg-stone-50 dark:hover:bg-stone-700"
            title="Highlight Text BackColor"
          >
            <Highlighter className="w-3.5 h-3.5 text-amber-500" />
            <span className="font-bold">Highlight</span>
          </button>
          {showHighlightPicker && (
            <div className="absolute left-0 mt-1 z-40 bg-white dark:bg-stone-850 border border-stone-200 dark:border-stone-800 rounded-xl shadow-xl p-2 w-48 text-left space-y-1">
              {highlightColors.map((color) => (
                <button
                  key={color.hex}
                  onClick={() => {
                    execCommand("hiliteColor", color.hex || "rgba(0,0,0,0)");
                    setShowHighlightPicker(false);
                  }}
                  className="w-full py-1.5 px-2 rounded-lg hover:bg-stone-50 dark:hover:bg-stone-850 flex items-center gap-2 text-xs text-stone-700 dark:text-stone-200 cursor-pointer"
                >
                  <span
                    className="w-4 h-4 rounded border border-stone-250"
                    style={{ backgroundColor: color.hex || "#ffffff" }}
                  />
                  <span>{color.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Text Size dropdown picker */}
        <div className="relative">
          <button
            onClick={() => {
              const nextShow = !showSizePicker;
              setShowSizePicker(nextShow);
              setShowColorPicker(false);
              setShowHighlightPicker(false);
              if (nextShow) {
                // Stash or reset default size
                setTempSelectedSize(null);
              }
            }}
            className="flex items-center gap-1.5 bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-lg px-3 py-1.5 text-xs text-stone-700 dark:text-stone-250 hover:bg-stone-50 dark:hover:bg-stone-700"
            title="Change Text Size"
          >
            <Type className="w-3.5 h-3.5 text-blue-500" />
            <span className="font-bold">Text Size</span>
          </button>
          {showSizePicker && (
            <div className="absolute left-0 mt-1 z-40 bg-white dark:bg-stone-850 border border-stone-200 dark:border-stone-800 rounded-xl shadow-xl p-2 w-44 text-left space-y-1 flex flex-col">
              <div className="max-h-60 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
                {fontSizes.map((size) => {
                  const isSelected = tempSelectedSize === size.value;
                  return (
                    <button
                      key={size.value}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => {
                        setTempSelectedSize(size.value);
                      }}
                      className={`w-full text-left py-1.5 px-2.5 rounded-lg text-xs cursor-pointer font-bold transition-all flex items-center justify-between ${
                        isSelected
                          ? "bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900"
                          : "hover:bg-stone-100 dark:hover:bg-stone-800 text-stone-700 dark:text-stone-200"
                      }`}
                    >
                      <span>{size.name}</span>
                      {isSelected && <Check className="w-3.5 h-3.5 text-emerald-500" strokeWidth={3} />}
                    </button>
                  );
                })}
              </div>
              <div className="h-[1px] bg-stone-150 dark:bg-stone-800 my-1 shrink-0" />
              <div className="flex gap-1.5 shrink-0 pt-1">
                <button
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    setShowSizePicker(false);
                    setTempSelectedSize(null);
                  }}
                  className="flex-1 text-center py-1.5 bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-750 text-stone-700 dark:text-stone-300 text-[10px] font-bold rounded-lg transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    if (tempSelectedSize) {
                      applyFontSize(tempSelectedSize);
                    }
                    setShowSizePicker(false);
                  }}
                  disabled={!tempSelectedSize}
                  className="flex-1 text-center py-1.5 bg-black hover:bg-stone-800 dark:bg-white dark:hover:bg-stone-105 text-white dark:text-black text-[10px] font-bold rounded-lg transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  OK
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Quick Eraser & Undo/Redo */}
        <div className="flex bg-white dark:bg-stone-800 rounded-lg p-0.5 border border-stone-200 dark:border-stone-700">
          <button
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => execCommand("removeFormat")}
            className="p-1.5 hover:bg-stone-100 dark:hover:bg-stone-700 rounded text-stone-700 dark:text-stone-200"
            title="Clear text formatting"
          >
            <Eraser className="w-4 h-4 text-rose-500" />
          </button>
          <button
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => execCommand("undo")}
            className="p-1.5 hover:bg-stone-100 dark:hover:bg-stone-700 rounded text-stone-700 dark:text-stone-200"
            title="Undo (Ctrl+Z)"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => execCommand("redo")}
            className="p-1.5 hover:bg-stone-100 dark:hover:bg-stone-700 rounded text-stone-700 dark:text-stone-200"
            title="Redo (Ctrl+Y)"
          >
            <RotateCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Editor Body Canvas */}
      <div className="flex-1 p-8 overflow-y-auto max-w-4xl mx-auto w-full">
        {/* Paper Container sheet */}
        <div className="bg-white dark:bg-stone-900 min-h-[700px] shadow-xl border border-stone-200 dark:border-stone-800 rounded-2xl p-10 font-sans focus-within:ring-2 focus-within:ring-emerald-700/20 transition-all">
          {/* Synchronized Content block & Sheet Heading */}
          <div className="pb-6 mb-6 border-b border-stone-200 dark:border-stone-800 space-y-2">
            <label className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-widest block">
              Manuscript Document Heading
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter Content Heading..."
              className="w-full text-3xl font-bold font-sans text-stone-900 dark:text-white border-none outline-none focus:ring-0 p-0 placeholder-stone-300 dark:placeholder-stone-700 bg-transparent"
            />
            <p className="text-[11px] text-stone-400">
              This heading matches and populates the sidebar content list index automatically.
            </p>
          </div>

          {/* Actual contentEditable Area */}
          <div
            ref={editorRef}
            contentEditable
            id="rich-editor-sheet-body"
            className="outline-none min-h-[500px] prose dark:prose-invert max-w-none text-stone-800 dark:text-stone-100 text-base leading-relaxed font-serif"
            placeholder="Start writing anything here..."
          />
        </div>
      </div>
    </div>
  );
}
