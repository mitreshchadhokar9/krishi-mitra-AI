import { LanguageCode } from '../types/krishi';

export type VoiceErrorCode =
  | 'unsupported'
  | 'insecure-context'
  | 'not-allowed'
  | 'not-found'
  | 'no-speech'
  | 'network'
  | 'unknown';

interface SpeechRecognitionAlternative {
  transcript: string;
}

interface SpeechRecognitionResultItem {
  isFinal: boolean;
  length: number;
  0: SpeechRecognitionAlternative;
}

interface SpeechRecognitionEventLike {
  resultIndex?: number;
  results: ArrayLike<SpeechRecognitionResultItem>;
}

interface SpeechRecognitionErrorEventLike {
  error?: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort?: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstance;

export function getSpeechLangTag(language: LanguageCode): string {
  if (language === 'hi') return 'hi-IN';
  if (language === 'mr') return 'mr-IN';
  return 'en-IN';
}

export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return Boolean(win.SpeechRecognition || win.webkitSpeechRecognition);
}

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

// Pre-warm and cache voice lookup to eliminate cold-start TTS lag
let cachedVoices: SpeechSynthesisVoice[] = [];
const preferredVoiceByLang = new Map<string, SpeechSynthesisVoice | null>();
let voicesWarmed = false;

export function preloadVoices(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  const load = () => {
    try {
      const list = window.speechSynthesis.getVoices();
      if (list.length > 0) {
        cachedVoices = list;
        preferredVoiceByLang.clear();
      }
    } catch {
      // ignore
    }
  };
  load();
  if (!voicesWarmed) {
    voicesWarmed = true;
    try {
      window.speechSynthesis.addEventListener?.('voiceschanged', load);
    } catch {
      // ignore older Safari
    }
  }
}

function resolveFastVoice(language: LanguageCode): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const langTag = getSpeechLangTag(language).toLowerCase();
  if (preferredVoiceByLang.has(langTag)) {
    return preferredVoiceByLang.get(langTag) ?? null;
  }
  const voices = cachedVoices.length > 0 ? cachedVoices : window.speechSynthesis.getVoices();
  if (voices.length > 0) cachedVoices = voices;
  // Prefer exact regional voice; prefer localService for lowest latency
  const exactMatches = voices.filter((v) => v.lang.toLowerCase() === langTag);
  const prefixMatches = voices.filter((v) => v.lang.toLowerCase().startsWith(language));
  const pool = exactMatches.length > 0 ? exactMatches : prefixMatches;
  const picked =
    pool.find((v) => v.localService) || pool[0] || null;
  preferredVoiceByLang.set(langTag, picked);
  return picked;
}

export function checkVoiceEnvironmentSync():
  | { ok: true }
  | { ok: false; code: VoiceErrorCode } {
  if (typeof window === 'undefined') {
    return { ok: false, code: 'unsupported' };
  }
  if (window.isSecureContext === false) {
    return { ok: false, code: 'insecure-context' };
  }
  if (!isSpeechRecognitionSupported()) {
    return { ok: false, code: 'unsupported' };
  }
  return { ok: true };
}

export async function ensureMicrophoneAccess(): Promise<
  { ok: true } | { ok: false; code: VoiceErrorCode }
> {
  return checkVoiceEnvironmentSync();
}

export function startLocalizedSpeechRecognition(params: {
  language: LanguageCode;
  onStart?: () => void;
  onInterimResult?: (interimTranscript: string) => void;
  onResult: (finalTranscript: string) => void;
  onError: (code: VoiceErrorCode) => void;
  onEnd: () => void;
}): (() => void) | null {
  const envCheck = checkVoiceEnvironmentSync();
  if (envCheck.ok === false) {
    params.onError(envCheck.code);
    params.onEnd();
    return null;
  }

  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  const Recognition = win.SpeechRecognition || win.webkitSpeechRecognition;
  if (!Recognition) {
    params.onError('unsupported');
    params.onEnd();
    return null;
  }

  const rec = new Recognition();
  rec.lang = getSpeechLangTag(params.language);
  rec.interimResults = true;
  rec.maxAlternatives = 1;
  rec.continuous = false;

  let finished = false;
  let manuallyStopped = false;
  let receivedFinal = false;

  const finalize = () => {
    if (finished) return;
    finished = true;
    params.onEnd();
  };

  rec.onstart = () => {
    if (!finished) {
      params.onStart?.();
    }
  };

  rec.onresult = (event) => {
    let finalChunk = '';
    let interimChunk = '';
    const startIdx = typeof event.resultIndex === 'number' ? event.resultIndex : 0;

    for (let i = startIdx; i < event.results.length; i += 1) {
      const result = event.results[i];
      const text = result?.[0]?.transcript ?? '';
      if (!text) continue;
      if (result.isFinal) {
        finalChunk += `${text} `;
      } else {
        interimChunk += `${text} `;
      }
    }

    const cleanInterim = interimChunk.trim();
    if (cleanInterim) {
      params.onInterimResult?.(cleanInterim);
    }

    const cleanFinal = finalChunk.trim();
    if (cleanFinal) {
      receivedFinal = true;
      params.onInterimResult?.('');
      params.onResult(cleanFinal);
    }
  };

  rec.onerror = (event) => {
    const code = event?.error || 'unknown';
    if (code === 'aborted' && manuallyStopped) {
      finalize();
      return;
    }
    if (code === 'not-allowed' || code === 'service-not-allowed') {
      params.onError('not-allowed');
    } else if (code === 'audio-capture') {
      params.onError('not-found');
    } else if (code === 'no-speech') {
      if (!receivedFinal && !manuallyStopped) {
        params.onError('no-speech');
      }
    } else if (code === 'network') {
      params.onError('network');
    } else if (code !== 'aborted') {
      params.onError('unknown');
    }
    finalize();
  };

  rec.onend = () => {
    params.onInterimResult?.('');
    finalize();
  };

  try {
    // Must stay synchronous inside user click/tap gesture for Android Chrome
    rec.start();
    return () => {
      manuallyStopped = true;
      try {
        rec.stop();
      } catch {
        try {
          rec.abort?.();
        } catch {
          // ignore
        }
        finalize();
      }
    };
  } catch (err) {
    const name = err instanceof DOMException ? err.name : '';
    if (name === 'NotAllowedError' || name === 'SecurityError') {
      params.onError('not-allowed');
    } else {
      params.onError('unknown');
    }
    finalize();
    return null;
  }
}

let activeSpeechToken = 0;

export function stopSpeaking(): void {
  activeSpeechToken += 1;
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore cancel errors
    }
  }
}

function cleanTtsText(text: string): string {
  return text
    .replace(/[*#_`>-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function splitSpeechChunksFast(text: string): string[] {
  const sentences = text
    .split(/(?<=[.!?।])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  let current = '';

  for (const s of sentences) {
    // Keep the first chunk compact (<= 110 chars) for sub-150ms first-audio start,
    // and larger follow-up chunks (<= 280 chars) to minimize Android pauses.
    const cap = chunks.length === 0 ? 110 : 280;
    if ((current + ' ' + s).trim().length <= cap) {
      current = (current + ' ' + s).trim();
    } else {
      if (current) chunks.push(current);
      if (s.length <= 280) {
        current = s;
      } else {
        for (let i = 0; i < s.length; i += 240) {
          chunks.push(s.slice(i, i + 240));
        }
        current = '';
      }
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

export function speakLocalizedText(params: {
  text: string;
  language: LanguageCode;
  onEnd?: () => void;
}): boolean {
  if (!isSpeechSynthesisSupported()) return false;
  const cleanText = cleanTtsText(params.text).slice(0, 1800);
  if (!cleanText) return false;

  stopSpeaking();
  const token = activeSpeechToken;
  const langTag = getSpeechLangTag(params.language);
  const chunks = splitSpeechChunksFast(cleanText);
  if (chunks.length === 0) return false;

  const match = resolveFastVoice(params.language);

  try {
    window.speechSynthesis.resume();
  } catch {
    // ignore resume failures
  }

  let idx = 0;
  const speakNext = () => {
    if (token !== activeSpeechToken) return;
    if (idx >= chunks.length) {
      params.onEnd?.();
      return;
    }
    const utterance = new SpeechSynthesisUtterance(chunks[idx]);
    utterance.lang = langTag;
    utterance.rate = 1.02;
    if (match) utterance.voice = match;

    utterance.onend = () => {
      if (token !== activeSpeechToken) return;
      idx += 1;
      speakNext();
    };
    utterance.onerror = () => {
      if (token !== activeSpeechToken) return;
      params.onEnd?.();
    };
    window.speechSynthesis.speak(utterance);
  };

  speakNext();
  return true;
}

/**
 * Progressive streaming TTS: speaks each completed sentence as SSE deltas
 * arrive so farmers hear the answer before generation finishes.
 */
export function createStreamingSpeechQueue(
  language: LanguageCode,
  onDoneSpeaking?: () => void
) {
  preloadVoices();
  stopSpeaking();
  const token = activeSpeechToken;
  const langTag = getSpeechLangTag(language);
  const voice = resolveFastVoice(language);
  const queue: string[] = [];
  let pendingText = '';
  let speaking = false;
  let streamEnded = false;

  const flushSpeak = () => {
    if (token !== activeSpeechToken || !isSpeechSynthesisSupported()) return;
    if (speaking) return;
    const next = queue.shift();
    if (!next) {
      if (streamEnded) onDoneSpeaking?.();
      return;
    }
    speaking = true;
    const utt = new SpeechSynthesisUtterance(next);
    utt.lang = langTag;
    utt.rate = 1.02;
    if (voice) utt.voice = voice;
    utt.onend = () => {
      speaking = false;
      flushSpeak();
    };
    utt.onerror = () => {
      speaking = false;
      flushSpeak();
    };
    try {
      window.speechSynthesis.resume();
    } catch {
      // ignore
    }
    window.speechSynthesis.speak(utt);
  };

  return {
    pushDelta(delta: string) {
      if (token !== activeSpeechToken || !delta) return;
      pendingText += delta;
      // Extract complete sentences for immediate speech
      const boundaryMatch = pendingText.match(/^([\s\S]*?[.!?।])(\s+[\s\S]*)$/);
      if (boundaryMatch) {
        const ready = cleanTtsText(boundaryMatch[1]);
        pendingText = boundaryMatch[2];
        if (ready.length >= 6) {
          queue.push(ready);
          flushSpeak();
        }
      }
    },
    finish() {
      if (token !== activeSpeechToken) return;
      streamEnded = true;
      const tail = cleanTtsText(pendingText);
      pendingText = '';
      if (tail) queue.push(tail);
      if (!speaking && queue.length === 0) {
        onDoneSpeaking?.();
      } else {
        flushSpeak();
      }
    },
    cancel() {
      streamEnded = true;
      queue.length = 0;
      pendingText = '';
      stopSpeaking();
    },
  };
}
