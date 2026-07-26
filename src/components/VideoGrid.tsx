import React, { useState } from "react";
import { Search, Video, Radio, ShieldCheck, Lock, Play, Eye, Filter, Sparkles, Calendar, User, Share2, Trash2 } from "lucide-react";
import { ZoomVideo, UserProfile } from "../types";
import { DeleteConfirmModal } from "./DeleteConfirmModal";

interface VideoGridProps {
  videos: ZoomVideo[];
  onSelectVideo: (video: ZoomVideo) => void;
  onOpenUploadModal: () => void;
  onOpenLiveModal: () => void;
  onOpenShareModal?: (video: ZoomVideo) => void;
  onEndLive?: (videoId: string) => void;
  onDeleteVideo?: (videoId: string) => void;
  currentUser?: UserProfile;
  isDarkMode?: boolean;
}

export const VideoGrid: React.FC<VideoGridProps> = ({
  videos,
  onSelectVideo,
  onOpenUploadModal,
  onOpenLiveModal,
  onOpenShareModal,
  onEndLive,
  onDeleteVideo,
  currentUser,
  isDarkMode = true,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>("Todas");
  const [filterType, setFilterType] = useState<"all" | "recording" | "live">("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [videoToDelete, setVideoToDelete] = useState<ZoomVideo | null>(null);

  const categories = ["Todas", "Culto Dominical", "Prédicas", "Estudio Bíblico", "Reunión de Oración", "Jóvenes / Eventos"];

  const filteredVideos = videos.filter((v) => {
    const matchesCategory = selectedCategory === "Todas" || v.category === selectedCategory;
    const matchesType = filterType === "all" || v.type === filterType;
    const matchesSearch =
      v.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      v.zoomMeetingId.includes(searchQuery) ||
      v.zoomHost.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesType && matchesSearch;
  });

  const cardBg = isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-200 shadow-xs";
  const innerBg = isDarkMode ? "bg-slate-950 border-slate-800" : "bg-slate-50 border-slate-200";
  const textMuted = isDarkMode ? "text-slate-400" : "text-slate-600";

  return (
    <div className="space-y-6">
      {/* Banner Card - Admin Only */}
      {currentUser?.role === "admin" && (
        <div className={`rounded-3xl p-6 md:p-8 relative overflow-hidden shadow-2xl border ${
          isDarkMode 
            ? "bg-gradient-to-r from-slate-900 via-slate-900 to-blue-950/80 border-slate-800" 
            : "bg-gradient-to-r from-blue-50 via-white to-slate-50 border-slate-200 text-slate-900"
        }`}>
          <div className="relative z-10 max-w-3xl space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 text-blue-500 text-xs font-bold border border-blue-500/20">
              <ShieldCheck className="w-4 h-4 text-emerald-500" /> Bóveda de Cultos y Prédicas Zoom Protegidas
            </div>

            <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight leading-tight">
              Transmisión y Grabaciones Eclesiásticas Protegidas con DRM
            </h2>

            <p className={`text-xs md:text-sm ${textMuted} leading-relaxed`}>
              Suba o transmita sus cultos y servicios de la iglesia transmitidos en Zoom con protección contra descargas y marcas de agua personalizadas en tiempo real para los feligreses y la hermandad.
            </p>

            <div className="pt-2 flex flex-wrap gap-3">
              <button
                onClick={onOpenUploadModal}
                className="px-4 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-lg shadow-blue-600/30 transition flex items-center gap-2 active:scale-95"
              >
                <Video className="w-4 h-4" /> Subir Grabación Zoom
              </button>

              <button
                onClick={onOpenLiveModal}
                className="px-4 py-2.5 rounded-2xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold shadow-lg shadow-red-600/30 transition flex items-center gap-2 active:scale-95"
              >
                <Radio className="w-4 h-4 animate-pulse" /> Iniciar Zoom Live
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Controls & Search Toolbar */}
      <div className={`border p-4 rounded-3xl flex flex-col md:flex-row gap-4 justify-between items-center ${cardBg}`}>
        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar por título, Host o ID de Zoom..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`w-full rounded-2xl pl-9 pr-4 py-2 text-xs border focus:outline-none focus:border-blue-500 ${
              isDarkMode ? "bg-slate-950 border-slate-700 text-white placeholder-slate-500" : "bg-slate-50 border-slate-300 text-slate-900"
            }`}
          />
        </div>

        {/* Type Filter Buttons */}
        <div className={`flex items-center gap-1.5 p-1 rounded-2xl border text-xs w-full md:w-auto ${innerBg}`}>
          <button
            onClick={() => setFilterType("all")}
            className={`px-3 py-1.5 rounded-xl font-semibold transition ${
              filterType === "all" 
                ? isDarkMode ? "bg-slate-800 text-white" : "bg-white text-slate-900 shadow-xs"
                : "opacity-70 hover:opacity-100"
            }`}
          >
            Todos ({videos.length})
          </button>

          <button
            onClick={() => setFilterType("recording")}
            className={`px-3 py-1.5 rounded-xl font-semibold transition ${
              filterType === "recording" ? "bg-blue-600 text-white" : "opacity-70 hover:opacity-100"
            }`}
          >
            Grabaciones ({videos.filter((v) => v.type === "recording").length})
          </button>

          <button
            onClick={() => setFilterType("live")}
            className={`px-3 py-1.5 rounded-xl font-semibold transition ${
              filterType === "live" ? "bg-red-600 text-white" : "opacity-70 hover:opacity-100"
            }`}
          >
            Zoom Live ({videos.filter((v) => v.type === "live").length})
          </button>
        </div>
      </div>

      {/* Category Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        <span className={`text-xs font-semibold flex items-center gap-1 shrink-0 ${textMuted}`}>
          <Filter className="w-3.5 h-3.5" /> Categoría:
        </span>
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition ${
              selectedCategory === cat
                ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
                : `${cardBg} ${textMuted} hover:text-blue-500`
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Video Cards Grid */}
      {filteredVideos.length === 0 ? (
        <div className={`border rounded-3xl p-12 text-center ${cardBg}`}>
          <Video className="w-12 h-12 text-slate-500 mx-auto mb-3" />
          <h3 className="text-base font-bold mb-1">No se encontraron contenidos de Zoom</h3>
          <p className={`text-xs max-w-sm mx-auto mb-4 ${textMuted}`}>
            No hay videos grabados ni transmisiones en vivo que coincidan con los criterios de búsqueda.
          </p>
          <button
            onClick={onOpenUploadModal}
            className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold"
          >
            Subir Nuevo Video
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredVideos.map((video) => (
            <div
              key={video.id}
              className={`group rounded-3xl border overflow-hidden hover:shadow-2xl transition-all duration-300 flex flex-col justify-between ${cardBg}`}
            >
              <div>
                {/* Card Thumbnail */}
                <div 
                  onClick={() => onSelectVideo(video)}
                  className="relative aspect-video bg-slate-950 overflow-hidden cursor-pointer"
                >
                  <img
                    src={video.thumbnailUrl}
                    alt={video.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500 opacity-90 group-hover:opacity-100"
                  />

                  {/* Play Overlay */}
                  <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition flex items-center justify-center">
                    <div className="w-12 h-12 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-xl group-hover:scale-110 transition duration-300">
                      <Play className="w-5 h-5 fill-white ml-0.5" />
                    </div>
                  </div>

                  {/* Top Type Badge */}
                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    {video.type === "live" ? (
                      <span className="px-2.5 py-1 rounded-full bg-red-600 text-white text-[10px] font-bold shadow-md flex items-center gap-1">
                        <Radio className="w-3 h-3 animate-pulse" /> LIVE
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-full bg-slate-950/80 border border-slate-700 text-blue-400 text-[10px] font-bold backdrop-blur-md">
                        GRABACIÓN ZOOM
                      </span>
                    )}

                    {video.passcode && (
                      <span className="p-1 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30" title="Requiere Contraseña">
                        <Lock className="w-3 h-3" />
                      </span>
                    )}
                  </div>

                  {/* Duration / Live Badge */}
                  <div className="absolute bottom-3 right-3 bg-slate-950/90 px-2 py-0.5 rounded text-[11px] font-mono font-semibold text-white">
                    {video.duration}
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-4 space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className={`px-2 py-0.5 rounded-md font-medium ${innerBg}`}>
                      {video.category}
                    </span>
                    <span className={`flex items-center gap-1 ${textMuted}`}>
                      <Calendar className="w-3 h-3" /> {video.date}
                    </span>
                  </div>

                  <h3 
                    onClick={() => onSelectVideo(video)}
                    className="font-bold text-sm line-clamp-2 leading-snug group-hover:text-blue-500 transition cursor-pointer"
                  >
                    {video.title}
                  </h3>

                  <p className={`text-xs ${textMuted} line-clamp-2 leading-relaxed`}>
                    {video.description}
                  </p>
                </div>
              </div>

              {/* Card Footer with Share & Action Buttons */}
              <div className={`px-4 py-3 border-t flex items-center justify-between text-xs ${innerBg}`}>
                <span className={`flex items-center gap-1 ${textMuted} truncate max-w-[120px]`}>
                  <User className="w-3.5 h-3.5 opacity-60 shrink-0" /> {video.zoomHost}
                </span>

                <div className="flex items-center gap-1.5 shrink-0">
                  {(video.type === "live" || video.isLiveNow) && currentUser?.role === "admin" && onEndLive && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onEndLive(video.id);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold transition flex items-center gap-1 shadow-xs active:scale-95"
                      title="Cerrar la transmisión en vivo y guardar como grabación"
                    >
                      <Radio className="w-3 h-3" />
                      <span>Cerrar Live</span>
                    </button>
                  )}

                  {onOpenShareModal && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenShareModal(video);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-blue-600/10 hover:bg-blue-600 text-blue-500 hover:text-white text-xs font-bold transition flex items-center gap-1 border border-blue-500/20 active:scale-95"
                      title="Compartir enlace de video"
                    >
                      <Share2 className="w-3 h-3" />
                      <span>Pasar Link</span>
                    </button>
                  )}

                  {currentUser?.role === "admin" && onDeleteVideo && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setVideoToDelete(video);
                      }}
                      className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-600 text-red-500 hover:text-white text-xs font-bold transition border border-red-500/20 active:scale-95"
                      title="Eliminar grabación o directo"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Custom Delete Confirmation Modal */}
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

