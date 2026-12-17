import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import {
  auth,
  authFetch,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  storage,
} from '../lib/firebase';
import {
  AiAdvisoryRecord,
  CropSeason,
  FarmPlot,
  FarmReminder,
  FarmerProfile,
  FarmerSchemeProfile,
  FarmTask,
  GovScheme,
  LanguageCode,
  MarketCropPrice,
  ReminderSmsStatus,
  SavedScheme,
  SeedInspectionRecord,
  SmsDeliveryLog,
  SmsGatewayInfo,
  SoilReport,
  TaskCategory,
  WeatherAlert,
  WeatherDay,
} from '../types/krishi';

function clampStr(val: string | undefined, max: number): string {
  return (val ?? '').trim().slice(0, max);
}

// --- Authentication ---

export async function loginWithGoogle() {
  return signInWithPopup(auth, googleProvider);
}

export async function loginWithEmail(email: string, password: string) {
  return signInWithEmailAndPassword(auth, email.trim(), password);
}

export async function registerWithEmail(
  email: string,
  password: string,
  fullName: string,
  mobileNumber: string,
  preferredLanguage: LanguageCode
) {
  const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
  if (fullName.trim()) {
    await updateProfile(cred.user, { displayName: clampStr(fullName, 120) });
  }
  await sendEmailVerification(cred.user);
  // Note: Initial profile creation is deferred until email is verified (or created immediately on reload)
  return { user: cred.user, fullName, mobileNumber, preferredLanguage };
}

export async function requestPasswordReset(email: string) {
  await sendPasswordResetEmail(auth, email.trim());
}

export async function logoutFarmer() {
  await signOut(auth);
}

// --- Farmer Profile ---

export async function fetchFarmerProfile(uid: string): Promise<FarmerProfile | null> {
  const path = `farmers/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'farmers', uid));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      uid: d.uid,
      fullName: d.fullName ?? '',
      email: d.email ?? '',
      mobileNumber: d.mobileNumber ?? '',
      mobileVerified: Boolean(d.mobileVerified),
      smsConsent: Boolean(d.smsConsent),
      smsConsentAt: d.smsConsentAt ?? '',
      state: d.state ?? '',
      district: d.district ?? '',
      village: d.village ?? '',
      preferredLanguage: (d.preferredLanguage as LanguageCode) || 'en',
      gpsLat: typeof d.gpsLat === 'number' ? d.gpsLat : 20.0984,
      gpsLng: typeof d.gpsLng === 'number' ? d.gpsLng : 73.9271,
      profileImageUrl: d.profileImageUrl ?? '',
      kisanId: d.kisanId ?? `KM-${uid.slice(0, 6).toUpperCase()}`,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function createOrUpdateFarmerProfile(
  uid: string,
  profile: Omit<FarmerProfile, 'uid' | 'createdAt'>
): Promise<void> {
  const path = `farmers/${uid}`;
  // Synchronize SMS settings with server first so mobile swap protection is enforced
  const syncResp = await authFetch('/api/sms/profile/sync', {
    method: 'POST',
    body: JSON.stringify({
      farmerName: profile.fullName || 'Farmer',
      mobileNumber: profile.mobileNumber,
      smsConsent: Boolean(profile.smsConsent),
      preferredLanguage: profile.preferredLanguage,
    }),
  });
  const syncData = (await syncResp.json().catch(() => ({}))) as {
    settings?: {
      mobileNumber: string;
      mobileVerified: boolean;
      smsConsent: boolean;
      smsConsentAt: string;
    };
    error?: string;
  };
  if (!syncResp.ok) {
    throw new Error(syncData.error || 'Unable to sync mobile/SMS profile settings.');
  }

  const syncedMobile = clampStr(syncData.settings?.mobileNumber ?? profile.mobileNumber, 24);
  const syncedVerified = Boolean(
    syncData.settings?.mobileVerified ?? profile.mobileVerified ?? false
  );
  const syncedConsent = Boolean(syncData.settings?.smsConsent ?? profile.smsConsent ?? false);
  const syncedConsentAt = clampStr(
    syncData.settings?.smsConsentAt ?? profile.smsConsentAt ?? '',
    40
  );

  try {
    const docRef = doc(db, 'farmers', uid);
    const existing = await getDoc(docRef);
    if (!existing.exists()) {
      await setDoc(docRef, {
        uid,
        fullName: clampStr(profile.fullName || 'Farmer', 120),
        email: clampStr(profile.email, 160),
        mobileNumber: syncedMobile,
        mobileVerified: syncedVerified,
        smsConsent: syncedConsent,
        smsConsentAt: syncedConsentAt,
        state: clampStr(profile.state, 80),
        district: clampStr(profile.district, 80),
        village: clampStr(profile.village, 100),
        preferredLanguage: profile.preferredLanguage,
        gpsLat: Number.isFinite(profile.gpsLat) ? profile.gpsLat : 20.0984,
        gpsLng: Number.isFinite(profile.gpsLng) ? profile.gpsLng : 73.9271,
        profileImageUrl: clampStr(profile.profileImageUrl, 500),
        kisanId: clampStr(profile.kisanId || `KM-${uid.slice(0, 6).toUpperCase()}`, 40),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(docRef, {
        fullName: clampStr(profile.fullName || 'Farmer', 120),
        mobileNumber: syncedMobile,
        mobileVerified: syncedVerified,
        smsConsent: syncedConsent,
        smsConsentAt: syncedConsentAt,
        state: clampStr(profile.state, 80),
        district: clampStr(profile.district, 80),
        village: clampStr(profile.village, 100),
        preferredLanguage: profile.preferredLanguage,
        gpsLat: Number.isFinite(profile.gpsLat) ? profile.gpsLat : 20.0984,
        gpsLng: Number.isFinite(profile.gpsLng) ? profile.gpsLng : 73.9271,
        profileImageUrl: clampStr(profile.profileImageUrl, 500),
        kisanId: clampStr(profile.kisanId, 40),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchSmsGatewayInfo(): Promise<{
  gateway: SmsGatewayInfo;
  nowIst: { dateIso: string; time24: string; formatted: string };
}> {
  const resp = await authFetch('/api/sms/status');
  const data = (await resp.json()) as {
    gateway?: SmsGatewayInfo;
    nowIst?: { dateIso: string; time24: string; formatted: string };
    error?: string;
  };
  if (!resp.ok || !data.gateway || !data.nowIst) {
    throw new Error(data.error || 'Unable to load SMS gateway status.');
  }
  return { gateway: data.gateway, nowIst: data.nowIst };
}

export async function requestMobileVerificationOtp(params: {
  newMobileNumber: string;
  farmerName: string;
  language: LanguageCode;
}): Promise<{ maskedMobile: string }> {
  const resp = await authFetch('/api/sms/mobile/request-otp', {
    method: 'POST',
    body: JSON.stringify(params),
  });
  const data = (await resp.json().catch(() => ({}))) as {
    maskedMobile?: string;
    error?: string;
  };
  if (!resp.ok || !data.maskedMobile) {
    throw new Error(data.error || 'Unable to send verification OTP.');
  }
  return { maskedMobile: data.maskedMobile };
}

export async function verifyMobileVerificationOtp(
  uid: string,
  otpCode: string
): Promise<{ mobileNumber: string }> {
  const resp = await authFetch('/api/sms/mobile/verify-otp', {
    method: 'POST',
    body: JSON.stringify({ otpCode }),
  });
  const data = (await resp.json().catch(() => ({}))) as {
    mobileNumber?: string;
    error?: string;
  };
  if (!resp.ok || !data.mobileNumber) {
    throw new Error(data.error || 'Invalid or expired OTP code.');
  }

  await updateDoc(doc(db, 'farmers', uid), {
    mobileNumber: clampStr(data.mobileNumber, 24),
    mobileVerified: true,
    updatedAt: serverTimestamp(),
  });

  return { mobileNumber: data.mobileNumber };
}

export async function uploadStorageFile(
  bucketFolder:
    | 'profile-images'
    | 'soil-reports'
    | 'seed-images'
    | 'student-photos'
    | 'verification-docs'
    | 'field-requests'
    | 'lab-reports',
  uid: string,
  file: File
): Promise<string> {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);
  const storageRef = ref(storage, `${bucketFolder}/${uid}/${Date.now()}_${safeName}`);
  await uploadBytes(storageRef, file, { contentType: file.type });
  return getDownloadURL(storageRef);
}

// --- Farms ---

export async function fetchFarms(uid: string): Promise<FarmPlot[]> {
  const path = 'farms';
  try {
    const q = query(
      collection(db, path),
      where('farmerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: docSnap.id,
        farmerId: d.farmerId,
        name: d.name ?? '',
        location: d.location ?? '',
        lat: Number(d.lat) || 20.0,
        lng: Number(d.lng) || 73.9,
        areaAcres: Number(d.areaAcres) || 1,
        areaUnit: d.areaUnit === 'Hectares' ? 'Hectares' : 'Acres',
        soilType: d.soilType ?? '',
        crop: d.crop ?? '',
        cropStage: d.cropStage ?? 'Active',
        sowingDate: d.sowingDate ?? '',
        irrigationMethod: d.irrigationMethod ?? 'Drip Irrigation',
        crops: Array.isArray(d.crops) ? d.crops : [d.crop].filter(Boolean),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createFarm(
  uid: string,
  farm: Omit<FarmPlot, 'id' | 'farmerId' | 'createdAt'>
): Promise<FarmPlot> {
  const path = 'farms';
  const docRef = doc(collection(db, path));
  const payload = {
    farmerId: uid,
    name: clampStr(farm.name, 120),
    location: clampStr(farm.location, 160),
    lat: Number(farm.lat),
    lng: Number(farm.lng),
    areaAcres: Math.max(0.01, Number(farm.areaAcres)),
    areaUnit: farm.areaUnit,
    soilType: clampStr(farm.soilType, 80),
    crop: clampStr(farm.crop, 100),
    cropStage: clampStr(farm.cropStage || 'Vegetative', 100),
    sowingDate: clampStr(farm.sowingDate, 20),
    irrigationMethod: clampStr(farm.irrigationMethod || 'Drip Irrigation', 80),
    crops: (farm.crops.length ? farm.crops : [farm.crop]).slice(0, 10).map((c) => clampStr(c, 80)),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(docRef, payload);
    return {
      id: docRef.id,
      farmerId: uid,
      name: payload.name,
      location: payload.location,
      lat: payload.lat,
      lng: payload.lng,
      areaAcres: payload.areaAcres,
      areaUnit: payload.areaUnit,
      soilType: payload.soilType,
      crop: payload.crop,
      cropStage: payload.cropStage,
      sowingDate: payload.sowingDate,
      irrigationMethod: payload.irrigationMethod,
      crops: payload.crops,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${path}/${docRef.id}`);
  }
}

export async function updateFarm(
  farmId: string,
  updates: Partial<Omit<FarmPlot, 'id' | 'farmerId' | 'createdAt'>>
): Promise<void> {
  const path = `farms/${farmId}`;
  try {
    const clean: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (updates.name !== undefined) clean.name = clampStr(updates.name, 120);
    if (updates.location !== undefined) clean.location = clampStr(updates.location, 160);
    if (updates.lat !== undefined) clean.lat = Number(updates.lat);
    if (updates.lng !== undefined) clean.lng = Number(updates.lng);
    if (updates.areaAcres !== undefined) clean.areaAcres = Math.max(0.01, Number(updates.areaAcres));
    if (updates.areaUnit !== undefined) clean.areaUnit = updates.areaUnit;
    if (updates.soilType !== undefined) clean.soilType = clampStr(updates.soilType, 80);
    if (updates.crop !== undefined) clean.crop = clampStr(updates.crop, 100);
    if (updates.cropStage !== undefined) clean.cropStage = clampStr(updates.cropStage, 100);
    if (updates.sowingDate !== undefined) clean.sowingDate = clampStr(updates.sowingDate, 20);
    if (updates.irrigationMethod !== undefined)
      clean.irrigationMethod = clampStr(updates.irrigationMethod, 80);
    if (updates.crops !== undefined)
      clean.crops = updates.crops.slice(0, 10).map((c) => clampStr(c, 80));

    await updateDoc(doc(db, 'farms', farmId), clean);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteFarm(farmId: string): Promise<void> {
  const path = `farms/${farmId}`;
  try {
    await deleteDoc(doc(db, 'farms', farmId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Soil Reports ---

function optFiniteNumber(v: unknown): number | undefined {
  return typeof v === 'number' && Number.isFinite(v) ? v : undefined;
}

export async function fetchSoilReports(uid: string): Promise<SoilReport[]> {
  const path = 'soil_reports';
  try {
    const q = query(
      collection(db, path),
      where('farmerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      const ph = optFiniteNumber(d.ph);
      const nitrogen = optFiniteNumber(d.nitrogen);
      const phosphorus = optFiniteNumber(d.phosphorus);
      const potassium = optFiniteNumber(d.potassium);
      const organicCarbon = optFiniteNumber(d.organicCarbon);
      const electricalConductivity = optFiniteNumber(d.electricalConductivity);
      const sulphur = optFiniteNumber(d.sulphur);
      const zinc = optFiniteNumber(d.zinc);
      const iron = optFiniteNumber(d.iron);
      const copper = optFiniteNumber(d.copper);
      const boron = optFiniteNumber(d.boron);
      const manganese = optFiniteNumber(d.manganese);

      return {
        id: docSnap.id,
        farmerId: d.farmerId,
        farmId: d.farmId,
        farmName: d.farmName ?? '',
        date: d.date ?? '',
        labName: d.labName ?? '',
        ...(ph !== undefined ? { ph } : {}),
        ...(nitrogen !== undefined ? { nitrogen } : {}),
        ...(phosphorus !== undefined ? { phosphorus } : {}),
        ...(potassium !== undefined ? { potassium } : {}),
        ...(organicCarbon !== undefined ? { organicCarbon } : {}),
        ...(electricalConductivity !== undefined ? { electricalConductivity } : {}),
        ...(sulphur !== undefined ? { sulphur } : {}),
        ...(zinc !== undefined ? { zinc } : {}),
        ...(iron !== undefined ? { iron } : {}),
        ...(copper !== undefined ? { copper } : {}),
        ...(boron !== undefined ? { boron } : {}),
        ...(manganese !== undefined ? { manganese } : {}),
        ...(typeof d.cropName === 'string' ? { cropName: d.cropName } : {}),
        ...(typeof d.soilType === 'string' ? { soilType: d.soilType } : {}),
        ...(typeof d.stateName === 'string' ? { stateName: d.stateName } : {}),
        ...(typeof d.districtName === 'string' ? { districtName: d.districtName } : {}),
        ...(typeof d.season === 'string' ? { season: d.season as CropSeason } : {}),
        ...(d.dataSource === 'Lab Report' || d.dataSource === 'Manual Estimate'
          ? { dataSource: d.dataSource }
          : {}),
        ...(typeof d.predictionSummary === 'string' ? { predictionSummary: d.predictionSummary } : {}),
        ...(typeof d.testedParameterCount === 'number'
          ? { testedParameterCount: d.testedParameterCount }
          : {}),
        ...(Array.isArray(d.micronutrients) ? { micronutrients: d.micronutrients } : {}),
        healthScore: Number(d.healthScore) || 0,
        status: d.status ?? 'Moderate',
        reportFileUrl: d.reportFileUrl,
        reportFileName: d.reportFileName,
        recommendations: Array.isArray(d.recommendations) ? d.recommendations : [],
        verifiedByLab: Boolean(d.verifiedByLab),
        ...(typeof d.labReportId === 'string' ? { labReportId: d.labReportId } : {}),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createSoilReport(
  uid: string,
  report: Omit<SoilReport, 'id' | 'farmerId'>,
  file?: File
): Promise<SoilReport> {
  const path = 'soil_reports';
  let reportFileUrl = report.reportFileUrl ?? '';
  let reportFileName = report.reportFileName ?? '';

  if (file) {
    reportFileUrl = await uploadStorageFile('soil-reports', uid, file);
    reportFileName = clampStr(file.name, 160);
  }

  const docRef = doc(collection(db, path));
  const payload = {
    farmerId: uid,
    farmId: report.farmId,
    farmName: clampStr(report.farmName, 120),
    date: clampStr(report.date, 20),
    labName: clampStr(report.labName, 140),
    ...(optFiniteNumber(report.ph) !== undefined ? { ph: Number(report.ph) } : {}),
    ...(optFiniteNumber(report.nitrogen) !== undefined ? { nitrogen: Number(report.nitrogen) } : {}),
    ...(optFiniteNumber(report.phosphorus) !== undefined
      ? { phosphorus: Number(report.phosphorus) }
      : {}),
    ...(optFiniteNumber(report.potassium) !== undefined
      ? { potassium: Number(report.potassium) }
      : {}),
    ...(optFiniteNumber(report.organicCarbon) !== undefined
      ? { organicCarbon: Number(report.organicCarbon) }
      : {}),
    ...(optFiniteNumber(report.electricalConductivity) !== undefined
      ? { electricalConductivity: Number(report.electricalConductivity) }
      : {}),
    ...(optFiniteNumber(report.sulphur) !== undefined ? { sulphur: Number(report.sulphur) } : {}),
    ...(optFiniteNumber(report.zinc) !== undefined ? { zinc: Number(report.zinc) } : {}),
    ...(optFiniteNumber(report.iron) !== undefined ? { iron: Number(report.iron) } : {}),
    ...(optFiniteNumber(report.copper) !== undefined ? { copper: Number(report.copper) } : {}),
    ...(optFiniteNumber(report.boron) !== undefined ? { boron: Number(report.boron) } : {}),
    ...(optFiniteNumber(report.manganese) !== undefined
      ? { manganese: Number(report.manganese) }
      : {}),
    ...(report.cropName ? { cropName: clampStr(report.cropName, 100) } : {}),
    ...(report.soilType ? { soilType: clampStr(report.soilType, 80) } : {}),
    ...(report.stateName ? { stateName: clampStr(report.stateName, 80) } : {}),
    ...(report.districtName ? { districtName: clampStr(report.districtName, 80) } : {}),
    ...(report.season ? { season: report.season } : {}),
    ...(report.dataSource ? { dataSource: report.dataSource } : {}),
    ...(report.predictionSummary ? { predictionSummary: clampStr(report.predictionSummary, 600) } : {}),
    ...(typeof report.testedParameterCount === 'number'
      ? { testedParameterCount: Math.max(0, Math.min(12, Math.round(report.testedParameterCount))) }
      : {}),
    ...(report.micronutrients && report.micronutrients.length > 0
      ? {
          micronutrients: report.micronutrients
            .slice(0, 15)
            .map((m) => clampStr(m, 160))
            .filter(Boolean),
        }
      : {}),
    healthScore: Math.max(0, Math.min(100, Number(report.healthScore) || 0)),
    status: report.status,
    ...(reportFileUrl ? { reportFileUrl: clampStr(reportFileUrl, 500) } : {}),
    ...(reportFileName ? { reportFileName: clampStr(reportFileName, 160) } : {}),
    ...(report.verifiedByLab !== undefined ? { verifiedByLab: Boolean(report.verifiedByLab) } : {}),
    ...(report.labReportId ? { labReportId: clampStr(report.labReportId, 128) } : {}),
    recommendations: report.recommendations.slice(0, 15).map((r) => clampStr(r, 280)),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(docRef, payload);
    return {
      ...report,
      id: docRef.id,
      farmerId: uid,
      farmName: payload.farmName,
      date: payload.date,
      labName: payload.labName,
      healthScore: payload.healthScore,
      reportFileUrl: payload.reportFileUrl,
      reportFileName: payload.reportFileName,
      recommendations: payload.recommendations,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${path}/${docRef.id}`);
  }
}

export async function updateSoilReport(
  uid: string,
  reportId: string,
  updates: Partial<Omit<SoilReport, 'id' | 'farmerId' | 'farmId'>>,
  file?: File
): Promise<{ reportFileUrl?: string; reportFileName?: string }> {
  const path = `soil_reports/${reportId}`;
  try {
    const clean: Record<string, unknown> = { updatedAt: serverTimestamp() };
    let uploadedUrl: string | undefined;
    let uploadedName: string | undefined;
    if (file) {
      uploadedUrl = await uploadStorageFile('soil-reports', uid, file);
      uploadedName = clampStr(file.name, 160);
      clean.reportFileUrl = clampStr(uploadedUrl, 500);
      clean.reportFileName = uploadedName;
    }
    if (updates.farmName !== undefined) clean.farmName = clampStr(updates.farmName, 120);
    if (updates.date !== undefined) clean.date = clampStr(updates.date, 20);
    if (updates.labName !== undefined) clean.labName = clampStr(updates.labName, 140);
    if (optFiniteNumber(updates.ph) !== undefined) clean.ph = Number(updates.ph);
    if (optFiniteNumber(updates.nitrogen) !== undefined) clean.nitrogen = Number(updates.nitrogen);
    if (optFiniteNumber(updates.phosphorus) !== undefined) clean.phosphorus = Number(updates.phosphorus);
    if (optFiniteNumber(updates.potassium) !== undefined) clean.potassium = Number(updates.potassium);
    if (optFiniteNumber(updates.organicCarbon) !== undefined) clean.organicCarbon = Number(updates.organicCarbon);
    if (optFiniteNumber(updates.electricalConductivity) !== undefined)
      clean.electricalConductivity = Number(updates.electricalConductivity);
    if (optFiniteNumber(updates.sulphur) !== undefined) clean.sulphur = Number(updates.sulphur);
    if (optFiniteNumber(updates.zinc) !== undefined) clean.zinc = Number(updates.zinc);
    if (optFiniteNumber(updates.iron) !== undefined) clean.iron = Number(updates.iron);
    if (optFiniteNumber(updates.copper) !== undefined) clean.copper = Number(updates.copper);
    if (optFiniteNumber(updates.boron) !== undefined) clean.boron = Number(updates.boron);
    if (optFiniteNumber(updates.manganese) !== undefined) clean.manganese = Number(updates.manganese);
    if (updates.cropName !== undefined) clean.cropName = clampStr(updates.cropName, 100);
    if (updates.soilType !== undefined) clean.soilType = clampStr(updates.soilType, 80);
    if (updates.stateName !== undefined) clean.stateName = clampStr(updates.stateName, 80);
    if (updates.districtName !== undefined) clean.districtName = clampStr(updates.districtName, 80);
    if (updates.season !== undefined) clean.season = updates.season;
    if (updates.dataSource !== undefined) clean.dataSource = updates.dataSource;
    if (updates.predictionSummary !== undefined)
      clean.predictionSummary = clampStr(updates.predictionSummary, 600);
    if (typeof updates.testedParameterCount === 'number')
      clean.testedParameterCount = Math.max(0, Math.min(12, Math.round(updates.testedParameterCount)));
    if (updates.healthScore !== undefined)
      clean.healthScore = Math.max(0, Math.min(100, Number(updates.healthScore)));
    if (updates.status !== undefined) clean.status = updates.status;
    if (updates.recommendations !== undefined)
      clean.recommendations = updates.recommendations.slice(0, 15).map((r) => clampStr(r, 280));
    await updateDoc(doc(db, 'soil_reports', reportId), clean);
    return { reportFileUrl: uploadedUrl, reportFileName: uploadedName };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// --- Seed Inspections ---

export async function fetchSeedInspections(uid: string): Promise<SeedInspectionRecord[]> {
  const path = 'seed_inspections';
  try {
    const q = query(
      collection(db, path),
      where('farmerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: docSnap.id,
        farmerId: d.farmerId,
        crop: d.crop ?? '',
        variety: d.variety ?? '',
        companyName: d.companyName ?? '',
        batchNumber: d.batchNumber ?? '',
        qrData: d.qrData,
        germinationRate: d.germinationRate ?? '',
        moistureContent: d.moistureContent ?? '',
        expiryDate: d.expiryDate ?? '',
        inspectionDate: d.inspectionDate ?? '',
        seedRateKgPerAcre: d.seedRateKgPerAcre,
        treatmentStatus: d.treatmentStatus,
        supplierName: d.supplierName,
        storageNotes: d.storageNotes,
        resultsSummary: d.resultsSummary ?? '',
        qualityStatus: d.qualityStatus ?? 'Certified Authentic',
        imageUrl: d.imageUrl,
        updatedAtIso: d.updatedAt?.toDate ? d.updatedAt.toDate().toISOString() : undefined,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createSeedInspection(
  uid: string,
  record: Omit<SeedInspectionRecord, 'id' | 'farmerId'>,
  imageFile?: File
): Promise<SeedInspectionRecord> {
  const path = 'seed_inspections';
  let imageUrl = record.imageUrl ?? '';
  if (imageFile) {
    imageUrl = await uploadStorageFile('seed-images', uid, imageFile);
  }

  const docRef = doc(collection(db, path));
  const payload = {
    farmerId: uid,
    crop: clampStr(record.crop, 80),
    variety: clampStr(record.variety, 120),
    companyName: clampStr(record.companyName, 140),
    batchNumber: clampStr(record.batchNumber, 80),
    ...(record.qrData ? { qrData: clampStr(record.qrData, 300) } : {}),
    germinationRate: clampStr(record.germinationRate, 20),
    moistureContent: clampStr(record.moistureContent, 20),
    expiryDate: clampStr(record.expiryDate, 20),
    inspectionDate: clampStr(record.inspectionDate, 40),
    ...(record.seedRateKgPerAcre ? { seedRateKgPerAcre: clampStr(record.seedRateKgPerAcre, 30) } : {}),
    ...(record.treatmentStatus ? { treatmentStatus: clampStr(record.treatmentStatus, 80) } : {}),
    ...(record.supplierName ? { supplierName: clampStr(record.supplierName, 140) } : {}),
    ...(record.storageNotes ? { storageNotes: clampStr(record.storageNotes, 300) } : {}),
    resultsSummary: clampStr(record.resultsSummary, 300),
    qualityStatus: record.qualityStatus,
    ...(imageUrl ? { imageUrl: clampStr(imageUrl, 500) } : {}),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(docRef, payload);
    return {
      id: docRef.id,
      farmerId: uid,
      crop: payload.crop,
      variety: payload.variety,
      companyName: payload.companyName,
      batchNumber: payload.batchNumber,
      qrData: payload.qrData,
      germinationRate: payload.germinationRate,
      moistureContent: payload.moistureContent,
      expiryDate: payload.expiryDate,
      inspectionDate: payload.inspectionDate,
      seedRateKgPerAcre: payload.seedRateKgPerAcre,
      treatmentStatus: payload.treatmentStatus,
      supplierName: payload.supplierName,
      storageNotes: payload.storageNotes,
      resultsSummary: payload.resultsSummary,
      qualityStatus: payload.qualityStatus,
      imageUrl: payload.imageUrl,
      updatedAtIso: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${path}/${docRef.id}`);
  }
}

export async function updateSeedInspection(
  uid: string,
  inspectionId: string,
  updates: Partial<Omit<SeedInspectionRecord, 'id' | 'farmerId'>>,
  imageFile?: File
): Promise<{ imageUrl?: string }> {
  const path = `seed_inspections/${inspectionId}`;
  try {
    let uploadedUrl: string | undefined;
    if (imageFile) {
      uploadedUrl = await uploadStorageFile('seed-images', uid, imageFile);
    }
    const clean: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (updates.crop !== undefined) clean.crop = clampStr(updates.crop, 80);
    if (updates.variety !== undefined) clean.variety = clampStr(updates.variety, 120);
    if (updates.companyName !== undefined) clean.companyName = clampStr(updates.companyName, 140);
    if (updates.batchNumber !== undefined) clean.batchNumber = clampStr(updates.batchNumber, 80);
    if (updates.qrData !== undefined) clean.qrData = clampStr(updates.qrData, 300);
    if (updates.germinationRate !== undefined)
      clean.germinationRate = clampStr(updates.germinationRate, 20);
    if (updates.moistureContent !== undefined)
      clean.moistureContent = clampStr(updates.moistureContent, 20);
    if (updates.expiryDate !== undefined) clean.expiryDate = clampStr(updates.expiryDate, 20);
    if (updates.inspectionDate !== undefined)
      clean.inspectionDate = clampStr(updates.inspectionDate, 40);
    if (updates.seedRateKgPerAcre !== undefined)
      clean.seedRateKgPerAcre = clampStr(updates.seedRateKgPerAcre, 30);
    if (updates.treatmentStatus !== undefined)
      clean.treatmentStatus = clampStr(updates.treatmentStatus, 80);
    if (updates.supplierName !== undefined)
      clean.supplierName = clampStr(updates.supplierName, 140);
    if (updates.storageNotes !== undefined)
      clean.storageNotes = clampStr(updates.storageNotes, 300);
    if (updates.resultsSummary !== undefined)
      clean.resultsSummary = clampStr(updates.resultsSummary, 300);
    if (updates.qualityStatus !== undefined) clean.qualityStatus = updates.qualityStatus;
    if (uploadedUrl) {
      clean.imageUrl = clampStr(uploadedUrl, 500);
    } else if (updates.imageUrl !== undefined) {
      clean.imageUrl = clampStr(updates.imageUrl, 500);
    }
    await updateDoc(doc(db, 'seed_inspections', inspectionId), clean);
    return { imageUrl: uploadedUrl ?? updates.imageUrl };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// --- Farm Tasks ---

export async function fetchFarmTasks(uid: string): Promise<FarmTask[]> {
  const path = 'farm_tasks';
  try {
    const q = query(
      collection(db, path),
      where('farmerId', '==', uid),
      orderBy('dueDate', 'asc'),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: docSnap.id,
        farmerId: d.farmerId,
        farmId: d.farmId,
        farmName: d.farmName ?? '',
        title: d.title ?? '',
        description: d.description ?? '',
        category: d.category ?? 'Other',
        dueDate: d.dueDate ?? '',
        dueTime: d.dueTime ?? '08:00 AM',
        reminderEnabled: Boolean(d.reminderEnabled),
        completed: Boolean(d.completed),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createFarmTask(
  uid: string,
  task: Omit<FarmTask, 'id' | 'farmerId'>
): Promise<FarmTask> {
  const path = 'farm_tasks';
  const docRef = doc(collection(db, path));
  const payload = {
    farmerId: uid,
    farmId: task.farmId,
    farmName: clampStr(task.farmName, 120),
    title: clampStr(task.title, 160),
    description: clampStr(task.description, 500),
    category: task.category,
    dueDate: clampStr(task.dueDate, 20),
    dueTime: clampStr(task.dueTime, 20),
    reminderEnabled: Boolean(task.reminderEnabled),
    completed: Boolean(task.completed),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(docRef, payload);
    return {
      id: docRef.id,
      farmerId: uid,
      farmId: payload.farmId,
      farmName: payload.farmName,
      title: payload.title,
      description: payload.description,
      category: payload.category,
      dueDate: payload.dueDate,
      dueTime: payload.dueTime,
      reminderEnabled: payload.reminderEnabled,
      completed: payload.completed,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${path}/${docRef.id}`);
  }
}

export async function updateFarmTask(
  taskId: string,
  updates: Partial<Omit<FarmTask, 'id' | 'farmerId'>>
): Promise<void> {
  const path = `farm_tasks/${taskId}`;
  try {
    const clean: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (updates.farmId !== undefined) clean.farmId = updates.farmId;
    if (updates.farmName !== undefined) clean.farmName = clampStr(updates.farmName, 120);
    if (updates.title !== undefined) clean.title = clampStr(updates.title, 160);
    if (updates.description !== undefined) clean.description = clampStr(updates.description, 500);
    if (updates.category !== undefined) clean.category = updates.category;
    if (updates.dueDate !== undefined) clean.dueDate = clampStr(updates.dueDate, 20);
    if (updates.dueTime !== undefined) clean.dueTime = clampStr(updates.dueTime, 20);
    if (updates.reminderEnabled !== undefined)
      clean.reminderEnabled = Boolean(updates.reminderEnabled);
    if (updates.completed !== undefined) clean.completed = Boolean(updates.completed);
    await updateDoc(doc(db, 'farm_tasks', taskId), clean);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleFarmTask(taskId: string, completed: boolean): Promise<void> {
  const path = `farm_tasks/${taskId}`;
  try {
    await updateDoc(doc(db, 'farm_tasks', taskId), {
      completed,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteFarmTask(taskId: string): Promise<void> {
  const path = `farm_tasks/${taskId}`;
  try {
    await deleteDoc(doc(db, 'farm_tasks', taskId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Smart Farm SMS Reminders & Delivery Logs ---

async function persistServerLogsToFirestore(
  uid: string,
  serverLogs: SmsDeliveryLog[],
  knownIds: Set<string>
): Promise<SmsDeliveryLog[]> {
  const added: SmsDeliveryLog[] = [];
  for (const log of serverLogs) {
    if (!log?.id || knownIds.has(log.id)) continue;
    try {
      const logRef = doc(db, 'sms_delivery_logs', log.id);
      await setDoc(logRef, {
        reminderId: clampStr(log.reminderId, 128),
        farmerId: uid,
        mobileNumber: clampStr(log.mobileNumber || 'unregistered', 24),
        language: log.language === 'hi' || log.language === 'mr' ? log.language : 'en',
        provider: clampStr(log.provider || 'MSG91', 40),
        messageText: clampStr(log.messageText || 'Reminder SMS', 1000),
        status: log.status,
        httpStatus: Math.max(0, Math.min(999, Number(log.httpStatus) || 0)),
        providerResponse: clampStr(log.providerResponse, 1000),
        providerMessageId: clampStr(log.providerMessageId, 160),
        attemptNumber: Math.max(1, Number(log.attemptNumber) || 1),
        errorMessage: clampStr(log.errorMessage, 400),
        attemptedAt: clampStr(log.attemptedAt || new Date().toISOString(), 40),
        createdAt: serverTimestamp(),
      });
      knownIds.add(log.id);
      added.push(log);
    } catch {
      // ignore non-fatal log sync failure
    }
  }
  return added;
}

export async function fetchFarmReminders(uid: string): Promise<FarmReminder[]> {
  const path = 'farm_reminders';
  try {
    const q = query(
      collection(db, path),
      where('farmerId', '==', uid),
      orderBy('reminderDate', 'asc'),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: docSnap.id,
        farmerId: d.farmerId,
        farmId: d.farmId,
        farmName: d.farmName ?? '',
        cropName: d.cropName ?? '',
        taskTitle: d.taskTitle ?? '',
        description: d.description ?? '',
        category: (d.category as TaskCategory) ?? 'Other',
        reminderDate: d.reminderDate ?? '',
        reminderTime: d.reminderTime ?? '07:30 AM',
        scheduledAtIst: d.scheduledAtIst ?? '',
        mobileNumber: d.mobileNumber ?? '',
        smsEnabled: Boolean(d.smsEnabled),
        smsConsent: Boolean(d.smsConsent),
        language: (d.language as LanguageCode) || 'en',
        smsStatus: (d.smsStatus as ReminderSmsStatus) ?? 'disabled',
        smsAttemptCount: Number(d.smsAttemptCount) || 0,
        smsLastError: d.smsLastError ?? '',
        smsProviderMessageId: d.smsProviderMessageId ?? '',
        smsSentAt: d.smsSentAt ?? '',
        linkedTaskId: d.linkedTaskId ?? '',
        alarmEnabled: Boolean(d.alarmEnabled),
        alarmMinutesBefore:
          typeof d.alarmMinutesBefore === 'number' ? d.alarmMinutesBefore : 15,
        completed: Boolean(d.completed),
        cancelled: Boolean(d.cancelled),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchSmsDeliveryLogs(uid: string): Promise<SmsDeliveryLog[]> {
  const path = 'sms_delivery_logs';
  try {
    const q = query(
      collection(db, path),
      where('farmerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(60)
    );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: docSnap.id,
        reminderId: d.reminderId ?? '',
        farmerId: d.farmerId,
        mobileNumber: d.mobileNumber ?? '',
        language: (d.language as LanguageCode) || 'en',
        provider: d.provider ?? 'MSG91',
        messageText: d.messageText ?? '',
        status: d.status ?? 'failed',
        httpStatus: Number(d.httpStatus) || 0,
        providerResponse: d.providerResponse ?? '',
        providerMessageId: d.providerMessageId ?? '',
        attemptNumber: Number(d.attemptNumber) || 1,
        errorMessage: d.errorMessage ?? '',
        attemptedAt: d.attemptedAt ?? '',
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveFarmReminder(
  uid: string,
  input: {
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
  },
  existingLogs: SmsDeliveryLog[] = []
): Promise<{ reminder: FarmReminder; task?: FarmTask; newLogs: SmsDeliveryLog[] }> {
  const reminderRef = input.id
    ? doc(db, 'farm_reminders', input.id)
    : doc(collection(db, 'farm_reminders'));
  const reminderId = reminderRef.id;

  // Ensure server farmer SMS settings reflect current consent & name before scheduling
  const syncResp = await authFetch('/api/sms/profile/sync', {
    method: 'POST',
    body: JSON.stringify({
      farmerName: input.farmerName || 'Farmer',
      smsConsent: Boolean(input.smsConsent),
      preferredLanguage: input.language,
    }),
  });
  if (!syncResp.ok) {
    const errData = (await syncResp.json().catch(() => ({}))) as { error?: string };
    throw new Error(errData.error || 'Unable to sync SMS consent with server.');
  }

  // Also keep farmer consent persisted in Firestore
  if (input.smsConsent) {
    try {
      await updateDoc(doc(db, 'farmers', uid), {
        smsConsent: true,
        smsConsentAt: new Date().toISOString().slice(0, 40),
        updatedAt: serverTimestamp(),
      });
    } catch {
      // non-fatal
    }
  }

  // Register/update reminder inside server IST SQLite scheduler
  const upsertResp = await authFetch('/api/reminders/upsert', {
    method: 'POST',
    body: JSON.stringify({
      id: reminderId,
      farmId: input.farmId,
      farmName: input.farmName,
      cropName: input.cropName,
      taskTitle: input.taskTitle,
      description: input.description,
      category: input.category,
      reminderDate: input.reminderDate,
      reminderTime: input.reminderTime,
      smsEnabled: input.smsEnabled,
      smsConsent: input.smsConsent,
      language: input.language,
      completed: Boolean(input.completed),
      cancelled: Boolean(input.cancelled),
    }),
  });

  const upsertData = (await upsertResp.json().catch(() => ({}))) as {
    reminder?: FarmReminder;
    logs?: SmsDeliveryLog[];
    error?: string;
  };
  if (!upsertResp.ok || !upsertData.reminder) {
    throw new Error(upsertData.error || 'Unable to schedule SMS reminder on server.');
  }

  const srv = upsertData.reminder;

  // Keep synced entry in farm_tasks so Dashboard "Today's Actions" reflects it
  let linkedTaskId = input.linkedTaskId || '';
  let syncedTask: FarmTask | undefined;
  const descWithCrop = input.cropName
    ? `${input.cropName}${input.description ? ` · ${input.description}` : ''}`
    : input.description;

  if (!input.id) {
    syncedTask = await createFarmTask(uid, {
      farmId: input.farmId,
      farmName: input.farmName,
      title: input.taskTitle,
      description: descWithCrop,
      category: input.category,
      dueDate: input.reminderDate,
      dueTime: input.reminderTime,
      reminderEnabled: input.smsEnabled,
      completed: Boolean(input.completed),
    });
    linkedTaskId = syncedTask.id;

    const fsPayload = {
      farmerId: uid,
      farmId: srv.farmId,
      farmName: clampStr(srv.farmName, 120),
      cropName: clampStr(srv.cropName, 100),
      taskTitle: clampStr(srv.taskTitle, 160),
      description: clampStr(srv.description, 500),
      category: input.category,
      reminderDate: clampStr(srv.reminderDate, 20),
      reminderTime: clampStr(srv.reminderTime, 20),
      scheduledAtIst: clampStr(srv.scheduledAtIst, 40),
      mobileNumber: clampStr(srv.mobileNumber, 24),
      smsEnabled: Boolean(srv.smsEnabled),
      smsConsent: Boolean(srv.smsConsent),
      language: srv.language,
      smsStatus: srv.smsStatus,
      smsAttemptCount: Number(srv.smsAttemptCount) || 0,
      smsLastError: clampStr(srv.smsLastError, 400),
      smsProviderMessageId: clampStr(srv.smsProviderMessageId, 160),
      smsSentAt: clampStr(srv.smsSentAt, 40),
      linkedTaskId: clampStr(linkedTaskId, 128),
      alarmEnabled: Boolean(input.alarmEnabled),
      alarmMinutesBefore: Math.max(0, Math.min(180, Number(input.alarmMinutesBefore ?? 15))),
      completed: Boolean(srv.completed),
      cancelled: Boolean(srv.cancelled),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(reminderRef, fsPayload);
  } else {
    if (linkedTaskId) {
      try {
        await updateFarmTask(linkedTaskId, {
          farmId: input.farmId,
          farmName: input.farmName,
          title: input.taskTitle,
          description: descWithCrop,
          category: input.category,
          dueDate: input.reminderDate,
          dueTime: input.reminderTime,
          reminderEnabled: input.smsEnabled,
          completed: Boolean(input.completed),
        });
      } catch {
        // task may have been deleted separately
      }
    }

    await updateDoc(reminderRef, {
      farmId: srv.farmId,
      farmName: clampStr(srv.farmName, 120),
      cropName: clampStr(srv.cropName, 100),
      taskTitle: clampStr(srv.taskTitle, 160),
      description: clampStr(srv.description, 500),
      category: input.category,
      reminderDate: clampStr(srv.reminderDate, 20),
      reminderTime: clampStr(srv.reminderTime, 20),
      scheduledAtIst: clampStr(srv.scheduledAtIst, 40),
      mobileNumber: clampStr(srv.mobileNumber, 24),
      smsEnabled: Boolean(srv.smsEnabled),
      smsConsent: Boolean(srv.smsConsent),
      language: srv.language,
      smsStatus: srv.smsStatus,
      smsAttemptCount: Number(srv.smsAttemptCount) || 0,
      smsLastError: clampStr(srv.smsLastError, 400),
      smsProviderMessageId: clampStr(srv.smsProviderMessageId, 160),
      smsSentAt: clampStr(srv.smsSentAt, 40),
      alarmEnabled: Boolean(input.alarmEnabled),
      alarmMinutesBefore: Math.max(0, Math.min(180, Number(input.alarmMinutesBefore ?? 15))),
      completed: Boolean(srv.completed),
      cancelled: Boolean(srv.cancelled),
      updatedAt: serverTimestamp(),
    });
  }

  const knownIds = new Set(existingLogs.map((l) => l.id));
  const newLogs = await persistServerLogsToFirestore(uid, upsertData.logs ?? [], knownIds);

  return {
    reminder: {
      ...srv,
      linkedTaskId,
      alarmEnabled: Boolean(input.alarmEnabled),
      alarmMinutesBefore: Math.max(0, Math.min(180, Number(input.alarmMinutesBefore ?? 15))),
    },
    task: syncedTask,
    newLogs,
  };
}

export async function cancelFarmReminder(
  reminder: FarmReminder
): Promise<void> {
  await authFetch('/api/reminders/upsert', {
    method: 'POST',
    body: JSON.stringify({
      id: reminder.id,
      farmId: reminder.farmId,
      farmName: reminder.farmName,
      cropName: reminder.cropName || '',
      taskTitle: reminder.taskTitle,
      description: reminder.description,
      category: reminder.category,
      reminderDate: reminder.reminderDate,
      reminderTime: reminder.reminderTime,
      smsEnabled: reminder.smsEnabled,
      smsConsent: reminder.smsConsent,
      language: reminder.language,
      completed: reminder.completed,
      cancelled: true,
    }),
  });

  await updateDoc(doc(db, 'farm_reminders', reminder.id), {
    cancelled: true,
    smsStatus: 'cancelled',
    updatedAt: serverTimestamp(),
  });
}

export async function toggleFarmReminderCompleted(
  reminder: FarmReminder,
  completed: boolean
): Promise<void> {
  await authFetch('/api/reminders/upsert', {
    method: 'POST',
    body: JSON.stringify({
      id: reminder.id,
      farmId: reminder.farmId,
      farmName: reminder.farmName,
      cropName: reminder.cropName || '',
      taskTitle: reminder.taskTitle,
      description: reminder.description,
      category: reminder.category,
      reminderDate: reminder.reminderDate,
      reminderTime: reminder.reminderTime,
      smsEnabled: reminder.smsEnabled,
      smsConsent: reminder.smsConsent,
      language: reminder.language,
      completed,
      cancelled: reminder.cancelled,
    }),
  });

  await updateDoc(doc(db, 'farm_reminders', reminder.id), {
    completed,
    updatedAt: serverTimestamp(),
  });

  if (reminder.linkedTaskId) {
    try {
      await toggleFarmTask(reminder.linkedTaskId, completed);
    } catch {
      // ignore if linked task removed
    }
  }
}

export async function deleteFarmReminder(reminder: FarmReminder): Promise<void> {
  await authFetch(`/api/reminders/${encodeURIComponent(reminder.id)}`, {
    method: 'DELETE',
  });
  await deleteDoc(doc(db, 'farm_reminders', reminder.id));
  if (reminder.linkedTaskId) {
    try {
      await deleteFarmTask(reminder.linkedTaskId);
    } catch {
      // ignore if already deleted
    }
  }
}

export async function syncReminderStatusesFromServer(
  uid: string,
  localReminders: FarmReminder[],
  localLogs: SmsDeliveryLog[]
): Promise<{
  reminders: FarmReminder[];
  newLogs: SmsDeliveryLog[];
  gateway: SmsGatewayInfo;
  nowIst: { dateIso: string; time24: string; formatted: string };
}> {
  const resp = await authFetch('/api/reminders/status');
  const data = (await resp.json().catch(() => ({}))) as {
    reminders?: FarmReminder[];
    logs?: SmsDeliveryLog[];
    gateway?: SmsGatewayInfo;
    nowIst?: { dateIso: string; time24: string; formatted: string };
    error?: string;
  };
  if (!resp.ok || !data.gateway || !data.nowIst) {
    throw new Error(data.error || 'Unable to sync scheduler statuses.');
  }

  const serverMap = new Map((data.reminders ?? []).map((r) => [r.id, r]));
  const updatedReminders: FarmReminder[] = [];

  for (const local of localReminders) {
    const srv = serverMap.get(local.id);
    if (!srv) {
      // Re-register Firestore reminder with server scheduler if server was restarted cleanly without SQLite state
      if (!local.completed && !local.cancelled && local.smsStatus !== 'sent') {
        try {
          await authFetch('/api/reminders/upsert', {
            method: 'POST',
            body: JSON.stringify({
              id: local.id,
              farmId: local.farmId,
              farmName: local.farmName,
              cropName: local.cropName || '',
              taskTitle: local.taskTitle,
              description: local.description,
              category: local.category,
              reminderDate: local.reminderDate,
              reminderTime: local.reminderTime,
              smsEnabled: local.smsEnabled,
              smsConsent: local.smsConsent,
              language: local.language,
              completed: local.completed,
              cancelled: local.cancelled,
            }),
          });
        } catch {
          // ignore if missing consent/mobile
        }
      }
      updatedReminders.push(local);
      continue;
    }

    const changed =
      srv.smsStatus !== local.smsStatus ||
      srv.smsAttemptCount !== local.smsAttemptCount ||
      (srv.smsLastError || '') !== (local.smsLastError || '') ||
      (srv.smsSentAt || '') !== (local.smsSentAt || '');

    if (changed) {
      try {
        await updateDoc(doc(db, 'farm_reminders', local.id), {
          smsStatus: srv.smsStatus,
          smsAttemptCount: Number(srv.smsAttemptCount) || 0,
          smsLastError: clampStr(srv.smsLastError, 400),
          smsProviderMessageId: clampStr(srv.smsProviderMessageId, 160),
          smsSentAt: clampStr(srv.smsSentAt, 40),
          updatedAt: serverTimestamp(),
        });
      } catch {
        // non-fatal sync
      }
    }

    updatedReminders.push({
      ...local,
      smsStatus: srv.smsStatus,
      smsAttemptCount: srv.smsAttemptCount,
      smsLastError: srv.smsLastError,
      smsProviderMessageId: srv.smsProviderMessageId,
      smsSentAt: srv.smsSentAt,
    });
  }

  const knownIds = new Set(localLogs.map((l) => l.id));
  const newLogs = await persistServerLogsToFirestore(uid, data.logs ?? [], knownIds);

  return {
    reminders: updatedReminders,
    newLogs,
    gateway: data.gateway,
    nowIst: data.nowIst,
  };
}

export async function sendTestReminderSms(
  uid: string,
  params: {
    language: LanguageCode;
    farmName?: string;
    cropName?: string;
    taskTitle?: string;
  }
): Promise<{ ok: boolean; log?: SmsDeliveryLog; error?: string }> {
  const resp = await authFetch('/api/reminders/send-test', {
    method: 'POST',
    body: JSON.stringify(params),
  });
  const data = (await resp.json().catch(() => ({}))) as {
    ok?: boolean;
    log?: SmsDeliveryLog;
    error?: string;
  };

  if (data.log) {
    await persistServerLogsToFirestore(uid, [data.log], new Set());
  }

  if (!resp.ok || !data.ok) {
    return {
      ok: false,
      log: data.log,
      error: data.error || data.log?.errorMessage || 'SMS delivery failed.',
    };
  }

  return { ok: true, log: data.log };
}

// --- AI Advisories ---

export async function fetchAiAdvisories(uid: string): Promise<AiAdvisoryRecord[]> {
  const path = 'ai_advisories';
  try {
    const q = query(
      collection(db, path),
      where('farmerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(20)
    );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      const ts = d.createdAt?.toDate ? d.createdAt.toDate() : new Date();
      return {
        id: docSnap.id,
        farmerId: d.farmerId,
        farmId: d.farmId,
        farmName: d.farmName,
        cropInfo: d.cropInfo,
        category: d.category ?? 'General',
        query: d.query ?? '',
        aiResponse: d.aiResponse ?? '',
        createdAtText: ts.toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
        createdAtIso: ts.toISOString(),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export class AiAssistantError extends Error {
  errorCode: string;
  constructor(errorCode: string, message: string) {
    super(message);
    this.errorCode = errorCode;
  }
}

export interface AskAiParams {
  query: string;
  farmerName?: string;
  farmerLocation?: string;
  farmId?: string;
  farmName?: string;
  farmLocation?: string;
  cropInfo?: string;
  cropStage?: string;
  soilType?: string;
  irrigationMethod?: string;
  soilSummary?: string;
  weatherSummary?: string;
  schemesSummary?: string;
  category: string;
  language: LanguageCode;
  history?: Array<{ query: string; aiResponse: string }>;
  platformContext?: Record<string, unknown>;
  contextDigest?: string;
}

const CLIENT_AI_CACHE_TTL_MS = 10 * 60 * 1000;
const clientAiCache = new Map<string, { expiresAt: number; advice: string }>();

function makeClientAiCacheKey(uid: string, params: AskAiParams): string {
  const normQ = params.query.trim().toLowerCase().replace(/\s+/g, ' ');
  return `${uid}|${params.language}|${params.category}|${params.farmId || 'all'}|${params.contextDigest || ''}|${normQ}`;
}

export async function askAndSaveAiAdvisoryStream(
  uid: string,
  params: AskAiParams,
  options: {
    onDelta?: (chunk: string, accumulated: string) => void;
    signal?: AbortSignal;
  } = {}
): Promise<AiAdvisoryRecord> {
  const canUseClientCache = !params.history || params.history.length === 0;
  const cacheKey = makeClientAiCacheKey(uid, params);
  let adviceText = '';

  if (canUseClientCache) {
    const hit = clientAiCache.get(cacheKey);
    if (hit && Date.now() < hit.expiresAt) {
      adviceText = hit.advice;
      options.onDelta?.(adviceText, adviceText);
    } else if (hit) {
      clientAiCache.delete(cacheKey);
    }
  }

  if (!adviceText) {
    const timeoutController = new AbortController();
    const TIMEOUT_MS = 23000;
    const timeoutId = setTimeout(() => timeoutController.abort('TIMEOUT'), TIMEOUT_MS);
    const onExternalAbort = () => timeoutController.abort('ABORTED');
    options.signal?.addEventListener('abort', onExternalAbort, { once: true });

    let resp: Response;
    try {
      resp = await authFetch('/api/ai-advice?stream=1', {
        method: 'POST',
        headers: { Accept: 'text/event-stream' },
        body: JSON.stringify({ ...params, stream: true }),
        signal: timeoutController.signal,
      });
    } catch (netErr) {
      clearTimeout(timeoutId);
      options.signal?.removeEventListener('abort', onExternalAbort);
      if (timeoutController.signal.reason === 'TIMEOUT') {
        throw new AiAssistantError('TIMEOUT', 'Request timed out.');
      }
      if (timeoutController.signal.aborted) {
        const abortErr = new Error('ABORTED');
        abortErr.name = 'AbortError';
        throw abortErr;
      }
      throw new AiAssistantError(
        'UNKNOWN',
        netErr instanceof Error ? netErr.message : 'Network error'
      );
    }

    try {
      const contentType = resp.headers.get('content-type') || '';
      if (!resp.ok && !contentType.includes('text/event-stream')) {
        const rawText = await resp.text();
        let errJson: { error?: string; errorCode?: string } = {};
        try {
          errJson = JSON.parse(rawText) as { error?: string; errorCode?: string };
        } catch {
          errJson = { error: rawText || `HTTP ${resp.status}` };
        }
        throw new AiAssistantError(
          errJson.errorCode || (resp.status === 401 ? 'AUTH_REQUIRED' : 'UNKNOWN'),
          errJson.error || 'Failed to get AI response.'
        );
      }

      if (contentType.includes('text/event-stream') && resp.body) {
        const reader = resp.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let currentEvent = 'message';

        const processBlock = (block: string) => {
          const lines = block.split(/\r?\n/);
          let eventName = currentEvent;
          const dataLines: string[] = [];
          for (const line of lines) {
            if (line.startsWith('event:')) {
              eventName = line.slice('event:'.length).trim();
            } else if (line.startsWith('data:')) {
              dataLines.push(line.slice('data:'.length).trim());
            }
          }
          if (dataLines.length === 0) return;
          const rawData = dataLines.join('\n');
          let parsed: {
            text?: string;
            advice?: string;
            errorCode?: string;
            error?: string;
          } = {};
          try {
            parsed = JSON.parse(rawData) as typeof parsed;
          } catch {
            return;
          }

          if (eventName === 'delta' && parsed.text) {
            adviceText += parsed.text;
            options.onDelta?.(parsed.text, adviceText);
          } else if (eventName === 'done' && parsed.advice) {
            adviceText = parsed.advice;
          } else if (eventName === 'error') {
            throw new AiAssistantError(
              parsed.errorCode || 'UNKNOWN',
              parsed.error || 'Failed to generate response.'
            );
          }
        };

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const parts = buffer.split(/\r?\n\r?\n/);
          buffer = parts.pop() || '';
          for (const part of parts) {
            if (part.trim()) processBlock(part);
          }
        }
        if (buffer.trim()) processBlock(buffer);
      } else {
        const rawText = await resp.text();
        let data: { advice?: string; error?: string; errorCode?: string } = {};
        try {
          data = JSON.parse(rawText) as typeof data;
        } catch {
          data = { errorCode: 'UNKNOWN', error: rawText || `HTTP ${resp.status}` };
        }
        if (!resp.ok || !data.advice) {
          throw new AiAssistantError(
            data.errorCode || (resp.status === 401 ? 'AUTH_REQUIRED' : 'UNKNOWN'),
            data.error || 'Failed to get AI response.'
          );
        }
        adviceText = data.advice;
        options.onDelta?.(adviceText, adviceText);
      }
    } catch (err) {
      if (timeoutController.signal.reason === 'TIMEOUT') {
        throw new AiAssistantError('TIMEOUT', 'Request timed out.');
      }
      if (timeoutController.signal.aborted && !(err instanceof AiAssistantError)) {
        const abortErr = new Error('ABORTED');
        abortErr.name = 'AbortError';
        throw abortErr;
      }
      throw err;
    } finally {
      clearTimeout(timeoutId);
      options.signal?.removeEventListener('abort', onExternalAbort);
    }

    adviceText = adviceText.trim();
    if (!adviceText) {
      throw new AiAssistantError('EMPTY_RESPONSE', 'AI service returned an empty response.');
    }

    if (canUseClientCache) {
      if (clientAiCache.size >= 40) {
        const oldest = clientAiCache.keys().next().value;
        if (oldest) clientAiCache.delete(oldest);
      }
      clientAiCache.set(cacheKey, {
        expiresAt: Date.now() + CLIENT_AI_CACHE_TTL_MS,
        advice: adviceText,
      });
    }
  }

  const path = 'ai_advisories';
  const docRef = doc(collection(db, path));
  const payload = {
    farmerId: uid,
    ...(params.farmId ? { farmId: clampStr(params.farmId, 128) } : {}),
    ...(params.farmName ? { farmName: clampStr(params.farmName, 120) } : {}),
    ...(params.cropInfo ? { cropInfo: clampStr(params.cropInfo, 120) } : {}),
    category: clampStr(params.category, 60),
    query: clampStr(params.query, 1000),
    aiResponse: clampStr(adviceText, 4000),
    createdAt: serverTimestamp(),
  };

  try {
    await setDoc(docRef, payload);
    return {
      id: docRef.id,
      farmerId: uid,
      farmId: payload.farmId,
      farmName: payload.farmName,
      cropInfo: payload.cropInfo,
      category: payload.category,
      query: payload.query,
      aiResponse: payload.aiResponse,
      createdAtText: 'Just now',
      createdAtIso: new Date().toISOString(),
    };
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.CREATE, `${path}/${docRef.id}`);
    } catch (fsErr) {
      throw new AiAssistantError(
        'FIRESTORE_ERROR',
        fsErr instanceof Error ? fsErr.message : String(fsErr)
      );
    }
  }
}

export async function askAndSaveAiAdvisory(
  uid: string,
  params: AskAiParams
): Promise<AiAdvisoryRecord> {
  return askAndSaveAiAdvisoryStream(uid, params);
}

export async function deleteAiAdvisory(advisoryId: string): Promise<void> {
  const path = `ai_advisories/${advisoryId}`;
  try {
    await deleteDoc(doc(db, 'ai_advisories', advisoryId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function clearAiAdvisories(advisoryIds: string[]): Promise<void> {
  if (advisoryIds.length === 0) return;
  try {
    await Promise.all(advisoryIds.map((id) => deleteDoc(doc(db, 'ai_advisories', id))));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, 'ai_advisories');
  }
}

// --- Saved Government Schemes & Backend Routes ---

let cachedSchemes: { data: GovScheme[]; expiresAt: number } | null = null;

export async function fetchGovernmentSchemes(): Promise<GovScheme[]> {
  if (cachedSchemes && Date.now() < cachedSchemes.expiresAt) {
    return cachedSchemes.data;
  }
  const resp = await authFetch('/api/schemes');
  const data = (await resp.json()) as { schemes?: GovScheme[]; error?: string };
  if (!resp.ok || !data.schemes) {
    throw new Error(data.error || 'Unable to load government schemes.');
  }
  cachedSchemes = { data: data.schemes, expiresAt: Date.now() + 10 * 60 * 1000 };
  return data.schemes;
}

export async function fetchSavedSchemes(uid: string): Promise<SavedScheme[]> {
  const path = 'saved_schemes';
  try {
    const q = query(
      collection(db, path),
      where('farmerId', '==', uid),
      orderBy('savedAt', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: docSnap.id,
        farmerId: d.farmerId,
        schemeId: d.schemeId,
        schemeName: d.schemeName,
        notes: d.notes,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveSchemeToProfile(
  uid: string,
  schemeId: string,
  schemeName: string
): Promise<SavedScheme> {
  const path = 'saved_schemes';
  const docId = `${uid.slice(0, 20)}_${schemeId}`;
  const docRef = doc(db, path, docId);
  try {
    await setDoc(docRef, {
      farmerId: uid,
      schemeId: clampStr(schemeId, 80),
      schemeName: clampStr(schemeName, 160),
      savedAt: serverTimestamp(),
    });
    return { id: docId, farmerId: uid, schemeId, schemeName };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${path}/${docId}`);
  }
}

export async function removeSavedScheme(savedId: string): Promise<void> {
  const path = `saved_schemes/${savedId}`;
  try {
    await deleteDoc(doc(db, 'saved_schemes', savedId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchFarmerSchemeProfile(
  uid: string
): Promise<FarmerSchemeProfile | null> {
  const path = `scheme_profiles/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'scheme_profiles', uid));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      userId: d.userId ?? uid,
      state: d.state ?? '',
      district: d.district ?? '',
      village: d.village ?? '',
      farmerCategory: d.farmerCategory ?? 'small',
      ownershipType: d.ownershipType ?? 'owner',
      totalLandArea: typeof d.totalLandArea === 'number' ? d.totalLandArea : 1,
      landUnit: d.landUnit === 'Hectares' ? 'Hectares' : 'Acres',
      hasIrrigation: Boolean(d.hasIrrigation),
      irrigationMethod: d.irrigationMethod ?? '',
      mainCrops: Array.isArray(d.mainCrops) ? d.mainCrops : [],
      annualIncomeBand: d.annualIncomeBand ?? 'prefer_not',
      socialCategory: d.socialCategory ?? 'prefer_not',
      pmKisanRegistered: d.pmKisanRegistered ?? 'unsure',
      farmerRegistryId: d.farmerRegistryId ?? 'unsure',
      kccHolder: d.kccHolder ?? 'unsure',
      bankDbtLinked: d.bankDbtLinked ?? 'unsure',
      updatedAtIso: d.updatedAt?.toDate ? d.updatedAt.toDate().toISOString() : undefined,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveFarmerSchemeProfile(
  uid: string,
  profile: Omit<FarmerSchemeProfile, 'userId' | 'updatedAtIso'>
): Promise<FarmerSchemeProfile> {
  const path = `scheme_profiles/${uid}`;
  const docRef = doc(db, 'scheme_profiles', uid);
  try {
    const existing = await getDoc(docRef);
    const payloadBase = {
      userId: uid,
      state: clampStr(profile.state, 80),
      district: clampStr(profile.district, 80),
      village: clampStr(profile.village, 100),
      farmerCategory: profile.farmerCategory,
      ownershipType: profile.ownershipType,
      totalLandArea: Math.max(0, Math.min(50000, Number(profile.totalLandArea) || 0)),
      landUnit: profile.landUnit,
      hasIrrigation: Boolean(profile.hasIrrigation),
      irrigationMethod: clampStr(profile.irrigationMethod, 80),
      mainCrops: profile.mainCrops
        .slice(0, 15)
        .map((c) => clampStr(c, 80))
        .filter(Boolean),
      annualIncomeBand: profile.annualIncomeBand ?? 'prefer_not',
      socialCategory: profile.socialCategory ?? 'prefer_not',
      pmKisanRegistered: profile.pmKisanRegistered ?? 'unsure',
      farmerRegistryId: profile.farmerRegistryId ?? 'unsure',
      kccHolder: profile.kccHolder ?? 'unsure',
      bankDbtLinked: profile.bankDbtLinked ?? 'unsure',
      updatedAt: serverTimestamp(),
    };
    if (!existing.exists()) {
      await setDoc(docRef, { ...payloadBase, createdAt: serverTimestamp() });
    } else {
      await updateDoc(docRef, payloadBase);
    }
    return {
      ...profile,
      userId: uid,
      mainCrops: payloadBase.mainCrops,
      updatedAtIso: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchSavedMarketPrices(uid: string): Promise<MarketCropPrice[]> {
  const path = 'market_prices';
  try {
    const q = query(
      collection(db, path),
      where('farmerId', '==', uid),
      orderBy('fetchedAt', 'desc'),
      limit(15)
    );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: docSnap.id,
        crop: d.commodity ?? '',
        variety: d.variety ?? 'FAQ',
        mandi: d.market ?? '',
        district: d.district ?? '',
        state: d.state ?? '',
        minPrice: Number(d.minPrice) || 0,
        maxPrice: Number(d.maxPrice) || 0,
        modalPrice: Number(d.modalPrice) || 0,
        arrivalDate: d.arrivalDate ?? '',
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchLiveWeather(
  lat: number,
  lng: number,
  lang: LanguageCode = 'en'
): Promise<{
  provider: string;
  forecast: WeatherDay[];
  alerts: WeatherAlert[];
}> {
  const resp = await authFetch(
    `/api/weather?lat=${encodeURIComponent(lat)}&lng=${encodeURIComponent(lng)}&lang=${encodeURIComponent(lang)}`
  );
  const data = (await resp.json()) as {
    provider?: string;
    forecast?: WeatherDay[];
    alerts?: WeatherAlert[];
    error?: string;
  };
  if (!resp.ok || !data.forecast) {
    throw new Error(data.error || 'Weather service unavailable.');
  }
  return {
    provider: data.provider ?? 'Live Weather',
    forecast: data.forecast,
    alerts: data.alerts ?? [],
  };
}

export interface MarketPricesFetchResult {
  configured: boolean;
  source: string;
  sourceUrls?: Array<{ url: string; title?: string }>;
  lastUpdated?: string;
  fetchedAt?: string;
  records: MarketCropPrice[];
  message?: string;
}

export async function fetchLiveMarketPrices(filters: {
  state?: string;
  district?: string;
  market?: string;
  commodity?: string;
}): Promise<MarketPricesFetchResult> {
  const qs = new URLSearchParams();
  if (filters.state && filters.state !== 'All States') qs.set('state', filters.state);
  if (filters.district?.trim()) qs.set('district', filters.district.trim());
  if (filters.market?.trim()) qs.set('market', filters.market.trim());
  if (filters.commodity?.trim()) qs.set('commodity', filters.commodity.trim());

  let resp: Response;
  try {
    resp = await authFetch(`/api/market-prices?${qs.toString()}`);
  } catch (netErr) {
    throw new Error(
      netErr instanceof Error ? `Network error: ${netErr.message}` : 'Network error reaching server.'
    );
  }

  const rawText = await resp.text();
  let data: {
    configured?: boolean;
    errorCode?: string;
    source?: string;
    sourceUrls?: Array<{ url: string; title?: string }>;
    lastUpdated?: string;
    fetchedAt?: string;
    records?: MarketCropPrice[];
    message?: string;
    error?: string;
  } = {};
  try {
    data = JSON.parse(rawText);
  } catch {
    data = { error: rawText || `HTTP ${resp.status}` };
  }

  const fallbackSource = 'AgriPlus AGMARKNET Live Feed (Free Public Source)';

  if (data.errorCode === 'MISSING_API_KEY' || data.configured === false) {
    return {
      configured: false,
      source: data.source ?? fallbackSource,
      sourceUrls: data.sourceUrls,
      records: [],
      message: data.message || 'Live mandi price source is currently unconfigured.',
    };
  }

  if (!resp.ok) {
    throw new Error(data.error || data.message || `Market prices API failed (HTTP ${resp.status}).`);
  }

  return {
    configured: true,
    source: data.source ?? fallbackSource,
    sourceUrls: data.sourceUrls,
    lastUpdated: data.lastUpdated,
    fetchedAt: data.fetchedAt,
    records: data.records ?? [],
    message: data.message,
  };
}

export async function saveFetchedMarketPrices(
  uid: string,
  records: MarketCropPrice[],
  meta: { source: string; lastUpdated?: string }
): Promise<number> {
  const subset = records.slice(0, 20);
  if (subset.length === 0) return 0;

  const source = clampStr(meta.source || 'data.gov.in · AGMARKNET', 200) || 'data.gov.in · AGMARKNET';
  const lastUpdated = clampStr(meta.lastUpdated || new Date().toISOString(), 80);

  try {
    await Promise.all(
      subset.map((r) => {
        const docRef = doc(collection(db, 'market_prices'));
        return setDoc(docRef, {
          farmerId: uid,
          state: clampStr(r.state || 'India', 80) || 'India',
          district: clampStr(r.district || 'APMC', 100) || 'APMC',
          market: clampStr(r.mandi || 'APMC', 140) || 'APMC',
          commodity: clampStr(r.crop || 'Commodity', 120) || 'Commodity',
          variety: clampStr(r.variety || 'FAQ', 120) || 'FAQ',
          minPrice: Math.max(0, Number(r.minPrice) || 0),
          maxPrice: Math.max(0, Number(r.maxPrice) || 0),
          modalPrice: Math.max(0, Number(r.modalPrice) || 0),
          arrivalDate: clampStr(r.arrivalDate || lastUpdated, 40) || lastUpdated,
          source,
          lastUpdated,
          fetchedAt: serverTimestamp(),
        });
      })
    );
    return subset.length;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'market_prices');
  }
}
