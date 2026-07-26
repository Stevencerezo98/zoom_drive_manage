import React, { useState, useEffect } from "react";
import { 
  ShieldCheck, ShieldAlert, Eye, Settings, Download, RefreshCw, 
  AlertTriangle, Lock, FileSpreadsheet, Play, Check, Sliders 
} from "lucide-react";
import { WatermarkConfig, ProtectionSettings, SecurityLog, UserProfile } from "../types";
import { formatWatermarkText, getLocalSecurityLogs } from "../services/securityService";

interface SecurityConsoleProps {
  currentUser: UserProfile;
  watermarkConfig: WatermarkConfig;
  setWatermarkConfig: (config: WatermarkConfig) => void;
  protectionSettings: ProtectionSettings;
  setProtectionSettings: (settings: ProtectionSettings) => void;
}

export const SecurityConsole: React.FC<SecurityConsoleProps> = ({
  currentUser,
  watermarkConfig,
  setWatermarkConfig,
  protectionSettings,
  setProtectionSettings
}) => {
  const [activeTab, setActiveTab] = useState<"watermark" | "policies" | "logs">("watermark");
  const [logs, setLogs] = useState<SecurityLog[]>([]);
  const [isLoadingLogs, setIsLoadingLogs] = useState<boolean>(false);
  const [selectedSeverityFilter, setSelectedSeverityFilter] = useState<string>("all");

  if (currentUser.role !== "admin") {
    return (
      <div className="p-12 text-center border border-red-500/20 bg-slate-900/80 rounded-3xl max-w-lg mx-auto my-12 space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400 mx-auto">
          <Lock className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold text-white">Acceso Restringido a Administradores</h3>
        <p className="text-xs text-slate-400">
          La consola de configuración DRM y auditoría de seguridad está reservada exclusivamente para la administración.
        </p>
      </div>
    );
  }

  // Fetch audit logs from backend API and merge with local storage fallback
  const fetchAuditLogs = async () => {
    setIsLoadingLogs(true);
    let apiLogs: SecurityLog[] = [];
    try {
      const res = await fetch("/api/security/logs");
      if (res.ok) {
        const data = await res.json();
        apiLogs = data.logs || [];
      }
    } catch (err) {
      // Gracefully fall back to local storage logs
    } finally {
      setIsLoadingLogs(false);
    }

    const localLogs = getLocalSecurityLogs();
    const logMap = new Map<string, SecurityLog>();
    [...apiLogs, ...localLogs].forEach((l) => logMap.set(l.id, l));
    const merged = Array.from(logMap.values()).sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
    setLogs(merged);
  };

  useEffect(() => {
    fetchAuditLogs();
    const interval = setInterval(fetchAuditLogs, 5000);
    return () => clearInterval(interval);
  }, []);

  // Filter logs by severity
  const filteredLogs = logs.filter((log) => {
    if (selectedSeverityFilter === "all") return true;
    return log.severity === selectedSeverityFilter;
  });

  // Download logs report as JSON file
  const handleExportLogs = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(logs, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `zoom_security_audit_report_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6 animate-fadeIn">
      {/* Top Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-xl">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Consola de Seguridad DRM & Auditoría</h2>
            <p className="text-xs text-slate-400">
              Gestión centralizada de marcas de agua forenses, bloqueos anti-grabación y bitácora de incidentes.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab("watermark")}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
              activeTab === "watermark"
                ? "bg-blue-600 text-white shadow-lg shadow-blue-600/30"
                : "bg-slate-950 border border-slate-800 text-slate-400 hover:text-white"
            }`}
          >
            Marca de Agua
          </button>

          <button
            onClick={() => setActiveTab("policies")}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
              activeTab === "policies"
                ? "bg-blue-600 text-white shadow-lg shadow-blue-600/30"
                : "bg-slate-950 border border-slate-800 text-slate-400 hover:text-white"
            }`}
          >
            Políticas DRM
          </button>

          <button
            onClick={() => setActiveTab("logs")}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
              activeTab === "logs"
                ? "bg-blue-600 text-white shadow-lg shadow-blue-600/30"
                : "bg-slate-950 border border-slate-800 text-slate-400 hover:text-white"
            }`}
          >
            Logs Auditoría ({logs.length})
          </button>
        </div>
      </div>

      {/* 1. WATERMARK CONFIGURATOR TAB */}
      {activeTab === "watermark" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Controls */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="font-bold text-white text-sm flex items-center gap-2">
                <Sliders className="w-4 h-4 text-blue-400" /> Parámetros de Marca de Agua Dinámica
              </h3>
              <label className="flex items-center gap-2 cursor-pointer text-xs">
                <input
                  type="checkbox"
                  checked={watermarkConfig.enabled}
                  onChange={(e) => setWatermarkConfig({ ...watermarkConfig, enabled: e.target.checked })}
                  className="w-4 h-4 accent-emerald-500 rounded"
                />
                <span className="text-emerald-400 font-bold">Activa</span>
              </label>
            </div>

            {/* Custom Text */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Texto Principal de la Marca</label>
              <input
                type="text"
                value={watermarkConfig.text}
                onChange={(e) => setWatermarkConfig({ ...watermarkConfig, text: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            {/* Mode selection */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Patrón de Animación / Posición</label>
              <select
                value={watermarkConfig.positionMode}
                onChange={(e) => setWatermarkConfig({ ...watermarkConfig, positionMode: e.target.value as any })}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
              >
                <option value="animated_bounce">Flotante Rebote Continuo (Recomendado Anti-Piratería)</option>
                <option value="grid_repeat">Malla Repetida Diagonal</option>
                <option value="corner_fixed">Esquina Inferior Izquierda</option>
              </select>
            </div>

            {/* Checkboxes for email, IP, timestamp */}
            <div className="space-y-2 bg-slate-950/60 p-3 rounded-xl border border-slate-800">
              <span className="text-xs font-bold text-slate-300 block mb-1">Datos Forenses Incluidos en Marca</span>

              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={watermarkConfig.includeUserEmail}
                  onChange={(e) => setWatermarkConfig({ ...watermarkConfig, includeUserEmail: e.target.checked })}
                  className="accent-blue-500"
                />
                <span>Email del Espectador ({currentUser.email})</span>
              </label>

              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={watermarkConfig.includeUserIp}
                  onChange={(e) => setWatermarkConfig({ ...watermarkConfig, includeUserIp: e.target.checked })}
                  className="accent-blue-500"
                />
                <span>Dirección IP ({currentUser.ipAddress})</span>
              </label>

              <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={watermarkConfig.includeTimestamp}
                  onChange={(e) => setWatermarkConfig({ ...watermarkConfig, includeTimestamp: e.target.checked })}
                  className="accent-blue-500"
                />
                <span>Estampa de Hora en Tiempo Real</span>
              </label>
            </div>

            {/* Sliders: Opacity, Font Size, Speed */}
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs text-slate-300 mb-1">
                  <span>Opacidad (Transparencia):</span>
                  <span className="font-mono">{Math.round(watermarkConfig.opacity * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0.1}
                  max={1.0}
                  step={0.05}
                  value={watermarkConfig.opacity}
                  onChange={(e) => setWatermarkConfig({ ...watermarkConfig, opacity: parseFloat(e.target.value) })}
                  className="w-full accent-blue-500"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-300 mb-1">
                  <span>Tamaño de Fuente:</span>
                  <span className="font-mono">{watermarkConfig.fontSize}px</span>
                </div>
                <input
                  type="range"
                  min={12}
                  max={28}
                  step={1}
                  value={watermarkConfig.fontSize}
                  onChange={(e) => setWatermarkConfig({ ...watermarkConfig, fontSize: parseInt(e.target.value) })}
                  className="w-full accent-blue-500"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-300 mb-1">
                  <span>Velocidad de Movimiento:</span>
                  <span className="font-mono">{watermarkConfig.speed}x</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={5}
                  step={1}
                  value={watermarkConfig.speed}
                  onChange={(e) => setWatermarkConfig({ ...watermarkConfig, speed: parseInt(e.target.value) })}
                  className="w-full accent-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Live Preview Screen */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <h3 className="font-bold text-white text-sm mb-3 flex items-center gap-2">
                <Eye className="w-4 h-4 text-emerald-400" /> Vista Previa en Tiempo Real de la Marca
              </h3>

              {/* Simulated Video Canvas Frame */}
              <div className="relative bg-slate-950 aspect-video rounded-xl border border-slate-800 overflow-hidden flex items-center justify-center p-4">
                <img
                  src="https://images.unsplash.com/photo-1588196749597-9ff075ee6b5b?auto=format&fit=crop&w=800&q=80"
                  alt="Preview"
                  className="absolute inset-0 w-full h-full object-cover opacity-60"
                />

                {/* Simulated Watermark Text */}
                <div
                  className="absolute text-white font-bold pointer-events-none select-none tracking-wide text-center"
                  style={{
                    opacity: watermarkConfig.opacity,
                    fontSize: `${watermarkConfig.fontSize}px`,
                    color: watermarkConfig.color
                  }}
                >
                  {formatWatermarkText(
                    watermarkConfig.text,
                    currentUser,
                    watermarkConfig.includeUserEmail,
                    watermarkConfig.includeUserIp,
                    watermarkConfig.includeTimestamp
                  )}
                </div>

                <div className="absolute top-2 left-2 bg-slate-900/80 px-2 py-0.5 rounded text-[10px] text-emerald-400 font-mono">
                  LIVE DRM CANVAS PREVIEW
                </div>
              </div>
            </div>

            <div className="mt-4 p-3 bg-slate-950 rounded-xl border border-slate-800 text-xs text-slate-400 space-y-1">
              <p className="font-bold text-white">¿Por qué es efectiva esta marca de agua?</p>
              <p>
                Si un usuario graba la pantalla con un teléfono celular o dispositivo externo, la marca de agua contiene sus datos personales e IP grabados indeleblemente.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 2. PROTECTION POLICIES TAB */}
      {activeTab === "policies" && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
          <h3 className="font-bold text-white text-sm pb-3 border-b border-slate-800">
            Reglas de Bloqueo Anti-Descarga y Anti-Captura
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-start justify-between">
              <div>
                <h4 className="font-bold text-white text-sm mb-1">Bloquear Clic Derecho</h4>
                <p className="text-xs text-slate-400">Desactiva el menú contextual para evitar "Guardar video como...".</p>
              </div>
              <input
                type="checkbox"
                checked={protectionSettings.preventRightClick}
                onChange={(e) => setProtectionSettings({ ...protectionSettings, preventRightClick: e.target.checked })}
                className="w-5 h-5 accent-emerald-500 cursor-pointer mt-1"
              />
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-start justify-between">
              <div>
                <h4 className="font-bold text-white text-sm mb-1">Interceptar Atajos de Teclado</h4>
                <p className="text-xs text-slate-400">Captura PrintScreen, Win+Shift+S, F12, Ctrl+S y Cmd+Shift+4.</p>
              </div>
              <input
                type="checkbox"
                checked={protectionSettings.preventShortcuts}
                onChange={(e) => setProtectionSettings({ ...protectionSettings, preventShortcuts: e.target.checked })}
                className="w-5 h-5 accent-emerald-500 cursor-pointer mt-1"
              />
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-start justify-between">
              <div>
                <h4 className="font-bold text-white text-sm mb-1">Difuminar Video al Perder Foco</h4>
                <p className="text-xs text-slate-400">Pausa el video si el usuario cambia de pestaña o abre un grabador externo.</p>
              </div>
              <input
                type="checkbox"
                checked={protectionSettings.blurOnFocusLoss}
                onChange={(e) => setProtectionSettings({ ...protectionSettings, blurOnFocusLoss: e.target.checked })}
                className="w-5 h-5 accent-emerald-500 cursor-pointer mt-1"
              />
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-start justify-between">
              <div>
                <h4 className="font-bold text-white text-sm mb-1">Bloquear Inspección DevTools</h4>
                <p className="text-xs text-slate-400">Detecta y detiene la reproducción si la consola de desarrollador se abre.</p>
              </div>
              <input
                type="checkbox"
                checked={protectionSettings.blockDevTools}
                onChange={(e) => setProtectionSettings({ ...protectionSettings, blockDevTools: e.target.checked })}
                className="w-5 h-5 accent-emerald-500 cursor-pointer mt-1"
              />
            </div>
          </div>
        </div>
      )}

      {/* 3. SECURITY LOGS TAB */}
      {activeTab === "logs" && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-slate-800">
            <div>
              <h3 className="font-bold text-white text-sm">Bitácora de Incidentes de Seguridad en Tiempo Real</h3>
              <p className="text-xs text-slate-400">Registro detallado de intentos de capturas o violación de políticas Zoom</p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={fetchAuditLogs}
                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs flex items-center gap-1.5"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoadingLogs ? "animate-spin" : ""}`} /> Actualizar
              </button>

              <button
                onClick={handleExportLogs}
                className="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-md"
              >
                <Download className="w-3.5 h-3.5" /> Exportar Informe JSON
              </button>
            </div>
          </div>

          {/* Severity Filters */}
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400">Filtrar Gravedad:</span>
            {["all", "critical", "high", "medium", "low"].map((sev) => (
              <button
                key={sev}
                onClick={() => setSelectedSeverityFilter(sev)}
                className={`px-2.5 py-1 rounded-md capitalize transition ${
                  selectedSeverityFilter === sev
                    ? "bg-blue-600 text-white font-bold"
                    : "bg-slate-950 border border-slate-800 text-slate-400 hover:text-white"
                }`}
              >
                {sev}
              </button>
            ))}
          </div>

          {/* Logs Table */}
          <div className="overflow-x-auto border border-slate-800 rounded-xl">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950 text-slate-400 uppercase text-[10px]">
                <tr>
                  <th className="p-3">ID / Hora</th>
                  <th className="p-3">Usuario / Email</th>
                  <th className="p-3">Dirección IP</th>
                  <th className="p-3">Acción Registrada</th>
                  <th className="p-3">Detalles</th>
                  <th className="p-3">Gravedad</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 bg-slate-900/60">
                {filteredLogs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-6 text-center text-slate-500">
                      No hay incidentes registrados en esta categoría.
                    </td>
                  </tr>
                ) : (
                  filteredLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-800/40 transition">
                      <td className="p-3 font-mono text-[11px]">
                        <div>{new Date(log.timestamp).toLocaleTimeString()}</div>
                        <div className="text-[10px] text-slate-500">{log.id}</div>
                      </td>
                      <td className="p-3 font-medium text-white">{log.userName}</td>
                      <td className="p-3 font-mono text-slate-400">{log.userIp}</td>
                      <td className="p-3 font-semibold text-amber-400">{log.action}</td>
                      <td className="p-3 text-slate-300 max-w-xs truncate">{log.details}</td>
                      <td className="p-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            log.severity === "critical"
                              ? "bg-red-500/20 text-red-400 border border-red-500/30"
                              : log.severity === "high"
                              ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                              : "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                          }`}
                        >
                          {log.severity}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
