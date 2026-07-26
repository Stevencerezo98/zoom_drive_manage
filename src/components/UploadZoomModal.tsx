import React, { useState } from "react";
import { Upload, X, CheckCircle, Video, ShieldCheck, Lock, FileVideo, AlertCircle } from "lucide-react";
import { ZoomVideo, ProtectionLevel } from "../types";

interface UploadZoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  onVideoUploaded: (newVideo: ZoomVideo) => void;
}

export const UploadZoomModal: React.FC<UploadZoomModalProps> = ({
  isOpen,
  onClose,
  onVideoUploaded
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [title, setTitle] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [category, setCategory] = useState<ZoomVideo["category"]>("Culto Dominical");
  const [zoomMeetingId, setZoomMeetingId] = useState<string>("892-3301-4492");
  const [zoomHost, setZoomHost] = useState<string>("Pastor Principal");
  const [passcode, setPasscode] = useState<string>("");
  const [protectionLevel, setProtectionLevel] = useState<ProtectionLevel>("ultra");
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [uploadStage, setUploadStage] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      if (!title) {
        // Auto fill title from file name without extension
        const cleanName = file.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ");
        setTitle(`Grabación Zoom: ${cleanName}`);
      }
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith("video/") || file.type.startsWith("audio/") || file.name.endsWith(".mp4") || file.name.endsWith(".m4a")) {
        setSelectedFile(file);
        if (!title) {
          setTitle(`Grabación Zoom: ${file.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ")}`);
        }
      } else {
        setErrorMsg("Solo se admiten archivos de grabación de Zoom (.mp4, .m4a).");
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile && !title) {
      setErrorMsg("Seleccione un archivo de video o especifique los metadatos.");
      return;
    }

    setIsUploading(true);
    setErrorMsg("");

    try {
      // Step 1: Simulated SHA-256 DRM Hash Generation
      setUploadStage("Generando firma digital SHA-256 anti-copia...");
      setUploadProgress(25);
      await new Promise(r => setTimeout(r, 600));

      // Step 2: Server Upload
      setUploadStage("Subiendo fragmentos a la bóveda segura Zoom...");
      setUploadProgress(60);

      let videoBlobUrl = "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";

      if (selectedFile) {
        // Create browser blob URL for instant playing without external server dependency
        videoBlobUrl = URL.createObjectURL(selectedFile);
      }

      setUploadStage("Aplicando capa de protección contra descargas...");
      setUploadProgress(90);
      await new Promise(r => setTimeout(r, 500));

      setUploadProgress(100);

      // Create new video object
      const newVideo: ZoomVideo = {
        id: `zoom-rec-${Date.now()}`,
        title: title || "Grabación de Zoom Sin Título",
        description: description || "Video grabado de sesión Zoom encriptado con marca de agua dinámica y protección contra descargas.",
        zoomMeetingId: zoomMeetingId || "800-0000-0000",
        zoomHost: zoomHost || "Host Autorizado",
        date: new Date().toLocaleDateString("es-ES", { year: "numeric", month: "short", day: "numeric" }),
        duration: "00:45:00",
        videoUrl: videoBlobUrl,
        thumbnailUrl: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80",
        category,
        type: "recording",
        protectionLevel,
        views: 1,
        uploadDate: new Date().toISOString().split("T")[0],
        fileSize: selectedFile ? `${(selectedFile.size / (1024 * 1024)).toFixed(1)} MB` : "350 MB",
        passcode: passcode.trim() || undefined,
        tags: ["Zoom Upload", category, "Protegido"]
      };

      onVideoUploaded(newVideo);
      setIsUploading(false);
      onClose();
    } catch (err: any) {
      setIsUploading(false);
      setErrorMsg(err.message || "Error al subir el video.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full p-6 text-slate-100 shadow-2xl relative animate-fadeIn my-8">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Subir Grabación de Zoom</h2>
              <p className="text-xs text-slate-400">Procesamiento seguro con encriptación anti-descarga y marca de agua</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 rounded-lg bg-red-950/60 border border-red-800/60 text-xs text-red-300 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* File Upload Drag & Drop Area */}
          <div
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-xl p-6 text-center transition cursor-pointer ${
              selectedFile
                ? "border-emerald-500/50 bg-emerald-950/10"
                : "border-slate-700 hover:border-blue-500 bg-slate-950/50"
            }`}
          >
            <input
              type="file"
              accept="video/*,audio/*,.mp4,.m4a"
              onChange={handleFileChange}
              className="hidden"
              id="zoom-file-input"
            />
            <label htmlFor="zoom-file-input" className="cursor-pointer flex flex-col items-center">
              {selectedFile ? (
                <>
                  <FileVideo className="w-10 h-10 text-emerald-400 mb-2" />
                  <p className="text-sm font-semibold text-white mb-1">{selectedFile.name}</p>
                  <p className="text-xs text-slate-400">Tamaño: {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB</p>
                  <span className="mt-2 text-[11px] text-emerald-400 font-medium bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                    ✓ Archivo Listo para Procesamiento DRM
                  </span>
                </>
              ) : (
                <>
                  <Upload className="w-10 h-10 text-slate-500 mb-2" />
                  <p className="text-sm font-semibold text-white mb-1">
                    Arrastre su grabación de Zoom aquí o <span className="text-blue-400 underline">Examine archivos</span>
                  </p>
                  <p className="text-xs text-slate-400">Soporta archivos de Zoom Cloud u orígenes locales (.mp4, .m4a, .m4v)</p>
                </>
              )}
            </label>
          </div>

          {/* Title & Category */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Título del Culto o Prédica *</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ej. Culto Dominical: Mensaje de Esperanza y Fe"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Categoría del Servicio</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
              >
                <option value="Culto Dominical">Culto Dominical</option>
                <option value="Prédicas">Prédicas</option>
                <option value="Estudio Bíblico">Estudio Bíblico</option>
                <option value="Reunión de Oración">Reunión de Oración</option>
                <option value="Jóvenes / Eventos">Jóvenes / Eventos</option>
              </select>
            </div>
          </div>

          {/* Meeting ID & Host */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">ID de Reunión Zoom</label>
              <input
                type="text"
                value={zoomMeetingId}
                onChange={(e) => setZoomMeetingId(e.target.value)}
                placeholder="Ej. 982-4112-7809"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Pastor / Encargado (Host)</label>
              <input
                type="text"
                value={zoomHost}
                onChange={(e) => setZoomHost(e.target.value)}
                placeholder="Ej. Pastor Juan y Equipo de Transmisión"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Descripción / Citas Bíblicas / Notas del Culto</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Descripción opcional del mensaje, pasajes bíblicos o notas del culto..."
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500 resize-none"
            />
          </div>

          {/* Protection level & Passcode */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-950/60 p-3 rounded-xl border border-slate-800">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Nivel de Protección Anti-Copia
              </label>
              <select
                value={protectionLevel}
                onChange={(e) => setProtectionLevel(e.target.value as ProtectionLevel)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
              >
                <option value="ultra">Ultra DRM (Marca de agua + Blur + Bloqueo DevTools)</option>
                <option value="strict">Strict (Marca de agua + Bloqueo Clic Derecho)</option>
                <option value="standard">Estándar (Marca de agua estática)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1 flex items-center gap-1">
                <Lock className="w-3.5 h-3.5 text-amber-400" /> Contraseña de Desbloqueo (Opcional)
              </label>
              <input
                type="text"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Ej. Zoom2026! (Opcional)"
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500 font-mono"
              />
            </div>
          </div>

          {/* Progress Bar when uploading */}
          {isUploading && (
            <div className="space-y-2 py-2">
              <div className="flex justify-between text-xs text-slate-300 font-medium">
                <span>{uploadStage}</span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-blue-500 to-emerald-400 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              disabled={isUploading}
              className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isUploading}
              className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-lg shadow-blue-600/30 transition flex items-center gap-2"
            >
              {isUploading ? (
                <>Procesando DRM...</>
              ) : (
                <>
                  <Upload className="w-4 h-4" /> Publicar Grabación Protegida
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
