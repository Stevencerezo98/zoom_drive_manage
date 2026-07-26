import React from "react";
import { ShieldCheck, Video, Radio, ShieldAlert, Upload, PlusCircle, User, Lock, Activity, Eye, Home, Sun, Moon, LayoutGrid } from "lucide-react";
import { UserProfile, UserRole } from "../types";

interface HeaderProps {
  activeTab: "home" | "videos" | "lives" | "security" | "spec";
  setActiveTab: (tab: "home" | "videos" | "lives" | "security" | "spec") => void;
  currentUser: UserProfile;
  setCurrentUser: (user: UserProfile) => void;
  onOpenUploadModal: () => void;
  onOpenLiveModal: () => void;
  onOpenAdminLoginModal: () => void;
  incidentCount: number;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
}

export const SAMPLE_USERS: UserProfile[] = [
  {
    id: "USR-001",
    name: "Administrador de la Iglesia",
    email: "admin@iglesia-portal.com",
    role: "admin",
    ipAddress: "190.234.12.89",
    deviceInfo: "Navegador Web Seguro",
    avatarUrl: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=120&q=80"
  },
  {
    id: "USR-002",
    name: "Público (Hermano / Visitante)",
    email: "miembro@iglesia-portal.com",
    role: "student",
    ipAddress: "186.90.11.230",
    deviceInfo: "Navegador Web Seguro",
    avatarUrl: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80"
  }
];

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  currentUser,
  setCurrentUser,
  onOpenUploadModal,
  onOpenLiveModal,
  onOpenAdminLoginModal,
  incidentCount,
  isDarkMode,
  onToggleDarkMode,
}) => {
  const headerBg = isDarkMode ? "bg-slate-900 border-slate-800 text-slate-100" : "bg-white border-slate-200 text-slate-900 shadow-sm";
  const barBg = isDarkMode ? "bg-slate-950 border-slate-800/80 text-slate-400" : "bg-slate-100 border-slate-200 text-slate-600";
  const navBg = isDarkMode ? "bg-slate-950/60 border-slate-800" : "bg-slate-100 border-slate-200";

  return (
    <header className={`${headerBg} border-b sticky top-0 z-40 shadow-xl transition-colors duration-300`}>
      {/* Top security status bar */}
      <div className={`${barBg} px-4 py-1.5 border-b text-xs flex flex-wrap justify-between items-center transition-colors`}>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5 text-emerald-500 font-semibold">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            TRANSMISIÓN E IGLESIA EN LÍNEA
          </span>
          <span className="hidden md:inline-block opacity-40">|</span>
          <span className="hidden md:flex items-center gap-1 opacity-90">
            <ShieldCheck className="w-3.5 h-3.5 text-blue-500" /> Modo Actual: <strong>{currentUser.name}</strong>
          </span>
        </div>

        <div className="flex items-center gap-3">
          {incidentCount > 0 && currentUser.role === "admin" && (
            <button 
              onClick={() => setActiveTab("security")}
              className="flex items-center gap-1 text-amber-500 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded text-[11px] font-semibold hover:bg-amber-500/20 transition"
            >
              <ShieldAlert className="w-3 h-3 animate-pulse" /> {incidentCount} Alertas
            </button>
          )}

          {/* Theme Switcher Button */}
          <button
            onClick={onToggleDarkMode}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-semibold transition active:scale-95 ${
              isDarkMode 
                ? "bg-slate-800 border-slate-700 text-amber-300 hover:bg-slate-700" 
                : "bg-white border-slate-300 text-slate-700 hover:bg-slate-50 shadow-xs"
            }`}
            title="Cambiar Modo Claro / Oscuro"
          >
            {isDarkMode ? (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-400" />
                <span className="hidden sm:inline">Modo Claro</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-slate-700" />
                <span className="hidden sm:inline">Modo Oscuro</span>
              </>
            )}
          </button>

          {/* Admin Login / Session Control */}
          {currentUser.role === "admin" ? (
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-500/20 text-blue-400 border border-blue-500/30 flex items-center gap-1">
                <Lock className="w-3 h-3 text-blue-400" /> Admin
              </span>
              <button
                onClick={() => {
                  const publicUser = SAMPLE_USERS.find(u => u.role === "student") || SAMPLE_USERS[1];
                  setCurrentUser(publicUser);
                }}
                className="text-xs text-slate-400 hover:text-white underline transition"
              >
                Cerrar Sesión
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAdminLoginModal}
              className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-sm transition active:scale-95"
            >
              <Lock className="w-3 h-3" />
              <span>Acceso Administrador</span>
            </button>
          )}
        </div>
      </div>

      {/* Main navigation header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Brand identity */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab("home")}>
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 p-0.5 shadow-md flex items-center justify-center shrink-0">
              <div className={`w-full h-full rounded-[14px] flex items-center justify-center ${isDarkMode ? "bg-slate-950" : "bg-white"}`}>
                <Video className="w-5 h-5 text-blue-500" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-lg tracking-tight">Portal de Cultos & Transmisiones</h1>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                  Protegido
                </span>
              </div>
              <p className="text-xs opacity-60">
                Transmisiones Zoom & OBS en vivo y Bóveda de Grabaciones
              </p>
            </div>
          </div>

          {/* Mobile action buttons trigger */}
          {currentUser.role === "admin" && (
            <div className="flex md:hidden items-center gap-2">
              <button
                onClick={onOpenUploadModal}
                className="p-2 rounded-xl bg-blue-600 text-white text-xs font-medium"
                title="Subir Grabación"
              >
                <Upload className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Center Tabs Navigation */}
        <nav className={`flex items-center gap-1 p-1 rounded-2xl border ${navBg} overflow-x-auto scrollbar-none`}>
          <button
            onClick={() => setActiveTab("home")}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
              activeTab === "home"
                ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
                : "opacity-70 hover:opacity-100 hover:bg-slate-500/10"
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Página Principal</span>
          </button>

          <button
            onClick={() => setActiveTab("videos")}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
              activeTab === "videos"
                ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
                : "opacity-70 hover:opacity-100 hover:bg-slate-500/10"
            }`}
          >
            <Video className="w-3.5 h-3.5" />
            <span>Grabaciones</span>
          </button>

          <button
            onClick={() => setActiveTab("lives")}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
              activeTab === "lives"
                ? "bg-red-600 text-white shadow-md shadow-red-600/30"
                : "opacity-70 hover:opacity-100 hover:bg-slate-500/10"
            }`}
          >
            <Radio className="w-3.5 h-3.5 text-red-500 animate-pulse" />
            <span>Zoom Live</span>
          </button>

          {currentUser.role === "admin" && (
            <>
              <button
                onClick={() => setActiveTab("security")}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                  activeTab === "security"
                    ? isDarkMode ? "bg-slate-800 text-white border border-slate-700" : "bg-white text-slate-900 border border-slate-300 shadow-xs"
                    : "opacity-70 hover:opacity-100 hover:bg-slate-500/10"
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                <span>Consola DRM</span>
              </button>

              <button
                onClick={() => setActiveTab("spec")}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                  activeTab === "spec"
                    ? isDarkMode ? "bg-slate-800 text-white border border-slate-700" : "bg-white text-slate-900 border border-slate-300 shadow-xs"
                    : "opacity-70 hover:opacity-100 hover:bg-slate-500/10"
                }`}
              >
                <Lock className="w-3.5 h-3.5 text-amber-500" />
                <span>Especificación</span>
              </button>
            </>
          )}
        </nav>

        {/* Action Buttons for Desktop (Admin Only) */}
        {currentUser.role === "admin" && (
          <div className="hidden md:flex items-center gap-2">
            <button
              onClick={onOpenUploadModal}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-lg shadow-blue-600/20 transition active:scale-95"
            >
              <Upload className="w-4 h-4" />
              <span>Subir Video</span>
            </button>

            <button
              onClick={onOpenLiveModal}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold shadow-lg shadow-red-600/20 transition active:scale-95 border border-red-500/30"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Transmitir Live</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

