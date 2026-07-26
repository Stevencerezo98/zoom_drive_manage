import React, { useState, useEffect } from "react";
import { Radio, Users, MessageSquare, HelpCircle, Send, ShieldCheck, Activity, Eye, AlertTriangle, Trash2 } from "lucide-react";
import { ZoomVideo, UserProfile, WatermarkConfig, ProtectionSettings, LiveChatMessage, LiveQAItem } from "../types";
import { SecureVideoPlayer } from "./SecureVideoPlayer";
import { DeleteConfirmModal } from "./DeleteConfirmModal";

interface LiveStreamViewerProps {
  video: ZoomVideo;
  currentUser: UserProfile;
  watermarkConfig: WatermarkConfig;
  protectionSettings: ProtectionSettings;
  onBack: () => void;
  onEndLive?: (videoId: string) => void;
  onDeleteVideo?: (videoId: string) => void;
}

export const LiveStreamViewer: React.FC<LiveStreamViewerProps> = ({
  video,
  currentUser,
  watermarkConfig,
  protectionSettings,
  onBack,
  onEndLive,
  onDeleteVideo
}) => {
  const [activeTab, setActiveTab] = useState<"chat" | "qa" | "info">("chat");
  const [viewerCount, setViewerCount] = useState<number>(video.views || 1240);
  const [chatInput, setChatInput] = useState<string>("");
  const [qaInput, setQaInput] = useState<string>("");
  const [confirmingEndLive, setConfirmingEndLive] = useState<boolean>(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<boolean>(false);

  // Sample Chat Messages
  const [chatMessages, setChatMessages] = useState<LiveChatMessage[]>([
    {
      id: "m-1",
      userId: "SYS",
      userName: "SISTEMA ZOOM DRM",
      userRole: "admin",
      text: "🔒 Transmisión protegida. Su sesión está firmada digitalmente con marca de agua personal.",
      timestamp: "10:00:12",
      isSystemMessage: true
    },
    {
      id: "m-2",
      userId: "USR-002",
      userName: "Dra. Elena Ramos (Host)",
      userRole: "instructor",
      text: "Bienvenidos a la transmisión en vivo de Zoom. Por favor hagan sus preguntas en la pestaña Q&A.",
      timestamp: "10:01:05"
    },
    {
      id: "m-3",
      userId: "USR-099",
      userName: "Carlos Méndez",
      userRole: "student",
      text: "Excelente calidad de audio y video. Saludos desde Lima!",
      timestamp: "10:02:40"
    }
  ]);

  // Sample Q&A Items
  const [qaItems, setQaItems] = useState<LiveQAItem[]>([
    {
      id: "q-1",
      userId: "USR-88",
      userName: "Lucía Fernández",
      question: "¿Se compartirá la presentación al finalizar la sesión?",
      timestamp: "10:03 AM",
      answered: true,
      answer: "Sí, estará disponible en la sección de materiales protegidos.",
      likes: 14
    },
    {
      id: "q-2",
      userId: "USR-42",
      userName: "Marcos Torres",
      question: "¿Cómo funciona la protección de marca de agua en esta transmisión de Zoom?",
      timestamp: "10:05 AM",
      answered: true,
      answer: "Cada espectador recibe una renderización única sobre el lienzo canvas con su nombre e IP flotante.",
      likes: 29
    }
  ]);

  // Simulate viewer fluctuation and chat messages
  useEffect(() => {
    const interval = setInterval(() => {
      setViewerCount((prev) => prev + Math.floor(Math.random() * 7) - 3);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const handleSendChatMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const newMsg: LiveChatMessage = {
      id: `msg-${Date.now()}`,
      userId: currentUser.id,
      userName: currentUser.name,
      userRole: currentUser.role,
      text: chatInput.trim(),
      timestamp: new Date().toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" })
    };

    setChatMessages((prev) => [...prev, newMsg]);
    setChatInput("");
  };

  const handleSendQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qaInput.trim()) return;

    const newQA: LiveQAItem = {
      id: `qa-${Date.now()}`,
      userId: currentUser.id,
      userName: currentUser.name,
      question: qaInput.trim(),
      timestamp: new Date().toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" }),
      answered: false,
      likes: 1
    };

    setQaItems((prev) => [newQA, ...prev]);
    setQaInput("");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6 animate-fadeIn">
      {/* Top Header bar with back button */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-4 rounded-2xl">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition"
          >
            ← Volver al Catálogo
          </button>

          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/20 text-red-400 text-xs font-bold border border-red-500/30">
              <Radio className="w-3.5 h-3.5 animate-pulse" /> CULTO EN DIRECTO
            </span>
            <span className="text-xs text-slate-400 font-mono hidden sm:inline">ID: {video.zoomMeetingId}</span>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs">
          {currentUser.role === "admin" && onEndLive && (
            <button
              onClick={() => {
                if (!confirmingEndLive) {
                  setConfirmingEndLive(true);
                  setTimeout(() => setConfirmingEndLive(false), 4000);
                } else {
                  onEndLive(video.id);
                  onBack();
                }
              }}
              className={`px-3.5 py-1.5 rounded-xl font-bold text-xs shadow-md transition flex items-center gap-1.5 active:scale-95 ${
                confirmingEndLive
                  ? "bg-amber-600 hover:bg-amber-500 text-white animate-pulse"
                  : "bg-red-600 hover:bg-red-500 text-white"
              }`}
            >
              <Radio className="w-3.5 h-3.5" />
              <span>{confirmingEndLive ? "⚠️ Click para Confirmar Cierre" : "Finalizar Culto en Vivo"}</span>
            </button>
          )}

          {currentUser.role === "admin" && onDeleteVideo && (
            <button
              onClick={() => setIsDeleteModalOpen(true)}
              className="px-3 py-1.5 rounded-xl bg-red-600/20 hover:bg-red-600 text-red-400 hover:text-white font-bold text-xs border border-red-500/30 transition flex items-center gap-1.5 active:scale-95"
              title="Eliminar transmisión"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Eliminar</span>
            </button>
          )}

          <div className="flex items-center gap-1.5 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 text-slate-300 font-medium">
            <Users className="w-4 h-4 text-emerald-400" />
            <span><strong className="text-emerald-400">{viewerCount}</strong> Espectadores</span>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800 text-slate-300 font-medium">
            <Activity className="w-4 h-4 text-blue-400" />
            <span>Latencia: <strong className="text-white">1.1s</strong> (1080p 60fps)</span>
          </div>
        </div>
      </div>

      {/* Main Grid: Video Player on Left, Chat/Q&A Sidebar on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Player & Stream Specs */}
        <div className="lg:col-span-2 space-y-4">
          <SecureVideoPlayer
            video={video}
            currentUser={currentUser}
            watermarkConfig={watermarkConfig}
            protectionSettings={protectionSettings}
            onEndLive={onEndLive}
            onDeleteVideo={onDeleteVideo}
          />

          {/* Telemetry & Host details */}
          <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl flex flex-wrap justify-between items-center text-xs gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-red-600/20 border border-red-500/30 flex items-center justify-center text-red-400 font-bold">
                ZOOM
              </div>
              <div>
                <h4 className="font-bold text-white text-sm">{video.title}</h4>
                <p className="text-slate-400">Host: {video.zoomHost}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 text-slate-400">
              <span className="flex items-center gap-1 text-emerald-400 font-medium">
                <ShieldCheck className="w-4 h-4" /> Canvas DRM Shield Activo
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Live Chat & Q&A Sidebar */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl flex flex-col h-[620px] overflow-hidden shadow-xl">
          {/* Tabs */}
          <div className="flex items-center border-b border-slate-800 bg-slate-950/60 p-1">
            <button
              onClick={() => setActiveTab("chat")}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition ${
                activeTab === "chat" ? "bg-slate-800 text-white" : "text-slate-400 hover:text-white"
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5 text-blue-400" /> Chat en Vivo
            </button>

            <button
              onClick={() => setActiveTab("qa")}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition ${
                activeTab === "qa" ? "bg-slate-800 text-white" : "text-slate-400 hover:text-white"
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5 text-amber-400" /> Preguntas Q&A ({qaItems.length})
            </button>
          </div>

          {/* Chat Tab Body */}
          {activeTab === "chat" && (
            <div className="flex-1 flex flex-col justify-between overflow-hidden">
              <div className="flex-1 p-4 overflow-y-auto space-y-3 text-xs">
                {chatMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`p-2.5 rounded-xl border ${
                      msg.isSystemMessage
                        ? "bg-amber-950/30 border-amber-800/40 text-amber-200"
                        : "bg-slate-950/60 border-slate-800 text-slate-200"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold flex items-center gap-1">
                        {msg.userName}
                        {msg.userRole === "instructor" && (
                          <span className="text-[10px] bg-blue-500/20 text-blue-400 px-1.5 py-0.2 rounded font-semibold">
                            HOST
                          </span>
                        )}
                      </span>
                      <span className="text-[10px] text-slate-500">{msg.timestamp}</span>
                    </div>
                    <p className="text-slate-300 leading-relaxed">{msg.text}</p>
                  </div>
                ))}
              </div>

              {/* Chat Input */}
              <form onSubmit={handleSendChatMessage} className="p-3 border-t border-slate-800 bg-slate-950/80 flex gap-2">
                <input
                  type="text"
                  placeholder="Escriba un mensaje en el chat seguro..."
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                />
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-500 text-white p-2 rounded-lg transition"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          )}

          {/* Q&A Tab Body */}
          {activeTab === "qa" && (
            <div className="flex-1 flex flex-col justify-between overflow-hidden">
              <div className="flex-1 p-4 overflow-y-auto space-y-3 text-xs">
                {qaItems.map((item) => (
                  <div key={item.id} className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between text-slate-400 text-[11px]">
                      <span className="font-semibold text-slate-200">{item.userName}</span>
                      <span>{item.timestamp}</span>
                    </div>
                    <p className="text-white font-medium">{item.question}</p>

                    {item.answered ? (
                      <div className="bg-emerald-950/40 border border-emerald-800/40 p-2 rounded-lg text-emerald-300 text-[11px]">
                        <strong>Respuesta del Host:</strong> {item.answer}
                      </div>
                    ) : (
                      <span className="text-[10px] text-amber-400 font-medium">Pendiente de respuesta por el Host</span>
                    )}
                  </div>
                ))}
              </div>

              {/* Q&A Input */}
              <form onSubmit={handleSendQuestion} className="p-3 border-t border-slate-800 bg-slate-950/80 space-y-2">
                <input
                  type="text"
                  placeholder="Haga una pregunta al instructor de Zoom..."
                  value={qaInput}
                  onChange={(e) => setQaInput(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                />
                <button
                  type="submit"
                  className="w-full bg-amber-600 hover:bg-amber-500 text-white font-semibold text-xs py-2 rounded-lg transition flex items-center justify-center gap-1.5"
                >
                  <HelpCircle className="w-4 h-4" /> Enviar Pregunta
                </button>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {isDeleteModalOpen && onDeleteVideo && (
        <DeleteConfirmModal
          isOpen={isDeleteModalOpen}
          videoTitle={video.title}
          onClose={() => setIsDeleteModalOpen(false)}
          onConfirm={() => {
            onDeleteVideo(video.id);
            setIsDeleteModalOpen(false);
            onBack();
          }}
        />
      )}
    </div>
  );
};
