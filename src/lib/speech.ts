// Enhanced Chinese Web Speech API helper with smart natural-voice ranking & user selection

export interface VoiceOption {
  voiceURI: string;
  name: string;
  lang: string;
  label: string;
  tier: 'natural' | 'warm' | 'standard';
  voice: SpeechSynthesisVoice;
}

const STORAGE_VOICE_KEY = 'luka-paperplane-voice-uri';
const STORAGE_RATE_KEY = 'luka-paperplane-voice-rate';

let cachedVoices: SpeechSynthesisVoice[] = [];
let listenersBound = false;

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

function refreshVoices(): SpeechSynthesisVoice[] {
  if (!isSpeechSupported()) return [];
  const list = window.speechSynthesis.getVoices();
  if (list.length > 0) {
    cachedVoices = list;
  }
  return cachedVoices;
}

export function initSpeechVoices(onChange?: () => void): () => void {
  if (!isSpeechSupported()) return () => {};
  refreshVoices();
  const handler = () => {
    refreshVoices();
    onChange?.();
  };
  if (!listenersBound) {
    window.speechSynthesis.addEventListener?.('voiceschanged', handler);
    listenersBound = true;
  } else if (onChange) {
    window.speechSynthesis.addEventListener?.('voiceschanged', handler);
  }
  return () => {
    if (onChange) {
      window.speechSynthesis.removeEventListener?.('voiceschanged', handler);
    }
  };
}

function scoreChineseVoice(v: SpeechSynthesisVoice): { score: number; tier: 'natural' | 'warm' | 'standard'; label: string } {
  const n = v.name.toLowerCase();
  const lang = v.lang.toLowerCase();
  let score = 0;
  let tier: 'natural' | 'warm' | 'standard' = 'standard';

  // Prefer Simplified / Mandarin Chinese
  if (lang.includes('zh-cn') || lang.includes('zh_cn')) score += 20;
  else if (lang.includes('zh-tw') || lang.includes('zh_tw')) score += 16;
  else if (lang.startsWith('zh')) score += 8;

  // Tier 1: Neural / Natural / Premium / Enhanced voices (sound genuinely human!)
  if (n.includes('xiaoyi') || n.includes('晓伊')) {
    score += 120;
    tier = 'natural';
  } else if (n.includes('xiaoxiao') || n.includes('晓晓')) {
    score += 115;
    tier = 'natural';
  } else if (n.includes('yunxia') || n.includes('云夏')) {
    score += 110;
    tier = 'natural';
  } else if (n.includes('natural') || n.includes('neural') || n.includes('premium') || n.includes('enhanced') || n.includes('优化') || n.includes('增强')) {
    score += 105;
    tier = 'natural';
  } else if (n.includes('google') && (n.includes('普通话') || lang.includes('zh-cn'))) {
    score += 100;
    tier = 'natural';
  } else if (n.includes('siri')) {
    score += 95;
    tier = 'natural';
  } else if (n.includes('meijia') || n.includes('美嘉')) {
    // On macOS/iPadOS, Meijia is noticeably softer & warmer than compact Tingting
    score += 75;
    tier = 'warm';
  } else if (n.includes('shelley') || n.includes('flo') || n.includes('sandy')) {
    score += 68;
    tier = 'warm';
  } else if (n.includes('yu-shu') || n.includes('li-mu') || n.includes('yushu')) {
    score += 65;
    tier = 'warm';
  } else if (n.includes('tingting') || n.includes('ting-ting')) {
    score += 40;
    tier = 'standard';
  }

  // Penalize robotic novelty voices on macOS
  if (
    n.includes('zarvox') ||
    n.includes('trinoids') ||
    n.includes('whisper') ||
    n.includes('bubbles') ||
    n.includes('boing') ||
    n.includes('wobble')
  ) {
    score -= 200;
  }

  // Friendly display name
  let label = v.name
    .replace(/Microsoft\s+/i, '')
    .replace(/\s+Online\s*\(Natural\)/i, ' · 自然女声')
    .replace(/\s*-\s*Chinese.*$/i, '')
    .trim();

  if (n.includes('meijia')) label = `${label}（温柔甜美）`;
  else if (n.includes('xiaoyi')) label = `${label}（童趣推荐）`;
  else if (n.includes('xiaoxiao')) label = `${label}（温暖故事）`;
  else if (n.includes('google') && n.includes('普通话')) label = 'Google 自然普通话';
  else if (n.includes('enhanced') || n.includes('premium')) label = `${label}（高清自然）`;

  return { score, tier, label };
}

export function getChineseVoiceOptions(): VoiceOption[] {
  const all = refreshVoices();
  const zh = all.filter((v) => v.lang.toLowerCase().startsWith('zh'));

  return zh
    .map((v) => {
      const meta = scoreChineseVoice(v);
      return {
        voiceURI: v.voiceURI,
        name: v.name,
        lang: v.lang,
        label: meta.label,
        tier: meta.tier,
        voice: v,
        _score: meta.score,
      };
    })
    .sort((a, b) => b._score - a._score)
    .map(({ _score: _, ...rest }) => rest);
}

export function getSavedVoiceURI(): string | null {
  try {
    return localStorage.getItem(STORAGE_VOICE_KEY);
  } catch {
    return null;
  }
}

export function saveVoiceURI(uri: string): void {
  try {
    localStorage.setItem(STORAGE_VOICE_KEY, uri);
  } catch {
    // ignore
  }
}

export function getSavedSpeechRate(): number {
  try {
    const raw = localStorage.getItem(STORAGE_RATE_KEY);
    const val = raw ? parseFloat(raw) : 0.96;
    return Number.isFinite(val) && val >= 0.7 && val <= 1.3 ? val : 0.96;
  } catch {
    return 0.96;
  }
}

export function saveSpeechRate(rate: number): void {
  try {
    localStorage.setItem(STORAGE_RATE_KEY, String(rate));
  } catch {
    // ignore
  }
}

export function getActiveChineseVoice(): VoiceOption | null {
  const options = getChineseVoiceOptions();
  if (options.length === 0) return null;
  const savedUri = getSavedVoiceURI();
  if (savedUri) {
    const found = options.find((o) => o.voiceURI === savedUri);
    if (found) return found;
  }
  return options[0];
}

export function stopSpeaking(): void {
  if (!isSpeechSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // ignore
  }
}

export function speakKidInstruction(text: string, overrideVoiceURI?: string, overrideRate?: number): void {
  if (!isSpeechSupported() || !text.trim()) return;
  try {
    window.speechSynthesis.cancel();

    // Add gentle natural pacing on punctuation
    const cleanedText = text.replace(/！/g, '！ ').replace(/，/g, '， ');
    const utter = new SpeechSynthesisUtterance(cleanedText);
    utter.lang = 'zh-CN';
    utter.rate = overrideRate ?? getSavedSpeechRate();
    utter.pitch = 1.0; // Natural pitch avoids metallic artifacts on macOS/iPadOS!

    const options = getChineseVoiceOptions();
    const chosen = overrideVoiceURI
      ? options.find((o) => o.voiceURI === overrideVoiceURI)
      : getActiveChineseVoice();

    if (chosen) {
      utter.voice = chosen.voice;
      utter.lang = chosen.lang;
    }

    window.speechSynthesis.speak(utter);
  } catch {
    // ignore speech errors on restricted devices
  }
}
