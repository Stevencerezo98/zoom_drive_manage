import React, { useState, useEffect } from "react";
import { Header, SAMPLE_USERS } from "./components/Header";
import { HomeDashboard } from "./components/HomeDashboard";
import { VideoGrid } from "./components/VideoGrid";
import { SecureVideoPlayer } from "./components/SecureVideoPlayer";
import { LiveStreamViewer } from "./components/LiveStreamViewer";
import { UploadZoomModal } from "./components/UploadZoomModal";
import { ZoomLiveModal } from "./components/ZoomLiveModal";
import { ShareModal } from "./components/ShareModal";
import { AdminLoginModal } from "./components/AdminLoginModal";
import { SecurityConsole } from "./components/SecurityConsole";
import { ProtectionNotice } from "./components/ProtectionNotice";
import { ZoomVideo, UserProfile, WatermarkConfig, ProtectionSettings } from "./types";
import { 
  loadStoredVideos, saveStoredVideos, 
  loadStoredWatermarkConfig, saveStoredWatermarkConfig, 
  loadStoredProtectionSettings, saveStoredProtectionSettings 
} from "./services/videoStore";

export default function App() {
  const [activeTab, setActiveTab] = useState<"home" | "videos" | "lives" | "security" | "spec">("home");
  // Default user session is Public / Hermano
  const [currentUser, setCurrentUser] = useState<UserProfile>(SAMPLE_USERS[1]);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem("zoom_portal_theme");
    return saved ? saved === "dark" : true;
  });
  
  // Storage states
  const [videos, setVideos] = useState<ZoomVideo[]>(() => loadStoredVideos());
  const [watermarkConfig, setWatermarkConfigState] = useState<WatermarkConfig>(() => loadStoredWatermarkConfig());
  const [protectionSettings, setProtectionSettingsState] = useState<ProtectionSettings>(() => loadStoredProtectionSettings());
  
  // Active player selection
  const [selectedVideo, setSelectedVideo] = useState<ZoomVideo | null>(null);

  // Modal controls
  const [isUploadModalOpen, setIsUploadModalOpen] = useState<boolean>(false);
  const [isLiveModalOpen, setIsLiveModalOpen] = useState<boolean>(false);
  const [isAdminLoginModalOpen, setIsAdminLoginModalOpen] = useState<boolean>(false);
  const [pendingAdminAction, setPendingAdminAction] = useState<"upload" | "live" | "security" | null>(null);

  // Share Modal State
  const [shareVideo, setShareVideo] = useState<ZoomVideo | null>(null);
  const [isShareModalOpen, setIsShareModalOpen] = useState<boolean>(false);

  // Incident counters
  const [incidentCount, setIncidentCount] = useState<number>(0);

  // Protected Admin Action Handlers
  const handleOpenUploadModal = () => {
    if (currentUser.role === "admin") {
      setIsUploadModalOpen(true);
    } else {
      setPendingAdminAction("upload");
      setIsAdminLoginModalOpen(true);
    }
  };

  const handleOpenLiveModal = () => {
    if (currentUser.role === "admin") {
      setIsLiveModalOpen(true);
    } else {
      setPendingAdminAction("live");
      setIsAdminLoginModalOpen(true);
    }
  };

  const handleSelectTab = (tab: "home" | "videos" | "lives" | "security" | "spec") => {
    if (tab === "security" && currentUser.role !== "admin") {
      setPendingAdminAction("security");
      setIsAdminLoginModalOpen(true);
      return;
    }
    setActiveTab(tab);
    setSelectedVideo(null);
  };

  const handleAdminLoginSuccess = () => {
    setCurrentUser(SAMPLE_USERS[0]); // Switch to Admin user
    if (pendingAdminAction === "upload") {
      setIsUploadModalOpen(true);
    } else if (pendingAdminAction === "live") {
      setIsLiveModalOpen(true);
    } else if (pendingAdminAction === "security") {
      setActiveTab("security");
    }
    setPendingAdminAction(null);
  };

  // Handle Theme Toggle
  const toggleDarkMode = () => {
    setIsDarkMode((prev) => {
      const next = !prev;
      localStorage.setItem("zoom_portal_theme", next ? "dark" : "light");
      return next;
    });
  };

  // Open share modal helper
  const handleOpenShareModal = (video: ZoomVideo) => {
    setShareVideo(video);
    setIsShareModalOpen(true);
  };

  // Check URL parameters on mount to auto-open shared videos
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const videoId = params.get("video");
      if (videoId) {
        const found = videos.find((v) => v.id === videoId);
        if (found) {
          setSelectedVideo(found);
        }
      }
    }
  }, [videos]);

  // Save changes to localStorage
  const updateWatermarkConfig = (newConfig: WatermarkConfig) => {
    setWatermarkConfigState(newConfig);
    saveStoredWatermarkConfig(newConfig);
  };

  const updateProtectionSettings = (newSettings: ProtectionSettings) => {
    setProtectionSettingsState(newSettings);
    saveStoredProtectionSettings(newSettings);
  };

  // Handle Video Uploaded
  const handleVideoUploaded = (newVideo: ZoomVideo) => {
    const updated = [newVideo, ...videos];
    setVideos(updated);
    saveStoredVideos(updated);
    setSelectedVideo(newVideo);
  };

  // Handle Zoom Live Created
  const handleLiveCreated = (newLive: ZoomVideo) => {
    const updated = [newLive, ...videos];
    setVideos(updated);
    saveStoredVideos(updated);
    setSelectedVideo(newLive);
  };

  // Handle End Live Stream
  const handleEndLive = (videoId: string) => {
    const updated = videos.map((v) => {
      if (v.id === videoId) {
        const cleanTitle = v.title
          .replace("🔴 TRANSMISIÓN EN VIVO ZOOM: ", "")
          .replace("🔴 TRANSMISIÓN EN VIVO DESDE OBS: ", "")
          .replace("🔴 EN VIVO: ", "")
          .replace("🔴 ", "");
        
        return {
          ...v,
          type: "recording" as const,
          isLiveNow: false,
          title: `GRABACIÓN: ${cleanTitle}`,
          date: `${new Date().toLocaleDateString("es-ES")} (Grabado)`,
          duration: "01:20:00",
          tags: ["Grabación", v.category]
        };
      }
      return v;
    });

    setVideos(updated);
    saveStoredVideos(updated);

    if (selectedVideo?.id === videoId) {
      const converted = updated.find((v) => v.id === videoId);
      if (converted) setSelectedVideo(converted);
    }
  };

  // Handle Delete Video / Live Stream
  const handleDeleteVideo = (videoId: string) => {
    if (currentUser.role !== "admin") return;
    const updated = videos.filter((v) => v.id !== videoId);
    setVideos(updated);
    saveStoredVideos(updated);
    if (selectedVideo?.id === videoId) {
      setSelectedVideo(null);
    }
  };

  // Periodically check for incident count
  useEffect(() => {
    const checkIncidents = async () => {
      try {
        const res = await fetch("/api/security/logs");
        if (res.ok) {
          const data = await res.json();
          setIncidentCount(data.totalIncidents || 0);
        }
      } catch (err) {
        // silent
      }
    };
    checkIncidents();
    const interval = setInterval(checkIncidents, 4000);
    return () => clearInterval(interval);
  }, []);

  const rootBg = isDarkMode 
    ? "bg-slate-950 text-slate-100 selection:bg-blue-600 selection:text-white" 
    : "bg-slate-100 text-slate-900 selection:bg-blue-500 selection:text-white";

  return (
    <div className={`min-h-screen font-sans antialiased transition-colors duration-300 ${rootBg}`}>
      {/* Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={handleSelectTab}
        currentUser={currentUser}
        setCurrentUser={setCurrentUser}
        onOpenUploadModal={handleOpenUploadModal}
        onOpenLiveModal={handleOpenLiveModal}
        onOpenAdminLoginModal={() => setIsAdminLoginModalOpen(true)}
        incidentCount={incidentCount}
        isDarkMode={isDarkMode}
        onToggleDarkMode={toggleDarkMode}
      />

      {/* Main View Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* If a video is explicitly opened */}
        {selectedVideo ? (
          <div>
            {selectedVideo.type === "live" ? (
              <LiveStreamViewer
                video={selectedVideo}
                currentUser={currentUser}
                watermarkConfig={watermarkConfig}
                protectionSettings={protectionSettings}
                onBack={() => setSelectedVideo(null)}
                onEndLive={handleEndLive}
                onDeleteVideo={handleDeleteVideo}
              />
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <button
                    onClick={() => setSelectedVideo(null)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition border ${
                      isDarkMode ? "bg-slate-900 border-slate-800 hover:bg-slate-800 text-slate-200" : "bg-white border-slate-300 hover:bg-slate-50 text-slate-800 shadow-xs"
                    }`}
                  >
                    ← Volver al Menú Principal
                  </button>

                  <button
                    onClick={() => handleOpenShareModal(selectedVideo)}
                    className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition flex items-center gap-2 shadow-md shadow-blue-600/20 active:scale-95"
                  >
                    Compartir Link de este Video
                  </button>
                </div>

                <SecureVideoPlayer
                  video={selectedVideo}
                  currentUser={currentUser}
                  watermarkConfig={watermarkConfig}
                  protectionSettings={protectionSettings}
                  onClose={() => setSelectedVideo(null)}
                  onEndLive={handleEndLive}
                  onDeleteVideo={handleDeleteVideo}
                />
              </div>
            )}
          </div>
        ) : (
          <>
            {/* Tab 1: Página Principal Bento Hub */}
            {activeTab === "home" && (
              <HomeDashboard
                videos={videos}
                currentUser={currentUser}
                onSelectVideo={setSelectedVideo}
                onOpenUploadModal={handleOpenUploadModal}
                onOpenLiveModal={handleOpenLiveModal}
                onOpenShareModal={handleOpenShareModal}
                onNavigateTab={(tab) => {
                  handleSelectTab(tab);
                  setSelectedVideo(null);
                }}
                onEndLive={handleEndLive}
                onDeleteVideo={handleDeleteVideo}
                isDarkMode={isDarkMode}
              />
            )}

            {/* Tab 2: Grabaciones Zoom */}
            {activeTab === "videos" && (
              <VideoGrid
                videos={videos.filter(v => v.type === "recording")}
                onSelectVideo={setSelectedVideo}
                onOpenUploadModal={handleOpenUploadModal}
                onOpenLiveModal={handleOpenLiveModal}
                onOpenShareModal={handleOpenShareModal}
                onEndLive={handleEndLive}
                onDeleteVideo={handleDeleteVideo}
                currentUser={currentUser}
                isDarkMode={isDarkMode}
              />
            )}

            {/* Tab 3: Zoom Live Streams */}
            {activeTab === "lives" && (
              <VideoGrid
                videos={videos.filter(v => v.type === "live")}
                onSelectVideo={setSelectedVideo}
                onOpenUploadModal={handleOpenUploadModal}
                onOpenLiveModal={handleOpenLiveModal}
                onOpenShareModal={handleOpenShareModal}
                onEndLive={handleEndLive}
                onDeleteVideo={handleDeleteVideo}
                currentUser={currentUser}
                isDarkMode={isDarkMode}
              />
            )}

            {/* Tab 4: Consola DRM & Security Logs */}
            {activeTab === "security" && (
              <SecurityConsole
                currentUser={currentUser}
                watermarkConfig={watermarkConfig}
                setWatermarkConfig={updateWatermarkConfig}
                protectionSettings={protectionSettings}
                setProtectionSettings={updateProtectionSettings}
              />
            )}

            {/* Tab 5: Especificación Técnica */}
            {activeTab === "spec" && <ProtectionNotice />}
          </>
        )}
      </main>

      {/* Modals */}
      <AdminLoginModal
        isOpen={isAdminLoginModalOpen}
        onClose={() => {
          setIsAdminLoginModalOpen(false);
          setPendingAdminAction(null);
        }}
        onLoginSuccess={handleAdminLoginSuccess}
      />

      <UploadZoomModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onVideoUploaded={handleVideoUploaded}
      />

      <ZoomLiveModal
        isOpen={isLiveModalOpen}
        onClose={() => setIsLiveModalOpen(false)}
        onLiveCreated={handleLiveCreated}
      />

      <ShareModal
        video={shareVideo}
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        isDarkMode={isDarkMode}
      />

      {/* Footer */}
      <footer className={`border-t py-6 text-center text-xs transition-colors duration-300 ${
        isDarkMode ? "border-slate-900 bg-slate-950 text-slate-500" : "border-slate-200 bg-white text-slate-500"
      }`}>
        <p>Zoom Secure Stream Portal &copy; 2026. Todos los derechos reservados. Sistema con protección anti-piratería DRM.</p>
      </footer>
    </div>
  );
}

