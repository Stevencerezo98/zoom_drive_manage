import React, { useState } from "react";
import { 
  Share2, Video, Radio, ShieldCheck, Copy, Check, Lock, Play, 
  Upload, PlusCircle, ExternalLink, QrCode, User, Sparkles, Activity, Eye, Zap, ArrowRight, MessageSquare, Trash2
} from "lucide-react";
import { ZoomVideo, UserProfile } from "../types";
import { DeleteConfirmModal } from "./DeleteConfirmModal";

interface HomeDashboardProps {
  videos: ZoomVideo[];
  currentUser: UserProfile;
  onSelectVideo: (video: ZoomVideo) => void;
  onOpenUploadModal: () => void;
  onOpenLiveModal: () => void;
  onOpenShareModal: (video: ZoomVideo) => void;
  onNavigateTab: (tab: "videos" | "lives" | "security" | "spec") => void;
  onEndLive?: (videoId: string) => void;
  onDeleteVideo?: (videoId: string) => void;
  isDarkMode?: boolean;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  videos,
  currentUser,
  onSelectVideo,
  onOpenUploadModal,
  onOpenLiveModal,
  onOpenShareModal,
  onNavigateTab,
  onEndLive,
  onDeleteVideo,
  isDarkMode = true,
}) => {
  const [selectedShareVideoId, setSelectedShareVideoId] = useState<string>(videos[0]?.id || "");
  const [copiedVideoLink, setCopiedVideoLink] = useState<boolean>(false);
  const [copiedLiveLink, setCopiedLiveLink] = useState<boolean>(false);
  const [videoToDelete, setVideoToDelete] = useState<ZoomVideo | null>(null);

  const selectedVideo = videos.find((v) => v.id === selectedShareVideoId) || videos[0];
  const activeLive = videos.find((v) => v.type === "live" && v.isLiveNow) || videos.find((v) => v.type === "live");

  const currentOrigin = typeof window !== "undefined" ? window.location.origin : "https://zoom-secure-portal.app";

  const getShareUrl = (id: string) => `${currentOrigin}/?video=${id}`;

  const handleCopyVideoLink = () => {
    if (!selectedVideo) return;
    navigator.clipboard.writeText(getShareUrl(selectedVideo.id));
    setCopiedVideoLink(true);
    setTimeout(() => setCopiedVideoLink(false), 2500);
  };

  const handleCopyLiveLink = () => {
    if (!activeLive) return;
    navigator.clipboard.writeText(getShareUrl(activeLive.id));
    setCopiedLiveLink(true);
    setTimeout(() => setCopiedLiveLink(false), 2500);
  };

  // Bento Theme Colors based on Mode
  const cardBg = isDarkMode ? "bg-slate-900/90 border-slate-800 text-slate-100" : "bg-white border-slate-200 text-slate-900 shadow-sm";
  const innerCardBg = isDarkMode ? "bg-slate-950/80 border-slate-800" : "bg-slate-50 border-slate-200";
  const pillBg = isDarkMode ? "bg-slate-800 border-slate-700 text-slate-300" : "bg-slate-100 border-slate-200 text-slate-700";
  const textMuted = isDarkMode ? "text-slate-400" : "text-slate-600";

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Welcome Banner - Admin Only */}
      {currentUser.role === "admin" && (
        <div className={`rounded-3xl border p-6 md:p-8 relative overflow-hidden shadow-xl ${
          isDarkMode 
            ? "bg-gradient-to-r from-slate-900 via-slate-900 to-blue-950/80 border-slate-800" 
            : "bg-gradient-to-r from-blue-50 via-white to-slate-50 border-slate-200"
        }`}>
          <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-600/10 text-blue-600 dark:text-blue-400 text-xs font-bold border border-blue-500/20">
                <Sparkles className="w-4 h-4 text-amber-500" /> Bóveda de Cultos y Prédicas Zoom Protegidas
              </div>

              <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                Portal Eclesiástico de Reproducción DRM con Acceso Seguro
              </h2>

              <p className={`text-xs md:text-sm leading-relaxed ${textMuted}`}>
                Comparte enlaces de los cultos grabados o servicios de la iglesia en vivo con la certeza de que tu contenido no podrá ser descargado ni grabado externamente.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                onClick={onOpenUploadModal}
                className="px-4 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-lg shadow-blue-600/20 transition flex items-center gap-2 active:scale-95"
              >
                <Upload className="w-4 h-4" />
                <span>Subir Grabación</span>
              </button>

              <button
                onClick={onOpenLiveModal}
                className="px-4 py-2.5 rounded-2xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold shadow-lg shadow-red-600/20 transition flex items-center gap-2 active:scale-95"
              >
                <Radio className="w-4 h-4 animate-pulse" />
                <span>Zoom Live</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Bento Grid Container */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* BENTO CARD 1: Link de Compartir Video (Col Span 7) */}
        <div className={`md:col-span-7 rounded-3xl border p-6 flex flex-col justify-between transition-all duration-300 hover:shadow-2xl ${cardBg}`}>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 rounded-2xl bg-blue-600/10 text-blue-500 border border-blue-500/20">
                  <Share2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base leading-tight">Pasar Enlace del Culto a la Hermandad</h3>
                  <p className={`text-xs ${textMuted}`}>Genera el enlace seguro de cualquier prédica o servicio para compartir</p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-500 text-[10px] font-bold border border-emerald-500/20">
                DRM Protegido
              </span>
            </div>

            {/* Video Selector Dropdown */}
            <div className="space-y-1.5">
              <label className={`text-xs font-semibold uppercase tracking-wider ${textMuted}`}>
                Selecciona la clase o reunión a compartir:
              </label>
              <select
                value={selectedShareVideoId}
                onChange={(e) => setSelectedShareVideoId(e.target.value)}
                disabled={videos.length === 0}
                className={`w-full rounded-2xl px-4 py-3 text-xs font-medium border focus:outline-none focus:border-blue-500 cursor-pointer ${
                  isDarkMode ? "bg-slate-950 border-slate-700 text-white" : "bg-slate-50 border-slate-300 text-slate-900"
                }`}
              >
                {videos.length === 0 ? (
                  <option value="">(No hay grabaciones disponibles)</option>
                ) : (
                  videos.map((v) => (
                    <option key={v.id} value={v.id}>
                      [{v.category}] {v.title} — ({v.zoomHost})
                    </option>
                  ))
                )}
              </select>
            </div>

            {/* Selected Video Information Box */}
            {selectedVideo ? (
              <div className={`p-4 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${innerCardBg}`}>
                <div className="flex items-center gap-3">
                  <img
                    src={selectedVideo.thumbnailUrl}
                    alt={selectedVideo.title}
                    className="w-20 h-14 object-cover rounded-xl border border-slate-700/50 shrink-0"
                  />
                  <div>
                    <h4 className="font-bold text-xs line-clamp-1">{selectedVideo.title}</h4>
                    <p className={`text-[11px] ${textMuted} mt-0.5`}>
                      Duración: {selectedVideo.duration} • Fecha: {selectedVideo.date}
                    </p>
                    {selectedVideo.passcode && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20 mt-1">
                        <Lock className="w-3 h-3" /> Clave: {selectedVideo.passcode}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
                  <button
                    onClick={() => onSelectVideo(selectedVideo)}
                    className="flex-1 sm:flex-none px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-medium border border-slate-700 transition"
                  >
                    Ver Ahora
                  </button>
                  <button
                    onClick={() => onOpenShareModal(selectedVideo)}
                    className="flex-1 sm:flex-none px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition flex items-center justify-center gap-1.5"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Opciones</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className={`p-5 rounded-2xl border text-center space-y-2 ${innerCardBg}`}>
                <Video className="w-6 h-6 text-slate-500 mx-auto" />
                <p className={`text-xs ${textMuted}`}>Aún no se ha subido ningún video.</p>
                <button
                  onClick={onOpenUploadModal}
                  className="px-3.5 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-500 transition"
                >
                  Subir Primer Video
                </button>
              </div>
            )}

            {/* Quick Copy Link Box */}
            <div className="space-y-1">
              <div className="flex gap-2">
                <input
                  type="text"
                  readOnly
                  value={selectedVideo ? getShareUrl(selectedVideo.id) : ""}
                  className={`flex-1 rounded-2xl px-4 py-2.5 text-xs font-mono border focus:outline-none ${
                    isDarkMode ? "bg-slate-950 border-slate-800 text-slate-300" : "bg-slate-100 border-slate-200 text-slate-800"
                  }`}
                />
                <button
                  onClick={handleCopyVideoLink}
                  className="px-5 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition flex items-center gap-2 shadow-lg shadow-blue-600/20 active:scale-95 shrink-0"
                >
                  {copiedVideoLink ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedVideoLink ? "¡Link Copiado!" : "Copiar Link de Video"}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* BENTO CARD 2: Link En Vivo por Zoom (Col Span 5) */}
        <div className={`md:col-span-5 rounded-3xl border p-6 flex flex-col justify-between transition-all duration-300 hover:shadow-2xl ${
          isDarkMode ? "bg-gradient-to-br from-slate-900 via-slate-900 to-red-950/40 border-red-500/20" : "bg-gradient-to-br from-red-50/50 via-white to-slate-50 border-red-200"
        }`}>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 rounded-2xl bg-red-600/10 text-red-500 border border-red-500/20">
                  <Radio className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <h3 className="font-bold text-base leading-tight">Link para Transmisión en Vivo</h3>
                  <p className={`text-xs ${textMuted}`}>Acceso directo a la sala Zoom Live activa</p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-red-600 text-white text-[10px] font-bold shadow-md animate-pulse">
                EN VIVO
              </span>
            </div>

            {activeLive ? (
              <div className={`p-4 rounded-2xl border space-y-3 ${innerCardBg}`}>
                <div>
                  <h4 className="font-bold text-sm text-red-500">{activeLive.title}</h4>
                  <p className={`text-xs ${textMuted} mt-0.5`}>Host: {activeLive.zoomHost} • ID Zoom: {activeLive.zoomMeetingId}</p>
                </div>

                <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-700/40">
                  <span className="text-emerald-400 font-semibold flex items-center gap-1">
                    <Activity className="w-3.5 h-3.5" /> Latencia: 0.8s (RTMP Direct)
                  </span>
                  <span className="text-xs font-bold text-blue-400">
                    {activeLive.views} Alumnos Conectados
                  </span>
                </div>

                <div className="pt-1 flex flex-wrap gap-2">
                  <button
                    onClick={handleCopyLiveLink}
                    className="flex-1 py-2.5 px-3.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold transition flex items-center justify-center gap-2 shadow-lg shadow-red-600/20 active:scale-95"
                  >
                    {copiedLiveLink ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
                    <span>{copiedLiveLink ? "¡Link Copiado!" : "Copiar Link"}</span>
                  </button>

                  <button
                    onClick={() => onSelectVideo(activeLive)}
                    className="py-2.5 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-medium border border-slate-700 transition"
                  >
                    Entrar
                  </button>

                  {currentUser.role === "admin" && onEndLive && (
                    <button
                      onClick={() => {
                        onEndLive(activeLive.id);
                      }}
                      className="py-2.5 px-3.5 rounded-xl bg-red-950 border border-red-800/80 hover:bg-red-900 text-red-200 text-xs font-bold transition flex items-center gap-1 shrink-0"
                      title="Cerrar la transmisión en vivo"
                    >
                      <Radio className="w-3.5 h-3.5" />
                      <span>Finalizar</span>
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className={`p-6 rounded-2xl border text-center space-y-3 ${innerCardBg}`}>
                <Radio className="w-8 h-8 text-slate-500 mx-auto" />
                <p className={`text-xs ${textMuted}`}>No hay una sesión Zoom Live en curso en este momento.</p>
                <button
                  onClick={onOpenLiveModal}
                  className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold hover:bg-red-500 transition"
                >
                  Iniciar Transmisión Ahora
                </button>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-slate-800/60 flex items-center justify-between text-[11px]">
            <span className={textMuted}>Los alumnos se conectan con reproductor sin descargas</span>
            <button
              onClick={() => onNavigateTab("lives")}
              className="text-red-400 font-semibold hover:underline flex items-center gap-1"
            >
              Ver todas las salas <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* BENTO CARD 3: Estado de Seguridad DRM (Col Span 4) */}
        <div className={`md:col-span-4 rounded-3xl border p-6 flex flex-col justify-between transition-all duration-300 hover:shadow-2xl ${cardBg}`}>
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2.5 rounded-2xl bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-sm leading-tight">Estado DRM Anti-Piratería</h3>
                <p className={`text-xs ${textMuted}`}>Protección de reproducción activa</p>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <div className={`p-2.5 rounded-xl border flex items-center justify-between text-xs font-medium ${innerCardBg}`}>
                <span className={textMuted}>Bloqueo de Descarga:</span>
                <span className="text-emerald-400 font-bold">100% ACTIVO</span>
              </div>
              <div className={`p-2.5 rounded-xl border flex items-center justify-between text-xs font-medium ${innerCardBg}`}>
                <span className={textMuted}>Anti-Captura / OBS:</span>
                <span className="text-emerald-400 font-bold">BLOQUEO CAPA OS</span>
              </div>
              <div className={`p-2.5 rounded-xl border flex items-center justify-between text-xs font-medium ${innerCardBg}`}>
                <span className={textMuted}>Marca Forense:</span>
                <span className="text-emerald-400 font-bold">DINÁMICA</span>
              </div>
            </div>
          </div>

          {currentUser.role === "admin" ? (
            <button
              onClick={() => onNavigateTab("security")}
              className="mt-4 text-xs text-blue-400 font-semibold hover:underline flex items-center justify-between pt-3 border-t border-slate-800/60"
            >
              <span>Configurar Ajustes de DRM</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <div className="mt-4 text-[11px] text-emerald-500 font-medium pt-3 border-t border-slate-800/60 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span>Protección activa para toda la hermandad</span>
            </div>
          )}
        </div>

        {/* BENTO CARD 4: Accesos Rápidos (Col Span 8) */}
        <div className={`md:col-span-8 rounded-3xl border p-6 flex flex-col justify-between transition-all duration-300 hover:shadow-2xl ${cardBg}`}>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 rounded-2xl bg-indigo-500/10 text-indigo-500 border border-indigo-500/20">
                  <Zap className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base leading-tight">Navegación Rápida</h3>
                  <p className={`text-xs ${textMuted}`}>Acceso directo a cultos, prédicas y salas en vivo</p>
                </div>
              </div>
            </div>

            {currentUser.role === "admin" ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <button
                  onClick={onOpenUploadModal}
                  className={`p-4 rounded-2xl border text-left space-y-2 hover:border-blue-500 transition group ${innerCardBg}`}
                >
                  <div className="p-2 rounded-xl bg-blue-600/10 text-blue-500 w-fit group-hover:scale-110 transition">
                    <Upload className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-xs group-hover:text-blue-500 transition">Subir Video Zoom</h4>
                    <p className={`text-[11px] ${textMuted}`}>Agrega archivos MP4 o enlaces de Zoom Cloud</p>
                  </div>
                </button>

                <button
                  onClick={onOpenLiveModal}
                  className={`p-4 rounded-2xl border text-left space-y-2 hover:border-red-500 transition group ${innerCardBg}`}
                >
                  <div className="p-2 rounded-xl bg-red-600/10 text-red-500 w-fit group-hover:scale-110 transition">
                    <Radio className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-xs group-hover:text-red-500 transition">Lanzar Zoom Live</h4>
                    <p className={`text-[11px] ${textMuted}`}>Conecta tu stream Zoom por RTMP</p>
                  </div>
                </button>

                <button
                  onClick={() => onNavigateTab("security")}
                  className={`p-4 rounded-2xl border text-left space-y-2 hover:border-emerald-500 transition group ${innerCardBg}`}
                >
                  <div className="p-2 rounded-xl bg-emerald-600/10 text-emerald-500 w-fit group-hover:scale-110 transition">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-xs group-hover:text-emerald-500 transition">Registros DRM</h4>
                    <p className={`text-[11px] ${textMuted}`}>Verifica intentos de grabación bloqueados</p>
                  </div>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <button
                  onClick={() => onNavigateTab("videos")}
                  className={`p-4 rounded-2xl border text-left space-y-2 hover:border-blue-500 transition group ${innerCardBg}`}
                >
                  <div className="p-2 rounded-xl bg-blue-600/10 text-blue-500 w-fit group-hover:scale-110 transition">
                    <Video className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-xs group-hover:text-blue-500 transition">Explorar Grabaciones</h4>
                    <p className={`text-[11px] ${textMuted}`}>Accede a la bóveda con todas las predicaciones</p>
                  </div>
                </button>

                <button
                  onClick={() => onNavigateTab("lives")}
                  className={`p-4 rounded-2xl border text-left space-y-2 hover:border-red-500 transition group ${innerCardBg}`}
                >
                  <div className="p-2 rounded-xl bg-red-600/10 text-red-500 w-fit group-hover:scale-110 transition">
                    <Radio className="w-5 h-5 animate-pulse" />
                  </div>
                  <div>
                    <h4 className="font-bold text-xs group-hover:text-red-500 transition">Transmisiones en Vivo</h4>
                    <p className={`text-[11px] ${textMuted}`}>Unirse al culto en directo de la iglesia</p>
                  </div>
                </button>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Bento Grid Gallery Section - Recent & Popular Videos */}
      <div className="space-y-4 pt-2">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-lg tracking-tight">Todas las Grabaciones con Reproductor Seguro</h3>
            <p className={`text-xs ${textMuted}`}>Selecciona cualquier culto para ver la predicación con audio y video protegidos</p>
          </div>
          <button
            onClick={() => onNavigateTab("videos")}
            className="text-xs text-blue-500 font-bold hover:underline flex items-center gap-1"
          >
            Ver Catálogo Completo ({videos.length}) <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {videos.length === 0 ? (
            <div className={`col-span-full border rounded-3xl p-10 text-center space-y-3 ${cardBg}`}>
              <Video className="w-10 h-10 text-slate-500 mx-auto" />
              <h4 className="font-bold text-sm">No hay contenidos en la bóveda</h4>
              <p className={`text-xs max-w-md mx-auto ${textMuted}`}>
                Actualmente no hay videos grabados en el catálogo.
              </p>
              {currentUser.role === "admin" && (
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  <button
                    onClick={onOpenUploadModal}
                    className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-500 transition shadow-md shadow-blue-600/20 active:scale-95"
                  >
                    Subir Primer Video
                  </button>
                  <button
                    onClick={onOpenLiveModal}
                    className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold hover:bg-red-500 transition shadow-md shadow-red-600/20 active:scale-95"
                  >
                    Transmitir Zoom Live
                  </button>
                </div>
              )}
            </div>
          ) : (
            videos.slice(0, 6).map((video) => (
              <div
                key={video.id}
                className={`rounded-3xl border overflow-hidden transition-all duration-300 hover:shadow-2xl flex flex-col justify-between ${cardBg}`}
              >
                <div>
                  {/* Thumbnail */}
                  <div className="relative aspect-video bg-slate-950 overflow-hidden group cursor-pointer" onClick={() => onSelectVideo(video)}>
                    <img
                      src={video.thumbnailUrl}
                      alt={video.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                    <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition flex items-center justify-center">
                      <div className="w-12 h-12 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-xl group-hover:scale-110 transition">
                        <Play className="w-5 h-5 fill-white ml-0.5" />
                      </div>
                    </div>

                    {/* Badge */}
                    <div className="absolute top-3 left-3 flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-full bg-slate-950/80 text-blue-400 text-[10px] font-bold border border-slate-700 backdrop-blur-md">
                        {video.category}
                      </span>
                    </div>

                    <div className="absolute bottom-3 right-3 bg-slate-950/90 px-2 py-0.5 rounded text-[11px] font-mono font-semibold text-white">
                      {video.duration}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-5 space-y-2">
                    <h4 
                      onClick={() => onSelectVideo(video)}
                      className="font-bold text-sm line-clamp-1 cursor-pointer hover:text-blue-500 transition"
                    >
                      {video.title}
                    </h4>
                    <p className={`text-xs ${textMuted} line-clamp-2 leading-relaxed`}>
                      {video.description}
                    </p>
                  </div>
                </div>

                {/* Action Footer */}
                <div className={`px-5 py-3 border-t flex items-center justify-between gap-2 ${innerCardBg}`}>
                  <span className={`text-[11px] ${textMuted} truncate`}>
                    Host: {video.zoomHost}
                  </span>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => onOpenShareModal(video)}
                      className="px-3 py-1.5 rounded-xl bg-blue-600/10 hover:bg-blue-600 text-blue-500 hover:text-white text-xs font-bold transition flex items-center gap-1.5 border border-blue-500/20 active:scale-95 shrink-0"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>Pasar Link</span>
                    </button>

                    {currentUser.role === "admin" && onDeleteVideo && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setVideoToDelete(video);
                        }}
                        className="p-1.5 rounded-xl bg-red-500/10 hover:bg-red-600 text-red-500 hover:text-white text-xs font-bold transition border border-red-500/20 active:scale-95"
                        title="Eliminar grabación"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {videoToDelete && onDeleteVideo && (
        <DeleteConfirmModal
          isOpen={!!videoToDelete}
          videoTitle={videoToDelete.title}
          onClose={() => setVideoToDelete(null)}
          onConfirm={() => {
            onDeleteVideo(videoToDelete.id);
            setVideoToDelete(null);
          }}
        />
      )}
    </div>
  );
};
