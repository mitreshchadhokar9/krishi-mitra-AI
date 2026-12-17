import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  DirectMessage,
  ExpertProfile,
  FarmerStudentRequest,
  FarmerStudentRequestCategory,
  KnowledgePost,
  LabProfile,
  LabReport,
  NotificationPreferences,
  NotificationServiceKey,
  ResearchParticipant,
  ResearchProject,
  SoilReport,
  SoilTestingRequest,
  StudentConnection,
  StudentCourse,
  StudentProfile,
  UserNotification,
  VerificationStatus,
  VerificationSubmission,
} from '../types/krishi';
import { createSoilReport, uploadStorageFile } from './krishiBackend';

export const PRIMARY_ADMIN_EMAIL = 'mitreshchadhokar9@gmail.com';

function clampStr(val: string | undefined, max: number): string {
  return (val ?? '').trim().slice(0, max);
}

export function isValidGpsCoords(lat?: number, lng?: number): boolean {
  return (
    typeof lat === 'number' &&
    typeof lng === 'number' &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    !(lat === 0 && lng === 0) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

/**
 * Computes real Haversine distance in kilometers ONLY when both points have valid GPS coordinates.
 * Never fabricates or estimates missing distances.
 */
export function calculateDistanceKm(
  lat1?: number,
  lng1?: number,
  lat2?: number,
  lng2?: number
): number | null {
  if (!isValidGpsCoords(lat1, lng1) || !isValidGpsCoords(lat2, lng2)) {
    return null;
  }
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2! - lat1!);
  const dLng = toRad(lng2! - lng1!);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1!)) *
      Math.cos(toRad(lat2!)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

export async function checkIsAdminUser(uid: string, email?: string | null): Promise<boolean> {
  if (email && email.toLowerCase() === PRIMARY_ADMIN_EMAIL) {
    return true;
  }
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch {
    return false;
  }
}

// --- Notifications, Preferences & Direct Messages ---

export function getDefaultNotificationPreferences(userId: string): NotificationPreferences {
  const services: Record<NotificationServiceKey, boolean> = {
    farms: true,
    advice: true,
    weather: true,
    soil: true,
    seed: true,
    schedule: true,
    market: true,
    schemes: true,
    students: true,
    labs: true,
    assistant: false,
  };
  return {
    userId,
    importantAlerts: true,
    regularUpdates: true,
    pushEnabled: false,
    services,
    mandiThresholds: [],
  };
}

export async function fetchNotificationPreferences(uid: string): Promise<NotificationPreferences> {
  const fallback = getDefaultNotificationPreferences(uid);
  try {
    const snap = await getDoc(doc(db, 'notification_preferences', uid));
    if (!snap.exists()) return fallback;
    const d = snap.data();
    const s = (d.services || {}) as Partial<Record<NotificationServiceKey, boolean>>;
    return {
      userId: uid,
      importantAlerts: d.importantAlerts !== false,
      regularUpdates: d.regularUpdates !== false,
      pushEnabled: Boolean(d.pushEnabled),
      services: {
        farms: s.farms !== false,
        advice: s.advice !== false,
        weather: s.weather !== false,
        soil: s.soil !== false,
        seed: s.seed !== false,
        schedule: s.schedule !== false,
        market: s.market !== false,
        schemes: s.schemes !== false,
        students: s.students !== false,
        labs: s.labs !== false,
        assistant: Boolean(s.assistant),
      },
      mandiThresholds: Array.isArray(d.mandiThresholds) ? d.mandiThresholds.slice(0, 10) : [],
      updatedAtIso: d.updatedAt?.toDate ? d.updatedAt.toDate().toISOString() : undefined,
    };
  } catch {
    return fallback;
  }
}

export async function saveNotificationPreferences(
  prefs: NotificationPreferences
): Promise<NotificationPreferences> {
  const path = `notification_preferences/${prefs.userId}`;
  try {
    await setDoc(doc(db, 'notification_preferences', prefs.userId), {
      userId: prefs.userId,
      importantAlerts: Boolean(prefs.importantAlerts),
      regularUpdates: Boolean(prefs.regularUpdates),
      pushEnabled: Boolean(prefs.pushEnabled),
      services: prefs.services,
      mandiThresholds: (prefs.mandiThresholds || []).slice(0, 10),
      updatedAt: serverTimestamp(),
    });
    return { ...prefs, updatedAtIso: new Date().toISOString() };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

function mapNotificationDoc(docSnap: { id: string; data: () => Record<string, unknown> }): UserNotification {
  const d = docSnap.data();
  const createdAtRaw = d.createdAt as { toDate?: () => Date } | undefined;
  const ts = createdAtRaw?.toDate ? createdAtRaw.toDate() : new Date();
  return {
    id: docSnap.id,
    recipientId: String(d.recipientId ?? ''),
    senderId: String(d.senderId ?? ''),
    senderName: String(d.senderName ?? ''),
    type: (d.type as UserNotification['type']) ?? 'system',
    title: String(d.title ?? ''),
    body: String(d.body ?? ''),
    moduleTarget: (d.moduleTarget as UserNotification['moduleTarget']) ?? 'overview',
    read: Boolean(d.read),
    important: Boolean(d.important),
    relatedRecordId: d.relatedRecordId ? String(d.relatedRecordId) : undefined,
    dedupeKey: d.dedupeKey ? String(d.dedupeKey) : undefined,
    createdAtIso: ts.toISOString(),
  };
}

export async function createUserNotification(input: {
  recipientId: string;
  senderId: string;
  senderName: string;
  type: UserNotification['type'];
  title: string;
  body: string;
  moduleTarget: UserNotification['moduleTarget'];
  important?: boolean;
  relatedRecordId?: string;
  dedupeKey?: string;
  allowSelf?: boolean;
}): Promise<UserNotification | null> {
  if (!input.recipientId) return null;
  if (!input.allowSelf && input.recipientId === input.senderId) return null;

  const cleanDedupe = input.dedupeKey
    ? clampStr(input.dedupeKey.replace(/[^a-zA-Z0-9_\-]/g, '_'), 120)
    : undefined;
  const docRef = cleanDedupe
    ? doc(db, 'user_notifications', `${input.recipientId.slice(0, 20)}_${cleanDedupe}`.slice(0, 128))
    : doc(collection(db, 'user_notifications'));

  try {
    if (cleanDedupe) {
      const existing = await getDoc(docRef);
      if (existing.exists()) {
        return null;
      }
    }

    const payload: Record<string, unknown> = {
      recipientId: clampStr(input.recipientId, 128),
      senderId: clampStr(input.senderId, 128),
      senderName: clampStr(input.senderName || 'Krishi Mitra AI', 120),
      type: input.type,
      title: clampStr(input.title, 160),
      body: clampStr(input.body, 400),
      moduleTarget: input.moduleTarget,
      read: false,
      important: Boolean(input.important),
      createdAt: serverTimestamp(),
    };
    if (input.relatedRecordId) payload.relatedRecordId = clampStr(input.relatedRecordId, 128);
    if (cleanDedupe) payload.dedupeKey = cleanDedupe;

    await setDoc(docRef, payload);

    return {
      id: docRef.id,
      recipientId: input.recipientId,
      senderId: input.senderId,
      senderName: input.senderName || 'Krishi Mitra AI',
      type: input.type,
      title: clampStr(input.title, 160),
      body: clampStr(input.body, 400),
      moduleTarget: input.moduleTarget,
      read: false,
      important: Boolean(input.important),
      relatedRecordId: input.relatedRecordId,
      dedupeKey: cleanDedupe,
      createdAtIso: new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export async function fetchUserNotifications(uid: string): Promise<UserNotification[]> {
  const path = 'user_notifications';
  try {
    const q = query(
      collection(db, path),
      where('recipientId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => mapNotificationDoc(docSnap));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export function subscribeUserNotifications(
  uid: string,
  onUpdate: (items: UserNotification[]) => void
): Unsubscribe {
  const q = query(
    collection(db, 'user_notifications'),
    where('recipientId', '==', uid),
    orderBy('createdAt', 'desc'),
    limit(50)
  );
  return onSnapshot(
    q,
    (snap) => {
      onUpdate(snap.docs.map((docSnap) => mapNotificationDoc(docSnap)));
    },
    (err) => {
      console.error('Notifications stream error:', err);
    }
  );
}

export async function markNotificationRead(notificationId: string): Promise<void> {
  const path = `user_notifications/${notificationId}`;
  try {
    await updateDoc(doc(db, 'user_notifications', notificationId), { read: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function markAllNotificationsRead(notifications: UserNotification[]): Promise<void> {
  const unread = notifications.filter((n) => !n.read);
  await Promise.all(unread.map((n) => markNotificationRead(n.id)));
}

export async function deleteUserNotification(notificationId: string): Promise<void> {
  const path = `user_notifications/${notificationId}`;
  try {
    await deleteDoc(doc(db, 'user_notifications', notificationId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function buildThreadId(uidA: string, uidB: string): string {
  return [uidA, uidB].sort().join('__').slice(0, 160);
}

export async function fetchDirectMessages(uid: string): Promise<DirectMessage[]> {
  const path = 'direct_messages';
  try {
    const [sentSnap, receivedSnap] = await Promise.all([
      getDocs(
        query(
          collection(db, path),
          where('senderId', '==', uid),
          orderBy('createdAt', 'desc'),
          limit(60)
        )
      ),
      getDocs(
        query(
          collection(db, path),
          where('recipientId', '==', uid),
          orderBy('createdAt', 'desc'),
          limit(60)
        )
      ),
    ]);
    const map = new Map<string, DirectMessage>();
    for (const docSnap of [...sentSnap.docs, ...receivedSnap.docs]) {
      const d = docSnap.data();
      const ts = d.createdAt?.toDate ? d.createdAt.toDate() : new Date();
      map.set(docSnap.id, {
        id: docSnap.id,
        threadId: d.threadId ?? '',
        senderId: d.senderId ?? '',
        senderName: d.senderName ?? '',
        recipientId: d.recipientId ?? '',
        recipientName: d.recipientName ?? '',
        body: d.body ?? '',
        createdAtIso: ts.toISOString(),
      });
    }
    return [...map.values()].sort((a, b) =>
      (a.createdAtIso ?? '').localeCompare(b.createdAtIso ?? '')
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function sendDirectMessage(input: {
  senderId: string;
  senderName: string;
  recipientId: string;
  recipientName: string;
  body: string;
  moduleTarget: 'students' | 'labs';
}): Promise<DirectMessage> {
  const path = 'direct_messages';
  const docRef = doc(collection(db, path));
  const threadId = buildThreadId(input.senderId, input.recipientId);
  const cleanBody = clampStr(input.body, 1500);
  if (!cleanBody) {
    throw new Error('Message body is required.');
  }

  try {
    await setDoc(docRef, {
      threadId,
      senderId: input.senderId,
      senderName: clampStr(input.senderName || 'User', 120),
      recipientId: clampStr(input.recipientId, 128),
      recipientName: clampStr(input.recipientName || 'User', 120),
      body: cleanBody,
      createdAt: serverTimestamp(),
    });

    await createUserNotification({
      recipientId: input.recipientId,
      senderId: input.senderId,
      senderName: input.senderName,
      type: 'message',
      title: `New message from ${input.senderName}`,
      body: cleanBody.slice(0, 180),
      moduleTarget: input.moduleTarget,
    });

    return {
      id: docRef.id,
      threadId,
      senderId: input.senderId,
      senderName: input.senderName,
      recipientId: input.recipientId,
      recipientName: input.recipientName,
      body: cleanBody,
      createdAtIso: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${path}/${docRef.id}`);
  }
}

// --- Agriculture Students Directory & Registration ---

export async function fetchStudentProfiles(): Promise<StudentProfile[]> {
  const path = 'student_profiles';
  try {
    const q = query(collection(db, path), orderBy('updatedAt', 'desc'), limit(80));
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      const ts = d.createdAt?.toDate ? d.createdAt.toDate() : new Date();
      return {
        id: docSnap.id,
        userId: d.userId ?? docSnap.id,
        fullName: d.fullName ?? '',
        collegeName: d.collegeName ?? '',
        universityName: d.universityName ?? '',
        course: (d.course as StudentCourse) ?? 'BSc Agriculture',
        yearOfStudy: d.yearOfStudy ?? '',
        state: d.state ?? '',
        district: d.district ?? '',
        city: d.city ?? '',
        ...(typeof d.lat === 'number' ? { lat: Number(d.lat) } : {}),
        ...(typeof d.lng === 'number' ? { lng: Number(d.lng) } : {}),
        areasOfInterest: Array.isArray(d.areasOfInterest) ? d.areasOfInterest : [],
        profilePhotoUrl: d.profilePhotoUrl ?? '',
        shareContactConsent: Boolean(d.shareContactConsent),
        verificationStatus: (d.verificationStatus as VerificationStatus) ?? 'Pending',
        verificationNotes: d.verificationNotes ?? '',
        createdAtIso: ts.toISOString(),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveStudentRegistration(
  uid: string,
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
  verificationDocFile?: File
): Promise<{ student: StudentProfile; submission: VerificationSubmission }> {
  const path = `student_profiles/${uid}`;
  let profilePhotoUrl = input.profilePhotoUrl ?? '';
  if (photoFile) {
    profilePhotoUrl = await uploadStorageFile('student-photos', uid, photoFile);
  }

  let documentUrl = '';
  let documentName = '';
  if (verificationDocFile) {
    documentUrl = await uploadStorageFile('verification-docs', uid, verificationDocFile);
    documentName = clampStr(verificationDocFile.name, 160);
  }

  const studentRef = doc(db, 'student_profiles', uid);
  const existing = await getDoc(studentRef);
  const cleanInterests = input.areasOfInterest
    .map((s) => clampStr(s, 80))
    .filter(Boolean)
    .slice(0, 10);

  const hasValidCoords = isValidGpsCoords(input.lat, input.lng);

  try {
    if (!existing.exists()) {
      await setDoc(studentRef, {
        userId: uid,
        fullName: clampStr(input.fullName, 120),
        collegeName: clampStr(input.collegeName, 160),
        universityName: clampStr(input.universityName, 160),
        course: input.course,
        yearOfStudy: clampStr(input.yearOfStudy, 40),
        state: clampStr(input.state, 80),
        district: clampStr(input.district, 80),
        city: clampStr(input.city, 100),
        ...(hasValidCoords ? { lat: input.lat, lng: input.lng } : {}),
        areasOfInterest: cleanInterests,
        ...(profilePhotoUrl ? { profilePhotoUrl: clampStr(profilePhotoUrl, 500) } : {}),
        shareContactConsent: Boolean(input.shareContactConsent),
        verificationStatus: 'Pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const currStatus = existing.data().verificationStatus as VerificationStatus;
      const nextStatus: VerificationStatus = currStatus === 'Rejected' ? 'Pending' : currStatus;
      const updatePayload: Record<string, unknown> = {
        fullName: clampStr(input.fullName, 120),
        collegeName: clampStr(input.collegeName, 160),
        universityName: clampStr(input.universityName, 160),
        course: input.course,
        yearOfStudy: clampStr(input.yearOfStudy, 40),
        state: clampStr(input.state, 80),
        district: clampStr(input.district, 80),
        city: clampStr(input.city, 100),
        areasOfInterest: cleanInterests,
        shareContactConsent: Boolean(input.shareContactConsent),
        ...(currStatus !== 'Verified' ? { verificationStatus: nextStatus } : {}),
        updatedAt: serverTimestamp(),
      };
      if (hasValidCoords) {
        updatePayload.lat = input.lat;
        updatePayload.lng = input.lng;
      }
      if (profilePhotoUrl) {
        updatePayload.profilePhotoUrl = clampStr(profilePhotoUrl, 500);
      }
      await updateDoc(studentRef, updatePayload);
    }

    // Save/update private verification submission (strictly owner + admin readable)
    const subId = `student_${uid}`;
    const subRef = doc(db, 'verification_submissions', subId);
    const subSnap = await getDoc(subRef);
    const finalDocUrl = documentUrl || (subSnap.exists() ? subSnap.data().documentUrl : '');
    const finalDocName = documentName || (subSnap.exists() ? subSnap.data().documentName : '');

    if (!subSnap.exists()) {
      await setDoc(subRef, {
        userId: uid,
        targetType: 'student',
        targetId: uid,
        applicantName: clampStr(input.fullName, 140),
        email: clampStr(input.email, 160),
        mobileNumber: clampStr(input.mobileNumber, 24),
        shareContactConsent: Boolean(input.shareContactConsent),
        ...(finalDocUrl ? { documentUrl: clampStr(finalDocUrl, 500) } : {}),
        ...(finalDocName ? { documentName: clampStr(finalDocName, 160) } : {}),
        ...(input.accreditationNote
          ? { accreditationNote: clampStr(input.accreditationNote, 400) }
          : {}),
        status: 'Pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(subRef, {
        applicantName: clampStr(input.fullName, 140),
        email: clampStr(input.email, 160),
        mobileNumber: clampStr(input.mobileNumber, 24),
        shareContactConsent: Boolean(input.shareContactConsent),
        ...(finalDocUrl ? { documentUrl: clampStr(finalDocUrl, 500) } : {}),
        ...(finalDocName ? { documentName: clampStr(finalDocName, 160) } : {}),
        ...(input.accreditationNote
          ? { accreditationNote: clampStr(input.accreditationNote, 400) }
          : {}),
        status: 'Pending',
        updatedAt: serverTimestamp(),
      });
    }

    const updatedStudentSnap = await getDoc(studentRef);
    const sd = updatedStudentSnap.data() ?? {};
    const student: StudentProfile = {
      id: uid,
      userId: uid,
      fullName: sd.fullName ?? input.fullName,
      collegeName: sd.collegeName ?? input.collegeName,
      universityName: sd.universityName ?? input.universityName,
      course: sd.course ?? input.course,
      yearOfStudy: sd.yearOfStudy ?? input.yearOfStudy,
      state: sd.state ?? input.state,
      district: sd.district ?? input.district,
      city: sd.city ?? input.city,
      ...(typeof sd.lat === 'number' ? { lat: sd.lat } : {}),
      ...(typeof sd.lng === 'number' ? { lng: sd.lng } : {}),
      areasOfInterest: Array.isArray(sd.areasOfInterest) ? sd.areasOfInterest : cleanInterests,
      profilePhotoUrl: sd.profilePhotoUrl ?? profilePhotoUrl,
      shareContactConsent: Boolean(sd.shareContactConsent),
      verificationStatus: (sd.verificationStatus as VerificationStatus) ?? 'Pending',
      verificationNotes: sd.verificationNotes ?? '',
      createdAtIso: new Date().toISOString(),
    };

    const submission: VerificationSubmission = {
      id: subId,
      userId: uid,
      targetType: 'student',
      targetId: uid,
      applicantName: input.fullName,
      email: input.email,
      mobileNumber: input.mobileNumber,
      shareContactConsent: input.shareContactConsent,
      documentUrl: finalDocUrl || undefined,
      documentName: finalDocName || undefined,
      accreditationNote: input.accreditationNote,
      status: 'Pending',
      createdAtIso: new Date().toISOString(),
    };

    return { student, submission };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// --- Verification Submissions & Admin Review ---

export async function fetchVerificationSubmissions(
  uid: string,
  isAdmin: boolean
): Promise<VerificationSubmission[]> {
  const path = 'verification_submissions';
  try {
    const q = isAdmin
      ? query(collection(db, path), orderBy('updatedAt', 'desc'), limit(80))
      : query(
          collection(db, path),
          where('userId', '==', uid),
          orderBy('updatedAt', 'desc'),
          limit(20)
        );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      const ts = d.createdAt?.toDate ? d.createdAt.toDate() : new Date();
      return {
        id: docSnap.id,
        userId: d.userId ?? '',
        targetType: d.targetType ?? 'student',
        targetId: d.targetId ?? '',
        applicantName: d.applicantName ?? '',
        email: d.email ?? '',
        mobileNumber: d.mobileNumber ?? '',
        shareContactConsent: Boolean(d.shareContactConsent),
        documentUrl: d.documentUrl,
        documentName: d.documentName,
        accreditationNote: d.accreditationNote,
        status: (d.status as VerificationStatus) ?? 'Pending',
        adminNotes: d.adminNotes ?? '',
        createdAtIso: ts.toISOString(),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminReviewVerification(params: {
  adminUid: string;
  adminName: string;
  submission: VerificationSubmission;
  nextStatus: VerificationStatus;
  adminNotes?: string;
}): Promise<void> {
  const targetCollection =
    params.submission.targetType === 'student'
      ? 'student_profiles'
      : params.submission.targetType === 'lab'
      ? 'lab_profiles'
      : 'expert_profiles';
  const targetPath = `${targetCollection}/${params.submission.targetId}`;

  try {
    await updateDoc(doc(db, targetCollection, params.submission.targetId), {
      verificationStatus: params.nextStatus,
      verificationNotes: clampStr(params.adminNotes, 300),
      updatedAt: serverTimestamp(),
    });

    await updateDoc(doc(db, 'verification_submissions', params.submission.id), {
      status: params.nextStatus,
      adminNotes: clampStr(params.adminNotes, 300),
      updatedAt: serverTimestamp(),
    });

    await createUserNotification({
      recipientId: params.submission.userId,
      senderId: params.adminUid,
      senderName: params.adminName || 'Krishi Mitra Admin',
      type: 'verification_update',
      title: `Verification ${params.nextStatus}: ${params.submission.applicantName}`,
      body:
        params.adminNotes?.trim() ||
        `Your ${params.submission.targetType} profile verification status is now ${params.nextStatus}.`,
      moduleTarget: params.submission.targetType === 'student' ? 'students' : 'labs',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, targetPath);
  }
}

// --- Student Connections ---

export async function fetchStudentConnections(uid: string): Promise<StudentConnection[]> {
  const path = 'student_connections';
  try {
    const [asReq, asRec] = await Promise.all([
      getDocs(
        query(
          collection(db, path),
          where('requesterId', '==', uid),
          orderBy('updatedAt', 'desc'),
          limit(40)
        )
      ),
      getDocs(
        query(
          collection(db, path),
          where('recipientId', '==', uid),
          orderBy('updatedAt', 'desc'),
          limit(40)
        )
      ),
    ]);
    const map = new Map<string, StudentConnection>();
    for (const docSnap of [...asReq.docs, ...asRec.docs]) {
      const d = docSnap.data();
      const ts = d.createdAt?.toDate ? d.createdAt.toDate() : new Date();
      map.set(docSnap.id, {
        id: docSnap.id,
        requesterId: d.requesterId ?? '',
        requesterName: d.requesterName ?? '',
        requesterRole: d.requesterRole ?? 'farmer',
        recipientId: d.recipientId ?? '',
        recipientName: d.recipientName ?? '',
        recipientRole: d.recipientRole ?? 'student',
        locationLabel: d.locationLabel ?? '',
        message: d.message ?? '',
        requesterContact: d.requesterContact,
        recipientContact: d.recipientContact,
        status: d.status ?? 'Pending',
        createdAtIso: ts.toISOString(),
      });
    }
    return [...map.values()].sort((a, b) =>
      (b.createdAtIso ?? '').localeCompare(a.createdAtIso ?? '')
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createStudentConnectionRequest(input: {
  requesterId: string;
  requesterName: string;
  requesterRole: 'farmer' | 'student' | 'expert';
  recipientId: string;
  recipientName: string;
  recipientRole: 'farmer' | 'student' | 'expert';
  locationLabel: string;
  message: string;
  requesterContact?: string;
}): Promise<StudentConnection> {
  const path = 'student_connections';
  const docRef = doc(collection(db, path));
  const payload = {
    requesterId: input.requesterId,
    requesterName: clampStr(input.requesterName, 120),
    requesterRole: input.requesterRole,
    recipientId: input.recipientId,
    recipientName: clampStr(input.recipientName, 120),
    recipientRole: input.recipientRole,
    locationLabel: clampStr(input.locationLabel, 160),
    message: clampStr(input.message, 500),
    ...(input.requesterContact
      ? { requesterContact: clampStr(input.requesterContact, 160) }
      : {}),
    status: 'Pending' as const,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(docRef, payload);
    await createUserNotification({
      recipientId: input.recipientId,
      senderId: input.requesterId,
      senderName: input.requesterName,
      type: 'connection_request',
      title: `Connection request from ${input.requesterName}`,
      body: payload.message.slice(0, 200),
      moduleTarget: 'students',
    });
    return {
      id: docRef.id,
      ...payload,
      createdAtIso: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${path}/${docRef.id}`);
  }
}

export async function respondToStudentConnection(params: {
  connection: StudentConnection;
  responderId: string;
  responderName: string;
  nextStatus: 'Accepted' | 'Rejected';
  consentedContact?: string;
}): Promise<void> {
  const path = `student_connections/${params.connection.id}`;
  try {
    const clean: Record<string, unknown> = {
      status: params.nextStatus,
      updatedAt: serverTimestamp(),
    };
    if (params.nextStatus === 'Accepted' && params.consentedContact) {
      clean.recipientContact = clampStr(params.consentedContact, 160);
    }
    await updateDoc(doc(db, 'student_connections', params.connection.id), clean);

    await createUserNotification({
      recipientId: params.connection.requesterId,
      senderId: params.responderId,
      senderName: params.responderName,
      type: 'connection_update',
      title: `${params.responderName} ${params.nextStatus.toLowerCase()} your connection`,
      body:
        params.nextStatus === 'Accepted'
          ? 'You can now exchange direct field messages.'
          : 'Your connection request was declined.',
      moduleTarget: 'students',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// --- Farmer Assistance Requests ---

export async function fetchFarmerStudentRequests(): Promise<FarmerStudentRequest[]> {
  const path = 'farmer_student_requests';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(60));
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      const ts = d.createdAt?.toDate ? d.createdAt.toDate() : new Date();
      return {
        id: docSnap.id,
        farmerId: d.farmerId ?? '',
        farmerName: d.farmerName ?? '',
        farmId: d.farmId ?? '',
        farmName: d.farmName ?? '',
        cropName: d.cropName ?? '',
        studentId: d.studentId ?? '',
        studentName: d.studentName ?? '',
        title: d.title ?? '',
        description: d.description ?? '',
        category: (d.category as FarmerStudentRequestCategory) ?? 'Field Observation',
        locationLabel: d.locationLabel ?? '',
        photoUrl: d.photoUrl,
        status: d.status ?? 'Open',
        studentObservation: d.studentObservation,
        studentRecommendation: d.studentRecommendation,
        respondedByUid: d.respondedByUid,
        respondedByName: d.respondedByName,
        createdAtIso: ts.toISOString(),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createFarmerStudentRequest(
  uid: string,
  input: {
    farmerName: string;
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
): Promise<FarmerStudentRequest> {
  const path = 'farmer_student_requests';
  let photoUrl = '';
  if (photoFile) {
    photoUrl = await uploadStorageFile('field-requests', uid, photoFile);
  }

  const docRef = doc(collection(db, path));
  const payload = {
    farmerId: uid,
    farmerName: clampStr(input.farmerName, 120),
    farmId: clampStr(input.farmId, 128),
    farmName: clampStr(input.farmName, 120),
    cropName: clampStr(input.cropName, 100),
    studentId: clampStr(input.studentId, 128),
    studentName: clampStr(input.studentName, 120),
    title: clampStr(input.title, 160),
    description: clampStr(input.description, 1000),
    category: input.category,
    locationLabel: clampStr(input.locationLabel, 160),
    ...(photoUrl ? { photoUrl: clampStr(photoUrl, 500) } : {}),
    status: 'Open' as const,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(docRef, payload);
    if (payload.studentId) {
      await createUserNotification({
        recipientId: payload.studentId,
        senderId: uid,
        senderName: payload.farmerName,
        type: 'student_request',
        title: `New field assistance request: ${payload.title}`,
        body: `${payload.cropName} · ${payload.farmName}`,
        moduleTarget: 'students',
      });
    }
    return {
      id: docRef.id,
      ...payload,
      createdAtIso: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${path}/${docRef.id}`);
  }
}

export async function respondToFarmerStudentRequest(params: {
  request: FarmerStudentRequest;
  studentUid: string;
  studentName: string;
  studentObservation: string;
  studentRecommendation: string;
  nextStatus: 'In Progress' | 'Answered';
}): Promise<void> {
  const path = `farmer_student_requests/${params.request.id}`;
  try {
    await updateDoc(doc(db, 'farmer_student_requests', params.request.id), {
      studentId: params.studentUid,
      studentName: clampStr(params.studentName, 120),
      respondedByUid: params.studentUid,
      respondedByName: clampStr(params.studentName, 120),
      studentObservation: clampStr(params.studentObservation, 1000),
      studentRecommendation: clampStr(params.studentRecommendation, 1000),
      status: params.nextStatus,
      updatedAt: serverTimestamp(),
    });

    await createUserNotification({
      recipientId: params.request.farmerId,
      senderId: params.studentUid,
      senderName: params.studentName,
      type: 'student_request',
      title: `Field guidance added for "${params.request.title}"`,
      body: clampStr(params.studentRecommendation || params.studentObservation, 220),
      moduleTarget: 'students',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function closeFarmerStudentRequest(requestId: string): Promise<void> {
  const path = `farmer_student_requests/${requestId}`;
  try {
    await updateDoc(doc(db, 'farmer_student_requests', requestId), {
      status: 'Closed',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// --- Research Projects & Knowledge Posts ---

export async function fetchResearchProjects(): Promise<{
  projects: ResearchProject[];
  participants: ResearchParticipant[];
}> {
  try {
    const [projSnap, partSnap] = await Promise.all([
      getDocs(query(collection(db, 'research_projects'), orderBy('createdAt', 'desc'), limit(40))),
      getDocs(query(collection(db, 'research_participants'), orderBy('joinedAt', 'desc'), limit(120))),
    ]);

    const projects: ResearchProject[] = projSnap.docs.map((docSnap) => {
      const d = docSnap.data();
      const ts = d.createdAt?.toDate ? d.createdAt.toDate() : new Date();
      return {
        id: docSnap.id,
        creatorId: d.creatorId ?? '',
        creatorName: d.creatorName ?? '',
        institution: d.institution ?? '',
        title: d.title ?? '',
        cropFocus: d.cropFocus ?? '',
        state: d.state ?? '',
        district: d.district ?? '',
        description: d.description ?? '',
        status: d.status ?? 'Open',
        createdAtIso: ts.toISOString(),
      };
    });

    const participants: ResearchParticipant[] = partSnap.docs.map((docSnap) => {
      const d = docSnap.data();
      const ts = d.joinedAt?.toDate ? d.joinedAt.toDate() : new Date();
      return {
        id: docSnap.id,
        projectId: d.projectId ?? '',
        userId: d.userId ?? '',
        userName: d.userName ?? '',
        role: d.role ?? 'farmer',
        institution: d.institution ?? '',
        joinedAtIso: ts.toISOString(),
      };
    });

    return { projects, participants };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'research_projects');
  }
}

export async function createResearchProject(
  uid: string,
  input: Omit<ResearchProject, 'id' | 'creatorId' | 'createdAtIso'>
): Promise<ResearchProject> {
  const path = 'research_projects';
  const docRef = doc(collection(db, path));
  const payload = {
    creatorId: uid,
    creatorName: clampStr(input.creatorName, 120),
    institution: clampStr(input.institution, 160),
    title: clampStr(input.title, 180),
    cropFocus: clampStr(input.cropFocus, 100),
    state: clampStr(input.state, 80),
    district: clampStr(input.district, 80),
    description: clampStr(input.description, 1000),
    status: input.status,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(docRef, payload);
    return {
      id: docRef.id,
      ...payload,
      createdAtIso: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${path}/${docRef.id}`);
  }
}

export async function joinResearchProject(input: {
  projectId: string;
  userId: string;
  userName: string;
  role: 'farmer' | 'student' | 'expert';
  institution?: string;
}): Promise<ResearchParticipant> {
  const path = 'research_participants';
  const docId = `${input.projectId.slice(0, 40)}_${input.userId.slice(0, 40)}`;
  const docRef = doc(db, path, docId);
  const payload = {
    projectId: clampStr(input.projectId, 128),
    userId: input.userId,
    userName: clampStr(input.userName, 120),
    role: input.role,
    ...(input.institution ? { institution: clampStr(input.institution, 160) } : {}),
    joinedAt: serverTimestamp(),
  };
  try {
    await setDoc(docRef, payload);
    return {
      id: docId,
      projectId: payload.projectId,
      userId: payload.userId,
      userName: payload.userName,
      role: payload.role,
      institution: input.institution,
      joinedAtIso: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${path}/${docId}`);
  }
}

export async function leaveResearchProject(participantId: string): Promise<void> {
  const path = `research_participants/${participantId}`;
  try {
    await deleteDoc(doc(db, 'research_participants', participantId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchKnowledgePosts(): Promise<KnowledgePost[]> {
  const path = 'knowledge_posts';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      const ts = d.createdAt?.toDate ? d.createdAt.toDate() : new Date();
      return {
        id: docSnap.id,
        authorId: d.authorId ?? '',
        authorName: d.authorName ?? '',
        authorRole: d.authorRole ?? 'student',
        title: d.title ?? '',
        category: d.category ?? 'Crop Guidance',
        content: d.content ?? '',
        cropTag: d.cropTag ?? '',
        state: d.state ?? '',
        createdAtIso: ts.toISOString(),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createKnowledgePost(
  uid: string,
  input: Omit<KnowledgePost, 'id' | 'authorId' | 'createdAtIso'>
): Promise<KnowledgePost> {
  const path = 'knowledge_posts';
  const docRef = doc(collection(db, path));
  const payload = {
    authorId: uid,
    authorName: clampStr(input.authorName, 120),
    authorRole: input.authorRole,
    title: clampStr(input.title, 180),
    category: clampStr(input.category, 80),
    content: clampStr(input.content, 2000),
    cropTag: clampStr(input.cropTag, 80),
    state: clampStr(input.state, 80),
    createdAt: serverTimestamp(),
  };
  try {
    await setDoc(docRef, payload);
    return {
      id: docRef.id,
      ...payload,
      createdAtIso: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${path}/${docRef.id}`);
  }
}

// --- Lab Profiles, Expert Profiles & Verification ---

export async function fetchLabProfiles(): Promise<LabProfile[]> {
  const path = 'lab_profiles';
  try {
    const q = query(collection(db, path), orderBy('updatedAt', 'desc'), limit(80));
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      const ts = d.createdAt?.toDate ? d.createdAt.toDate() : new Date();
      return {
        id: docSnap.id,
        ownerId: d.ownerId ?? '',
        labName: d.labName ?? '',
        authorizedContact: d.authorizedContact ?? '',
        state: d.state ?? '',
        district: d.district ?? '',
        city: d.city ?? '',
        address: d.address ?? '',
        lat: Number(d.lat) || 0,
        lng: Number(d.lng) || 0,
        services: Array.isArray(d.services) ? d.services : [],
        accreditation: d.accreditation ?? '',
        operatingHours: d.operatingHours ?? '',
        shareContactConsent: Boolean(d.shareContactConsent),
        verificationStatus: (d.verificationStatus as VerificationStatus) ?? 'Pending',
        verificationNotes: d.verificationNotes ?? '',
        createdAtIso: ts.toISOString(),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveLabRegistration(
  uid: string,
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
): Promise<{ lab: LabProfile; submission: VerificationSubmission }> {
  const labRef = input.existingLabId
    ? doc(db, 'lab_profiles', input.existingLabId)
    : doc(collection(db, 'lab_profiles'));
  const labId = labRef.id;

  let documentUrl = '';
  let documentName = '';
  if (certFile) {
    documentUrl = await uploadStorageFile('verification-docs', uid, certFile);
    documentName = clampStr(certFile.name, 160);
  }

  const cleanServices = input.services
    .map((s) => clampStr(s, 80))
    .filter(Boolean)
    .slice(0, 10);

  try {
    const existingSnap = input.existingLabId ? await getDoc(labRef) : null;
    if (!existingSnap || !existingSnap.exists()) {
      await setDoc(labRef, {
        ownerId: uid,
        labName: clampStr(input.labName, 160),
        authorizedContact: clampStr(input.authorizedContact, 120),
        state: clampStr(input.state, 80),
        district: clampStr(input.district, 80),
        city: clampStr(input.city, 100),
        address: clampStr(input.address, 240),
        lat: Number(input.lat),
        lng: Number(input.lng),
        services: cleanServices,
        accreditation: clampStr(input.accreditation, 160),
        operatingHours: clampStr(input.operatingHours, 120),
        shareContactConsent: Boolean(input.shareContactConsent),
        verificationStatus: 'Pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const currStatus = existingSnap.data().verificationStatus as VerificationStatus;
      const nextStatus: VerificationStatus = currStatus === 'Rejected' ? 'Pending' : currStatus;
      await updateDoc(labRef, {
        labName: clampStr(input.labName, 160),
        authorizedContact: clampStr(input.authorizedContact, 120),
        state: clampStr(input.state, 80),
        district: clampStr(input.district, 80),
        city: clampStr(input.city, 100),
        address: clampStr(input.address, 240),
        lat: Number(input.lat),
        lng: Number(input.lng),
        services: cleanServices,
        accreditation: clampStr(input.accreditation, 160),
        operatingHours: clampStr(input.operatingHours, 120),
        shareContactConsent: Boolean(input.shareContactConsent),
        ...(currStatus !== 'Verified' ? { verificationStatus: nextStatus } : {}),
        updatedAt: serverTimestamp(),
      });
    }

    const subId = `lab_${labId}`;
    const subRef = doc(db, 'verification_submissions', subId);
    const subSnap = await getDoc(subRef);
    const finalDocUrl = documentUrl || (subSnap.exists() ? subSnap.data().documentUrl : '');
    const finalDocName = documentName || (subSnap.exists() ? subSnap.data().documentName : '');

    if (!subSnap.exists()) {
      await setDoc(subRef, {
        userId: uid,
        targetType: 'lab',
        targetId: labId,
        applicantName: clampStr(input.labName, 140),
        email: clampStr(input.email, 160),
        mobileNumber: clampStr(input.mobileNumber, 24),
        shareContactConsent: Boolean(input.shareContactConsent),
        ...(finalDocUrl ? { documentUrl: clampStr(finalDocUrl, 500) } : {}),
        ...(finalDocName ? { documentName: clampStr(finalDocName, 160) } : {}),
        accreditationNote: clampStr(input.accreditation, 400),
        status: 'Pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(subRef, {
        applicantName: clampStr(input.labName, 140),
        email: clampStr(input.email, 160),
        mobileNumber: clampStr(input.mobileNumber, 24),
        shareContactConsent: Boolean(input.shareContactConsent),
        ...(finalDocUrl ? { documentUrl: clampStr(finalDocUrl, 500) } : {}),
        ...(finalDocName ? { documentName: clampStr(finalDocName, 160) } : {}),
        accreditationNote: clampStr(input.accreditation, 400),
        status: 'Pending',
        updatedAt: serverTimestamp(),
      });
    }

    const latestLab = (await getDoc(labRef)).data() ?? {};
    return {
      lab: {
        id: labId,
        ownerId: uid,
        labName: latestLab.labName ?? input.labName,
        authorizedContact: latestLab.authorizedContact ?? input.authorizedContact,
        state: latestLab.state ?? input.state,
        district: latestLab.district ?? input.district,
        city: latestLab.city ?? input.city,
        address: latestLab.address ?? input.address,
        lat: Number(latestLab.lat ?? input.lat),
        lng: Number(latestLab.lng ?? input.lng),
        services: Array.isArray(latestLab.services) ? latestLab.services : cleanServices,
        accreditation: latestLab.accreditation ?? input.accreditation,
        operatingHours: latestLab.operatingHours ?? input.operatingHours,
        shareContactConsent: Boolean(latestLab.shareContactConsent),
        verificationStatus: (latestLab.verificationStatus as VerificationStatus) ?? 'Pending',
        verificationNotes: latestLab.verificationNotes ?? '',
        createdAtIso: new Date().toISOString(),
      },
      submission: {
        id: subId,
        userId: uid,
        targetType: 'lab',
        targetId: labId,
        applicantName: input.labName,
        email: input.email,
        mobileNumber: input.mobileNumber,
        shareContactConsent: input.shareContactConsent,
        documentUrl: finalDocUrl || undefined,
        documentName: finalDocName || undefined,
        accreditationNote: input.accreditation,
        status: 'Pending',
        createdAtIso: new Date().toISOString(),
      },
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `lab_profiles/${labId}`);
  }
}

export async function fetchExpertProfiles(): Promise<ExpertProfile[]> {
  const path = 'expert_profiles';
  try {
    const q = query(collection(db, path), orderBy('updatedAt', 'desc'), limit(80));
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      const ts = d.createdAt?.toDate ? d.createdAt.toDate() : new Date();
      return {
        id: docSnap.id,
        userId: d.userId ?? docSnap.id,
        fullName: d.fullName ?? '',
        qualification: d.qualification ?? '',
        specialization: d.specialization ?? '',
        experienceYears: Number(d.experienceYears) || 0,
        organizationName: d.organizationName ?? '',
        labId: d.labId ?? '',
        state: d.state ?? '',
        district: d.district ?? '',
        city: d.city ?? '',
        ...(typeof d.lat === 'number' ? { lat: Number(d.lat) } : {}),
        ...(typeof d.lng === 'number' ? { lng: Number(d.lng) } : {}),
        shareContactConsent: Boolean(d.shareContactConsent),
        verificationStatus: (d.verificationStatus as VerificationStatus) ?? 'Pending',
        verificationNotes: d.verificationNotes ?? '',
        createdAtIso: ts.toISOString(),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveExpertRegistration(
  uid: string,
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
): Promise<{ expert: ExpertProfile; submission: VerificationSubmission }> {
  const expRef = doc(db, 'expert_profiles', uid);
  let documentUrl = '';
  let documentName = '';
  if (docFile) {
    documentUrl = await uploadStorageFile('verification-docs', uid, docFile);
    documentName = clampStr(docFile.name, 160);
  }

  const hasValidCoords = isValidGpsCoords(input.lat, input.lng);

  try {
    const existingSnap = await getDoc(expRef);
    if (!existingSnap.exists()) {
      await setDoc(expRef, {
        userId: uid,
        fullName: clampStr(input.fullName, 120),
        qualification: clampStr(input.qualification, 140),
        specialization: clampStr(input.specialization, 140),
        experienceYears: Math.max(0, Math.min(80, Number(input.experienceYears) || 0)),
        organizationName: clampStr(input.organizationName, 160),
        ...(input.labId ? { labId: clampStr(input.labId, 128) } : {}),
        state: clampStr(input.state, 80),
        district: clampStr(input.district, 80),
        city: clampStr(input.city, 100),
        ...(hasValidCoords ? { lat: input.lat, lng: input.lng } : {}),
        shareContactConsent: Boolean(input.shareContactConsent),
        verificationStatus: 'Pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const currStatus = existingSnap.data().verificationStatus as VerificationStatus;
      const nextStatus: VerificationStatus = currStatus === 'Rejected' ? 'Pending' : currStatus;
      const updatePayload: Record<string, unknown> = {
        fullName: clampStr(input.fullName, 120),
        qualification: clampStr(input.qualification, 140),
        specialization: clampStr(input.specialization, 140),
        experienceYears: Math.max(0, Math.min(80, Number(input.experienceYears) || 0)),
        organizationName: clampStr(input.organizationName, 160),
        state: clampStr(input.state, 80),
        district: clampStr(input.district, 80),
        city: clampStr(input.city, 100),
        shareContactConsent: Boolean(input.shareContactConsent),
        ...(currStatus !== 'Verified' ? { verificationStatus: nextStatus } : {}),
        updatedAt: serverTimestamp(),
      };
      if (input.labId) updatePayload.labId = clampStr(input.labId, 128);
      if (hasValidCoords) {
        updatePayload.lat = input.lat;
        updatePayload.lng = input.lng;
      }
      await updateDoc(expRef, updatePayload);
    }

    const subId = `expert_${uid}`;
    const subRef = doc(db, 'verification_submissions', subId);
    const subSnap = await getDoc(subRef);
    const finalDocUrl = documentUrl || (subSnap.exists() ? subSnap.data().documentUrl : '');
    const finalDocName = documentName || (subSnap.exists() ? subSnap.data().documentName : '');

    if (!subSnap.exists()) {
      await setDoc(subRef, {
        userId: uid,
        targetType: 'expert',
        targetId: uid,
        applicantName: clampStr(input.fullName, 140),
        email: clampStr(input.email, 160),
        mobileNumber: clampStr(input.mobileNumber, 24),
        shareContactConsent: Boolean(input.shareContactConsent),
        ...(finalDocUrl ? { documentUrl: clampStr(finalDocUrl, 500) } : {}),
        ...(finalDocName ? { documentName: clampStr(finalDocName, 160) } : {}),
        accreditationNote: clampStr(`${input.qualification} · ${input.organizationName}`, 400),
        status: 'Pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(subRef, {
        applicantName: clampStr(input.fullName, 140),
        email: clampStr(input.email, 160),
        mobileNumber: clampStr(input.mobileNumber, 24),
        shareContactConsent: Boolean(input.shareContactConsent),
        ...(finalDocUrl ? { documentUrl: clampStr(finalDocUrl, 500) } : {}),
        ...(finalDocName ? { documentName: clampStr(finalDocName, 160) } : {}),
        accreditationNote: clampStr(`${input.qualification} · ${input.organizationName}`, 400),
        status: 'Pending',
        updatedAt: serverTimestamp(),
      });
    }

    const latestExp = (await getDoc(expRef)).data() ?? {};
    return {
      expert: {
        id: uid,
        userId: uid,
        fullName: latestExp.fullName ?? input.fullName,
        qualification: latestExp.qualification ?? input.qualification,
        specialization: latestExp.specialization ?? input.specialization,
        experienceYears: Number(latestExp.experienceYears ?? input.experienceYears),
        organizationName: latestExp.organizationName ?? input.organizationName,
        labId: latestExp.labId ?? input.labId,
        state: latestExp.state ?? input.state,
        district: latestExp.district ?? input.district,
        city: latestExp.city ?? input.city,
        ...(typeof latestExp.lat === 'number' ? { lat: latestExp.lat } : {}),
        ...(typeof latestExp.lng === 'number' ? { lng: latestExp.lng } : {}),
        shareContactConsent: Boolean(latestExp.shareContactConsent),
        verificationStatus: (latestExp.verificationStatus as VerificationStatus) ?? 'Pending',
        verificationNotes: latestExp.verificationNotes ?? '',
        createdAtIso: new Date().toISOString(),
      },
      submission: {
        id: subId,
        userId: uid,
        targetType: 'expert',
        targetId: uid,
        applicantName: input.fullName,
        email: input.email,
        mobileNumber: input.mobileNumber,
        shareContactConsent: input.shareContactConsent,
        documentUrl: finalDocUrl || undefined,
        documentName: finalDocName || undefined,
        accreditationNote: `${input.qualification} · ${input.organizationName}`,
        status: 'Pending',
        createdAtIso: new Date().toISOString(),
      },
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `expert_profiles/${uid}`);
  }
}

// --- Soil Testing Requests & Verified Lab Reports ---

export async function fetchSoilTestingRequests(uid: string): Promise<SoilTestingRequest[]> {
  const path = 'soil_testing_requests';
  try {
    const [asFarmer, asLab] = await Promise.all([
      getDocs(
        query(
          collection(db, path),
          where('farmerId', '==', uid),
          orderBy('createdAt', 'desc'),
          limit(50)
        )
      ),
      getDocs(
        query(
          collection(db, path),
          where('labOwnerId', '==', uid),
          orderBy('createdAt', 'desc'),
          limit(50)
        )
      ),
    ]);

    const map = new Map<string, SoilTestingRequest>();
    for (const docSnap of [...asFarmer.docs, ...asLab.docs]) {
      const d = docSnap.data();
      const ts = d.createdAt?.toDate ? d.createdAt.toDate() : new Date();
      map.set(docSnap.id, {
        id: docSnap.id,
        farmerId: d.farmerId ?? '',
        farmerName: d.farmerName ?? '',
        farmId: d.farmId ?? '',
        farmName: d.farmName ?? '',
        farmLocation: d.farmLocation ?? '',
        cropName: d.cropName ?? '',
        labId: d.labId ?? '',
        labName: d.labName ?? '',
        labOwnerId: d.labOwnerId ?? '',
        sampleDate: d.sampleDate ?? '',
        notes: d.notes ?? '',
        farmerContact: d.farmerContact,
        status: d.status ?? 'Requested',
        rejectionReason: d.rejectionReason,
        createdAtIso: ts.toISOString(),
      });
    }
    return [...map.values()].sort((a, b) =>
      (b.createdAtIso ?? '').localeCompare(a.createdAtIso ?? '')
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createSoilTestingRequest(input: {
  farmerId: string;
  farmerName: string;
  farmId: string;
  farmName: string;
  farmLocation: string;
  cropName: string;
  lab: LabProfile;
  sampleDate: string;
  notes: string;
  farmerContact?: string;
}): Promise<SoilTestingRequest> {
  const path = 'soil_testing_requests';
  const docRef = doc(collection(db, path));
  const payload = {
    farmerId: input.farmerId,
    farmerName: clampStr(input.farmerName, 120),
    farmId: input.farmId,
    farmName: clampStr(input.farmName, 120),
    farmLocation: clampStr(input.farmLocation, 160),
    cropName: clampStr(input.cropName || 'General Crop', 100),
    labId: input.lab.id,
    labName: clampStr(input.lab.labName, 160),
    labOwnerId: input.lab.ownerId,
    sampleDate: clampStr(input.sampleDate, 20),
    notes: clampStr(input.notes, 500),
    ...(input.farmerContact ? { farmerContact: clampStr(input.farmerContact, 160) } : {}),
    status: 'Requested' as const,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(docRef, payload);
    await createUserNotification({
      recipientId: input.lab.ownerId,
      senderId: input.farmerId,
      senderName: input.farmerName,
      type: 'lab_request',
      title: `New soil test request: ${input.farmName}`,
      body: `${input.farmerName} requested soil testing (${input.cropName}) for ${input.sampleDate}.`,
      moduleTarget: 'labs',
    });
    return {
      id: docRef.id,
      ...payload,
      createdAtIso: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${path}/${docRef.id}`);
  }
}

export async function updateSoilTestingRequestStatus(params: {
  request: SoilTestingRequest;
  labActorUid: string;
  nextStatus: 'Accepted' | 'Rejected' | 'Testing' | 'Completed';
  rejectionReason?: string;
}): Promise<void> {
  const path = `soil_testing_requests/${params.request.id}`;
  try {
    const clean: Record<string, unknown> = {
      status: params.nextStatus,
      updatedAt: serverTimestamp(),
    };
    if (params.rejectionReason !== undefined) {
      clean.rejectionReason = clampStr(params.rejectionReason, 300);
    }
    await updateDoc(doc(db, 'soil_testing_requests', params.request.id), clean);

    await createUserNotification({
      recipientId: params.request.farmerId,
      senderId: params.labActorUid,
      senderName: params.request.labName,
      type: 'lab_request',
      title: `Soil test ${params.nextStatus}: ${params.request.farmName}`,
      body:
        params.nextStatus === 'Rejected' && params.rejectionReason
          ? `Reason: ${params.rejectionReason}`
          : `${params.request.labName} updated your soil test status to ${params.nextStatus}.`,
      moduleTarget: 'labs',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchLabReports(uid: string): Promise<LabReport[]> {
  const path = 'lab_reports';
  try {
    const [asFarmer, asLab] = await Promise.all([
      getDocs(
        query(
          collection(db, path),
          where('farmerId', '==', uid),
          orderBy('createdAt', 'desc'),
          limit(50)
        )
      ),
      getDocs(
        query(
          collection(db, path),
          where('labOwnerId', '==', uid),
          orderBy('createdAt', 'desc'),
          limit(50)
        )
      ),
    ]);
    const map = new Map<string, LabReport>();
    for (const docSnap of [...asFarmer.docs, ...asLab.docs]) {
      const d = docSnap.data();
      const ts = d.createdAt?.toDate ? d.createdAt.toDate() : new Date();
      map.set(docSnap.id, {
        id: docSnap.id,
        requestId: d.requestId ?? '',
        farmerId: d.farmerId ?? '',
        farmerName: d.farmerName ?? '',
        farmId: d.farmId ?? '',
        farmName: d.farmName ?? '',
        labId: d.labId ?? '',
        labName: d.labName ?? '',
        labOwnerId: d.labOwnerId ?? '',
        testDate: d.testDate ?? '',
        ph: Number(d.ph) || 7.0,
        nitrogen: Number(d.nitrogen) || 0,
        phosphorus: Number(d.phosphorus) || 0,
        potassium: Number(d.potassium) || 0,
        organicCarbon: Number(d.organicCarbon) || 0,
        electricalConductivity: Number(d.electricalConductivity) || 0,
        micronutrients: Array.isArray(d.micronutrients) ? d.micronutrients : [],
        healthScore: Number(d.healthScore) || 0,
        status: d.status ?? 'Moderate',
        recommendations: Array.isArray(d.recommendations) ? d.recommendations : [],
        reportFileUrl: d.reportFileUrl,
        reportFileName: d.reportFileName,
        verifiedByLab: Boolean(d.verifiedByLab),
        createdAtIso: ts.toISOString(),
      });
    }
    return [...map.values()].sort((a, b) =>
      (b.createdAtIso ?? '').localeCompare(a.createdAtIso ?? '')
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function publishVerifiedLabReport(
  labOwnerUid: string,
  request: SoilTestingRequest,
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
): Promise<LabReport> {
  const path = 'lab_reports';
  let reportFileUrl = '';
  let reportFileName = '';
  if (reportFile) {
    reportFileUrl = await uploadStorageFile('lab-reports', labOwnerUid, reportFile);
    reportFileName = clampStr(reportFile.name, 160);
  }

  const docRef = doc(collection(db, path));
  const cleanMicros = input.micronutrients
    .map((m) => clampStr(m, 160))
    .filter(Boolean)
    .slice(0, 10);
  const cleanRecs = input.recommendations
    .map((r) => clampStr(r, 280))
    .filter(Boolean)
    .slice(0, 10);

  const payload = {
    requestId: request.id,
    farmerId: request.farmerId,
    farmerName: clampStr(request.farmerName, 120),
    farmId: request.farmId,
    farmName: clampStr(request.farmName, 120),
    labId: request.labId,
    labName: clampStr(request.labName, 160),
    labOwnerId: labOwnerUid,
    testDate: clampStr(input.testDate, 20),
    ph: Number(input.ph),
    nitrogen: Number(input.nitrogen),
    phosphorus: Number(input.phosphorus),
    potassium: Number(input.potassium),
    organicCarbon: Number(input.organicCarbon),
    electricalConductivity: Number(input.electricalConductivity),
    micronutrients: cleanMicros,
    healthScore: Math.max(0, Math.min(100, Number(input.healthScore))),
    status: input.status,
    recommendations: cleanRecs,
    ...(reportFileUrl ? { reportFileUrl: clampStr(reportFileUrl, 500) } : {}),
    ...(reportFileName ? { reportFileName: clampStr(reportFileName, 160) } : {}),
    verifiedByLab: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(docRef, payload);
    await updateDoc(doc(db, 'soil_testing_requests', request.id), {
      status: 'Completed',
      updatedAt: serverTimestamp(),
    });

    await createUserNotification({
      recipientId: request.farmerId,
      senderId: labOwnerUid,
      senderName: request.labName,
      type: 'lab_report_ready',
      title: `Verified Soil Report Ready: ${request.farmName}`,
      body: `${request.labName} published your verified soil health report (Score ${payload.healthScore}/100, pH ${payload.ph}).`,
      moduleTarget: 'soil',
    });

    return {
      id: docRef.id,
      ...payload,
      createdAtIso: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${path}/${docRef.id}`);
  }
}

export async function syncVerifiedLabReportsToSoilHealth(
  uid: string,
  labReports: LabReport[],
  existingSoilReports: SoilReport[]
): Promise<SoilReport[]> {
  const farmerVerifiedReports = labReports.filter(
    (lr) => lr.farmerId === uid && lr.verifiedByLab
  );
  if (farmerVerifiedReports.length === 0) return [];

  const existingLabIds = new Set(
    existingSoilReports.map((s) => s.labReportId).filter(Boolean)
  );
  const newlyCreated: SoilReport[] = [];

  for (const lr of farmerVerifiedReports) {
    if (existingLabIds.has(lr.id)) continue;
    try {
      const created = await createSoilReport(uid, {
        farmId: lr.farmId,
        farmName: lr.farmName,
        date: lr.testDate,
        labName: lr.labName,
        ph: lr.ph,
        nitrogen: lr.nitrogen,
        phosphorus: lr.phosphorus,
        potassium: lr.potassium,
        organicCarbon: lr.organicCarbon,
        electricalConductivity: lr.electricalConductivity,
        micronutrients: lr.micronutrients,
        healthScore: lr.healthScore,
        status: lr.status,
        reportFileUrl: lr.reportFileUrl,
        reportFileName: lr.reportFileName,
        recommendations: lr.recommendations,
        verifiedByLab: true,
        labReportId: lr.id,
      });
      newlyCreated.push(created);
      existingLabIds.add(lr.id);
    } catch {
      // ignore if farm was deleted separately
    }
  }
  return newlyCreated;
}
