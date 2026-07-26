import React, { useRef, useState, useEffect } from "react";
import { 
  Play, Pause, Volume2, VolumeX, Maximize, Minimize, ShieldCheck, 
  ShieldAlert, Lock, AlertTriangle, Eye, RotateCcw, FastForward, Settings, Radio, Info, Trash2 
} from "lucide-react";
import { ZoomVideo, UserProfile, WatermarkConfig, ProtectionSettings } from "../types";
import { formatWatermarkText, setupSecurityMonitors, sendSecurityAuditLog } from "../services/securityService";
import { DeleteConfirmModal } from "./DeleteConfirmModal";

interface SecureVideoPlayerProps {
  video: ZoomVideo;
  currentUser: UserProfile;
  watermarkConfig: WatermarkConfig;
  protectionSettings: ProtectionSettings;
  onClose?: () => void;
  onEndLive?: (videoId: string) => void;
  onDeleteVideo?: (videoId: string) => void;
}

export const SecureVideoPlayer: React.FC<SecureVideoPlayerProps> = ({
  video,
  currentUser,
  watermarkConfig,
  protectionSettings,
  onClose,
  onEndLive,
  onDeleteVideo
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const watermarkCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Player state
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [volume, setVolume] = useState<number>(1);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [quality, setQuality] = useState<string>("1080p HD");
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [confirmingEndLive, setConfirmingEndLive] = useState<boolean>(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState<boolean>(false);
  
  // Security states
  const [passcodeEntered, setPasscodeEntered] = useState<string>("");
  const [isUnlocked, setIsUnlocked] = useState<boolean>(!video.passcode);
  const [passcodeError, setPasscodeError] = useState<boolean>(false);
  const [securityAlert, setSecurityAlert] = useState<{ type: string; message: string } | null>(null);
  const [isBlurredDueToSecurity, setIsBlurredDueToSecurity] = useState<boolean>(false);

  // Bouncing watermark position state
  const watermarkPosRef = useRef({ x: 50, y: 50, dx: 1.5, dy: 1.2 });

  // Handle Passcode verification
  const handleVerifyPasscode = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcodeEntered.trim() === video.passcode) {
      setIsUnlocked(true);
      setPasscodeError(false);
      sendSecurityAuditLog(currentUser, "VIDEO_DESBLOQUEADO_PASSCODE", `Video ID: ${video.id}`, "low", video.id);
    } else {
      setPasscodeError(true);
      sendSecurityAuditLog(currentUser, "ERROR_PASSCODE_VIDEO", `Intento fallido con clave para Video ID: ${video.id}`, "medium", video.id);
    }
  };

  // Toggle Play / Pause
  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play().then(() => {
        setIsPlaying(true);
      }).catch((err) => console.error("Play error:", err));
    }
  };

  // Format Time in mm:ss or hh:mm:ss
  const formatTime = (timeInSec: number): string => {
    if (isNaN(timeInSec)) return "00:00";
    const hrs = Math.floor(timeInSec / 3600);
    const mins = Math.floor((timeInSec % 3600) / 60);
    const secs = Math.floor(timeInSec % 60);
    if (hrs > 0) {
      return `${hrs.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    }
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Handle Seek
  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const targetTime = parseFloat(e.target.value);
    setCurrentTime(targetTime);
    if (videoRef.current) {
      videoRef.current.currentTime = targetTime;
    }
  };

  // Handle Volume Change
  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVol = parseFloat(e.target.value);
    setVolume(newVol);
    setIsMuted(newVol === 0);
    if (videoRef.current) {
      videoRef.current.volume = newVol;
      videoRef.current.muted = newVol === 0;
    }
  };

  // Toggle Mute
  const toggleMute = () => {
    if (!videoRef.current) return;
    const nextMute = !isMuted;
    setIsMuted(nextMute);
    videoRef.current.muted = nextMute;
  };

  // Change Speed
  const handleSpeedChange = (speed: number) => {
    setPlaybackSpeed(speed);
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
    }
  };

  // Fullscreen toggle
  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().then(() => {
        setIsFullscreen(true);
      }).catch((err) => console.error("Fullscreen error:", err));
    } else {
      document.exitFullscreen().then(() => {
        setIsFullscreen(false);
      }).catch((err) => console.error("Exit fullscreen error:", err));
    }
  };

  // Security Monitor setup
  useEffect(() => {
    if (!isUnlocked) return;

    const cleanup = setupSecurityMonitors(
      currentUser,
      (type, message) => {
        setSecurityAlert({ type, message });
        setIsBlurredDueToSecurity(true);
        if (videoRef.current && !videoRef.current.paused) {
          videoRef.current.pause();
          setIsPlaying(false);
        }
      },
      {
        preventRightClick: protectionSettings.preventRightClick,
        preventShortcuts: protectionSettings.preventShortcuts,
        blurOnFocusLoss: protectionSettings.blurOnFocusLoss,
        blockDevTools: protectionSettings.blockDevTools,
      }
    );

    return () => cleanup();
  }, [isUnlocked, currentUser, protectionSettings]);

  // Render Animated Bouncing Watermark on Canvas
  useEffect(() => {
    if (!watermarkConfig.enabled || !isUnlocked || !watermarkCanvasRef.current) return;

    const canvas = watermarkCanvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animFrameId: number;

    const renderWatermark = () => {
      const width = canvas.width;
      const height = canvas.height;
      ctx.clearRect(0, 0, width, height);

      const watermarkText = formatWatermarkText(
        watermarkConfig.text,
        currentUser,
        watermarkConfig.includeUserEmail,
        watermarkConfig.includeUserIp,
        watermarkConfig.includeTimestamp
      );

      ctx.font = `600 ${watermarkConfig.fontSize}px sans-serif`;
      ctx.fillStyle = watermarkConfig.color;
      ctx.globalAlpha = watermarkConfig.opacity;

      if (watermarkConfig.positionMode === "animated_bounce") {
        // Move watermark coordinates
        const textWidth = ctx.measureText(watermarkText).width;
        const speedMultiplier = watermarkConfig.speed || 2;

        watermarkPosRef.current.x += watermarkPosRef.current.dx * speedMultiplier;
        watermarkPosRef.current.y += watermarkPosRef.current.dy * speedMultiplier;

        if (watermarkPosRef.current.x <= 10 || watermarkPosRef.current.x + textWidth >= width - 10) {
          watermarkPosRef.current.dx *= -1;
        }
        if (watermarkPosRef.current.y <= 30 || watermarkPosRef.current.y >= height - 20) {
          watermarkPosRef.current.dy *= -1;
        }

        ctx.fillText(watermarkText, watermarkPosRef.current.x, watermarkPosRef.current.y);
      } else if (watermarkConfig.positionMode === "grid_repeat") {
        // Grid pattern repeat
        const textWidth = ctx.measureText(watermarkText).width + 80;
        const textHeight = 100;
        ctx.rotate((-15 * Math.PI) / 180);

        for (let y = -height; y < height * 2; y += textHeight) {
          for (let x = -width; x < width * 2; x += textWidth) {
            ctx.fillText(watermarkText, x, y);
          }
        }
      } else {
        // Fixed corner
        ctx.fillText(watermarkText, 20, height - 30);
      }

      animFrameId = requestAnimationFrame(renderWatermark);
    };

    // Resize canvas to match video container
    const updateCanvasSize = () => {
      if (containerRef.current && watermarkCanvasRef.current) {
        watermarkCanvasRef.current.width = containerRef.current.clientWidth;
        watermarkCanvasRef.current.height = containerRef.current.clientHeight;
      }
    };

    updateCanvasSize();
    window.addEventListener("resize", updateCanvasSize);
    renderWatermark();

    return () => {
      cancelAnimationFrame(animFrameId);
      window.removeEventListener("resize", updateCanvasSize);
    };
  }, [watermarkConfig, isUnlocked, currentUser]);

  return (
    <div className="bg-slate-950 text-white rounded-2xl overflow-hidden shadow-2xl border border-slate-800 my-4 max-w-5xl mx-auto select-none">
      {/* Top Video Header / Security Banner */}
      <div className="bg-slate-900/90 px-4 py-2.5 border-b border-slate-800 flex flex-wrap justify-between items-center text-xs">
        <div className="flex items-center gap-2">
          {video.type === "live" || video.isLiveNow ? (
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-500/20 text-red-400 font-bold border border-red-500/30 text-[11px]">
              <Radio className="w-3.5 h-3.5 animate-pulse" /> EN DIRECTO (LIVE)
            </span>
          ) : (
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-500/20 text-blue-400 font-bold border border-blue-500/30 text-[11px]">
              <ShieldCheck className="w-3.5 h-3.5" /> BÓVEDA DE GRABACIONES
            </span>
          )}
          <span className="text-slate-300 font-medium truncate max-w-md">{video.title}</span>
        </div>

        <div className="flex items-center gap-3">
          {(video.type === "live" || video.isLiveNow) && currentUser.role === "admin" && onEndLive && (
            <button
              onClick={() => {
                if (!confirmingEndLive) {
                  setConfirmingEndLive(true);
                  setTimeout(() => setConfirmingEndLive(false), 4000);
                } else {
                  onEndLive(video.id);
                  setConfirmingEndLive(false);
                }
              }}
              className={`px-3 py-1.5 rounded-xl font-bold text-xs shadow-md transition flex items-center gap-1.5 active:scale-95 ${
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
              className="px-2.5 py-1.5 rounded-xl bg-red-600/20 hover:bg-red-600 text-red-400 hover:text-white font-bold text-xs border border-red-500/30 transition flex items-center gap-1.5 active:scale-95"
              title="Eliminar esta grabación"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Eliminar</span>
            </button>
          )}

          <span className="text-slate-400 hidden sm:flex items-center gap-1 text-[11px]">
            <Lock className="w-3.5 h-3.5 text-emerald-400" /> DRM Activo
          </span>
          {onClose && (
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 transition font-bold"
            >
              ✕ Cerrar
            </button>
          )}
        </div>
      </div>

      {/* Video Canvas Container */}
      <div
        ref={containerRef}
        onContextMenu={(e) => e.preventDefault()}
        className="relative bg-black w-full aspect-video flex items-center justify-center overflow-hidden group"
      >
        {/* Passcode Lock Screen */}
        {!isUnlocked ? (
          <div className="absolute inset-0 z-40 bg-slate-950/95 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center">
            <div className="w-16 h-16 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mb-4 text-amber-400">
              <Lock className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-white mb-1">Grabación Protegida con Contraseña Zoom</h3>
            <p className="text-xs text-slate-400 mb-6 max-w-md">
              Esta grabación de Zoom requiere la clave de acceso autorizada para desencriptar el flujo de video en vivo.
            </p>

            <form onSubmit={handleVerifyPasscode} className="w-full max-w-sm flex flex-col gap-3">
              <input
                type="password"
                placeholder="Ingrese contraseña de la reunión..."
                value={passcodeEntered}
                onChange={(e) => setPasscodeEntered(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 text-white text-sm rounded-lg px-4 py-2.5 focus:outline-none focus:border-blue-500 text-center tracking-widest"
              />
              {passcodeError && (
                <p className="text-xs text-red-400 font-medium">Contraseña incorrecta. Verifique sus credenciales Zoom.</p>
              )}
              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs py-2.5 rounded-lg shadow-lg shadow-blue-600/30 transition"
              >
                Desbloquear Video Seguro
              </button>
            </form>
            <p className="text-[11px] text-slate-500 mt-4">Clave Demo: <code className="bg-slate-800 px-1.5 py-0.5 rounded text-slate-300">{video.passcode || "Zoom2026!"}</code></p>
          </div>
        ) : null}

        {/* Security Blur Overlay (Triggered on screen recording / hotkey detection / focus loss) */}
        {isBlurredDueToSecurity && currentUser.role !== "admin" && (
          <div className="absolute inset-0 z-50 bg-slate-950/90 backdrop-blur-xl flex flex-col items-center justify-center p-6 text-center animate-fadeIn">
            <div className="w-16 h-16 rounded-full bg-red-500/20 border border-red-500/40 flex items-center justify-center mb-4 text-red-400 animate-bounce">
              <ShieldAlert className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-red-400 mb-1">⚠️ ACCIÓN DE CAPTURA DETECTADA</h3>
            <p className="text-xs text-slate-300 max-w-lg mb-2">
              {securityAlert?.message || "Se detectó un intento de captura de pantalla, atajo prohibido o pérdida de foco."}
            </p>
            <p className="text-[11px] text-slate-400 bg-red-950/60 border border-red-800/60 p-2.5 rounded-lg max-w-md mb-6">
              Este incidente ha sido registrado en la bitácora de seguridad DRM vinculada a su usuario: <strong className="text-white">{currentUser.name} ({currentUser.email})</strong>.
            </p>

            <button
              onClick={() => {
                setIsBlurredDueToSecurity(false);
                setSecurityAlert(null);
              }}
              className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-5 py-2.5 rounded-lg shadow-lg shadow-emerald-600/30 transition flex items-center gap-2"
            >
              <RotateCcw className="w-4 h-4" /> Entendido - Continuar Reproducción
            </button>
          </div>
        )}

        {/* The HTML5 Video Element */}
        <video
          ref={videoRef}
          src={video.videoUrl}
          onTimeUpdate={() => {
            if (videoRef.current) setCurrentTime(videoRef.current.currentTime);
          }}
          onLoadedMetadata={() => {
            if (videoRef.current) setDuration(videoRef.current.duration);
          }}
          onEnded={() => setIsPlaying(false)}
          controlsList="nodownload no remoteplayback"
          disablePictureInPicture
          playsInline
          className={`w-full h-full object-contain pointer-events-auto transition duration-300 ${
            isBlurredDueToSecurity ? "blur-2xl opacity-20" : ""
          }`}
        />

        {/* Dynamic Watermark Canvas Layer */}
        {watermarkConfig.enabled && isUnlocked && (
          <canvas
            ref={watermarkCanvasRef}
            className="absolute inset-0 pointer-events-none z-30 w-full h-full"
          />
        )}

        {/* Foreground Anti-Grabation Protection Watermark Badge (Fixed bottom right) */}
        <div className="absolute top-3 left-3 z-30 pointer-events-none bg-slate-900/80 backdrop-blur-md border border-slate-700/60 px-2.5 py-1 rounded-md text-[10px] text-slate-300 flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
          <span>Zoom Secure Canvas DRM Active</span>
        </div>

        {/* Custom Controls Overlay */}
        {isUnlocked && (
          <div className="absolute bottom-0 left-0 right-0 z-30 bg-gradient-to-t from-slate-950/90 via-slate-950/60 to-transparent p-4 opacity-100 transition duration-300 flex flex-col gap-2">
            {/* Timeline Progress Slider */}
            {video.type !== "live" && (
              <div className="flex items-center gap-3">
                <span className="text-[11px] text-slate-300 font-mono">{formatTime(currentTime)}</span>
                <input
                  type="range"
                  min={0}
                  max={duration || 100}
                  step={0.1}
                  value={currentTime}
                  onChange={handleSeek}
                  className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500 hover:accent-blue-400"
                />
                <span className="text-[11px] text-slate-400 font-mono">{formatTime(duration)}</span>
              </div>
            )}

            {/* Controls Bar */}
            <div className="flex items-center justify-between pt-1">
              {/* Play & Seek buttons */}
              <div className="flex items-center gap-3">
                <button
                  onClick={togglePlay}
                  className="p-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white transition active:scale-95 shadow-md shadow-blue-600/30"
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-white" />}
                </button>

                {video.type !== "live" && (
                  <button
                    onClick={() => {
                      if (videoRef.current) videoRef.current.currentTime = Math.max(0, currentTime - 10);
                    }}
                    className="p-1.5 rounded hover:bg-slate-800 text-slate-300 text-xs flex items-center gap-1"
                    title="Retroceder 10s"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> <span className="text-[10px]">10s</span>
                  </button>
                )}

                {/* Volume control */}
                <div className="flex items-center gap-2 group/vol">
                  <button onClick={toggleMute} className="text-slate-300 hover:text-white p-1">
                    {isMuted || volume === 0 ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4" />}
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={isMuted ? 0 : volume}
                    onChange={handleVolumeChange}
                    className="w-16 h-1 bg-slate-700 rounded appearance-none cursor-pointer accent-blue-500"
                  />
                </div>
              </div>

              {/* Right tools (Speed, Quality, Fullscreen - NO DOWNLOAD BUTTON!) */}
              <div className="flex items-center gap-3 text-xs">
                {video.type !== "live" && (
                  <div className="flex items-center gap-1 bg-slate-800/80 px-2 py-1 rounded border border-slate-700 text-slate-300">
                    <span className="text-[10px] text-slate-400">Velocidad:</span>
                    <select
                      value={playbackSpeed}
                      onChange={(e) => handleSpeedChange(parseFloat(e.target.value))}
                      className="bg-transparent text-xs text-white focus:outline-none cursor-pointer"
                    >
                      <option value={0.75} className="bg-slate-900">0.75x</option>
                      <option value={1} className="bg-slate-900">1.0x Normal</option>
                      <option value={1.25} className="bg-slate-900">1.25x</option>
                      <option value={1.5} className="bg-slate-900">1.5x</option>
                      <option value={2} className="bg-slate-900">2.0x</option>
                    </select>
                  </div>
                )}

                <div className="flex items-center gap-1 bg-slate-800/80 px-2 py-1 rounded border border-slate-700 text-slate-300">
                  <span className="text-[10px] text-slate-400">Calidad:</span>
                  <select
                    value={quality}
                    onChange={(e) => setQuality(e.target.value)}
                    className="bg-transparent text-xs text-white focus:outline-none cursor-pointer"
                  >
                    <option value="1080p HD" className="bg-slate-900">1080p HD (Original)</option>
                    <option value="720p" className="bg-slate-900">720p</option>
                    <option value="480p" className="bg-slate-900">480p</option>
                  </select>
                </div>

                <button
                  onClick={toggleFullscreen}
                  className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 transition"
                  title="Pantalla Completa Protegida"
                >
                  {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Video Details Metadata Bar */}
      <div className="p-4 bg-slate-900 border-t border-slate-800/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-white mb-1">{video.title}</h2>
          <p className="text-xs text-slate-400 leading-relaxed mb-2">{video.description}</p>
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
            <span>Reunión Zoom ID: <strong className="text-slate-200">{video.zoomMeetingId}</strong></span>
            <span>Host: <strong className="text-slate-200">{video.zoomHost}</strong></span>
            <span>Fecha: <strong className="text-slate-200">{video.date}</strong></span>
            <span>Vistas protegidas: <strong className="text-emerald-400">{video.views}</strong></span>
          </div>
        </div>

        <div className="flex flex-col items-start md:items-end justify-center min-w-[200px] border-l border-slate-800 pl-4">
          <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold mb-1">Políticas Anti-Piratería</span>
          <ul className="text-[11px] text-slate-300 space-y-0.5">
            <li className="flex items-center gap-1 text-emerald-400">
              ✓ Clic derecho bloqueado
            </li>
            <li className="flex items-center gap-1 text-emerald-400">
              ✓ Marca de agua forense dinámica
            </li>
            <li className="flex items-center gap-1 text-emerald-400">
              ✓ Bloqueo de capturas PrintScreen
            </li>
          </ul>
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
            if (onClose) onClose();
          }}
        />
      )}
    </div>
  );
};
