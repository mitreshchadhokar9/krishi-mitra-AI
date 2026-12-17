import React, { useEffect, useRef, useState } from 'react';
import {
  Database,
  Loader2,
  MessageSquareText,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Square,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  AiAdvisoryRecord,
  FarmerProfile,
  FarmerSchemeProfile,
  FarmerStudentRequest,
  FarmPlot,
  FarmReminder,
  FarmTask,
  GovScheme,
  LabReport,
  LanguageCode,
  MarketCropPrice,
  SavedScheme,
  SeedInspectionRecord,
  SoilReport,
  WeatherAlert,
  WeatherDay,
} from '../../types/krishi';
import { AiErrorCode, MOBILE_TRANSLATIONS } from '../../data/translations';
import { MODULE_TRANSLATIONS } from '../../data/moduleTranslations';
import { AiAssistantError, AskAiParams } from '../../services/krishiBackend';
import { selectRelevantAiContext } from '../../utils/aiContextSelector';
import {
  createStreamingSpeechQueue,
  isSpeechSynthesisSupported,
  preloadVoices,
  speakLocalizedText,
  startLocalizedSpeechRecognition,
  stopSpeaking,
  VoiceErrorCode,
} from '../../utils/voiceHelpers';

interface AiAssistantViewProps {
  farmerProfile: FarmerProfile;
  farms: FarmPlot[];
  soilReports: SoilReport[];
  seedInspections?: SeedInspectionRecord[];
  weatherToday: WeatherDay | null;
  weatherForecast?: WeatherDay[];
  weatherAlerts?: WeatherAlert[];
  marketPrices?: MarketCropPrice[];
  reminders?: FarmReminder[];
  tasks?: FarmTask[];
  schemes?: GovScheme[];
  savedSchemes?: SavedScheme[];
  schemeProfile?: FarmerSchemeProfile | null;
  assistanceRequests?: FarmerStudentRequest[];
  labReports?: LabReport[];
  advisories: AiAdvisoryRecord[];
  language: LanguageCode;
  initialPrompt?: string;
  onClearInitialPrompt?: () => void;
  onAskAi: (
    params: AskAiParams,
    options?: {
      onDelta?: (chunk: string, accumulated: string) => void;
      signal?: AbortSignal;
    }
  ) => Promise<AiAdvisoryRecord>;
  onDeleteAdvisory?: (advisoryId: string) => Promise<void>;
  onClearAdvisories?: () => Promise<void>;
}

const TOPIC_KEYS = [
  'Crop Care',
  'Soil & Fertilizer',
  'Pest & Disease',
  'Irrigation',
  'Harvest & Market',
  'Schemes',
] as const;

const VOICE_REPLY_LABELS: Record<LanguageCode, { autoOn: string; autoOff: string; stopGen: string }> = {
  en: { autoOn: 'Voice Reply On', autoOff: 'Voice Reply', stopGen: 'Stop' },
  hi: { autoOn: 'बोलकर उत्तर चालू', autoOff: 'बोलकर सुनें', stopGen: 'रोकें' },
  mr: { autoOn: 'आवाजात उत्तर चालू', autoOff: 'आवाजात ऐका', stopGen: 'थांबवा' },
};

export const AiAssistantView: React.FC<AiAssistantViewProps> = ({
  farmerProfile,
  farms,
  soilReports,
  seedInspections = [],
  weatherForecast = [],
  weatherAlerts = [],
  marketPrices = [],
  reminders = [],
  tasks = [],
  schemes = [],
  savedSchemes = [],
  schemeProfile = null,
  assistanceRequests = [],
  labReports = [],
  advisories,
  language,
  initialPrompt,
  onClearInitialPrompt,
  onAskAi,
  onDeleteAdvisory,
  onClearAdvisories,
}) => {
  const t = MOBILE_TRANSLATIONS[language];
  const aiCopy = t.aiAssistant;
  const vCopy = MODULE_TRANSLATIONS[language].voice;
  const vrLabels = VOICE_REPLY_LABELS[language];

  const [selectedFarmId, setSelectedFarmId] = useState<string>(farms[0]?.id ?? '');
  const [category, setCategory] = useState<string>('Crop Care');
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const [interimText, setInterimText] = useState('');
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [autoVoiceReply, setAutoVoiceReply] = useState(false);
  const [streamingTurn, setStreamingTurn] = useState<{
    query: string;
    category: string;
    farmName?: string;
    text: string;
  } | null>(null);
  const [lastAttempt, setLastAttempt] = useState<{ question: string; category: string } | null>(
    null
  );

  const threadEndRef = useRef<HTMLDivElement | null>(null);
  const stopVoiceRef = useRef<(() => void) | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const inFlightKeyRef = useRef<string | null>(null);

  const selectedFarm = farms.find((f) => f.id === selectedFarmId) ?? farms[0] ?? null;

  useEffect(() => {
    preloadVoices();
    return () => {
      stopVoiceRef.current?.();
      abortControllerRef.current?.abort();
      stopSpeaking();
    };
  }, []);

  useEffect(() => {
    if (initialPrompt && initialPrompt.trim()) {
      setInput(initialPrompt.trim());
      onClearInitialPrompt?.();
    }
  }, [initialPrompt, onClearInitialPrompt]);

  // Fast non-animated scroll during active streaming tokens; smooth scroll only on idle/turn finish
  useEffect(() => {
    if (streamingTurn?.text) {
      threadEndRef.current?.scrollIntoView({ behavior: 'auto' });
    } else {
      threadEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [advisories.length, Boolean(streamingTurn), streamingTurn?.text]);

  const mapVoiceError = (code: VoiceErrorCode): string => {
    if (code === 'not-allowed') return vCopy.micDenied;
    if (code === 'not-found') return vCopy.micNotFound;
    if (code === 'insecure-context') {
      return language === 'hi'
        ? 'माइक्रोफ़ोन के लिए सुरक्षित HTTPS कनेक्शन आवश्यक है। कृपया HTTPS लिंक खोलें या लिखकर पूछें।'
        : language === 'mr'
        ? 'मायक्रोफोनसाठी सुरक्षित HTTPS कनेक्शन आवश्यक आहे. कृपया HTTPS वर उघडा किंवा टाइप करून विचारा.'
        : 'Voice input requires a secure HTTPS connection. Please open over HTTPS or type your question.';
    }
    if (code === 'unsupported') return vCopy.micUnavailable;
    if (code === 'network') return vCopy.micNetworkErr;
    if (code === 'no-speech') return vCopy.micNoSpeech;
    return vCopy.micUnavailable;
  };

  const handleToggleVoice = () => {
    if (listening) {
      stopVoiceRef.current?.();
      stopVoiceRef.current = null;
      setListening(false);
      setInterimText('');
      return;
    }

    preloadVoices();
    setVoiceError(null);
    setInterimText('');
    const stopFn = startLocalizedSpeechRecognition({
      language,
      onStart: () => {
        setListening(true);
      },
      onInterimResult: (chunk) => {
        setInterimText(chunk);
      },
      onResult: (transcript) => {
        setInterimText('');
        setInput((prev) => (prev.trim() ? `${prev.trim()} ${transcript}` : transcript));
      },
      onError: (code) => {
        setVoiceError(mapVoiceError(code));
      },
      onEnd: () => {
        setListening(false);
        setInterimText('');
        stopVoiceRef.current = null;
      },
    });
    if (stopFn) {
      stopVoiceRef.current = stopFn;
    } else {
      setListening(false);
    }
  };

  const handleToggleSpeak = (item: AiAdvisoryRecord) => {
    if (speakingId === item.id) {
      stopSpeaking();
      setSpeakingId(null);
      return;
    }
    const ok = speakLocalizedText({
      text: item.aiResponse,
      language,
      onEnd: () => setSpeakingId(null),
    });
    if (ok) {
      setSpeakingId(item.id);
    }
  };

  const handleStopGenerating = () => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    stopSpeaking();
    setBusy(false);
    setStreamingTurn(null);
    inFlightKeyRef.current = null;
  };

  const formatLocalizedError = (err: unknown): string => {
    if (err instanceof AiAssistantError) {
      const code = (err.errorCode in aiCopy.errors
        ? err.errorCode
        : 'UNKNOWN') as AiErrorCode;
      if (code === 'UNKNOWN' && err.message) {
        return `${aiCopy.errors.UNKNOWN} (${err.message})`;
      }
      return aiCopy.errors[code];
    }
    const raw = err instanceof Error ? err.message : String(err);
    if (raw.includes('User must be signed in')) {
      return aiCopy.errors.AUTH_REQUIRED;
    }
    return raw ? `${aiCopy.errors.UNKNOWN} (${raw})` : aiCopy.errors.UNKNOWN;
  };

  const handleSubmitQuery = async (questionText: string, chosenCat = category) => {
    const trimmed = questionText.trim();
    if (!trimmed || busy) return;

    const dedupeKey = `${selectedFarm?.id || 'all'}|${chosenCat}|${trimmed.toLowerCase()}`;
    if (inFlightKeyRef.current === dedupeKey) return;
    inFlightKeyRef.current = dedupeKey;

    const controller = new AbortController();
    abortControllerRef.current = controller;

    setBusy(true);
    setErrorMsg(null);
    setLastAttempt({ question: trimmed, category: chosenCat });
    setInput('');
    setStreamingTurn({
      query: trimmed,
      category: chosenCat,
      farmName: selectedFarm?.name,
      text: '',
    });

    const speechQueue =
      autoVoiceReply && isSpeechSynthesisSupported()
        ? createStreamingSpeechQueue(language, () => setSpeakingId(null))
        : null;

    try {
      const { platformContext, contextDigest } = selectRelevantAiContext({
        query: trimmed,
        category: chosenCat,
        language,
        farmerProfile,
        farms,
        selectedFarm,
        soilReports,
        seedInspections,
        weatherForecast,
        weatherAlerts,
        marketPrices,
        reminders,
        tasks,
        schemes,
        savedSchemes,
        schemeProfile,
        assistanceRequests,
        labReports,
      });

      const recentHistory = [...advisories]
        .slice(0, 2)
        .reverse()
        .map((a) => ({ query: a.query, aiResponse: a.aiResponse }));

      await onAskAi(
        {
          query: trimmed,
          farmId: selectedFarm?.id,
          farmName: selectedFarm?.name,
          cropInfo: selectedFarm
            ? (selectedFarm.crops?.length ? selectedFarm.crops : [selectedFarm.crop]).join(', ')
            : undefined,
          category: chosenCat,
          language,
          history: recentHistory,
          platformContext,
          contextDigest,
        },
        {
          signal: controller.signal,
          onDelta: (chunk, accumulated) => {
            setStreamingTurn((prev) =>
              prev ? { ...prev, text: accumulated } : prev
            );
            speechQueue?.pushDelta(chunk);
          },
        }
      );

      speechQueue?.finish();
      setStreamingTurn(null);
      setLastAttempt(null);
    } catch (err) {
      speechQueue?.cancel();
      if (err instanceof Error && err.name === 'AbortError') {
        setInput((prev) => prev || trimmed);
        setStreamingTurn(null);
      } else {
        setStreamingTurn(null);
        setInput((prev) => prev || trimmed);
        setErrorMsg(formatLocalizedError(err));
      }
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
      inFlightKeyRef.current = null;
      setBusy(false);
    }
  };

  const handleClearChat = async () => {
    if (!onClearAdvisories || advisories.length === 0 || clearing) return;
    setClearing(true);
    try {
      stopSpeaking();
      setSpeakingId(null);
      await onClearAdvisories();
    } catch (err) {
      setErrorMsg(formatLocalizedError(err));
    } finally {
      setClearing(false);
    }
  };

  const translateCategory = (cat: string) => aiCopy.categories[cat] ?? cat;
  const formatTimestamp = (item: AiAdvisoryRecord) => {
    if (item.createdAtText === 'Just now') return aiCopy.justNow;
    if (item.createdAtIso) {
      const locale = language === 'hi' ? 'hi-IN' : language === 'mr' ? 'mr-IN' : 'en-IN';
      return new Date(item.createdAtIso).toLocaleDateString(locale, {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      });
    }
    return item.createdAtText;
  };

  const ttsSupported = isSpeechSynthesisSupported();
  const openReminderCount = reminders.filter((r) => !r.completed && !r.cancelled).length;
  const contextSummaryText =
    language === 'hi'
      ? `जुड़ा डेटा: ${farms.length} खेत · ${soilReports.length} मिट्टी रिपोर्ट · ${seedInspections.length} बीज · ${openReminderCount} कार्य · ${marketPrices.length} मंडी भाव · ${schemes.length} योजनाएं`
      : language === 'mr'
      ? `जोडलेला डेटा: ${farms.length} शेते · ${soilReports.length} माती अहवाल · ${seedInspections.length} बियाणे · ${openReminderCount} कामे · ${marketPrices.length} बाजारभाव · ${schemes.length} योजना`
      : `Connected context: ${farms.length} farms · ${soilReports.length} soil reports · ${seedInspections.length} seeds · ${openReminderCount} open reminders · ${marketPrices.length} mandi rates · ${schemes.length} schemes`;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif-heading font-bold text-2xl text-[#14291B] tracking-tight">
            {aiCopy.title}
          </h1>
          <p className="text-sm text-[#4A6151] mt-0.5">{aiCopy.description}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {farms.length > 0 ? (
            <select
              aria-label={aiCopy.generalContext}
              value={selectedFarm?.id ?? ''}
              onChange={(e) => setSelectedFarmId(e.target.value)}
              className="px-3.5 py-2 text-xs font-medium bg-white border border-[#DDE3D5] rounded-xl text-[#14291B]"
            >
              {farms.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name} ({f.crop})
                </option>
              ))}
            </select>
          ) : (
            <span className="px-3.5 py-2 text-xs font-medium bg-white border border-[#DDE3D5] rounded-xl text-[#4A6151]">
              {aiCopy.generalContext}
            </span>
          )}

          <select
            aria-label={aiCopy.categories['Crop Care']}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3.5 py-2 text-xs font-medium bg-white border border-[#DDE3D5] rounded-xl text-[#14291B]"
          >
            {TOPIC_KEYS.map((key) => (
              <option key={key} value={key}>
                {translateCategory(key)}
              </option>
            ))}
          </select>

          {ttsSupported && (
            <button
              type="button"
              onClick={() => {
                if (autoVoiceReply) stopSpeaking();
                else preloadVoices();
                setAutoVoiceReply((prev) => !prev);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border transition-colors cursor-pointer ${
                autoVoiceReply
                  ? 'bg-[#19733D] text-white border-[#19733D]'
                  : 'bg-white text-[#385040] border-[#DDE3D5] hover:border-[#19733D]'
              }`}
            >
              {autoVoiceReply ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span>{autoVoiceReply ? vrLabels.autoOn : vrLabels.autoOff}</span>
            </button>
          )}
        </div>
      </div>

      {/* Connected Non-PII Platform Context Bar */}
      <div className="px-4 py-2.5 rounded-xl bg-[#E7EDE0] border border-[#CFD9C4] text-xs font-medium text-[#14291B] flex items-center gap-2">
        <Database className="w-3.5 h-3.5 text-[#19733D] shrink-0" />
        <span className="tabular-nums">{contextSummaryText}</span>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#991B1B] flex flex-wrap items-center justify-between gap-2">
          <span>{errorMsg}</span>
          {lastAttempt && (
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleSubmitQuery(lastAttempt.question, lastAttempt.category)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-[#FECACA] text-[#991B1B] hover:bg-[#FEE2E2] font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>{aiCopy.retryBtn}</span>
            </button>
          )}
        </div>
      )}

      {listening && (
        <div className="p-3 rounded-xl bg-[#E3F1E8] border border-[#B8DEC6] text-xs font-semibold text-[#19733D] flex items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#19733D] animate-ping" />
            <span>
              {interimText
                ? `${vCopy.stopListeningBtn} "${interimText}"`
                : `${vCopy.stopListeningBtn} (${vCopy.speakHint})`}
            </span>
          </span>
          <button
            type="button"
            onClick={handleToggleVoice}
            className="text-xs font-bold px-2.5 py-1 rounded-lg bg-white border border-[#B8DEC6] text-[#14291B] cursor-pointer"
          >
            {vCopy.stopReadingBtn}
          </button>
        </div>
      )}

      {voiceError && (
        <div className="p-3 rounded-xl bg-[#FEF3C7] border border-[#FDE68A] text-xs font-medium text-[#92400E] flex items-center justify-between gap-2">
          <span>{voiceError}</span>
          <button
            type="button"
            onClick={() => setVoiceError(null)}
            className="text-xs font-bold px-2 py-0.5 rounded hover:bg-black/5 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Quick Prompts */}
        <div className="lg:col-span-4 space-y-3">
          <h2 className="text-xs font-semibold text-[#4A6151]">{aiCopy.quickPromptsHeading}</h2>
          {aiCopy.quickPrompts.map((item) => (
            <button
              key={item.category}
              type="button"
              disabled={busy}
              onClick={() => void handleSubmitQuery(item.question, item.category)}
              className="w-full text-left p-4 rounded-2xl bg-white border border-[#DDE3D5] hover:border-[#19733D] disabled:opacity-60 transition-colors cursor-pointer space-y-1.5 shadow-xs"
            >
              <p className="text-[11px] font-semibold text-[#19733D]">
                {translateCategory(item.category)}
              </p>
              <p className="text-sm font-medium text-[#14291B]">{item.question}</p>
            </button>
          ))}
        </div>

        {/* Saved & Live Streaming AI Conversation History */}
        <div className="lg:col-span-8 bg-white border border-[#DDE3D5] rounded-2xl flex flex-col h-[520px] shadow-xs">
          <div className="px-5 py-3.5 border-b border-[#EAEEE3] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <MessageSquareText className="w-4 h-4 text-[#19733D]" />
              <span className="text-sm font-semibold text-[#14291B] tabular-nums">
                {aiCopy.historyHeading} ({advisories.length})
              </span>
            </div>
            <div className="flex items-center gap-3">
              {advisories.length > 0 && onClearAdvisories && (
                <button
                  type="button"
                  disabled={clearing || busy}
                  onClick={() => void handleClearChat()}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#4A6151] hover:text-[#DC2626] disabled:opacity-50 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{clearing ? aiCopy.clearingBtn : aiCopy.clearChatBtn}</span>
                </button>
              )}
              <span className="text-xs text-[#4A6151]">
                {farmerProfile.fullName || t.dashboardExtras.farmerFallback}
              </span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {advisories.length === 0 && !streamingTurn ? (
              <div className="h-full flex flex-col items-center justify-center text-center px-4 space-y-2">
                <MessageSquareText className="w-8 h-8 text-[#19733D]" />
                <p className="text-sm font-medium text-[#14291B]">
                  {aiCopy.emptyGreetingPrefix}{' '}
                  {farmerProfile.fullName || t.dashboardExtras.farmerFallback} 🙏
                </p>
                <p className="text-xs text-[#4A6151] max-w-md">{aiCopy.emptyBody}</p>
              </div>
            ) : (
              [...advisories].reverse().map((item) => {
                const isSpeaking = speakingId === item.id;
                return (
                  <div key={item.id} className="space-y-2.5">
                    <div className="flex justify-end">
                      <div className="max-w-[85%] rounded-2xl px-4 py-2.5 text-sm bg-[#19733D] text-white">
                        <p>{item.query}</p>
                      </div>
                    </div>
                    <div className="flex justify-start">
                      <div className="max-w-[90%] rounded-2xl px-4 py-3 text-sm leading-relaxed bg-[#FFFDF0] border border-[#DDE3D5] text-[#14291B] space-y-1.5">
                        <p className="whitespace-pre-line">{item.aiResponse}</p>
                        <div className="flex flex-wrap items-center justify-between gap-3 text-[11px] text-[#4A6151] font-medium pt-0.5">
                          <span>
                            {translateCategory(item.category)}
                            {item.farmName ? ` · ${item.farmName}` : ''}
                            {` · ${formatTimestamp(item)}`}
                          </span>
                          <div className="flex items-center gap-2">
                            {ttsSupported && (
                              <button
                                type="button"
                                onClick={() => handleToggleSpeak(item)}
                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border text-[11px] font-semibold cursor-pointer ${
                                  isSpeaking
                                    ? 'bg-[#19733D] text-white border-[#19733D]'
                                    : 'bg-white text-[#19733D] border-[#CFD9C4] hover:border-[#19733D]'
                                }`}
                              >
                                {isSpeaking ? (
                                  <>
                                    <Square className="w-3 h-3" />
                                    <span>{vCopy.stopReadingBtn}</span>
                                  </>
                                ) : (
                                  <>
                                    <Volume2 className="w-3 h-3" />
                                    <span>{vCopy.readAloudBtn}</span>
                                  </>
                                )}
                              </button>
                            )}
                            {onDeleteAdvisory && (
                              <button
                                type="button"
                                onClick={() => void onDeleteAdvisory(item.id)}
                                aria-label={aiCopy.deleteAria}
                                className="text-[#4A6151] hover:text-[#DC2626] p-1 rounded cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}

            {/* Optimistic & Real-Time Streaming Turn */}
            {streamingTurn && (
              <div className="space-y-2.5">
                <div className="flex justify-end">
                  <div className="max-w-[85%] rounded-2xl px-4 py-2.5 text-sm bg-[#19733D] text-white">
                    <p>{streamingTurn.query}</p>
                  </div>
                </div>
                <div className="flex justify-start">
                  <div className="max-w-[90%] rounded-2xl px-4 py-3 text-sm leading-relaxed bg-[#FFFDF0] border border-[#DDE3D5] text-[#14291B]">
                    {streamingTurn.text ? (
                      <p className="whitespace-pre-line">
                        {streamingTurn.text}
                        <span className="inline-block w-1.5 h-4 ml-1 align-middle bg-[#19733D] animate-pulse" />
                      </p>
                    ) : (
                      <span className="inline-flex items-center gap-2 text-xs text-[#4A6151]">
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-[#19733D]" />
                        <span>{aiCopy.loadingText}</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div ref={threadEndRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSubmitQuery(input);
            }}
            className="p-4 border-t border-[#EAEEE3] flex items-center gap-2"
          >
            <button
              type="button"
              disabled={busy}
              onClick={handleToggleVoice}
              aria-label={listening ? vCopy.stopReadingBtn : vCopy.askByVoiceBtn}
              title={listening ? vCopy.stopReadingBtn : vCopy.askByVoiceBtn}
              className={`w-10 h-10 shrink-0 flex items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                listening
                  ? 'bg-[#B91C1C] text-white border-[#B91C1C] animate-pulse'
                  : 'bg-[#E7EDE0] text-[#19733D] border-[#CFD9C4] hover:bg-[#D8E2CE]'
              }`}
            >
              {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>
            <input
              type="text"
              disabled={busy}
              placeholder={aiCopy.inputPlaceholder}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1 px-4 py-2.5 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl focus:outline-none focus:border-[#19733D]"
            />
            {busy ? (
              <button
                type="button"
                onClick={handleStopGenerating}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-[#991B1B] bg-[#FEE2E2] hover:bg-[#FECACA] rounded-xl transition-colors cursor-pointer shrink-0"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>{vrLabels.stopGen}</span>
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white bg-[#19733D] hover:bg-[#145A30] disabled:opacity-60 rounded-xl transition-colors cursor-pointer shrink-0"
              >
                <span>{aiCopy.askBtn}</span>
                <Send className="w-4 h-4" />
              </button>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};
