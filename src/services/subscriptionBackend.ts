import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { authFetch, db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  BillingCycle,
  LegalConsentRecord,
  ModuleSubscription,
  PaidModuleId,
  PrivacyRequestRecord,
  SubscriptionPlanConfig,
} from '../types/krishi';

export interface SubscriptionStatusBundle {
  plans: SubscriptionPlanConfig[];
  subscriptions: ModuleSubscription[];
  consents: LegalConsentRecord[];
  gateway: {
    configured: boolean;
    provider: 'razorpay';
    keyId: string;
    missingFields: string[];
  };
  isAdmin: boolean;
}

export async function fetchSubscriptionStatus(): Promise<SubscriptionStatusBundle> {
  const resp = await authFetch('/api/subscriptions/status');
  const data = (await resp.json()) as SubscriptionStatusBundle & { error?: string };
  if (!resp.ok || !Array.isArray(data.plans)) {
    throw new Error(data.error || 'Unable to load subscription status.');
  }
  return data;
}

export async function updatePlanPricingAdmin(input: {
  moduleId: PaidModuleId;
  monthlyPriceInr: number;
  yearlyPriceInr: number;
  description?: string;
}): Promise<{ plan: SubscriptionPlanConfig; plans: SubscriptionPlanConfig[] }> {
  const resp = await authFetch('/api/subscriptions/plans', {
    method: 'PUT',
    body: JSON.stringify(input),
  });
  const data = (await resp.json()) as {
    plan?: SubscriptionPlanConfig;
    plans?: SubscriptionPlanConfig[];
    error?: string;
  };
  if (!resp.ok || !data.plan || !data.plans) {
    throw new Error(data.error || 'Unable to update subscription pricing.');
  }
  return { plan: data.plan, plans: data.plans };
}

export async function saveLegalConsent(
  uid: string,
  input: {
    moduleId: PaidModuleId;
    age18Confirmed: boolean;
    termsAccepted: boolean;
    privacyAccepted: boolean;
  }
): Promise<LegalConsentRecord> {
  const termsVersion = '2026-12';
  const privacyVersion = '2026-12';
  const resp = await authFetch('/api/subscriptions/legal-consent', {
    method: 'POST',
    body: JSON.stringify({
      ...input,
      termsVersion,
      privacyVersion,
    }),
  });
  const data = (await resp.json()) as { consent?: LegalConsentRecord; error?: string };
  if (!resp.ok || !data.consent) {
    throw new Error(data.error || 'Unable to record consent.');
  }

  // Persist immutable legal audit record in Firestore as well
  try {
    const docRef = doc(collection(db, 'legal_consents'));
    await setDoc(docRef, {
      userId: uid,
      moduleId: input.moduleId,
      age18Confirmed: true,
      termsAccepted: true,
      privacyAccepted: true,
      termsVersion,
      privacyVersion,
      consentedAtIso: data.consent.consentedAtIso,
      createdAt: serverTimestamp(),
    });
  } catch {
    // non-fatal if offline; server SQLite already recorded consent
  }

  return data.consent;
}

export async function createSubscriptionOrder(
  moduleId: PaidModuleId,
  planCycle: BillingCycle
): Promise<{
  configured: boolean;
  keyId: string;
  orderId: string;
  amountInr: number;
  amountPaise: number;
  currency: 'INR';
  moduleId: PaidModuleId;
  planCycle: BillingCycle;
}> {
  const resp = await authFetch('/api/subscriptions/create-order', {
    method: 'POST',
    body: JSON.stringify({ moduleId, planCycle }),
  });
  const data = (await resp.json()) as {
    configured?: boolean;
    keyId?: string;
    orderId?: string;
    amountInr?: number;
    amountPaise?: number;
    currency?: 'INR';
    moduleId?: PaidModuleId;
    planCycle?: BillingCycle;
    error?: string;
  };
  if (!resp.ok || !data.orderId || !data.keyId) {
    throw new Error(data.error || 'Unable to initialize payment order.');
  }
  return {
    configured: Boolean(data.configured),
    keyId: data.keyId,
    orderId: data.orderId,
    amountInr: Number(data.amountInr ?? 0),
    amountPaise: Number(data.amountPaise ?? 0),
    currency: 'INR',
    moduleId,
    planCycle,
  };
}

export async function verifySubscriptionPayment(input: {
  moduleId: PaidModuleId;
  orderId: string;
  paymentId: string;
  signature: string;
}): Promise<ModuleSubscription> {
  const resp = await authFetch('/api/subscriptions/verify-payment', {
    method: 'POST',
    body: JSON.stringify(input),
  });
  const data = (await resp.json()) as {
    ok?: boolean;
    subscription?: ModuleSubscription;
    error?: string;
  };
  if (!resp.ok || !data.ok || !data.subscription) {
    throw new Error(data.error || 'Payment verification failed.');
  }
  return data.subscription;
}

export async function cancelModuleSubscription(moduleId: PaidModuleId): Promise<ModuleSubscription> {
  const resp = await authFetch('/api/subscriptions/cancel', {
    method: 'POST',
    body: JSON.stringify({ moduleId }),
  });
  const data = (await resp.json()) as {
    ok?: boolean;
    subscription?: ModuleSubscription;
    error?: string;
  };
  if (!resp.ok || !data.ok || !data.subscription) {
    throw new Error(data.error || 'Unable to cancel subscription.');
  }
  return data.subscription;
}

export async function loadRazorpayCheckoutScript(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  if ((window as unknown as { Razorpay?: unknown }).Razorpay) return true;
  return new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );
    if (existing) {
      existing.addEventListener('load', () => resolve(true));
      existing.addEventListener('error', () => resolve(false));
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export async function fetchPrivacyRequests(uid: string): Promise<PrivacyRequestRecord[]> {
  try {
    const q = query(collection(db, 'privacy_requests'), where('userId', '==', uid));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        userId: data.userId ?? uid,
        email: data.email ?? '',
        requestType: data.requestType ?? 'data_export',
        reason: data.reason ?? '',
        status: data.status ?? 'Submitted',
        createdAtIso: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : undefined,
      };
    });
  } catch {
    const resp = await authFetch('/api/privacy/requests');
    const data = (await resp.json()) as { requests?: PrivacyRequestRecord[] };
    return data.requests ?? [];
  }
}

export async function submitPrivacyRequest(
  uid: string,
  email: string,
  requestType: 'data_export' | 'account_deletion',
  reason: string
): Promise<PrivacyRequestRecord> {
  const resp = await authFetch('/api/privacy/request', {
    method: 'POST',
    body: JSON.stringify({ requestType, reason }),
  });
  const data = (await resp.json()) as { request?: PrivacyRequestRecord; error?: string };
  if (!resp.ok || !data.request) {
    throw new Error(data.error || 'Unable to submit privacy request.');
  }

  const docRef = doc(collection(db, 'privacy_requests'));
  try {
    await setDoc(docRef, {
      userId: uid,
      email: (email || 'farmer@krishimitra.app').slice(0, 160),
      requestType,
      reason: reason.trim().slice(0, 400),
      status: 'Submitted',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `privacy_requests/${docRef.id}`);
  }

  return data.request;
}

export async function deleteAccountDataClient(uid: string): Promise<void> {
  const collectionsWithFarmerId = [
    'farms',
    'soil_reports',
    'seed_inspections',
    'farm_tasks',
    'farm_reminders',
    'sms_delivery_logs',
    'ai_advisories',
    'saved_schemes',
    'market_prices',
  ];
  for (const colName of collectionsWithFarmerId) {
    try {
      const snap = await getDocs(query(collection(db, colName), where('farmerId', '==', uid)));
      await Promise.all(snap.docs.map((d) => deleteDoc(doc(db, colName, d.id))));
    } catch {
      // continue cleanup across collections
    }
  }
  try {
    await deleteDoc(doc(db, 'notification_preferences', uid));
  } catch {
    // ignore missing doc
  }
  try {
    await deleteDoc(doc(db, 'farmers', uid));
  } catch {
    // ignore missing doc
  }
}
