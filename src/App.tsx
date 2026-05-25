import React, { useState, useEffect } from "react";
import { Writing, ReaderSettings } from "./types";
import SettingsPanel from "./components/SettingsPanel";
import ContentTable from "./components/ContentTable";
import ReaderPane from "./components/ReaderPane";
import AdminEditor from "./components/AdminEditor";
import logoImg from "./assets/images/lipisutra_logo_1779681185287.png";
import {
  Settings,
  Lock,
  Unlock,
  Eye,
  Settings2,
  Calendar,
  X,
  Plus,
  Loader2,
  LockKeyhole,
  CheckCircle2,
  Users,
  Feather,
  Trash2,
  AlertTriangle
} from "lucide-react";

const DEFAULT_SETTINGS: ReaderSettings = {
  fontSize: 18,
  fontColor: "default",
  bgColor: "default",
  themeMode: "bright"
};

export default function App() {
  const [writings, setWritings] = useState<Writing[]>([]);
  const [activeWriting, setActiveWriting] = useState<Writing | null>(null);
  const [loading, setLoading] = useState(true);

  // Reader Settings
  const [settings, setSettings] = useState<ReaderSettings>(() => {
    const saved = localStorage.getItem("readerSettings");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (err) {
        return DEFAULT_SETTINGS;
      }
    }
    return DEFAULT_SETTINGS;
  });

  // Toggle dropdown for settings
  const [showSettings, setShowSettings] = useState(false);
  const settingsRef = React.useRef<HTMLDivElement | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  // Close Settings panel when clicking outside "Reading Comfort Toolbar"
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (showSettings && settingsRef.current && !settingsRef.current.contains(event.target as Node)) {
        setShowSettings(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [showSettings]);

  // Admin access states
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(() => {
    return localStorage.getItem("isAdminUnlocked") === "true";
  });
  const [currentMode, setCurrentMode] = useState<"reader" | "admin">("reader");
  const [showUnlockModal, setShowUnlockModal] = useState(false);
  const [passwordInput, setPasswordInput] = useState("");
  const [unlockError, setUnlockError] = useState("");

  // Sheet creation states
  const [showHeadingModal, setShowHeadingModal] = useState(false);
  const [newHeadingInput, setNewHeadingInput] = useState("");
  const [createError, setCreateError] = useState("");

  // Responsiveness toggles
  const [isMobileTocOpen, setIsMobileTocOpen] = useState(true);

  // Site Configuration States
  const [siteName, setSiteName] = useState("LipiSutra");
  const [siteLogo, setSiteLogo] = useState("");
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [newConfigName, setNewConfigName] = useState("");
  const [newConfigLogo, setNewConfigLogo] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [configError, setConfigError] = useState("");
  const [isSavingConfig, setIsSavingConfig] = useState(false);
  const [showConfigConfirmModal, setShowConfigConfirmModal] = useState(false);

  const fetchSiteConfig = async () => {
    try {
      const res = await fetch("/api/config");
      if (res.ok) {
        const data = await res.json();
        if (data.name) setSiteName(data.name);
        if (data.logo !== undefined) setSiteLogo(data.logo);
      }
    } catch (err) {
      console.error("Failed to load site config:", err);
    }
  };

  useEffect(() => {
    fetchSiteConfig();
  }, []);

  // Sync settings with localStorage and HTML theme class name
  useEffect(() => {
    localStorage.setItem("readerSettings", JSON.stringify(settings));
    const h = document.documentElement;
    if (settings.themeMode === "dark") {
      h.classList.add("dark");
    } else {
      h.classList.remove("dark");
    }
  }, [settings]);

  // Sync writings from Express full stack backend
  const fetchWritings = async () => {
    setLoading(true);
    try {
      const headers: Record<string, string> = {};
      if (isAdminUnlocked) {
        headers["Authorization"] = "Bearer 1083";
      }

      const res = await fetch("/api/writings", { headers });
      if (res.ok) {
        const data = await res.json();
        setWritings(data);
        
        // Auto select first item if none active
        if (data.length > 0 && !activeWriting) {
          // If in reader mode, select has published first
          setActiveWriting(data[0]);
        }
      }
    } catch (err) {
      console.error("Failed to load writings:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWritings();
  }, [isAdminUnlocked]);

  // Handle subtle unlock key combo or check query params on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("admin") === "true" || params.get("mode") === "admin") {
      setShowUnlockModal(true);
    }
  }, []);

  const handleUnlockAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput.trim() === "1083") {
      setIsAdminUnlocked(true);
      setCurrentMode("admin");
      localStorage.setItem("isAdminUnlocked", "true");
      setShowUnlockModal(false);
      setPasswordInput("");
      setUnlockError("");
      // Refresh to include draft articles in list
      fetchWritings();
    } else {
      setUnlockError("Incorrect password. Please try again.");
    }
  };

  const handleLockAdmin = () => {
    setIsAdminUnlocked(false);
    setCurrentMode("reader");
    localStorage.removeItem("isAdminUnlocked");
    setActiveWriting(null);
    fetchWritings();
  };

  const longPressTimerRef = React.useRef<NodeJS.Timeout | null>(null);
  const [isPressingLock, setIsPressingLock] = useState(false);

  const startLongPress = (e: React.MouseEvent | React.TouchEvent) => {
    setIsPressingLock(true);
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
    }
    longPressTimerRef.current = setTimeout(() => {
      setShowUnlockModal(true);
      setIsPressingLock(false);
      if (navigator.vibrate) {
        try {
          navigator.vibrate(50);
        } catch (_) {}
      }
    }, 1000); // 1 second hold required
  };

  const cancelLongPress = () => {
    setIsPressingLock(false);
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      if (longPressTimerRef.current) {
        clearTimeout(longPressTimerRef.current);
      }
    };
  }, []);

  // Create article handler
  const handleCreateWriting = async (e: React.FormEvent) => {
    e.preventDefault();
    const heading = newHeadingInput.trim();
    if (!heading) {
      setCreateError("Heading is required");
      return;
    }

    try {
      const res = await fetch("/api/writings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer 1083",
        },
        body: JSON.stringify({
          title: heading,
          content: `<h1>${heading}</h1><p>Start editing this sheet...</p>`,
          published: false, // Default drafts
        }),
      });

      if (res.ok) {
        const newWriting = await res.json();
        setWritings((prev) => [...prev, newWriting]);
        setActiveWriting(newWriting);
        setShowHeadingModal(false);
        setNewHeadingInput("");
        setCreateError("");
        setIsMobileTocOpen(false); // Close list on mobile to focus on editing canvas
      } else {
        const err = await res.json();
        setCreateError(err.error || "Failed to create sheet");
      }
    } catch (err) {
      setCreateError("Network error. Could not create sheet.");
    }
  };

  // Save/Update article handler
  const handleSaveWriting = async (id: string, updates: Partial<Writing>) => {
    try {
      const res = await fetch(`/api/writings/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer 1083",
        },
        body: JSON.stringify(updates),
      });

      if (res.ok) {
        const updated = await res.json();
        setWritings((prev) => prev.map((w) => (w.id === id ? updated : w)));
        setActiveWriting(updated);
      } else {
        console.error("Failed to save changes");
      }
    } catch (err) {
      console.error("Network error during save:", err);
    }
  };

  // Delete article triggers & custom confirmation modal handler
  const [writingToDelete, setWritingToDelete] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDeleteWriting = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setWritingToDelete(id);
    setShowDeleteModal(true);
    setDeleteError("");
  };

  const confirmDeleteWriting = async () => {
    if (!writingToDelete) return;
    setIsDeleting(true);
    setDeleteError("");

    try {
      const res = await fetch(`/api/writings/${writingToDelete}`, {
        method: "DELETE",
        headers: {
          "Authorization": "Bearer 1083",
        },
      });

      if (res.ok) {
        setWritings((prev) => prev.filter((w) => w.id !== writingToDelete));
        if (activeWriting?.id === writingToDelete) {
          setActiveWriting(null);
        }
        setShowDeleteModal(false);
        setWritingToDelete(null);
      } else {
        const errorData = await res.json().catch(() => ({}));
        setDeleteError(errorData.error || "Failed to delete sheet layout. Access denied.");
      }
    } catch (err) {
      setDeleteError("Network error. Could not delete the selected sheet.");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleResetSettings = () => {
    setSettings(DEFAULT_SETTINGS);
  };

  // Save Website Config
  const handleSaveConfig = async () => {
    setIsSavingConfig(true);
    setConfigError("");
    try {
      const res = await fetch("/api/config", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer 1083",
        },
        body: JSON.stringify({
          name: newConfigName.trim(),
          logo: newConfigLogo
        }),
      });

      if (res.ok) {
        setSiteName(newConfigName.trim());
        setSiteLogo(newConfigLogo);
        setShowConfigConfirmModal(false);
        setShowConfigModal(false);
      } else {
        const data = await res.json().catch(() => ({}));
        setConfigError(data.error || "Failed to update configuration.");
        setShowConfigConfirmModal(false);
      }
    } catch (err) {
      setConfigError("Network error. Could not update website configuration.");
      setShowConfigConfirmModal(false);
    } finally {
      setIsSavingConfig(false);
    }
  };

  const handleLogoFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      setConfigError("Please upload a valid image file.");
      return;
    }
    if (file.size > 600 * 1024) {
      setConfigError("Logo file must be under 600KB to ensure smooth network sync.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result && typeof e.target.result === "string") {
        setNewConfigLogo(e.target.result);
        setConfigError("");
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleLogoFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFBF7] dark:bg-stone-900 flex flex-col font-sans transition-colors duration-200 text-stone-800 dark:text-stone-100">
      
      {/* Top Banner & Control Rail */}
      <header className="bg-white dark:bg-stone-950 border-b border-stone-200 dark:border-stone-800 h-16 px-6 flex items-center justify-between sticky top-0 z-30 shadow-sm">
        <div className="flex items-center gap-3">
          <img
            src={siteLogo || logoImg}
            alt={siteName}
            className="w-10 h-10 object-contain rounded-xl border border-stone-250 dark:border-stone-850 shadow-sm duration-300 hover:scale-[1.05]"
            referrerPolicy="no-referrer"
          />
          <div>
            <h1 className="font-sans font-bold text-base text-stone-900 dark:text-white tracking-tight">
              {siteName}
            </h1>
          </div>
        </div>

        {/* Mode Toggles & Settings controls */}
        <div className="flex items-center gap-2">
          {/* Admin controller bar: Show 2 modes if unlocked */}
          {isAdminUnlocked ? (
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setNewConfigName(siteName);
                  setNewConfigLogo(siteLogo);
                  setShowConfigModal(true);
                  setConfigError("");
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 border border-stone-250 dark:border-stone-700 hover:bg-stone-50 dark:hover:bg-stone-850 text-xs font-bold rounded-full text-stone-700 dark:text-stone-300 transition cursor-pointer"
                title="Configure Website Brand Properties"
              >
                <Settings2 className="w-3.5 h-3.5 text-sky-500" />
                Configure Site
              </button>

              <div className="flex bg-stone-100 dark:bg-stone-900 p-1 rounded-full border border-stone-200 dark:border-stone-800">
                <button
                  onClick={() => {
                    setCurrentMode("reader");
                    fetchWritings(); // Reload published only if we switch
                  }}
                  className={`flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold rounded-full transition-all cursor-pointer ${
                    currentMode === "reader"
                      ? "bg-stone-900 text-white dark:bg-stone-800 shadow-sm"
                      : "text-stone-500 hover:text-stone-900 dark:text-stone-400"
                  }`}
                  id="toggle-mode-reader"
                >
                  <Eye className="w-3.5 h-3.5 text-emerald-500" />
                  Reader Mode
                </button>
                <button
                  onClick={() => setCurrentMode("admin")}
                  className={`flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold rounded-full transition-all cursor-pointer ${
                    currentMode === "admin"
                      ? "bg-stone-900 text-white dark:bg-stone-800 shadow-sm"
                      : "text-stone-500 hover:text-stone-900 dark:text-stone-400"
                  }`}
                  id="toggle-mode-admin"
                >
                  <LockKeyhole className="w-3.5 h-3.5 text-amber-500" />
                  Admin Mode
                </button>
                
                <button
                  onClick={handleLockAdmin}
                  className="p-1 px-3.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-full text-[11px] font-bold transition cursor-pointer"
                  title="Lock Admin Control"
                >
                  Lock App
                </button>
              </div>
            </div>
          ) : (
            // Hidden trigger lock icon for ordinary readers to enter admin key via long press
            <button
              onMouseDown={startLongPress}
              onMouseUp={cancelLongPress}
              onMouseLeave={cancelLongPress}
              onTouchStart={startLongPress}
              onTouchEnd={cancelLongPress}
              onTouchCancel={cancelLongPress}
              onContextMenu={(e) => e.preventDefault()}
              className={`p-2 text-stone-400 dark:text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-all duration-300 rounded-full cursor-pointer opacity-20 hover:opacity-90 ${
                isPressingLock ? "scale-125 bg-amber-50 dark:bg-amber-950/25 text-amber-500 dark:text-amber-400 opacity-100" : ""
              }`}
              title="Hold for 1 second to enter Admin Mode"
              id="subtle-lock-trigger"
            >
              <Lock className={`w-4 h-4 ${isPressingLock ? "animate-pulse" : ""}`} />
            </button>
          )}

          {/* Change Settings Icon to a distinct button at top right in reader mode */}
          {currentMode === "reader" && (
            <div className="relative" ref={settingsRef}>
              <button
                onClick={() => setShowSettings(!showSettings)}
                className={`py-1.5 px-4 border-2 text-xs font-bold rounded-full transition-all flex items-center gap-1.5 cursor-pointer shadow-sm ${
                  showSettings
                    ? "bg-black text-white border-red-600 dark:border-red-500"
                    : "bg-white text-black dark:text-black border-red-600 dark:border-red-500 hover:bg-stone-50"
                }`}
                id="reader-settings-toggle-button"
              >
                <Settings className={`w-3.5 h-3.5 ${showSettings ? "animate-spin" : ""}`} />
                Reading Toolbar
              </button>
              
              {/* Extended controls box placement */}
              {showSettings && (
                <div className="absolute right-0 mt-2 z-50">
                  <SettingsPanel
                    settings={settings}
                    onUpdate={setSettings}
                    onReset={handleResetSettings}
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Main Container Dashboard */}
      <div className="flex-grow flex overflow-hidden">
        
        {/* Table of Contents - sidebar */}
        <div
          className={`${
            isMobileTocOpen ? "block" : "hidden"
          } md:block absolute md:relative z-20 h-[calc(100vh-4rem)] w-full md:w-auto flex-shrink-0 transition-all`}
        >
          {loading ? (
            <div className="w-80 lg:w-96 bg-white dark:bg-gray-800 h-full flex items-center justify-center p-8 border-r border-gray-100 dark:border-gray-700">
              <div className="flex flex-col items-center gap-2">
                <Loader2 className="w-6 h-6 text-emerald-500 animate-spin" />
                <span className="text-xs text-gray-400">Syncing sheets...</span>
              </div>
            </div>
          ) : (
            <ContentTable
              writings={writings}
              activeWritingId={activeWriting?.id || null}
              onSelect={(writing) => {
                setActiveWriting(writing);
                setIsMobileTocOpen(false); // Close TOC on mobile upon selection to view sheet
              }}
              isAdminMode={currentMode === "admin"}
              onCreateNew={() => setShowHeadingModal(true)}
              onDelete={handleDeleteWriting}
            />
          )}
        </div>

        {/* Content Canvas pane */}
        <div className="flex-grow h-[calc(100vh-4rem)] overflow-hidden">
          {currentMode === "admin" && activeWriting ? (
            <AdminEditor
              writing={activeWriting}
              onSave={handleSaveWriting}
              onClose={() => setActiveWriting(null)}
              onPreview={() => {
                setCurrentMode("reader");
                setShowSettings(true);
              }}
            />
          ) : (
            <ReaderPane
              writing={activeWriting}
              settings={settings}
              onOpenToc={() => setIsMobileTocOpen(true)}
            />
          )}
        </div>

      </div>

      {/* Admin Enter Password modal dialog */}
      {showUnlockModal && (
        <div className="fixed inset-0 bg-stone-950/60 dark:bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 z-50 transition-opacity">
          <div className="bg-white dark:bg-stone-900 rounded-2xl shadow-2xl border border-stone-200 dark:border-stone-800 max-w-sm w-full p-6 relative animate-in zoom-in-95 duration-150">
            <button
              onClick={() => {
                setShowUnlockModal(false);
                setUnlockError("");
                setPasswordInput("");
              }}
              className="absolute right-4 top-4 hover:bg-stone-100 dark:hover:bg-stone-800 p-1.5 rounded-full text-stone-400 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-4">
              <div className="text-center space-y-2">
                <div className="w-12 h-12 bg-amber-50 dark:bg-amber-950/40 text-amber-600 rounded-full flex items-center justify-center mx-auto text-lg">
                  <Lock className="w-5 h-5" />
                </div>
                <h3 className="font-sans font-bold text-lg text-stone-900 dark:text-stone-100">
                  Enter Admin Mode
                </h3>
                <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed font-sans">
                  Please provide the administrator secret authorization code to unlock editing and management features.
                </p>
              </div>

              <form onSubmit={handleUnlockAdmin} className="space-y-3">
                <input
                  type="password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Password Code"
                  className="w-full text-center py-2.5 px-4 bg-stone-50 dark:bg-stone-950 text-stone-800 dark:text-white border border-stone-250 dark:border-stone-700 rounded-full font-mono tracking-widest focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
                  autoFocus
                />
                
                {unlockError && (
                  <p className="text-xs text-rose-500 text-center font-bold">
                    {unlockError}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm rounded-full shadow-sm transition cursor-pointer"
                >
                  Verify Key
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Admin Content Heading creation dialogue modal */}
      {showHeadingModal && (
        <div className="fixed inset-0 bg-stone-950/60 dark:bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-stone-900 rounded-2xl shadow-2xl border border-stone-200 dark:border-stone-800 max-w-md w-full p-6 relative animate-in zoom-in-95 duration-150">
            <button
              onClick={() => {
                setShowHeadingModal(false);
                setNewHeadingInput("");
                setCreateError("");
              }}
              className="absolute right-4 top-4 hover:bg-stone-100 dark:hover:bg-stone-800 p-1.5 rounded-full text-stone-400 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-4">
              <div className="space-y-1">
                <h3 className="font-sans font-bold text-lg text-stone-900 dark:text-white flex items-center gap-2">
                  <Plus className="w-5 h-5 text-emerald-700 dark:text-emerald-500" />
                  Define Writing Content Heading
                </h3>
                <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed font-sans">
                  This heading applies to the sheet layout header and table index directly to guarantee matches.
                </p>
              </div>

              <form onSubmit={handleCreateWriting} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-stone-500 dark:text-stone-450 block">
                    Content Heading (Kannada / Sanskrit / English)
                  </label>
                  <input
                     type="text"
                    value={newHeadingInput}
                    onChange={(e) => setNewHeadingInput(e.target.value)}
                    placeholder="e.g. ಶ್ರೀ ಭಗವದ್ಗೀತಾ - ದ್ವಿತೀಯೋಧ್ಯಾಯಃ"
                    className="w-full py-2.5 px-4 bg-stone-50 dark:bg-stone-950 text-stone-900 dark:text-white border border-stone-200 dark:border-stone-700 rounded-xl font-sans focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
                    autoFocus
                    required
                  />
                </div>

                {createError && (
                  <p className="text-xs text-rose-500 font-bold">
                    {createError}
                  </p>
                )}

                <div className="flex gap-2 justify-end pt-3 border-t border-stone-100 dark:border-stone-800">
                  <button
                    type="button"
                    onClick={() => {
                      setShowHeadingModal(false);
                      setNewHeadingInput("");
                      setCreateError("");
                    }}
                    className="px-4 py-2 bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-750 text-stone-700 dark:text-stone-300 text-xs font-bold rounded-full transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-full shadow-sm transition cursor-pointer"
                  >
                    Start Writing
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Admin Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-stone-950/60 dark:bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-stone-900 rounded-2xl shadow-2xl border border-stone-200 dark:border-stone-800 max-w-sm w-full p-6 relative animate-in zoom-in-95 duration-150">
            <button
              onClick={() => {
                setShowDeleteModal(false);
                setWritingToDelete(null);
                setDeleteError("");
              }}
              className="absolute right-4 top-4 hover:bg-stone-100 dark:hover:bg-stone-800 p-1.5 rounded-full text-stone-400 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-4">
              <div className="text-center space-y-2">
                <div className="w-12 h-12 bg-rose-50 dark:bg-rose-950/40 text-rose-600 rounded-full flex items-center justify-center mx-auto text-lg">
                  <Trash2 className="w-5 h-5 animate-bounce" />
                </div>
                <h3 className="font-sans font-bold text-lg text-stone-900 dark:text-stone-100">
                  Delete Sheet Layout?
                </h3>
                <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed font-sans">
                  Are you absolutely sure you want to delete <span className="font-bold text-stone-850 dark:text-stone-150">"{writings.find((w) => w.id === writingToDelete)?.title || "this sheet"}"</span> permanently?
                </p>
                <div className="flex justify-center">
                  <span className="text-[10px] bg-rose-500/10 dark:bg-rose-500/20 text-rose-650 dark:text-rose-450 font-bold px-2.5 py-1 rounded-full uppercase tracking-wider flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" />
                     This action is irreversible
                  </span>
                </div>
              </div>

              {deleteError && (
                <p className="text-xs text-rose-500 text-center font-bold font-sans">
                  {deleteError}
                </p>
              )}

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => {
                    setShowDeleteModal(false);
                    setWritingToDelete(null);
                    setDeleteError("");
                  }}
                  className="flex-1 py-2.5 bg-stone-100 hover:bg-stone-200 dark:bg-stone-805 dark:hover:bg-stone-750 text-stone-700 dark:text-stone-300 text-xs font-bold rounded-full transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={confirmDeleteWriting}
                  className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-700 disabled:bg-rose-800 text-white text-xs font-bold rounded-full shadow-sm transition cursor-pointer flex items-center justify-center gap-1.5"
                >
                  {isDeleting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" strokeWidth={3} />
                      Deleting...
                    </>
                  ) : (
                    "Delete Sheet"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Website Configuration Brand settings modal */}
      {showConfigModal && (
        <div className="fixed inset-0 bg-stone-950/60 dark:bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-stone-900 rounded-2xl shadow-2xl border border-stone-200 dark:border-stone-800 max-w-md w-full p-6 relative animate-in zoom-in-95 duration-150">
            <button
              onClick={() => {
                setShowConfigModal(false);
                setNewConfigName("");
                setNewConfigLogo("");
                setConfigError("");
              }}
              className="absolute right-4 top-4 hover:bg-stone-100 dark:hover:bg-stone-800 p-1.5 rounded-full text-stone-400 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-4">
              <div className="space-y-1">
                <h3 className="font-sans font-bold text-lg text-stone-900 dark:text-white flex items-center gap-2">
                  <Settings2 className="w-5 h-5 text-sky-600 dark:text-sky-400" />
                  Website Configuration
                </h3>
                <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed font-sans">
                  As an administrator, you can adjust the website brand name and upload a customized logo permanently.
                </p>
              </div>

              <div className="space-y-4">
                {/* Website Name Input */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-stone-600 dark:text-stone-400 block">
                    Website/Brand Name
                  </label>
                  <input
                    type="text"
                    value={newConfigName}
                    onChange={(e) => setNewConfigName(e.target.value)}
                    placeholder="e.g. LipiSutra"
                    className="w-full py-2 px-3 bg-stone-50 dark:bg-stone-950 text-stone-900 dark:text-white border border-stone-200 dark:border-stone-700 rounded-xl font-sans focus:outline-none focus:ring-2 focus:ring-emerald-700/20 text-sm"
                    required
                  />
                </div>

                {/* Drag and Drop / Pick File Logo Input */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-stone-600 dark:text-stone-400 block">
                    Website Logo Image
                  </label>
                  
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all flex flex-col items-center justify-center min-h-[140px] ${
                      isDragging
                        ? "border-sky-500 bg-sky-500/10"
                        : "border-stone-250 dark:border-stone-750 hover:bg-stone-50/50 dark:hover:bg-stone-950/40"
                    }`}
                  >
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          handleLogoFile(e.target.files[0]);
                        }
                      }}
                      accept="image/*"
                      className="hidden"
                    />

                    {newConfigLogo ? (
                      <div className="space-y-3 flex flex-col items-center">
                        <img
                          src={newConfigLogo}
                          alt="New Proposed Logo Preview"
                          className="w-16 h-16 object-contain rounded-xl border border-stone-200 dark:border-stone-850 bg-white/5 shadow-sm"
                        />
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setNewConfigLogo("");
                            }}
                            className="text-[10px] bg-rose-500/10 hover:bg-rose-500/25 text-rose-600 dark:text-rose-450 px-2.5 py-1 rounded-full font-bold transition cursor-pointer"
                          >
                            Reset to Default File
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center space-y-2">
                        <div className="w-10 h-10 bg-stone-100 dark:bg-stone-800 text-stone-500 dark:text-stone-400 rounded-full flex items-center justify-center mx-auto">
                          <Plus className="w-5 h-5 animate-pulse" />
                        </div>
                        <p className="text-xs text-stone-700 dark:text-stone-350 font-medium">
                          <span className="text-sky-600 dark:text-sky-400 font-bold hover:underline">Click to browse file</span> or drag image here
                        </p>
                        <p className="text-[10px] text-stone-450 dark:text-stone-505">
                          Lightweight PNG, SVG, JPG (Max 600KB)
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {configError && (
                <p className="text-xs text-rose-505 font-bold text-center">
                  {configError}
                </p>
              )}

              <div className="flex gap-2 justify-end pt-3 border-t border-stone-100 dark:border-stone-800">
                <button
                  type="button"
                  onClick={() => {
                    setShowConfigModal(false);
                    setNewConfigName("");
                    setNewConfigLogo("");
                    setConfigError("");
                  }}
                  className="px-4 py-2 bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-750 text-stone-700 dark:text-stone-300 text-xs font-bold rounded-full transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!newConfigName.trim()) {
                      setConfigError("Website Brand Name is required.");
                      return;
                    }
                    setShowConfigConfirmModal(true);
                  }}
                  className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-full shadow-sm transition cursor-pointer flex items-center gap-1"
                >
                  Save Configuration
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Admin Site Config Custom Double Confirmation Modal */}
      {showConfigConfirmModal && (
        <div className="fixed inset-0 bg-stone-950/70 dark:bg-black/85 backdrop-blur-xs flex items-center justify-center p-4 z-[60]">
          <div className="bg-white dark:bg-stone-900 rounded-2xl shadow-2xl border border-stone-200 dark:border-stone-800 max-w-sm w-full p-6 relative animate-in zoom-in-95 duration-150">
            <button
              onClick={() => setShowConfigConfirmModal(false)}
              className="absolute right-4 top-4 hover:bg-stone-100 dark:hover:bg-stone-800 p-1.5 rounded-full text-stone-400 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-4">
              <div className="text-center space-y-2">
                <div className="w-12 h-12 bg-amber-50 dark:bg-amber-950/40 text-amber-600 rounded-full flex items-center justify-center mx-auto text-lg">
                  <AlertTriangle className="w-5 h-5 animate-bounce text-amber-500" />
                </div>
                <h3 className="font-sans font-bold text-lg text-stone-900 dark:text-stone-105">
                  Confirm Page Rebrand?
                </h3>
                <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed font-sans">
                  Are you absolutely sure you want to change the website name to <span className="font-bold text-stone-850 dark:text-stone-150">"{newConfigName}"</span> and update the website image logo?
                </p>
                <p className="text-xs text-stone-400 dark:text-stone-500 leading-relaxed font-sans italic">
                  This adjustment applies instantly across the entire digital manuscript system.
                </p>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  disabled={isSavingConfig}
                  onClick={() => setShowConfigConfirmModal(false)}
                  className="flex-1 py-2.5 bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-750 text-stone-700 dark:text-stone-300 text-xs font-bold rounded-full transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isSavingConfig}
                  onClick={handleSaveConfig}
                  className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-800 text-white text-xs font-bold rounded-full shadow-sm transition cursor-pointer flex items-center justify-center gap-1.5"
                >
                  {isSavingConfig ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" strokeWidth={3} />
                      Applying...
                    </>
                  ) : (
                    "Apply Changes"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer Bar */}
      <footer className="h-8 bg-white dark:bg-stone-950 border-t border-stone-200 dark:border-stone-800 px-6 flex items-center justify-between shrink-0">
        <div className="text-[10px] text-stone-400 dark:text-stone-500 font-medium">
          {activeWriting ? `Current Sheet: ${activeWriting.title}` : "No sheet selected"}
        </div>
        <div className="text-[10px] text-emerald-700 dark:text-emerald-500 font-bold italic tracking-tight uppercase">
          {isAdminUnlocked ? "● Admin Mode Connected" : "Guest Reader Active"}
        </div>
      </footer>

    </div>
  );
}
