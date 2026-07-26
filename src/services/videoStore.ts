import { ZoomVideo, WatermarkConfig, ProtectionSettings, SecurityLog } from "../types";

export const DEFAULT_WATERMARK_CONFIG: WatermarkConfig = {
  enabled: true,
  text: "ZOOM SECURE PROTECTED",
  includeUserEmail: true,
  includeUserIp: true,
  includeTimestamp: true,
  opacity: 0.35,
  positionMode: "animated_bounce",
  fontSize: 16,
  color: "#ffffff",
  speed: 2,
};

export const DEFAULT_PROTECTION_SETTINGS: ProtectionSettings = {
  preventRightClick: true,
  preventShortcuts: true,
  blurOnFocusLoss: true,
  blockDevTools: true,
  canvasProxyRendering: true,
  dynamicWatermark: true,
  requirePasscodeForSensitive: true,
  maxSessionsPerUser: 1,
  detectScreenCaptureSoftware: true,
};

// Default empty initial videos list (no demo data)
export const INITIAL_ZOOM_VIDEOS: ZoomVideo[] = [];

const LOCAL_STORAGE_KEY_VIDEOS = "zoom_secure_portal_videos_v2";
const LOCAL_STORAGE_KEY_WATERMARK = "zoom_secure_portal_watermark_v1";
const LOCAL_STORAGE_KEY_PROTECTION = "zoom_secure_portal_protection_v1";

export function loadStoredVideos(): ZoomVideo[] {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY_VIDEOS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {
    console.error("Error loading stored videos", e);
  }
  return INITIAL_ZOOM_VIDEOS;
}

export function saveStoredVideos(videos: ZoomVideo[]): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY_VIDEOS, JSON.stringify(videos));
  } catch (e) {
    console.error("Error saving videos to localStorage", e);
  }
}

export function loadStoredWatermarkConfig(): WatermarkConfig {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY_WATERMARK);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error("Error loading watermark config", e);
  }
  return DEFAULT_WATERMARK_CONFIG;
}

export function saveStoredWatermarkConfig(config: WatermarkConfig): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY_WATERMARK, JSON.stringify(config));
  } catch (e) {
    console.error("Error saving watermark config", e);
  }
}

export function loadStoredProtectionSettings(): ProtectionSettings {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY_PROTECTION);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error("Error loading protection settings", e);
  }
  return DEFAULT_PROTECTION_SETTINGS;
}

export function saveStoredProtectionSettings(settings: ProtectionSettings): void {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY_PROTECTION, JSON.stringify(settings));
  } catch (e) {
    console.error("Error saving protection settings", e);
  }
}
