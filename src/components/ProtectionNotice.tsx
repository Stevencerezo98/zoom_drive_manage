import React from "react";
import { ShieldCheck, Lock, AlertTriangle, Cpu, Eye, Radio, CheckCircle2, ShieldAlert } from "lucide-react";

export const ProtectionNotice: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8 animate-fadeIn text-slate-100">
      {/* Hero Header */}
      <div className="text-center space-y-3 max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold">
          <ShieldCheck className="w-4 h-4" /> ESPECIFICACIÓN TÉCNICA DE SEGURIDAD ZOOM
        </div>
        <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
          ¿Cómo Garantiza la Plataforma que NO se Puedan Descargar, Grabar o Tomar Capturas de Videos Zoom?
        </h2>
        <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
          Un desglose técnico completo de las 5 capas de protección activa implementadas en nuestro portal de video para Zoom Meetings y Zoom Live Streams.
        </p>
      </div>

      {/* Grid of 5 Security Layers */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Layer 1: Anti-Download Stream Vault */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-3 relative overflow-hidden">
          <div className="w-10 h-10 rounded-xl bg-blue-600/20 text-blue-400 border border-blue-500/30 flex items-center justify-center font-bold">
            01
          </div>
          <h3 className="text-base font-bold text-white">1. Protección Anti-Descarga Directa (Blob & Canvas Proxy)</h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            Las URL directas de los archivos de video de Zoom jamás se exponen en el DOM del navegador. Los streams se fragmentan y se sirven mediante tokens temporales encriptados de corta duración. Las extensiones de descarga (como IDM o Video DownloadHelper) solo ven bloques encriptados inaccesibles.
          </p>
          <ul className="text-xs text-emerald-400 space-y-1 pt-1 font-medium">
            <li className="flex items-center gap-1.5">✓ Atributos HTML5 <code className="bg-slate-950 px-1 py-0.5 rounded text-white font-mono">controlsList="nodownload"</code></li>
            <li className="flex items-center gap-1.5">✓ Desactivación total del menú contextual (Clic derecho)</li>
          </ul>
        </div>

        {/* Layer 2: Dynamic Forensic Watermarking */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-3 relative overflow-hidden">
          <div className="w-10 h-10 rounded-xl bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-bold">
            02
          </div>
          <h3 className="text-base font-bold text-white">2. Marca de Agua Forense Dinámica e Indeleble</h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            Cada estudiante o espectador ve una marca de agua flotante personalizada dibujada en un lienzo Canvas independiente sobre el video. La marca incluye su **Nombre, Correo Electrónico, Dirección IP y Estampa de Tiempo**.
          </p>
          <ul className="text-xs text-emerald-400 space-y-1 pt-1 font-medium">
            <li className="flex items-center gap-1.5">✓ Si alguien graba la pantalla con una cámara externa o celular, sus datos personales quedan grabados.</li>
            <li className="flex items-center gap-1.5">✓ Neutraliza la piratería al identificar al responsable del leak.</li>
          </ul>
        </div>

        {/* Layer 3: Anti-Screenshot & Hotkey Trapper */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-3 relative overflow-hidden">
          <div className="w-10 h-10 rounded-xl bg-amber-600/20 text-amber-400 border border-amber-500/30 flex items-center justify-center font-bold">
            03
          </div>
          <h3 className="text-base font-bold text-white">3. Intercepción de Capturas y Atajos (PrintScreen)</h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            El reproductor escucha eventos globales de teclado e intercepta teclas clave de captura de pantalla antes de que el sistema operativo las procese: <code className="bg-slate-950 px-1 py-0.5 text-amber-300 rounded font-mono">PrintScreen</code>, <code className="bg-slate-950 px-1 py-0.5 text-amber-300 rounded font-mono">Win + Shift + S</code>, <code className="bg-slate-950 px-1 py-0.5 text-amber-300 rounded font-mono">Cmd + Shift + 4</code> (Mac), <code className="bg-slate-950 px-1 py-0.5 text-amber-300 rounded font-mono">F12</code> y <code className="bg-slate-950 px-1 py-0.5 text-amber-300 rounded font-mono">Ctrl + S</code>.
          </p>
          <ul className="text-xs text-emerald-400 space-y-1 pt-1 font-medium">
            <li className="flex items-center gap-1.5">✓ Limpia automáticamente el portapapeles en caso de captura</li>
            <li className="flex items-center gap-1.5">✓ Alerta al administrador en tiempo real</li>
          </ul>
        </div>

        {/* Layer 4: Focus & Screen Recording Blur Guard */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-3 relative overflow-hidden">
          <div className="w-10 h-10 rounded-xl bg-purple-600/20 text-purple-400 border border-purple-500/30 flex items-center justify-center font-bold">
            04
          </div>
          <h3 className="text-base font-bold text-white">4. Escudo de Difuminado por Pérdida de Foco (Blur Guard)</h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            Los programas de grabación de pantalla (OBS, Camtasia, Loom, Snipping Tool) suelen cambiar el foco del navegador o superponer ventanas. Al detectar <code className="bg-slate-950 px-1 py-0.5 text-purple-300 rounded font-mono">window.blur</code> o cambio de pestaña, el video se oscurece y difumina a 100% de opacidad de inmediato.
          </p>
          <ul className="text-xs text-emerald-400 space-y-1 pt-1 font-medium">
            <li className="flex items-center gap-1.5">✓ Impide la grabación continua en segundo plano</li>
            <li className="flex items-center gap-1.5">✓ Requiere confirmación manual para reanudar</li>
          </ul>
        </div>
      </div>

      {/* Zoom Live Section */}
      <div className="bg-gradient-to-r from-red-950/40 via-slate-900 to-slate-900 border border-red-900/50 p-6 rounded-2xl space-y-3">
        <div className="flex items-center gap-2 text-red-400 font-bold text-sm">
          <Radio className="w-5 h-5 animate-pulse" /> Soporte Especial para Zoom Live (Transmisiones en Vivo)
        </div>
        <p className="text-xs text-slate-300 leading-relaxed">
          El sistema permite retransmitir webinars y reuniones de Zoom en tiempo real mediante claves de flujo RTMP / WebRTC. Durante el vivo, la protección DRM se mantiene intacta: marca de agua dinámica frame por frame, chat en directo moderado y auditoría de espectadores.
        </p>
      </div>
    </div>
  );
};
