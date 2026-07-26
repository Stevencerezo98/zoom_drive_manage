import React, { useState } from "react";
import { Radio, X, ShieldCheck, Lock, Key, Link2, Tv2, Video, Copy, Check, Info } from "lucide-react";
import { ZoomVideo } from "../types";

interface ZoomLiveModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLiveCreated: (newLive: ZoomVideo) => void;
}

export const ZoomLiveModal: React.FC<ZoomLiveModalProps> = ({
  isOpen,
  onClose,
  onLiveCreated
}) => {
  const [streamSource, setStreamSource] = useState<"obs" | "zoom">("obs");
  const [title, setTitle] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [category, setCategory] = useState<ZoomVideo["category"]>("Culto Dominical");
  const [zoomMeetingId, setZoomMeetingId] = useState<string>("812-9004-3321");
  const [zoomHost, setZoomHost] = useState<string>("Equipo de Transmisión");
  const [rtmpUrl, setRtmpUrl] = useState<string>("rtmp://live.portal-iglesia.com/live");
  const [streamKey, setStreamKey] = useState<string>("live_sk_culto_dominical_2026");
  const [isLiveNow, setIsLiveNow] = useState<boolean>(true);
  const [passcode, setPasscode] = useState<string>("");
  const [copiedKey, setCopiedKey] = useState<boolean>(false);
  const [copiedUrl, setCopiedUrl] = useState<boolean>(false);

  if (!isOpen) return null;

  const copyToClipboard = (text: string, type: "url" | "key") => {
    navigator.clipboard.writeText(text);
    if (type === "url") {
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    } else {
      setCopiedKey(true);
      setTimeout(() => setCopiedKey(false), 2000);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const newLive: ZoomVideo = {
      id: `zoom-live-${Date.now()}`,
      title: title || (streamSource === "obs" ? "🔴 TRANSMISIÓN EN VIVO DESDE OBS: Culto Especial" : "🔴 TRANSMISIÓN EN VIVO ZOOM: Culto Dominical"),
      description: description || "Servicio en directo transmitido con protección anti-descarga y marca de agua individual.",
      zoomMeetingId: zoomMeetingId || "800-0000-0000",
      zoomHost: zoomHost || (streamSource === "obs" ? "Equipo de Audio y Video (OBS)" : "Pastor / Host Zoom"),
      date: isLiveNow ? "EN VIVO AHORA" : "Programado Hoy",
      duration: isLiveNow ? "En directo" : "Programado",
      videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
      thumbnailUrl: "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=800&q=80",
      category,
      type: "live",
      isLiveNow,
      protectionLevel: "ultra",
      views: 1,
      uploadDate: new Date().toISOString().split("T")[0],
      rtmpUrl,
      streamKey,
      liveChatEnabled: true,
      passcode: passcode.trim() || undefined,
      tags: [streamSource === "obs" ? "OBS Studio" : "Zoom Live", category, "En Vivo"]
    };

    onLiveCreated(newLive);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-xl w-full p-6 text-slate-100 shadow-2xl relative animate-fadeIn my-8">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-red-600/20 border border-red-500/30 flex items-center justify-center text-red-400">
              <Radio className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Transmitir en Vivo (OBS Studio / Zoom)</h2>
              <p className="text-xs text-slate-400">Emisión en directo protegida para la iglesia</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Source Selector Tab (OBS vs Zoom) */}
        <div className="flex items-center gap-2 p-1.5 bg-slate-950 border border-slate-800 rounded-2xl mb-5">
          <button
            type="button"
            onClick={() => {
              setStreamSource("obs");
              setRtmpUrl("rtmp://live.portal-iglesia.com/live");
            }}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${
              streamSource === "obs"
                ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Tv2 className="w-4 h-4 text-amber-400" />
            <span>Transmitir con OBS Studio</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setStreamSource("zoom");
              setRtmpUrl("rtmp://live.zoom.us/live/sp-81290043321");
            }}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${
              streamSource === "zoom"
                ? "bg-red-600 text-white shadow-md shadow-red-600/30"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Video className="w-4 h-4 text-blue-400" />
            <span>Transmitir desde Zoom</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Título del Culto o Servicio *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={streamSource === "obs" ? "Ej. Culto Dominical en Vivo (OBS Studio)" : "Ej. Servicio Especial vía Zoom Live"}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-red-500"
            />
          </div>

          {/* Category & Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Categoría del Servicio</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-red-500"
              >
                <option value="Culto Dominical">Culto Dominical</option>
                <option value="Prédicas">Prédicas</option>
                <option value="Estudio Bíblico">Estudio Bíblico</option>
                <option value="Reunión de Oración">Reunión de Oración</option>
                <option value="Jóvenes / Eventos">Jóvenes / Eventos</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Estado de la Transmisión</label>
              <div className="flex items-center gap-4 pt-1.5">
                <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="radio"
                    name="liveStatus"
                    checked={isLiveNow}
                    onChange={() => setIsLiveNow(true)}
                    className="accent-red-500"
                  />
                  <span className="text-red-400 font-bold flex items-center gap-1">🔴 En Vivo Ahora</span>
                </label>
                <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="radio"
                    name="liveStatus"
                    checked={!isLiveNow}
                    onChange={() => setIsLiveNow(false)}
                    className="accent-blue-500"
                  />
                  <span>📅 Programado</span>
                </label>
              </div>
            </div>
          </div>

          {/* Host & Meeting ID */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                {streamSource === "obs" ? "Nombre del Operador / Equipo" : "Host de Zoom"}
              </label>
              <input
                type="text"
                value={zoomHost}
                onChange={(e) => setZoomHost(e.target.value)}
                placeholder="Ej. Equipo de Producción de Audio y Video"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-red-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">ID de Reunión / Referencia</label>
              <input
                type="text"
                value={zoomMeetingId}
                onChange={(e) => setZoomMeetingId(e.target.value)}
                placeholder="Ej. 812-9004-3321"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-red-500 font-mono"
              />
            </div>
          </div>

          {/* RTMP Server URL & Stream Key for OBS Studio */}
          <div className="bg-slate-950/90 p-4 rounded-2xl border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                <Tv2 className="w-4 h-4" /> Configuración para {streamSource === "obs" ? "OBS Studio / vMix" : "Zoom Custom Live"}
              </h4>
              <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 font-bold">
                Servidor RTMP Listo
              </span>
            </div>

            {streamSource === "obs" && (
              <div className="bg-blue-950/40 border border-blue-800/40 p-2.5 rounded-xl text-[11px] text-blue-200 space-y-1">
                <p className="font-bold flex items-center gap-1 text-blue-300">
                  <Info className="w-3.5 h-3.5" /> ¿Cómo transmitir desde OBS Studio?
                </p>
                <ol className="list-decimal list-inside space-y-0.5 text-slate-300">
                  <li>En OBS Studio abre <strong>Ajustes → Emisión</strong>.</li>
                  <li>En Servicio selecciona <strong>Personalizado... (Custom)</strong>.</li>
                  <li>Copia y pega el <strong>Servidor RTMP</strong> y la <strong>Clave de Transmisión</strong> de abajo.</li>
                  <li>Haz clic en <strong>"Iniciar Transmisión"</strong> en OBS Studio y pulsa el botón rojo abajo.</li>
                </ol>
              </div>
            )}

            <div>
              <label className="block text-[11px] text-slate-400 mb-1 font-semibold">Servidor RTMP (URL de la Transmisión)</label>
              <div className="flex items-center gap-2 bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5">
                <Link2 className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                <input
                  type="text"
                  readOnly
                  value={rtmpUrl}
                  className="w-full bg-transparent text-xs text-slate-200 focus:outline-none font-mono"
                />
                <button
                  type="button"
                  onClick={() => copyToClipboard(rtmpUrl, "url")}
                  className="px-2.5 py-1 rounded-lg bg-blue-600/20 hover:bg-blue-600 text-blue-400 hover:text-white text-[10px] font-bold transition flex items-center gap-1 shrink-0"
                >
                  {copiedUrl ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedUrl ? "¡Copiado!" : "Copiar"}</span>
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[11px] text-slate-400 mb-1 font-semibold">Clave de Transmisión (Stream Key)</label>
              <div className="flex items-center gap-2 bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5">
                <Key className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                <input
                  type="text"
                  readOnly
                  value={streamKey}
                  className="w-full bg-transparent text-xs text-slate-200 focus:outline-none font-mono"
                />
                <button
                  type="button"
                  onClick={() => copyToClipboard(streamKey, "key")}
                  className="px-2.5 py-1 rounded-lg bg-blue-600/20 hover:bg-blue-600 text-blue-400 hover:text-white text-[10px] font-bold transition flex items-center gap-1 shrink-0"
                >
                  {copiedKey ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedKey ? "¡Copiado!" : "Copiar"}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Passcode */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1">
              <Lock className="w-3.5 h-3.5 text-amber-400" /> Clave de Acceso Privada para Miembros (Opcional)
            </label>
            <input
              type="text"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              placeholder="Ej. Clave2026 (Opcional)"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-red-500 font-mono"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold shadow-lg shadow-red-600/30 transition flex items-center gap-2 active:scale-95"
            >
              <Radio className="w-4 h-4 animate-pulse" /> Activar Transmisión Protegida
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

