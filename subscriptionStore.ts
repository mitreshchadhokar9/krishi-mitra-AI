import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

export type PaidModuleId = 'students' | 'labs';
export type BillingCycle = 'monthly' | 'yearly';
export type SubscriptionStatus = 'active' | 'cancelled' | 'expired' | 'pending';

export interface SubscriptionPlanRow {
  moduleId: PaidModuleId;
  monthlyPriceInr: number;
  yearlyPriceInr: number;
  currency: 'INR';
  description: string;
  updatedAt: string;
  updatedByUid: string;
}

export interface ModuleSubscriptionRow {
  id: string;
  userId: string;
  moduleId: PaidModuleId;
  planCycle: BillingCycle;
  status: SubscriptionStatus;
  amountInr: number;
  currency: 'INR';
  provider: 'razorpay' | 'admin_grant';
  orderId: string;
  paymentId: string;
  verifiedOnServer: boolean;
  startDateIso: string;
  renewalDateIso: string;
  cancelledAtIso: string;
  createdAtIso: string;
  updatedAtIso: string;
}

export interface LegalConsentRow {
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

export interface PrivacyRequestRow {
  id: string;
  userId: string;
  email: string;
  requestType: 'data_export' | 'account_deletion';
  reason: string;
  status: 'Submitted' | 'Completed';
  createdAtIso: string;
}

export function getPaymentGatewayStatus(): {
  configured: boolean;
  provider: 'razorpay';
  keyId: string;
  missingFields: string[];
} {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim() || '';
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim() || '';
  const missing: string[] = [];
  if (!keyId || keyId === 'MY_RAZORPAY_KEY_ID') missing.push('RAZORPAY_KEY_ID');
  if (!keySecret || keySecret === 'MY_RAZORPAY_KEY_SECRET') missing.push('RAZORPAY_KEY_SECRET');
  return {
    configured: missing.length === 0,
    provider: 'razorpay',
    keyId: missing.length === 0 ? keyId : '',
    missingFields: missing,
  };
}

export class SubscriptionStore {
  private db: DatabaseSync;

  constructor(dbFilePath?: string) {
    const resolvedPath =
      dbFilePath || path.resolve(process.env.VERCEL ? '/tmp' : process.cwd(), '.data', 'krishi_subscriptions.sqlite');
    fs.mkdirSync(path.dirname(resolvedPath), { recursive: true });
    this.db = new DatabaseSync(resolvedPath);
    this.initSchema();
  }

  private initSchema(): void {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS subscription_plans (
        module_id TEXT PRIMARY KEY,
        monthly_price_inr INTEGER NOT NULL,
        yearly_price_inr INTEGER NOT NULL,
        currency TEXT NOT NULL DEFAULT 'INR',
        description TEXT NOT NULL DEFAULT '',
        updated_at TEXT NOT NULL,
        updated_by_uid TEXT NOT NULL DEFAULT ''
      );

      CREATE TABLE IF NOT EXISTS payment_orders (
        order_id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        module_id TEXT NOT NULL,
        plan_cycle TEXT NOT NULL,
        amount_inr INTEGER NOT NULL,
        status TEXT NOT NULL,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS module_subscriptions (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        module_id TEXT NOT NULL,
        plan_cycle TEXT NOT NULL,
        status TEXT NOT NULL,
        amount_inr INTEGER NOT NULL,
        currency TEXT NOT NULL DEFAULT 'INR',
        provider TEXT NOT NULL,
        order_id TEXT NOT NULL DEFAULT '',
        payment_id TEXT NOT NULL DEFAULT '',
        verified_on_server INTEGER NOT NULL DEFAULT 0,
        start_date_iso TEXT NOT NULL,
        renewal_date_iso TEXT NOT NULL,
        cancelled_at_iso TEXT NOT NULL DEFAULT '',
        created_at_iso TEXT NOT NULL,
        updated_at_iso TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS legal_consents (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        module_id TEXT NOT NULL,
        age18_confirmed INTEGER NOT NULL,
        terms_accepted INTEGER NOT NULL,
        privacy_accepted INTEGER NOT NULL,
        terms_version TEXT NOT NULL,
        privacy_version TEXT NOT NULL,
        consented_at_iso TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS privacy_requests (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        email TEXT NOT NULL,
        request_type TEXT NOT NULL,
        reason TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL,
        created_at_iso TEXT NOT NULL
      );
    `);

    const now = new Date().toISOString();
    const insertDefault = this.db.prepare(`
      INSERT OR IGNORE INTO subscription_plans
        (module_id, monthly_price_inr, yearly_price_inr, currency, description, updated_at, updated_by_uid)
      VALUES (?, ?, ?, 'INR', ?, ?, 'system')
    `);
    insertDefault.run(
      'students',
      199,
      1999,
      'Agriculture Students Portal: profile verification, nearby farmer assistance, research collaboration, and knowledge hub.',
      now
    );
    insertDefault.run(
      'labs',
      499,
      4999,
      'Lab Experts & Laboratories Portal: accredited soil lab directory, testing workflows, verified soil report publishing, and analytics.',
      now
    );
  }

  getPlans(): SubscriptionPlanRow[] {
    const rows = this.db
      .prepare('SELECT * FROM subscription_plans ORDER BY module_id ASC')
      .all() as Array<Record<string, unknown>>;
    return rows.map((r) => ({
      moduleId: String(r.module_id) as PaidModuleId,
      monthlyPriceInr: Number(r.monthly_price_inr),
      yearlyPriceInr: Number(r.yearly_price_inr),
      currency: 'INR',
      description: String(r.description || ''),
      updatedAt: String(r.updated_at || ''),
      updatedByUid: String(r.updated_by_uid || ''),
    }));
  }

  getPlan(moduleId: PaidModuleId): SubscriptionPlanRow {
    const found = this.getPlans().find((p) => p.moduleId === moduleId);
    if (found) return found;
    return {
      moduleId,
      monthlyPriceInr: moduleId === 'students' ? 199 : 499,
      yearlyPriceInr: moduleId === 'students' ? 1999 : 4999,
      currency: 'INR',
      description: '',
      updatedAt: new Date().toISOString(),
      updatedByUid: 'system',
    };
  }

  updatePlanPrices(input: {
    moduleId: PaidModuleId;
    monthlyPriceInr: number;
    yearlyPriceInr: number;
    description?: string;
    adminUid: string;
  }): SubscriptionPlanRow {
    const now = new Date().toISOString();
    const cleanMonthly = Math.max(1, Math.min(500000, Math.round(input.monthlyPriceInr)));
    const cleanYearly = Math.max(1, Math.min(5000000, Math.round(input.yearlyPriceInr)));
    const existing = this.getPlan(input.moduleId);
    const desc =
      input.description !== undefined ? input.description.trim().slice(0, 300) : existing.description;

    this.db
      .prepare(
        `INSERT INTO subscription_plans
          (module_id, monthly_price_inr, yearly_price_inr, currency, description, updated_at, updated_by_uid)
         VALUES (?, ?, ?, 'INR', ?, ?, ?)
         ON CONFLICT(module_id) DO UPDATE SET
           monthly_price_inr = excluded.monthly_price_inr,
           yearly_price_inr = excluded.yearly_price_inr,
           description = excluded.description,
           updated_at = excluded.updated_at,
           updated_by_uid = excluded.updated_by_uid`
      )
      .run(input.moduleId, cleanMonthly, cleanYearly, desc, now, input.adminUid);

    return this.getPlan(input.moduleId);
  }

  savePendingOrder(input: {
    orderId: string;
    userId: string;
    moduleId: PaidModuleId;
    planCycle: BillingCycle;
    amountInr: number;
  }): void {
    this.db
      .prepare(
        `INSERT OR REPLACE INTO payment_orders
          (order_id, user_id, module_id, plan_cycle, amount_inr, status, created_at)
         VALUES (?, ?, ?, ?, ?, 'created', ?)`
      )
      .run(
        input.orderId,
        input.userId,
        input.moduleId,
        input.planCycle,
        input.amountInr,
        new Date().toISOString()
      );
  }

  getOrder(orderId: string): {
    orderId: string;
    userId: string;
    moduleId: PaidModuleId;
    planCycle: BillingCycle;
    amountInr: number;
    status: string;
  } | null {
    const row = this.db
      .prepare('SELECT * FROM payment_orders WHERE order_id = ?')
      .get(orderId) as Record<string, unknown> | undefined;
    if (!row) return null;
    return {
      orderId: String(row.order_id),
      userId: String(row.user_id),
      moduleId: String(row.module_id) as PaidModuleId,
      planCycle: String(row.plan_cycle) as BillingCycle,
      amountInr: Number(row.amount_inr),
      status: String(row.status),
    };
  }

  markOrderPaid(orderId: string): void {
    this.db
      .prepare("UPDATE payment_orders SET status = 'paid' WHERE order_id = ?")
      .run(orderId);
  }

  activateVerifiedSubscription(input: {
    userId: string;
    moduleId: PaidModuleId;
    planCycle: BillingCycle;
    amountInr: number;
    provider: 'razorpay' | 'admin_grant';
    orderId: string;
    paymentId: string;
  }): ModuleSubscriptionRow {
    const now = new Date();
    const startIso = now.toISOString();
    const renewal = new Date(now);
    if (input.planCycle === 'yearly') {
      renewal.setFullYear(renewal.getFullYear() + 1);
    } else {
      renewal.setMonth(renewal.getMonth() + 1);
    }
    const renewalIso = renewal.toISOString();
    const subId = `${input.moduleId}_${input.userId}`;

    this.db
      .prepare(
        `INSERT INTO module_subscriptions
          (id, user_id, module_id, plan_cycle, status, amount_inr, currency, provider, order_id, payment_id, verified_on_server, start_date_iso, renewal_date_iso, cancelled_at_iso, created_at_iso, updated_at_iso)
         VALUES (?, ?, ?, ?, 'active', ?, 'INR', ?, ?, ?, 1, ?, ?, '', ?, ?)
         ON CONFLICT(id) DO UPDATE SET
           plan_cycle = excluded.plan_cycle,
           status = 'active',
           amount_inr = excluded.amount_inr,
           provider = excluded.provider,
           order_id = excluded.order_id,
           payment_id = excluded.payment_id,
           verified_on_server = 1,
           start_date_iso = excluded.start_date_iso,
           renewal_date_iso = excluded.renewal_date_iso,
           cancelled_at_iso = '',
           updated_at_iso = excluded.updated_at_iso`
      )
      .run(
        subId,
        input.userId,
        input.moduleId,
        input.planCycle,
        input.amountInr,
        input.provider,
        input.orderId,
        input.paymentId,
        startIso,
        renewalIso,
        startIso,
        startIso
      );

    return this.getSubscription(input.userId, input.moduleId)!;
  }

  cancelSubscription(userId: string, moduleId: PaidModuleId): ModuleSubscriptionRow | null {
    const existing = this.getSubscription(userId, moduleId);
    if (!existing) return null;
    const nowIso = new Date().toISOString();
    this.db
      .prepare(
        `UPDATE module_subscriptions
         SET status = 'cancelled', cancelled_at_iso = ?, updated_at_iso = ?
         WHERE user_id = ? AND module_id = ?`
      )
      .run(nowIso, nowIso, userId, moduleId);
    return this.getSubscription(userId, moduleId);
  }

  getSubscription(userId: string, moduleId: PaidModuleId): ModuleSubscriptionRow | null {
    const row = this.db
      .prepare('SELECT * FROM module_subscriptions WHERE user_id = ? AND module_id = ?')
      .get(userId, moduleId) as Record<string, unknown> | undefined;
    if (!row) return null;
    const renewalIso = String(row.renewal_date_iso || '');
    let status = String(row.status) as SubscriptionStatus;
    if (status === 'active' && renewalIso && Date.parse(renewalIso) < Date.now()) {
      status = 'expired';
      this.db
        .prepare("UPDATE module_subscriptions SET status = 'expired' WHERE id = ?")
        .run(String(row.id));
    }
    return {
      id: String(row.id),
      userId: String(row.user_id),
      moduleId: String(row.module_id) as PaidModuleId,
      planCycle: String(row.plan_cycle) as BillingCycle,
      status,
      amountInr: Number(row.amount_inr),
      currency: 'INR',
      provider: String(row.provider) as 'razorpay' | 'admin_grant',
      orderId: String(row.order_id || ''),
      paymentId: String(row.payment_id || ''),
      verifiedOnServer: Boolean(row.verified_on_server),
      startDateIso: String(row.start_date_iso),
      renewalDateIso: renewalIso,
      cancelledAtIso: String(row.cancelled_at_iso || ''),
      createdAtIso: String(row.created_at_iso),
      updatedAtIso: String(row.updated_at_iso),
    };
  }

  getUserSubscriptions(userId: string): ModuleSubscriptionRow[] {
    const res: ModuleSubscriptionRow[] = [];
    for (const mod of ['students', 'labs'] as const) {
      const sub = this.getSubscription(userId, mod);
      if (sub) res.push(sub);
    }
    return res;
  }

  recordLegalConsent(input: {
    userId: string;
    moduleId: PaidModuleId;
    age18Confirmed: boolean;
    termsAccepted: boolean;
    privacyAccepted: boolean;
    termsVersion: string;
    privacyVersion: string;
  }): LegalConsentRow {
    const id = `${input.moduleId}_${input.userId}`;
    const consentedAtIso = new Date().toISOString();
    this.db
      .prepare(
        `INSERT OR REPLACE INTO legal_consents
          (id, user_id, module_id, age18_confirmed, terms_accepted, privacy_accepted, terms_version, privacy_version, consented_at_iso)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        id,
        input.userId,
        input.moduleId,
        input.age18Confirmed ? 1 : 0,
        input.termsAccepted ? 1 : 0,
        input.privacyAccepted ? 1 : 0,
        input.termsVersion,
        input.privacyVersion,
        consentedAtIso
      );
    return {
      id,
      userId: input.userId,
      moduleId: input.moduleId,
      age18Confirmed: input.age18Confirmed,
      termsAccepted: input.termsAccepted,
      privacyAccepted: input.privacyAccepted,
      termsVersion: input.termsVersion,
      privacyVersion: input.privacyVersion,
      consentedAtIso,
    };
  }

  getUserConsents(userId: string): LegalConsentRow[] {
    const rows = this.db
      .prepare('SELECT * FROM legal_consents WHERE user_id = ?')
      .all(userId) as Array<Record<string, unknown>>;
    return rows.map((r) => ({
      id: String(r.id),
      userId: String(r.user_id),
      moduleId: String(r.module_id) as PaidModuleId,
      age18Confirmed: Boolean(r.age18_confirmed),
      termsAccepted: Boolean(r.terms_accepted),
      privacyAccepted: Boolean(r.privacy_accepted),
      termsVersion: String(r.terms_version),
      privacyVersion: String(r.privacy_version),
      consentedAtIso: String(r.consented_at_iso),
    }));
  }

  createPrivacyRequest(input: {
    userId: string;
    email: string;
    requestType: 'data_export' | 'account_deletion';
    reason: string;
  }): PrivacyRequestRow {
    const id = crypto.randomUUID();
    const createdAtIso = new Date().toISOString();
    this.db
      .prepare(
        `INSERT INTO privacy_requests
          (id, user_id, email, request_type, reason, status, created_at_iso)
         VALUES (?, ?, ?, ?, ?, 'Submitted', ?)`
      )
      .run(
        id,
        input.userId,
        input.email,
        input.requestType,
        input.reason.trim().slice(0, 400),
        createdAtIso
      );
    return {
      id,
      userId: input.userId,
      email: input.email,
      requestType: input.requestType,
      reason: input.reason.trim().slice(0, 400),
      status: 'Submitted',
      createdAtIso,
    };
  }

  listPrivacyRequests(userId: string): PrivacyRequestRow[] {
    const rows = this.db
      .prepare('SELECT * FROM privacy_requests WHERE user_id = ? ORDER BY created_at_iso DESC LIMIT 20')
      .all(userId) as Array<Record<string, unknown>>;
    return rows.map((r) => ({
      id: String(r.id),
      userId: String(r.user_id),
      email: String(r.email),
      requestType: String(r.request_type) as 'data_export' | 'account_deletion',
      reason: String(r.reason || ''),
      status: String(r.status) as 'Submitted' | 'Completed',
      createdAtIso: String(r.created_at_iso),
    }));
  }

  purgeUserRecords(userId: string): void {
    this.db.prepare('DELETE FROM module_subscriptions WHERE user_id = ?').run(userId);
    this.db.prepare('DELETE FROM payment_orders WHERE user_id = ?').run(userId);
    this.db.prepare('DELETE FROM legal_consents WHERE user_id = ?').run(userId);
  }
}

export function verifyRazorpaySignature(params: {
  orderId: string;
  paymentId: string;
  signature: string;
  keySecret: string;
}): boolean {
  const expected = crypto
    .createHmac('sha256', params.keySecret)
    .update(`${params.orderId}|${params.paymentId}`)
    .digest('hex');
  try {
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(params.signature));
  } catch {
    return false;
  }
}
