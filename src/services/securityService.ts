import { UserProfile, SecurityLog } from "../types";

export function formatWatermarkText(
  baseText: string,
  user: UserProfile,
  includeEmail: boolean,
  includeIp: boolean,
  includeTimestamp: boolean
): string {
  const parts: string[] = [];
  
  if (baseText) parts.push(baseText);
  if (user.name) parts.push(`[${user.name}]`);
  if (includeEmail && user.email) parts.push(user.email);
  if (includeIp && user.ipAddress) parts.push(`IP: ${user.ipAddress}`);
  if (includeTimestamp) parts.push(new Date().toLocaleTimeString("es-ES"));

  return parts.join(" • ");
}

const LOCAL_STORAGE_KEY_LOGS = "zoom_secure_portal_logs_v1";

export function getLocalSecurityLogs(): SecurityLog[] {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY_LOGS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {
    // Ignore storage parse errors
  }
  return [];
}

export function saveLocalSecurityLog(log: SecurityLog): void {
  try {
    const current = getLocalSecurityLogs();
    current.unshift(log);
    if (current.length > 200) current.pop();
    localStorage.setItem(LOCAL_STORAGE_KEY_LOGS, JSON.stringify(current));
  } catch (e) {
    // Ignore storage save errors
  }
}

export async function sendSecurityAuditLog(
  user: UserProfile,
  action: string,
  details: string,
  severity: "low" | "medium" | "high" | "critical" = "medium",
  videoId?: string
): Promise<void> {
  const localLog: SecurityLog = {
    id: `LOG-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp: new Date().toISOString(),
    userId: user?.id || "USR-ANON",
    userName: user?.name || "Usuario",
    userIp: user?.ipAddress || "190.234.12.89",
    action,
    details,
    severity,
    videoId
  };

  // Always save locally to ensure logs are never lost
  saveLocalSecurityLog(localLog);

  try {
    await fetch("/api/security/log", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: user.id,
        userName: user.name,
        action,
        details,
        severity,
        videoId
      })
    });
  } catch (err) {
    // Graceful handling without throwing unhandled exceptions or noisy console errors
  }
}

export function setupSecurityMonitors(
  user: UserProfile,
  onViolationDetected: (type: string, message: string) => void,
  settings: {
    preventRightClick: boolean;
    preventShortcuts: boolean;
    blurOnFocusLoss: boolean;
    blockDevTools: boolean;
  }
): () => void {
  // If user is Admin, bypass security popups so they can manage, inspect and work freely
  if (user?.role === "admin") {
    return () => {};
  }

  const cleanupFns: Array<() => void> = [];

  // 1. Prevent Context Menu (Right Click)
  if (settings.preventRightClick) {
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      onViolationDetected("RIGHT_CLICK_ATTEMPT", "Intento de clic derecho bloqueado por política de protección.");
      sendSecurityAuditLog(user, "CLIC_DERECHO_BLOQUEADO", "Intento de menú contextual en área protegida", "low");
    };
    window.addEventListener("contextmenu", handleContextMenu, true);
    cleanupFns.push(() => window.removeEventListener("contextmenu", handleContextMenu, true));
  }

  // 2. Prevent Keyboard Shortcuts & Screenshot Keys
  if (settings.preventShortcuts) {
    const handleKeyDown = (e: KeyboardEvent) => {
      const isPrintScreen = e.key === "PrintScreen" || e.code === "PrintScreen";
      const isF12 = e.key === "F12" || e.code === "F12";
      const isDevTools = (e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === "I" || e.key === "i" || e.key === "J" || e.key === "j" || e.key === "C" || e.key === "c");
      const isSavePage = (e.ctrlKey || e.metaKey) && (e.key === "s" || e.key === "S");
      const isMacScreenshot = e.metaKey && e.shiftKey && (e.key === "3" || e.key === "4" || e.key === "5");

      if (isPrintScreen || isF12 || isDevTools || isSavePage || isMacScreenshot) {
        e.preventDefault();
        e.stopPropagation();
        
        let reason = "Atajo de teclado o captura de pantalla detectado";
        if (isPrintScreen) reason = "Tecla Impr Pant (PrintScreen) pulsada";
        if (isF12 || isDevTools) reason = "Intento de apertura de Herramientas de Desarrollador (DevTools)";
        if (isSavePage) reason = "Intento de guardar página (Ctrl+S / Cmd+S)";
        if (isMacScreenshot) reason = "Atajo de captura de pantalla en macOS detectado";

        onViolationDetected("HOTKEY_BLOCKED", reason);
        sendSecurityAuditLog(user, "TECLA_PROHIBIDA_BLOQUEADA", reason, "high");

        // Clear clipboard if possible
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText("⚠️ CONTENIDO PROTEGIDO - COPIA PROHIBIDA ⚠️").catch(() => {});
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown, true);
    cleanupFns.push(() => window.removeEventListener("keydown", handleKeyDown, true));
  }

  // 3. Tab Visibility Protection
  if (settings.blurOnFocusLoss) {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        onViolationDetected("TAB_HIDDEN", "Ventana/Pestaña en segundo plano. Reproducción pausada por seguridad.");
        sendSecurityAuditLog(user, "CAMBIO_PESTAÑA", "El usuario cambió de ventana o minimizó el navegador", "low");
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    cleanupFns.push(() => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    });
  }

  return () => {
    cleanupFns.forEach((fn) => fn());
  };
}
