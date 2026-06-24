import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Sparkles,
  Database,
  Camera,
  MessageSquare,
  HelpCircle,
  Brain,
  History,
  Languages,
  ArrowRight,
  Heart,
  Volume2,
  VolumeX,
  Plus,
  Compass,
  Type,
  Sliders,
  Settings,
  Github,
} from "lucide-react";

import { ConnectionState, MemoryItem, TranslatedScript, MessageItem } from "./types";
import { AudioVisualizer } from "./components/AudioVisualizer";
import { CameraCapture } from "./components/CameraCapture";
import { MemoryVault } from "./components/MemoryVault";
import { ScriptFacts } from "./components/ScriptFacts";
import { ScriptTypist } from "./components/ScriptTypist";

export default function App() {
  // --- Persistent States (Memory / Config) ---
  const [connectionState, setConnectionState] = useState<ConnectionState>("disconnected");
  const [userName, setUserName] = useState<string>(() => {
    return localStorage.getItem("bhaarati_username") || "Archaeologist Friend";
  });
  const [isEditingName, setIsEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(userName);

  const [memories, setMemories] = useState<MemoryItem[]>(() => {
    const saved = localStorage.getItem("bhaarati_memories");
    if (saved) return JSON.parse(saved);
    // Initial pre-loaded core memories
    return [
      {
        id: "core-1",
        content: "Reveres ancient Brahmi script inscriptions from Ashoka's edicts.",
        createdAt: new Date().toISOString(),
      },
      {
        id: "core-2",
        content: "Creator and Guru is Vinay (विनय). Keeps ancient traditions safe.",
        createdAt: new Date().toISOString(),
      },
    ];
  });

  const [activeTab, setActiveTab] = useState<"voice" | "lens" | "type" | "vault">("voice");
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [decipherResult, setDecipherResult] = useState<TranslatedScript | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isTypingAnalyzing, setIsTypingAnalyzing] = useState(false);

  // Chat/transcripts state
  const [chatLog, setChatLog] = useState<MessageItem[]>([]);
  const [textMessage, setTextMessage] = useState("");

  // Sound settings
  const [systemVolume, setSystemVolume] = useState<number>(0.8);
  const [isMuted, setIsMuted] = useState(false);

  // User customs & preferences
  const [iconSizeSetting, setIconSizeSetting] = useState<"small" | "medium" | "large" | "extra">(
    () => (localStorage.getItem("bhaarati_icon_size") as any) || "medium"
  );
  const [quickMemoryText, setQuickMemoryText] = useState("");

  const getContainerSizeClass = () => {
    switch (iconSizeSetting) {
      case "small": return "w-7 h-7 sm:w-8 sm:h-8 rounded-lg";
      case "large": return "w-11 h-11 rounded-2xl";
      case "extra": return "w-13 h-13 rounded-3xl";
      case "medium":
      default:
        return "w-9 h-9 sm:w-10 sm:h-10 rounded-xl";
    }
  };

  const getIconSizeClass = () => {
    switch (iconSizeSetting) {
      case "small": return "w-3 h-3";
      case "large": return "w-5 h-5";
      case "extra": return "w-6 h-6";
      case "medium":
      default:
        return "w-4 h-4";
    }
  };

  // Success alert triggers
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // --- Real-time Refs (Web Audio, Sockets) ---
  const wsRef = useRef<WebSocket | null>(null);
  const audioInCtxRef = useRef<AudioContext | null>(null);
  const audioOutCtxRef = useRef<AudioContext | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const scriptProcessorRef = useRef<ScriptProcessorNode | null>(null);

  // Gapless audio player tracks
  const nextStartTimeRef = useRef<number>(0);
  const activeAudioSourcesRef = useRef<AudioBufferSourceNode[]>([]);

  // React state safe ref triggers
  const connectionStateRef = useRef<ConnectionState>("disconnected");
  useEffect(() => {
    connectionStateRef.current = connectionState;
  }, [connectionState]);

  // Sync state to local storage
  useEffect(() => {
    localStorage.setItem("bhaarati_memories", JSON.stringify(memories));
  }, [memories]);

  useEffect(() => {
    localStorage.setItem("bhaarati_username", userName);
  }, [userName]);

  useEffect(() => {
    localStorage.setItem("bhaarati_icon_size", iconSizeSetting);
  }, [iconSizeSetting]);

  // --- Core Memory Functions ---
  const handleAddMemory = (content: string) => {
    const fresh: MemoryItem = {
      id: "mem-" + Date.now(),
      content,
      createdAt: new Date().toISOString(),
    };
    setMemories((prev) => [fresh, ...prev]);
    showToast("Synapse Locked! Remembered " + (content.length > 30 ? content.slice(0, 30) + "..." : content));
  };

  const handleDeleteMemory = (id: string) => {
    setMemories((prev) => prev.filter((m) => m.id !== id));
    showToast("Forgotten memory node successfully!");
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // --- Audio interruption and playback reset ---
  const stopAllPlayback = () => {
    console.log("Stopping ongoing voice playback nodes (Interruption)...");
    activeAudioSourcesRef.current.forEach((src) => {
      try {
        src.stop();
      } catch (err) {}
    });
    activeAudioSourcesRef.current = [];
    nextStartTimeRef.current = 0;
  };

  // --- Disconnect Session ---
  const disconnectSession = () => {
    console.log("Disconnecting bhaarati session...");
    setConnectionState("disconnected");

    if (scriptProcessorRef.current) {
      try {
        scriptProcessorRef.current.disconnect();
      } catch (e) {}
      scriptProcessorRef.current = null;
    }

    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((track) => track.stop());
      micStreamRef.current = null;
    }

    stopAllPlayback();

    if (wsRef.current) {
      try {
        wsRef.current.close();
      } catch (e) {}
      wsRef.current = null;
    }

    if (audioInCtxRef.current) {
      try {
        audioInCtxRef.current.close();
      } catch (e) {}
      audioInCtxRef.current = null;
    }

    if (audioOutCtxRef.current) {
      try {
        audioOutCtxRef.current.close();
      } catch (e) {}
      audioOutCtxRef.current = null;
    }
  };

  // --- Establish Voice Connection to WebSocket ---
  const connectSession = async () => {
    try {
      setConnectionState("connecting");

      // 1. Instantiate audio contexts
      // Recorder Context handles 16kHz audio input
      const inCtx = new AudioContext({ sampleRate: 16000 });
      audioInCtxRef.current = inCtx;

      // Player Context handles 24kHz audio output
      const outCtx = new AudioContext({ sampleRate: 24000 });
      audioOutCtxRef.current = outCtx;

      // 2. Request mic permission
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;

      // 3. Connect WebSocket
      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const host = window.location.host;
      const wsUrl = `${protocol}//${host}/api/live-ws`;

      console.log("Establishing WS connection to:", wsUrl);
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log("WS open, launching init configurations handshake...");
        ws.send(
          JSON.stringify({
            type: "init",
            userName,
            memories,
          })
        );
      };

      ws.onerror = (e) => {
        console.error("WS transport error:", e);
        setConnectionState("error");
      };

      ws.onclose = () => {
        console.log("WS connection ended");
        if (connectionStateRef.current !== "disconnected") {
          setConnectionState("disconnected");
        }
      };

      // 4. Handle incoming model audio / transcription / tool requests
      ws.onmessage = async (event) => {
        try {
          const payload = JSON.parse(event.data);

          // Connection successfully built
          if (payload.type === "ready") {
            setConnectionState("idle");

            // Build mic processor nodes
            const micSource = inCtx.createMediaStreamSource(stream);
            // ScriptProcessor with buffer size 2048, 1 input channel, 1 output channel
            const processor = inCtx.createScriptProcessor(2048, 1, 1);
            scriptProcessorRef.current = processor;

            micSource.connect(processor);
            processor.connect(inCtx.destination);

            processor.onaudioprocess = (e) => {
              if (connectionStateRef.current !== "idle" && connectionStateRef.current !== "listening" && connectionStateRef.current !== "speaking") {
                return;
              }

              const inputChannels = e.inputBuffer.getChannelData(0);

              // Downscale to 16-bit PCM little endian
              const buffer = new ArrayBuffer(inputChannels.length * 2);
              const view = new DataView(buffer);
              let offset = 0;
              for (let i = 0; i < inputChannels.length; i++, offset += 2) {
                let s = Math.max(-1, Math.min(1, inputChannels[i]));
                view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
              }

              // ArrayBuffer to base64 encoding strings
              const rawBytes = new Uint8Array(buffer);
              let rawBinary = "";
              for (let i = 0; i < rawBytes.byteLength; i++) {
                rawBinary += String.fromCharCode(rawBytes[i]);
              }
              const chunkBase64 = btoa(rawBinary);

              if (ws.readyState === WebSocket.OPEN) {
                ws.send(
                  JSON.stringify({
                    type: "audio",
                    data: chunkBase64,
                  })
                );
              }
            };
          }

          // Model starts talking - stream raw base64 wav/pcm pieces
          if (payload.type === "audio" && payload.data) {
            setConnectionState("speaking");
            playOutputChunk(payload.data);
          }

          // Model transcription text (for optional subtitles panel)
          if (payload.type === "text" && payload.data) {
            setChatLog((prev) => {
              const last = prev[prev.length - 1];
              if (last && last.sender === "bhaarati" && last.type === "audio") {
                return [...prev.slice(0, -1), { ...last, text: last.text + " " + payload.data }];
              } else {
                return [
                  ...prev,
                  {
                    id: "msg-" + Date.now(),
                    sender: "bhaarati",
                    text: payload.data,
                    type: "audio",
                    timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
                  },
                ];
              }
            });
          }

          // Interruption triggered by user microphone input
          if (payload.type === "interrupted") {
            setConnectionState("listening"); // set to listening state
            stopAllPlayback();
            setChatLog((prev) => [
              ...prev,
              {
                id: "inter-" + Date.now(),
                sender: "bhaarati",
                text: "[Interrupted by your charming voice]",
                type: "tool",
                timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
              },
            ]);
          }

          // Tool calls requested by bhaarati
          if (payload.type === "toolCall" && payload.calls) {
            handleLiveToolCall(payload.calls);
          }
        } catch (msgErr) {
          console.error("Error decoding server WebSocket payload:", msgErr);
        }
      };
    } catch (err: any) {
      console.error("Connection failed:", err);
      setConnectionState("error");
    }
  };

  // --- Scheduled audio player logic ---
  const playOutputChunk = (base64Audio: string) => {
    const outCtx = audioOutCtxRef.current;
    if (!outCtx) return;

    if (outCtx.state === "suspended") {
      outCtx.resume();
    }

    try {
      const binaryString = atob(base64Audio);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }

      const pcmInt16 = new Int16Array(bytes.buffer);
      const float32Samples = new Float32Array(pcmInt16.length);
      for (let i = 0; i < pcmInt16.length; i++) {
        float32Samples[i] = pcmInt16[i] / 32768.0;
      }

      const audioBuffer = outCtx.createBuffer(1, float32Samples.length, 24000);
      audioBuffer.copyToChannel(float32Samples, 0);

      const sourceNode = outCtx.createBufferSource();
      sourceNode.buffer = audioBuffer;

      // Ensure volume node setup
      const gainNode = outCtx.createGain();
      gainNode.gain.value = isMuted ? 0 : systemVolume;

      sourceNode.connect(gainNode);
      gainNode.connect(outCtx.destination);

      const currentTime = outCtx.currentTime;
      // Schedule sequentially to dodge overlapping and jittering gaps
      if (nextStartTimeRef.current < currentTime) {
        nextStartTimeRef.current = currentTime;
      }

      sourceNode.start(nextStartTimeRef.current);
      nextStartTimeRef.current += audioBuffer.duration;

      activeAudioSourcesRef.current.push(sourceNode);

      sourceNode.onended = () => {
        activeAudioSourcesRef.current = activeAudioSourcesRef.current.filter((s) => s !== sourceNode);
        if (activeAudioSourcesRef.current.length === 0 && connectionStateRef.current === "speaking") {
          setConnectionState("idle");
        }
      };
    } catch (e) {
      console.error("Audio buffer scheduling failed:", e);
    }
  };

  // --- Handle Real-time Tool Calls ---
  const handleLiveToolCall = async (calls: any[]) => {
    for (const call of calls) {
      console.log("Executing tool call requested by AI:", call.name, call.args);

      let responsePayload = { success: true };

      if (call.name === "openWebsite") {
        try {
          const url = call.args.url;
          window.open(url, "_blank");
          showToast(`Opening archaeological resources: ${call.args.siteName}`);
          setChatLog((prev) => [
            ...prev,
            {
              id: "tool-" + Date.now(),
              sender: "bhaarati",
              text: `🔗 Opened resource tab: ${call.args.siteName} (${url})`,
              type: "tool",
              timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            },
          ]);
        } catch (e: any) {
          responsePayload = { success: false };
        }
      } else if (call.name === "saveMemory") {
        try {
          const content = call.args.content;
          handleAddMemory(content);
          setChatLog((prev) => [
            ...prev,
            {
              id: "tool-" + Date.now(),
              sender: "bhaarati",
              text: `🧠 Node saved in permanent memory: "${content}"`,
              type: "tool",
              timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            },
          ]);
        } catch (e: any) {
          responsePayload = { success: false };
        }
      } else if (call.name === "deleteMemory") {
        try {
          const id = call.args.memoryId;
          handleDeleteMemory(id);
          setChatLog((prev) => [
            ...prev,
            {
              id: "tool-" + Date.now(),
              sender: "bhaarati",
              text: `🗑️ Memory link erased successfully`,
              type: "tool",
              timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            },
          ]);
        } catch (e: any) {
          responsePayload = { success: false };
        }
      }

      // Send response back instantly to the WebSocket session
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(
          JSON.stringify({
            type: "toolResponse",
            id: call.id,
            name: call.name,
            response: responsePayload,
          })
        );
      }
    }
  };

  // --- Send custom text falls over live session ---
  const sendTextMessage = () => {
    if (!textMessage.trim() || !wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;

    setChatLog((prev) => [
      ...prev,
      {
        id: "msg-user-" + Date.now(),
        sender: "user",
        text: textMessage.trim(),
        type: "text",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
    ]);

    wsRef.current.send(
      JSON.stringify({
        type: "text",
        data: textMessage.trim(),
      })
    );

    setTextMessage("");
  };

  // --- Decipher Image / Photograph ---
  const handleCaptureImage = async (base64Image: string, targetLanguage: string) => {
    setIsAnalyzing(true);
    setDecipherResult(null);
    setCapturedImage(base64Image);

    try {
      const response = await fetch("/api/translate-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image: base64Image,
          targetLanguage,
        }),
      });

      if (!response.ok) {
        throw new Error("Analysis failed");
      }

      const decoded = await response.json();
      setDecipherResult(decoded);

      // If active session is connected, feed the analyzed facts into bhaarati's live stream!
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        setChatLog((prev) => [
          ...prev,
          {
            id: "lens-" + Date.now(),
            sender: "user",
            text: `📷 Snapped script image for deciphering (Target: ${targetLanguage})`,
            type: "tool",
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          },
        ]);

        wsRef.current.send(
          JSON.stringify({
            type: "text",
            data: `I just sent you a photo of an ancient inscription. You analyzed it on the server and found that the script is "${decoded.detectedScript}" from "${decoded.approxTimePeriod}". It translates to "${decoded.translation}". Please tell me about this discovery in your respectful, supportive close friend and obedient assistant voice!`,
          })
        );
      }
    } catch (err: any) {
      console.error(err);
      showToast("Could not translate the inscription. Please try another photo!");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleTranslateTypingText = async (text: string, targetLanguage: string, sourceLanguage?: string): Promise<TranslatedScript | null> => {
    setIsTypingAnalyzing(true);
    try {
      const response = await fetch("/api/translate-text", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          targetLanguage,
          sourceLanguage,
        }),
      });

      if (!response.ok) {
        throw new Error("Text translation failed");
      }

      const decoded = await response.json();
      
      // Feed to Live chat log if connected so Bhaarati can speak it!
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        setChatLog((prev) => [
          ...prev,
          {
            id: "type-" + Date.now(),
            sender: "user",
            text: `✍️ Typed script query: "${text.slice(0, 45)}${text.length > 45 ? "..." : ""}"`,
            type: "tool",
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          },
        ]);

        wsRef.current.send(
          JSON.stringify({
            type: "text",
            data: `I just typed of an ancient inscription. I found that the script is "${decoded.detectedScript}" from "${decoded.approxTimePeriod}". It translates to "${decoded.translation}". Please tell me about this discovery in your respectful, supportive close friend and obedient assistant voice!`,
          })
        );
      }
      return decoded;
    } catch (err) {
      console.error(err);
      showToast("Could not translate the written script. Try valid Unicode Characters!");
      return null;
    } finally {
      setIsTypingAnalyzing(false);
    }
  };

  // Safe cleanups
  useEffect(() => {
    return () => {
      disconnectSession();
    };
  }, []);

  const saveUserName = () => {
    if (nameInput.trim()) {
      setUserName(nameInput.trim());
      setIsEditingName(false);
      showToast(`Profile name updated to ${nameInput.trim()}`);
    }
  };

  return (
    <div className="absolute inset-0 bg-[#fafafc] text-slate-900 flex flex-col overflow-hidden font-sans select-none antialiased relative">
      {/* Dynamic Animated Ambient Cosmic Wallpaper Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        {/* Nebula Glow 1 (Vibrant Amber Saffron) */}
        <motion.div
          animate={{
            scale: [1, 1.25, 0.9, 1.15, 1],
            x: [0, 80, -60, 50, 0],
            y: [0, -50, 70, -40, 0],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute -top-40 -left-40 w-[600px] h-[600px] rounded-full bg-amber-300/40 blur-[130px]"
        />
        {/* Nebula Glow 2 (Crimson Pink Rose) */}
        <motion.div
          animate={{
            scale: [1, 0.8, 1.2, 1.05, 0.9],
            x: [0, -80, 50, -70, 0],
            y: [0, 90, -50, 60, 0],
          }}
          transition={{
            duration: 32,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute -bottom-40 -right-40 w-[700px] h-[700px] rounded-full bg-pink-400/40 blur-[140px]"
        />
        {/* Nebula Glow 3 (Bright Magic Violet/Amethyst) */}
        <motion.div
          animate={{
            scale: [1.1, 1.3, 0.85, 1.2, 1.1],
            x: [40, 110, -50, 80, 40],
            y: [-30, 90, -80, 40, -30],
          }}
          transition={{
            duration: 28,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute top-1/4 left-1/3 w-[520px] h-[520px] rounded-full bg-violet-300/35 blur-[140px]"
        />
        {/* Nebula Glow 4 (Emerald Wisdom Aura) */}
        <motion.div
          animate={{
            scale: [0.9, 1.2, 1.05, 0.8, 0.9],
            x: [-50, 50, 90, -30, -50],
            y: [90, -40, 50, -10, 90],
          }}
          transition={{
            duration: 30,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute top-1/2 left-2/3 w-[450px] h-[450px] rounded-full bg-emerald-300/30 blur-[120px]"
        />
        {/* Ancient Letter Atmosphere overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(0,0,0,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,0,0,0.02)_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_40%,#000_70%,transparent_100%)] opacity-35" />
      </div>

      {/* Toast System Alert */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -50, scale: 0.9 }}
            className="absolute top-6 left-1/2 -translate-x-1/2 z-50 bg-gradient-to-r from-orange-500 to-rose-500 text-white font-bold text-xs py-2.5 px-6 rounded-full shadow-lg flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4 animate-spin text-white fill-transparent" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Decorative Aura Stream */}
      <div className="h-1 w-full bg-gradient-to-r from-amber-400 via-orange-500 via-rose-500 via-purple-600 via-teal-500 to-emerald-500 shrink-0 relative z-20" />

      {/* Futuristic Dashboard Header */}
      <header className="border-b border-rose-100 bg-white/80 backdrop-blur-xl px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between shrink-0 gap-3 z-10 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 via-orange-500 to-rose-600 flex items-center justify-center shadow-lg relative overflow-hidden group">
            <Languages className="w-6 h-6 text-white relative z-10" />
            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tight flex items-center gap-2 bg-gradient-to-r from-orange-600 via-rose-600 to-indigo-650 bg-clip-text text-transparent">
              bhaarati <span className="text-[10px] bg-emerald-500 text-white border border-emerald-400 px-2.5 py-0.5 rounded-full font-mono tracking-widest uppercase font-black shadow-sm">LIVE 3.1</span>
            </h1>
            <p className="text-xs text-slate-500 font-medium">
              Ancient Script Decipherer • Created by Vinay • Gemini Live API
            </p>
          </div>
        </div>

        {/* Network & Latency Indicators / User Profile Combo */}
        <div className="flex items-center gap-4">
          <div className="hidden md:flex bg-slate-100/80 px-4 py-2 rounded-xl text-right text-xs gap-3.5 items-center border border-slate-200/60">
            <div>
              <div className="text-[9px] opacity-60 uppercase tracking-widest font-bold text-slate-600">Network</div>
              <div className="font-bold text-teal-700">Gemini 3.1 Live</div>
            </div>
            <div className="w-[1px] h-6 bg-slate-300/80" />
            <div>
              <div className="text-[9px] opacity-60 uppercase tracking-widest font-bold text-slate-600">Latency</div>
              <div className="font-bold text-emerald-600">12ms</div>
            </div>
          </div>

          {/* User setting profile card */}
          <div className="flex items-center gap-3 self-end sm:self-auto bg-slate-100/80 px-3 py-1.5 rounded-xl border border-slate-200/60">
            <div className="px-1">
              {isEditingName ? (
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    className="bg-white border border-slate-300 rounded px-2 py-0.5 text-xs text-slate-900 max-w-[120px] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={saveUserName}
                    className="text-xs text-orange-600 font-bold hover:text-rose-600 cursor-pointer"
                  >
                    Save
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-slate-500">Seeker:</span>
                  <span
                    title="Click to edit profile name"
                    onClick={() => {
                      setIsEditingName(true);
                      setNameInput(userName);
                    }}
                    className="text-xs font-bold text-slate-800 cursor-pointer hover:text-orange-600 underline decoration-orange-500 decoration-2 transition-colors"
                  >
                    {userName}
                  </span>
                </div>
              )}
            </div>
            <span className="w-2.5 h-2.5 rounded-full bg-orange-500 animate-pulse" title="Secure Core Online" />
          </div>
        </div>
      </header>

      {/* Main Body - Split Area */}
      <main className="flex-1 overflow-hidden grid grid-cols-1 lg:grid-cols-12 p-4 sm:p-6 gap-6 z-10 relative">
        
        {/* Main Content Workspace Panel (8 columns) - WORKSPACE ROUTER occupies top-most prominence */}
        <section className="lg:col-span-8 flex flex-col h-full overflow-hidden gap-4" id="workspace-main-card">
          <div className="flex-1 min-h-0 w-full overflow-y-auto pr-1">
            <AnimatePresence mode="wait">
              {activeTab === "voice" && (
                <motion.div
                  key="voice-workspace"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.25 }}
                  className="flex-1 flex flex-col bg-white border border-slate-200 rounded-3xl p-6 relative overflow-hidden h-full shadow-lg"
                >
                  {/* Friendly assistant banner */}
                  <div className="bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-indigo-500/5 border border-emerald-200/80 p-3.5 rounded-2xl flex items-center justify-between mb-3 shadow-sm">
                    <p className="text-xs text-slate-800 flex items-center gap-2 font-bold">
                      <Sparkles className="w-4 h-4 text-emerald-600 animate-pulse" />
                      <span>
                        "Greetings! I am ready to assist you as your dedicated close friend and obedient scholar. Tap below to start our live voice session!"
                      </span>
                    </p>
                    <Compass className="w-4 h-4 text-emerald-600 animate-spin" style={{ animationDuration: '8s' }} />
                  </div>

                  {/* Animated Dynamic Current Mood Badge */}
                  <motion.div
                    animate={{ 
                      scale: [1, 1.03, 0.98, 1.03, 1],
                      y: [0, -3, 1, -3, 0]
                    }}
                    transition={{ 
                      repeat: Infinity, 
                      duration: 4.5, 
                      ease: "easeInOut" 
                    }}
                    className="flex items-center gap-1.5 self-center bg-emerald-50 border border-emerald-200 rounded-full px-3.5 py-1.5 mb-4 text-[11px] font-bold text-emerald-700 shadow-sm"
                  >
                    <motion.span
                      animate={{
                        scale: [1, 1.3, 1],
                        opacity: [0.7, 1, 0.7]
                      }}
                      transition={{
                        repeat: Infinity,
                        duration: 2,
                        ease: "easeInOut"
                      }}
                      className="w-2 h-2 rounded-full bg-emerald-500 block"
                    />
                    <span>
                      Current State:{" "}
                      <span className="font-extrabold underline decoration-emerald-300 decoration-2">
                        {connectionState === "disconnected"
                          ? "Ready to Assist (सेवा के लिए तैयार 👍)"
                          : connectionState === "connecting"
                          ? "Connecting (जुड़ रहा है... 🔌)"
                          : connectionState === "idle"
                          ? "Attentive & Friendly (मित्रतापूर्ण ध्यान... 🤝)"
                          : connectionState === "listening"
                          ? "Listening Carefully (ध्यान से सुन रही हूँ... 👂)"
                          : connectionState === "speaking"
                          ? "Replying / Speaking (उत्तर दे रही हूँ... 🗣️)"
                          : "Ready (तैयार... ✨)"}
                      </span>
                    </span>
                  </motion.div>

                  <div className="flex-1 flex flex-col items-center justify-center min-h-[290px]">
                    {/* Visualizer Circle */}
                    <AudioVisualizer
                      state={connectionState}
                      onToggle={() => {
                        if (connectionState !== "disconnected") {
                          disconnectSession();
                        } else {
                          connectSession();
                        }
                      }}
                    />
                  </div>

                  {/* Subtitles & transcript box */}
                  <div className="border border-slate-200 bg-slate-50 rounded-2xl p-4 h-48 flex flex-col shadow-inner">
                    <span className="text-[10px] font-mono tracking-wider uppercase text-slate-500 border-b border-slate-200 pb-2 mb-2 flex items-center justify-between font-bold">
                      <span>Dynamic Conversation Feed</span>
                      {connectionState !== "disconnected" && (
                        <span className="text-teal-650 animate-pulse flex items-center gap-1 font-extrabold text-[10px]">
                          <Volume2 className="w-3.5 h-3.5" /> AUDIO Streaming Active
                        </span>
                      )}
                    </span>

                    <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 font-sans text-sm scroll-smooth">
                      {chatLog.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-slate-500 text-xs italic font-semibold">
                          <span>No live subtitles spoken yet. Speaks in audio ONLY.</span>
                          <span className="mt-1 text-emerald-700">Tap the center power core to start our live voice session! (बात करने के लिए यहाँ टैप करें)</span>
                        </div>
                      ) : (
                        chatLog.map((log) => (
                          <div
                            key={log.id}
                            className={`flex flex-col ${
                              log.sender === "user" ? "items-end" : "items-start"
                            }`}
                          >
                            <div
                              className={`max-w-[85%] rounded-2xl px-4 py-2.5 leading-relaxed shadow-sm ${
                                log.type === "tool"
                                  ? "bg-slate-100 border border-slate-250 text-indigo-950 font-mono text-xs"
                                  : log.sender === "user"
                                  ? "bg-gradient-to-r from-orange-500 to-rose-500 text-white font-extrabold rounded-br-none"
                                  : "bg-white text-slate-800 rounded-bl-none border border-slate-200 font-semibold"
                              }`}
                            >
                              <p className="text-xs">{log.text}</p>
                            </div>
                            <span className="text-[8px] font-mono text-slate-500 mt-1 px-1">
                              {log.timestamp}
                            </span>
                          </div>
                        ))
                      )}
                    </div>

                    {/* Live Text Query Box fallback inside session */}
                    {connectionState !== "disconnected" && (
                      <div className="mt-3 flex gap-2 border-t border-slate-200 pt-2 shrink-0">
                        <input
                          type="text"
                          value={textMessage}
                          onChange={(e) => setTextMessage(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && sendTextMessage()}
                          placeholder="Whisper message on text if mic is noisy (यहाँ सन्देश लिखें)..."
                          className="flex-1 bg-white border border-slate-300 rounded-xl px-4 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-orange-500"
                        />
                        <button
                          type="button"
                          onClick={sendTextMessage}
                          className="bg-gradient-to-r from-orange-500 to-rose-500 text-white text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-1 cursor-pointer transition-all active:scale-95 shadow-sm hover:brightness-105"
                        >
                          Send <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {activeTab === "lens" && (
                <motion.div
                  key="lens-workspace"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-6 overflow-y-auto h-full pr-1"
                >
                  <CameraCapture
                    onCapture={handleCaptureImage}
                    isStreaming={isCameraActive}
                    setIsStreaming={setIsCameraActive}
                    isAnalyzing={isAnalyzing}
                  />

                  {/* Decipher results banner display */}
                  <AnimatePresence>
                    {decipherResult && (
                      <ScriptFacts
                        facts={decipherResult}
                        capturedImage={capturedImage}
                        onClose={() => {
                          setDecipherResult(null);
                          setCapturedImage(null);
                        }}
                      />
                    )}
                  </AnimatePresence>
                </motion.div>
              )}

              {activeTab === "type" && (
                <motion.div
                  key="type-workspace"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.25 }}
                  className="h-full overflow-y-auto pr-1"
                >
                  <ScriptTypist
                    onTranslateText={handleTranslateTypingText}
                    isAnalyzing={isTypingAnalyzing}
                  />
                </motion.div>
              )}

              {activeTab === "vault" && (
                <motion.div
                  key="vault-workspace"
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.25 }}
                  className="h-full overflow-y-auto pr-1"
                >
                  <MemoryVault
                    memories={memories}
                    onAddMemory={handleAddMemory}
                    onDeleteMemory={handleDeleteMemory}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Compact visual mode controller - displays only icons in beautiful standalone tactile tabs BELOW the box */}
          <div className="flex flex-col gap-2 p-3 sm:p-3.5 bg-slate-50/80 border border-slate-200 rounded-2xl shadow-sm" id="compact-modes-container">
            <div className="flex items-center justify-center gap-4 flex-wrap">
              {/* Option 1: Live Voice */}
              <button
                type="button"
                onClick={() => setActiveTab("voice")}
                title="Speak Live with AI (बोलकर बातें करें)"
                className={`flex items-center justify-center transition-all cursor-pointer relative ${
                  activeTab === "voice" ? "scale-110" : "hover:scale-105"
                }`}
                id="tab-voice"
              >
                <div className={`${getContainerSizeClass()} flex items-center justify-center border transition-all ${
                  activeTab === "voice"
                    ? "bg-gradient-to-br from-emerald-500 to-teal-600 border-emerald-400 text-white shadow-[0_5px_15px_rgba(16,185,129,0.35)] ring-2 ring-emerald-500/20 scale-105"
                    : "bg-white border-slate-205 text-slate-500 hover:border-emerald-450 hover:text-emerald-600 hover:bg-emerald-50/50 hover:shadow-sm"
                }`}>
                  <Volume2 className={`${getIconSizeClass()} ${connectionState !== "disconnected" && activeTab === "voice" ? "animate-pulse text-white font-extrabold" : ""}`} />
                </div>
                {connectionState !== "disconnected" && (
                  <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                )}
              </button>

              {/* Option 2: Lens Scanner */}
              <button
                type="button"
                onClick={() => setActiveTab("lens")}
                title="Camera Lipi Lens (कैमरा स्कैनर)"
                className={`flex items-center justify-center transition-all cursor-pointer relative ${
                  activeTab === "lens" ? "scale-110" : "hover:scale-105"
                }`}
                id="tab-lens"
              >
                <div className={`${getContainerSizeClass()} flex items-center justify-center border transition-all ${
                  activeTab === "lens"
                    ? "bg-gradient-to-br from-emerald-500 to-teal-600 border-emerald-400 text-white shadow-[0_5px_15px_rgba(16,185,129,0.35)] ring-2 ring-emerald-500/20 scale-105"
                    : "bg-white border-slate-205 text-slate-500 hover:border-emerald-450 hover:text-emerald-600 hover:bg-emerald-50/50 hover:shadow-sm"
                }`}>
                  <Camera className={getIconSizeClass()} />
                </div>
              </button>

              {/* Option 3: Manual Typist */}
              <button
                type="button"
                onClick={() => setActiveTab("type")}
                title="Script Typist & Decipherer (टाइपिंग / अनुवाद)"
                className={`flex items-center justify-center transition-all cursor-pointer relative ${
                  activeTab === "type" ? "scale-110" : "hover:scale-105"
                }`}
                id="tab-type"
              >
                <div className={`${getContainerSizeClass()} flex items-center justify-center border transition-all ${
                  activeTab === "type"
                    ? "bg-gradient-to-br from-emerald-500 to-teal-600 border-emerald-400 text-white shadow-[0_5px_15px_rgba(16,185,129,0.35)] ring-2 ring-emerald-500/20 scale-105"
                    : "bg-white border-slate-205 text-slate-500 hover:border-emerald-450 hover:text-emerald-600 hover:bg-emerald-50/50 hover:shadow-sm"
                }`}>
                  <Type className={getIconSizeClass()} />
                </div>
              </button>

              {/* Option 4: Synapse Vault */}
              <button
                type="button"
                onClick={() => setActiveTab("vault")}
                title="Synapse Vault & Memory (स्मृति भंडार)"
                className={`flex items-center justify-center transition-all cursor-pointer relative ${
                  activeTab === "vault" ? "scale-110" : "hover:scale-105"
                }`}
                id="tab-vault"
              >
                <div className={`${getContainerSizeClass()} flex items-center justify-center border transition-all ${
                  activeTab === "vault"
                    ? "bg-gradient-to-br from-emerald-500 to-teal-600 border-emerald-400 text-white shadow-[0_5px_15px_rgba(16,185,129,0.35)] ring-2 ring-emerald-500/20 scale-105"
                    : "bg-white border-slate-205 text-slate-500 hover:border-emerald-450 hover:text-emerald-600 hover:bg-emerald-50/50 hover:shadow-sm"
                }`}>
                  <Database className={getIconSizeClass()} />
                </div>
              </button>
            </div>

            {/* Minor dynamic text subtitle tracking state */}
            <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500 text-center select-none pt-0.5 border-t border-slate-100/60 font-semibold">
              Mode: <span className="font-black text-emerald-600">{
                activeTab === "voice" ? "Live Voice Stream" : 
                activeTab === "lens" ? "Camera Lipi Lens" : 
                activeTab === "type" ? "Script Typist (लिपि अनुवाद)" : 
                "Synapse Memory Vault"
              }</span>
            </div>
          </div>
        </section>

        {/* Side Panel for Configs (4 columns) - THE CARD CLUSTERS OF POWER OPTIONS */}
        <section className="lg:col-span-4 flex flex-col gap-4 overflow-y-auto pr-1">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500 font-mono pl-1 select-none flex items-center justify-between">
            <span>Controls & Synapses (नियंत्रण एवं स्मृति)</span>
            <span className="text-[9px] bg-slate-100 px-2 py-0.5 rounded text-indigo-705 border border-slate-200">
              Settings Panel
            </span>
          </div>

          {/* Aesthetic & Synaptic Controls Card Panel */}
          <div className="bg-white/80 border border-slate-200 rounded-2xl p-4 flex flex-col gap-3 shadow-sm relative overflow-hidden" id="custom-aesthetic-panel">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-2 flex-wrap">
              <Settings className="w-4 h-4 text-orange-600 animate-spin" style={{ animationDuration: '6s' }} />
              <h3 className="text-[11px] font-black uppercase tracking-wider text-slate-800 font-sans">
                Aesthetics & Synaptic Controls
              </h3>
            </div>

            {/* Icon Resizer Settings Block */}
            <div className="space-y-1.5">
              <label className="text-[9.5px] font-mono text-slate-500 uppercase tracking-wider block font-bold">
                Icon Resizer Setting (लिपि चित्र का माप)
              </label>
              <div className="grid grid-cols-4 gap-1 bg-slate-50 border border-slate-200 p-1 rounded-xl">
                {(["small", "medium", "large", "extra"] as const).map((sz) => (
                  <button
                    key={sz}
                    onClick={() => setIconSizeSetting(sz)}
                    className={`text-[10px] font-mono font-extrabold uppercase py-1 px-1.5 rounded-lg transition-all text-center cursor-pointer ${
                      iconSizeSetting === sz
                        ? "bg-gradient-to-r from-orange-500 to-rose-500 text-white shadow-sm"
                        : "text-slate-500 hover:text-slate-800 hover:bg-slate-100"
                    }`}
                  >
                    {sz === "small" ? "S" : sz === "medium" ? "M" : sz === "large" ? "L" : "XL"}
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Synapse Memory Add Block */}
            <div className="space-y-1.5">
              <label className="text-[9.5px] font-mono text-slate-500 uppercase tracking-wider block font-bold">
                Quick Inject Memory Node (स्मृति जोड़ें)
              </label>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={quickMemoryText}
                  onChange={(e) => setQuickMemoryText(e.target.value)}
                  placeholder="Whisper fact to bhaarati..."
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-orange-500 focus:bg-white shadow-inner"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (quickMemoryText.trim()) {
                      handleAddMemory(quickMemoryText.trim());
                      setQuickMemoryText("");
                    }
                  }}
                  className="bg-gradient-to-r from-orange-500 to-rose-500 hover:brightness-105 active:scale-95 text-white p-2 rounded-xl transition-all cursor-pointer flex items-center justify-center shrink-0 shadow-md"
                  title="Remember in brain"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* System Sassy Audio Volume level Option */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-[9.5px] font-mono text-slate-500 uppercase tracking-wider font-bold">
                <span>Core Vocal Volume (आवाज़)</span>
                <span>{Math.round(systemVolume * 100)}%</span>
              </div>
              <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl">
                <button
                  type="button"
                  onClick={() => setIsMuted(!isMuted)}
                  className="text-slate-500 hover:text-indigo-950 transition-colors cursor-pointer"
                  title={isMuted ? "Unmute vocal sync" : "Mute vocal sync"}
                >
                  {isMuted ? <VolumeX className="w-3.5 h-3.5 text-red-500 animate-pulse" /> : <Volume2 className="w-3.5 h-3.5 text-indigo-750" />}
                </button>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={systemVolume}
                  onChange={(e) => {
                    setSystemVolume(parseFloat(e.target.value));
                    if (isMuted) setIsMuted(false);
                  }}
                  className="flex-1 h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-orange-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Contact with Creator panel */}
          <div className="bg-white/80 border border-slate-200 rounded-2xl p-4 flex flex-col gap-2.5 shadow-sm relative overflow-hidden" id="creator-verification-panel">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
              <Github className="w-4 h-4 text-emerald-600" />
              <h3 className="text-[11.5px] font-black uppercase tracking-wider text-slate-800 font-sans font-bold">
                Contact with Creator (रचयिता से संपर्क)
              </h3>
            </div>
            <p className="text-[10px] text-slate-600 leading-relaxed font-sans">
              This application is exclusively developed and authenticated by <strong>Vinay</strong>. Click below to view the verified GitHub profile and support his heritage preservation efforts.
            </p>
            <a
              href="https://github.com/Vinay"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-slate-900 hover:bg-slate-800 text-white font-sans text-xs font-bold py-2.5 px-3 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md active:scale-95"
            >
              <Github className="w-4 h-4 text-white" />
              <span>Verify Creator on GitHub</span>
            </a>
          </div>
        </section>
      </main>

      {/* Humble Footer */}
      <footer className="border-t border-slate-200 bg-white/75 backdrop-blur-md text-[10px] font-mono text-slate-500 py-3.5 px-6 shrink-0 flex flex-col md:flex-row md:items-center md:justify-between gap-1 z-10 select-none shadow-sm">
        <span>bhaarati. : भारत-लिपि सम्राट © 2026. Built with extreme ancient reverence.</span>
        <span>Revered Creator: विनय (Guru Vinay) | Secure Environment Persistent Synapses Active</span>
      </footer>
    </div>
  );
}
