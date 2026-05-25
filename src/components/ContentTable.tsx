import React, { useState } from "react";
import { Writing } from "../types";
import { Search, Plus, BookOpen, Clock, FileText, CheckCircle2, AlertCircle, Trash2, Edit } from "lucide-react";

interface ContentTableProps {
  writings: Writing[];
  activeWritingId: string | null;
  onSelect: (writing: Writing) => void;
  isAdminMode: boolean;
  onCreateNew: () => void;
  onDelete?: (id: string, e: React.MouseEvent) => void;
}

export default function ContentTable({
  writings,
  activeWritingId,
  onSelect,
  isAdminMode,
  onCreateNew,
  onDelete
}: ContentTableProps) {
  const [searchQuery, setSearchQuery] = useState("");

  // Search logic. Supporting Kannada, Sanskrit, and English.
  // Standard string contains works perfectly on Devanagari, Kannada unicode, and standard ASCII English characters.
  const filteredWritings = writings.filter((w) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;

    const titleMatch = w.title.toLowerCase().includes(q);
    
    // Strip HTML tags for clean text search in content
    const cleanContent = w.content.replace(/<[^>]*>/g, "").toLowerCase();
    const contentMatch = cleanContent.includes(q);

    return titleMatch || contentMatch;
  });

  return (
    <div className="flex flex-col h-full bg-[#FDFBF7] dark:bg-stone-900 border-r border-stone-200 dark:border-stone-800 w-full md:w-80 lg:w-96">
      {/* Table Header */}
      <div className="p-4 border-b border-stone-200 dark:border-stone-800 space-y-3 bg-stone-50 dark:bg-stone-950">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-emerald-700 dark:text-emerald-500" />
            <h2 className="font-sans font-bold text-sm uppercase tracking-wider text-stone-800 dark:text-stone-200">
              Content Index
            </h2>
          </div>
          <span className="text-[10px] bg-stone-200 dark:bg-stone-800 text-stone-600 dark:text-stone-400 font-mono px-2 py-0.5 rounded-full">
            {filteredWritings.length} sheet{filteredWritings.length !== 1 && "s"}
          </span>
        </div>

        {/* Multilanguage Search Bar */}
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search (ಕನ್ನಡ | संस्कृतम् | English)..."
            className="w-full pl-9 pr-4 py-2 text-sm bg-white dark:bg-stone-850 text-black dark:text-black border border-stone-200 dark:border-stone-800 rounded-full focus:outline-none focus:ring-2 focus:ring-emerald-700/20 focus:border-emerald-700 transition-all font-sans"
            id="multi-language-search-bar"
          />
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-2 text-xs text-stone-400 hover:text-emerald-700 font-medium"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Writing Lists */}
      <div className="flex-grow overflow-y-auto divide-y divide-stone-100 dark:divide-stone-800/40">
        {filteredWritings.length === 0 ? (
          <div className="p-8 text-center text-stone-400 dark:text-stone-500 space-y-2">
            <FileText className="w-8 h-8 mx-auto stroke-1" />
            <p className="text-xs">No writings found matching search</p>
          </div>
        ) : (
          filteredWritings.map((writing) => {
            const isActive = activeWritingId === writing.id;
            // Clean plain text preview of the content
            const plainTextPreview = writing.content
              ? writing.content.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().substring(0, 75) + "..."
              : "Empty sheet";

            return (
              <div
                key={writing.id}
                onClick={() => onSelect(writing)}
                className={`p-4 cursor-pointer transition-all hover:bg-stone-50 dark:hover:bg-stone-850/40 flex items-start gap-3 relative ${
                  isActive
                    ? "bg-white dark:bg-stone-950 border-l-4 border-emerald-700 shadow-sm"
                    : "border-l-4 border-transparent"
                }`}
                id={`toc-item-${writing.id}`}
              >
                <div className="flex-grow space-y-1">
                  <div className="flex items-start justify-between gap-1.5">
                    <h3 className="font-sans font-semibold text-sm text-stone-900 dark:text-stone-100 line-clamp-2">
                      {writing.title}
                    </h3>

                    {/* Status badges for admin */}
                    {isAdminMode && (
                      <span className="flex-shrink-0">
                        {writing.published ? (
                          <span
                            className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-55 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 font-bold tracking-tight uppercase flex items-center gap-0.5 border border-emerald-100 dark:border-emerald-950"
                            title="Published"
                          >
                            <CheckCircle2 className="w-2.5 h-2.5" />
                            Pub
                          </span>
                        ) : (
                          <span
                            className="text-[10px] px-2 py-0.5 rounded-full bg-amber-55 dark:bg-amber-955/20 text-amber-600 dark:text-amber-400 font-bold tracking-tight uppercase flex items-center gap-0.5 border border-amber-100 dark:border-amber-950/30"
                            title="Draft Mode - invisible to readers"
                          >
                            <AlertCircle className="w-2.5 h-2.5" />
                            Draft
                          </span>
                        )}
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-stone-500 dark:text-stone-400 line-clamp-2 leading-relaxed font-sans">
                    {plainTextPreview}
                  </p>

                  <div className="flex items-center gap-1.5 text-[10px] text-stone-400 font-mono pt-1">
                    <Clock className="w-2.5 h-2.5 text-stone-400" />
                    <span>{new Date(writing.updatedAt).toLocaleDateString()}</span>
                  </div>
                </div>

                {/* Quick actions for admins */}
                {isAdminMode && onDelete && (
                  <button
                    onClick={(e) => onDelete(writing.id, e)}
                    className="p-1 hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:text-rose-600 dark:hover:text-rose-400 text-stone-300 dark:text-stone-600 rounded transition absolute right-3 bottom-3"
                    title="Delete permanently"
                    id={`btn-delete-writing-${writing.id}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Admin New creation area at bottom */}
      {isAdminMode && (
        <div className="p-4 bg-stone-50 dark:bg-stone-950 border-t border-stone-200 dark:border-stone-800">
          <button
            onClick={onCreateNew}
            className="w-full py-2.5 px-4 bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white font-bold text-sm rounded-full shadow-sm hover:shadow transition-all flex items-center justify-center gap-2 cursor-pointer"
            id="btn-create-new-sheet"
          >
            <Plus className="w-4 h-4" />
            + New Sheet
          </button>
        </div>
      )}
    </div>
  );
}
