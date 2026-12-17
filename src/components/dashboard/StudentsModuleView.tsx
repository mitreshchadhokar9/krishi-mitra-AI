import React, { useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Camera,
  CheckCircle2,
  ExternalLink,
  FileText,
  FlaskConical,
  GraduationCap,
  MapPin,
  MessageSquare,
  Navigation,
  Plus,
  Search,
  Send,
  ShieldAlert,
  ShieldCheck,
  UploadCloud,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import {
  DirectMessage,
  FarmerProfile,
  FarmerStudentRequest,
  FarmerStudentRequestCategory,
  FarmPlot,
  KnowledgePost,
  LanguageCode,
  ResearchParticipant,
  ResearchProject,
  StudentConnection,
  StudentCourse,
  StudentProfile,
  VerificationStatus,
  VerificationSubmission,
} from '../../types/krishi';
import { COMMUNITY_TRANSLATIONS } from '../../data/communityTranslations';
import { buildThreadId, calculateDistanceKm } from '../../services/communityBackend';

interface StudentsModuleViewProps {
  language: LanguageCode;
  farmerProfile: FarmerProfile;
  farms: FarmPlot[];
  isAdmin: boolean;
  students: StudentProfile[];
  connections: StudentConnection[];
  assistanceRequests: FarmerStudentRequest[];
  researchProjects: ResearchProject[];
  researchParticipants: ResearchParticipant[];
  knowledgePosts: KnowledgePost[];
  verificationSubmissions: VerificationSubmission[];
  directMessages: DirectMessage[];
  onRegisterStudent: (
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
  ) => Promise<void>;
  onSendConnection: (input: {
    recipientId: string;
    recipientName: string;
    recipientRole: 'farmer' | 'student' | 'expert';
    locationLabel: string;
    message: string;
    requesterContact?: string;
  }) => Promise<void>;
  onRespondConnection: (
    connection: StudentConnection,
    nextStatus: 'Accepted' | 'Rejected'
  ) => Promise<void>;
  onCreateAssistanceRequest: (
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
  ) => Promise<void>;
  onRespondAssistanceRequest: (
    req: FarmerStudentRequest,
    observation: string,
    recommendation: string,
    nextStatus: 'In Progress' | 'Answered'
  ) => Promise<void>;
  onCloseAssistanceRequest: (requestId: string) => Promise<void>;
  onCreateResearchProject: (
    input: Omit<ResearchProject, 'id' | 'creatorId' | 'createdAtIso'>
  ) => Promise<void>;
  onToggleJoinProject: (projectId: string, joinedParticipantId?: string) => Promise<void>;
  onCreateKnowledgePost: (
    input: Omit<KnowledgePost, 'id' | 'authorId' | 'createdAtIso'>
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
}

type StudentTab =
  | 'directory'
  | 'myProfile'
  | 'assistance'
  | 'research'
  | 'connections'
  | 'admin';

export const StudentsModuleView: React.FC<StudentsModuleViewProps> = ({
  language,
  farmerProfile,
  farms,
  isAdmin,
  students,
  connections,
  assistanceRequests,
  researchProjects,
  researchParticipants,
  knowledgePosts,
  verificationSubmissions,
  directMessages,
  onRegisterStudent,
  onSendConnection,
  onRespondConnection,
  onCreateAssistanceRequest,
  onRespondAssistanceRequest,
  onCloseAssistanceRequest,
  onCreateResearchProject,
  onToggleJoinProject,
  onCreateKnowledgePost,
  onSendDirectMessage,
  onAdminReview,
}) => {
  const copy = COMMUNITY_TRANSLATIONS[language];
  const st = copy.students;
  const cm = copy.common;

  const myStudentProfile = students.find((s) => s.userId === farmerProfile.uid) ?? null;
  const mySubmission = verificationSubmissions.find(
    (sub) => sub.userId === farmerProfile.uid && sub.targetType === 'student'
  );

  const [tab, setTab] = useState<StudentTab>('directory');
  const [statusBanner, setStatusBanner] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  // Directory filters
  const [searchText, setSearchText] = useState('');
  const [stateFilter, setStateFilter] = useState('ALL');
  const [districtFilter, setDistrictFilter] = useState('');
  const [cityFilter, setCityFilter] = useState('');
  const [institutionFilter, setInstitutionFilter] = useState('');
  const [interestFilter, setInterestFilter] = useState('');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [sortNearest, setSortNearest] = useState(false);

  // Connect Modal
  const [connectTarget, setConnectTarget] = useState<StudentProfile | null>(null);
  const [connectMsg, setConnectMsg] = useState('');
  const [sendingConnect, setSendingConnect] = useState(false);

  // Student Registration Form
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const docInputRef = useRef<HTMLInputElement | null>(null);
  const [regName, setRegName] = useState(myStudentProfile?.fullName || farmerProfile.fullName);
  const [regEmail, setRegEmail] = useState(mySubmission?.email || farmerProfile.email);
  const [regMobile, setRegMobile] = useState(
    mySubmission?.mobileNumber || farmerProfile.mobileNumber
  );
  const [regCollege, setRegCollege] = useState(myStudentProfile?.collegeName || '');
  const [regUniversity, setRegUniversity] = useState(myStudentProfile?.universityName || '');
  const [regCourse, setRegCourse] = useState<StudentCourse>(
    myStudentProfile?.course || 'BSc Agriculture'
  );
  const [regYear, setRegYear] = useState(myStudentProfile?.yearOfStudy || '3rd Year');
  const [regState, setRegState] = useState(myStudentProfile?.state || farmerProfile.state);
  const [regDistrict, setRegDistrict] = useState(
    myStudentProfile?.district || farmerProfile.district
  );
  const [regCity, setRegCity] = useState(myStudentProfile?.city || farmerProfile.village);
  const [regLat, setRegLat] = useState(
    myStudentProfile?.lat !== undefined ? String(myStudentProfile.lat) : String(farmerProfile.gpsLat || '')
  );
  const [regLng, setRegLng] = useState(
    myStudentProfile?.lng !== undefined ? String(myStudentProfile.lng) : String(farmerProfile.gpsLng || '')
  );
  const [regInterests, setRegInterests] = useState(
    myStudentProfile?.areasOfInterest?.join(', ') || ''
  );
  const [regConsent, setRegConsent] = useState(
    myStudentProfile?.shareContactConsent ?? false
  );
  const [regPhotoFile, setRegPhotoFile] = useState<File | undefined>(undefined);
  const [regDocFile, setRegDocFile] = useState<File | undefined>(undefined);
  const [savingStudent, setSavingStudent] = useState(false);

  // Farmer Assistance Request Form
  const helpPhotoRef = useRef<HTMLInputElement | null>(null);
  const [showHelpForm, setShowHelpForm] = useState(false);
  const [helpFarmId, setHelpFarmId] = useState(farms[0]?.id ?? '');
  const [helpStudentId, setHelpStudentId] = useState('');
  const [helpTitle, setHelpTitle] = useState('');
  const [helpCategory, setHelpCategory] = useState<FarmerStudentRequestCategory>(
    'Field Observation'
  );
  const [helpDesc, setHelpDesc] = useState('');
  const [helpPhoto, setHelpPhoto] = useState<File | undefined>(undefined);
  const [savingHelp, setSavingHelp] = useState(false);

  // Student response state per request
  const [activeRespondId, setActiveRespondId] = useState<string | null>(null);
  const [obsText, setObsText] = useState('');
  const [recText, setRecText] = useState('');
  const [savingResp, setSavingResp] = useState(false);

  // Research Project & Knowledge Post Forms
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [projTitle, setProjTitle] = useState('');
  const [projInstitution, setProjInstitution] = useState(
    myStudentProfile?.collegeName || ''
  );
  const [projCrop, setProjCrop] = useState('');
  const [projState, setProjState] = useState(farmerProfile.state || '');
  const [projDistrict, setProjDistrict] = useState(farmerProfile.district || '');
  const [projDesc, setProjDesc] = useState('');
  const [savingProj, setSavingProj] = useState(false);

  const [showPostForm, setShowPostForm] = useState(false);
  const [postTitle, setPostTitle] = useState('');
  const [postCategory, setPostCategory] = useState('Crop Guidance');
  const [postCropTag, setPostCropTag] = useState('');
  const [postContent, setPostContent] = useState('');
  const [savingPost, setSavingPost] = useState(false);

  // Direct Chat
  const [chatPeer, setChatPeer] = useState<{ uid: string; name: string } | null>(null);
  const [chatInput, setChatInput] = useState('');
  const [sendingChat, setSendingChat] = useState(false);

  // Admin review notes map
  const [adminNotesMap, setAdminNotesMap] = useState<Record<string, string>>({});
  const [reviewingId, setReviewingId] = useState<string | null>(null);

  const activeUserCoords = farms[0]
    ? { lat: farms[0].lat, lng: farms[0].lng }
    : { lat: farmerProfile.gpsLat, lng: farmerProfile.gpsLng };

  const uniqueStates = useMemo(
    () =>
      [...new Set(students.map((s) => s.state).filter(Boolean))].sort((a, b) =>
        a.localeCompare(b)
      ),
    [students]
  );

  const filteredStudents = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    const dFilter = districtFilter.trim().toLowerCase();
    const cFilter = cityFilter.trim().toLowerCase();
    const iFilter = institutionFilter.trim().toLowerCase();
    const intFilter = interestFilter.trim().toLowerCase();

    const mapped = students
      .filter((s) => {
        if (verifiedOnly && s.verificationStatus !== 'Verified') return false;
        if (stateFilter !== 'ALL' && s.state !== stateFilter) return false;
        if (dFilter && !s.district.toLowerCase().includes(dFilter)) return false;
        if (cFilter && !s.city.toLowerCase().includes(cFilter)) return false;
        if (
          iFilter &&
          !s.collegeName.toLowerCase().includes(iFilter) &&
          !s.universityName.toLowerCase().includes(iFilter)
        ) {
          return false;
        }
        if (
          intFilter &&
          !s.areasOfInterest.some((tag) => tag.toLowerCase().includes(intFilter)) &&
          !s.course.toLowerCase().includes(intFilter)
        ) {
          return false;
        }
        if (q) {
          const hay = [
            s.fullName,
            s.collegeName,
            s.universityName,
            s.course,
            s.city,
            s.district,
            s.state,
            ...s.areasOfInterest,
          ]
            .join(' ')
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .map((s) => ({
        student: s,
        distanceKm: calculateDistanceKm(
          activeUserCoords.lat,
          activeUserCoords.lng,
          s.lat,
          s.lng
        ),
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
    students,
    verifiedOnly,
    stateFilter,
    districtFilter,
    cityFilter,
    institutionFilter,
    interestFilter,
    searchText,
    sortNearest,
    activeUserCoords.lat,
    activeUserCoords.lng,
  ]);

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
        setRegLat(pos.coords.latitude.toFixed(4));
        setRegLng(pos.coords.longitude.toFixed(4));
      },
      () => setErrorBanner(cm.distanceUnavailable)
    );
  };

  const handleStudentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingStudent(true);
    setErrorBanner(null);
    setStatusBanner(null);
    try {
      await onRegisterStudent(
        {
          fullName: regName.trim(),
          email: regEmail.trim(),
          mobileNumber: regMobile.trim(),
          collegeName: regCollege.trim(),
          universityName: regUniversity.trim(),
          course: regCourse,
          yearOfStudy: regYear.trim(),
          state: regState.trim(),
          district: regDistrict.trim(),
          city: regCity.trim(),
          lat: regLat ? Number(regLat) : undefined,
          lng: regLng ? Number(regLng) : undefined,
          areasOfInterest: regInterests
            .split(',')
            .map((x) => x.trim())
            .filter(Boolean),
          profilePhotoUrl: myStudentProfile?.profilePhotoUrl,
          shareContactConsent: regConsent,
        },
        regPhotoFile,
        regDocFile
      );
      setStatusBanner(cm.pendingReviewBanner);
      setRegPhotoFile(undefined);
      setRegDocFile(undefined);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Error');
    } finally {
      setSavingStudent(false);
    }
  };

  const handleSendConnectionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!connectTarget || !connectMsg.trim()) return;
    setSendingConnect(true);
    setErrorBanner(null);
    try {
      await onSendConnection({
        recipientId: connectTarget.userId,
        recipientName: connectTarget.fullName,
        recipientRole: 'student',
        locationLabel: [connectTarget.city, connectTarget.district, connectTarget.state]
          .filter(Boolean)
          .join(', '),
        message: connectMsg.trim(),
        requesterContact: farmerProfile.mobileNumber || farmerProfile.email,
      });
      setConnectTarget(null);
      setConnectMsg('');
      setStatusBanner(st.connectionStatuses.Pending);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Error');
    } finally {
      setSendingConnect(false);
    }
  };

  const handleSubmitHelp = async (e: React.FormEvent) => {
    e.preventDefault();
    const chosenFarm = farms.find((f) => f.id === helpFarmId) ?? farms[0];
    if (!chosenFarm) return;
    const chosenStudent = students.find((s) => s.userId === helpStudentId);
    setSavingHelp(true);
    setErrorBanner(null);
    try {
      await onCreateAssistanceRequest(
        {
          farmId: chosenFarm.id,
          farmName: chosenFarm.name,
          cropName: chosenFarm.crop || 'Crop',
          studentId: chosenStudent?.userId || '',
          studentName: chosenStudent?.fullName || '',
          title: helpTitle.trim(),
          description: helpDesc.trim(),
          category: helpCategory,
          locationLabel: chosenFarm.location,
        },
        helpPhoto
      );
      setShowHelpForm(false);
      setHelpTitle('');
      setHelpDesc('');
      setHelpPhoto(undefined);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Error');
    } finally {
      setSavingHelp(false);
    }
  };

  const handleSubmitStudentResponse = async (req: FarmerStudentRequest) => {
    if (!obsText.trim() || !recText.trim()) return;
    setSavingResp(true);
    setErrorBanner(null);
    try {
      await onRespondAssistanceRequest(req, obsText.trim(), recText.trim(), 'Answered');
      setActiveRespondId(null);
      setObsText('');
      setRecText('');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Error');
    } finally {
      setSavingResp(false);
    }
  };

  const handleSubmitProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProj(true);
    setErrorBanner(null);
    try {
      await onCreateResearchProject({
        creatorName: myStudentProfile?.fullName || farmerProfile.fullName,
        institution: projInstitution.trim(),
        title: projTitle.trim(),
        cropFocus: projCrop.trim(),
        state: projState.trim(),
        district: projDistrict.trim(),
        description: projDesc.trim(),
        status: 'Open',
      });
      setShowProjectForm(false);
      setProjTitle('');
      setProjCrop('');
      setProjDesc('');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Error');
    } finally {
      setSavingProj(false);
    }
  };

  const handleSubmitPost = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPost(true);
    setErrorBanner(null);
    try {
      await onCreateKnowledgePost({
        authorName: myStudentProfile?.fullName || farmerProfile.fullName,
        authorRole: myStudentProfile ? 'student' : 'farmer',
        title: postTitle.trim(),
        category: postCategory.trim(),
        content: postContent.trim(),
        cropTag: postCropTag.trim(),
        state: farmerProfile.state || '',
      });
      setShowPostForm(false);
      setPostTitle('');
      setPostCropTag('');
      setPostContent('');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Error');
    } finally {
      setSavingPost(false);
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

  const tabs: { id: StudentTab; label: string }[] = [
    { id: 'directory', label: st.tabs.directory },
    { id: 'myProfile', label: st.tabs.myProfile },
    { id: 'assistance', label: st.tabs.assistance },
    { id: 'research', label: st.tabs.research },
    { id: 'connections', label: st.tabs.connections },
    ...(isAdmin ? [{ id: 'admin' as StudentTab, label: st.tabs.admin }] : []),
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-serif-heading font-bold text-2xl text-[#14291B] flex items-center gap-2">
            <GraduationCap className="w-6 h-6 text-[#19733D]" />
            <span>{st.title}</span>
          </h1>
          <p className="text-sm text-[#4A6151] mt-1">{st.subtitle}</p>
        </div>
      </div>

      {/* Sub-navigation tabs */}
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

      {/* 1. FIND STUDENTS DIRECTORY */}
      {tab === 'directory' && (
        <div className="space-y-5">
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
                className="px-3 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl focus:outline-none focus:border-[#19733D]"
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
                className="px-3 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl focus:outline-none focus:border-[#19733D]"
              />

              <input
                type="text"
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
                placeholder={cm.city}
                className="px-3 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl focus:outline-none focus:border-[#19733D]"
              />

              <input
                type="text"
                value={institutionFilter}
                onChange={(e) => setInstitutionFilter(e.target.value)}
                placeholder={st.filters.institution}
                className="px-3 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl focus:outline-none focus:border-[#19733D]"
              />

              <input
                type="text"
                value={interestFilter}
                onChange={(e) => setInterestFilter(e.target.value)}
                placeholder={st.filters.interest}
                className="px-3 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl focus:outline-none focus:border-[#19733D]"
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

              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={sortNearest}
                  onChange={(e) => setSortNearest(e.target.checked)}
                  className="w-4 h-4 accent-[#19733D]"
                />
                <span>{cm.sortNearest}</span>
              </label>
            </div>
          </div>

          {filteredStudents.length === 0 ? (
            <div className="bg-white border border-[#DDE3D5] rounded-2xl p-8 text-center shadow-xs space-y-2.5">
              <GraduationCap className="w-8 h-8 text-[#19733D] mx-auto" />
              <p className="text-sm font-medium text-[#14291B]">{st.emptyDirectory}</p>
              <p className="text-xs text-[#4A6151]">{st.emptyDirectoryHint}</p>
              <button
                type="button"
                onClick={() => setTab('myProfile')}
                className="mt-2 px-4 py-2 text-xs font-semibold text-white bg-[#19733D] hover:bg-[#145A30] rounded-xl cursor-pointer"
              >
                {st.tabs.myProfile}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredStudents.map(({ student, distanceKm }) => {
                const isSelf = student.userId === farmerProfile.uid;
                const existingConn = connections.find(
                  (c) =>
                    (c.requesterId === farmerProfile.uid && c.recipientId === student.userId) ||
                    (c.recipientId === farmerProfile.uid && c.requesterId === student.userId)
                );

                return (
                  <div
                    key={student.id}
                    className="bg-white border border-[#DDE3D5] rounded-2xl p-5 shadow-xs space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-12 h-12 rounded-xl bg-[#E7EDE0] text-[#19733D] flex items-center justify-center shrink-0 overflow-hidden">
                          {student.profilePhotoUrl ? (
                            <img
                              src={student.profilePhotoUrl}
                              alt={student.fullName}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <GraduationCap className="w-6 h-6" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <h2 className="font-serif-heading font-bold text-base text-[#14291B] truncate">
                            {student.fullName}
                          </h2>
                          <p className="text-xs text-[#4A6151] truncate">
                            {student.course} · {student.yearOfStudy}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border shrink-0 ${badgeClass(
                          student.verificationStatus
                        )}`}
                      >
                        {student.verificationStatus === 'Verified' ? (
                          <ShieldCheck className="w-3 h-3" />
                        ) : (
                          <ShieldAlert className="w-3 h-3" />
                        )}
                        <span>{cm.verificationBadge[student.verificationStatus]}</span>
                      </span>
                    </div>

                    <div className="text-xs text-[#385040] space-y-1">
                      <p className="font-medium text-[#14291B]">
                        {student.collegeName} · {student.universityName}
                      </p>
                      <p className="flex items-center gap-1.5 text-[#4A6151]">
                        <MapPin className="w-3.5 h-3.5 text-[#19733D] shrink-0" />
                        <span>
                          {[student.city, student.district, student.state]
                            .filter(Boolean)
                            .join(', ')}
                          {distanceKm !== null ? ` · ${distanceKm} ${cm.kmAway}` : ''}
                        </span>
                      </p>
                    </div>

                    {student.areasOfInterest.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {student.areasOfInterest.slice(0, 5).map((tag) => (
                          <span
                            key={tag}
                            className="px-2.5 py-0.5 text-[11px] font-medium bg-[#FFFDF0] border border-[#DDE3D5] text-[#14291B] rounded-lg"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}

                    {!isSelf && (
                      <div className="pt-2 border-t border-[#EAEEE3] flex flex-wrap items-center justify-between gap-2">
                        {existingConn ? (
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-[#19733D]">
                              {st.connectionStatuses[existingConn.status]}
                            </span>
                            {existingConn.status === 'Accepted' && (
                              <button
                                type="button"
                                onClick={() => {
                                  setChatPeer({ uid: student.userId, name: student.fullName });
                                  setTab('connections');
                                }}
                                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-[#19733D] hover:bg-[#145A30] rounded-xl cursor-pointer"
                              >
                                <MessageSquare className="w-3.5 h-3.5" />
                                <span>{cm.messageBtn}</span>
                              </button>
                            )}
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConnectTarget(student)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#19733D] hover:bg-[#145A30] rounded-xl cursor-pointer"
                          >
                            <UserCheck className="w-3.5 h-3.5" />
                            <span>{cm.connectBtn}</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 2. STUDENT REGISTRATION & PROFILE */}
      {tab === 'myProfile' && (
        <div className="space-y-4">
          {myStudentProfile && (
            <div
              className={`p-4 rounded-2xl border text-xs font-medium ${badgeClass(
                myStudentProfile.verificationStatus
              )}`}
            >
              <p className="font-semibold">
                {cm.verificationBadge[myStudentProfile.verificationStatus]}
              </p>
              <p className="mt-1">
                {myStudentProfile.verificationStatus === 'Verified'
                  ? cm.verifiedAccountBanner
                  : myStudentProfile.verificationStatus === 'Rejected'
                  ? cm.rejectedBanner
                  : cm.pendingReviewBanner}
              </p>
              {myStudentProfile.verificationNotes && (
                <p className="mt-1 font-semibold">{myStudentProfile.verificationNotes}</p>
              )}
            </div>
          )}

          <form
            onSubmit={handleStudentSubmit}
            className="bg-white border border-[#DDE3D5] rounded-2xl p-5 sm:p-6 shadow-xs space-y-4"
          >
            <h2 className="font-serif-heading font-semibold text-lg text-[#14291B]">
              {myStudentProfile ? st.regEditTitle : st.regTitle}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#14291B] mb-1">
                  {st.fullName}
                </label>
                <input
                  type="text"
                  required
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl focus:outline-none focus:border-[#19733D]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#14291B] mb-1">
                  {cm.email}
                </label>
                <input
                  type="email"
                  required
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl focus:outline-none focus:border-[#19733D]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#14291B] mb-1">
                  {cm.mobileNumber}
                </label>
                <input
                  type="tel"
                  required
                  value={regMobile}
                  onChange={(e) => setRegMobile(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl focus:outline-none focus:border-[#19733D]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#14291B] mb-1">
                  {st.collegeName}
                </label>
                <input
                  type="text"
                  required
                  value={regCollege}
                  onChange={(e) => setRegCollege(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl focus:outline-none focus:border-[#19733D]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#14291B] mb-1">
                  {st.universityName}
                </label>
                <input
                  type="text"
                  required
                  value={regUniversity}
                  onChange={(e) => setRegUniversity(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl focus:outline-none focus:border-[#19733D]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#14291B] mb-1">
                    {st.course}
                  </label>
                  <select
                    value={regCourse}
                    onChange={(e) => setRegCourse(e.target.value as StudentCourse)}
                    className="w-full px-3 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl focus:outline-none focus:border-[#19733D]"
                  >
                    <option value="BSc Agriculture">BSc Agriculture</option>
                    <option value="MSc Agriculture">MSc Agriculture</option>
                    <option value="PhD">PhD</option>
                    <option value="Diploma">Diploma</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#14291B] mb-1">
                    {st.yearOfStudy}
                  </label>
                  <input
                    type="text"
                    required
                    value={regYear}
                    onChange={(e) => setRegYear(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl focus:outline-none focus:border-[#19733D]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#14291B] mb-1">
                  {cm.state}
                </label>
                <input
                  type="text"
                  required
                  value={regState}
                  onChange={(e) => setRegState(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl focus:outline-none focus:border-[#19733D]"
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
                    value={regDistrict}
                    onChange={(e) => setRegDistrict(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl focus:outline-none focus:border-[#19733D]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#14291B] mb-1">
                    {cm.city}
                  </label>
                  <input
                    type="text"
                    value={regCity}
                    onChange={(e) => setRegCity(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl focus:outline-none focus:border-[#19733D]"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#14291B] mb-1">
                {st.areasOfInterest}
              </label>
              <input
                type="text"
                value={regInterests}
                onChange={(e) => setRegInterests(e.target.value)}
                placeholder={st.interestPlaceholder}
                className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl focus:outline-none focus:border-[#19733D]"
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
                  value={regLat}
                  onChange={(e) => setRegLat(e.target.value)}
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
                  value={regLng}
                  onChange={(e) => setRegLng(e.target.value)}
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#14291B] mb-1">
                  {st.profilePhoto}
                </label>
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => setRegPhotoFile(e.target.files?.[0])}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#19733D] bg-[#E7EDE0] hover:bg-[#D8E2CE] rounded-xl cursor-pointer"
                >
                  <Camera className="w-4 h-4" />
                  <span>{regPhotoFile ? regPhotoFile.name : st.profilePhoto}</span>
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#14291B] mb-1">
                  {st.studentIdDoc}
                </label>
                <input
                  ref={docInputRef}
                  type="file"
                  accept=".pdf,image/*"
                  onChange={(e) => setRegDocFile(e.target.files?.[0])}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => docInputRef.current?.click()}
                  className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#19733D] bg-[#E7EDE0] hover:bg-[#D8E2CE] rounded-xl cursor-pointer"
                >
                  <UploadCloud className="w-4 h-4" />
                  <span>{regDocFile ? regDocFile.name : cm.optionalDocHint}</span>
                </button>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#FFFDF0] border border-[#DDE3D5] space-y-1">
              <label className="inline-flex items-start gap-2.5 text-xs text-[#14291B] cursor-pointer">
                <input
                  type="checkbox"
                  checked={regConsent}
                  onChange={(e) => setRegConsent(e.target.checked)}
                  className="w-4 h-4 mt-0.5 accent-[#19733D]"
                />
                <span>{cm.consentContactLabel}</span>
              </label>
              <p className="text-[11px] text-[#4A6151] pl-6">{cm.consentPrivateHint}</p>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={savingStudent}
                className="px-6 py-2.5 text-sm font-semibold text-white bg-[#19733D] hover:bg-[#145A30] disabled:opacity-60 rounded-xl cursor-pointer"
              >
                {savingStudent ? cm.savingBtn : st.saveStudentBtn}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 3. FARMER ASSISTANCE REQUESTS */}
      {tab === 'assistance' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif-heading font-semibold text-lg text-[#14291B]">
              {st.requestHelpTitle}
            </h2>
            {farms.length > 0 && (
              <button
                type="button"
                onClick={() => setShowHelpForm((p) => !p)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#19733D] hover:bg-[#145A30] rounded-xl cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{showHelpForm ? cm.cancelBtn : st.requestHelpBtn}</span>
              </button>
            )}
          </div>

          {showHelpForm && farms.length > 0 && (
            <form
              onSubmit={handleSubmitHelp}
              className="bg-white border border-[#DDE3D5] rounded-2xl p-5 shadow-xs space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#14291B] mb-1">
                    {st.selectFarm}
                  </label>
                  <select
                    value={helpFarmId}
                    onChange={(e) => setHelpFarmId(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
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
                    {st.selectStudentOptional}
                  </label>
                  <select
                    value={helpStudentId}
                    onChange={(e) => setHelpStudentId(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                  >
                    <option value="">{st.openToAllStudents}</option>
                    {students
                      .filter((s) => s.userId !== farmerProfile.uid)
                      .map((s) => (
                        <option key={s.id} value={s.userId}>
                          {s.fullName} ({s.district})
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#14291B] mb-1">
                    {st.requestTitle}
                  </label>
                  <input
                    type="text"
                    required
                    value={helpTitle}
                    onChange={(e) => setHelpTitle(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#14291B] mb-1">
                    {st.requestCategory}
                  </label>
                  <select
                    value={helpCategory}
                    onChange={(e) =>
                      setHelpCategory(e.target.value as FarmerStudentRequestCategory)
                    }
                    className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                  >
                    {(Object.keys(st.requestCategories) as FarmerStudentRequestCategory[]).map(
                      (cat) => (
                        <option key={cat} value={cat}>
                          {st.requestCategories[cat]}
                        </option>
                      )
                    )}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#14291B] mb-1">
                  {st.requestDescription}
                </label>
                <textarea
                  rows={3}
                  required
                  value={helpDesc}
                  onChange={(e) => setHelpDesc(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <input
                    ref={helpPhotoRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => setHelpPhoto(e.target.files?.[0])}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => helpPhotoRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#19733D] bg-[#E7EDE0] hover:bg-[#D8E2CE] rounded-xl cursor-pointer"
                  >
                    <Camera className="w-4 h-4" />
                    <span>{helpPhoto ? helpPhoto.name : st.fieldPhotoOptional}</span>
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={savingHelp}
                  className="px-5 py-2 text-xs font-semibold text-white bg-[#19733D] hover:bg-[#145A30] disabled:opacity-60 rounded-xl cursor-pointer"
                >
                  {savingHelp ? cm.savingBtn : st.submitHelpBtn}
                </button>
              </div>
            </form>
          )}

          {assistanceRequests.length === 0 ? (
            <div className="bg-white border border-[#DDE3D5] rounded-2xl p-8 text-center text-sm text-[#4A6151]">
              {st.noRequestsYet}
            </div>
          ) : (
            <div className="space-y-3.5">
              {assistanceRequests.map((req) => {
                const canRespond =
                  Boolean(myStudentProfile) &&
                  req.farmerId !== farmerProfile.uid &&
                  (req.studentId === '' || req.studentId === farmerProfile.uid) &&
                  req.status !== 'Closed';

                return (
                  <div
                    key={req.id}
                    className="bg-white border border-[#DDE3D5] rounded-2xl p-5 shadow-xs space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold text-[#19733D]">
                          {st.requestCategories[req.category] || req.category} · {req.farmName} (
                          {req.cropName})
                        </p>
                        <h3 className="font-serif-heading font-bold text-base text-[#14291B] mt-0.5">
                          {req.title}
                        </h3>
                        <p className="text-xs text-[#4A6151]">
                          {req.farmerName} · {req.locationLabel}
                        </p>
                      </div>
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#E7EDE0] text-[#14291B]">
                        {st.requestStatuses[req.status] || req.status}
                      </span>
                    </div>

                    <p className="text-sm text-[#385040] leading-relaxed">{req.description}</p>

                    {req.photoUrl && (
                      <a
                        href={req.photoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#19733D] hover:underline"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>{cm.viewDocument}</span>
                      </a>
                    )}

                    {(req.studentObservation || req.studentRecommendation) && (
                      <div className="p-3.5 rounded-xl bg-[#FFFDF0] border border-[#CFD9C4] space-y-1.5 text-xs">
                        {req.respondedByName && (
                          <p className="font-semibold text-[#19733D]">{req.respondedByName}</p>
                        )}
                        {req.studentObservation && (
                          <p>
                            <strong>{st.studentObservationLabel}: </strong>
                            {req.studentObservation}
                          </p>
                        )}
                        {req.studentRecommendation && (
                          <p>
                            <strong>{st.studentRecommendationLabel}: </strong>
                            {req.studentRecommendation}
                          </p>
                        )}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {canRespond && activeRespondId !== req.id && (
                        <button
                          type="button"
                          onClick={() => {
                            setActiveRespondId(req.id);
                            setObsText(req.studentObservation || '');
                            setRecText(req.studentRecommendation || '');
                          }}
                          className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#19733D] hover:bg-[#145A30] rounded-xl cursor-pointer"
                        >
                          {st.respondRequestBtn}
                        </button>
                      )}
                      {req.farmerId === farmerProfile.uid && req.status !== 'Closed' && (
                        <button
                          type="button"
                          onClick={() => void onCloseAssistanceRequest(req.id)}
                          className="px-3.5 py-1.5 text-xs font-semibold text-[#19733D] bg-[#E7EDE0] hover:bg-[#D8E2CE] rounded-xl cursor-pointer"
                        >
                          {st.closeRequestBtn}
                        </button>
                      )}
                    </div>

                    {activeRespondId === req.id && (
                      <div className="p-4 rounded-xl bg-[#FFFDF0] border border-[#DDE3D5] space-y-3">
                        <div>
                          <label className="block text-xs font-semibold text-[#14291B] mb-1">
                            {st.studentObservationLabel}
                          </label>
                          <textarea
                            rows={2}
                            value={obsText}
                            onChange={(e) => setObsText(e.target.value)}
                            className="w-full px-3 py-2 text-xs bg-white border border-[#DDE3D5] rounded-xl"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-[#14291B] mb-1">
                            {st.studentRecommendationLabel}
                          </label>
                          <textarea
                            rows={2}
                            value={recText}
                            onChange={(e) => setRecText(e.target.value)}
                            className="w-full px-3 py-2 text-xs bg-white border border-[#DDE3D5] rounded-xl"
                          />
                        </div>
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setActiveRespondId(null)}
                            className="px-3 py-1.5 text-xs text-[#4A6151] cursor-pointer"
                          >
                            {cm.cancelBtn}
                          </button>
                          <button
                            type="button"
                            disabled={savingResp}
                            onClick={() => void handleSubmitStudentResponse(req)}
                            className="px-4 py-1.5 text-xs font-semibold text-white bg-[#19733D] rounded-xl cursor-pointer"
                          >
                            {savingResp ? cm.savingBtn : st.respondRequestBtn}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 4. RESEARCH PROJECTS & KNOWLEDGE POSTS */}
      {tab === 'research' && (
        <div className="space-y-6">
          {/* Research Projects */}
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-serif-heading font-semibold text-lg text-[#14291B] flex items-center gap-2">
                <FlaskConical className="w-4 h-4 text-[#19733D]" />
                <span>{st.researchTitle}</span>
              </h2>
              <button
                type="button"
                onClick={() => setShowProjectForm((p) => !p)}
                className="inline-flex items-center gap-1 px-3.5 py-2 text-xs font-semibold text-white bg-[#19733D] hover:bg-[#145A30] rounded-xl cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{showProjectForm ? cm.cancelBtn : st.newProjectBtn}</span>
              </button>
            </div>

            {showProjectForm && (
              <form
                onSubmit={handleSubmitProject}
                className="bg-white border border-[#DDE3D5] rounded-2xl p-5 space-y-3 shadow-xs"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={projTitle}
                    onChange={(e) => setProjTitle(e.target.value)}
                    placeholder={st.projectTitle}
                    className="px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                  />
                  <input
                    type="text"
                    required
                    value={projInstitution}
                    onChange={(e) => setProjInstitution(e.target.value)}
                    placeholder={st.projectInstitution}
                    className="px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                  />
                  <input
                    type="text"
                    required
                    value={projCrop}
                    onChange={(e) => setProjCrop(e.target.value)}
                    placeholder={st.projectCrop}
                    className="px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      required
                      value={projState}
                      onChange={(e) => setProjState(e.target.value)}
                      placeholder={cm.state}
                      className="px-3 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                    />
                    <input
                      type="text"
                      value={projDistrict}
                      onChange={(e) => setProjDistrict(e.target.value)}
                      placeholder={cm.district}
                      className="px-3 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                    />
                  </div>
                </div>
                <textarea
                  rows={3}
                  required
                  value={projDesc}
                  onChange={(e) => setProjDesc(e.target.value)}
                  placeholder={st.projectDesc}
                  className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={savingProj}
                    className="px-5 py-2 text-xs font-semibold text-white bg-[#19733D] rounded-xl cursor-pointer"
                  >
                    {savingProj ? cm.savingBtn : cm.submitBtn}
                  </button>
                </div>
              </form>
            )}

            {researchProjects.length === 0 ? (
              <div className="bg-white border border-[#DDE3D5] rounded-2xl p-6 text-center text-sm text-[#4A6151]">
                {st.noResearchYet}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {researchProjects.map((proj) => {
                  const participants = researchParticipants.filter(
                    (p) => p.projectId === proj.id
                  );
                  const myPart = participants.find((p) => p.userId === farmerProfile.uid);
                  return (
                    <div
                      key={proj.id}
                      className="bg-white border border-[#DDE3D5] rounded-2xl p-5 shadow-xs space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-xs font-semibold text-[#19733D]">
                            {proj.cropFocus} · {proj.institution}
                          </p>
                          <h3 className="font-serif-heading font-bold text-base text-[#14291B]">
                            {proj.title}
                          </h3>
                        </div>
                        <span className="text-xs font-semibold text-[#4A6151] tabular-nums">
                          {participants.length} {st.participantsCount}
                        </span>
                      </div>
                      <p className="text-xs text-[#385040] leading-relaxed">{proj.description}</p>
                      <div className="flex items-center justify-between pt-2 border-t border-[#EAEEE3] text-xs">
                        <span className="text-[#4A6151]">
                          {[proj.district, proj.state].filter(Boolean).join(', ')}
                        </span>
                        <button
                          type="button"
                          onClick={() => void onToggleJoinProject(proj.id, myPart?.id)}
                          className={`px-3 py-1.5 font-semibold rounded-xl cursor-pointer ${
                            myPart
                              ? 'bg-[#E7EDE0] text-[#19733D]'
                              : 'bg-[#19733D] text-white'
                          }`}
                        >
                          {myPart ? st.leaveProjectBtn : st.joinProjectBtn}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Knowledge-Sharing Posts */}
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-serif-heading font-semibold text-lg text-[#14291B] flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#19733D]" />
                <span>{st.knowledgeTitle}</span>
              </h2>
              <button
                type="button"
                onClick={() => setShowPostForm((p) => !p)}
                className="inline-flex items-center gap-1 px-3.5 py-2 text-xs font-semibold text-white bg-[#19733D] hover:bg-[#145A30] rounded-xl cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{showPostForm ? cm.cancelBtn : st.newPostBtn}</span>
              </button>
            </div>

            {showPostForm && (
              <form
                onSubmit={handleSubmitPost}
                className="bg-white border border-[#DDE3D5] rounded-2xl p-5 space-y-3 shadow-xs"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    required
                    value={postTitle}
                    onChange={(e) => setPostTitle(e.target.value)}
                    placeholder={st.postTitle}
                    className="sm:col-span-2 px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                  />
                  <input
                    type="text"
                    value={postCropTag}
                    onChange={(e) => setPostCropTag(e.target.value)}
                    placeholder={st.postCropTag}
                    className="px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                  />
                </div>
                <input
                  type="text"
                  required
                  value={postCategory}
                  onChange={(e) => setPostCategory(e.target.value)}
                  placeholder={st.postCategory}
                  className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                />
                <textarea
                  rows={3}
                  required
                  value={postContent}
                  onChange={(e) => setPostContent(e.target.value)}
                  placeholder={st.postContent}
                  className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={savingPost}
                    className="px-5 py-2 text-xs font-semibold text-white bg-[#19733D] rounded-xl cursor-pointer"
                  >
                    {savingPost ? cm.savingBtn : st.publishPostBtn}
                  </button>
                </div>
              </form>
            )}

            {knowledgePosts.length === 0 ? (
              <div className="bg-white border border-[#DDE3D5] rounded-2xl p-6 text-center text-sm text-[#4A6151]">
                {st.noPostsYet}
              </div>
            ) : (
              <div className="space-y-3">
                {knowledgePosts.map((post) => (
                  <div
                    key={post.id}
                    className="bg-white border border-[#DDE3D5] rounded-2xl p-5 shadow-xs space-y-2"
                  >
                    <div className="flex items-center justify-between text-xs text-[#19733D] font-semibold">
                      <span>
                        {post.category}
                        {post.cropTag ? ` · ${post.cropTag}` : ''}
                      </span>
                      <span className="text-[#4A6151] font-normal">{post.authorName}</span>
                    </div>
                    <h3 className="font-serif-heading font-bold text-base text-[#14291B]">
                      {post.title}
                    </h3>
                    <p className="text-sm text-[#385040] leading-relaxed">{post.content}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* 5. CONNECTIONS & CHAT */}
      {tab === 'connections' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-6 space-y-3">
            <h2 className="font-serif-heading font-semibold text-lg text-[#14291B] flex items-center gap-2">
              <Users className="w-4 h-4 text-[#19733D]" />
              <span>{st.connectionsTitle}</span>
            </h2>

            {connections.length === 0 ? (
              <div className="bg-white border border-[#DDE3D5] rounded-2xl p-6 text-center text-sm text-[#4A6151]">
                {st.noConnectionsYet}
              </div>
            ) : (
              connections.map((conn) => {
                const isRecipient = conn.recipientId === farmerProfile.uid;
                const peerUid = isRecipient ? conn.requesterId : conn.recipientId;
                const peerName = isRecipient ? conn.requesterName : conn.recipientName;
                const sharedPeerContact = isRecipient
                  ? conn.requesterContact
                  : conn.recipientContact;

                return (
                  <div
                    key={conn.id}
                    className="bg-white border border-[#DDE3D5] rounded-2xl p-4 shadow-xs space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-serif-heading font-semibold text-sm text-[#14291B]">
                          {peerName}
                        </p>
                        <p className="text-xs text-[#4A6151]">{conn.locationLabel}</p>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#E7EDE0] text-[#14291B]">
                        {st.connectionStatuses[conn.status]}
                      </span>
                    </div>
                    <p className="text-xs text-[#385040]">{conn.message}</p>

                    {conn.status === 'Accepted' && sharedPeerContact && (
                      <p className="text-xs font-medium text-[#19733D]">
                        {cm.mobileNumber}: {sharedPeerContact}
                      </p>
                    )}

                    <div className="flex flex-wrap gap-2 pt-1">
                      {isRecipient && conn.status === 'Pending' && (
                        <>
                          <button
                            type="button"
                            onClick={() => void onRespondConnection(conn, 'Accepted')}
                            className="px-3 py-1.5 text-xs font-semibold text-white bg-[#19733D] rounded-xl cursor-pointer"
                          >
                            {cm.acceptBtn}
                          </button>
                          <button
                            type="button"
                            onClick={() => void onRespondConnection(conn, 'Rejected')}
                            className="px-3 py-1.5 text-xs font-semibold text-[#991B1B] bg-[#FEF2F2] rounded-xl cursor-pointer"
                          >
                            {cm.rejectBtn}
                          </button>
                        </>
                      )}
                      {conn.status === 'Accepted' && (
                        <button
                          type="button"
                          onClick={() => setChatPeer({ uid: peerUid, name: peerName })}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#19733D] bg-[#E7EDE0] rounded-xl cursor-pointer"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          <span>{cm.messageBtn}</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="lg:col-span-6 bg-white border border-[#DDE3D5] rounded-2xl p-5 shadow-xs flex flex-col min-h-[340px]">
            <div className="pb-3 border-b border-[#EAEEE3] flex items-center justify-between">
              <h3 className="font-serif-heading font-semibold text-base text-[#14291B]">
                {chatPeer ? chatPeer.name : cm.messageBtn}
              </h3>
            </div>

            <div className="flex-1 py-4 space-y-2.5 overflow-y-auto max-h-72">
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
                  className="flex-1 px-3.5 py-2 text-xs bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl focus:outline-none focus:border-[#19733D]"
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

      {/* Connect Request Modal */}
      {connectTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#14291B]/35 p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSendConnectionSubmit}
            className="bg-[#FFFDF0] border border-[#DDE3D5] rounded-2xl w-full max-w-md p-6 shadow-xl space-y-4 relative"
          >
            <button
              type="button"
              onClick={() => setConnectTarget(null)}
              className="absolute top-4 right-4 text-[#4A6151] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <h2 className="font-serif-heading font-bold text-lg text-[#14291B]">
              {st.connectModalTitle} · {connectTarget.fullName}
            </h2>
            <textarea
              rows={3}
              required
              value={connectMsg}
              onChange={(e) => setConnectMsg(e.target.value)}
              placeholder={st.connectMsgPlaceholder}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DDE3D5] rounded-xl"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConnectTarget(null)}
                className="px-4 py-2 text-xs text-[#4A6151] cursor-pointer"
              >
                {cm.cancelBtn}
              </button>
              <button
                type="submit"
                disabled={sendingConnect}
                className="px-5 py-2 text-xs font-semibold text-white bg-[#19733D] rounded-xl cursor-pointer"
              >
                {sendingConnect ? cm.savingBtn : st.sendConnectionBtn}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
