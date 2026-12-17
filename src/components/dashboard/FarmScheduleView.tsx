import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Ban,
  Bell,
  Calendar as CalendarIcon,
  CheckCircle2,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Clock,
  Edit3,
  MessageSquare,
  Plus,
  RefreshCw,
  Send,
  ShieldAlert,
  ShieldCheck,
  Square,
  Trash2,
} from 'lucide-react';
import {
  FarmPlot,
  FarmReminder,
  FarmerProfile,
  LanguageCode,
  ReminderSmsStatus,
  SmsDeliveryLog,
  SmsGatewayInfo,
  TaskCategory,
} from '../../types/krishi';
import { MODULE_TRANSLATIONS } from '../../data/moduleTranslations';

interface FarmScheduleViewProps {
  reminders: FarmReminder[];
  logs: SmsDeliveryLog[];
  farms: FarmPlot[];
  farmerProfile: FarmerProfile;
  language: LanguageCode;
  smsGateway: SmsGatewayInfo | null;
  nowIst: { dateIso: string; time24: string; formatted: string } | null;
  onSaveReminder: (input: {
    id?: string;
    linkedTaskId?: string;
    farmerName: string;
    farmId: string;
    farmName: string;
    cropName: string;
    taskTitle: string;
    description: string;
    category: TaskCategory;
    reminderDate: string;
    reminderTime: string;
    smsEnabled: boolean;
    smsConsent: boolean;
    language: LanguageCode;
    alarmEnabled?: boolean;
    alarmMinutesBefore?: number;
    completed?: boolean;
    cancelled?: boolean;
  }) => Promise<void>;
  onToggleCompleted: (reminder: FarmReminder, nextCompleted: boolean) => Promise<void>;
  onCancelReminder: (reminder: FarmReminder) => Promise<void>;
  onDeleteReminder: (reminder: FarmReminder) => Promise<void>;
  onSendTestSms: (params: {
    language: LanguageCode;
    farmName?: string;
    cropName?: string;
    taskTitle?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  onSyncStatus: () => Promise<void>;
  onOpenFarms: () => void;
  onOpenProfile: () => void;
}

const CATEGORIES: TaskCategory[] = [
  'Fertilizer',
  'Irrigation',
  'Pesticide',
  'Sowing',
  'Harvesting',
  'Soil Testing',
  'Crop Inspection',
  'Other',
];

const WEEKDAYS_BY_LANG: Record<LanguageCode, string[]> = {
  en: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'],
  hi: ['सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि', 'रवि'],
  mr: ['सोम', 'मंगळ', 'बुध', 'गुरू', 'शुक्र', 'शनि', 'रवि'],
};

const FILTER_TABS_BY_LANG: Record<
  LanguageCode,
  Record<'All' | 'Upcoming' | 'Overdue' | 'Completed' | 'Cancelled', string>
> = {
  en: {
    All: 'All',
    Upcoming: 'Upcoming',
    Overdue: 'Overdue',
    Completed: 'Completed',
    Cancelled: 'Cancelled',
  },
  hi: {
    All: 'सभी',
    Upcoming: 'आगामी',
    Overdue: 'लंबित',
    Completed: 'पूर्ण',
    Cancelled: 'रद्द',
  },
  mr: {
    All: 'सर्व',
    Upcoming: 'आगामी',
    Overdue: 'थकित',
    Completed: 'पूर्ण',
    Cancelled: 'रद्द',
  },
};

function toTime24Input(rawTime: string): string {
  const m12 = (rawTime || '').trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (m12) {
    let h = Number(m12[1]);
    const min = m12[2];
    const p = m12[3].toUpperCase();
    if (p === 'PM' && h < 12) h += 12;
    if (p === 'AM' && h === 12) h = 0;
    return `${String(h).padStart(2, '0')}:${min}`;
  }
  const m24 = (rawTime || '').trim().match(/^(\d{1,2}):(\d{2})$/);
  if (m24) {
    return `${String(Number(m24[1])).padStart(2, '0')}:${m24[2]}`;
  }
  return '07:30';
}

function formatDisplay12From24(time24: string): string {
  const [hh, mm] = (time24 || '07:30').split(':').map((n) => Number(n));
  const h = Number.isFinite(hh) ? hh : 7;
  const m = Number.isFinite(mm) ? mm : 30;
  const period = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${period}`;
}

export const FarmScheduleView: React.FC<FarmScheduleViewProps> = ({
  reminders,
  logs,
  farms,
  farmerProfile,
  language,
  smsGateway,
  nowIst,
  onSaveReminder,
  onToggleCompleted,
  onCancelReminder,
  onDeleteReminder,
  onSendTestSms,
  onSyncStatus,
  onOpenFarms,
  onOpenProfile,
}) => {
  const s = MODULE_TRANSLATIONS[language].schedule;
  const locale = language === 'hi' ? 'hi-IN' : language === 'mr' ? 'mr-IN' : 'en-IN';
  const todayIso = nowIst?.dateIso || new Date().toISOString().slice(0, 10);
  const now = new Date();

  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [selectedIsoDate, setSelectedIsoDate] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<'All' | TaskCategory>('All');
  const [statusFilter, setStatusFilter] = useState<
    'All' | 'Upcoming' | 'Overdue' | 'Completed' | 'Cancelled'
  >('All');
  const [showLogs, setShowLogs] = useState(false);

  const [formMode, setFormMode] = useState<'none' | 'create' | 'edit'>('none');
  const [editingReminder, setEditingReminder] = useState<FarmReminder | null>(null);
  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [sendingTest, setSendingTest] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [taskTitle, setTaskTitle] = useState('');
  const [description, setDescription] = useState('');
  const [farmId, setFarmId] = useState(farms[0]?.id ?? '');
  const [cropName, setCropName] = useState(farms[0]?.crop ?? '');
  const [category, setCategory] = useState<TaskCategory>('Fertilizer');
  const [reminderDate, setReminderDate] = useState(todayIso);
  const [reminderTime24, setReminderTime24] = useState('07:30');
  const [smsEnabled, setSmsEnabled] = useState(true);
  const [smsConsent, setSmsConsent] = useState(Boolean(farmerProfile.smsConsent));
  const [alarmEnabled, setAlarmEnabled] = useState(true);
  const [alarmMinutesBefore, setAlarmMinutesBefore] = useState<number>(15);

  const selectedFarm = useMemo(
    () => farms.find((f) => f.id === farmId) ?? farms[0] ?? null,
    [farms, farmId]
  );

  const cropChoices = useMemo(() => {
    if (!selectedFarm) return [];
    const list = [selectedFarm.crop, ...(selectedFarm.crops ?? [])]
      .map((c) => c.trim())
      .filter(Boolean);
    return Array.from(new Set(list));
  }, [selectedFarm]);

  const monthInfo = useMemo(() => {
    const first = new Date(viewYear, viewMonth, 1);
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const startWeekday = (first.getDay() + 6) % 7;
    const label = first.toLocaleDateString(locale, { month: 'long', year: 'numeric' });
    return { daysInMonth, startWeekday, label };
  }, [viewYear, viewMonth, locale]);

  const toIso = (dayNum: number) =>
    `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;

  const shiftMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
    setSelectedIsoDate(null);
  };

  const openCreateForm = () => {
    const defaultFarm = farms[0];
    setFormMode('create');
    setEditingReminder(null);
    setTaskTitle('');
    setDescription('');
    setFarmId(defaultFarm?.id ?? '');
    setCropName(defaultFarm?.crop ?? '');
    setCategory('Fertilizer');
    setReminderDate(selectedIsoDate || todayIso);
    setReminderTime24('07:30');
    setSmsEnabled(true);
    setSmsConsent(Boolean(farmerProfile.smsConsent));
    setAlarmEnabled(true);
    setAlarmMinutesBefore(15);
    setErrorMsg(null);
    setStatusNotice(null);
  };

  const openEditForm = (rem: FarmReminder) => {
    setFormMode('edit');
    setEditingReminder(rem);
    setTaskTitle(rem.taskTitle);
    setDescription(rem.description);
    setFarmId(rem.farmId);
    setCropName(rem.cropName || '');
    setCategory(rem.category);
    setReminderDate(rem.reminderDate);
    setReminderTime24(toTime24Input(rem.reminderTime));
    setSmsEnabled(rem.smsEnabled);
    setSmsConsent(rem.smsConsent || Boolean(farmerProfile.smsConsent));
    setAlarmEnabled(Boolean(rem.alarmEnabled));
    setAlarmMinutesBefore(typeof rem.alarmMinutesBefore === 'number' ? rem.alarmMinutesBefore : 15);
    setErrorMsg(null);
    setStatusNotice(null);
  };

  const handleFarmChange = (nextFarmId: string) => {
    setFarmId(nextFarmId);
    const target = farms.find((f) => f.id === nextFarmId);
    if (target) {
      setCropName(target.crop || target.crops?.[0] || '');
    }
  };

  const smsPreviewText = useMemo(() => {
    const fName = farmerProfile.fullName || (language === 'hi' ? 'किसान' : language === 'mr' ? 'शेतकरी' : 'Farmer');
    const plotName = selectedFarm?.name || (language === 'hi' ? 'खेत' : language === 'mr' ? 'शेत' : 'Farm');
    const cLabel = cropName.trim() ? ` (${cropName.trim()})` : '';
    const tLabel = taskTitle.trim() || s.categories[category] || category;
    const dispTime = formatDisplay12From24(reminderTime24);
    if (language === 'hi') {
      return `नमस्ते ${fName}, आज आपके खेत ${plotName} में ${tLabel}${cLabel} का रिमाइंडर है (${dispTime} IST)। कृषि मित्र AI।`;
    }
    if (language === 'mr') {
      return `नमस्कार ${fName}, आज तुमच्या ${plotName} शेतात ${tLabel}${cLabel} ची आठवण आहे (${dispTime} IST). कृषी मित्र AI.`;
    }
    return `Namaste ${fName}, today you have a reminder for ${tLabel}${cLabel} on your farm ${plotName} (${dispTime} IST). Krishi Mitra AI.`;
  }, [farmerProfile.fullName, selectedFarm, cropName, taskTitle, category, reminderTime24, language, s.categories]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetFarm = selectedFarm;
    if (!targetFarm) {
      setErrorMsg(s.addFarmPrompt);
      return;
    }
    if (!taskTitle.trim()) {
      setErrorMsg(
        language === 'hi'
          ? 'कृपया कार्य का शीर्षक दर्ज करें।'
          : language === 'mr'
          ? 'कृपया कामाचे शीर्षक लिहा.'
          : 'Please enter a reminder task title.'
      );
      return;
    }
    if (smsEnabled && !farmerProfile.mobileNumber.trim()) {
      setErrorMsg(
        language === 'hi'
          ? 'आपकी प्रोफ़ाइल में पंजीकृत मोबाइल नंबर नहीं है। कृपया पहले प्रोफ़ाइल में मोबाइल नंबर जोड़ें या एसएमएस बंद करें।'
          : language === 'mr'
          ? 'तुमच्या प्रोफाइलमध्ये नोंदणीकृत मोबाइल क्रमांक नाही. कृपया आधी प्रोफाइलमध्ये क्रमांक जोडा किंवा एसएमएस बंद करा.'
          : 'No registered mobile number found in your profile. Add and save your mobile number first, or disable SMS.'
      );
      return;
    }
    if (smsEnabled && !smsConsent) {
      setErrorMsg(
        language === 'hi'
          ? 'स्वचालित एसएमएस के लिए कृपया सहमति बॉक्स चुनें।'
          : language === 'mr'
          ? 'स्वयंचलित एसएमएससाठी कृपया संमती बॉक्स निवडा.'
          : 'Please check the explicit SMS notification consent box to schedule automatic SMS.'
      );
      return;
    }

    setSaving(true);
    setErrorMsg(null);
    setStatusNotice(null);
    try {
      await onSaveReminder({
        ...(editingReminder ? { id: editingReminder.id, linkedTaskId: editingReminder.linkedTaskId } : {}),
        farmerName: farmerProfile.fullName || 'Farmer',
        farmId: targetFarm.id,
        farmName: targetFarm.name,
        cropName: cropName.trim(),
        taskTitle: taskTitle.trim(),
        description: description.trim(),
        category,
        reminderDate,
        reminderTime: formatDisplay12From24(reminderTime24),
        smsEnabled,
        smsConsent,
        language,
        alarmEnabled,
        alarmMinutesBefore,
        completed: editingReminder?.completed ?? false,
        cancelled: false,
      });
      setFormMode('none');
      setEditingReminder(null);
      setStatusNotice(
        smsEnabled
          ? `${MODULE_TRANSLATIONS[language].toasts.reminderSaved} (${farmerProfile.mobileNumber})`
          : MODULE_TRANSLATIONS[language].toasts.reminderSaved
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : MODULE_TRANSLATIONS[language].toasts.actionFailed);
    } finally {
      setSaving(false);
    }
  };

  const handleTestSms = async () => {
    setSendingTest(true);
    setErrorMsg(null);
    setStatusNotice(null);
    try {
      const targetFarm = selectedFarm ?? farms[0];
      const res = await onSendTestSms({
        language,
        farmName: targetFarm?.name || 'My Farm',
        cropName: cropName.trim() || targetFarm?.crop || '',
        taskTitle: taskTitle.trim() || s.sendTestSmsBtn,
      });
      if (res.ok) {
        setStatusNotice(`${MODULE_TRANSLATIONS[language].toasts.testSmsSent} (${farmerProfile.mobileNumber})`);
      } else {
        setErrorMsg(res.error || MODULE_TRANSLATIONS[language].toasts.testSmsFailed);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : MODULE_TRANSLATIONS[language].toasts.testSmsFailed);
    } finally {
      setSendingTest(false);
    }
  };

  const handleSync = async () => {
    setSyncing(true);
    setErrorMsg(null);
    try {
      await onSyncStatus();
      setStatusNotice(
        language === 'hi'
          ? 'शेड्यूलर स्थिति और एसएमएस लॉग सर्वर से सिंक हो गए।'
          : language === 'mr'
          ? 'वेळापत्रक स्थिती व एसएमएस लॉग सर्व्हरशी समक्रमित झाले.'
          : 'Scheduler status & SMS delivery logs synchronized with server.'
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : MODULE_TRANSLATIONS[language].toasts.actionFailed);
    } finally {
      setSyncing(false);
    }
  };

  const filteredReminders = reminders.filter((rem) => {
    const matchesCat = categoryFilter === 'All' || rem.category === categoryFilter;
    const matchesDate = selectedIsoDate === null || rem.reminderDate === selectedIsoDate;
    const matchesStatus =
      statusFilter === 'All'
        ? true
        : statusFilter === 'Cancelled'
        ? rem.cancelled
        : statusFilter === 'Completed'
        ? rem.completed && !rem.cancelled
        : statusFilter === 'Overdue'
        ? !rem.completed && !rem.cancelled && rem.reminderDate < todayIso
        : !rem.completed && !rem.cancelled && rem.reminderDate >= todayIso;
    return matchesCat && matchesDate && matchesStatus;
  });

  const overdueCount = reminders.filter(
    (r) => !r.completed && !r.cancelled && r.reminderDate < todayIso
  ).length;

  const statusBadgeClass = (status: ReminderSmsStatus): string => {
    if (status === 'sent') return 'bg-[#E3F1E8] text-[#19733D] border-[#B8DEC6]';
    if (status === 'scheduled' || status === 'sending')
      return 'bg-[#E7EDE0] text-[#14291B] border-[#CFD9C4]';
    if (status === 'retrying') return 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]';
    if (status === 'failed' || status === 'expired')
      return 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]';
    return 'bg-[#F3F4F6] text-[#4B5563] border-[#E5E7EB]';
  };

  const filterLabels = FILTER_TABS_BY_LANG[language];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif-heading font-bold text-2xl text-[#14291B] tracking-tight">
            {s.title}
          </h1>
          <p className="text-sm text-[#4A6151] mt-0.5 flex flex-wrap items-center gap-2">
            <span>{s.subtitle}</span>
            {nowIst && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#19733D] bg-[#E7EDE0] px-2 py-0.5 rounded-lg tabular-nums">
                <Clock className="w-3 h-3" />
                {s.istTimeLabel}: {nowIst.formatted}
              </span>
            )}
          </p>
        </div>

        {farms.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 self-start">
            <button
              type="button"
              disabled={syncing}
              onClick={() => void handleSync()}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#14291B] bg-white border border-[#DDE3D5] hover:border-[#19733D] rounded-xl cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
              <span>{syncing ? s.syncingBtn : s.syncStatusBtn}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowLogs((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border cursor-pointer ${
                showLogs
                  ? 'bg-[#E7EDE0] border-[#19733D] text-[#14291B]'
                  : 'bg-white border-[#DDE3D5] text-[#14291B] hover:border-[#19733D]'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5 text-[#19733D]" />
              <span>
                {s.logsTab} ({logs.length})
              </span>
            </button>
            <button
              type="button"
              onClick={() => (formMode === 'none' ? openCreateForm() : setFormMode('none'))}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#19733D] hover:bg-[#145A30] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{formMode !== 'none' ? s.closeFormBtn : s.newReminderBtn}</span>
            </button>
          </div>
        )}
      </div>

      {/* SMS Gateway & Registered Mobile Banner */}
      <div className="bg-white border border-[#DDE3D5] rounded-2xl p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          {smsGateway?.configured ? (
            <ShieldCheck className="w-5 h-5 text-[#19733D] shrink-0 mt-0.5" />
          ) : (
            <ShieldAlert className="w-5 h-5 text-[#B45309] shrink-0 mt-0.5" />
          )}
          <div className="space-y-0.5 text-xs">
            <p className="font-semibold text-[#14291B]">
              {smsGateway?.configured ? s.smsGatewayReady : s.smsGatewayMissing}
              {' · '}
              {s.registeredMobileLabel}:{' '}
              <span className="tabular-nums text-[#19733D]">
                {farmerProfile.mobileNumber || s.mobileNotVerified}
              </span>
            </p>
            <p className="text-[#4A6151]">
              {smsGateway?.configured
                ? language === 'hi'
                  ? 'सर्वर शेड्यूलर ब्राउज़र बंद होने पर भी Asia/Kolkata समय पर देय एसएमएस जांचता है।'
                  : language === 'mr'
                  ? 'ब्राउझर बंद असतानाही सर्व्हर शेड्युलर Asia/Kolkata वेळेनुसार देय एसएमएस तपासतो.'
                  : 'Server scheduler checks due reminders automatically every 30s in Asia/Kolkata even when the browser is closed.'
                : `${
                    language === 'hi'
                      ? 'सर्वर पर कॉन्फ़िगरेशन बाकी है:'
                      : language === 'mr'
                      ? 'सर्व्हरवर सेटअप बाकी आहे:'
                      : 'Missing in server configuration:'
                  } ${
                    smsGateway?.missingFields.join(', ') || 'SMS_API_KEY, SMS_SENDER_ID, SMS_TEMPLATE_ID'
                  }`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!farmerProfile.mobileNumber && (
            <button
              type="button"
              onClick={onOpenProfile}
              className="px-3 py-1.5 text-xs font-semibold text-[#19733D] bg-[#E7EDE0] hover:bg-[#D8E2CE] rounded-xl cursor-pointer"
            >
              {s.manageMobileBtn}
            </button>
          )}
          <button
            type="button"
            disabled={sendingTest || !farmerProfile.mobileNumber || !farmerProfile.smsConsent}
            onClick={() => void handleTestSms()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#19733D] hover:bg-[#145A30] disabled:opacity-50 rounded-xl cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{sendingTest ? s.sendingTestBtn : s.sendTestSmsBtn}</span>
          </button>
        </div>
      </div>

      {statusNotice && (
        <div className="p-3.5 rounded-xl bg-[#E7EDE0] border border-[#CFD9C4] text-xs font-medium text-[#14291B] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#19733D] shrink-0" />
          <span>{statusNotice}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#991B1B] flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-[#DC2626] shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {farms.length === 0 ? (
        <div className="bg-white border border-[#DDE3D5] rounded-2xl p-8 text-center shadow-xs space-y-3">
          <CalendarIcon className="w-8 h-8 text-[#19733D] mx-auto" />
          <p className="text-sm text-[#4A6151] max-w-md mx-auto">{s.addFarmPrompt}</p>
          <button
            type="button"
            onClick={onOpenFarms}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-[#19733D] hover:bg-[#145A30] rounded-xl cursor-pointer"
          >
            {s.goToFarmsBtn}
          </button>
        </div>
      ) : (
        <>
          {formMode !== 'none' && (
            <form
              onSubmit={handleSubmit}
              className="bg-white border border-[#DDE3D5] rounded-2xl p-5 space-y-4 shadow-xs"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-serif-heading font-semibold text-lg text-[#14291B]">
                  {formMode === 'edit' ? s.formTitleEdit : s.formTitleNew}
                </h2>
                <span className="text-[11px] font-semibold text-[#19733D] bg-[#E7EDE0] px-2.5 py-1 rounded-lg">
                  Asia/Kolkata (IST)
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#14291B] mb-1">
                    {s.taskTitleLabel}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={s.taskTitlePlaceholder}
                    value={taskTitle}
                    onChange={(e) => setTaskTitle(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl focus:outline-none focus:border-[#19733D]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#14291B] mb-1">
                    {s.farmLabel}
                  </label>
                  <select
                    value={farmId}
                    onChange={(e) => handleFarmChange(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                  >
                    {farms.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#14291B] mb-1">
                    {s.cropLabel}
                  </label>
                  {cropChoices.length > 0 ? (
                    <div className="space-y-1.5">
                      <select
                        value={cropChoices.includes(cropName) ? cropName : '__custom__'}
                        onChange={(e) => {
                          if (e.target.value === '__custom__') setCropName('');
                          else setCropName(e.target.value);
                        }}
                        className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                      >
                        {cropChoices.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                        <option value="__custom__">
                          {language === 'hi'
                            ? 'अन्य फसल...'
                            : language === 'mr'
                            ? 'इतर पीक...'
                            : 'Other crop...'}
                        </option>
                      </select>
                      {!cropChoices.includes(cropName) && (
                        <input
                          type="text"
                          placeholder={s.cropPlaceholder}
                          value={cropName}
                          onChange={(e) => setCropName(e.target.value)}
                          className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                        />
                      )}
                    </div>
                  ) : (
                    <input
                      type="text"
                      placeholder={s.cropPlaceholder}
                      value={cropName}
                      onChange={(e) => setCropName(e.target.value)}
                      className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                    />
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#14291B] mb-1">
                    {s.categoryLabel}
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as TaskCategory)}
                    className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {s.categories[cat] ?? cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#14291B] mb-1">
                    {s.dateLabel}
                  </label>
                  <input
                    type="date"
                    required
                    value={reminderDate}
                    onChange={(e) => setReminderDate(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm tabular-nums bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#14291B] mb-1">
                    {s.timeLabel}
                  </label>
                  <input
                    type="time"
                    required
                    value={reminderTime24}
                    onChange={(e) => setReminderTime24(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm tabular-nums bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#14291B] mb-1">
                    {s.descLabel}
                  </label>
                  <input
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder={s.descPlaceholder}
                    className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-semibold text-[#14291B]">
                      {s.registeredMobileLabel}
                    </label>
                    <button
                      type="button"
                      onClick={onOpenProfile}
                      className="text-[11px] font-semibold text-[#19733D] hover:underline cursor-pointer"
                    >
                      {s.manageMobileBtn}
                    </button>
                  </div>
                  <input
                    type="text"
                    readOnly
                    value={farmerProfile.mobileNumber || s.mobileNotVerified}
                    className="w-full px-3.5 py-2 text-sm bg-[#F4F6EE] text-[#385040] border border-[#DDE3D5] rounded-xl cursor-not-allowed"
                  />
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#FFFDF0] border border-[#DDE3D5] space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#14291B] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={smsEnabled}
                      onChange={(e) => setSmsEnabled(e.target.checked)}
                      className="w-4 h-4 accent-[#19733D]"
                    />
                    <Bell className="w-3.5 h-3.5 text-[#19733D]" />
                    <span>{s.smsToggleLabel}</span>
                  </label>
                  <span className="text-[11px] text-[#4A6151]">
                    {s.langLabel}: <strong>{language.toUpperCase()}</strong>
                  </span>
                </div>

                {smsEnabled && (
                  <>
                    <label className="inline-flex items-start gap-2 text-xs text-[#14291B] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={smsConsent}
                        onChange={(e) => setSmsConsent(e.target.checked)}
                        className="w-4 h-4 mt-0.5 accent-[#19733D]"
                      />
                      <span>
                        {s.smsConsentLabel} ({farmerProfile.mobileNumber || s.mobileNotVerified})
                      </span>
                    </label>

                    <div className="p-2.5 rounded-lg bg-white border border-[#EAEEE3] text-xs text-[#385040]">
                      {smsPreviewText}
                    </div>
                  </>
                )}
              </div>

              <div className="p-3.5 rounded-xl bg-[#FFFDF0] border border-[#DDE3D5] space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#14291B] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={alarmEnabled}
                      onChange={(e) => setAlarmEnabled(e.target.checked)}
                      className="w-4 h-4 accent-[#19733D]"
                    />
                    <Clock className="w-3.5 h-3.5 text-[#19733D]" />
                    <span>
                      {language === 'hi'
                        ? 'इन-ऐप फार्म अलार्म (IST ध्वनि अलर्ट)'
                        : language === 'mr'
                        ? 'इन-अॅप शेत अलार्म (IST ध्वनी इशारा)'
                        : 'Enable In-App Farm Alarm (IST Chime)'}
                    </span>
                  </label>
                  {alarmEnabled && (
                    <select
                      value={alarmMinutesBefore}
                      onChange={(e) => setAlarmMinutesBefore(Number(e.target.value))}
                      className="px-2.5 py-1 text-xs bg-white border border-[#DDE3D5] rounded-lg"
                    >
                      <option value={0}>
                        {language === 'hi'
                          ? 'निर्धारित समय पर'
                          : language === 'mr'
                          ? 'नियोजित वेळेवर'
                          : 'At exact scheduled time'}
                      </option>
                      <option value={15}>
                        {language === 'hi'
                          ? '15 मिनट पहले'
                          : language === 'mr'
                          ? '१५ मिनिटे आधी'
                          : '15 minutes before'}
                      </option>
                      <option value={30}>
                        {language === 'hi'
                          ? '30 मिनट पहले'
                          : language === 'mr'
                          ? '३० मिनिटे आधी'
                          : '30 minutes before'}
                      </option>
                      <option value={60}>
                        {language === 'hi'
                          ? '1 घंटे पहले'
                          : language === 'mr'
                          ? '१ तास आधी'
                          : '1 hour before'}
                      </option>
                    </select>
                  )}
                </div>
                <p className="text-[11px] text-[#4A6151]">
                  {language === 'hi'
                    ? 'जब ऐप खुला होता है तो इन-ऐप अलार्म ध्वनि और पॉप-अप देता है; बैकग्राउंड अलर्ट के लिए ऊपर IST एसएमएस चालू रखें।'
                    : language === 'mr'
                    ? 'अॅप उघडे असताना इन-अॅप अलार्म आवाज व सूचना देतो; पार्श्वभूमीवरील अलर्टसाठी वर IST एसएमएस सुरू ठेवा.'
                    : 'In-app alarms ring while Krishi Mitra AI is open; keep IST SMS enabled above for background alerts.'}
                </p>
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setFormMode('none')}
                  className="px-4 py-2 text-sm text-[#4A6151] cursor-pointer"
                >
                  {s.closeFormBtn}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 text-sm font-semibold text-white bg-[#19733D] hover:bg-[#145A30] disabled:opacity-60 rounded-xl cursor-pointer"
                >
                  {saving
                    ? s.savingBtn
                    : formMode === 'edit'
                    ? s.updateReminderBtn
                    : s.saveReminderBtn}
                </button>
              </div>
            </form>
          )}

          {showLogs && (
            <div className="bg-white border border-[#DDE3D5] rounded-2xl p-5 space-y-3 shadow-xs">
              <div className="flex items-center justify-between">
                <h2 className="font-serif-heading font-semibold text-base text-[#14291B]">
                  {s.logsTab} ({logs.length})
                </h2>
                <button
                  type="button"
                  onClick={() => setShowLogs(false)}
                  className="text-xs font-semibold text-[#19733D] hover:underline cursor-pointer"
                >
                  {s.closeFormBtn}
                </button>
              </div>

              {logs.length === 0 ? (
                <p className="text-xs text-[#4A6151] py-4 text-center">{s.noLogs}</p>
              ) : (
                <div className="divide-y divide-[#EAEEE3] max-h-80 overflow-y-auto">
                  {logs.map((log) => (
                    <div key={log.id} className="py-3 text-xs space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2 py-0.5 rounded-md font-semibold border text-[10px] uppercase ${
                              log.status === 'sent'
                                ? 'bg-[#E3F1E8] text-[#19733D] border-[#B8DEC6]'
                                : log.status === 'retrying'
                                ? 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]'
                                : 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]'
                            }`}
                          >
                            {log.status} · HTTP {log.httpStatus}
                          </span>
                          <span className="font-semibold text-[#14291B] tabular-nums">
                            {log.mobileNumber}
                          </span>
                          <span className="text-[#4A6151]">
                            {log.provider} · {log.language.toUpperCase()} · {s.attemptLabel} #
                            {log.attemptNumber}
                          </span>
                        </div>
                        <span className="text-[11px] text-[#4A6151] tabular-nums">
                          {new Date(log.attemptedAt).toLocaleString(locale, {
                            timeZone: 'Asia/Kolkata',
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          })}{' '}
                          IST
                        </span>
                      </div>
                      <p className="text-[#385040] bg-[#FFFDF0] px-2.5 py-1.5 rounded-lg border border-[#EAEEE3]">
                        {log.messageText}
                      </p>
                      {log.errorMessage && (
                        <p className="text-[#991B1B]">{log.errorMessage}</p>
                      )}
                      {log.providerMessageId && (
                        <p className="text-[#19733D]">ID: {log.providerMessageId}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Monthly Calendar */}
            <div className="lg:col-span-5 bg-white border border-[#DDE3D5] rounded-2xl p-5 space-y-4 shadow-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CalendarIcon className="w-4 h-4 text-[#19733D]" />
                  <h2 className="font-serif-heading font-semibold text-base text-[#14291B]">
                    {monthInfo.label}
                  </h2>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label={language === 'hi' ? 'पिछला महीना' : language === 'mr' ? 'मागील महिना' : 'Previous month'}
                    onClick={() => shiftMonth(-1)}
                    className="p-1.5 rounded-lg hover:bg-[#E7EDE0] text-[#14291B] cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    aria-label={language === 'hi' ? 'अगला महीना' : language === 'mr' ? 'पुढील महिना' : 'Next month'}
                    onClick={() => shiftMonth(1)}
                    className="p-1.5 rounded-lg hover:bg-[#E7EDE0] text-[#14291B] cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-[#4A6151]">
                {WEEKDAYS_BY_LANG[language].map((d) => (
                  <span key={d} className="py-1">
                    {d}
                  </span>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1.5">
                {Array.from({ length: monthInfo.startWeekday }).map((_, idx) => (
                  <div key={`pad-${idx}`} className="h-11" />
                ))}
                {Array.from({ length: monthInfo.daysInMonth }, (_, i) => i + 1).map((dayNum) => {
                  const iso = toIso(dayNum);
                  const dayItems = reminders.filter((r) => r.reminderDate === iso && !r.cancelled);
                  const isSelected = selectedIsoDate === iso;
                  const isToday = iso === todayIso;

                  return (
                    <button
                      key={iso}
                      type="button"
                      onClick={() => setSelectedIsoDate(isSelected ? null : iso)}
                      className={`h-11 rounded-xl border text-xs tabular-nums flex flex-col items-center justify-center transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#19733D] text-white border-[#19733D]'
                          : isToday
                          ? 'bg-[#E7EDE0] text-[#14291B] border-[#19733D] font-bold'
                          : 'bg-[#FFFDF0] text-[#14291B] border-[#DDE3D5] hover:border-[#19733D]'
                      }`}
                    >
                      <span>{dayNum}</span>
                      {dayItems.length > 0 && (
                        <span
                          className={`text-[9px] leading-none mt-0.5 ${
                            isSelected ? 'text-white/90' : 'text-[#19733D]'
                          }`}
                        >
                          {dayItems.length}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedIsoDate && (
                <button
                  type="button"
                  onClick={() => setSelectedIsoDate(null)}
                  className="text-xs font-semibold text-[#19733D] hover:underline cursor-pointer"
                >
                  {filterLabels.All}
                </button>
              )}
            </div>

            {/* Reminders List */}
            <div className="lg:col-span-7 bg-white border border-[#DDE3D5] rounded-2xl p-5 space-y-4 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-serif-heading font-semibold text-base text-[#14291B]">
                  {s.upcomingTab} ({filteredReminders.length})
                </h2>

                <div className="flex flex-wrap items-center gap-1 p-1 bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl text-xs">
                  {(['All', 'Upcoming', 'Overdue', 'Completed', 'Cancelled'] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setStatusFilter(tab)}
                      className={`px-2.5 py-1 rounded-lg font-medium cursor-pointer ${
                        statusFilter === tab
                          ? 'bg-[#19733D] text-white'
                          : 'text-[#385040] hover:bg-white'
                      }`}
                    >
                      {filterLabels[tab]}
                      {tab === 'Overdue' && overdueCount > 0 ? ` (${overdueCount})` : ''}
                    </button>
                  ))}
                </div>
              </div>

              {/* Category Filter */}
              <div className="flex flex-wrap gap-1.5">
                {(['All', ...CATEGORIES] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`px-2.5 py-1 text-xs rounded-lg border cursor-pointer ${
                      categoryFilter === cat
                        ? 'bg-[#E7EDE0] border-[#19733D] text-[#14291B] font-semibold'
                        : 'bg-white border-[#DDE3D5] text-[#4A6151]'
                    }`}
                  >
                    {cat === 'All' ? filterLabels.All : s.categories[cat] ?? cat}
                  </button>
                ))}
              </div>

              <div className="divide-y divide-[#EAEEE3]">
                {filteredReminders.length === 0 ? (
                  <div className="py-10 text-center space-y-2">
                    <p className="text-sm text-[#4A6151]">
                      {statusFilter === 'Completed' ? s.noCompleted : s.noUpcoming}
                    </p>
                    {(categoryFilter !== 'All' || statusFilter !== 'All' || selectedIsoDate) && (
                      <button
                        type="button"
                        onClick={() => {
                          setCategoryFilter('All');
                          setStatusFilter('All');
                          setSelectedIsoDate(null);
                        }}
                        className="text-xs font-semibold text-[#19733D] hover:underline cursor-pointer"
                      >
                        {filterLabels.All}
                      </button>
                    )}
                  </div>
                ) : (
                  filteredReminders.map((rem) => {
                    const isOverdue =
                      !rem.completed && !rem.cancelled && rem.reminderDate < todayIso;
                    return (
                      <div key={rem.id} className="py-3.5 flex items-start justify-between gap-3">
                        <button
                          type="button"
                          disabled={rem.cancelled}
                          onClick={() => void onToggleCompleted(rem, !rem.completed)}
                          className="flex items-start gap-3 text-left flex-1 cursor-pointer disabled:cursor-default"
                        >
                          {rem.completed ? (
                            <CheckSquare className="w-4 h-4 text-[#19733D] shrink-0 mt-0.5" />
                          ) : (
                            <Square className="w-4 h-4 text-[#4A6151] shrink-0 mt-0.5" />
                          )}
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <p
                                className={`text-sm font-medium ${
                                  rem.completed || rem.cancelled
                                    ? 'line-through text-[#4A6151]'
                                    : 'text-[#14291B]'
                                }`}
                              >
                                {rem.taskTitle}
                              </p>
                              <span
                                className={`px-2 py-0.5 text-[10px] font-semibold rounded-md border ${statusBadgeClass(
                                  rem.smsStatus
                                )}`}
                              >
                                {s.smsStatusLabels[rem.smsStatus] ?? rem.smsStatus}
                              </span>
                            </div>

                            <p className="text-xs text-[#4A6151]">
                              {rem.farmName}
                              {rem.cropName ? ` · ${rem.cropName}` : ''}
                              {rem.description ? ` · ${rem.description}` : ''}
                            </p>

                            <div className="flex flex-wrap items-center gap-2.5 text-[11px] tabular-nums">
                              <span
                                className={
                                  isOverdue ? 'text-[#DC2626] font-semibold' : 'text-[#4A6151]'
                                }
                              >
                                {rem.reminderDate} · {rem.reminderTime} IST
                                {isOverdue ? ` (${filterLabels.Overdue})` : ''}
                              </span>
                              <span className="text-[#19733D] font-semibold">
                                {s.categories[rem.category] ?? rem.category}
                              </span>
                              {rem.smsEnabled && rem.mobileNumber && (
                                <span className="text-[#4A6151]">
                                  SMS: {rem.mobileNumber} ({rem.language.toUpperCase()})
                                </span>
                              )}
                              {rem.alarmEnabled && !rem.cancelled && !rem.completed && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#E7EDE0] text-[#19733D] font-semibold">
                                  <Bell className="w-3 h-3" />
                                  {language === 'hi'
                                    ? rem.alarmMinutesBefore
                                      ? `अलार्म · ${rem.alarmMinutesBefore}मि पहले`
                                      : 'अलार्म · समय पर'
                                    : language === 'mr'
                                    ? rem.alarmMinutesBefore
                                      ? `अलार्म · ${rem.alarmMinutesBefore}मि आधी`
                                      : 'अलार्म · वेळेवर'
                                    : rem.alarmMinutesBefore
                                    ? `Alarm · ${rem.alarmMinutesBefore}m before`
                                    : 'Alarm · On time'}
                                </span>
                              )}
                            </div>

                            {rem.smsLastError && (
                              <p className="text-[11px] text-[#991B1B]">{rem.smsLastError}</p>
                            )}
                            {rem.smsSentAt && (
                              <p className="text-[11px] text-[#19733D]">
                                {s.smsStatusLabels.sent}:{' '}
                                {new Date(rem.smsSentAt).toLocaleString(locale, {
                                  timeZone: 'Asia/Kolkata',
                                  dateStyle: 'short',
                                  timeStyle: 'short',
                                })}{' '}
                                IST
                                {rem.smsProviderMessageId
                                  ? ` · ${rem.smsProviderMessageId}`
                                  : ''}
                              </p>
                            )}
                          </div>
                        </button>

                        <div className="flex items-center gap-1 shrink-0">
                          {!rem.cancelled && !rem.completed && (
                            <button
                              type="button"
                              aria-label={s.editBtn}
                              title={s.editBtn}
                              onClick={() => openEditForm(rem)}
                              className="p-1.5 rounded-lg text-[#4A6151] hover:bg-[#E7EDE0] hover:text-[#14291B] cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {!rem.cancelled && !rem.completed && rem.smsStatus !== 'sent' && (
                            <button
                              type="button"
                              aria-label={s.cancelSmsBtn}
                              title={s.cancelSmsBtn}
                              onClick={() => void onCancelReminder(rem)}
                              className="p-1.5 rounded-lg text-[#B45309] hover:bg-[#FEF3C7] cursor-pointer"
                            >
                              <Ban className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            type="button"
                            aria-label={s.deleteBtn}
                            title={s.deleteBtn}
                            onClick={() => {
                              if (window.confirm(s.confirmDelete)) {
                                void onDeleteReminder(rem);
                              }
                            }}
                            className="p-1.5 rounded-lg text-[#DC2626] hover:bg-[#FEF2F2] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
