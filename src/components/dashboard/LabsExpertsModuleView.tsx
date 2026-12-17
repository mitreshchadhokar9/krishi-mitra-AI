import React, { useMemo, useRef, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  FileText,
  FlaskConical,
  MapPin,
  MessageSquare,
  Microscope,
  Navigation,
  Search,
  Send,
  ShieldAlert,
  ShieldCheck,
  UploadCloud,
  X,
} from 'lucide-react';
import {
  DirectMessage,
  ExpertProfile,
  FarmerProfile,
  FarmPlot,
  LabProfile,
  LabReport,
  LanguageCode,
  SoilTestingRequest,
  VerificationStatus,
  VerificationSubmission,
} from '../../types/krishi';
import { COMMUNITY_TRANSLATIONS } from '../../data/communityTranslations';
import { buildThreadId, calculateDistanceKm } from '../../services/communityBackend';

interface LabsExpertsModuleViewProps {
  language: LanguageCode;
  farmerProfile: FarmerProfile;
  farms: FarmPlot[];
  isAdmin: boolean;
  labs: LabProfile[];
  experts: ExpertProfile[];
  soilRequests: SoilTestingRequest[];
  labReports: LabReport[];
  verificationSubmissions: VerificationSubmission[];
  directMessages: DirectMessage[];
  onRegisterLab: (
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
  ) => Promise<void>;
  onRegisterExpert: (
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
  ) => Promise<void>;
  onSubmitSoilTestRequest: (input: {
    farm: FarmPlot;
    lab: LabProfile;
    sampleDate: string;
    notes: string;
  }) => Promise<void>;
  onUpdateSoilTestStatus: (
    req: SoilTestingRequest,
    nextStatus: 'Accepted' | 'Rejected' | 'Testing',
    rejectionReason?: string
  ) => Promise<void>;
  onPublishLabReport: (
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
  ) => Promise<void>;
  onSendDirectMessage: (input: {
    recipientId: string;
    recipientName: string;
    body: string;
  }) => Promise<void>;
  onAdminReview: (
    submission: VerificationSubmission,
    nextStatus: VerificationStatus,
    notes: string
  ) => Promise<void>;
  onOpenSoilHealth: () => void;
  onOpenFarms: () => void;
}

type LabsTab =
  | 'directory'
  | 'labDashboard'
  | 'registerLab'
  | 'registerExpert'
  | 'messages'
  | 'admin';

export const LabsExpertsModuleView: React.FC<LabsExpertsModuleViewProps> = ({
  language,
  farmerProfile,
  farms,
  isAdmin,
  labs,
  experts,
  soilRequests,
  labReports,
  verificationSubmissions,
  directMessages,
  onRegisterLab,
  onRegisterExpert,
  onSubmitSoilTestRequest,
  onUpdateSoilTestStatus,
  onPublishLabReport,
  onSendDirectMessage,
  onAdminReview,
  onOpenSoilHealth,
  onOpenFarms,
}) => {
  const copy = COMMUNITY_TRANSLATIONS[language];
  const lb = copy.labs;
  const cm = copy.common;

  const myLab = labs.find((l) => l.ownerId === farmerProfile.uid) ?? null;
  const myExpert = experts.find((ex) => ex.userId === farmerProfile.uid) ?? null;
  const myLabSub = verificationSubmissions.find(
    (s) => s.userId === farmerProfile.uid && s.targetType === 'lab'
  );
  const myExpSub = verificationSubmissions.find(
    (s) => s.userId === farmerProfile.uid && s.targetType === 'expert'
  );

  const [tab, setTab] = useState<LabsTab>('directory');
  const [directoryType, setDirectoryType] = useState<'labs' | 'experts'>('labs');
  const [statusBanner, setStatusBanner] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  // Filters
  const [searchText, setSearchText] = useState('');
  const [stateFilter, setStateFilter] = useState('ALL');
  const [districtFilter, setDistrictFilter] = useState('');
  const [cityFilter, setCityFilter] = useState('');
  const [serviceOrSpecFilter, setServiceOrSpecFilter] = useState('');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [sortNearest, setSortNearest] = useState(false);

  // Soil Testing Booking Modal
  const [bookingLab, setBookingLab] = useState<LabProfile | null>(null);
  const [bookFarmId, setBookFarmId] = useState(farms[0]?.id ?? '');
  const [bookDate, setBookDate] = useState(new Date().toISOString().slice(0, 10));
  const [bookNotes, setBookNotes] = useState('');
  const [submittingBook, setSubmittingBook] = useState(false);

  // Lab Registration Form
  const labCertRef = useRef<HTMLInputElement | null>(null);
  const [labName, setLabName] = useState(myLab?.labName || '');
  const [labContact, setLabContact] = useState(
    myLab?.authorizedContact || farmerProfile.fullName
  );
  const [labEmail, setLabEmail] = useState(myLabSub?.email || farmerProfile.email);
  const [labMobile, setLabMobile] = useState(
    myLabSub?.mobileNumber || farmerProfile.mobileNumber
  );
  const [labState, setLabState] = useState(myLab?.state || farmerProfile.state);
  const [labDistrict, setLabDistrict] = useState(myLab?.district || farmerProfile.district);
  const [labCity, setLabCity] = useState(myLab?.city || farmerProfile.village);
  const [labAddress, setLabAddress] = useState(myLab?.address || '');
  const [labLat, setLabLat] = useState(
    myLab?.lat ? String(myLab.lat) : String(farmerProfile.gpsLat || '20.0984')
  );
  const [labLng, setLabLng] = useState(
    myLab?.lng ? String(myLab.lng) : String(farmerProfile.gpsLng || '73.9271')
  );
  const [labServices, setLabServices] = useState(myLab?.services.join(', ') || '');
  const [labAccreditation, setLabAccreditation] = useState(myLab?.accreditation || '');
  const [labHours, setLabHours] = useState(myLab?.operatingHours || '9:00 AM - 6:00 PM');
  const [labConsent, setLabConsent] = useState(myLab?.shareContactConsent ?? false);
  const [labCertFile, setLabCertFile] = useState<File | undefined>(undefined);
  const [savingLab, setSavingLab] = useState(false);

  // Expert Registration Form
  const expDocRef = useRef<HTMLInputElement | null>(null);
  const [expName, setExpName] = useState(myExpert?.fullName || farmerProfile.fullName);
  const [expEmail, setExpEmail] = useState(myExpSub?.email || farmerProfile.email);
  const [expMobile, setExpMobile] = useState(
    myExpSub?.mobileNumber || farmerProfile.mobileNumber
  );
  const [expQual, setExpQual] = useState(myExpert?.qualification || '');
  const [expSpec, setExpSpec] = useState(myExpert?.specialization || '');
  const [expYears, setExpYears] = useState(String(myExpert?.experienceYears ?? '5'));
  const [expOrg, setExpOrg] = useState(myExpert?.organizationName || '');
  const [expState, setExpState] = useState(myExpert?.state || farmerProfile.state);
  const [expDistrict, setExpDistrict] = useState(
    myExpert?.district || farmerProfile.district
  );
  const [expCity, setExpCity] = useState(myExpert?.city || farmerProfile.village);
  const [expConsent, setExpConsent] = useState(myExpert?.shareContactConsent ?? false);
  const [expDocFile, setExpDocFile] = useState<File | undefined>(undefined);
  const [savingExp, setSavingExp] = useState(false);

  // Lab Report Entry Modal / Form
  const labReportFileRef = useRef<HTMLInputElement | null>(null);
  const [reportingRequest, setReportingRequest] = useState<SoilTestingRequest | null>(null);
  const [repDate, setRepDate] = useState(new Date().toISOString().slice(0, 10));
  const [repPh, setRepPh] = useState('7.0');
  const [repN, setRepN] = useState('240');
  const [repP, setRepP] = useState('42');
  const [repK, setRepK] = useState('290');
  const [repOc, setRepOc] = useState('0.68');
  const [repEc, setRepEc] = useState('0.45');
  const [repMicros, setRepMicros] = useState('Zinc (Zn): 1.2 ppm\nIron (Fe): 4.5 ppm');
  const [repScore, setRepScore] = useState('82');
  const [repStatus, setRepStatus] = useState<'Optimal' | 'Moderate' | 'Needs Attention'>(
    'Optimal'
  );
  const [repRecs, setRepRecs] = useState('');
  const [repFile, setRepFile] = useState<File | undefined>(undefined);
  const [publishingReport, setPublishingReport] = useState(false);

  // Rejection Reason Map
  const [rejectReasonMap, setRejectReasonMap] = useState<Record<string, string>>({});

  // Messages
  const [chatPeer, setChatPeer] = useState<{ uid: string; name: string } | null>(null);
  const [chatInput, setChatInput] = useState('');
  const [sendingChat, setSendingChat] = useState(false);

  // Admin review
  const [adminNotesMap, setAdminNotesMap] = useState<Record<string, string>>({});
  const [reviewingId, setReviewingId] = useState<string | null>(null);

  const activeUserCoords = farms[0]
    ? { lat: farms[0].lat, lng: farms[0].lng }
    : { lat: farmerProfile.gpsLat, lng: farmerProfile.gpsLng };

  const uniqueStates = useMemo(
    () =>
      [...new Set([...labs.map((l) => l.state), ...experts.map((e) => e.state)].filter(Boolean))].sort(
        (a, b) => a.localeCompare(b)
      ),
    [labs, experts]
  );

  const filteredLabs = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    const dF = districtFilter.trim().toLowerCase();
    const cF = cityFilter.trim().toLowerCase();
    const sF = serviceOrSpecFilter.trim().toLowerCase();

    const mapped = labs
      .filter((l) => {
        if (verifiedOnly && l.verificationStatus !== 'Verified') return false;
        if (stateFilter !== 'ALL' && l.state !== stateFilter) return false;
        if (dF && !l.district.toLowerCase().includes(dF)) return false;
        if (cF && !l.city.toLowerCase().includes(cF)) return false;
        if (sF && !l.services.some((sv) => sv.toLowerCase().includes(sF))) return false;
        if (q) {
          const hay = [l.labName, l.city, l.district, l.state, l.accreditation, ...l.services]
            .join(' ')
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .map((l) => ({
        lab: l,
        distanceKm: calculateDistanceKm(activeUserCoords.lat, activeUserCoords.lng, l.lat, l.lng),
      }));

    if (sortNearest) {
      mapped.sort((a, b) => {
        if (a.distanceKm === null && b.distanceKm === null) return 0;
        if (a.distanceKm === null) return 1;
        if (b.distanceKm === null) return -1;
        return a.distanceKm - b.distanceKm;
      });
    }
    return mapped;
  }, [
    labs,
    verifiedOnly,
    stateFilter,
    districtFilter,
    cityFilter,
    serviceOrSpecFilter,
    searchText,
    sortNearest,
    activeUserCoords.lat,
    activeUserCoords.lng,
  ]);

  const filteredExperts = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    const dF = districtFilter.trim().toLowerCase();
    const cF = cityFilter.trim().toLowerCase();
    const sF = serviceOrSpecFilter.trim().toLowerCase();

    return experts.filter((e) => {
      if (verifiedOnly && e.verificationStatus !== 'Verified') return false;
      if (stateFilter !== 'ALL' && e.state !== stateFilter) return false;
      if (dF && !e.district.toLowerCase().includes(dF)) return false;
      if (cF && !e.city.toLowerCase().includes(cF)) return false;
      if (sF && !e.specialization.toLowerCase().includes(sF)) return false;
      if (q) {
        const hay = [
          e.fullName,
          e.qualification,
          e.specialization,
          e.organizationName,
          e.city,
          e.district,
          e.state,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [experts, verifiedOnly, stateFilter, districtFilter, cityFilter, serviceOrSpecFilter, searchText]);

  const myFarmerSoilRequests = soilRequests.filter((r) => r.farmerId === farmerProfile.uid);
  const myIncomingLabRequests = soilRequests.filter((r) => r.labOwnerId === farmerProfile.uid);

  const badgeClass = (status: VerificationStatus) => {
    if (status === 'Verified') return 'bg-[#E3F1E8] text-[#19733D] border-[#C5E2CE]';
    if (status === 'Under Review') return 'bg-[#E4F0FA] text-[#1D5E96] border-[#C6DCF0]';
    if (status === 'Rejected') return 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]';
    return 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]';
  };

  const handleDetectGps = () => {
    if (!navigator.geolocation) {
      setErrorBanner(cm.distanceUnavailable);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLabLat(pos.coords.latitude.toFixed(4));
        setLabLng(pos.coords.longitude.toFixed(4));
      },
      () => setErrorBanner(cm.distanceUnavailable)
    );
  };

  const handleLabSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingLab(true);
    setErrorBanner(null);
    setStatusBanner(null);
    try {
      await onRegisterLab(
        {
          existingLabId: myLab?.id,
          labName: labName.trim(),
          authorizedContact: labContact.trim(),
          email: labEmail.trim(),
          mobileNumber: labMobile.trim(),
          state: labState.trim(),
          district: labDistrict.trim(),
          city: labCity.trim(),
          address: labAddress.trim(),
          lat: Number(labLat) || 20.0984,
          lng: Number(labLng) || 73.9271,
          services: labServices
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          accreditation: labAccreditation.trim(),
          operatingHours: labHours.trim(),
          shareContactConsent: labConsent,
        },
        labCertFile
      );
      setStatusBanner(cm.pendingReviewBanner);
      setLabCertFile(undefined);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Error');
    } finally {
      setSavingLab(false);
    }
  };

  const handleExpertSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingExp(true);
    setErrorBanner(null);
    setStatusBanner(null);
    try {
      await onRegisterExpert(
        {
          fullName: expName.trim(),
          email: expEmail.trim(),
          mobileNumber: expMobile.trim(),
          qualification: expQual.trim(),
          specialization: expSpec.trim(),
          experienceYears: Number(expYears) || 0,
          organizationName: expOrg.trim(),
          labId: myLab?.id,
          state: expState.trim(),
          district: expDistrict.trim(),
          city: expCity.trim(),
          lat: farmerProfile.gpsLat,
          lng: farmerProfile.gpsLng,
          shareContactConsent: expConsent,
        },
        expDocFile
      );
      setStatusBanner(cm.pendingReviewBanner);
      setExpDocFile(undefined);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Error');
    } finally {
      setSavingExp(false);
    }
  };

  const handleBookSoilTest = async (e: React.FormEvent) => {
    e.preventDefault();
    const chosenFarm = farms.find((f) => f.id === bookFarmId) ?? farms[0];
    if (!bookingLab || !chosenFarm) return;
    setSubmittingBook(true);
    setErrorBanner(null);
    try {
      await onSubmitSoilTestRequest({
        farm: chosenFarm,
        lab: bookingLab,
        sampleDate: bookDate,
        notes: bookNotes.trim(),
      });
      setBookingLab(null);
      setBookNotes('');
      setTab('labDashboard');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Error');
    } finally {
      setSubmittingBook(false);
    }
  };

  const handlePublishReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportingRequest) return;
    setPublishingReport(true);
    setErrorBanner(null);
    try {
      await onPublishLabReport(
        reportingRequest,
        {
          testDate: repDate,
          ph: Number(repPh) || 7.0,
          nitrogen: Number(repN) || 0,
          phosphorus: Number(repP) || 0,
          potassium: Number(repK) || 0,
          organicCarbon: Number(repOc) || 0,
          electricalConductivity: Number(repEc) || 0,
          micronutrients: repMicros
            .split('\n')
            .map((x) => x.trim())
            .filter(Boolean),
          healthScore: Math.max(0, Math.min(100, Number(repScore) || 0)),
          status: repStatus,
          recommendations: repRecs
            .split('\n')
            .map((x) => x.trim())
            .filter(Boolean),
        },
        repFile
      );
      setReportingRequest(null);
      setRepFile(undefined);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Error');
    } finally {
      setPublishingReport(false);
    }
  };

  const activeThreadMessages = useMemo(() => {
    if (!chatPeer) return [];
    const tId = buildThreadId(farmerProfile.uid, chatPeer.uid);
    return directMessages.filter((m) => m.threadId === tId);
  }, [chatPeer, directMessages, farmerProfile.uid]);

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatPeer || !chatInput.trim()) return;
    setSendingChat(true);
    try {
      await onSendDirectMessage({
        recipientId: chatPeer.uid,
        recipientName: chatPeer.name,
        body: chatInput.trim(),
      });
      setChatInput('');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Error');
    } finally {
      setSendingChat(false);
    }
  };

  const tabs: { id: LabsTab; label: string }[] = [
    { id: 'directory', label: lb.tabs.directory },
    { id: 'labDashboard', label: lb.tabs.labDashboard },
    { id: 'registerLab', label: lb.tabs.registerLab },
    { id: 'registerExpert', label: lb.tabs.registerExpert },
    { id: 'messages', label: lb.tabs.messages },
    ...(isAdmin ? [{ id: 'admin' as LabsTab, label: lb.tabs.admin }] : []),
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif-heading font-bold text-2xl text-[#14291B] flex items-center gap-2">
          <Microscope className="w-6 h-6 text-[#19733D]" />
          <span>{lb.title}</span>
        </h1>
        <p className="text-sm text-[#4A6151] mt-1">{lb.subtitle}</p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#DDE3D5] pb-3">
        {tabs.map((tItem) => (
          <button
            key={tItem.id}
            type="button"
            onClick={() => setTab(tItem.id)}
            className={`px-3.5 py-2 text-xs font-semibold rounded-xl transition-colors cursor-pointer ${
              tab === tItem.id
                ? 'bg-[#19733D] text-white'
                : 'bg-white border border-[#DDE3D5] text-[#14291B] hover:border-[#19733D]'
            }`}
          >
            {tItem.label}
          </button>
        ))}
      </div>

      {statusBanner && (
        <div className="p-3.5 rounded-xl bg-[#E7EDE0] border border-[#CFD9C4] text-xs font-medium text-[#14291B]">
          {statusBanner}
        </div>
      )}
      {errorBanner && (
        <div className="p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#991B1B]">
          {errorBanner}
        </div>
      )}

      {/* 1. DIRECTORY (LABS & EXPERTS) */}
      {tab === 'directory' && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setDirectoryType('labs')}
              className={`px-4 py-2 text-xs font-semibold rounded-xl cursor-pointer ${
                directoryType === 'labs'
                  ? 'bg-[#19733D] text-white'
                  : 'bg-[#E7EDE0] text-[#14291B]'
              }`}
            >
              {lb.showLabs} ({labs.length})
            </button>
            <button
              type="button"
              onClick={() => setDirectoryType('experts')}
              className={`px-4 py-2 text-xs font-semibold rounded-xl cursor-pointer ${
                directoryType === 'experts'
                  ? 'bg-[#19733D] text-white'
                  : 'bg-[#E7EDE0] text-[#14291B]'
              }`}
            >
              {lb.showExperts} ({experts.length})
            </button>
          </div>

          <div className="bg-white border border-[#DDE3D5] rounded-2xl p-4 sm:p-5 shadow-xs space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-[#4A6151] absolute left-3 top-3" />
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder={cm.searchPlaceholder}
                  className="w-full pl-9 pr-3 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl focus:outline-none focus:border-[#19733D]"
                />
              </div>

              <select
                value={stateFilter}
                onChange={(e) => setStateFilter(e.target.value)}
                className="px-3 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
              >
                <option value="ALL">{cm.allStates}</option>
                {uniqueStates.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>

              <input
                type="text"
                value={districtFilter}
                onChange={(e) => setDistrictFilter(e.target.value)}
                placeholder={cm.district}
                className="px-3 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
              />

              <input
                type="text"
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
                placeholder={cm.city}
                className="px-3 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
              />

              <input
                type="text"
                value={serviceOrSpecFilter}
                onChange={(e) => setServiceOrSpecFilter(e.target.value)}
                placeholder={directoryType === 'labs' ? lb.serviceFilter : lb.specFilter}
                className="sm:col-span-2 px-3 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
              />
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-[#14291B]">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={verifiedOnly}
                  onChange={(e) => setVerifiedOnly(e.target.checked)}
                  className="w-4 h-4 accent-[#19733D]"
                />
                <span>{cm.verifiedOnly}</span>
              </label>

              {directoryType === 'labs' && (
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sortNearest}
                    onChange={(e) => setSortNearest(e.target.checked)}
                    className="w-4 h-4 accent-[#19733D]"
                  />
                  <span>{cm.sortNearest}</span>
                </label>
              )}
            </div>
          </div>

          {directoryType === 'labs' ? (
            filteredLabs.length === 0 ? (
              <div className="bg-white border border-[#DDE3D5] rounded-2xl p-8 text-center shadow-xs space-y-2.5">
                <Microscope className="w-8 h-8 text-[#19733D] mx-auto" />
                <p className="text-sm text-[#4A6151]">{lb.emptyLabs}</p>
                <button
                  type="button"
                  onClick={() => setTab('registerLab')}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#19733D] rounded-xl cursor-pointer"
                >
                  {lb.tabs.registerLab}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredLabs.map(({ lab, distanceKm }) => (
                  <div
                    key={lab.id}
                    className="bg-white border border-[#DDE3D5] rounded-2xl p-5 shadow-xs space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h2 className="font-serif-heading font-bold text-base text-[#14291B]">
                          {lab.labName}
                        </h2>
                        <p className="text-xs text-[#4A6151]">{lab.accreditation}</p>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border shrink-0 ${badgeClass(
                          lab.verificationStatus
                        )}`}
                      >
                        {lab.verificationStatus === 'Verified' ? (
                          <ShieldCheck className="w-3 h-3" />
                        ) : (
                          <ShieldAlert className="w-3 h-3" />
                        )}
                        <span>{cm.verificationBadge[lab.verificationStatus]}</span>
                      </span>
                    </div>

                    <div className="text-xs text-[#385040] space-y-1">
                      <p className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#19733D] shrink-0" />
                        <span>
                          {lab.address}, {lab.city}, {lab.district}, {lab.state}
                          {distanceKm !== null ? ` · ${distanceKm} ${cm.kmAway}` : ''}
                        </span>
                      </p>
                      <p className="flex items-center gap-1.5 text-[#4A6151]">
                        <Clock className="w-3.5 h-3.5 text-[#19733D] shrink-0" />
                        <span>{lab.operatingHours}</span>
                      </p>
                    </div>

                    {lab.services.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {lab.services.map((sv) => (
                          <span
                            key={sv}
                            className="px-2.5 py-0.5 text-[11px] font-medium bg-[#FFFDF0] border border-[#DDE3D5] text-[#14291B] rounded-lg"
                          >
                            {sv}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="pt-2 border-t border-[#EAEEE3] flex flex-wrap gap-2">
                      {farms.length > 0 ? (
                        <button
                          type="button"
                          onClick={() => {
                            setBookingLab(lab);
                            setBookFarmId(farms[0].id);
                          }}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#19733D] hover:bg-[#145A30] rounded-xl cursor-pointer"
                        >
                          <FlaskConical className="w-3.5 h-3.5" />
                          <span>{lb.bookSoilTestBtn}</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={onOpenFarms}
                          className="px-3.5 py-1.5 text-xs font-semibold text-[#19733D] bg-[#E7EDE0] rounded-xl cursor-pointer"
                        >
                          {lb.selectFarm}
                        </button>
                      )}
                      {lab.ownerId !== farmerProfile.uid && (
                        <button
                          type="button"
                          onClick={() => {
                            setChatPeer({ uid: lab.ownerId, name: lab.labName });
                            setTab('messages');
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#19733D] bg-[#E7EDE0] rounded-xl cursor-pointer"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>{cm.messageBtn}</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : filteredExperts.length === 0 ? (
            <div className="bg-white border border-[#DDE3D5] rounded-2xl p-8 text-center shadow-xs space-y-2.5">
              <Award className="w-8 h-8 text-[#19733D] mx-auto" />
              <p className="text-sm text-[#4A6151]">{lb.emptyExperts}</p>
              <button
                type="button"
                onClick={() => setTab('registerExpert')}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#19733D] rounded-xl cursor-pointer"
              >
                {lb.tabs.registerExpert}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredExperts.map((exp) => (
                <div
                  key={exp.id}
                  className="bg-white border border-[#DDE3D5] rounded-2xl p-5 shadow-xs space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="font-serif-heading font-bold text-base text-[#14291B]">
                        {exp.fullName}
                      </h2>
                      <p className="text-xs text-[#19733D] font-semibold">
                        {exp.qualification} · {exp.experienceYears} yrs
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border shrink-0 ${badgeClass(
                        exp.verificationStatus
                      )}`}
                    >
                      <span>{cm.verificationBadge[exp.verificationStatus]}</span>
                    </span>
                  </div>
                  <p className="text-xs text-[#385040]">
                    {exp.specialization} · {exp.organizationName}
                  </p>
                  <p className="text-xs text-[#4A6151] flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#19733D]" />
                    <span>{[exp.city, exp.district, exp.state].filter(Boolean).join(', ')}</span>
                  </p>
                  {exp.userId !== farmerProfile.uid && (
                    <div className="pt-2 border-t border-[#EAEEE3]">
                      <button
                        type="button"
                        onClick={() => {
                          setChatPeer({ uid: exp.userId, name: exp.fullName });
                          setTab('messages');
                        }}
                        className="inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#19733D] rounded-xl cursor-pointer"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>{cm.messageBtn}</span>
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 2. SOIL TESTING WORKFLOW (FARMER + LAB QUEUE) */}
      {tab === 'labDashboard' && (
        <div className="space-y-6">
          {/* Farmer's Requests */}
          <section className="space-y-3">
            <h2 className="font-serif-heading font-semibold text-lg text-[#14291B]">
              {lb.myLabRequestsTitle} ({myFarmerSoilRequests.length})
            </h2>
            {myFarmerSoilRequests.length === 0 ? (
              <div className="bg-white border border-[#DDE3D5] rounded-2xl p-6 text-center text-sm text-[#4A6151]">
                {lb.noSoilRequests}
              </div>
            ) : (
              <div className="space-y-3">
                {myFarmerSoilRequests.map((req) => {
                  const linkedReport = labReports.find((r) => r.requestId === req.id);
                  return (
                    <div
                      key={req.id}
                      className="bg-white border border-[#DDE3D5] rounded-2xl p-5 shadow-xs space-y-2.5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <p className="text-xs font-semibold text-[#19733D]">
                            {req.labName} · {req.sampleDate}
                          </p>
                          <h3 className="font-serif-heading font-bold text-base text-[#14291B]">
                            {req.farmName} ({req.cropName})
                          </h3>
                        </div>
                        <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#E7EDE0] text-[#14291B]">
                          {lb.requestStatuses[req.status]}
                        </span>
                      </div>
                      {req.notes && <p className="text-xs text-[#385040]">{req.notes}</p>}
                      {req.rejectionReason && (
                        <p className="text-xs font-medium text-[#991B1B]">{req.rejectionReason}</p>
                      )}
                      {linkedReport && (
                        <div className="p-3.5 rounded-xl bg-[#E3F1E8] border border-[#C5E2CE] text-xs space-y-1.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1 font-semibold text-[#19733D]">
                              <ShieldCheck className="w-3.5 h-3.5" />
                              <span>{lb.verifiedByLabTag}</span>
                            </span>
                            <button
                              type="button"
                              onClick={onOpenSoilHealth}
                              className="font-semibold text-[#19733D] underline cursor-pointer"
                            >
                              {lb.viewInSoilHealthBtn} →
                            </button>
                          </div>
                          <p className="tabular-nums text-[#14291B]">
                            pH {linkedReport.ph} · N {linkedReport.nitrogen} · P{' '}
                            {linkedReport.phosphorus} · K {linkedReport.potassium} · OC{' '}
                            {linkedReport.organicCarbon}% · EC {linkedReport.electricalConductivity}{' '}
                            dS/m · {linkedReport.healthScore}/100
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Lab Owner Incoming Queue */}
          {myLab && (
            <section className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-serif-heading font-semibold text-lg text-[#14291B]">
                  {lb.incomingLabRequestsTitle} ({myIncomingLabRequests.length})
                </h2>
                <span
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${badgeClass(
                    myLab.verificationStatus
                  )}`}
                >
                  {cm.verificationBadge[myLab.verificationStatus]}
                </span>
              </div>

              {myLab.verificationStatus !== 'Verified' && (
                <div className="p-3.5 rounded-xl bg-[#FEF3C7] border border-[#FDE68A] text-xs text-[#92400E]">
                  {lb.verifyRequiredHint}
                </div>
              )}

              {myIncomingLabRequests.length === 0 ? (
                <div className="bg-white border border-[#DDE3D5] rounded-2xl p-6 text-center text-sm text-[#4A6151]">
                  {lb.noSoilRequests}
                </div>
              ) : (
                <div className="space-y-3">
                  {myIncomingLabRequests.map((req) => (
                    <div
                      key={req.id}
                      className="bg-white border border-[#DDE3D5] rounded-2xl p-5 shadow-xs space-y-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <h3 className="font-serif-heading font-bold text-base text-[#14291B]">
                            {req.farmerName} · {req.farmName} ({req.cropName})
                          </h3>
                          <p className="text-xs text-[#4A6151]">
                            {req.farmLocation} · {req.sampleDate}
                          </p>
                          {req.farmerContact && (
                            <p className="text-xs font-medium text-[#19733D] mt-0.5">
                              {req.farmerContact}
                            </p>
                          )}
                        </div>
                        <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#E7EDE0] text-[#14291B]">
                          {lb.requestStatuses[req.status]}
                        </span>
                      </div>

                      {req.notes && <p className="text-xs text-[#385040]">{req.notes}</p>}

                      {req.status === 'Requested' && (
                        <div className="space-y-2 pt-1">
                          <input
                            type="text"
                            value={rejectReasonMap[req.id] ?? ''}
                            onChange={(e) =>
                              setRejectReasonMap((p) => ({ ...p, [req.id]: e.target.value }))
                            }
                            placeholder={lb.rejectionReasonPlaceholder}
                            className="w-full px-3 py-1.5 text-xs bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                          />
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => void onUpdateSoilTestStatus(req, 'Accepted')}
                              className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#19733D] rounded-xl cursor-pointer"
                            >
                              {cm.acceptBtn}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                void onUpdateSoilTestStatus(
                                  req,
                                  'Rejected',
                                  rejectReasonMap[req.id] ?? ''
                                )
                              }
                              className="px-3.5 py-1.5 text-xs font-semibold text-[#991B1B] bg-[#FEF2F2] rounded-xl cursor-pointer"
                            >
                              {cm.rejectBtn}
                            </button>
                          </div>
                        </div>
                      )}

                      {req.status === 'Accepted' && (
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => void onUpdateSoilTestStatus(req, 'Testing')}
                            className="px-3.5 py-1.5 text-xs font-semibold text-[#19733D] bg-[#E7EDE0] rounded-xl cursor-pointer"
                          >
                            {lb.startTestingBtn}
                          </button>
                          {myLab.verificationStatus === 'Verified' && (
                            <button
                              type="button"
                              onClick={() => setReportingRequest(req)}
                              className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#19733D] rounded-xl cursor-pointer"
                            >
                              {lb.submitResultsBtn}
                            </button>
                          )}
                        </div>
                      )}

                      {req.status === 'Testing' && myLab.verificationStatus === 'Verified' && (
                        <button
                          type="button"
                          onClick={() => setReportingRequest(req)}
                          className="px-4 py-2 text-xs font-semibold text-white bg-[#19733D] rounded-xl cursor-pointer"
                        >
                          {lb.submitResultsBtn}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      )}

      {/* 3. LAB REGISTRATION */}
      {tab === 'registerLab' && (
        <div className="space-y-4">
          {myLab && (
            <div
              className={`p-4 rounded-2xl border text-xs font-medium ${badgeClass(
                myLab.verificationStatus
              )}`}
            >
              <p className="font-semibold">{cm.verificationBadge[myLab.verificationStatus]}</p>
              <p className="mt-1">
                {myLab.verificationStatus === 'Verified'
                  ? cm.verifiedAccountBanner
                  : myLab.verificationStatus === 'Rejected'
                  ? cm.rejectedBanner
                  : cm.pendingReviewBanner}
              </p>
            </div>
          )}

          <form
            onSubmit={handleLabSubmit}
            className="bg-white border border-[#DDE3D5] rounded-2xl p-5 sm:p-6 shadow-xs space-y-4"
          >
            <h2 className="font-serif-heading font-semibold text-lg text-[#14291B]">
              {lb.labRegTitle}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#14291B] mb-1">
                  {lb.labName}
                </label>
                <input
                  type="text"
                  required
                  value={labName}
                  onChange={(e) => setLabName(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#14291B] mb-1">
                  {lb.authorizedContact}
                </label>
                <input
                  type="text"
                  required
                  value={labContact}
                  onChange={(e) => setLabContact(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#14291B] mb-1">
                  {cm.email}
                </label>
                <input
                  type="email"
                  required
                  value={labEmail}
                  onChange={(e) => setLabEmail(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#14291B] mb-1">
                  {cm.mobileNumber}
                </label>
                <input
                  type="tel"
                  required
                  value={labMobile}
                  onChange={(e) => setLabMobile(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#14291B] mb-1">
                  {cm.state}
                </label>
                <input
                  type="text"
                  required
                  value={labState}
                  onChange={(e) => setLabState(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#14291B] mb-1">
                    {cm.district}
                  </label>
                  <input
                    type="text"
                    required
                    value={labDistrict}
                    onChange={(e) => setLabDistrict(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#14291B] mb-1">
                    {cm.city}
                  </label>
                  <input
                    type="text"
                    required
                    value={labCity}
                    onChange={(e) => setLabCity(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#14291B] mb-1">
                {lb.address}
              </label>
              <input
                type="text"
                required
                value={labAddress}
                onChange={(e) => setLabAddress(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
              <div>
                <label className="block text-xs font-semibold text-[#14291B] mb-1">
                  GPS Latitude
                </label>
                <input
                  type="number"
                  step="0.0001"
                  required
                  value={labLat}
                  onChange={(e) => setLabLat(e.target.value)}
                  className="w-full px-3 py-2 text-sm tabular-nums bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#14291B] mb-1">
                  GPS Longitude
                </label>
                <input
                  type="number"
                  step="0.0001"
                  required
                  value={labLng}
                  onChange={(e) => setLabLng(e.target.value)}
                  className="w-full px-3 py-2 text-sm tabular-nums bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                />
              </div>
              <button
                type="button"
                onClick={handleDetectGps}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#19733D] bg-[#E7EDE0] hover:bg-[#D8E2CE] rounded-xl cursor-pointer"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>{cm.detectGps}</span>
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#14291B] mb-1">
                {lb.servicesLabel}
              </label>
              <input
                type="text"
                required
                value={labServices}
                onChange={(e) => setLabServices(e.target.value)}
                placeholder={lb.servicesPlaceholder}
                className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#14291B] mb-1">
                  {lb.accreditation}
                </label>
                <input
                  type="text"
                  required
                  value={labAccreditation}
                  onChange={(e) => setLabAccreditation(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#14291B] mb-1">
                  {lb.operatingHours}
                </label>
                <input
                  type="text"
                  required
                  value={labHours}
                  onChange={(e) => setLabHours(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#14291B] mb-1">
                {lb.labCertDoc}
              </label>
              <input
                ref={labCertRef}
                type="file"
                accept=".pdf,image/*"
                onChange={(e) => setLabCertFile(e.target.files?.[0])}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => labCertRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#19733D] bg-[#E7EDE0] rounded-xl cursor-pointer"
              >
                <UploadCloud className="w-4 h-4" />
                <span>{labCertFile ? labCertFile.name : cm.optionalDocHint}</span>
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-[#FFFDF0] border border-[#DDE3D5] space-y-1">
              <label className="inline-flex items-start gap-2.5 text-xs text-[#14291B] cursor-pointer">
                <input
                  type="checkbox"
                  checked={labConsent}
                  onChange={(e) => setLabConsent(e.target.checked)}
                  className="w-4 h-4 mt-0.5 accent-[#19733D]"
                />
                <span>{cm.consentContactLabel}</span>
              </label>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={savingLab}
                className="px-6 py-2.5 text-sm font-semibold text-white bg-[#19733D] hover:bg-[#145A30] disabled:opacity-60 rounded-xl cursor-pointer"
              >
                {savingLab ? cm.savingBtn : lb.saveLabBtn}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 4. EXPERT REGISTRATION */}
      {tab === 'registerExpert' && (
        <div className="space-y-4">
          {myExpert && (
            <div
              className={`p-4 rounded-2xl border text-xs font-medium ${badgeClass(
                myExpert.verificationStatus
              )}`}
            >
              <p className="font-semibold">
                {cm.verificationBadge[myExpert.verificationStatus]}
              </p>
              <p className="mt-1">
                {myExpert.verificationStatus === 'Verified'
                  ? cm.verifiedAccountBanner
                  : myExpert.verificationStatus === 'Rejected'
                  ? cm.rejectedBanner
                  : cm.pendingReviewBanner}
              </p>
            </div>
          )}

          <form
            onSubmit={handleExpertSubmit}
            className="bg-white border border-[#DDE3D5] rounded-2xl p-5 sm:p-6 shadow-xs space-y-4"
          >
            <h2 className="font-serif-heading font-semibold text-lg text-[#14291B]">
              {lb.expertRegTitle}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#14291B] mb-1">
                  {lb.expertName}
                </label>
                <input
                  type="text"
                  required
                  value={expName}
                  onChange={(e) => setExpName(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#14291B] mb-1">
                  {cm.email}
                </label>
                <input
                  type="email"
                  required
                  value={expEmail}
                  onChange={(e) => setExpEmail(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#14291B] mb-1">
                  {cm.mobileNumber}
                </label>
                <input
                  type="tel"
                  required
                  value={expMobile}
                  onChange={(e) => setExpMobile(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#14291B] mb-1">
                  {lb.qualification}
                </label>
                <input
                  type="text"
                  required
                  value={expQual}
                  onChange={(e) => setExpQual(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#14291B] mb-1">
                  {lb.specialization}
                </label>
                <input
                  type="text"
                  required
                  value={expSpec}
                  onChange={(e) => setExpSpec(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#14291B] mb-1">
                  {lb.experienceYears}
                </label>
                <input
                  type="number"
                  min="0"
                  max="80"
                  required
                  value={expYears}
                  onChange={(e) => setExpYears(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm tabular-nums bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#14291B] mb-1">
                  {lb.organizationName}
                </label>
                <input
                  type="text"
                  required
                  value={expOrg}
                  onChange={(e) => setExpOrg(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-[#14291B] mb-1">
                    {cm.state}
                  </label>
                  <input
                    type="text"
                    required
                    value={expState}
                    onChange={(e) => setExpState(e.target.value)}
                    className="w-full px-2.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#14291B] mb-1">
                    {cm.district}
                  </label>
                  <input
                    type="text"
                    required
                    value={expDistrict}
                    onChange={(e) => setExpDistrict(e.target.value)}
                    className="w-full px-2.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#14291B] mb-1">
                    {cm.city}
                  </label>
                  <input
                    type="text"
                    value={expCity}
                    onChange={(e) => setExpCity(e.target.value)}
                    className="w-full px-2.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#14291B] mb-1">
                {lb.expertCertDoc}
              </label>
              <input
                ref={expDocRef}
                type="file"
                accept=".pdf,image/*"
                onChange={(e) => setExpDocFile(e.target.files?.[0])}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => expDocRef.current?.click()}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#19733D] bg-[#E7EDE0] rounded-xl cursor-pointer"
              >
                <UploadCloud className="w-4 h-4" />
                <span>{expDocFile ? expDocFile.name : cm.optionalDocHint}</span>
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-[#FFFDF0] border border-[#DDE3D5]">
              <label className="inline-flex items-start gap-2.5 text-xs text-[#14291B] cursor-pointer">
                <input
                  type="checkbox"
                  checked={expConsent}
                  onChange={(e) => setExpConsent(e.target.checked)}
                  className="w-4 h-4 mt-0.5 accent-[#19733D]"
                />
                <span>{cm.consentContactLabel}</span>
              </label>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={savingExp}
                className="px-6 py-2.5 text-sm font-semibold text-white bg-[#19733D] hover:bg-[#145A30] disabled:opacity-60 rounded-xl cursor-pointer"
              >
                {savingExp ? cm.savingBtn : lb.saveExpertBtn}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 5. LAB & EXPERT MESSAGES */}
      {tab === 'messages' && (
        <div className="bg-white border border-[#DDE3D5] rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EAEEE3]">
            <h2 className="font-serif-heading font-semibold text-base text-[#14291B]">
              {chatPeer ? chatPeer.name : lb.tabs.messages}
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {labs
                .filter((l) => l.ownerId !== farmerProfile.uid)
                .slice(0, 4)
                .map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => setChatPeer({ uid: l.ownerId, name: l.labName })}
                    className={`px-2.5 py-1 text-xs rounded-lg cursor-pointer ${
                      chatPeer?.uid === l.ownerId
                        ? 'bg-[#19733D] text-white'
                        : 'bg-[#E7EDE0] text-[#14291B]'
                    }`}
                  >
                    {l.labName}
                  </button>
                ))}
            </div>
          </div>

          <div className="space-y-2.5 max-h-72 overflow-y-auto">
            {!chatPeer || activeThreadMessages.length === 0 ? (
              <p className="text-xs text-[#4A6151] text-center py-8">{cm.noMessages}</p>
            ) : (
              activeThreadMessages.map((msg) => {
                const mine = msg.senderId === farmerProfile.uid;
                return (
                  <div
                    key={msg.id}
                    className={`p-3 rounded-xl text-xs max-w-[85%] ${
                      mine
                        ? 'ml-auto bg-[#19733D] text-white'
                        : 'bg-[#FFFDF0] border border-[#DDE3D5] text-[#14291B]'
                    }`}
                  >
                    <p className="font-semibold text-[11px] opacity-85">{msg.senderName}</p>
                    <p className="mt-0.5 leading-relaxed">{msg.body}</p>
                  </div>
                );
              })
            )}
          </div>

          {chatPeer && (
            <form onSubmit={handleSendChat} className="pt-3 border-t border-[#EAEEE3] flex gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder={cm.msgPlaceholder}
                className="flex-1 px-3.5 py-2 text-xs bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
              />
              <button
                type="submit"
                disabled={sendingChat}
                className="inline-flex items-center gap-1 px-4 py-2 text-xs font-semibold text-white bg-[#19733D] rounded-xl cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{cm.sendMsgBtn}</span>
              </button>
            </form>
          )}
        </div>
      )}

      {/* 6. ADMIN VERIFICATION QUEUE */}
      {tab === 'admin' && isAdmin && (
        <div className="space-y-4">
          <div>
            <h2 className="font-serif-heading font-semibold text-lg text-[#14291B]">
              {cm.adminTitle}
            </h2>
            <p className="text-xs text-[#4A6151] mt-0.5">{cm.adminSubtitle}</p>
          </div>
          {verificationSubmissions.length === 0 ? (
            <div className="bg-white border border-[#DDE3D5] rounded-2xl p-6 text-center text-sm text-[#4A6151]">
              {cm.noPendingReviews}
            </div>
          ) : (
            <div className="space-y-3">
              {verificationSubmissions.map((sub) => (
                <div
                  key={sub.id}
                  className="bg-white border border-[#DDE3D5] rounded-2xl p-5 shadow-xs space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-[11px] uppercase tracking-wide font-semibold text-[#19733D]">
                        {sub.targetType}
                      </p>
                      <h3 className="font-serif-heading font-bold text-base text-[#14291B]">
                        {sub.applicantName}
                      </h3>
                      <p className="text-xs text-[#4A6151]">
                        {sub.email} · {sub.mobileNumber}
                      </p>
                      {sub.accreditationNote && (
                        <p className="text-xs text-[#385040] mt-1">{sub.accreditationNote}</p>
                      )}
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${badgeClass(
                        sub.status
                      )}`}
                    >
                      {cm.verificationBadge[sub.status]}
                    </span>
                  </div>

                  {sub.documentUrl && (
                    <a
                      href={sub.documentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#19733D] hover:underline"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>{sub.documentName || cm.viewDocument}</span>
                    </a>
                  )}

                  <input
                    type="text"
                    value={adminNotesMap[sub.id] ?? sub.adminNotes ?? ''}
                    onChange={(e) =>
                      setAdminNotesMap((prev) => ({ ...prev, [sub.id]: e.target.value }))
                    }
                    placeholder={cm.adminNotesPlaceholder}
                    className="w-full px-3.5 py-2 text-xs bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                  />

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={reviewingId === sub.id}
                      onClick={async () => {
                        setReviewingId(sub.id);
                        await onAdminReview(sub, 'Verified', adminNotesMap[sub.id] ?? '');
                        setReviewingId(null);
                      }}
                      className="inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#19733D] rounded-xl cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{cm.approveVerifyBtn}</span>
                    </button>
                    <button
                      type="button"
                      disabled={reviewingId === sub.id}
                      onClick={async () => {
                        setReviewingId(sub.id);
                        await onAdminReview(sub, 'Under Review', adminNotesMap[sub.id] ?? '');
                        setReviewingId(null);
                      }}
                      className="px-3.5 py-1.5 text-xs font-semibold text-[#1D5E96] bg-[#E4F0FA] rounded-xl cursor-pointer"
                    >
                      {cm.markUnderReviewBtn}
                    </button>
                    <button
                      type="button"
                      disabled={reviewingId === sub.id}
                      onClick={async () => {
                        setReviewingId(sub.id);
                        await onAdminReview(sub, 'Rejected', adminNotesMap[sub.id] ?? '');
                        setReviewingId(null);
                      }}
                      className="px-3.5 py-1.5 text-xs font-semibold text-[#991B1B] bg-[#FEF2F2] rounded-xl cursor-pointer"
                    >
                      {cm.rejectVerifyBtn}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Soil Testing Booking Modal */}
      {bookingLab && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#14291B]/35 p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleBookSoilTest}
            className="bg-[#FFFDF0] border border-[#DDE3D5] rounded-2xl w-full max-w-md p-6 shadow-xl space-y-4 relative"
          >
            <button
              type="button"
              onClick={() => setBookingLab(null)}
              className="absolute top-4 right-4 text-[#4A6151] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <h2 className="font-serif-heading font-bold text-lg text-[#14291B]">
              {lb.bookModalTitle} · {bookingLab.labName}
            </h2>
            <div>
              <label className="block text-xs font-semibold text-[#14291B] mb-1">
                {lb.selectFarm}
              </label>
              <select
                value={bookFarmId}
                onChange={(e) => setBookFarmId(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-white border border-[#DDE3D5] rounded-xl"
              >
                {farms.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name} ({f.crop})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14291B] mb-1">
                {lb.sampleDate}
              </label>
              <input
                type="date"
                required
                value={bookDate}
                onChange={(e) => setBookDate(e.target.value)}
                className="w-full px-3.5 py-2 text-sm tabular-nums bg-white border border-[#DDE3D5] rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14291B] mb-1">
                {lb.notesLabel}
              </label>
              <textarea
                rows={3}
                value={bookNotes}
                onChange={(e) => setBookNotes(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-white border border-[#DDE3D5] rounded-xl"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setBookingLab(null)}
                className="px-4 py-2 text-xs text-[#4A6151] cursor-pointer"
              >
                {cm.cancelBtn}
              </button>
              <button
                type="submit"
                disabled={submittingBook}
                className="px-5 py-2 text-xs font-semibold text-white bg-[#19733D] rounded-xl cursor-pointer"
              >
                {submittingBook ? cm.savingBtn : lb.submitTestReqBtn}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Lab Report Entry & Verification Modal */}
      {reportingRequest && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#14291B]/35 p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handlePublishReport}
            className="bg-[#FFFDF0] border border-[#DDE3D5] rounded-2xl w-full max-w-xl p-6 shadow-xl space-y-4 relative my-8"
          >
            <button
              type="button"
              onClick={() => setReportingRequest(null)}
              className="absolute top-4 right-4 text-[#4A6151] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <h2 className="font-serif-heading font-bold text-lg text-[#14291B]">
                {lb.reportFormTitle}
              </h2>
              <p className="text-xs text-[#4A6151]">
                {reportingRequest.farmerName} · {reportingRequest.farmName} (
                {reportingRequest.cropName})
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-[#14291B] mb-1">
                  {lb.testDate}
                </label>
                <input
                  type="date"
                  required
                  value={repDate}
                  onChange={(e) => setRepDate(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs tabular-nums bg-white border border-[#DDE3D5] rounded-xl"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#14291B] mb-1">
                  {lb.ph}
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="14"
                  required
                  value={repPh}
                  onChange={(e) => setRepPh(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs tabular-nums bg-white border border-[#DDE3D5] rounded-xl"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#14291B] mb-1">
                  {lb.nitrogen}
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  value={repN}
                  onChange={(e) => setRepN(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs tabular-nums bg-white border border-[#DDE3D5] rounded-xl"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#14291B] mb-1">
                  {lb.phosphorus}
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  value={repP}
                  onChange={(e) => setRepP(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs tabular-nums bg-white border border-[#DDE3D5] rounded-xl"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#14291B] mb-1">
                  {lb.potassium}
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  value={repK}
                  onChange={(e) => setRepK(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs tabular-nums bg-white border border-[#DDE3D5] rounded-xl"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#14291B] mb-1">
                  {lb.organicCarbon}
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="20"
                  required
                  value={repOc}
                  onChange={(e) => setRepOc(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs tabular-nums bg-white border border-[#DDE3D5] rounded-xl"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#14291B] mb-1">
                  {lb.electricalConductivity}
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="50"
                  required
                  value={repEc}
                  onChange={(e) => setRepEc(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs tabular-nums bg-white border border-[#DDE3D5] rounded-xl"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#14291B] mb-1">
                  {lb.healthScore}
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  required
                  value={repScore}
                  onChange={(e) => setRepScore(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs tabular-nums bg-white border border-[#DDE3D5] rounded-xl"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#14291B] mb-1">
                  {lb.overallStatus}
                </label>
                <select
                  value={repStatus}
                  onChange={(e) =>
                    setRepStatus(
                      e.target.value as 'Optimal' | 'Moderate' | 'Needs Attention'
                    )
                  }
                  className="w-full px-3 py-1.5 text-xs bg-white border border-[#DDE3D5] rounded-xl"
                >
                  <option value="Optimal">Optimal</option>
                  <option value="Moderate">Moderate</option>
                  <option value="Needs Attention">Needs Attention</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#14291B] mb-1">
                {lb.micronutrientsLabel}
              </label>
              <textarea
                rows={2}
                value={repMicros}
                onChange={(e) => setRepMicros(e.target.value)}
                placeholder={lb.micronutrientsPlaceholder}
                className="w-full px-3 py-2 text-xs bg-white border border-[#DDE3D5] rounded-xl"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#14291B] mb-1">
                {lb.recommendationsLabel}
              </label>
              <textarea
                rows={2}
                value={repRecs}
                onChange={(e) => setRepRecs(e.target.value)}
                placeholder={lb.recommendationsPlaceholder}
                className="w-full px-3 py-2 text-xs bg-white border border-[#DDE3D5] rounded-xl"
              />
            </div>

            <div>
              <input
                ref={labReportFileRef}
                type="file"
                accept=".pdf,image/*"
                onChange={(e) => setRepFile(e.target.files?.[0])}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => labReportFileRef.current?.click()}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#19733D] bg-[#E7EDE0] rounded-xl cursor-pointer"
              >
                <UploadCloud className="w-4 h-4" />
                <span>{repFile ? repFile.name : lb.reportFileLabel}</span>
              </button>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReportingRequest(null)}
                className="px-4 py-2 text-xs text-[#4A6151] cursor-pointer"
              >
                {cm.cancelBtn}
              </button>
              <button
                type="submit"
                disabled={publishingReport}
                className="px-5 py-2 text-xs font-semibold text-white bg-[#19733D] rounded-xl cursor-pointer"
              >
                {publishingReport ? cm.savingBtn : lb.publishVerifiedReportBtn}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
