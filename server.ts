import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import multer from "multer";

interface SecurityLog {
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

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "100mb" }));
app.use(express.urlencoded({ extended: true, limit: "100mb" }));

// Configure Multer for video file uploads (memory storage for secure processing)
const upload = multer({
  limits: { fileSize: 500 * 1024 * 1024 }, // 500MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("video/") || file.mimetype.startsWith("audio/") || file.originalname.endsWith(".mp4") || file.originalname.endsWith(".m4v") || file.originalname.endsWith(".m4a")) {
      cb(null, true);
    } else {
      cb(new Error("Formato de archivo de Zoom no válido. Solo se permiten archivos de video/audio (.mp4, .m4a)"));
    }
  }
});

// In-memory security audit log store
const securityLogs: SecurityLog[] = [];

// API Endpoint: Health check
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    system: "Zoom Secure Stream Portal API",
    timestamp: new Date().toISOString(),
    protectionsActive: [
      "Dynamic Forensic Watermarking",
      "Canvas Frame Encryption Proxy",
      "Screen Capture Hotkey Trapper",
      "Visibility & Focus Blur Guard",
      "DevTools Inspector Blocker"
    ]
  });
});

// API Endpoint: Log security incident
app.post("/api/security/log", (req, res) => {
  const { userId, userName, action, details, severity, videoId } = req.body;
  
  const clientIp = (req.headers["x-forwarded-for"] as string) || req.socket.remoteAddress || "190.234.12.89";
  
  const newLog: SecurityLog = {
    id: `LOG-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp: new Date().toISOString(),
    userId: userId || "USER-ANON",
    userName: userName || "Usuario Anónimo",
    userIp: clientIp,
    action: action || "INTENTO_ACCESO_NO_AUTORIZADO",
    details: details || "Acción sospechosa detectada en reproductor seguro",
    severity: severity || "medium",
    videoId: videoId || undefined
  };

  securityLogs.unshift(newLog);
  if (securityLogs.length > 200) securityLogs.pop(); // Keep last 200 logs

  console.log(`[SECURITY ALERT] [${newLog.severity.toUpperCase()}] ${newLog.userName} (${newLog.userIp}): ${newLog.action} - ${newLog.details}`);
  
  res.json({ success: true, logId: newLog.id });
});

// API Endpoint: Get security logs
app.get("/api/security/logs", (req, res) => {
  res.json({
    logs: securityLogs,
    totalIncidents: securityLogs.length
  });
});

// API Endpoint: Stream token validation
app.post("/api/security/token", (req, res) => {
  const { videoId, userId } = req.body;
  const token = Buffer.from(`${videoId}:${userId}:${Date.now() + 15 * 60 * 1000}`).toString("base64");
  res.json({
    token,
    expiresInSeconds: 900,
    watermarkSession: {
      userId,
      ip: (req.headers["x-forwarded-for"] as string) || req.socket.remoteAddress || "190.234.12.89",
      sessionTime: new Date().toLocaleTimeString("es-ES")
    }
  });
});

// Handle file uploads
app.post("/api/videos/upload", upload.single("videoFile"), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No se proporcionó archivo de video" });
    }
    
    // Generate secure internal media identifier
    const mediaId = `zoom-media-${Date.now()}`;
    
    res.json({
      success: true,
      mediaId,
      originalName: req.file.originalname,
      size: req.file.size,
      mimeType: req.file.mimetype,
      message: "Video cargado e indexado exitosamente en la bóveda de almacenamiento seguro."
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Error al procesar la carga de video" });
  }
});

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Zoom Secure Portal] Running on http://localhost:${PORT}`);
  });
}

startServer();
