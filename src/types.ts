export interface MemoryItem {
  id: string;
  content: string;
  createdAt: string;
}

export interface TranslatedScript {
  detectedScript: string;
  approxTimePeriod: string;
  originLanguage: string;
  confidence: string;
  transliteration: string;
  translation: string;
  historicalSignificance: string;
  archaeologistInsight: string;
}

export interface MessageItem {
  id: string;
  sender: "user" | "bhaarati";
  text: string;
  type?: "audio" | "text" | "tool";
  timestamp: string;
}

export type ConnectionState = "disconnected" | "connecting" | "idle" | "listening" | "speaking" | "error";
