import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, BellRing, Check, Loader2, X } from 'lucide-react';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import { auth } from './lib/firebase';
import {
  AskAiParams,
  askAndSaveAiAdvisoryStream,
  cancelFarmReminder,
  clearAiAdvisories,
  createFarm,
  createOrUpdateFarmerProfile,
  createSeedInspection,
  createSoilReport,
  deleteAiAdvisory,
  deleteFarm,
  deleteFarmReminder,
  fetchAiAdvisories,
  fetchFarmReminders,
  fetchFarmerProfile,
  fetchFarmerSchemeProfile,
  fetchFarms,
  fetchFarmTasks,
  fetchGovernmentSchemes,
  fetchLiveWeather,
  fetchSavedMarketPrices,
  fetchSavedSchemes,
  fetchSeedInspections,
  fetchSmsDeliveryLogs,
  fetchSmsGatewayInfo,
  fetchSoilReports,
  logoutFarmer,
  removeSavedScheme,
  saveFarmerSchemeProfile,
  saveFarmReminder,
  saveSchemeToProfile,
  sendTestReminderSms,
  syncReminderStatusesFromServer,
  toggleFarmReminderCompleted,
  toggleFarmTask,
  updateFarm,
  updateSeedInspection,
  updateSoilReport,
} from './services/krishiBackend';
import {
  adminReviewVerification,
  checkIsAdminUser,
  closeFarmerStudentRequest,
  createFarmerStudentRequest,
  createKnowledgePost,
  createResearchProject,
  createSoilTestingRequest,
  createStudentConnectionRequest,
  createUserNotification,
  deleteUserNotification,
  fetchDirectMessages,
  fetchExpertProfiles,
  fetchFarmerStudentRequests,
  fetchKnowledgePosts,
  fetchLabProfiles,
  fetchLabReports,
  fetchNotificationPreferences,
  fetchResearchProjects,
  fetchSoilTestingRequests,
  fetchStudentConnections,
  fetchStudentProfiles,
  fetchUserNotifications,
  fetchVerificationSubmissions,
  getDefaultNotificationPreferences,
  joinResearchProject,
  leaveResearchProject,
  markAllNotificationsRead,
  markNotificationRead,
  publishVerifiedLabReport,
  respondToFarmerStudentRequest,
  respondToStudentConnection,
  saveExpertRegistration,
  saveLabRegistration,
  saveNotificationPreferences,
  saveStudentRegistration,
  sendDirectMessage,
  subscribeUserNotifications,
  syncVerifiedLabReportsToSoilHealth,
  updateSoilTestingRequestStatus,
} from './services/communityBackend';
import {
  fetchSubscriptionStatus,
  type SubscriptionStatusBundle,
} from './services/subscriptionBackend';
import {
  AiAdvisoryRecord,
  DashboardModule,
  DirectMessage,
  ExpertProfile,
  FarmerProfile,
  FarmerSchemeProfile,
  FarmerStudentRequest,
  FarmerStudentRequestCategory,
  FarmPlot,
  FarmReminder,
  FarmTask,
  GovScheme,
  KnowledgePost,
  LabProfile,
  LabReport,
  LanguageCode,
  LegalConsentRecord,
  MarketCropPrice,
  MobileTab,
  ModuleSubscription,
  NotificationPreferences,
  NotificationServiceKey,
  ResearchParticipant,
  ResearchProject,
  SavedScheme,
  SeedInspectionRecord,
  SmsDeliveryLog,
  SmsGatewayInfo,
  SoilReport,
  SoilTestingRequest,
  StudentConnection,
  StudentCourse,
  StudentProfile,
  SubscriptionPlanConfig,
  TaskCategory,
  ToastMessage,
  UserNotification,
  VerificationStatus,
  VerificationSubmission,
  WeatherAlert,
  WeatherDay,
} from './types/krishi';
import { MobileHeader } from './components/mobile/MobileHeader';
import { BottomNav } from './components/mobile/BottomNav';
import { AuthGate } from './components/mobile/AuthGate';
import { MobileDashboardHome } from './components/mobile/MobileDashboardHome';
import {
  AdviceView,
  ProfileView,
  QuickSheetModal,
} from './components/mobile/AdviceAndProfileViews';
import { NotificationsModal } from './components/mobile/NotificationsModal';
import { ToastContainer } from './components/mobile/ToastContainer';
import { FarmManagementView } from './components/dashboard/FarmManagementView';
import { SoilHealthView } from './components/dashboard/SoilHealthView';
import { SeedInspectionView } from './components/dashboard/SeedInspectionView';
import { WeatherView } from './components/dashboard/WeatherView';
import { FarmScheduleView } from './components/dashboard/FarmScheduleView';
import { MarketAnalysisView } from './components/dashboard/MarketAnalysisView';
import { GovSchemesView } from './components/dashboard/GovSchemesView';
import { AiAssistantView } from './components/dashboard/AiAssistantView';
import { StudentsModuleView } from './components/dashboard/StudentsModuleView';
import { LabsExpertsModuleView } from './components/dashboard/LabsExpertsModuleView';
import { AboutUsView } from './components/dashboard/AboutUsView';
import { PaidModuleGate } from './components/dashboard/PaidModuleGate';
import { InfoModal, ModalType } from './components/InfoModal';
import { playScheduleAlarmTone } from './utils/alarmAudio';
import { MOBILE_TRANSLATIONS } from './data/translations';
import { MODULE_TRANSLATIONS } from './data/moduleTranslations';

const LANG_STORAGE_KEY = 'km_language';
const THEME_STORAGE_KEY = 'km_theme';

function readStoredLanguage(): LanguageCode {
  try {
    const val = localStorage.getItem(LANG_STORAGE_KEY);
    if (val === 'en' || val === 'hi' || val === 'mr') return val;
  } catch {
    // ignore storage restriction
  }
  return 'en';
}

function readStoredDarkMode(): boolean {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY) === 'dark';
  } catch {
    return false;
  }
}

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [verifyTick, setVerifyTick] = useState(0);
  const [registrationIntent, setRegistrationIntent] = useState<{
    fullName: string;
    mobileNumber: string;
    preferredLanguage: LanguageCode;
  } | null>(null);

  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);

  const [language, setLanguage] = useState<LanguageCode>(() => readStoredLanguage());
  const manualLangSelectedRef = useRef<boolean>(false);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => readStoredDarkMode());
  const [activeModule, setActiveModule] = useState<DashboardModule>('overview');
  const [openAddFarmForm, setOpenAddFarmForm] = useState(false);

  const [farmerProfile, setFarmerProfile] = useState<FarmerProfile | null>(null);
  const [farms, setFarms] = useState<FarmPlot[]>([]);
  const [soilReports, setSoilReports] = useState<SoilReport[]>([]);
  const [inspections, setInspections] = useState<SeedInspectionRecord[]>([]);
  const [tasks, setTasks] = useState<FarmTask[]>([]);
  const [reminders, setReminders] = useState<FarmReminder[]>([]);
  const [smsLogs, setSmsLogs] = useState<SmsDeliveryLog[]>([]);
  const [smsGateway, setSmsGateway] = useState<SmsGatewayInfo | null>(null);
  const [nowIst, setNowIst] = useState<{ dateIso: string; time24: string; formatted: string } | null>(
    null
  );
  const [advisories, setAdvisories] = useState<AiAdvisoryRecord[]>([]);
  const [schemes, setSchemes] = useState<GovScheme[]>([]);
  const [savedSchemes, setSavedSchemes] = useState<SavedScheme[]>([]);
  const [schemeProfile, setSchemeProfile] = useState<FarmerSchemeProfile | null>(null);
  const [marketPrices, setMarketPrices] = useState<MarketCropPrice[]>([]);
  const [activeAlarm, setActiveAlarm] = useState<FarmReminder | null>(null);
  const alarmMutedUntilRef = useRef<Record<string, number>>({});
  const [schemesLoading, setSchemesLoading] = useState(false);

  const [weatherFarmId, setWeatherFarmId] = useState<string>('');
  const [weatherForecast, setWeatherForecast] = useState<WeatherDay[]>([]);
  const [weatherAlerts, setWeatherAlerts] = useState<WeatherAlert[]>([]);
  const [weatherProvider, setWeatherProvider] = useState('Open-Meteo Live GPS');
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState<string | null>(null);

  const [quickSheet, setQuickSheet] = useState<'voice' | 'helpline' | 'menu' | null>(null);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [modal, setModal] = useState<ModalType>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const lastToastRef = useRef<{ key: string; at: number }>({ key: '', at: 0 });
  const [pendingVoicePrompt, setPendingVoicePrompt] = useState<string>('');

  // Community, Verification, Labs, Students, Notifications & Subscriptions state
  const [isAdmin, setIsAdmin] = useState(false);
  const [students, setStudents] = useState<StudentProfile[]>([]);
  const [connections, setConnections] = useState<StudentConnection[]>([]);
  const [assistanceRequests, setAssistanceRequests] = useState<FarmerStudentRequest[]>([]);
  const [researchProjects, setResearchProjects] = useState<ResearchProject[]>([]);
  const [researchParticipants, setResearchParticipants] = useState<ResearchParticipant[]>([]);
  const [knowledgePosts, setKnowledgePosts] = useState<KnowledgePost[]>([]);
  const [labs, setLabs] = useState<LabProfile[]>([]);
  const [experts, setExperts] = useState<ExpertProfile[]>([]);
  const [soilRequests, setSoilRequests] = useState<SoilTestingRequest[]>([]);
  const [labReports, setLabReports] = useState<LabReport[]>([]);
  const [verificationSubmissions, setVerificationSubmissions] = useState<VerificationSubmission[]>(
    []
  );
  const [notifications, setNotifications] = useState<UserNotification[]>([]);
  const [notifPrefs, setNotifPrefs] = useState<NotificationPreferences | null>(null);
  const notifPrefsRef = useRef<NotificationPreferences | null>(null);
  const knownNotifIdsRef = useRef<Set<string>>(new Set());
  const notifStreamPrimedRef = useRef(false);

  const [directMessages, setDirectMessages] = useState<DirectMessage[]>([]);

  const [subBundle, setSubBundle] = useState<SubscriptionStatusBundle | null>(null);
  const [subLoading, setSubLoading] = useState(false);

  useEffect(() => {
    notifPrefsRef.current = notifPrefs;
  }, [notifPrefs]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDarkMode);
  }, [isDarkMode]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (type: ToastMessage['type'], message: string) => {
      const cleanMsg = message.trim();
      if (!cleanMsg) return;
      const now = Date.now();
      const dedupeKey = `${type}:${cleanMsg}`;
      if (lastToastRef.current.key === dedupeKey && now - lastToastRef.current.at < 1500) {
        return;
      }
      lastToastRef.current = { key: dedupeKey, at: now };
      const id = `${now}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-2), { id, type, message: cleanMsg }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 3500);
    },
    [dismissToast]
  );

  const handleToggleDarkMode = useCallback(() => {
    setIsDarkMode((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next ? 'dark' : 'light');
      } catch {
        // ignore storage restriction
      }
      document.documentElement.classList.toggle('dark', next);
      const h = MODULE_TRANSLATIONS[language].header;
      showToast('info', next ? h.darkEnabledNotice : h.lightEnabledNotice);
      return next;
    });
  }, [language, showToast]);

  const emitServiceNotification = useCallback(
    async (
      serviceKey: NotificationServiceKey,
      params: {
        type: UserNotification['type'];
        title: string;
        body: string;
        moduleTarget: DashboardModule;
        important?: boolean;
        relatedRecordId?: string;
        dedupeKey?: string;
      }
    ) => {
      if (!firebaseUser) return;
      const prefs = notifPrefsRef.current ?? getDefaultNotificationPreferences(firebaseUser.uid);
      if (!prefs.services[serviceKey]) return;
      if (params.important ? !prefs.importantAlerts : !prefs.regularUpdates) return;

      await createUserNotification({
        recipientId: firebaseUser.uid,
        senderId: firebaseUser.uid,
        senderName: farmerProfile?.fullName || 'Krishi Mitra AI',
        type: params.type,
        title: params.title,
        body: params.body,
        moduleTarget: params.moduleTarget,
        important: Boolean(params.important),
        relatedRecordId: params.relatedRecordId,
        dedupeKey: params.dedupeKey,
        allowSelf: true,
      });
    },
    [firebaseUser, farmerProfile?.fullName]
  );

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (!user) {
        setFarmerProfile(null);
        setFarms([]);
        setSoilReports([]);
        setInspections([]);
        setTasks([]);
        setReminders([]);
        setSmsLogs([]);
        setAdvisories([]);
        setSavedSchemes([]);
        setSchemeProfile(null);
        setMarketPrices([]);
        setActiveAlarm(null);
        alarmMutedUntilRef.current = {};
        setWeatherForecast([]);
        setWeatherAlerts([]);
        setIsAdmin(false);
        setStudents([]);
        setConnections([]);
        setAssistanceRequests([]);
        setResearchProjects([]);
        setResearchParticipants([]);
        setKnowledgePosts([]);
        setLabs([]);
        setExperts([]);
        setSoilRequests([]);
        setLabReports([]);
        setVerificationSubmissions([]);
        setNotifications([]);
        setNotifPrefs(null);
        setSubBundle(null);
        knownNotifIdsRef.current = new Set();
        notifStreamPrimedRef.current = false;
        setDirectMessages([]);
        setNotificationsOpen(false);
      }
    });
    return () => unsub();
  }, []);

  const isPasswordAccountUnverified = Boolean(
    firebaseUser &&
      !firebaseUser.emailVerified &&
      firebaseUser.providerData.some((p) => p.providerId === 'password')
  );

  // Real-time Firestore notification stream
  useEffect(() => {
    if (!authReady || !firebaseUser || isPasswordAccountUnverified) return;
    notifStreamPrimedRef.current = false;
    knownNotifIdsRef.current = new Set();

    const unsub = subscribeUserNotifications(firebaseUser.uid, (items) => {
      setNotifications(items);
      if (!notifStreamPrimedRef.current) {
        items.forEach((n) => knownNotifIdsRef.current.add(n.id));
        notifStreamPrimedRef.current = true;
        return;
      }

      const prefs = notifPrefsRef.current;
      for (const n of items) {
        if (knownNotifIdsRef.current.has(n.id)) continue;
        knownNotifIdsRef.current.add(n.id);
        if (
          !n.read &&
          prefs?.pushEnabled &&
          typeof Notification !== 'undefined' &&
          Notification.permission === 'granted'
        ) {
          try {
            new Notification(n.title, { body: n.body });
          } catch {
            // ignore browser Notification constructor error
          }
        }
      }
    });

    return () => unsub();
  }, [authReady, firebaseUser?.uid, isPasswordAccountUnverified]);

  // Load farmer data once authenticated & verified
  useEffect(() => {
    if (!authReady || !firebaseUser || isPasswordAccountUnverified) return;

    let cancelled = false;
    const loadAllData = async () => {
      setDataLoading(true);
      setSchemesLoading(true);
      setSubLoading(true);
      setDataError(null);
      try {
        let profile = await fetchFarmerProfile(firebaseUser.uid);
        if (!profile) {
          const initialLang =
            registrationIntent?.preferredLanguage || readStoredLanguage() || language;
          const initialProfile: Omit<FarmerProfile, 'uid' | 'createdAt'> = {
            fullName: registrationIntent?.fullName || firebaseUser.displayName || 'Farmer',
            email: firebaseUser.email || '',
            mobileNumber: registrationIntent?.mobileNumber || firebaseUser.phoneNumber || '',
            mobileVerified: false,
            smsConsent: false,
            smsConsentAt: '',
            state: 'Maharashtra',
            district: '',
            village: '',
            preferredLanguage: initialLang,
            gpsLat: 20.0984,
            gpsLng: 73.9271,
            profileImageUrl: firebaseUser.photoURL || '',
            kisanId: `KM-${firebaseUser.uid.slice(0, 6).toUpperCase()}`,
          };
          await createOrUpdateFarmerProfile(firebaseUser.uid, initialProfile);
          profile = { uid: firebaseUser.uid, ...initialProfile };
        }

        const adminFlag = await checkIsAdminUser(firebaseUser.uid, firebaseUser.email);

        // Priority 1: Core farmer data needed for dashboard & instant AI Assistant
        const [
          loadedFarms,
          loadedSoil,
          loadedSeeds,
          loadedTasks,
          loadedReminders,
          loadedSmsLogs,
          loadedAdvisories,
          loadedSchemes,
          loadedSavedSchemes,
          smsStatusInfo,
          loadedNotifications,
          loadedNotifPrefs,
          loadedSubscriptions,
          loadedSchemeProfile,
          loadedMarketPrices,
        ] = await Promise.all([
          fetchFarms(firebaseUser.uid),
          fetchSoilReports(firebaseUser.uid),
          fetchSeedInspections(firebaseUser.uid),
          fetchFarmTasks(firebaseUser.uid),
          fetchFarmReminders(firebaseUser.uid),
          fetchSmsDeliveryLogs(firebaseUser.uid),
          fetchAiAdvisories(firebaseUser.uid),
          fetchGovernmentSchemes().catch(() => [] as GovScheme[]),
          fetchSavedSchemes(firebaseUser.uid),
          fetchSmsGatewayInfo().catch(() => null),
          fetchUserNotifications(firebaseUser.uid).catch(() => [] as UserNotification[]),
          fetchNotificationPreferences(firebaseUser.uid),
          fetchSubscriptionStatus().catch(() => null),
          fetchFarmerSchemeProfile(firebaseUser.uid).catch(() => null),
          fetchSavedMarketPrices(firebaseUser.uid).catch(() => [] as MarketCropPrice[]),
        ]);

        if (cancelled) return;
        setIsAdmin(adminFlag);
        setFarmerProfile(profile);

        // Restore stored language unless user already switched during this session
        let storedLang: string | null = null;
        try {
          storedLang = localStorage.getItem(LANG_STORAGE_KEY);
        } catch {
          storedLang = null;
        }
        const resolvedLang: LanguageCode = manualLangSelectedRef.current
          ? language
          : storedLang === 'en' || storedLang === 'hi' || storedLang === 'mr'
          ? storedLang
          : profile.preferredLanguage || 'en';
        setLanguage(resolvedLang);
        try {
          localStorage.setItem(LANG_STORAGE_KEY, resolvedLang);
        } catch {
          // ignore storage restriction
        }

        setFarms(loadedFarms);
        setSoilReports(loadedSoil);
        setInspections(loadedSeeds);
        setTasks(loadedTasks);
        setReminders(loadedReminders);
        setSmsLogs(loadedSmsLogs);
        if (smsStatusInfo) {
          setSmsGateway(smsStatusInfo.gateway);
          setNowIst(smsStatusInfo.nowIst);
        }
        setAdvisories(loadedAdvisories);
        setSchemes(loadedSchemes);
        setSavedSchemes(loadedSavedSchemes);
        setSchemeProfile(loadedSchemeProfile);
        setMarketPrices(loadedMarketPrices);
        if (loadedNotifications.length > 0) {
          setNotifications(loadedNotifications);
        }
        setNotifPrefs(loadedNotifPrefs);
        notifPrefsRef.current = loadedNotifPrefs;
        setSubBundle(loadedSubscriptions);

        if (loadedFarms.length > 0) {
          setWeatherFarmId((prev) =>
            loadedFarms.some((f) => f.id === prev) ? prev : loadedFarms[0].id
          );
        }

        // Priority 2: Secondary community, lab, and directory lists load in background without blocking dashboard
        void (async () => {
          try {
            const [
              loadedStudents,
              loadedConnections,
              loadedAssistance,
              loadedResearch,
              loadedPosts,
              loadedLabs,
              loadedExperts,
              loadedSoilReqs,
              loadedLabReports,
              loadedVerifications,
              loadedMessages,
            ] = await Promise.all([
              fetchStudentProfiles().catch(() => [] as StudentProfile[]),
              fetchStudentConnections(firebaseUser.uid).catch(() => [] as StudentConnection[]),
              fetchFarmerStudentRequests().catch(() => [] as FarmerStudentRequest[]),
              fetchResearchProjects().catch(() => ({
                projects: [] as ResearchProject[],
                participants: [] as ResearchParticipant[],
              })),
              fetchKnowledgePosts().catch(() => [] as KnowledgePost[]),
              fetchLabProfiles().catch(() => [] as LabProfile[]),
              fetchExpertProfiles().catch(() => [] as ExpertProfile[]),
              fetchSoilTestingRequests(firebaseUser.uid).catch(() => [] as SoilTestingRequest[]),
              fetchLabReports(firebaseUser.uid).catch(() => [] as LabReport[]),
              fetchVerificationSubmissions(firebaseUser.uid, adminFlag).catch(
                () => [] as VerificationSubmission[]
              ),
              fetchDirectMessages(firebaseUser.uid).catch(() => [] as DirectMessage[]),
            ]);
            if (cancelled) return;
            setStudents(loadedStudents);
            setConnections(loadedConnections);
            setAssistanceRequests(loadedAssistance);
            setResearchProjects(loadedResearch.projects);
            setResearchParticipants(loadedResearch.participants);
            setKnowledgePosts(loadedPosts);
            setLabs(loadedLabs);
            setExperts(loadedExperts);
            setSoilRequests(loadedSoilReqs);
            setLabReports(loadedLabReports);
            setVerificationSubmissions(loadedVerifications);
            setDirectMessages(loadedMessages);

            if (loadedLabReports.length > 0) {
              const synced = await syncVerifiedLabReportsToSoilHealth(
                firebaseUser.uid,
                loadedLabReports,
                loadedSoil
              );
              if (!cancelled && synced.length > 0) {
                setSoilReports((prev) => [...synced, ...prev]);
              }
            }
          } catch {
            // background load non-blocking
          }
        })();

        // Daily deduplicated due/overdue reminder alert in-app
        const todayIstIso = smsStatusInfo?.nowIst?.dateIso || new Date().toISOString().slice(0, 10);
        const dueReminders = loadedReminders
          .filter((r) => !r.completed && !r.cancelled && r.reminderDate <= todayIstIso)
          .slice(0, 3);
        if (loadedNotifPrefs.services.schedule && loadedNotifPrefs.importantAlerts) {
          dueReminders.forEach((rem) => {
            void createUserNotification({
              recipientId: firebaseUser.uid,
              senderId: firebaseUser.uid,
              senderName: profile?.fullName || 'Krishi Mitra AI',
              type: 'schedule_reminder',
              title: rem.taskTitle,
              body: `${rem.farmName} · ${rem.reminderDate} ${rem.reminderTime} IST`,
              moduleTarget: 'schedule',
              important: true,
              relatedRecordId: rem.id,
              dedupeKey: `sched_due_${rem.id}_${todayIstIso}`,
              allowSelf: true,
            });
          });
        }

        // Background IST reminder reconciliation
        void (async () => {
          try {
            await createOrUpdateFarmerProfile(firebaseUser.uid, {
              fullName: profile.fullName,
              email: profile.email,
              mobileNumber: profile.mobileNumber,
              mobileVerified: profile.mobileVerified,
              smsConsent: profile.smsConsent,
              smsConsentAt: profile.smsConsentAt,
              state: profile.state,
              district: profile.district,
              village: profile.village,
              preferredLanguage: resolvedLang,
              gpsLat: profile.gpsLat,
              gpsLng: profile.gpsLng,
              profileImageUrl: profile.profileImageUrl,
              kisanId: profile.kisanId,
            });
            const reconciled = await syncReminderStatusesFromServer(
              firebaseUser.uid,
              loadedReminders,
              loadedSmsLogs
            );
            if (!cancelled) {
              setReminders(reconciled.reminders);
              setSmsGateway(reconciled.gateway);
              setNowIst(reconciled.nowIst);
              if (reconciled.newLogs.length > 0) {
                setSmsLogs((prev) => [...reconciled.newLogs, ...prev]);
              }
            }
          } catch {
            // background reconciliation non-blocking
          }
        })();
      } catch (err) {
        if (!cancelled) {
          setDataError(err instanceof Error ? err.message : 'Unable to load your farm records.');
        }
      } finally {
        if (!cancelled) {
          setDataLoading(false);
          setSchemesLoading(false);
          setSubLoading(false);
        }
      }
    };

    void loadAllData();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authReady, firebaseUser?.uid, isPasswordAccountUnverified, verifyTick]);

  // Active weather GPS coordinates (selected farm or farmer profile fallback)
  const selectedWeatherFarm = farms.find((f) => f.id === weatherFarmId) ?? farms[0] ?? null;
  const activeWeatherCoords = selectedWeatherFarm
    ? { lat: selectedWeatherFarm.lat, lng: selectedWeatherFarm.lng }
    : {
        lat: farmerProfile?.gpsLat ?? 20.0984,
        lng: farmerProfile?.gpsLng ?? 73.9271,
      };

  const refreshWeather = useCallback(
    async (lat: number, lng: number, lang: LanguageCode) => {
      setWeatherLoading(true);
      setWeatherError(null);
      try {
        const res = await fetchLiveWeather(lat, lng, lang);
        setWeatherProvider(res.provider);
        setWeatherForecast(res.forecast);
        setWeatherAlerts(res.alerts);

        const todayIso = new Date().toISOString().slice(0, 10);
        for (const alert of res.alerts) {
          if (alert.severity === 'Action Needed' || alert.severity === 'Watch') {
            void emitServiceNotification('weather', {
              type: 'weather_alert',
              title: alert.title,
              body: alert.detail,
              moduleTarget: 'weather',
              important: alert.severity === 'Action Needed',
              dedupeKey: `wx_${alert.id}_${todayIso}`,
            });
          }
        }
      } catch (err) {
        setWeatherError(err instanceof Error ? err.message : 'Unable to fetch weather forecast.');
      } finally {
        setWeatherLoading(false);
      }
    },
    [emitServiceNotification]
  );

  useEffect(() => {
    if (!farmerProfile) return;
    void refreshWeather(activeWeatherCoords.lat, activeWeatherCoords.lng, language);
  }, [farmerProfile, activeWeatherCoords.lat, activeWeatherCoords.lng, language, refreshWeather]);

  // Foreground IST Farm Schedule Alarm Watcher (checks every 15s)
  useEffect(() => {
    if (!firebaseUser || reminders.length === 0) return;

    const parseIstScheduledMs = (dateStr: string, timeStr: string): number | null => {
      const dm = (dateStr || '').trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
      if (!dm) return null;
      const y = Number(dm[1]);
      const mo = Number(dm[2]);
      const d = Number(dm[3]);
      let h = 8;
      let min = 0;
      const m12 = (timeStr || '').trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
      if (m12) {
        h = Number(m12[1]);
        min = Number(m12[2]);
        const p = m12[3].toUpperCase();
        if (p === 'PM' && h < 12) h += 12;
        if (p === 'AM' && h === 12) h = 0;
      } else {
        const m24 = (timeStr || '').trim().match(/^(\d{1,2}):(\d{2})$/);
        if (m24) {
          h = Number(m24[1]);
          min = Number(m24[2]);
        }
      }
      return Date.UTC(y, mo - 1, d, h, min, 0, 0) - (5 * 60 + 30) * 60 * 1000;
    };

    const checkAlarms = () => {
      const nowMs = Date.now();
      for (const rem of reminders) {
        if (!rem.alarmEnabled || rem.completed || rem.cancelled) continue;
        const scheduledMs = parseIstScheduledMs(rem.reminderDate, rem.reminderTime);
        if (!scheduledMs) continue;
        const leadMs = (rem.alarmMinutesBefore ?? 15) * 60 * 1000;
        const triggerMs = scheduledMs - leadMs;
        if (nowMs >= triggerMs && nowMs - scheduledMs <= 6 * 60 * 60 * 1000) {
          const mutedUntil = alarmMutedUntilRef.current[rem.id] ?? 0;
          if (nowMs < mutedUntil) continue;
          alarmMutedUntilRef.current[rem.id] = scheduledMs + 7 * 60 * 60 * 1000;
          setActiveAlarm(rem);
          playScheduleAlarmTone();
          if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
            try {
              new Notification(`${rem.taskTitle} (${rem.reminderTime} IST)`, {
                body: `${rem.farmName}${rem.cropName ? ` · ${rem.cropName}` : ''}`,
              });
            } catch {
              // ignore browser notification error
            }
          }
          break;
        }
      }
    };

    checkAlarms();
    const timer = window.setInterval(checkAlarms, 15000);
    return () => window.clearInterval(timer);
  }, [firebaseUser, reminders]);

  const handleLanguageChange = async (nextLang: LanguageCode) => {
    manualLangSelectedRef.current = true;
    setLanguage(nextLang);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, nextLang);
    } catch {
      // ignore storage restriction
    }
    if (firebaseUser && farmerProfile) {
      const updated = { ...farmerProfile, preferredLanguage: nextLang };
      setFarmerProfile(updated);
      try {
        await createOrUpdateFarmerProfile(firebaseUser.uid, {
          fullName: updated.fullName,
          email: updated.email,
          mobileNumber: updated.mobileNumber,
          mobileVerified: updated.mobileVerified,
          smsConsent: updated.smsConsent,
          smsConsentAt: updated.smsConsentAt,
          state: updated.state,
          district: updated.district,
          village: updated.village,
          preferredLanguage: nextLang,
          gpsLat: updated.gpsLat,
          gpsLng: updated.gpsLng,
          profileImageUrl: updated.profileImageUrl,
          kisanId: updated.kisanId,
        });
      } catch {
        // non-blocking preference sync
      }
    }
  };

  // --- Handlers ---

  const toastsCopy = MODULE_TRANSLATIONS[language].toasts;

  const handleCreateFarm = async (farm: Omit<FarmPlot, 'id' | 'farmerId' | 'createdAt'>) => {
    if (!firebaseUser) return;
    const created = await createFarm(firebaseUser.uid, farm);
    setFarms((prev) => [created, ...prev]);
    setWeatherFarmId(created.id);
    setOpenAddFarmForm(false);
    showToast('success', toastsCopy.farmCreated);
    void emitServiceNotification('farms', {
      type: 'farm_update',
      title: created.name,
      body: `${created.location} · ${created.crop} (${created.areaAcres} ${created.areaUnit})`,
      moduleTarget: 'farms',
      important: false,
      relatedRecordId: created.id,
      dedupeKey: `farm_create_${created.id}`,
    });
  };

  const handleUpdateFarm = async (
    farmId: string,
    updates: Partial<Omit<FarmPlot, 'id' | 'farmerId' | 'createdAt'>>
  ) => {
    await updateFarm(farmId, updates);
    setFarms((prev) => prev.map((f) => (f.id === farmId ? { ...f, ...updates } : f)));
    showToast('success', toastsCopy.farmUpdated);
  };

  const handleDeleteFarm = async (farmId: string) => {
    await deleteFarm(farmId);
    setFarms((prev) => prev.filter((f) => f.id !== farmId));
    if (weatherFarmId === farmId) {
      setWeatherFarmId('');
    }
    showToast('info', toastsCopy.farmDeleted);
  };

  const handleCreateSoilReport = async (
    report: Omit<SoilReport, 'id' | 'farmerId'>,
    file?: File
  ) => {
    if (!firebaseUser) return;
    const created = await createSoilReport(firebaseUser.uid, report, file);
    setSoilReports((prev) => [created, ...prev]);
    showToast('success', toastsCopy.soilSaved);
    void emitServiceNotification('soil', {
      type: 'soil_update',
      title: `${created.farmName} (${created.healthScore}/100)`,
      body: `${created.labName} · pH ${created.ph}`,
      moduleTarget: 'soil',
      important: created.status === 'Needs Attention',
      relatedRecordId: created.id,
      dedupeKey: `soil_${created.id}`,
    });
  };

  const handleUpdateSoilReport = async (
    reportId: string,
    updates: Partial<Omit<SoilReport, 'id' | 'farmerId' | 'farmId'>>,
    file?: File
  ) => {
    if (!firebaseUser) return;
    const uploaded = await updateSoilReport(firebaseUser.uid, reportId, updates, file);
    setSoilReports((prev) =>
      prev.map((r) =>
        r.id === reportId
          ? {
              ...r,
              ...updates,
              ...(uploaded.reportFileUrl ? { reportFileUrl: uploaded.reportFileUrl } : {}),
              ...(uploaded.reportFileName ? { reportFileName: uploaded.reportFileName } : {}),
            }
          : r
      )
    );
    showToast('success', toastsCopy.soilUpdated);
  };

  const handleCreateSeedInspection = async (
    record: Omit<SeedInspectionRecord, 'id' | 'farmerId'>,
    imageFile?: File
  ) => {
    if (!firebaseUser) return;
    const created = await createSeedInspection(firebaseUser.uid, record, imageFile);
    setInspections((prev) => [created, ...prev]);
    showToast('success', toastsCopy.seedVerified);
    void emitServiceNotification('seed', {
      type: 'seed_update',
      title: `${created.crop} (${created.variety})`,
      body: created.resultsSummary,
      moduleTarget: 'seed',
      important: created.qualityStatus === 'Flagged',
      relatedRecordId: created.id,
      dedupeKey: `seed_${created.id}`,
    });
  };

  const handleUpdateSeedInspection = async (
    inspectionId: string,
    updates: Partial<Omit<SeedInspectionRecord, 'id' | 'farmerId'>>,
    imageFile?: File
  ) => {
    if (!firebaseUser) return;
    const { imageUrl } = await updateSeedInspection(
      firebaseUser.uid,
      inspectionId,
      updates,
      imageFile
    );
    setInspections((prev) =>
      prev.map((rec) =>
        rec.id === inspectionId
          ? {
              ...rec,
              ...updates,
              ...(imageUrl !== undefined ? { imageUrl } : {}),
              updatedAtIso: new Date().toISOString(),
            }
          : rec
      )
    );
    showToast('success', toastsCopy.seedVerified);
  };

  const handleToggleTask = async (taskId: string, nextCompleted: boolean) => {
    await toggleFarmTask(taskId, nextCompleted);
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, completed: nextCompleted } : t))
    );
    showToast('success', toastsCopy.reminderCompleted);
  };

  const handleSaveReminder = async (input: {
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
  }) => {
    if (!firebaseUser) return;
    const saved = await saveFarmReminder(firebaseUser.uid, input, smsLogs);
    setReminders((prev) =>
      input.id
        ? prev.map((r) => (r.id === input.id ? saved.reminder : r))
        : [...prev, saved.reminder]
    );
    if (saved.task) {
      setTasks((prev) => [saved.task!, ...prev]);
    } else if (input.linkedTaskId) {
      setTasks((prev) =>
        prev.map((t) =>
          t.id === input.linkedTaskId
            ? {
                ...t,
                farmId: input.farmId,
                farmName: input.farmName,
                title: input.taskTitle,
                category: input.category,
                dueDate: input.reminderDate,
                dueTime: input.reminderTime,
                reminderEnabled: input.smsEnabled,
              }
            : t
        )
      );
    }
    if (input.smsConsent && farmerProfile && !farmerProfile.smsConsent) {
      setFarmerProfile((prev) =>
        prev ? { ...prev, smsConsent: true, smsConsentAt: new Date().toISOString() } : prev
      );
    }
    if (saved.newLogs.length > 0) {
      setSmsLogs((prev) => [...saved.newLogs, ...prev]);
    }
    showToast('success', toastsCopy.reminderSaved);
    void emitServiceNotification('schedule', {
      type: 'schedule_reminder',
      title: saved.reminder.taskTitle,
      body: `${saved.reminder.farmName} · ${saved.reminder.reminderDate} ${saved.reminder.reminderTime} IST`,
      moduleTarget: 'schedule',
      important: false,
      relatedRecordId: saved.reminder.id,
      dedupeKey: `sched_save_${saved.reminder.id}_${saved.reminder.reminderDate}`,
    });
  };

  const handleToggleReminderCompleted = async (
    reminder: FarmReminder,
    nextCompleted: boolean
  ) => {
    await toggleFarmReminderCompleted(reminder, nextCompleted);
    setReminders((prev) =>
      prev.map((r) => (r.id === reminder.id ? { ...r, completed: nextCompleted } : r))
    );
    if (reminder.linkedTaskId) {
      setTasks((prev) =>
        prev.map((t) =>
          t.id === reminder.linkedTaskId ? { ...t, completed: nextCompleted } : t
        )
      );
    }
    showToast('success', toastsCopy.reminderCompleted);
  };

  const handleCancelReminder = async (reminder: FarmReminder) => {
    await cancelFarmReminder(reminder);
    setReminders((prev) =>
      prev.map((r) =>
        r.id === reminder.id ? { ...r, cancelled: true, smsStatus: 'cancelled' } : r
      )
    );
    showToast('info', toastsCopy.reminderCancelled);
  };

  const handleDeleteReminder = async (reminder: FarmReminder) => {
    await deleteFarmReminder(reminder);
    setReminders((prev) => prev.filter((r) => r.id !== reminder.id));
    if (reminder.linkedTaskId) {
      setTasks((prev) => prev.filter((t) => t.id !== reminder.linkedTaskId));
    }
    showToast('info', toastsCopy.reminderDeleted);
  };

  const handleSendTestSms = async (params: {
    language: LanguageCode;
    farmName?: string;
    cropName?: string;
    taskTitle?: string;
  }) => {
    if (!firebaseUser) return { ok: false, error: 'Not signed in' };
    const res = await sendTestReminderSms(firebaseUser.uid, params);
    if (res.log) {
      setSmsLogs((prev) => [res.log!, ...prev]);
    }
    showToast(
      res.ok ? 'success' : 'error',
      res.ok ? toastsCopy.testSmsSent : res.error || toastsCopy.testSmsFailed
    );
    return { ok: res.ok, error: res.error };
  };

  const handleSyncReminders = async () => {
    if (!firebaseUser) return;
    const res = await syncReminderStatusesFromServer(firebaseUser.uid, reminders, smsLogs);
    setReminders(res.reminders);
    setSmsGateway(res.gateway);
    setNowIst(res.nowIst);
    if (res.newLogs.length > 0) {
      setSmsLogs((prev) => [...res.newLogs, ...prev]);
    }
  };

  const handleAskAi = async (
    params: AskAiParams,
    options?: {
      onDelta?: (chunk: string, accumulated: string) => void;
      signal?: AbortSignal;
    }
  ): Promise<AiAdvisoryRecord> => {
    if (!firebaseUser) throw new Error('Not signed in');
    const created = await askAndSaveAiAdvisoryStream(firebaseUser.uid, params, options);
    setAdvisories((prev) => [created, ...prev]);
    void emitServiceNotification('advice', {
      type: 'advisory_update',
      title: created.query.slice(0, 80),
      body: created.aiResponse.slice(0, 180),
      moduleTarget: 'advice',
      important: false,
      relatedRecordId: created.id,
      dedupeKey: `adv_${created.id}`,
    });
    if (notifPrefsRef.current?.services.assistant) {
      void emitServiceNotification('assistant', {
        type: 'advisory_update',
        title: created.category,
        body: created.aiResponse.slice(0, 180),
        moduleTarget: 'assistant',
        important: false,
        relatedRecordId: created.id,
        dedupeKey: `asst_${created.id}`,
      });
    }
    return created;
  };

  const handleDeleteAdvisory = async (advisoryId: string) => {
    await deleteAiAdvisory(advisoryId);
    setAdvisories((prev) => prev.filter((a) => a.id !== advisoryId));
  };

  const handleClearAdvisories = async () => {
    if (advisories.length === 0) return;
    await clearAiAdvisories(advisories.map((a) => a.id));
    setAdvisories([]);
  };

  const handleSaveSchemeProfile = async (profile: FarmerSchemeProfile) => {
    if (!firebaseUser) return;
    const saved = await saveFarmerSchemeProfile(firebaseUser.uid, profile);
    setSchemeProfile(saved);
    showToast('success', toastsCopy.prefsSaved);
  };

  const handleToggleSaveScheme = async (scheme: GovScheme) => {
    if (!firebaseUser) return;
    const existing = savedSchemes.find((s) => s.schemeId === scheme.id);
    if (existing) {
      await removeSavedScheme(existing.id);
      setSavedSchemes((prev) => prev.filter((s) => s.id !== existing.id));
      showToast('info', `${toastsCopy.schemeRemoved} (${scheme.name})`);
    } else {
      const saved = await saveSchemeToProfile(firebaseUser.uid, scheme.id, scheme.name);
      setSavedSchemes((prev) => [saved, ...prev]);
      showToast('success', `${toastsCopy.schemeSaved} (${scheme.name})`);
      void emitServiceNotification('schemes', {
        type: 'scheme_alert',
        title: scheme.name,
        body: `${scheme.benefits} · ${scheme.deadline}`,
        moduleTarget: 'schemes',
        important: false,
        relatedRecordId: scheme.id,
        dedupeKey: `scheme_${scheme.id}`,
      });
    }
  };

  const handleSaveNotificationPreferences = async (nextPrefs: NotificationPreferences) => {
    const saved = await saveNotificationPreferences(nextPrefs);
    setNotifPrefs(saved);
    notifPrefsRef.current = saved;
    showToast('success', toastsCopy.prefsSaved);
  };

  const handleAddMandiThreshold = async (
    commodity: string,
    targetPrice: number,
    condition: 'above' | 'below'
  ) => {
    if (!firebaseUser) return;
    const base = notifPrefs ?? getDefaultNotificationPreferences(firebaseUser.uid);
    const updated: NotificationPreferences = {
      ...base,
      mandiThresholds: [
        {
          id: `${Date.now()}`,
          commodity,
          targetPrice,
          condition,
        },
        ...base.mandiThresholds,
      ].slice(0, 10),
    };
    const saved = await saveNotificationPreferences(updated);
    setNotifPrefs(saved);
    notifPrefsRef.current = saved;
    showToast('success', `${toastsCopy.marketAlertCreated} (${commodity} ₹${targetPrice})`);
  };

  const handleMarketRecordsFetched = (records: MarketCropPrice[]) => {
    if (records.length > 0) {
      setMarketPrices(records);
    }
    const thresholds = notifPrefsRef.current?.mandiThresholds ?? [];
    if (thresholds.length === 0 || records.length === 0) return;
    const todayIso = new Date().toISOString().slice(0, 10);

    for (const threshold of thresholds) {
      const needle = threshold.commodity.trim().toLowerCase();
      if (!needle) continue;
      const hit = records.find((r) => {
        const matchesCrop = r.crop.toLowerCase().includes(needle);
        if (!matchesCrop) return false;
        return threshold.condition === 'above'
          ? r.modalPrice >= threshold.targetPrice
          : r.modalPrice <= threshold.targetPrice;
      });
      if (hit) {
        void emitServiceNotification('market', {
          type: 'market_alert',
          title: `${hit.crop} · ₹${hit.modalPrice}/qtl`,
          body: `${hit.mandi}, ${hit.district} (${hit.arrivalDate})`,
          moduleTarget: 'market',
          important: true,
          dedupeKey: `mandi_${threshold.id}_${hit.mandi}_${todayIso}`,
        });
      }
    }
  };

  const handleSaveProfile = async (updated: Omit<FarmerProfile, 'uid' | 'createdAt'>) => {
    if (!firebaseUser) return;
    await createOrUpdateFarmerProfile(firebaseUser.uid, updated);
    setFarmerProfile({ uid: firebaseUser.uid, ...updated });
    manualLangSelectedRef.current = true;
    setLanguage(updated.preferredLanguage);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, updated.preferredLanguage);
    } catch {
      // ignore storage restriction
    }
    showToast('success', toastsCopy.profileSaved);
  };

  const handleLogout = async () => {
    await logoutFarmer();
    setActiveModule('overview');
  };

  // --- Community (Agriculture Students, Lab Experts, Verification, Notifications & Messaging) ---

  const handleRegisterStudent = async (
    input: {
      fullName: string;
      email: string;
      mobileNumber: string;
      collegeName: string;
      universityName: string;
      course: StudentCourse;
      yearOfStudy: string;
      state: string;
      district: string;
      city: string;
      lat?: number;
      lng?: number;
      areasOfInterest: string[];
      profilePhotoUrl?: string;
      shareContactConsent: boolean;
      accreditationNote?: string;
    },
    photoFile?: File,
    docFile?: File
  ) => {
    if (!firebaseUser) return;
    const { student, submission } = await saveStudentRegistration(
      firebaseUser.uid,
      input,
      photoFile,
      docFile
    );
    setStudents((prev) => {
      const rest = prev.filter((s) => s.id !== student.id);
      return [student, ...rest];
    });
    setVerificationSubmissions((prev) => {
      const rest = prev.filter((v) => v.id !== submission.id);
      return [submission, ...rest];
    });
    showToast('success', toastsCopy.studentSaved);
    void emitServiceNotification('students', {
      type: 'verification_update',
      title: student.fullName,
      body: `${student.course} · ${student.collegeName}`,
      moduleTarget: 'students',
      important: false,
      relatedRecordId: student.id,
      dedupeKey: `stu_reg_${student.id}`,
    });
  };

  const handleSendConnection = async (input: {
    recipientId: string;
    recipientName: string;
    recipientRole: 'farmer' | 'student' | 'expert';
    locationLabel: string;
    message: string;
    requesterContact?: string;
  }) => {
    if (!firebaseUser || !farmerProfile) return;
    const myStudent = students.find((s) => s.userId === firebaseUser.uid);
    const created = await createStudentConnectionRequest({
      requesterId: firebaseUser.uid,
      requesterName: farmerProfile.fullName || 'Farmer',
      requesterRole: myStudent ? 'student' : 'farmer',
      recipientId: input.recipientId,
      recipientName: input.recipientName,
      recipientRole: input.recipientRole,
      locationLabel: input.locationLabel,
      message: input.message,
      requesterContact: input.requesterContact,
    });
    setConnections((prev) => [created, ...prev]);
    showToast('success', toastsCopy.connectionSent);
  };

  const handleRespondConnection = async (
    connection: StudentConnection,
    nextStatus: 'Accepted' | 'Rejected'
  ) => {
    if (!firebaseUser || !farmerProfile) return;
    const myStudent = students.find((s) => s.userId === firebaseUser.uid);
    const mySub = verificationSubmissions.find((v) => v.targetType === 'student');
    const consentedContact =
      nextStatus === 'Accepted' && myStudent?.shareContactConsent
        ? mySub?.mobileNumber || farmerProfile.mobileNumber || farmerProfile.email
        : undefined;

    await respondToStudentConnection({
      connection,
      responderId: firebaseUser.uid,
      responderName: farmerProfile.fullName || 'Student',
      nextStatus,
      consentedContact,
    });
    setConnections((prev) =>
      prev.map((c) =>
        c.id === connection.id
          ? {
              ...c,
              status: nextStatus,
              ...(consentedContact ? { recipientContact: consentedContact } : {}),
            }
          : c
      )
    );
    showToast('success', toastsCopy.connectionUpdated);
  };

  const handleCreateAssistanceRequest = async (
    input: {
      farmId: string;
      farmName: string;
      cropName: string;
      studentId?: string;
      studentName?: string;
      title: string;
      description: string;
      category: FarmerStudentRequestCategory;
      locationLabel: string;
    },
    photoFile?: File
  ) => {
    if (!firebaseUser || !farmerProfile) return;
    const created = await createFarmerStudentRequest(
      firebaseUser.uid,
      {
        farmerName: farmerProfile.fullName || 'Farmer',
        ...input,
      },
      photoFile
    );
    setAssistanceRequests((prev) => [created, ...prev]);
    showToast('success', toastsCopy.connectionSent);
  };

  const handleRespondAssistanceRequest = async (
    req: FarmerStudentRequest,
    observation: string,
    recommendation: string,
    nextStatus: 'In Progress' | 'Answered'
  ) => {
    if (!firebaseUser || !farmerProfile) return;
    const myStudent = students.find((s) => s.userId === firebaseUser.uid);
    const responderName = myStudent?.fullName || farmerProfile.fullName || 'Student';
    await respondToFarmerStudentRequest({
      request: req,
      studentUid: firebaseUser.uid,
      studentName: responderName,
      studentObservation: observation,
      studentRecommendation: recommendation,
      nextStatus,
    });
    setAssistanceRequests((prev) =>
      prev.map((r) =>
        r.id === req.id
          ? {
              ...r,
              studentId: firebaseUser.uid,
              studentName: responderName,
              respondedByUid: firebaseUser.uid,
              respondedByName: responderName,
              studentObservation: observation,
              studentRecommendation: recommendation,
              status: nextStatus,
            }
          : r
      )
    );
    showToast('success', toastsCopy.connectionUpdated);
  };

  const handleCloseAssistanceRequest = async (requestId: string) => {
    await closeFarmerStudentRequest(requestId);
    setAssistanceRequests((prev) =>
      prev.map((r) => (r.id === requestId ? { ...r, status: 'Closed' } : r))
    );
  };

  const handleCreateResearchProject = async (
    input: Omit<ResearchProject, 'id' | 'creatorId' | 'createdAtIso'>
  ) => {
    if (!firebaseUser) return;
    const created = await createResearchProject(firebaseUser.uid, input);
    setResearchProjects((prev) => [created, ...prev]);
  };

  const handleToggleJoinProject = async (projectId: string, joinedParticipantId?: string) => {
    if (!firebaseUser || !farmerProfile) return;
    if (joinedParticipantId) {
      await leaveResearchProject(joinedParticipantId);
      setResearchParticipants((prev) => prev.filter((p) => p.id !== joinedParticipantId));
    } else {
      const myStudent = students.find((s) => s.userId === firebaseUser.uid);
      const myExpert = experts.find((e) => e.userId === firebaseUser.uid);
      const role: 'farmer' | 'student' | 'expert' = myStudent
        ? 'student'
        : myExpert
        ? 'expert'
        : 'farmer';
      const created = await joinResearchProject({
        projectId,
        userId: firebaseUser.uid,
        userName: farmerProfile.fullName || 'Participant',
        role,
        institution: myStudent?.collegeName || myExpert?.organizationName,
      });
      setResearchParticipants((prev) => [created, ...prev]);
    }
  };

  const handleCreateKnowledgePost = async (
    input: Omit<KnowledgePost, 'id' | 'authorId' | 'createdAtIso'>
  ) => {
    if (!firebaseUser) return;
    const created = await createKnowledgePost(firebaseUser.uid, input);
    setKnowledgePosts((prev) => [created, ...prev]);
  };

  const handleRegisterLab = async (
    input: {
      existingLabId?: string;
      labName: string;
      authorizedContact: string;
      email: string;
      mobileNumber: string;
      state: string;
      district: string;
      city: string;
      address: string;
      lat: number;
      lng: number;
      services: string[];
      accreditation: string;
      operatingHours: string;
      shareContactConsent: boolean;
    },
    certFile?: File
  ) => {
    if (!firebaseUser) return;
    const { lab, submission } = await saveLabRegistration(firebaseUser.uid, input, certFile);
    setLabs((prev) => {
      const rest = prev.filter((l) => l.id !== lab.id);
      return [lab, ...rest];
    });
    setVerificationSubmissions((prev) => {
      const rest = prev.filter((v) => v.id !== submission.id);
      return [submission, ...rest];
    });
    showToast('success', toastsCopy.labSaved);
  };

  const handleRegisterExpert = async (
    input: {
      fullName: string;
      email: string;
      mobileNumber: string;
      qualification: string;
      specialization: string;
      experienceYears: number;
      organizationName: string;
      labId?: string;
      state: string;
      district: string;
      city: string;
      lat?: number;
      lng?: number;
      shareContactConsent: boolean;
    },
    docFile?: File
  ) => {
    if (!firebaseUser) return;
    const { expert, submission } = await saveExpertRegistration(firebaseUser.uid, input, docFile);
    setExperts((prev) => {
      const rest = prev.filter((e) => e.id !== expert.id);
      return [expert, ...rest];
    });
    setVerificationSubmissions((prev) => {
      const rest = prev.filter((v) => v.id !== submission.id);
      return [submission, ...rest];
    });
    showToast('success', toastsCopy.expertSaved);
  };

  const handleSubmitSoilTestRequest = async (input: {
    farm: FarmPlot;
    lab: LabProfile;
    sampleDate: string;
    notes: string;
  }) => {
    if (!firebaseUser || !farmerProfile) return;
    const created = await createSoilTestingRequest({
      farmerId: firebaseUser.uid,
      farmerName: farmerProfile.fullName || 'Farmer',
      farmId: input.farm.id,
      farmName: input.farm.name,
      farmLocation: input.farm.location,
      cropName: input.farm.crop || input.farm.crops?.[0] || 'General Crop',
      lab: input.lab,
      sampleDate: input.sampleDate,
      notes: input.notes,
      farmerContact: farmerProfile.mobileNumber || farmerProfile.email,
    });
    setSoilRequests((prev) => [created, ...prev]);
    showToast('success', toastsCopy.soilReqSubmitted);
  };

  const handleUpdateSoilTestStatus = async (
    req: SoilTestingRequest,
    nextStatus: 'Accepted' | 'Rejected' | 'Testing',
    rejectionReason?: string
  ) => {
    if (!firebaseUser) return;
    await updateSoilTestingRequestStatus({
      request: req,
      labActorUid: firebaseUser.uid,
      nextStatus,
      rejectionReason,
    });
    setSoilRequests((prev) =>
      prev.map((r) =>
        r.id === req.id
          ? {
              ...r,
              status: nextStatus,
              ...(rejectionReason ? { rejectionReason } : {}),
            }
          : r
      )
    );
    showToast('success', toastsCopy.soilReqUpdated);
  };

  const handlePublishLabReport = async (
    req: SoilTestingRequest,
    input: {
      testDate: string;
      ph: number;
      nitrogen: number;
      phosphorus: number;
      potassium: number;
      organicCarbon: number;
      electricalConductivity: number;
      micronutrients: string[];
      healthScore: number;
      status: 'Optimal' | 'Moderate' | 'Needs Attention';
      recommendations: string[];
    },
    reportFile?: File
  ) => {
    if (!firebaseUser) return;
    const createdReport = await publishVerifiedLabReport(
      firebaseUser.uid,
      req,
      input,
      reportFile
    );
    setLabReports((prev) => [createdReport, ...prev]);
    setSoilRequests((prev) =>
      prev.map((r) => (r.id === req.id ? { ...r, status: 'Completed' } : r))
    );

    if (req.farmerId === firebaseUser.uid) {
      const synced = await syncVerifiedLabReportsToSoilHealth(
        firebaseUser.uid,
        [createdReport],
        soilReports
      );
      if (synced.length > 0) {
        setSoilReports((prev) => [...synced, ...prev]);
      }
    }
    showToast('success', toastsCopy.labReportPublished);
  };

  const handleSendDirectMessage = async (
    input: {
      recipientId: string;
      recipientName: string;
      body: string;
    },
    moduleTarget: 'students' | 'labs'
  ) => {
    if (!firebaseUser || !farmerProfile) return;
    const created = await sendDirectMessage({
      senderId: firebaseUser.uid,
      senderName: farmerProfile.fullName || 'Farmer',
      recipientId: input.recipientId,
      recipientName: input.recipientName,
      body: input.body,
      moduleTarget,
    });
    setDirectMessages((prev) => [...prev, created]);
    showToast('success', toastsCopy.messageSent);
  };

  const handleAdminReview = async (
    submission: VerificationSubmission,
    nextStatus: VerificationStatus,
    notes: string
  ) => {
    if (!firebaseUser || !farmerProfile) return;
    await adminReviewVerification({
      adminUid: firebaseUser.uid,
      adminName: farmerProfile.fullName || 'Krishi Mitra Admin',
      submission,
      nextStatus,
      adminNotes: notes,
    });
    setVerificationSubmissions((prev) =>
      prev.map((v) =>
        v.id === submission.id ? { ...v, status: nextStatus, adminNotes: notes } : v
      )
    );
    if (submission.targetType === 'student') {
      setStudents((prev) =>
        prev.map((s) =>
          s.id === submission.targetId
            ? { ...s, verificationStatus: nextStatus, verificationNotes: notes }
            : s
        )
      );
    } else if (submission.targetType === 'lab') {
      setLabs((prev) =>
        prev.map((l) =>
          l.id === submission.targetId
            ? { ...l, verificationStatus: nextStatus, verificationNotes: notes }
            : l
        )
      );
    } else if (submission.targetType === 'expert') {
      setExperts((prev) =>
        prev.map((e) =>
          e.id === submission.targetId
            ? { ...e, verificationStatus: nextStatus, verificationNotes: notes }
            : e
        )
      );
    }
    showToast('success', toastsCopy.connectionUpdated);
  };

  const handleMarkNotificationRead = async (notificationId: string) => {
    await markNotificationRead(notificationId);
    setNotifications((prev) =>
      prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n))
    );
  };

  const handleMarkAllNotificationsRead = async () => {
    await markAllNotificationsRead(notifications);
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleDeleteNotification = async (notificationId: string) => {
    await deleteUserNotification(notificationId);
    setNotifications((prev) => prev.filter((n) => n.id !== notificationId));
    showToast('info', toastsCopy.notifDeleted);
  };

  // --- Paid Subscription Bundle Updaters ---
  const handleConsentSaved = (consent: LegalConsentRecord) => {
    setSubBundle((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        consents: [consent, ...prev.consents.filter((c) => c.moduleId !== consent.moduleId)],
      };
    });
  };

  const handleSubscriptionActivated = (sub: ModuleSubscription) => {
    setSubBundle((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        subscriptions: [sub, ...prev.subscriptions.filter((s) => s.moduleId !== sub.moduleId)],
      };
    });
    void emitServiceNotification(sub.moduleId, {
      type: 'subscription_update',
      title: MODULE_TRANSLATIONS[language].subscriptions.activeBadge,
      body: `${
        sub.moduleId === 'students'
          ? MODULE_TRANSLATIONS[language].subscriptions.studentsTitle
          : MODULE_TRANSLATIONS[language].subscriptions.labsTitle
      } · ₹${sub.amountInr}`,
      moduleTarget: sub.moduleId,
      important: true,
      relatedRecordId: sub.id,
      dedupeKey: `sub_act_${sub.id}`,
    });
  };

  const handleSubscriptionCancelled = (sub: ModuleSubscription) => {
    setSubBundle((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        subscriptions: [sub, ...prev.subscriptions.filter((s) => s.moduleId !== sub.moduleId)],
      };
    });
  };

  const handlePlanUpdated = (
    _plan: SubscriptionPlanConfig,
    plans: SubscriptionPlanConfig[]
  ) => {
    setSubBundle((prev) => (prev ? { ...prev, plans } : prev));
  };

  // --- Auth & Initial Load Gates ---

  const t = MOBILE_TRANSLATIONS[language];

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#FFFDF0] text-[#14291B] flex items-center justify-center">
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
        <div className="flex items-center gap-2.5 text-sm font-medium text-[#19733D]">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span>{t.navigation.loadingApp}</span>
        </div>
      </div>
    );
  }

  if (!firebaseUser || isPasswordAccountUnverified) {
    return (
      <>
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
        <AuthGate
          unverifiedUser={isPasswordAccountUnverified ? firebaseUser : null}
          language={language}
          onChangeLanguage={(next) => {
            manualLangSelectedRef.current = true;
            setLanguage(next);
            try {
              localStorage.setItem(LANG_STORAGE_KEY, next);
            } catch {
              // ignore storage restriction
            }
          }}
          onVerifiedRefresh={async () => {
            await auth.currentUser?.reload();
            await auth.currentUser?.getIdToken(true);
            setVerifyTick((tTick) => tTick + 1);
          }}
          onRegisteredProfileIntent={setRegistrationIntent}
        />
      </>
    );
  }

  if (dataLoading || !farmerProfile) {
    return (
      <div className="min-h-screen bg-[#FFFDF0] text-[#14291B] flex items-center justify-center p-4">
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
        <div className="text-center space-y-2.5">
          <Loader2 className="w-6 h-6 animate-spin text-[#19733D] mx-auto" />
          <p className="text-sm font-medium text-[#14291B]">{t.navigation.syncingProfile}</p>
          {dataError && <p className="text-xs text-[#DC2626]">{dataError}</p>}
        </div>
      </div>
    );
  }

  // --- Navigation helpers ---

  const getActiveBottomTab = (): MobileTab => {
    if (activeModule === 'farms') return 'farms';
    if (activeModule === 'advice') return 'advice';
    if (activeModule === 'schemes') return 'schemes';
    if (activeModule === 'assistant') return 'assistant';
    if (activeModule === 'profile') return 'profile';
    return 'dashboard';
  };

  const handleSelectBottomTab = (tab: MobileTab) => {
    setOpenAddFarmForm(false);
    if (tab === 'dashboard') setActiveModule('overview');
    else setActiveModule(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenModule = (mod: DashboardModule) => {
    setOpenAddFarmForm(false);
    setActiveModule(mod);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddFarmClick = () => {
    setOpenAddFarmForm(true);
    setActiveModule('farms');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isSubServiceView =
    activeModule === 'weather' ||
    activeModule === 'schedule' ||
    activeModule === 'soil' ||
    activeModule === 'seed' ||
    activeModule === 'market' ||
    activeModule === 'students' ||
    activeModule === 'labs' ||
    activeModule === 'about';

  const unreadNotificationsCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="min-h-screen bg-[#FFFDF0] text-[#14291B] flex flex-col">
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      <MobileHeader
        language={language}
        isDarkMode={isDarkMode}
        unreadNotificationsCount={unreadNotificationsCount}
        onChangeLanguage={(lang) => void handleLanguageChange(lang)}
        onOpenMenu={() => setQuickSheet('menu')}
        onToggleDarkMode={handleToggleDarkMode}
        onOpenNotifications={() => setNotificationsOpen(true)}
        onOpenHelpline={() => setQuickSheet('helpline')}
        onOpenProfile={() => handleOpenModule('profile')}
        onLogout={() => void handleLogout()}
        onGoHome={() => handleOpenModule('overview')}
      />

      {dataError && (
        <div className="max-w-5xl w-full mx-auto px-4 pt-3">
          <div className="bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B] text-xs font-medium px-4 py-2.5 rounded-xl">
            {dataError}
          </div>
        </div>
      )}

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 pt-5 pb-24">
        {isSubServiceView && (
          <button
            type="button"
            onClick={() => handleOpenModule('overview')}
            className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#19733D] hover:underline cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{t.navigation.backToDashboard}</span>
          </button>
        )}

        {activeModule === 'overview' && (
          <MobileDashboardHome
            language={language}
            farmerProfile={farmerProfile}
            farms={farms}
            tasks={tasks}
            advisories={advisories}
            weatherToday={weatherForecast[0] ?? null}
            weatherAlerts={weatherAlerts}
            weatherLoading={weatherLoading}
            onToggleTask={(taskId, next) => void handleToggleTask(taskId, next)}
            onAddFarm={handleAddFarmClick}
            onOpenModule={handleOpenModule}
            onOpenVoiceModal={() => setQuickSheet('voice')}
            onOpenHelplineModal={() => setQuickSheet('helpline')}
          />
        )}

        {activeModule === 'farms' && (
          <FarmManagementView
            key={openAddFarmForm ? 'add-farm' : 'list-farms'}
            language={language}
            farms={farms}
            defaultLat={farmerProfile.gpsLat}
            defaultLng={farmerProfile.gpsLng}
            initialShowAddForm={openAddFarmForm}
            onCreateFarm={handleCreateFarm}
            onUpdateFarm={handleUpdateFarm}
            onDeleteFarm={handleDeleteFarm}
          />
        )}

        {activeModule === 'advice' && (
          <AdviceView
            language={language}
            advisories={advisories}
            soilReports={soilReports}
            onOpenModule={handleOpenModule}
          />
        )}

        {activeModule === 'soil' && (
          <SoilHealthView
            language={language}
            farms={farms}
            reports={soilReports}
            farmerProfile={farmerProfile}
            onCreateReport={handleCreateSoilReport}
            onUpdateReport={handleUpdateSoilReport}
            onOpenFarms={() => handleOpenModule('farms')}
            onAskAiPlan={(promptText) => {
              setPendingVoicePrompt(promptText);
              handleOpenModule('assistant');
            }}
          />
        )}

        {activeModule === 'seed' && (
          <SeedInspectionView
            language={language}
            inspections={inspections}
            onCreateInspection={handleCreateSeedInspection}
            onUpdateInspection={handleUpdateSeedInspection}
          />
        )}

        {activeModule === 'weather' && (
          <WeatherView
            language={language}
            farms={farms}
            selectedFarmId={selectedWeatherFarm?.id ?? ''}
            onSelectFarm={setWeatherFarmId}
            forecast={weatherForecast}
            alerts={weatherAlerts}
            provider={weatherProvider}
            loading={weatherLoading}
            error={weatherError}
            onRefresh={() =>
              void refreshWeather(activeWeatherCoords.lat, activeWeatherCoords.lng, language)
            }
            activeCoords={activeWeatherCoords}
          />
        )}

        {activeModule === 'schedule' && (
          <FarmScheduleView
            reminders={reminders}
            logs={smsLogs}
            farms={farms}
            farmerProfile={farmerProfile}
            language={language}
            smsGateway={smsGateway}
            nowIst={nowIst}
            onSaveReminder={handleSaveReminder}
            onToggleCompleted={handleToggleReminderCompleted}
            onCancelReminder={handleCancelReminder}
            onDeleteReminder={handleDeleteReminder}
            onSendTestSms={handleSendTestSms}
            onSyncStatus={handleSyncReminders}
            onOpenFarms={() => handleOpenModule('farms')}
            onOpenProfile={() => handleOpenModule('profile')}
          />
        )}

        {activeModule === 'market' && (
          <MarketAnalysisView
            language={language}
            farmerId={farmerProfile.uid}
            defaultState={farmerProfile.state || 'Maharashtra'}
            onAddPriceThreshold={handleAddMandiThreshold}
            onRecordsFetched={handleMarketRecordsFetched}
          />
        )}

        {activeModule === 'schemes' && (
          <GovSchemesView
            language={language}
            schemes={schemes}
            savedSchemes={savedSchemes}
            loading={schemesLoading}
            farmerProfile={farmerProfile}
            farms={farms}
            schemeProfile={schemeProfile}
            onSaveSchemeProfile={handleSaveSchemeProfile}
            onToggleSaveScheme={handleToggleSaveScheme}
            onApply={(scheme) => setModal({ type: 'scheme', scheme })}
          />
        )}

        {activeModule === 'about' && (
          <AboutUsView language={language} onNavigate={handleOpenModule} />
        )}

        {activeModule === 'students' && (
          <PaidModuleGate
            moduleId="students"
            language={language}
            userProfile={farmerProfile}
            isAdmin={isAdmin}
            bundle={subBundle}
            loadingBundle={subLoading}
            onConsentSaved={handleConsentSaved}
            onSubscriptionActivated={handleSubscriptionActivated}
            onSubscriptionCancelled={handleSubscriptionCancelled}
            onPlanUpdated={handlePlanUpdated}
            onShowToast={showToast}
          >
            <StudentsModuleView
              language={language}
              farmerProfile={farmerProfile}
              farms={farms}
              isAdmin={isAdmin}
              students={students}
              connections={connections}
              assistanceRequests={assistanceRequests}
              researchProjects={researchProjects}
              researchParticipants={researchParticipants}
              knowledgePosts={knowledgePosts}
              verificationSubmissions={verificationSubmissions}
              directMessages={directMessages}
              onRegisterStudent={handleRegisterStudent}
              onSendConnection={handleSendConnection}
              onRespondConnection={handleRespondConnection}
              onCreateAssistanceRequest={handleCreateAssistanceRequest}
              onRespondAssistanceRequest={handleRespondAssistanceRequest}
              onCloseAssistanceRequest={handleCloseAssistanceRequest}
              onCreateResearchProject={handleCreateResearchProject}
              onToggleJoinProject={handleToggleJoinProject}
              onCreateKnowledgePost={handleCreateKnowledgePost}
              onSendDirectMessage={(msgInput) => handleSendDirectMessage(msgInput, 'students')}
              onAdminReview={handleAdminReview}
            />
          </PaidModuleGate>
        )}

        {activeModule === 'labs' && (
          <PaidModuleGate
            moduleId="labs"
            language={language}
            userProfile={farmerProfile}
            isAdmin={isAdmin}
            bundle={subBundle}
            loadingBundle={subLoading}
            onConsentSaved={handleConsentSaved}
            onSubscriptionActivated={handleSubscriptionActivated}
            onSubscriptionCancelled={handleSubscriptionCancelled}
            onPlanUpdated={handlePlanUpdated}
            onShowToast={showToast}
          >
            <LabsExpertsModuleView
              language={language}
              farmerProfile={farmerProfile}
              farms={farms}
              isAdmin={isAdmin}
              labs={labs}
              experts={experts}
              soilRequests={soilRequests}
              labReports={labReports}
              verificationSubmissions={verificationSubmissions}
              directMessages={directMessages}
              onRegisterLab={handleRegisterLab}
              onRegisterExpert={handleRegisterExpert}
              onSubmitSoilTestRequest={handleSubmitSoilTestRequest}
              onUpdateSoilTestStatus={handleUpdateSoilTestStatus}
              onPublishLabReport={handlePublishLabReport}
              onSendDirectMessage={(msgInput) => handleSendDirectMessage(msgInput, 'labs')}
              onAdminReview={handleAdminReview}
              onOpenSoilHealth={() => handleOpenModule('soil')}
              onOpenFarms={() => handleOpenModule('farms')}
            />
          </PaidModuleGate>
        )}

        {activeModule === 'assistant' && (
          <AiAssistantView
            farmerProfile={farmerProfile}
            farms={farms}
            soilReports={soilReports}
            seedInspections={inspections}
            weatherToday={weatherForecast[0] ?? null}
            weatherForecast={weatherForecast}
            weatherAlerts={weatherAlerts}
            marketPrices={marketPrices}
            reminders={reminders}
            tasks={tasks}
            schemes={schemes}
            savedSchemes={savedSchemes}
            schemeProfile={schemeProfile}
            assistanceRequests={assistanceRequests}
            labReports={labReports}
            advisories={advisories}
            language={language}
            initialPrompt={pendingVoicePrompt}
            onClearInitialPrompt={() => setPendingVoicePrompt('')}
            onAskAi={handleAskAi}
            onDeleteAdvisory={handleDeleteAdvisory}
            onClearAdvisories={handleClearAdvisories}
          />
        )}

        {activeModule === 'profile' && (
          <ProfileView
            farmerProfile={farmerProfile}
            farms={farms}
            language={language}
            smsGateway={smsGateway}
            notificationPreferences={notifPrefs}
            onChangeLanguage={(lang) => void handleLanguageChange(lang)}
            onSaveProfile={handleSaveProfile}
            onSaveNotificationPreferences={handleSaveNotificationPreferences}
            onMobileVerified={(verifiedMobile) =>
              setFarmerProfile((prev) =>
                prev ? { ...prev, mobileNumber: verifiedMobile, mobileVerified: true } : prev
              )
            }
            onShowToast={showToast}
            onLogout={handleLogout}
          />
        )}
      </main>

      <BottomNav
        activeTab={getActiveBottomTab()}
        language={language}
        onSelectTab={handleSelectBottomTab}
      />

      <QuickSheetModal
        sheet={quickSheet}
        language={language}
        onClose={() => setQuickSheet(null)}
        onOpenModule={handleOpenModule}
        onSendVoicePrompt={(prompt) => {
          setPendingVoicePrompt(prompt);
          setQuickSheet(null);
          handleOpenModule('assistant');
        }}
      />

      <NotificationsModal
        open={notificationsOpen}
        language={language}
        notifications={notifications}
        onClose={() => setNotificationsOpen(false)}
        onMarkRead={handleMarkNotificationRead}
        onMarkAllRead={handleMarkAllNotificationsRead}
        onDeleteNotification={handleDeleteNotification}
        onNavigateModule={handleOpenModule}
      />

      <InfoModal
        modal={modal}
        language={language}
        farmerProfile={farmerProfile}
        isSaved={Boolean(
          modal && savedSchemes.some((s) => s.schemeId === modal.scheme.id)
        )}
        onSaveScheme={handleToggleSaveScheme}
        onClose={() => setModal(null)}
      />

      {activeAlarm && (
        <div
          role="alertdialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md bg-white border-2 border-[#19733D] rounded-2xl p-6 shadow-lg space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5 text-[#19733D]">
                <div className="w-10 h-10 rounded-xl bg-[#E7EDE0] flex items-center justify-center shrink-0">
                  <BellRing className="w-5 h-5 animate-bounce" />
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#19733D]">
                    {language === 'hi'
                      ? 'कृषि कार्य अलार्म (IST)'
                      : language === 'mr'
                      ? 'शेत काम अलार्म (IST)'
                      : 'Farm Schedule Alarm (IST)'}
                  </p>
                  <h2 className="font-serif-heading font-bold text-lg text-[#14291B]">
                    {activeAlarm.taskTitle}
                  </h2>
                </div>
              </div>
              <button
                type="button"
                aria-label="Dismiss"
                onClick={() => setActiveAlarm(null)}
                className="p-1.5 rounded-lg text-[#4A6151] hover:bg-[#FFFDF0] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-[#FFFDF0] border border-[#DDE3D5] text-xs space-y-1 text-[#385040]">
              <p className="font-semibold text-[#14291B]">
                {activeAlarm.farmName}
                {activeAlarm.cropName ? ` · ${activeAlarm.cropName}` : ''}
              </p>
              <p className="tabular-nums">
                {activeAlarm.reminderDate} · {activeAlarm.reminderTime} IST
              </p>
              {activeAlarm.description && <p>{activeAlarm.description}</p>}
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  alarmMutedUntilRef.current[activeAlarm.id] = Date.now() + 10 * 60 * 1000;
                  setActiveAlarm(null);
                }}
                className="px-3.5 py-2 text-xs font-semibold text-[#14291B] bg-[#FFFDF0] border border-[#DDE3D5] hover:border-[#19733D] rounded-xl cursor-pointer"
              >
                {language === 'hi'
                  ? '10 मिनट स्नूज़'
                  : language === 'mr'
                  ? '१० मिनिटे स्नूझ'
                  : 'Snooze 10m'}
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = activeAlarm;
                  setActiveAlarm(null);
                  void handleToggleReminderCompleted(target, true);
                }}
                className="inline-flex items-center gap-1 px-4 py-2 text-xs font-semibold text-white bg-[#19733D] hover:bg-[#145A30] rounded-xl cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>
                  {language === 'hi'
                    ? 'पूर्ण चिह्नित करें'
                    : language === 'mr'
                    ? 'पूर्ण झाले'
                    : 'Mark Done'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
