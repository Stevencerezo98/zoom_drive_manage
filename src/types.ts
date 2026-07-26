export type VideoType = "recording" | "live";
export type ProtectionLevel = "standard" | "strict" | "ultra";
export type UserRole = "student" | "instructor" | "admin";

export interface ZoomVideo {
  id: string;
  title: string;
  description: string;
  zoomMeetingId: string;
  zoomHost: string;
  date: string;
  duration: string; // e.g., "01:24:15"
  videoUrl: string; // Internal stream or Blob object URL
  thumbnailUrl: string;
  category: "Culto Dominical" | "Prédicas" | "Estudio Bíblico" | "Reunión de Oración" | "Jóvenes / Eventos" | string;
  passcode?: string;
  type: VideoType;
  protectionLevel: ProtectionLevel;
  views: number;
  uploadDate: string;
  fileSize?: string;
  isLiveNow?: boolean;
  scheduledLiveTime?: string;
  rtmpUrl?: string;
  streamKey?: string;
  liveChatEnabled?: boolean;
  tags?: string[];
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  ipAddress: string;
  deviceInfo: string;
  avatarUrl: string;
}

export interface SecurityLog {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  userIp: string;
  action: string;
  details: string;
  severity: "low" | "medium" | "high" | "critical";
  videoId?: string;
}

export interface WatermarkConfig {
  enabled: boolean;
  text: string;
  includeUserEmail: boolean;
  includeUserIp: boolean;
  includeTimestamp: boolean;
  opacity: number; // 0.1 to 1.0
  positionMode: "animated_bounce" | "grid_repeat" | "corner_fixed";
  fontSize: number; // in px
  color: string;
  speed: number; // bounce movement speed 1-5
}

export interface ProtectionSettings {
  preventRightClick: boolean;
  preventShortcuts: boolean; // Ctrl+S, F12, PrintScreen, etc.
  blurOnFocusLoss: boolean;
  blockDevTools: boolean;
  canvasProxyRendering: boolean;
  dynamicWatermark: boolean;
  requirePasscodeForSensitive: boolean;
  maxSessionsPerUser: number;
  detectScreenCaptureSoftware: boolean;
}

export interface LiveChatMessage {
  id: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  text: string;
  timestamp: string;
  isSystemMessage?: boolean;
}

export interface LiveQAItem {
  id: string;
  userId: string;
  userName: string;
  question: string;
  timestamp: string;
  answered: boolean;
  answer?: string;
  likes: number;
}
