import React from "react";
import { motion } from "motion/react";
import { Mic, MicOff, Power, RefreshCw, AlertTriangle, Sparkles } from "lucide-react";
import { ConnectionState } from "../types";

interface AudioVisualizerProps {
  state: ConnectionState;
  onToggle: () => void;
  isRecording?: boolean;
}

export const AudioVisualizer: React.FC<AudioVisualizerProps> = ({ state, onToggle, isRecording }) => {
  // Select color schemes and text based on connection state
  const getTheme = () => {
    switch (state) {
      case "disconnected":
        return {
          glowColor: "rgba(249, 115, 22, 0.12)",
          ringColor: "border-orange-200/60",
          coreBg: "bg-white/95 border-orange-200/80 text-orange-950 hover:bg-orange-50 hover:border-orange-400 shadow-lg",
          pulseScale: [1, 1.05, 1],
          pulseDuration: 4,
          label: "Bhaarati Offline (ऑफ़लाइन)",
          statusText: "Tap the core above to call Bhaarati and start talking!",
          actionText: "Power On (चालू करें)",
          icon: <Power className="w-8 h-8 text-orange-650" id="btn-power" />,
        };
      case "connecting":
        return {
          glowColor: "rgba(13, 148, 136, 0.25)",
          ringColor: "border-teal-300",
          coreBg: "bg-teal-50/90 border-teal-400 text-teal-900 shadow-lg",
          pulseScale: [1, 1.12, 1],
          pulseDuration: 1.5,
          label: "Connecting Session (जुड़ रहा है...)",
          statusText: "Whispering through Indian history timelines...",
          actionText: "Connecting",
          icon: <RefreshCw className="w-8 h-8 text-teal-700 animate-spin" id="btn-connecting" />,
        };
      case "idle":
        return {
          glowColor: "rgba(13, 148, 136, 0.35)",
          ringColor: "border-teal-450",
          coreBg: "bg-white border-teal-300 text-teal-950 hover:bg-teal-50/50 shadow-xl",
          pulseScale: [1, 1.08, 1],
          pulseDuration: 3,
          label: "Active & Listening (सक्रिय)",
          statusText: "I am ready and listening. Please say something! (पूछिए, मैं सुन रही हूँ...)",
          actionText: "Mute",
          icon: <Mic className="w-8 h-8 text-teal-650 animate-pulse" id="btn-mic-idle" />,
        };
      case "listening":
        return {
          glowColor: "rgba(244, 63, 94, 0.4)",
          ringColor: "border-rose-400",
          coreBg: "bg-gradient-to-br from-rose-500 to-orange-500 border-rose-200 text-white shadow-xl shadow-rose-300/40",
          pulseScale: [1, 1.2, 1],
          pulseDuration: 1.2,
          label: "Bhaarati Hearing You (सुन रही हूँ...)",
          statusText: "Listening carefully to your request...",
          actionText: "Listening",
          icon: <Sparkles className="w-8 h-8 text-white" id="btn-listening" />,
        };
      case "speaking":
        return {
          glowColor: "rgba(236, 72, 153, 0.4)",
          ringColor: "border-pink-500",
          coreBg: "bg-gradient-to-br from-pink-600 to-indigo-650 border-white/60 text-white shadow-2xl shadow-pink-300/40",
          pulseScale: [1, 1.15, 1.05, 1.2, 1],
          pulseDuration: 1,
          label: "Bhaarati Speaking (बोल रही हूँ...)",
          statusText: "Charming script translation coming your way through speech!",
          actionText: "Interruption Allowed",
          icon: (
            <div className="flex items-end justify-center gap-1.5 h-8">
              {[0.4, 0.9, 0.5, 0.8, 0.3, 0.6].map((h, i) => (
                <motion.div
                  key={i}
                  className="w-1 bg-white rounded-full"
                  initial={{ height: "4px" }}
                  animate={{ height: [`${h * 8}px`, `${h * 32}px`, `${h * 8}px`] }}
                  transition={{
                    repeat: Infinity,
                    duration: 0.6 + i * 0.1,
                    ease: "easeInOut",
                  }}
                />
              ))}
            </div>
          ),
        };
      case "error":
        return {
          glowColor: "rgba(239, 68, 68, 0.25)",
          ringColor: "border-red-400",
          coreBg: "bg-red-50 border-red-500 text-red-900 shadow-lg",
          pulseScale: [1, 1.1, 1],
          pulseDuration: 2,
          label: "Connection Error",
          statusText: "Something glitched. Please tap to reset and try again!",
          actionText: "Reset",
          icon: <AlertTriangle className="w-8 h-8 text-red-600" id="btn-error" />,
        };
    }
  };

  const theme = getTheme();

  return (
    <div className="flex flex-col items-center justify-center py-6 select-none" id="visualizer-container">
      {/* Outer pulsating glow rings */}
      <div className="relative flex items-center justify-center w-72 h-72">
        {/* Glow Element 1 */}
        <motion.div
          className="absolute inset-0 rounded-full blur-2xl"
          style={{ backgroundColor: theme.glowColor }}
          animate={{
            scale: theme.pulseScale,
            opacity: [0.3, 0.6, 0.3],
          }}
          transition={{
            duration: theme.pulseDuration,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        {/* Glow Element 2 (Concentric Wave Ring) */}
        {state !== "disconnected" && (
          <motion.div
            className={`absolute inset-4 rounded-full border-2 ${theme.ringColor}`}
            animate={{
              scale: [1, 1.3, 1],
              opacity: [0.4, 0.1, 0.4],
            }}
            transition={{
              duration: theme.pulseDuration * 1.5,
              repeat: Infinity,
              ease: "easeOut",
            }}
          />
        )}

        {/* Core Control Button */}
        <motion.button
          onClick={onToggle}
          whileTap={{ scale: 0.92 }}
          className={`relative z-10 w-44 h-44 rounded-full flex flex-col items-center justify-center border-4 shadow-2xl cursor-pointer transition-all duration-300 ${theme.coreBg}`}
          id="btn-voice-toggle"
        >
          {theme.icon}
          <span className="text-xs font-bold uppercase tracking-widest mt-3 opacity-90" id="visualizer-action-text">
            {theme.actionText}
          </span>
        </motion.button>

        {/* Secondary decorative elements */}
        {state === "speaking" && (
          <div className="absolute inset-x-0 bottom-4 flex justify-center gap-1">
            <span className="text-[10px] font-mono text-pink-700 bg-pink-100 border border-pink-300 px-3 py-1 rounded-full font-bold animate-pulse shadow-sm">
              VOICE FEED LIVE
            </span>
          </div>
        )}
        {state === "listening" && (
          <div className="absolute inset-x-0 bottom-4 flex justify-center">
            <span className="text-[10px] font-mono text-teal-700 bg-teal-100 border border-teal-300 px-3 py-1 rounded-full font-bold animate-bounce shadow-sm">
              STREAMING MIC
            </span>
          </div>
        )}
      </div>

      {/* Dynamic Status Reporting */}
      <div className="text-center mt-6" id="status-panel">
        <h3 className="text-xl font-extrabold font-sans tracking-tight text-[#1e1b4b] flex items-center justify-center gap-2">
          {state === "idle" && <div className="w-2.5 h-2.5 rounded-full bg-teal-500 animate-ping" />}
          {state === "listening" && <div className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />}
          {state === "speaking" && <div className="w-2.5 h-2.5 rounded-full bg-pink-500 animate-pulse" />}
          {theme.label}
        </h3>
        <p className="text-sm font-sans font-semibold text-slate-600 mt-2.5 italic px-6 min-h-[40px] leading-relaxed" id="status-subtext">
          "{theme.statusText}"
        </p>
      </div>
    </div>
  );
};
