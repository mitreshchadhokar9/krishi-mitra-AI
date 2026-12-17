import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  Camera,
  CheckCircle2,
  Download,
  FlaskConical,
  Lightbulb,
  LogOut,
  MapPin,
  MessageSquare,
  Mic,
  MicOff,
  Navigation,
  Phone,
  ShieldAlert,
  ShieldCheck,
  Sprout,
  Trash2,
  User,
  X,
} from 'lucide-react';
import {
  AiAdvisoryRecord,
  DashboardModule,
  FarmerProfile,
  FarmPlot,
  LanguageCode,
  NotificationPreferences,
  NotificationServiceKey,
  SmsGatewayInfo,
  SoilReport,
} from '../../types/krishi';
import {
  requestMobileVerificationOtp,
  uploadStorageFile,
  verifyMobileVerificationOtp,
} from '../../services/krishiBackend';
import { getDefaultNotificationPreferences } from '../../services/communityBackend';
import { deleteAccountDataClient, submitPrivacyRequest } from '../../services/subscriptionBackend';
import { MOBILE_TRANSLATIONS } from '../../data/translations';
import { MODULE_TRANSLATIONS } from '../../data/moduleTranslations';
import {
  preloadVoices,
  startLocalizedSpeechRecognition,
  VoiceErrorCode,
} from '../../utils/voiceHelpers';

const ALL_NOTIFICATION_SERVICES: NotificationServiceKey[] = [
  'farms',
  'advice',
  'weather',
  'soil',
  'seed',
  'schedule',
  'market',
  'schemes',
  'students',
  'labs',
  'assistant',
];

const HELPLINE_DESC: Record<LanguageCode, string> = {
  en: 'Official Ministry of Agriculture toll-free farmer helpline available daily from 6:00 AM to 10:00 PM in regional languages.',
  hi: 'कृषि मंत्रालय की आधिकारिक निःशुल्क किसान हेल्पलाइन, प्रतिदिन सुबह 6:00 बजे से रात 10:00 बजे तक क्षेत्रीय भाषाओं में उपलब्ध।',
  mr: 'कृषी मंत्रालयाची अधिकृत मोफत शेतकरी हेल्पलाइन, दररोज सकाळी ६:०० ते रात्री १०:०० वाजेपर्यंत प्रादेशिक भाषांमध्ये उपलब्ध.',
};

interface AdviceViewProps {
  language: LanguageCode;
  advisories: AiAdvisoryRecord[];
  soilReports: SoilReport[];
  onOpenModule: (mod: DashboardModule) => void;
}

export const AdviceView: React.FC<AdviceViewProps> = ({
  language,
  advisories,
  soilReports,
  onOpenModule,
}) => {
  const t = MOBILE_TRANSLATIONS[language];
  const adv = t.adviceView;
  const aiCopy = t.aiAssistant;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-serif-heading font-bold text-2xl text-[#14291B]">{adv.title}</h1>
          <p className="text-sm text-[#4A6151] mt-1">{adv.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => onOpenModule('assistant')}
          className="px-4 py-2.5 text-sm font-semibold text-white bg-[#19733D] hover:bg-[#145A30] rounded-xl cursor-pointer self-start"
        >
          {adv.askNew}
        </button>
      </div>

      {advisories.length === 0 ? (
        <div className="bg-white border border-[#DDE3D5] rounded-2xl p-8 text-center shadow-xs space-y-3">
          <Lightbulb className="w-7 h-7 text-[#19733D] mx-auto" />
          <p className="text-sm text-[#4A6151]">{adv.emptyText}</p>
          <button
            type="button"
            onClick={() => onOpenModule('assistant')}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#19733D] rounded-xl hover:bg-[#145A30] cursor-pointer"
          >
            {adv.openAiBtn}
          </button>
        </div>
      ) : (
        <div className="space-y-3.5">
          {advisories.map((item) => (
            <div
              key={item.id}
              className="bg-white border border-[#DDE3D5] rounded-2xl p-5 shadow-xs space-y-2"
            >
              <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#19733D]">
                <span className="inline-flex items-center gap-1.5">
                  <Lightbulb className="w-4 h-4" />
                  <span>
                    {aiCopy.categories[item.category] ?? item.category}
                    {item.farmName ? ` · ${item.farmName}` : ''}
                  </span>
                </span>
                <span className="text-[#4A6151] font-normal">
                  {item.createdAtText === 'Just now'
                    ? aiCopy.justNow
                    : item.createdAtIso
                    ? new Date(item.createdAtIso).toLocaleDateString(
                        language === 'hi' ? 'hi-IN' : language === 'mr' ? 'mr-IN' : 'en-IN',
                        { day: '2-digit', month: 'short', year: 'numeric' }
                      )
                    : item.createdAtText}
                </span>
              </div>
              <h2 className="font-serif-heading font-semibold text-base text-[#14291B]">
                {item.query}
              </h2>
              <p className="text-sm text-[#385040] leading-relaxed">{item.aiResponse}</p>
            </div>
          ))}
        </div>
      )}

      {soilReports.length > 0 && (
        <div className="bg-[#E7EDE0] border border-[#CFD9C4] rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <FlaskConical className="w-4 h-4 text-[#19733D]" />
            <h2 className="font-serif-heading font-semibold text-base text-[#14291B]">
              {adv.latestSoilTitle} ({soilReports[0].farmName})
            </h2>
          </div>
          {soilReports[0].recommendations.length === 0 ? (
            <p className="text-sm text-[#4A6151]">{adv.noRecs}</p>
          ) : (
            <ul className="space-y-2 text-sm text-[#14291B]">
              {soilReports[0].recommendations.map((rec) => (
                <li key={rec} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#19733D] shrink-0 mt-0.5" />
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          )}
          <button
            type="button"
            onClick={() => onOpenModule('soil')}
            className="text-xs font-semibold text-[#19733D] hover:underline cursor-pointer"
          >
            {adv.viewAllSoil}
          </button>
        </div>
      )}
    </div>
  );
};

interface ProfileViewProps {
  farmerProfile: FarmerProfile;
  farms: FarmPlot[];
  language: LanguageCode;
  smsGateway?: SmsGatewayInfo | null;
  notificationPreferences?: NotificationPreferences | null;
  onChangeLanguage: (lang: LanguageCode) => void;
  onSaveProfile: (updated: Omit<FarmerProfile, 'uid' | 'createdAt'>) => Promise<void>;
  onSaveNotificationPreferences?: (prefs: NotificationPreferences) => Promise<void>;
  onMobileVerified?: (verifiedMobile: string) => void;
  onShowToast?: (type: 'success' | 'error' | 'warning' | 'info', message: string) => void;
  onLogout: () => Promise<void>;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  farmerProfile,
  farms,
  language,
  smsGateway,
  notificationPreferences,
  onChangeLanguage,
  onSaveProfile,
  onSaveNotificationPreferences,
  onMobileVerified,
  onShowToast,
  onLogout,
}) => {
  const p = MODULE_TRANSLATIONS[language].profile;
  const nCopy = MODULE_TRANSLATIONS[language].notifications;
  const fileRef = useRef<HTMLInputElement | null>(null);

  const [fullName, setFullName] = useState(farmerProfile.fullName);
  const [mobileNumber, setMobileNumber] = useState(farmerProfile.mobileNumber);
  const [smsConsent, setSmsConsent] = useState(Boolean(farmerProfile.smsConsent));
  const [stateName, setStateName] = useState(farmerProfile.state);
  const [district, setDistrict] = useState(farmerProfile.district);
  const [village, setVillage] = useState(farmerProfile.village);
  const [gpsLat, setGpsLat] = useState(String(farmerProfile.gpsLat));
  const [gpsLng, setGpsLng] = useState(String(farmerProfile.gpsLng));
  const [profileImageUrl, setProfileImageUrl] = useState(farmerProfile.profileImageUrl);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [otpSending, setOtpSending] = useState(false);
  const [otpVerifying, setOtpVerifying] = useState(false);
  const [otpSentTo, setOtpSentTo] = useState<string | null>(null);
  const [otpCode, setOtpCode] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Notification preferences state
  const [prefsDraft, setPrefsDraft] = useState<NotificationPreferences>(
    () => notificationPreferences ?? getDefaultNotificationPreferences(farmerProfile.uid)
  );
  const [savingPrefs, setSavingPrefs] = useState(false);
  const [pushStatusNotice, setPushStatusNotice] = useState<string | null>(null);

  // Privacy request state
  const [privacyBusy, setPrivacyBusy] = useState(false);

  useEffect(() => {
    if (notificationPreferences) {
      setPrefsDraft(notificationPreferences);
    }
  }, [notificationPreferences]);

  const totalAcres = farms.reduce((sum, f) => sum + f.areaAcres, 0);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    setErrorMsg(null);
    try {
      const url = await uploadStorageFile('profile-images', farmerProfile.uid, file);
      setProfileImageUrl(url);
      setStatusMsg(p.photoReadyMsg);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : MODULE_TRANSLATIONS[language].toasts.actionFailed);
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleUseBrowserGps = () => {
    if (!navigator.geolocation) {
      setErrorMsg(MODULE_TRANSLATIONS[language].farms.geoUnsupported);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsLat(pos.coords.latitude.toFixed(4));
        setGpsLng(pos.coords.longitude.toFixed(4));
      },
      () => {
        setErrorMsg(MODULE_TRANSLATIONS[language].farms.geoDenied);
      }
    );
  };

  const mobileChangedFromExisting =
    Boolean(farmerProfile.mobileNumber.trim()) &&
    mobileNumber.trim().replace(/\D/g, '').slice(-10) !==
      farmerProfile.mobileNumber.trim().replace(/\D/g, '').slice(-10);

  const handleRequestOtp = async () => {
    setOtpSending(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await requestMobileVerificationOtp({
        newMobileNumber: mobileNumber.trim(),
        farmerName: fullName.trim() || p.farmerFallback,
        language,
      });
      setOtpSentTo(res.maskedMobile);
      setStatusMsg(`${p.otpSentPrefix} ${res.maskedMobile}.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : MODULE_TRANSLATIONS[language].toasts.actionFailed);
    } finally {
      setOtpSending(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otpCode.trim()) {
      setErrorMsg(p.otpPlaceholder);
      return;
    }
    setOtpVerifying(true);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await verifyMobileVerificationOtp(farmerProfile.uid, otpCode.trim());
      setMobileNumber(res.mobileNumber);
      setOtpSentTo(null);
      setOtpCode('');
      onMobileVerified?.(res.mobileNumber);
      setStatusMsg(`${p.mobileVerifiedPrefix} ${res.mobileNumber}`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : MODULE_TRANSLATIONS[language].toasts.actionFailed);
    } finally {
      setOtpVerifying(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      await onSaveProfile({
        fullName: fullName.trim() || p.farmerFallback,
        email: farmerProfile.email,
        mobileNumber: mobileNumber.trim(),
        mobileVerified: farmerProfile.mobileVerified,
        smsConsent,
        smsConsentAt: smsConsent
          ? farmerProfile.smsConsentAt || new Date().toISOString().slice(0, 40)
          : '',
        state: stateName.trim(),
        district: district.trim(),
        village: village.trim(),
        preferredLanguage: language,
        gpsLat: Number(gpsLat) || 20.0984,
        gpsLng: Number(gpsLng) || 73.9271,
        profileImageUrl,
        kisanId: farmerProfile.kisanId,
      });
      setStatusMsg(p.profileSavedMsg);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : MODULE_TRANSLATIONS[language].toasts.actionFailed);
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePush = async (checked: boolean) => {
    setPushStatusNotice(null);
    if (!checked) {
      setPrefsDraft((prev) => ({ ...prev, pushEnabled: false }));
      return;
    }
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setPushStatusNotice(p.pushNotifUnsupported);
      setPrefsDraft((prev) => ({ ...prev, pushEnabled: false }));
      return;
    }
    let perm = Notification.permission;
    if (perm === 'default') {
      perm = await Notification.requestPermission();
    }
    if (perm !== 'granted') {
      setPushStatusNotice(p.pushNotifDenied);
      setPrefsDraft((prev) => ({ ...prev, pushEnabled: false }));
      return;
    }
    setPrefsDraft((prev) => ({ ...prev, pushEnabled: true }));
  };

  const handleSavePreferences = async () => {
    if (!onSaveNotificationPreferences) return;
    setSavingPrefs(true);
    setErrorMsg(null);
    try {
      await onSaveNotificationPreferences(prefsDraft);
      setStatusMsg(p.prefsSavedMsg);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : MODULE_TRANSLATIONS[language].toasts.actionFailed);
    } finally {
      setSavingPrefs(false);
    }
  };

  const handleExportRequest = async () => {
    setPrivacyBusy(true);
    setErrorMsg(null);
    try {
      await submitPrivacyRequest(
        farmerProfile.uid,
        farmerProfile.email,
        'data_export',
        'Farmer requested data export from Profile settings'
      );
      setStatusMsg(p.privacyRequestSubmitted);
      onShowToast?.('success', p.privacyRequestSubmitted);
    } catch (err) {
      const msg = err instanceof Error ? err.message : MODULE_TRANSLATIONS[language].toasts.actionFailed;
      setErrorMsg(msg);
      onShowToast?.('error', msg);
    } finally {
      setPrivacyBusy(false);
    }
  };

  const handleDeleteAccountData = async () => {
    if (!window.confirm(p.confirmDeleteAccount)) return;
    setPrivacyBusy(true);
    setErrorMsg(null);
    try {
      await submitPrivacyRequest(
        farmerProfile.uid,
        farmerProfile.email,
        'account_deletion',
        'Farmer confirmed full account data deletion'
      );
      await deleteAccountDataClient(farmerProfile.uid);
      onShowToast?.('info', p.accountDeletedMsg);
      await onLogout();
    } catch (err) {
      const msg = err instanceof Error ? err.message : MODULE_TRANSLATIONS[language].toasts.actionFailed;
      setErrorMsg(msg);
      onShowToast?.('error', msg);
      setPrivacyBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-serif-heading font-bold text-2xl text-[#14291B]">{p.title}</h1>
          <p className="text-sm text-[#4A6151] mt-1">{p.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => void onLogout()}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#14291B] bg-white border border-[#DDE3D5] hover:border-[#19733D] rounded-xl cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>{p.signOutBtn}</span>
        </button>
      </div>

      {/* Avatar & Summary */}
      <div className="bg-white border border-[#DDE3D5] rounded-2xl p-5 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-[#19733D] text-white flex items-center justify-center shrink-0 overflow-hidden">
            {profileImageUrl ? (
              <img
                src={profileImageUrl}
                alt={fullName}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              <User className="w-7 h-7" />
            )}
          </div>
          <div>
            <h2 className="font-serif-heading font-bold text-lg text-[#14291B]">
              {fullName || p.farmerFallback}
            </h2>
            <p className="text-xs text-[#4A6151]">{farmerProfile.email}</p>
            <p className="text-xs font-semibold text-[#19733D] mt-1 tabular-nums">
              {farms.length} {p.farmsCountSuffix} · {totalAcres.toFixed(1)} {p.acresLabel} ·{' '}
              {p.idPrefix} {farmerProfile.kisanId}
            </p>
          </div>
        </div>

        <div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={handlePhotoUpload}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploadingPhoto}
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#19733D] bg-[#E7EDE0] rounded-xl hover:bg-[#D8E2CE] cursor-pointer"
          >
            <Camera className="w-3.5 h-3.5" />
            <span>{uploadingPhoto ? p.uploadingBtn : p.uploadPhotoBtn}</span>
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="p-3 rounded-xl bg-[#E7EDE0] border border-[#CFD9C4] text-xs font-medium text-[#14291B]">
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div className="p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#991B1B]">
          {errorMsg}
        </div>
      )}

      {/* Editable Profile Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#DDE3D5] rounded-2xl p-5 shadow-xs space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#14291B] mb-1">
              {p.fullNameLabel}
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl focus:outline-none focus:border-[#19733D]"
            />
          </div>
          <div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <label className="block text-xs font-semibold text-[#14291B]">{p.mobileLabel}</label>
              {farmerProfile.mobileVerified && !mobileChangedFromExisting ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#E3F1E8] text-[#19733D]">
                  <ShieldCheck className="w-3 h-3" />
                  {p.verifiedBadge}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#FEF3C7] text-[#92400E]">
                  <ShieldAlert className="w-3 h-3" />
                  {farmerProfile.mobileVerified && mobileChangedFromExisting
                    ? p.otpNeededBadge
                    : p.unverifiedBadge}
                </span>
              )}
            </div>
            <div className="flex gap-2">
              <input
                type="tel"
                value={mobileNumber}
                onChange={(e) => setMobileNumber(e.target.value)}
                placeholder="+91 98234 51782"
                className="flex-1 px-3.5 py-2.5 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl focus:outline-none focus:border-[#19733D]"
              />
              {mobileNumber.trim() && (
                <button
                  type="button"
                  disabled={otpSending}
                  onClick={() => void handleRequestOtp()}
                  className="px-3 py-2 text-xs font-semibold text-[#19733D] bg-[#E7EDE0] hover:bg-[#D8E2CE] disabled:opacity-60 rounded-xl whitespace-nowrap cursor-pointer"
                >
                  {otpSending ? p.sendingOtpBtn : p.sendOtpBtn}
                </button>
              )}
            </div>
            {farmerProfile.mobileVerified && mobileChangedFromExisting && (
              <p className="text-[11px] text-[#92400E] mt-1">{p.otpSecurityHint}</p>
            )}
            {otpSentTo && (
              <div className="mt-2 flex items-center gap-2 p-2.5 rounded-xl bg-[#FFFDF0] border border-[#CFD9C4]">
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  placeholder={p.otpPlaceholder}
                  className="flex-1 px-3 py-1.5 text-xs bg-white border border-[#DDE3D5] rounded-lg focus:outline-none focus:border-[#19733D]"
                />
                <button
                  type="button"
                  disabled={otpVerifying}
                  onClick={() => void handleVerifyOtp()}
                  className="px-3 py-1.5 text-xs font-semibold text-white bg-[#19733D] hover:bg-[#145A30] disabled:opacity-60 rounded-lg cursor-pointer"
                >
                  {otpVerifying ? p.verifyingOtpBtn : p.verifyOtpBtn}
                </button>
              </div>
            )}
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#14291B] mb-1">
              {p.stateLabel}
            </label>
            <input
              type="text"
              value={stateName}
              onChange={(e) => setStateName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl focus:outline-none focus:border-[#19733D]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#14291B] mb-1">
              {p.districtLabel}
            </label>
            <input
              type="text"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl focus:outline-none focus:border-[#19733D]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#14291B] mb-1">
              {p.villageLabel}
            </label>
            <input
              type="text"
              value={village}
              onChange={(e) => setVillage(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl focus:outline-none focus:border-[#19733D]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#14291B] mb-1">
              {p.preferredLangLabel}
            </label>
            <div className="inline-flex bg-[#FFFDF0] border border-[#CFD9C4] rounded-xl p-1 text-xs w-full justify-between">
              {(
                [
                  { code: 'en', label: 'EN' },
                  { code: 'hi', label: 'हिंदी' },
                  { code: 'mr', label: 'मराठी' },
                ] as const
              ).map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => onChangeLanguage(l.code)}
                  className={`flex-1 py-1.5 rounded-lg cursor-pointer ${
                    language === l.code
                      ? 'bg-[#19733D] text-white font-semibold'
                      : 'text-[#14291B]'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end pt-2 border-t border-[#EAEEE3]">
          <div>
            <label className="block text-xs font-semibold text-[#14291B] mb-1">{p.latLabel}</label>
            <input
              type="number"
              step="0.0001"
              value={gpsLat}
              onChange={(e) => setGpsLat(e.target.value)}
              className="w-full px-3.5 py-2 text-sm tabular-nums bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl focus:outline-none focus:border-[#19733D]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#14291B] mb-1">{p.lngLabel}</label>
            <input
              type="number"
              step="0.0001"
              value={gpsLng}
              onChange={(e) => setGpsLng(e.target.value)}
              className="w-full px-3.5 py-2 text-sm tabular-nums bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl focus:outline-none focus:border-[#19733D]"
            />
          </div>
          <button
            type="button"
            onClick={handleUseBrowserGps}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#19733D] bg-[#E7EDE0] hover:bg-[#D8E2CE] rounded-xl cursor-pointer"
          >
            <Navigation className="w-3.5 h-3.5" />
            <span>{p.detectGpsBtn}</span>
          </button>
        </div>

        {/* Explicit SMS Notification Consent */}
        <div className="p-3.5 rounded-xl bg-[#FFFDF0] border border-[#DDE3D5] space-y-1.5">
          <label className="inline-flex items-start gap-2.5 text-xs text-[#14291B] cursor-pointer">
            <input
              type="checkbox"
              checked={smsConsent}
              onChange={(e) => setSmsConsent(e.target.checked)}
              className="w-4 h-4 mt-0.5 accent-[#19733D]"
            />
            <span>
              <strong className="inline-flex items-center gap-1 font-semibold">
                <MessageSquare className="w-3.5 h-3.5 text-[#19733D]" />
                <span>{p.smsConsentTitle}</span>
              </strong>
              <span className="block text-[#4A6151] mt-0.5">{p.smsConsentDesc}</span>
            </span>
          </label>
          {smsGateway && !smsGateway.configured && (
            <p className="text-[11px] text-[#92400E] pl-6">
              {p.smsGatewayNoticePrefix} {smsGateway.missingFields.join(', ')} ({smsGateway.provider})
            </p>
          )}
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 text-sm font-semibold text-white bg-[#19733D] hover:bg-[#145A30] disabled:opacity-60 rounded-xl cursor-pointer"
          >
            {saving ? p.savingBtn : p.saveProfileBtn}
          </button>
        </div>
      </form>

      {/* Notification & Alert Preferences */}
      {onSaveNotificationPreferences && (
        <section className="bg-white border border-[#DDE3D5] rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-serif-heading font-bold text-lg text-[#14291B] flex items-center gap-2">
                <Bell className="w-4 h-4 text-[#19733D]" />
                <span>{p.notifPrefsTitle}</span>
              </h2>
              <p className="text-xs text-[#4A6151] mt-1">{p.notifPrefsSubtitle}</p>
            </div>
          </div>

          <div className="space-y-2.5 text-xs text-[#14291B]">
            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={prefsDraft.importantAlerts}
                onChange={(e) =>
                  setPrefsDraft((prev) => ({ ...prev, importantAlerts: e.target.checked }))
                }
                className="w-4 h-4 mt-0.5 accent-[#19733D]"
              />
              <span>{p.importantAlertsLabel}</span>
            </label>

            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={prefsDraft.regularUpdates}
                onChange={(e) =>
                  setPrefsDraft((prev) => ({ ...prev, regularUpdates: e.target.checked }))
                }
                className="w-4 h-4 mt-0.5 accent-[#19733D]"
              />
              <span>{p.regularUpdatesLabel}</span>
            </label>

            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={prefsDraft.pushEnabled}
                onChange={(e) => void handleTogglePush(e.target.checked)}
                className="w-4 h-4 mt-0.5 accent-[#19733D]"
              />
              <span>{p.pushNotifLabel}</span>
            </label>
            {pushStatusNotice && (
              <p className="text-[11px] text-[#92400E] pl-6">{pushStatusNotice}</p>
            )}
            <p className="text-[11px] text-[#4A6151] pl-6">{p.pushServerNote}</p>
          </div>

          <div className="pt-2 border-t border-[#EAEEE3]">
            <p className="text-xs font-semibold text-[#14291B] mb-2">{p.servicesToggleTitle}</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
              {ALL_NOTIFICATION_SERVICES.map((svcKey) => (
                <label
                  key={svcKey}
                  className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-[#FFFDF0] border border-[#DDE3D5] cursor-pointer text-[#14291B]"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(prefsDraft.services[svcKey])}
                    onChange={(e) =>
                      setPrefsDraft((prev) => ({
                        ...prev,
                        services: { ...prev.services, [svcKey]: e.target.checked },
                      }))
                    }
                    className="w-3.5 h-3.5 accent-[#19733D]"
                  />
                  <span className="truncate">{nCopy.serviceNames[svcKey]}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              disabled={savingPrefs}
              onClick={() => void handleSavePreferences()}
              className="px-5 py-2 text-xs font-semibold text-white bg-[#19733D] hover:bg-[#145A30] disabled:opacity-60 rounded-xl cursor-pointer"
            >
              {savingPrefs ? p.savingBtn : p.savePrefsBtn}
            </button>
          </div>
        </section>
      )}

      {/* Privacy & Data Controls */}
      <section className="bg-white border border-[#DDE3D5] rounded-2xl p-5 shadow-xs space-y-3">
        <div>
          <h2 className="font-serif-heading font-bold text-lg text-[#14291B]">
            {p.privacySectionTitle}
          </h2>
          <p className="text-xs text-[#4A6151] mt-1">{p.privacySectionSubtitle}</p>
        </div>
        <div className="flex flex-wrap gap-3 pt-1">
          <button
            type="button"
            disabled={privacyBusy}
            onClick={() => void handleExportRequest()}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#14291B] bg-[#E7EDE0] hover:bg-[#D8E2CE] disabled:opacity-60 rounded-xl cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#19733D]" />
            <span>{p.exportDataBtn}</span>
          </button>
          <button
            type="button"
            disabled={privacyBusy}
            onClick={() => void handleDeleteAccountData()}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] hover:bg-[#FEE2E2] disabled:opacity-60 rounded-xl cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{p.deleteAccountBtn}</span>
          </button>
        </div>
      </section>
    </div>
  );
};

interface QuickSheetModalProps {
  sheet: 'voice' | 'helpline' | 'menu' | null;
  language: LanguageCode;
  onClose: () => void;
  onOpenModule: (mod: DashboardModule) => void;
  onSendVoicePrompt?: (prompt: string) => void;
}

export const QuickSheetModal: React.FC<QuickSheetModalProps> = ({
  sheet,
  language,
  onClose,
  onOpenModule,
  onSendVoicePrompt,
}) => {
  const [voiceText, setVoiceText] = useState('');
  const [interimText, setInterimText] = useState('');
  const [listening, setListening] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const stopRecRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (sheet === 'voice') {
      preloadVoices();
    }
    return () => {
      stopRecRef.current?.();
      stopRecRef.current = null;
    };
  }, [sheet]);

  if (!sheet) return null;

  const t = MOBILE_TRANSLATIONS[language];
  const v = t.voiceSheet;
  const nav = t.navigation;
  const vCopy = MODULE_TRANSLATIONS[language].voice;
  const closeAria = MODULE_TRANSLATIONS[language].subscriptions.closeBtn;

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

  const handleToggleListening = () => {
    if (listening) {
      stopRecRef.current?.();
      stopRecRef.current = null;
      setListening(false);
      setInterimText('');
      return;
    }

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
        setVoiceText((prev) => (prev.trim() ? `${prev.trim()} ${transcript}` : transcript));
      },
      onError: (code) => {
        setVoiceError(mapVoiceError(code));
      },
      onEnd: () => {
        setListening(false);
        setInterimText('');
        stopRecRef.current = null;
      },
    });

    if (stopFn) {
      stopRecRef.current = stopFn;
    } else {
      setListening(false);
    }
  };

  const handleClose = () => {
    stopRecRef.current?.();
    stopRecRef.current = null;
    setListening(false);
    setInterimText('');
    setVoiceError(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#14291B]/30 p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-[#FFFDF0] border border-[#DDE3D5] rounded-t-3xl sm:rounded-2xl w-full max-w-md p-6 shadow-xl relative">
        <button
          type="button"
          onClick={handleClose}
          aria-label={closeAria}
          className="absolute top-4 right-4 w-9 h-9 flex items-center justify-center rounded-xl text-[#4A6151] hover:bg-[#E7EDE0] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {sheet === 'voice' && (
          <div className="space-y-4 text-center pt-2">
            <div
              className={`w-14 h-14 rounded-full flex items-center justify-center mx-auto transition-colors ${
                listening
                  ? 'bg-[#19733D] text-white animate-pulse'
                  : 'bg-[#E3F1E8] text-[#19733D]'
              }`}
            >
              {listening ? <MicOff className="w-7 h-7" /> : <Mic className="w-7 h-7" />}
            </div>
            <h2 className="font-serif-heading font-bold text-xl text-[#14291B]">{v.title}</h2>
            <p className="text-sm text-[#4A6151]">{v.subtitle}</p>
            <p className="text-[11px] text-[#4A6151]">{vCopy.speakHint}</p>

            {listening && (
              <div className="px-3 py-2 rounded-xl bg-[#E3F1E8] border border-[#B8DEC6] text-xs font-semibold text-[#19733D]">
                {interimText ? `"${interimText}"` : vCopy.stopListeningBtn}
              </div>
            )}

            {voiceError && (
              <div className="p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs text-left font-medium text-[#991B1B]">
                {voiceError}
              </div>
            )}

            <textarea
              rows={3}
              value={voiceText}
              onChange={(e) => setVoiceText(e.target.value)}
              placeholder={t.aiAssistant.inputPlaceholder}
              className="w-full text-left bg-white border border-[#DDE3D5] rounded-xl p-3 text-sm text-[#14291B] focus:outline-none focus:border-[#19733D]"
            />

            <div className="flex flex-col gap-2 pt-1">
              <button
                type="button"
                onClick={handleToggleListening}
                className={`w-full py-3 text-sm font-semibold text-white rounded-xl cursor-pointer transition-colors ${
                  listening
                    ? 'bg-[#B91C1C] hover:bg-[#991B1B]'
                    : 'bg-[#19733D] hover:bg-[#145A30]'
                }`}
              >
                {listening
                  ? `${v.listening} (${vCopy.stopReadingBtn})`
                  : v.startListening}
              </button>
              <button
                type="button"
                onClick={() => {
                  const text = (voiceText.trim() || interimText.trim()).trim();
                  stopRecRef.current?.();
                  setListening(false);
                  setInterimText('');
                  if (text && onSendVoicePrompt) {
                    onSendVoicePrompt(text);
                    setVoiceText('');
                  } else {
                    handleClose();
                    onOpenModule('assistant');
                  }
                }}
                className="w-full py-2.5 text-xs font-semibold text-[#19733D] hover:underline cursor-pointer"
              >
                {voiceText.trim() || interimText.trim() ? v.sendToAi : v.openAi}
              </button>
            </div>
          </div>
        )}

        {sheet === 'helpline' && (
          <div className="space-y-4 pt-2">
            <div className="flex items-center gap-3">
              <span className="w-11 h-11 rounded-full bg-[#E7EDE0] flex items-center justify-center text-[#19733D]">
                <Phone className="w-5 h-5" />
              </span>
              <div>
                <h2 className="font-serif-heading font-bold text-xl text-[#14291B]">
                  {t.kisanCallCentre}
                </h2>
                <p className="text-sm font-semibold text-[#19733D] tabular-nums">1800-180-1551</p>
              </div>
            </div>
            <p className="text-sm text-[#4A6151] leading-relaxed">{HELPLINE_DESC[language]}</p>
            <a
              href="tel:18001801551"
              className="block text-center w-full py-3 text-sm font-semibold text-white bg-[#19733D] hover:bg-[#145A30] rounded-xl"
            >
              {t.callNow} · 1800-180-1551
            </a>
          </div>
        )}

        {sheet === 'menu' && (
          <div className="space-y-4 pt-1 max-h-[75vh] overflow-y-auto">
            <div className="flex items-center gap-2.5 pb-3 border-b border-[#DDE3D5]">
              <span className="w-8 h-8 rounded-lg bg-[#19733D] flex items-center justify-center">
                <Sprout className="w-4 h-4 text-white" />
              </span>
              <h2 className="font-serif-heading font-bold text-lg text-[#14291B]">
                {nav.menuTitle}
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-1.5 text-sm">
              {(
                [
                  'overview',
                  'farms',
                  'weather',
                  'schedule',
                  'soil',
                  'seed',
                  'market',
                  'schemes',
                  'students',
                  'labs',
                  'assistant',
                  'profile',
                  'about',
                ] as DashboardModule[]
              ).map((modId) => (
                <button
                  key={modId}
                  type="button"
                  onClick={() => {
                    onOpenModule(modId);
                    handleClose();
                  }}
                  className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white border border-[#DDE3D5] hover:border-[#19733D] text-left font-medium text-[#14291B] cursor-pointer"
                >
                  <span>{nav.menuItems[modId]}</span>
                  <MapPin className="w-3.5 h-3.5 text-[#19733D] opacity-60" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
