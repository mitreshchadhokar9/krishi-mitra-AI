export type LanguageCode = 'en' | 'hi' | 'mr';

export type MobileTab =
  | 'dashboard'
  | 'farms'
  | 'advice'
  | 'schemes'
  | 'assistant'
  | 'profile';

export type DashboardModule =
  | 'overview'
  | 'farms'
  | 'advice'
  | 'soil'
  | 'seed'
  | 'weather'
  | 'schedule'
  | 'market'
  | 'schemes'
  | 'students'
  | 'labs'
  | 'assistant'
  | 'profile'
  | 'about';

export interface FarmerProfile {
  uid: string;
  fullName: string;
  email: string;
  mobileNumber: string;
  mobileVerified?: boolean;
  smsConsent?: boolean;
  smsConsentAt?: string;
  state: string;
  district: string;
  village: string;
  preferredLanguage: LanguageCode;
  gpsLat: number;
  gpsLng: number;
  profileImageUrl: string;
  kisanId: string;
  createdAt?: string;
}

export interface FarmPlot {
  id: string;
  farmerId: string;
  name: string;
  location: string;
  lat: number;
  lng: number;
  areaAcres: number;
  areaUnit: 'Acres' | 'Hectares';
  soilType: string;
  crop: string;
  cropStage: string;
  sowingDate: string;
  irrigationMethod: string;
  crops: string[];
  createdAt?: string;
}

export type CropSeason = 'Kharif' | 'Rabi' | 'Zaid' | 'Perennial';

export interface SoilReport {
  id: string;
  farmerId: string;
  farmId: string;
  farmName: string;
  date: string;
  labName: string;
  ph?: number;
  nitrogen?: number;
  phosphorus?: number;
  potassium?: number;
  organicCarbon?: number;
  electricalConductivity?: number;
  sulphur?: number;
  zinc?: number;
  iron?: number;
  copper?: number;
  boron?: number;
  manganese?: number;
  cropName?: string;
  soilType?: string;
  stateName?: string;
  districtName?: string;
  season?: CropSeason;
  dataSource?: 'Lab Report' | 'Manual Estimate';
  predictionSummary?: string;
  testedParameterCount?: number;
  micronutrients?: string[];
  healthScore: number;
  status: 'Optimal' | 'Moderate' | 'Needs Attention';
  reportFileUrl?: string;
  reportFileName?: string;
  recommendations: string[];
  verifiedByLab?: boolean;
  labReportId?: string;
}

export type SoilParameterKey =
  | 'ph'
  | 'electricalConductivity'
  | 'organicCarbon'
  | 'nitrogen'
  | 'phosphorus'
  | 'potassium'
  | 'sulphur'
  | 'zinc'
  | 'iron'
  | 'copper'
  | 'boron'
  | 'manganese';

export interface SoilParameterResult {
  key: SoilParameterKey;
  label: string;
  unit: string;
  value?: number;
  status: 'Low' | 'Optimal' | 'High' | 'Medium' | 'Not Provided';
  severityColor: 'green' | 'yellow' | 'red' | 'gray';
  scorePercent: number | null;
  weightPercent: number;
  optimalRangeText: string;
  effectText: string;
  recommendationText: string;
}

export interface SoilPredictionAnalysis {
  score: number;
  bandLabel: 'Excellent' | 'Good' | 'Moderate' | 'Poor' | 'Critical';
  summaryStatus: 'Optimal' | 'Moderate' | 'Needs Attention';
  testedCount: number;
  totalParameters: number;
  isPartial: boolean;
  parameters: SoilParameterResult[];
  deficiencies: string[];
  recommendedActions: string[];
  cropSuitability: {
    crop: string;
    rating: 'High Suitability' | 'Moderate Suitability' | 'Needs Correction First';
    expectedYieldImpact: string;
    limitingFactors: string[];
    lockupWarnings: string[];
    basalFertilizerPlan: string;
    topDressPlan: string;
    soilCorrectionSteps: string[];
  };
}

export interface SeedInspectionRecord {
  id: string;
  farmerId: string;
  crop: string;
  variety: string;
  companyName: string;
  batchNumber: string;
  qrData?: string;
  germinationRate: string;
  moistureContent: string;
  expiryDate: string;
  inspectionDate: string;
  seedRateKgPerAcre?: string;
  treatmentStatus?: string;
  supplierName?: string;
  storageNotes?: string;
  resultsSummary: string;
  qualityStatus: 'Certified Authentic' | 'Check Moisture' | 'Flagged';
  imageUrl?: string;
  updatedAtIso?: string;
}

export interface WeatherDay {
  day: string;
  date: string;
  condition: 'Sunny' | 'Partly Cloudy' | 'Light Rain' | 'Cloudy';
  tempMax: number;
  tempMin: number;
  rainProb: number;
  rainMm: number;
  windKmh: number;
  humidity: number;
  sprayWindow: 'Ideal' | 'Moderate' | 'Avoid';
}

export interface WeatherAlert {
  id: string;
  title: string;
  severity: 'Advisory' | 'Watch' | 'Action Needed';
  timeframe: string;
  detail: string;
}

export type TaskCategory =
  | 'Irrigation'
  | 'Fertilizer'
  | 'Pesticide'
  | 'Sowing'
  | 'Harvesting'
  | 'Soil Testing'
  | 'Crop Inspection'
  | 'Other';

export interface FarmTask {
  id: string;
  farmerId: string;
  farmId: string;
  farmName: string;
  title: string;
  description: string;
  category: TaskCategory;
  dueDate: string;
  dueTime: string;
  reminderEnabled: boolean;
  completed: boolean;
}

export type ReminderSmsStatus =
  | 'disabled'
  | 'scheduled'
  | 'sending'
  | 'retrying'
  | 'sent'
  | 'failed'
  | 'expired'
  | 'cancelled';

export interface FarmReminder {
  id: string;
  farmerId: string;
  farmId: string;
  farmName: string;
  cropName?: string;
  taskTitle: string;
  description: string;
  category: TaskCategory;
  reminderDate: string;
  reminderTime: string;
  scheduledAtIst?: string;
  mobileNumber: string;
  smsEnabled: boolean;
  smsConsent: boolean;
  language: LanguageCode;
  smsStatus: ReminderSmsStatus;
  smsAttemptCount: number;
  smsLastError?: string;
  smsProviderMessageId?: string;
  smsSentAt?: string;
  linkedTaskId?: string;
  alarmEnabled?: boolean;
  alarmMinutesBefore?: number;
  completed: boolean;
  cancelled: boolean;
}

export interface SmsDeliveryLog {
  id: string;
  reminderId: string;
  farmerId: string;
  mobileNumber: string;
  language: LanguageCode;
  provider: string;
  messageText: string;
  status: 'sent' | 'failed' | 'retrying' | 'expired';
  httpStatus: number;
  providerResponse?: string;
  providerMessageId?: string;
  attemptNumber: number;
  errorMessage?: string;
  attemptedAt: string;
}

export interface SmsGatewayInfo {
  configured: boolean;
  provider: string;
  hasApiKey: boolean;
  hasSenderId: boolean;
  hasTemplateId: boolean;
  missingFields: string[];
}

export interface MarketCropPrice {
  id: string;
  crop: string;
  variety: string;
  mandi: string;
  district: string;
  state: string;
  modalPrice: number;
  minPrice: number;
  maxPrice: number;
  arrivalDate: string;
}

export interface GovScheme {
  id: string;
  name: string;
  ministry: string;
  category: 'Income Support' | 'Crop Insurance' | 'Irrigation' | 'Soil & Credit';
  description: string;
  eligibility: string;
  benefits: string;
  deadline: string;
  officialUrl: string;
  lastUpdated: string;
  documentsRequired: string[];
}

export interface SavedScheme {
  id: string;
  farmerId: string;
  schemeId: string;
  schemeName: string;
  notes?: string;
}

export type FarmerLandCategory =
  | 'marginal'
  | 'small'
  | 'semi_medium'
  | 'medium'
  | 'large'
  | 'landless';

export type LandOwnershipType = 'owner' | 'tenant' | 'sharecropper' | 'lessee';

export interface FarmerSchemeProfile {
  userId: string;
  state: string;
  district: string;
  village: string;
  farmerCategory: FarmerLandCategory;
  ownershipType: LandOwnershipType;
  totalLandArea: number;
  landUnit: 'Acres' | 'Hectares';
  hasIrrigation: boolean;
  irrigationMethod: string;
  mainCrops: string[];
  annualIncomeBand?: 'below_1l' | '1l_to_2_5l' | '2_5l_to_5l' | 'above_5l' | 'prefer_not';
  socialCategory?: 'General' | 'OBC' | 'SC' | 'ST' | 'prefer_not';
  pmKisanRegistered: 'yes' | 'no' | 'unsure';
  farmerRegistryId: 'yes' | 'no' | 'unsure';
  kccHolder: 'yes' | 'no' | 'unsure';
  bankDbtLinked: 'yes' | 'no' | 'unsure';
  updatedAtIso?: string;
}

export type SchemeEligibilityTier = 'eligible' | 'potentially_eligible' | 'not_eligible';

export interface EvaluatedSchemeResult {
  scheme: GovScheme;
  tier: SchemeEligibilityTier;
  matchedCriteria: string[];
  verificationNeeded: string[];
  unmetCriteria: string[];
  reasonSummary: string;
}

export interface AiAdvisoryRecord {
  id: string;
  farmerId: string;
  farmId?: string;
  farmName?: string;
  cropInfo?: string;
  category: string;
  query: string;
  aiResponse: string;
  createdAtText: string;
  createdAtIso?: string;
}

// --- Agriculture Students, Lab Experts, Verification, Notifications & Messaging ---

export type VerificationStatus = 'Pending' | 'Under Review' | 'Verified' | 'Rejected';

export type StudentCourse = 'BSc Agriculture' | 'MSc Agriculture' | 'PhD' | 'Diploma';

export interface StudentProfile {
  id: string;
  userId: string;
  fullName: string;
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
  verificationStatus: VerificationStatus;
  verificationNotes?: string;
  createdAtIso?: string;
}

export interface VerificationSubmission {
  id: string;
  userId: string;
  targetType: 'student' | 'lab' | 'expert';
  targetId: string;
  applicantName: string;
  email: string;
  mobileNumber: string;
  shareContactConsent: boolean;
  documentUrl?: string;
  documentName?: string;
  accreditationNote?: string;
  status: VerificationStatus;
  adminNotes?: string;
  createdAtIso?: string;
}

export interface StudentConnection {
  id: string;
  requesterId: string;
  requesterName: string;
  requesterRole: 'farmer' | 'student' | 'expert';
  recipientId: string;
  recipientName: string;
  recipientRole: 'farmer' | 'student' | 'expert';
  locationLabel: string;
  message: string;
  requesterContact?: string;
  recipientContact?: string;
  status: 'Pending' | 'Accepted' | 'Rejected';
  createdAtIso?: string;
}

export type FarmerStudentRequestCategory =
  | 'Crop Identification'
  | 'Disease & Pest'
  | 'Nutrient Deficiency'
  | 'Field Observation'
  | 'Irrigation'
  | 'Soil & Crop Advice'
  | 'Other';

export interface FarmerStudentRequest {
  id: string;
  farmerId: string;
  farmerName: string;
  farmId: string;
  farmName: string;
  cropName: string;
  studentId: string;
  studentName: string;
  title: string;
  description: string;
  category: FarmerStudentRequestCategory;
  locationLabel: string;
  photoUrl?: string;
  status: 'Open' | 'In Progress' | 'Answered' | 'Closed';
  studentObservation?: string;
  studentRecommendation?: string;
  respondedByUid?: string;
  respondedByName?: string;
  createdAtIso?: string;
}

export interface ResearchProject {
  id: string;
  creatorId: string;
  creatorName: string;
  institution: string;
  title: string;
  cropFocus: string;
  state: string;
  district: string;
  description: string;
  status: 'Open' | 'Active' | 'Completed';
  createdAtIso?: string;
}

export interface ResearchParticipant {
  id: string;
  projectId: string;
  userId: string;
  userName: string;
  role: 'farmer' | 'student' | 'expert';
  institution?: string;
  joinedAtIso?: string;
}

export interface KnowledgePost {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: 'student' | 'expert' | 'farmer';
  title: string;
  category: string;
  content: string;
  cropTag: string;
  state: string;
  createdAtIso?: string;
}

export interface LabProfile {
  id: string;
  ownerId: string;
  labName: string;
  authorizedContact: string;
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
  verificationStatus: VerificationStatus;
  verificationNotes?: string;
  createdAtIso?: string;
}

export interface ExpertProfile {
  id: string;
  userId: string;
  fullName: string;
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
  verificationStatus: VerificationStatus;
  verificationNotes?: string;
  createdAtIso?: string;
}

export interface SoilTestingRequest {
  id: string;
  farmerId: string;
  farmerName: string;
  farmId: string;
  farmName: string;
  farmLocation: string;
  cropName: string;
  labId: string;
  labName: string;
  labOwnerId: string;
  sampleDate: string;
  notes: string;
  farmerContact?: string;
  status: 'Requested' | 'Accepted' | 'Rejected' | 'Testing' | 'Completed';
  rejectionReason?: string;
  createdAtIso?: string;
}

export interface LabReport {
  id: string;
  requestId: string;
  farmerId: string;
  farmerName: string;
  farmId: string;
  farmName: string;
  labId: string;
  labName: string;
  labOwnerId: string;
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
  reportFileUrl?: string;
  reportFileName?: string;
  verifiedByLab: boolean;
  createdAtIso?: string;
}

export type NotificationServiceKey =
  | 'farms'
  | 'advice'
  | 'weather'
  | 'soil'
  | 'seed'
  | 'schedule'
  | 'market'
  | 'schemes'
  | 'students'
  | 'labs'
  | 'assistant';

export interface NotificationPreferences {
  userId: string;
  importantAlerts: boolean;
  regularUpdates: boolean;
  pushEnabled: boolean;
  services: Record<NotificationServiceKey, boolean>;
  mandiThresholds: Array<{
    id: string;
    commodity: string;
    targetPrice: number;
    condition: 'above' | 'below';
  }>;
  updatedAtIso?: string;
}

export interface UserNotification {
  id: string;
  recipientId: string;
  senderId: string;
  senderName: string;
  type:
    | 'connection_request'
    | 'connection_update'
    | 'student_request'
    | 'lab_request'
    | 'lab_report_ready'
    | 'verification_update'
    | 'message'
    | 'farm_update'
    | 'advisory_update'
    | 'weather_alert'
    | 'soil_update'
    | 'seed_update'
    | 'schedule_reminder'
    | 'market_alert'
    | 'scheme_alert'
    | 'subscription_update'
    | 'system';
  title: string;
  body: string;
  moduleTarget: DashboardModule;
  read: boolean;
  important?: boolean;
  relatedRecordId?: string;
  dedupeKey?: string;
  createdAtIso?: string;
}

export interface DirectMessage {
  id: string;
  threadId: string;
  senderId: string;
  senderName: string;
  recipientId: string;
  recipientName: string;
  body: string;
  createdAtIso?: string;
}

export type PaidModuleId = 'students' | 'labs';
export type BillingCycle = 'monthly' | 'yearly';
export type SubscriptionStatus = 'active' | 'cancelled' | 'expired' | 'pending';

export interface SubscriptionPlanConfig {
  moduleId: PaidModuleId;
  monthlyPriceInr: number;
  yearlyPriceInr: number;
  currency: 'INR';
  description: string;
  updatedAt?: string;
  updatedByUid?: string;
}

export interface ModuleSubscription {
  id: string;
  userId: string;
  moduleId: PaidModuleId;
  planCycle: BillingCycle;
  status: SubscriptionStatus;
  amountInr: number;
  currency: 'INR';
  provider: 'razorpay' | 'admin_grant';
  orderId?: string;
  paymentId?: string;
  verifiedOnServer: boolean;
  startDateIso: string;
  renewalDateIso: string;
  cancelledAtIso?: string;
  createdAtIso?: string;
}

export interface LegalConsentRecord {
  id: string;
  userId: string;
  moduleId: PaidModuleId;
  age18Confirmed: boolean;
  termsAccepted: boolean;
  privacyAccepted: boolean;
  termsVersion: string;
  privacyVersion: string;
  consentedAtIso: string;
}

export interface PrivacyRequestRecord {
  id: string;
  userId: string;
  email: string;
  requestType: 'data_export' | 'account_deletion';
  reason?: string;
  status: 'Submitted' | 'Completed';
  createdAtIso?: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
}
