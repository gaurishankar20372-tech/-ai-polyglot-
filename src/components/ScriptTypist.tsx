import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Type, 
  Sparkles, 
  HelpCircle, 
  CornerDownRight, 
  RotateCcw, 
  Globe, 
  ChevronRight,
  Bookmark,
  CheckCircle,
  FileText,
  RefreshCw,
  ArrowRight,
  ArrowLeftRight,
} from "lucide-react";
import { TranslatedScript } from "../types";

interface ScriptTypistProps {
  onTranslateText: (text: string, targetLanguage: string, sourceLanguage?: string) => Promise<TranslatedScript | null>;
  isAnalyzing: boolean;
}

const SAMPLE_SCRIPTS = [
  {
    id: "ashoka-brahmi",
    label: "𑀅𑀲𑀵𑀓 - Ashoka Edict Brahmi",
    text: "𑀤𑀾𑀯𑀸𑀦𑀸𑀁 𑀧𑀺𑀬 𑀧𑀺𑀬𑀤𑀲𑀺 𑀮𑀸𑀚\n(Devanampiya Piyadasi Laja)",
    description: "Ashoka's hallmark 3rd Century BCE Brahmi inscription from the Rock Edicts.",
    nativeName: "Brahmi (ब्राह्मी)"
  },
  {
    id: "devanagari-sanskrit",
    label: "ॐ - Sanskrit to Brahmi Edict",
    text: "सत्यमेव जयते नानृतं सत्येन पन्था विततो देवयानः (Satyameva Jayate)",
    description: "Modern Devanagari Sanskrit text from Mundaka Upanishad to convert into Brahmi script.",
    nativeName: "Sanskrit (संस्कृत)"
  },
  {
    id: "kharosthi-gandhara",
    label: "𐨀𐨯𐨂 - Kharosthi Gandharan Coin",
    text: "𐨀𐨤𐨿𐨪𐨟𐨺𐨱𐨟𐨯 𐨤𐨿𐨪𐨟𐨺𐨤𐨯 𐨟𐨿𐨪𐨟𐨪𐨯",
    description: "Kharosthi script used in ancient Gandhara, found on silver coins of Indo-Greek kings.",
    nativeName: "Kharosthi (खरोष्ठी)"
  },
  {
    id: "hindi-india",
    label: "🇮🇳 - Hindi to Ancient Sharada/Modi",
    text: "भारत एक महान और प्राचीन सभ्यता है।",
    description: "Modern Hindi sentence to transliterate/convert into ancient royal calligraphies.",
    nativeName: "Hindi (हिंदी)"
  }
];

const SOURCE_LANGUAGES = [
  { code: "Auto-Detect", name: "✨ Auto-Detect (स्वचालित पहचान)" },
  { code: "Brahmi", name: "𑀩𑁆𑀭𑀸𑀳𑁆𑀫𑀻 • Brahmi Script" },
  { code: "Kharosthi", name: "𐨑𐨪𐨭𐨿𐨠𐨁 • Kharosthi Script" },
  { code: "Sharada", name: "𑆯𑆵𑆪 • Sharada Script" },
  { code: "Siddham", name: "𑖭𑖰𑖟𑖿𑖝𑖦𑖿 • Siddham Script" },
  { code: "Grantha", name: "𑌗𑍍𑌭𑌨𑍍𑌥 • Grantha Script" },
  { code: "Modi", name: "𑘦𑘻𑘚𑘲 • Modi Script" },
  { code: "Devanagari Sanskrit", name: "देवनागरी • Sanskrit (Devanagari)" },
  { code: "Hindi / Devanagari", name: "हिंदी • Hindi (Devanagari)" },
  { code: "English / Latin Transliteration", name: "English (Roman Letters)" }
];

const TARGET_LANGUAGES = [
  { code: "Hindi", name: "हिंदी • Hindi (Devanagari)" },
  { code: "English", name: "English • English Translation" },
  { code: "Sanskrit", name: "संस्कृत • Sanskrit (Devanagari)" },
  { code: "Brahmi Script", name: "𑀩𑁆𑀭𑀸𑀳𑁆𑀫𑀻 • Brahmi Unicode Output" },
  { code: "Kharosthi Script", name: "𐨑𐨪𐨭𐨿𐨠𐨁 • Kharosthi Unicode Output" },
  { code: "Sharada Script", name: "𑆯𑆵𑆪 • Sharada Unicode Output" },
  { code: "Siddham Script", name: "𑖭𑖰𑖟𑖿𑖝𑖦𑖿 • Siddham Unicode Output" },
  { code: "Grantha Script", name: "𑌗𑍍𑌭𑌨𑍍𑌥 • Grantha Unicode Output" },
  { code: "Modi Script", name: "𑘦𑘻𑘚𑘲 • Modi Unicode Output" },
  { code: "Tamil", name: "தமிழ் • Tamil Translation" },
  { code: "Marathi", name: "मराठी • Marathi Translation" }
];

export const ScriptTypist: React.FC<ScriptTypistProps> = ({ onTranslateText, isAnalyzing }) => {
  const [inputText, setInputText] = useState("");
  const [selectedSourceLanguage, setSelectedSourceLanguage] = useState("Auto-Detect");
  const [selectedTargetLanguage, setSelectedTargetLanguage] = useState("Hindi");
  const [result, setResult] = useState<TranslatedScript | null>(null);
  const [loadedSample, setLoadedSample] = useState<string | null>(null);

  const handleLoadSample = (sampleId: string) => {
    const sample = SAMPLE_SCRIPTS.find(s => s.id === sampleId);
    if (sample) {
      setInputText(sample.text);
      setLoadedSample(sampleId);
      if (sampleId === "devanagari-sanskrit") {
        setSelectedSourceLanguage("Devanagari Sanskrit");
        setSelectedTargetLanguage("Brahmi Script");
      } else if (sampleId === "hindi-india") {
        setSelectedSourceLanguage("Hindi / Devanagari");
        setSelectedTargetLanguage("Sharada Script");
      } else if (sampleId === "ashoka-brahmi") {
        setSelectedSourceLanguage("Brahmi");
        setSelectedTargetLanguage("Hindi");
      } else if (sampleId === "kharosthi-gandhara") {
        setSelectedSourceLanguage("Kharosthi");
        setSelectedTargetLanguage("Sanskrit");
      }
    }
  };

  const swapLanguages = () => {
    const currentSource = selectedSourceLanguage;
    const currentTarget = selectedTargetLanguage;

    // Map source style to target style
    let newTarget = "Hindi";
    if (currentSource === "Brahmi") newTarget = "Brahmi Script";
    else if (currentSource === "Kharosthi") newTarget = "Kharosthi Script";
    else if (currentSource === "Sharada") newTarget = "Sharada Script";
    else if (currentSource === "Siddham") newTarget = "Siddham Script";
    else if (currentSource === "Grantha") newTarget = "Grantha Script";
    else if (currentSource === "Modi") newTarget = "Modi Script";
    else if (currentSource === "Devanagari Sanskrit") newTarget = "Sanskrit";
    else if (currentSource === "Hindi / Devanagari") newTarget = "Hindi";
    else if (currentSource === "English / Latin Transliteration") newTarget = "English";

    // Map target style to source style
    let newSource = "Auto-Detect";
    if (currentTarget === "Brahmi Script") newSource = "Brahmi";
    else if (currentTarget === "Kharosthi Script") newSource = "Kharosthi";
    else if (currentTarget === "Sharada Script") newSource = "Sharada";
    else if (currentTarget === "Siddham Script") newSource = "Siddham";
    else if (currentTarget === "Grantha Script") newSource = "Grantha";
    else if (currentTarget === "Modi Script") newSource = "Modi";
    else if (currentTarget === "Sanskrit") newSource = "Devanagari Sanskrit";
    else if (currentTarget === "Hindi") newSource = "Hindi / Devanagari";
    else if (currentTarget === "English") newSource = "English / Latin Transliteration";

    setSelectedSourceLanguage(newSource);
    setSelectedTargetLanguage(newTarget);
  };

  const handleClear = () => {
    setInputText("");
    setResult(null);
    setLoadedSample(null);
  };

  const handleTranslate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const decoded = await onTranslateText(inputText, selectedTargetLanguage, selectedSourceLanguage);
    if (decoded) {
      setResult(decoded);
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto bg-white border border-slate-200 rounded-3xl overflow-hidden p-6 shadow-lg relative" id="script-typist">
      {/* Visual Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Type className="w-5 h-5 text-emerald-600" />
          <h2 className="text-xs font-bold uppercase tracking-widest text-[#059669] font-sans">
            Universal Script Typist & Converter (दू-तरफ़ा लिपि सम्राट)
          </h2>
        </div>
        <div className="flex items-center gap-1.5 bg-gradient-to-r from-emerald-50 to-teal-50 px-2.5 py-1 rounded-full border border-emerald-100">
          <Globe className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
          <span className="text-[9px] font-mono font-black text-emerald-800 uppercase tracking-widest">
            Bidirectional System
          </span>
        </div>
      </div>

      {/* Intro info */}
      <p className="text-xs text-slate-600 mb-4 font-sans leading-relaxed">
        <strong>Choose any direction:</strong> Translate ancient characters to modern languages, OR convert modern Sanskrit, Hindi, or English characters directly into gorgeous ancient Brahmi, Sharada, Kharosthi, or Grantha scripts!
      </p>

      {/* Sample Inscriptions Grid */}
      <div className="mb-4 bg-slate-50/50 p-3.5 rounded-2xl border border-slate-100">
        <label className="text-[10px] font-mono text-slate-600 uppercase tracking-wider block mb-2 font-black flex items-center gap-15">
          <Sparkles className="w-3.5 h-3.5 text-emerald-500 animate-pulse" />
          Interactive Translation Playgrounds
        </label>
        <div className="grid grid-cols-2 gap-2">
          {SAMPLE_SCRIPTS.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => handleLoadSample(sample.id)}
              className={`text-left p-2.5 rounded-xl border transition-all text-xs flex flex-col justify-between cursor-pointer ${
                loadedSample === sample.id
                  ? "border-emerald-500 bg-emerald-50/70 text-emerald-950 font-bold shadow-sm"
                  : "border-slate-200 bg-white hover:border-slate-350 text-slate-650 hover:text-slate-900 shadow-sm"
              }`}
            >
              <div className="font-bold tracking-tight truncate flex items-center gap-1 col-span-1">
                {sample.label}
              </div>
              <div className="text-[9px] text-slate-500 line-clamp-1 mt-0.5">{sample.description}</div>
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleTranslate} className="space-y-4">
        {/* Input box */}
        <div>
          <div className="flex justify-between items-center mb-1 bg-slate-50 px-3 py-1 rounded-t-xl border-t border-x border-slate-200">
            <span className="text-[9px] font-mono text-slate-505 uppercase font-black tracking-wider">
              Source Character / Sentence Input ({selectedSourceLanguage})
            </span>
            {inputText && (
              <button
                type="button"
                onClick={handleClear}
                className="text-slate-500 hover:text-rose-600 text-[9px] font-mono uppercase flex items-center gap-1 transition-colors cursor-pointer font-bold"
              >
                <RotateCcw className="w-3 h-3" /> Clear
              </button>
            )}
          </div>
          <textarea
            value={inputText}
            onChange={(e) => {
              setInputText(e.target.value);
              setLoadedSample(null);
            }}
            placeholder={
              selectedSourceLanguage === "Devanagari Sanskrit" || selectedSourceLanguage === "Hindi / Devanagari"
                ? "यहाँ आधुनिक हिंदी या संस्कृत पाठ लिखिए (जैसे: सत्यमेव जयते)..."
                : "Type or paste Sanskrit/Pali transliterations, Brahmi symbols, Kharosthi characters, or English..."
            }
            rows={4}
            className="w-full bg-slate-50 border border-slate-200 rounded-b-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-emerald-500 focus:bg-white placeholder-slate-400 resize-none font-sans"
            id="text-input-script"
          />
        </div>

        {/* Dynamic Bidirectional selectors and Swap button */}
        <div className="bg-slate-50/60 p-3 rounded-2xl border border-slate-100 flex flex-col sm:flex-row items-center gap-2 justify-between">
          <div className="w-full sm:w-[45%]">
            <label className="text-[9px] font-mono text-slate-500 uppercase tracking-wider block mb-1 font-bold">
              Source Script/Lang
            </label>
            <select
              value={selectedSourceLanguage}
              onChange={(e) => setSelectedSourceLanguage(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-emerald-500 cursor-pointer font-medium shadow-sm"
            >
              {SOURCE_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={swapLanguages}
            title="Swap translation direction"
            className="p-2 rounded-xl bg-white border border-slate-200 hover:border-emerald-400 text-slate-500 hover:text-emerald-600 cursor-pointer hover:shadow transition-all active:scale-90 flex items-center justify-center shrink-0 mt-3 sm:mt-4"
          >
            <ArrowLeftRight className="w-4 h-4 rotate-90 sm:rotate-0" />
          </button>

          <div className="w-full sm:w-[45%]">
            <label className="text-[9px] font-mono text-slate-500 uppercase tracking-wider block mb-1 font-bold">
              Target Script/Lang
            </label>
            <select
              value={selectedTargetLanguage}
              onChange={(e) => setSelectedTargetLanguage(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-emerald-500 cursor-pointer font-medium shadow-sm"
            >
              {TARGET_LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Submission button */}
        <div className="flex items-end">
          <button
            type="submit"
            disabled={isAnalyzing || !inputText.trim()}
            className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:brightness-105 text-white text-xs font-bold py-3.5 px-5 rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed uppercase tracking-wider font-mono shadow-md font-bold"
            id="btn-text-translate-submit"
          >
            {isAnalyzing ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-white" />
                <span>Running Converters...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 animate-pulse text-white" />
                <span>Convert & Decipher Script</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* Dynamic Results Display directly inside the component body */}
      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 15 }}
            className="mt-6 border-t border-slate-200 pt-6 space-y-4"
          >
            {/* Header statistics block */}
            <div className="grid grid-cols-2 gap-3" id="typed-bento-grid">
              <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 shadow-sm">
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block mb-1">
                  Detected / Input Script
                </span>
                <span className="text-sm font-black text-emerald-750 font-sans">
                  {result.detectedScript}
                </span>
              </div>

              <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 shadow-sm">
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block mb-1">
                  Historical Era
                </span>
                <span className="text-sm font-black text-rose-600 font-sans">
                  {result.approxTimePeriod}
                </span>
              </div>
            </div>

            {/* Split layout: Transliteration / Translation */}
            <div className="space-y-3">
              <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-2xl">
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block mb-1 font-bold">
                  Phonetic Reading / Transliteration (लिखित रूप)
                </span>
                <p className="text-sm font-mono text-teal-800 leading-relaxed font-bold break-all">
                  {result.transliteration}
                </p>
              </div>

              <div className="bg-gradient-to-r from-emerald-500/5 to-teal-500/5 border-2 border-emerald-450 p-4 rounded-2xl shadow-md">
                <span className="text-[10px] font-mono text-emerald-700 uppercase tracking-widest block mb-1 font-bold">
                  CONVERTED OUTPUT (रूपांतरित / अनुवादित पाठ)
                </span>
                <p className="text-lg sm:text-xl font-sans text-emerald-950 font-extrabold break-all whitespace-pre-line leading-relaxed border-l-4 border-emerald-500 pl-3">
                  {result.translation}
                </p>
              </div>
            </div>

            {/* Sassy Bhaarati's expert analysis block */}
            <div className="bg-gradient-to-tr from-pink-505/10 via-rose-500/10 to-amber-500/5 border border-pink-200/50 p-4 rounded-2xl shadow-sm" id="bhaarati-analysis-box">
              <div className="flex gap-3 items-start">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-amber-400 to-rose-400 border border-orange-200 flex items-center justify-center font-black text-xs text-white shrink-0 shadow-sm">
                  Bh
                </div>
                <div>
                  <h5 className="text-[10px] font-mono text-pink-700 uppercase tracking-wider font-bold mb-1">
                    Bhaarati says:
                  </h5>
                  <p className="text-xs text-slate-800 leading-relaxed font-sans italic font-semibold">
                    "{result.historicalSignificance}"
                  </p>
                </div>
              </div>
            </div>

            {/* Scientific structural comments from archaeologist */}
            {result.archaeologistInsight && (
              <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-2xl text-[11px] text-slate-655 font-sans" id="scholar-analysis">
                <div className="font-mono text-slate-700 font-bold uppercase text-[9px] mb-1 flex items-center gap-1 select-none">
                  <Bookmark className="w-3 h-3 text-emerald-500" /> PALAEOGRAPHY & ORTHOGRAPHY ANALYTICAL DATA
                </div>
                <p className="leading-relaxed font-medium">
                  {result.archaeologistInsight}
                </p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
