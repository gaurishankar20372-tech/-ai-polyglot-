import React, { useState } from "react";
import { Brain, Trash2, Plus, Sparkles, Database, ShieldAlert, Heart } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { MemoryItem } from "../types";

interface MemoryVaultProps {
  memories: MemoryItem[];
  onAddMemory: (content: string) => void;
  onDeleteMemory: (id: string) => void;
}

export const MemoryVault: React.FC<MemoryVaultProps> = ({
  memories,
  onAddMemory,
  onDeleteMemory,
}) => {
  const [newMemory, setNewMemory] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemory.trim()) return;
    onAddMemory(newMemory.trim());
    setNewMemory("");
  };

  return (
    <div className="w-full max-w-xl mx-auto bg-white/90 border border-slate-200 rounded-3xl p-6 shadow-xl relative" id="memory-vault">
      {/* Header and stats */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
        <div className="flex items-center gap-2">
          <Database className="w-5 h-5 text-indigo-950" />
          <h2 className="text-md font-extrabold font-sans tracking-wide text-indigo-950">
            Bhaarati's Memory Vault (स्थायी स्मृति)
          </h2>
        </div>
        <div className="flex items-center gap-1.5 bg-pink-100 border border-pink-300 px-2.5 py-1 rounded-full text-[10px] font-mono text-pink-700 font-bold">
          <Brain className="w-3.5 h-3.5 animate-pulse" />
          <span>SYNAPSE ACTIVE</span>
        </div>
      </div>

      {/* Guru / Creator Tribute Anchor */}
      <div className="bg-[#faf6f0] rounded-2xl p-3.5 border border-amber-900/10 flex items-center justify-between mb-5 shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-pink-50 border border-pink-200">
            <Heart className="w-4 h-4 text-pink-650 animate-pulse fill-pink-550" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-pink-700 uppercase tracking-wider">Creator Signature</h4>
            <p className="text-xs text-slate-700 mt-0.5">विनय (Guru Vinay) — Heritage Protector</p>
          </div>
        </div>
        <span className="text-[10px] font-mono bg-pink-50 border border-pink-200 text-pink-600 px-2.5 py-0.5 rounded-full uppercase font-bold shadow-sm">
          SECURE CREATION
        </span>
      </div>

      {/* Add new memory manually */}
      <form onSubmit={handleSubmit} className="mb-5 flex gap-2" id="add-memory-form">
        <input
          type="text"
          value={newMemory}
          onChange={(e) => setNewMemory(e.target.value)}
          placeholder="Whisper a fact to bhaarati's brain (यहाँ कुछ बातें लिखे)..."
          className="flex-1 bg-white border border-slate-305 rounded-xl px-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500 shadow-sm"
          id="input-new-memory"
        />
        <button
          type="submit"
          className="bg-gradient-to-r from-orange-500 to-rose-500 text-white px-5 py-2.5 rounded-xl flex items-center justify-center transition-all cursor-pointer font-bold shadow-md hover:brightness-105 active:scale-95"
          id="btn-add-memory"
        >
          <Plus className="w-5 h-5" />
        </button>
      </form>

      {/* List of current memories */}
      <div>
        <h3 className="text-xs font-mono tracking-wider uppercase text-slate-500 mb-3 block font-bold">
          Current Permanent Synapses ({memories.length})
        </h3>

        <div className="space-y-2 max-h-[190px] overflow-y-auto pr-1" id="memory-items-list">
          <AnimatePresence initial={false}>
            {memories.length === 0 ? (
              <motion.div
                key="empty-memories"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-center py-6 border border-slate-205 border-dashed rounded-xl bg-slate-50 text-slate-500 text-xs italic font-semibold"
              >
                "My memory vault is currently pristine. Please tell me some facts or historical context to remember! (स्मृति में जोड़ने के लिए लिखें)"
              </motion.div>
            ) : (
              memories.map((m) => (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  className="bg-slate-50 hover:bg-slate-100/70 border border-slate-200 rounded-xl p-3 block sm:flex items-center justify-between group transition-colors shadow-sm"
                >
                  <div className="flex items-start gap-2.5 max-w-[85%]">
                    <Sparkles className="w-3.5 h-3.5 text-orange-500 mt-1 shrink-0" />
                    <div>
                      <p className="text-xs font-semibold font-sans text-slate-800 break-words leading-relaxed">
                        {m.content}
                      </p>
                      <span className="text-[9px] font-mono text-slate-500 block mt-1">
                        Locked on {new Date(m.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteMemory(m.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-650 opacity-100 sm:opacity-0 group-hover:opacity-100 focus:opacity-100 hover:bg-red-50 cursor-pointer transition-all self-center mt-2 sm:mt-0"
                    title="Erase Memory"
                    id={`btn-delete-memory-${m.id}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Permissions notice */}
      <div className="flex items-start gap-2 mt-4 bg-slate-50 border border-slate-200 p-3.5 rounded-xl text-[10px] text-slate-600 leading-relaxed font-semibold">
        <ShieldAlert className="w-3.5 h-3.5 text-pink-600 shrink-0 mt-0.5" />
        <span>
          Bhaarati preserves your profile details locally. These details are only accessible to bhaarati to serve you and translate content securely inside this web browser.
        </span>
      </div>
    </div>
  );
};
