import React from "react";
import { Copy, BookOpen, Clock, Globe, Shield, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import { TranslatedScript } from "../types";

interface ScriptFactsProps {
  facts: TranslatedScript;
  capturedImage?: string | null;
  onClose: () => void;
}

export const ScriptFacts: React.FC<ScriptFactsProps> = ({ facts, capturedImage, onClose }) => {
  const [copied, setCopied] = React.useState(false);

  // Keyboard Escape listener to exit/escape visual preview
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  const copyToClipboard = () => {
    const textToCopy = `Script: ${facts.detectedScript}
Time Period: ${facts.approxTimePeriod}
Language: ${facts.originLanguage}
Transliteration: ${facts.transliteration}
Translation: ${facts.translation}`;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 15 }}
      className="w-full max-w-xl mx-auto bg-white border border-slate-200 rounded-3xl overflow-hidden p-6 shadow-xl relative"
      id="script-facts-display"
    >
      {/* Upper header with close */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-rose-600" />
          <h2 className="text-xs font-black uppercase tracking-widest text-indigo-950">
            Archaeological Decipherment
          </h2>
        </div>
        <button
          onClick={onClose}
          className="text-white hover:opacity-90 bg-rose-500 hover:bg-rose-650 text-xs font-bold border border-rose-300 px-4 py-2 rounded-xl cursor-pointer transition-all shadow-sm active:scale-95"
          id="btn-close-facts"
        >
          Reset View
        </button>
      </div>

      {/* Captured Image Preview (Visual Proof) */}
      {capturedImage && (
        <div className="mb-5 rounded-2xl overflow-hidden border border-slate-200 relative h-40 bg-slate-50 flex items-center justify-center group shadow-sm" id="source-image-preview">
          <img
            src={capturedImage}
            alt="Source script preview"
            className="w-full h-full object-contain opacity-95 group-hover:scale-[1.02] transition-transform duration-500"
            referrerPolicy="no-referrer"
          />
          <div className="absolute top-2.5 left-2.5 bg-white/95 px-3 py-1 rounded-full text-[9px] font-mono border border-slate-200 text-rose-600 uppercase font-black tracking-wider shadow-sm">
            Analyzed Visual Proof
          </div>
        </div>
      )}

      {/* Main Grid: Card Header */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5" id="script-bento-grid">
        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block mb-1 font-bold">
            Detected Script (पठित लिपि)
          </span>
          <h3 className="text-lg font-black text-indigo-950 font-sans tracking-tight">
            {facts.detectedScript}
          </h3>
          <span className="text-[9px] font-mono text-rose-700 bg-rose-100/80 border border-rose-250 px-2.5 py-0.5 rounded-full mt-2 inline-block font-bold">
            {facts.confidence} Confidence
          </span>
        </div>

        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block mb-1 font-bold">
            Approx. Period (काल अवधि)
          </span>
          <div className="flex items-center gap-1.5 text-slate-800">
            <Clock className="w-4 h-4 text-orange-500 shrink-0" />
            <h3 className="text-sm font-extrabold font-sans">
              {facts.approxTimePeriod}
            </h3>
          </div>
          <span className="text-[9px] font-mono text-slate-500 block mt-2 font-semibold">
            Language: <span className="text-rose-600 font-bold">{facts.originLanguage}</span>
          </span>
        </div>
      </div>

      {/* Side-by-side Transliteration / Translation */}
      <div className="space-y-4 mb-5">
        <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl relative shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-xs font-mono uppercase tracking-wider text-slate-600 font-bold">
              Transliteration (लिखित रूप)
            </h4>
            <button
              onClick={copyToClipboard}
              className="text-rose-600 hover:text-rose-750 transition-colors cursor-pointer"
              title="Copy Decipherment"
              id="btn-copy-decipherment"
            >
              <Copy className="w-4 h-4" />
            </button>
          </div>
          <p className="text-sm font-mono text-indigo-950 whitespace-pre-line leading-relaxed italic bg-white p-3 rounded-xl border border-slate-150">
            {facts.transliteration || "None decoded."}
          </p>
        </div>

        <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl shadow-sm">
          <h4 className="text-xs font-mono uppercase tracking-wider text-slate-600 font-bold mb-2">
            Translation (अनुवाद)
          </h4>
          <p className="text-sm font-sans text-slate-900 whitespace-pre-line leading-relaxed font-extrabold bg-white p-3 border-l-4 border-l-rose-500 rounded-xl border-t border-r border-b border-slate-200">
            {facts.translation}
          </p>
        </div>
      </div>

      {/* Personality speech commentary */}
      <div className="bg-gradient-to-tr from-pink-50 to-orange-50 border border-pink-200 p-4 rounded-2xl mb-4 relative shadow-sm" id="bhaarati-commentary-panel">
        <div className="absolute top-3 right-3 text-pink-650 animate-pulse">
          <Sparkles className="w-4 h-4" />
        </div>
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-rose-500 to-orange-500 border border-white flex items-center justify-center font-black text-xs text-white shrink-0 shadow-sm">
            Bh
          </div>
          <div>
            <h4 className="text-xs font-extrabold text-pink-700 font-mono tracking-wider uppercase mb-1">
              Bhaarati's Scholarly Insights
            </h4>
            <p className="text-xs text-slate-800 font-sans italic leading-relaxed font-semibold">
              "{facts.historicalSignificance}"
            </p>
          </div>
        </div>
      </div>

      {/* Archaeologist expert breakdown */}
      <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl text-xs shadow-inner" id="archeology-breakdown-panel">
        <h4 className="text-slate-700 font-mono uppercase tracking-wider font-bold mb-2 flex items-center gap-1">
          <Shield className="w-3.5 h-3.5 text-teal-650" />
          Structural Analysis (पुरातत्व विश्लेषण)
        </h4>
        <p className="text-slate-600 leading-relaxed font-sans font-semibold">{facts.archaeologistInsight}</p>
      </div>

      {copied && (
        <span className="absolute bottom-4 right-4 bg-teal-500 text-white font-mono font-bold text-[10px] px-3.5 py-1.5 rounded-full shadow-lg">
          Copied to Clipboard!
        </span>
      )}
    </motion.div>
  );
};
