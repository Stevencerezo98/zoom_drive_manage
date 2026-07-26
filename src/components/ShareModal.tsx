import React, { useState } from "react";
import { Share2, Copy, Check, Lock, ExternalLink, QrCode, MessageSquare, ShieldCheck, X } from "lucide-react";
import { ZoomVideo } from "../types";

interface ShareModalProps {
  video: ZoomVideo | null;
  isOpen: boolean;
  onClose: () => void;
  isDarkMode?: boolean;
}

export const ShareModal: React.FC<ShareModalProps> = ({
  video,
  isOpen,
  onClose,
  isDarkMode = true,
}) => {
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedMessage, setCopiedMessage] = useState(false);
  const [showQr, setShowQr] = useState(false);

  if (!isOpen || !video) return null;

  const currentOrigin = typeof window !== "undefined" ? window.location.origin : "https://zoom-secure-portal.app";
  const shareUrl = `${currentOrigin}/?video=${video.id}`;

  const messageTemplate = `🔒 *ENLACE SEGURO DE CLASE ZOOM PROTEGIDA*

📌 *Título:* ${video.title}
👤 *Instructor:* ${video.zoomHost}
📅 *Fecha:* ${video.date}
${video.passcode ? `🔑 *Clave de Acceso:* ${video.passcode}` : ""}

▶️ *Ver Video Protegido:* ${shareUrl}

⚠️ *Aviso de Seguridad:* Este contenido cuenta con protección DRM anti-descarga y marca de agua personalizada. No se permite la grabación ni captura de pantalla.`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleCopyMessage = () => {
    navigator.clipboard.writeText(messageTemplate);
    setCopiedMessage(true);
    setTimeout(() => setCopiedMessage(false), 2500);
  };

  const bgModal = isDarkMode ? "bg-slate-900 border-slate-800 text-slate-100" : "bg-white border-slate-200 text-slate-900";
  const bgCard = isDarkMode ? "bg-slate-950 border-slate-800" : "bg-slate-50 border-slate-200";
  const bgInput = isDarkMode ? "bg-slate-900 border-slate-700 text-white" : "bg-white border-slate-300 text-slate-900";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
      <div className={`w-full max-w-xl rounded-2xl border p-6 shadow-2xl space-y-5 relative ${bgModal}`}>
        {/* Header */}
        <div className="flex items-start justify-between border-b pb-4 border-slate-700/50">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-600/10 border border-blue-500/20 text-blue-500">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-lg leading-tight flex items-center gap-2">
                Compartir {video.type === "live" ? "Transmisión Zoom Live" : "Grabación de Zoom"}
              </h3>
              <p className="text-xs text-slate-400">
                Enlace optimizado con protección de reproducción segura DRM
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-800/50 text-slate-400 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Selected Video Preview Card */}
        <div className={`p-3.5 rounded-xl border flex items-center gap-3 ${bgCard}`}>
          <img
            src={video.thumbnailUrl}
            alt={video.title}
            className="w-16 h-12 object-cover rounded-lg border border-slate-700/50 shrink-0"
          />
          <div className="overflow-hidden flex-1 min-w-0">
            <h4 className="font-bold text-xs truncate">{video.title}</h4>
            <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">
              <span>Host: {video.zoomHost}</span>
              <span>•</span>
              <span className="text-emerald-400 font-medium flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" /> DRM Activo
              </span>
            </div>
          </div>
        </div>

        {/* Direct Link Section */}
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center justify-between">
            <span>Enlace Directo del Video</span>
            {copiedLink && <span className="text-emerald-400 font-bold lowercase">¡Link copiado!</span>}
          </label>

          <div className="flex gap-2">
            <input
              type="text"
              readOnly
              value={shareUrl}
              className={`flex-1 rounded-xl px-3.5 py-2.5 text-xs font-mono border focus:outline-none ${bgInput}`}
            />
            <button
              onClick={handleCopyLink}
              className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-lg shadow-blue-600/20 active:scale-95"
            >
              {copiedLink ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
              <span>{copiedLink ? "¡Copiado!" : "Copiar Link"}</span>
            </button>
          </div>
        </div>

        {/* Passcode banner if required */}
        {video.passcode && (
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-amber-400" />
              <span>Esta grabación requiere clave de acceso: <strong className="font-mono bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800">{video.passcode}</strong></span>
            </div>
          </div>
        )}

        {/* Preformatted WhatsApp / Email Invite Message */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-400 flex items-center gap-1">
              <MessageSquare className="w-3.5 h-3.5 text-blue-400" /> Mensaje Completo para WhatsApp / Correo
            </label>
            <button
              onClick={handleCopyMessage}
              className="text-xs text-blue-400 hover:underline flex items-center gap-1 font-medium"
            >
              {copiedMessage ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
              {copiedMessage ? "¡Mensaje Copiado!" : "Copiar Texto Formateado"}
            </button>
          </div>

          <textarea
            readOnly
            rows={4}
            value={messageTemplate}
            className={`w-full rounded-xl p-3 text-xs font-mono border focus:outline-none leading-relaxed ${bgInput}`}
          />
        </div>

        {/* Extra Actions */}
        <div className="pt-2 flex items-center justify-between gap-3 text-xs border-t border-slate-700/50">
          <button
            onClick={() => setShowQr(!showQr)}
            className="text-slate-400 hover:text-blue-400 flex items-center gap-1.5 transition"
          >
            <QrCode className="w-4 h-4" />
            <span>{showQr ? "Ocultar Código QR" : "Generar Código QR"}</span>
          </button>

          <a
            href={shareUrl}
            target="_blank"
            rel="noreferrer"
            className="text-blue-400 hover:underline flex items-center gap-1 font-medium"
          >
            <ExternalLink className="w-3.5 h-3.5" /> Abrir en nueva ventana
          </a>
        </div>

        {/* QR Code Display Box */}
        {showQr && (
          <div className="p-4 rounded-xl bg-white text-slate-900 flex flex-col items-center justify-center space-y-2 border border-slate-300">
            <img
              src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(shareUrl)}`}
              alt="QR Code"
              className="w-36 h-36 rounded-lg border p-1"
            />
            <p className="text-[11px] font-semibold text-slate-600">Escanea con la cámara del celular para ver el video</p>
          </div>
        )}
      </div>
    </div>
  );
};
