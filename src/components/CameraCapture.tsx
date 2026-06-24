import React, { useRef, useState } from "react";
import { Camera, Image as ImageIcon, Video, X, Languages, HelpCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { TranslatedScript } from "../types";

interface CameraCaptureProps {
  onCapture: (base64Image: string, targetLanguage: string) => void;
  isStreaming: boolean;
  setIsStreaming: (isStreaming: boolean) => void;
  isAnalyzing: boolean;
}

export const CameraCapture: React.FC<CameraCaptureProps> = ({
  onCapture,
  isStreaming,
  setIsStreaming,
  isAnalyzing,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [stream, setStream] = useState<MediaStream | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState<string>("Hindi (हिंदी)");

  const setVideoRef = React.useCallback((el: HTMLVideoElement | null) => {
    (videoRef as any).current = el;
    if (el && stream) {
      el.srcObject = stream;
      el.play().catch((err) => {
        console.warn("Auto-play failed, playing on loadedmetadata fallback", err);
      });
    }
  }, [stream]);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState<boolean>(false);

  // Esc keyboard handler to stop/hide camera stream
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        stopCamera();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [stream]);

  // Clean up camera stream if component unmounts
  React.useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [stream]);

  const languages = [
    { code: "hin", name: "Hindi (हिंदी)" },
    { code: "san", name: "Sanskrit (संस्कृतम्)" },
    { code: "eng", name: "English" },
    { code: "tam", name: "Tamil (தமிழ்)" },
    { code: "tel", name: "Telugu (తెలుగు)" },
    { code: "kan", name: "Kannada (ಕನ್ನಡ)" },
    { code: "mal", name: "Malayalam (മലയാളം)" },
    { code: "ben", name: "Bengali (বাংলা)" },
    { code: "mar", name: "Marathi (मराठी)" },
    { code: "guj", name: "Gujarati (ગુજરાતી)" },
  ];

  // Start back/front camera stream
  const startCamera = async () => {
    setCameraError(null);
    try {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }

      let mediaStream: MediaStream;
      try {
        mediaStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
          audio: false,
        });
      } catch (e) {
        console.warn("Back camera environment request failed, falling back to any available video stream", e);
        mediaStream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });
      }

      setStream(mediaStream);
      setIsStreaming(true);

      // Bind immediately if element is already available
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        videoRef.current.play().catch(e => console.warn("Video play failed:", e));
      }
    } catch (err: any) {
      console.error("Camera access error:", err);
      setCameraError("I couldn't open your camera. Please ensure camera permissions are granted, or select a photo instead!");
    }
  };

  // Ensure the stream is bound and played as soon as it mounts
  React.useEffect(() => {
    if (isStreaming && stream && videoRef.current) {
      videoRef.current.srcObject = stream;
      videoRef.current.play().catch(e => console.warn("Video play failed on effect mount:", e));
    }
  }, [isStreaming, stream]);

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
    setIsStreaming(false);
  };

  // Capture still photo
  const snapPhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    if (ctx) {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      // Draw frame to canvas
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const base64 = canvas.toDataURL("image/jpeg", 0.9);
      onCapture(base64, selectedLanguage);
      stopCamera();
    }
  };

  // Handlers for image file uploads
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === "string") {
        onCapture(reader.result, selectedLanguage);
      }
    };
    reader.readAsDataURL(file);
  };

  // Drag-and-drop mechanics
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") {
          onCapture(reader.result, selectedLanguage);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto bg-white/90 border border-slate-200 rounded-3xl overflow-hidden p-6 shadow-xl relative" id="camera-module">
      {/* Title & Instructions */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Languages className="w-5 h-5 text-teal-650" />
          <h2 className="text-md font-extrabold font-sans tracking-wide text-slate-950">
            Script Visual Decipherer
          </h2>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
          <HelpCircle className="w-4 h-4 text-pink-600/70" />
          <span>Point lenses at any tablet, monument, or script</span>
        </div>
      </div>

      {/* Language Selector */}
      <div className="mb-4">
        <label className="block text-xs font-mono tracking-wider uppercase text-slate-600 mb-1.5 font-bold">
          Select target translation language (अनुवाद की भाषा चुनें)
        </label>
        <div className="relative">
          <select
            value={selectedLanguage}
            onChange={(e) => setSelectedLanguage(e.target.value)}
            className="w-full bg-white border border-slate-300 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-teal-500 cursor-pointer shadow-sm transition-colors"
            id="lang-target-selector"
          >
            {languages.map((lang) => (
              <option key={lang.code} value={lang.name}>
                {lang.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main active capture zone */}
      <div className="relative">
        <AnimatePresence mode="wait">
          {!isStreaming ? (
            /* Upload & Trigger Area */
            <motion.div
              key="static-trigger"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className={`border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center min-h-[220px] transition-all ${
                dragActive
                  ? "border-teal-500 bg-teal-50/50"
                  : "border-slate-300 bg-slate-50 hover:border-slate-400 hover:bg-slate-100/50"
              }`}
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              id="drop-capture-zone"
            >
              <ImageIcon className="w-10 h-10 text-teal-600/70 mb-3" />
              <p className="text-sm font-sans font-extrabold text-slate-800 text-center">
                Drag a script photo here or
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 mt-4">
                <button
                  type="button"
                  onClick={startCamera}
                  disabled={isAnalyzing}
                  className="bg-gradient-to-r from-orange-500 to-rose-500 text-white font-sans text-xs font-bold px-5 py-2.5 rounded-xl flex items-center gap-2 transition-all cursor-pointer shadow-md active:scale-95 disabled:opacity-50"
                  id="btn-trigger-camera"
                >
                  <Video className="w-4 h-4" />
                  Use Camera
                </button>
                <label
                  className={`bg-white hover:bg-slate-50 text-slate-800 font-sans text-xs font-bold px-5 py-2.5 rounded-xl flex items-center gap-2 transition-all cursor-pointer border border-slate-300 shadow-sm active:scale-95 ${isAnalyzing ? "opacity-50 pointer-events-none" : ""}`}
                  id="btn-upload-file"
                >
                  <ImageIcon className="w-4 h-4 text-teal-650" />
                  <span>Upload Photo</span>
                  <input
                    type="file"
                    onChange={handleFileUpload}
                    accept="image/*"
                    className="hidden"
                    disabled={isAnalyzing}
                  />
                </label>
              </div>
            </motion.div>
          ) : (
            /* Inside video stream play area */
            <motion.div
              key="live-stream-area"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative rounded-2xl overflow-hidden bg-black aspect-video border border-slate-350 flex items-center justify-center shadow-inner"
              id="camera-viewfinder"
            >
              <video
                ref={setVideoRef}
                autoPlay
                playsInline
                muted
                onLoadedMetadata={(e) => {
                  e.currentTarget.play().catch(err => console.warn("Loadedmetadata play failed:", err));
                }}
                className="w-full h-full object-cover"
              />

              {/* Scanning visual overlay */}
              <div className="absolute inset-0 border border-teal-450/20 pointer-events-none flex items-center justify-center">
                <div className="w-3/4 h-3/4 border-2 border-dashed border-teal-450/40 rounded flex flex-col justify-between p-2">
                  <div className="flex justify-between">
                    <div className="w-4 h-4 border-t-2 border-l-2 border-teal-400" />
                    <div className="w-4 h-4 border-t-2 border-r-2 border-rose-500" />
                  </div>
                  {/* Glowing scan horizontal line */}
                  <motion.div
                    className="w-full h-[2px] bg-teal-400 shadow-[0_0_15px_rgba(20,184,166,0.8)]"
                    animate={{ y: [0, 100, 0] }}
                    transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                  />
                  <div className="flex justify-between">
                    <div className="w-4 h-4 border-b-2 border-l-2 border-rose-500" />
                    <div className="w-4 h-4 border-b-2 border-r-2 border-teal-400" />
                  </div>
                </div>
              </div>

              {/* Viewfinder Controls */}
              <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-4 px-4 z-20">
                <button
                  type="button"
                  onClick={snapPhoto}
                  className="bg-gradient-to-r from-orange-500 to-rose-500 text-white rounded-full p-4 border-4 border-white shadow-2xl cursor-pointer transition-all active:scale-95"
                  title="Capture Script"
                  id="btn-snap-photo"
                >
                  <Camera className="w-6 h-6" />
                </button>
                <button
                  type="button"
                  onClick={stopCamera}
                  className="bg-white hover:bg-slate-50 border border-slate-250 text-slate-800 rounded-full p-4 cursor-pointer shadow-xl transition-all"
                  title="Close Camera"
                  id="btn-close-camera"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Floating hidden canvas */}
        <canvas ref={canvasRef} className="hidden" />

        {/* Camera error messages */}
        {cameraError && (
          <div className="mt-4 p-3.5 bg-red-50 border border-red-200 rounded-xl text-red-800 text-xs font-sans font-bold shadow-sm">
            {cameraError}
          </div>
        )}

        {/* Analyzing / loading states overlay */}
        {isAnalyzing && (
          <div className="absolute inset-0 bg-white/95 backdrop-blur-md flex flex-col items-center justify-center z-30 rounded-2xl border border-slate-200 shadow-md">
            <div className="relative w-16 h-16 mb-4">
              <div className="absolute inset-0 rounded-full border-4 border-slate-100" />
              <div className="absolute inset-0 rounded-full border-4 border-t-transparent border-l-transparent border-teal-500 animate-spin" />
            </div>
            <p className="text-sm font-sans font-extrabold text-slate-900 text-center animate-pulse tracking-wide">
              Deciphering Ancient Inscription...
            </p>
            <p className="text-xs text-rose-600 mt-1.5 font-sans font-bold italic text-center px-4">
              "Decoding and translating the character structures for you..."
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
