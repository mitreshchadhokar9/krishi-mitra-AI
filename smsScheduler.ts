import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

export type SupportedLang = 'en' | 'hi' | 'mr';

export type ReminderSmsStatus =
  | 'disabled'
  | 'scheduled'
  | 'sending'
  | 'retrying'
  | 'sent'
  | 'failed'
  | 'expired'
  | 'cancelled';

export interface SmsDeliveryLogRow {
  id: string;
  reminderId: string;
  farmerId: string;
  mobileNumber: string;
  language: SupportedLang;
  provider: string;
  messageText: string;
  status: 'sent' | 'failed' | 'retrying' | 'expired';
  httpStatus: number;
  providerResponse: string;
  providerMessageId: string;
  attemptNumber: number;
  errorMessage: string;
  attemptedAt: string;
}

export interface ServerReminderRow {
  id: string;
  farmerId: string;
  farmId: string;
  farmName: string;
  cropName: string;
  taskTitle: string;
  description: string;
  category: string;
  reminderDate: string;
  reminderTime: string;
  scheduledAtIst: string;
  scheduledAtMs: number;
  mobileNumber: string;
  smsEnabled: boolean;
  smsConsent: boolean;
  language: SupportedLang;
  smsStatus: ReminderSmsStatus;
  smsAttemptCount: number;
  smsLastError: string;
  smsProviderMessageId: string;
  smsSentAt: string;
  completed: boolean;
  cancelled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface FarmerSmsSettings {
  farmerId: string;
  farmerName: string;
  mobileNumber: string;
  mobileVerified: boolean;
  smsConsent: boolean;
  smsConsentAt: string;
  preferredLanguage: SupportedLang;
  updatedAt: string;
}

const IST_OFFSET_MS = (5 * 60 + 30) * 60 * 1000;
const REMINDER_EXPIRY_WINDOW_MS = 24 * 60 * 60 * 1000;
const MAX_RETRY_ATTEMPTS = 3;

export function normalizeIndianMobile(raw: string): string | null {
  const digits = (raw ?? '').replace(/\D/g, '');
  if (/^[6-9]\d{9}$/.test(digits)) {
    return `+91${digits}`;
  }
  if (/^91[6-9]\d{9}$/.test(digits)) {
    return `+${digits}`;
  }
  if (/^0[6-9]\d{9}$/.test(digits)) {
    return `+91${digits.slice(1)}`;
  }
  return null;
}

export function parseReminderTimeTo24h(timeStr: string): {
  hour: number;
  minute: number;
  normalized24: string;
  display12: string;
} {
  const cleaned = (timeStr ?? '').trim();
  const ampmMatch = cleaned.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  let hour = 8;
  let minute = 0;

  if (ampmMatch) {
    hour = Number(ampmMatch[1]);
    minute = Number(ampmMatch[2]);
    const period = ampmMatch[3].toUpperCase();
    if (period === 'PM' && hour < 12) hour += 12;
    if (period === 'AM' && hour === 12) hour = 0;
  } else {
    const match24 = cleaned.match(/^(\d{1,2}):(\d{2})$/);
    if (match24) {
      hour = Number(match24[1]);
      minute = Number(match24[2]);
    }
  }

  if (!Number.isInteger(hour) || hour < 0 || hour > 23) hour = 8;
  if (!Number.isInteger(minute) || minute < 0 || minute > 59) minute = 0;

  const normalized24 = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
  const period = hour >= 12 ? 'PM' : 'AM';
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  const display12 = `${String(h12).padStart(2, '0')}:${String(minute).padStart(2, '0')} ${period}`;
  return { hour, minute, normalized24, display12 };
}

export function istDateTimeToUtcMs(
  dateStr: string,
  timeStr: string
): { utcMs: number; scheduledAtIst: string; normalizedTime: string; displayTime: string } {
  const m = (dateStr ?? '').trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) {
    throw new Error('Invalid reminder date format. Expected YYYY-MM-DD.');
  }
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    throw new Error('Invalid calendar date for reminder.');
  }
  const parsedTime = parseReminderTimeTo24h(timeStr);
  const utcMs =
    Date.UTC(year, month - 1, day, parsedTime.hour, parsedTime.minute, 0, 0) - IST_OFFSET_MS;
  const scheduledAtIst = `${dateStr.trim()}T${parsedTime.normalized24}:00+05:30`;
  return {
    utcMs,
    scheduledAtIst,
    normalizedTime: parsedTime.normalized24,
    displayTime: parsedTime.display12,
  };
}

export function getNowIstParts(): { dateIso: string; time24: string; formatted: string } {
  const now = new Date();
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const parts = fmt.formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  const dateIso = `${get('year')}-${get('month')}-${get('day')}`;
  const time24 = `${get('hour')}:${get('minute')}`;
  return {
    dateIso,
    time24,
    formatted: `${dateIso} ${time24} IST`,
  };
}

export function buildReminderSmsText(params: {
  farmerName: string;
  farmName: string;
  cropName?: string;
  taskTitle: string;
  reminderTime: string;
  language: SupportedLang;
}): string {
  const farmer = (params.farmerName || 'Farmer').trim();
  const farm = (params.farmName || 'Farm').trim();
  const task = (params.taskTitle || 'Farm task').trim();
  const crop = (params.cropName || '').trim();
  const { display12 } = parseReminderTimeTo24h(params.reminderTime);

  if (params.language === 'hi') {
    const cropNote = crop ? ` (${crop})` : '';
    return `नमस्ते ${farmer}, आज आपके खेत ${farm} में ${task}${cropNote} का रिमाइंडर है (${display12} IST)। कृषि मित्र AI।`;
  }
  if (params.language === 'mr') {
    const cropNote = crop ? ` (${crop})` : '';
    return `नमस्कार ${farmer}, आज तुमच्या ${farm} शेतात ${task}${cropNote} ची आठवण आहे (${display12} IST). कृषी मित्र AI.`;
  }
  const cropNote = crop ? ` (${crop})` : '';
  return `Namaste ${farmer}, today you have a reminder for ${task}${cropNote} on your farm ${farm} (${display12} IST). Krishi Mitra AI.`;
}

export interface GatewaySendResult {
  ok: boolean;
  transient: boolean;
  provider: string;
  httpStatus: number;
  providerMessageId: string;
  providerResponse: string;
  errorMessage: string;
}

export function getSmsGatewayStatus(): {
  configured: boolean;
  provider: string;
  hasApiKey: boolean;
  hasSenderId: boolean;
  hasTemplateId: boolean;
  missingFields: string[];
} {
  const provider = (process.env.SMS_PROVIDER?.trim() || 'MSG91') as string;
  const providerLower = provider.toLowerCase();
  const apiKey = process.env.SMS_API_KEY?.trim() || '';
  const senderId = process.env.SMS_SENDER_ID?.trim() || '';
  const templateId = process.env.SMS_TEMPLATE_ID?.trim() || '';

  const missing: string[] = [];
  if (!apiKey || apiKey === 'MY_SMS_API_KEY') missing.push('SMS_API_KEY');
  if (providerLower !== 'fast2sms' && !senderId) missing.push('SMS_SENDER_ID');
  if (providerLower === 'msg91' && !templateId) missing.push('SMS_TEMPLATE_ID');

  return {
    configured: missing.length === 0,
    provider,
    hasApiKey: Boolean(apiKey && apiKey !== 'MY_SMS_API_KEY'),
    hasSenderId: Boolean(senderId),
    hasTemplateId: Boolean(templateId),
    missingFields: missing,
  };
}

export async function sendSmsViaGateway(params: {
  mobileNumber: string;
  messageText: string;
  language: SupportedLang;
  templateVars: {
    farmerName: string;
    farmName: string;
    taskTitle: string;
    cropName: string;
  };
}): Promise<GatewaySendResult> {
  const status = getSmsGatewayStatus();
  const providerLabel = status.provider || 'MSG91';
  const apiKey = process.env.SMS_API_KEY?.trim() || '';
  const senderId = process.env.SMS_SENDER_ID?.trim() || '';
  const templateId = process.env.SMS_TEMPLATE_ID?.trim() || '';

  if (!status.configured) {
    const errText = `SMS gateway is not fully configured in Settings > Secrets. Missing: ${status.missingFields.join(', ')}.`;
    return {
      ok: false,
      transient: false,
      provider: providerLabel,
      httpStatus: 503,
      providerMessageId: '',
      providerResponse: errText,
      errorMessage: errText,
    };
  }

  const normalized = normalizeIndianMobile(params.mobileNumber);
  if (!normalized) {
    const errText = `Invalid Indian mobile number format: "${params.mobileNumber}".`;
    return {
      ok: false,
      transient: false,
      provider: providerLabel,
      httpStatus: 400,
      providerMessageId: '',
      providerResponse: errText,
      errorMessage: errText,
    };
  }

  const digits10 = normalized.slice(3); // 10-digit Indian mobile without +91

  try {
    if (providerLabel.toLowerCase() === 'fast2sms') {
      const useDlt = Boolean(senderId && templateId);
      const bodyPayload = useDlt
        ? {
            route: 'dlt',
            sender_id: senderId,
            message: templateId,
            variables_values: `${params.templateVars.farmerName}|${params.templateVars.farmName}|${params.templateVars.taskTitle}|${params.templateVars.cropName || 'Crop'}`,
            flash: 0,
            numbers: digits10,
          }
        : {
            route: 'q',
            message: params.messageText,
            language: /[^\x20-\x7E]/.test(params.messageText) ? 'unicode' : 'english',
            flash: 0,
            numbers: digits10,
          };

      const resp = await fetch('https://www.fast2sms.com/dev/bulkV2', {
        method: 'POST',
        headers: {
          authorization: apiKey,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(bodyPayload),
        signal: AbortSignal.timeout(15000),
      });

      const raw = await resp.text();
      let parsed: { return?: boolean; request_id?: string; message?: string | string[] } = {};
      try {
        parsed = JSON.parse(raw) as {
          return?: boolean;
          request_id?: string;
          message?: string | string[];
        };
      } catch {
        parsed = {};
      }

      const isSuccess = resp.ok && parsed.return === true;
      const transient = resp.status === 429 || resp.status >= 500;
      const errMsgText = Array.isArray(parsed.message)
        ? parsed.message.join(', ')
        : parsed.message || `Fast2SMS API returned HTTP ${resp.status}.`;

      return {
        ok: isSuccess,
        transient: !isSuccess && transient,
        provider: 'Fast2SMS',
        httpStatus: resp.status,
        providerMessageId: isSuccess ? String(parsed.request_id || '') : '',
        providerResponse: raw.slice(0, 900),
        errorMessage: isSuccess ? '' : errMsgText,
      };
    }

    if (providerLabel.toLowerCase() === '2factor') {
      const url = `https://2factor.in/API/V1/${encodeURIComponent(apiKey)}/ADDON_SERVICES/SEND/TSMS`;
      const formBody = new URLSearchParams({
        From: senderId,
        To: digits10,
        Msg: params.messageText,
        ...(templateId ? { TemplateName: templateId } : {}),
        VAR1: params.templateVars.farmerName,
        VAR2: params.templateVars.farmName,
        VAR3: params.templateVars.taskTitle,
      });

      const resp = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Accept: 'application/json',
        },
        body: formBody.toString(),
        signal: AbortSignal.timeout(15000),
      });

      const raw = await resp.text();
      let parsed: { Status?: string; Details?: string } = {};
      try {
        parsed = JSON.parse(raw) as { Status?: string; Details?: string };
      } catch {
        parsed = {};
      }

      const isSuccess = resp.ok && String(parsed.Status || '').toLowerCase() === 'success';
      const transient = resp.status === 429 || resp.status >= 500;

      return {
        ok: isSuccess,
        transient: !isSuccess && transient,
        provider: '2Factor',
        httpStatus: resp.status,
        providerMessageId: isSuccess ? String(parsed.Details || '') : '',
        providerResponse: raw.slice(0, 900),
        errorMessage: isSuccess
          ? ''
          : parsed.Details || `2Factor API returned HTTP ${resp.status}.`,
      };
    }

    // Default: MSG91 Flow v5 DLT-compliant API
    const hasUnicode = /[^\x20-\x7E]/.test(params.messageText);
    const resp = await fetch('https://control.msg91.com/api/v5/flow', {
      method: 'POST',
      headers: {
        authkey: apiKey,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        template_id: templateId,
        sender: senderId,
        short_url: '0',
        ...(hasUnicode ? { unicode: 1 } : {}),
        recipients: [
          {
            mobiles: `91${digits10}`,
            var1: params.templateVars.farmerName,
            var2: params.templateVars.farmName,
            var3: params.templateVars.taskTitle,
            var4: params.templateVars.cropName || 'Crop',
            message: params.messageText,
          },
        ],
      }),
      signal: AbortSignal.timeout(15000),
    });

    const raw = await resp.text();
    let parsed: { type?: string; message?: string; request_id?: string } = {};
    try {
      parsed = JSON.parse(raw) as { type?: string; message?: string; request_id?: string };
    } catch {
      parsed = {};
    }

    const isSuccess = resp.ok && String(parsed.type || '').toLowerCase() === 'success';
    const transient = resp.status === 429 || resp.status >= 500;

    return {
      ok: isSuccess,
      transient: !isSuccess && transient,
      provider: 'MSG91',
      httpStatus: resp.status,
      providerMessageId: isSuccess ? String(parsed.request_id || parsed.message || '') : '',
      providerResponse: raw.slice(0, 900),
      errorMessage: isSuccess
        ? ''
        : parsed.message || `MSG91 API returned HTTP ${resp.status}.`,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return {
      ok: false,
      transient: true,
      provider: providerLabel,
      httpStatus: 502,
      providerMessageId: '',
      providerResponse: msg.slice(0, 900),
      errorMessage: `Network failure reaching ${providerLabel}: ${msg}`,
    };
  }
}

export class SmsSchedulerStore {
  private db: DatabaseSync;
  private processing = false;
  private timer: NodeJS.Timeout | null = null;

  constructor(dbFilePath?: string) {
    const targetPath = dbFilePath ?? path.join(process.env.VERCEL ? '/tmp' : process.cwd(), 'data', 'sms_scheduler.db');
    fs.mkdirSync(path.dirname(targetPath), { recursive: true });
    this.db = new DatabaseSync(targetPath);
    this.db.exec('PRAGMA journal_mode = WAL;');
    this.db.exec('PRAGMA busy_timeout = 5000;');
    this.initTables();
  }

  private initTables(): void {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS farmer_sms_settings (
        farmer_id TEXT PRIMARY KEY,
        farmer_name TEXT NOT NULL DEFAULT '',
        mobile_number TEXT NOT NULL DEFAULT '',
        mobile_verified INTEGER NOT NULL DEFAULT 0,
        sms_consent INTEGER NOT NULL DEFAULT 0,
        sms_consent_at TEXT NOT NULL DEFAULT '',
        preferred_language TEXT NOT NULL DEFAULT 'en',
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS mobile_otp_verifications (
        farmer_id TEXT PRIMARY KEY,
        pending_mobile TEXT NOT NULL,
        otp_hash TEXT NOT NULL,
        salt TEXT NOT NULL,
        expires_at_ms INTEGER NOT NULL,
        attempts INTEGER NOT NULL DEFAULT 0,
        request_count INTEGER NOT NULL DEFAULT 1,
        window_start_ms INTEGER NOT NULL
      );

      CREATE TABLE IF NOT EXISTS farm_reminders (
        id TEXT PRIMARY KEY,
        farmer_id TEXT NOT NULL,
        farm_id TEXT NOT NULL,
        farm_name TEXT NOT NULL,
        crop_name TEXT NOT NULL DEFAULT '',
        task_title TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        category TEXT NOT NULL,
        reminder_date TEXT NOT NULL,
        reminder_time TEXT NOT NULL,
        scheduled_at_ist TEXT NOT NULL,
        scheduled_at_ms INTEGER NOT NULL,
        next_attempt_at_ms INTEGER NOT NULL,
        mobile_number TEXT NOT NULL DEFAULT '',
        sms_enabled INTEGER NOT NULL DEFAULT 1,
        sms_consent INTEGER NOT NULL DEFAULT 0,
        language TEXT NOT NULL DEFAULT 'en',
        sms_status TEXT NOT NULL DEFAULT 'scheduled',
        sms_attempt_count INTEGER NOT NULL DEFAULT 0,
        sms_last_error TEXT NOT NULL DEFAULT '',
        sms_provider_message_id TEXT NOT NULL DEFAULT '',
        sms_sent_at TEXT NOT NULL DEFAULT '',
        lock_token TEXT DEFAULT NULL,
        completed INTEGER NOT NULL DEFAULT 0,
        cancelled INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_farm_reminders_due
        ON farm_reminders (sms_status, next_attempt_at_ms);

      CREATE INDEX IF NOT EXISTS idx_farm_reminders_farmer
        ON farm_reminders (farmer_id, reminder_date);

      CREATE TABLE IF NOT EXISTS sms_delivery_logs (
        id TEXT PRIMARY KEY,
        reminder_id TEXT NOT NULL,
        farmer_id TEXT NOT NULL,
        mobile_number TEXT NOT NULL,
        language TEXT NOT NULL,
        provider TEXT NOT NULL,
        message_text TEXT NOT NULL,
        status TEXT NOT NULL,
        http_status INTEGER NOT NULL,
        provider_response TEXT NOT NULL DEFAULT '',
        provider_message_id TEXT NOT NULL DEFAULT '',
        attempt_number INTEGER NOT NULL,
        error_message TEXT NOT NULL DEFAULT '',
        attempted_at TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_sms_logs_farmer
        ON sms_delivery_logs (farmer_id, attempted_at DESC);
    `);
  }

  getFarmerSettings(farmerId: string): FarmerSmsSettings | null {
    const row = this.db
      .prepare('SELECT * FROM farmer_sms_settings WHERE farmer_id = ?')
      .get(farmerId) as Record<string, unknown> | undefined;
    if (!row) return null;
    return {
      farmerId: String(row.farmer_id),
      farmerName: String(row.farmer_name || ''),
      mobileNumber: String(row.mobile_number || ''),
      mobileVerified: Boolean(row.mobile_verified),
      smsConsent: Boolean(row.sms_consent),
      smsConsentAt: String(row.sms_consent_at || ''),
      preferredLanguage: (String(row.preferred_language || 'en') as SupportedLang),
      updatedAt: String(row.updated_at),
    };
  }

  syncFarmerSettings(input: {
    farmerId: string;
    farmerName: string;
    mobileNumber?: string;
    smsConsent?: boolean;
    preferredLanguage: SupportedLang;
  }): { ok: true; settings: FarmerSmsSettings } | { ok: false; errorCode: string; error: string } {
    const existing = this.getFarmerSettings(input.farmerId);
    const nowIso = new Date().toISOString();

    let nextMobile = existing?.mobileNumber ?? '';
    let nextVerified = existing?.mobileVerified ?? false;

    if (input.mobileNumber !== undefined) {
      const trimmed = input.mobileNumber.trim();
      if (trimmed) {
        const normalized = normalizeIndianMobile(trimmed);
        if (!normalized) {
          return {
            ok: false,
            errorCode: 'INVALID_MOBILE',
            error: 'Please enter a valid 10-digit Indian mobile number (with or without +91).',
          };
        }
        if (existing && existing.mobileNumber && existing.mobileNumber !== normalized) {
          const gatewayReady = getSmsGatewayStatus().configured;
          if (existing.mobileVerified && gatewayReady) {
            return {
              ok: false,
              errorCode: 'MOBILE_VERIFICATION_REQUIRED',
              error:
                'Changing your verified mobile number requires OTP verification first. Use "Send OTP" next to the Mobile Number field.',
            };
          }
          nextVerified = false;
        }
        nextMobile = normalized;
      }
    }

    const nextConsent =
      input.smsConsent !== undefined ? Boolean(input.smsConsent) : (existing?.smsConsent ?? false);
    const nextConsentAt =
      nextConsent && (!existing || !existing.smsConsent)
        ? nowIso
        : (existing?.smsConsentAt ?? '');

    this.db
      .prepare(
        `INSERT INTO farmer_sms_settings
          (farmer_id, farmer_name, mobile_number, mobile_verified, sms_consent, sms_consent_at, preferred_language, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(farmer_id) DO UPDATE SET
           farmer_name = excluded.farmer_name,
           mobile_number = excluded.mobile_number,
           mobile_verified = excluded.mobile_verified,
           sms_consent = excluded.sms_consent,
           sms_consent_at = excluded.sms_consent_at,
           preferred_language = excluded.preferred_language,
           updated_at = excluded.updated_at`
      )
      .run(
        input.farmerId,
        input.farmerName.trim() || 'Farmer',
        nextMobile,
        nextVerified ? 1 : 0,
        nextConsent ? 1 : 0,
        nextConsentAt,
        input.preferredLanguage,
        nowIso
      );

    return { ok: true, settings: this.getFarmerSettings(input.farmerId)! };
  }

  async requestMobileOtp(params: {
    farmerId: string;
    farmerName: string;
    newMobileNumber: string;
    language: SupportedLang;
  }): Promise<{ ok: true; maskedMobile: string } | { ok: false; status: number; errorCode: string; error: string }> {
    const normalized = normalizeIndianMobile(params.newMobileNumber);
    if (!normalized) {
      return {
        ok: false,
        status: 400,
        errorCode: 'INVALID_MOBILE',
        error: 'Enter a valid 10-digit Indian mobile number (+91XXXXXXXXXX).',
      };
    }

    const nowMs = Date.now();
    const existingOtp = this.db
      .prepare('SELECT request_count, window_start_ms FROM mobile_otp_verifications WHERE farmer_id = ?')
      .get(params.farmerId) as { request_count: number; window_start_ms: number } | undefined;

    let requestCount = 1;
    let windowStartMs = nowMs;
    if (existingOtp && nowMs - existingOtp.window_start_ms < 15 * 60 * 1000) {
      if (existingOtp.request_count >= 3) {
        return {
          ok: false,
          status: 429,
          errorCode: 'OTP_RATE_LIMITED',
          error: 'Too many OTP requests. Please wait 15 minutes before requesting another OTP.',
        };
      }
      requestCount = existingOtp.request_count + 1;
      windowStartMs = existingOtp.window_start_ms;
    }

    const otpCode = String(crypto.randomInt(100000, 1000000));
    const salt = crypto.randomBytes(16).toString('hex');
    const otpHash = crypto.scryptSync(otpCode, salt, 32).toString('hex');
    const expiresAtMs = nowMs + 10 * 60 * 1000;

    const otpMsg =
      params.language === 'hi'
        ? `आपका कृषि मित्र AI मोबाइल सत्यापन OTP ${otpCode} है। यह 10 मिनट तक मान्य है।`
        : params.language === 'mr'
        ? `तुमचा कृषी मित्र AI मोबाईल पडताळणी OTP ${otpCode} आहे. हा १० मिनिटांसाठी वैध आहे.`
        : `Your Krishi Mitra AI mobile verification OTP is ${otpCode}. Valid for 10 minutes.`;

    const sendRes = await sendSmsViaGateway({
      mobileNumber: normalized,
      messageText: otpMsg,
      language: params.language,
      templateVars: {
        farmerName: params.farmerName || 'Farmer',
        farmName: 'Krishi Mitra AI',
        taskTitle: `OTP ${otpCode}`,
        cropName: 'Verification',
      },
    });

    if (!sendRes.ok) {
      return {
        ok: false,
        status: sendRes.httpStatus || 502,
        errorCode: sendRes.httpStatus === 503 ? 'SMS_NOT_CONFIGURED' : 'OTP_SEND_FAILED',
        error: sendRes.errorMessage,
      };
    }

    this.db
      .prepare(
        `INSERT INTO mobile_otp_verifications
          (farmer_id, pending_mobile, otp_hash, salt, expires_at_ms, attempts, request_count, window_start_ms)
         VALUES (?, ?, ?, ?, ?, 0, ?, ?)
         ON CONFLICT(farmer_id) DO UPDATE SET
           pending_mobile = excluded.pending_mobile,
           otp_hash = excluded.otp_hash,
           salt = excluded.salt,
           expires_at_ms = excluded.expires_at_ms,
           attempts = 0,
           request_count = excluded.request_count,
           window_start_ms = excluded.window_start_ms`
      )
      .run(params.farmerId, normalized, otpHash, salt, expiresAtMs, requestCount, windowStartMs);

    return {
      ok: true,
      maskedMobile: `${normalized.slice(0, 5)}*****${normalized.slice(-2)}`,
    };
  }

  verifyMobileOtp(params: {
    farmerId: string;
    otpCode: string;
  }): { ok: true; mobileNumber: string } | { ok: false; status: number; errorCode: string; error: string } {
    const row = this.db
      .prepare('SELECT * FROM mobile_otp_verifications WHERE farmer_id = ?')
      .get(params.farmerId) as Record<string, unknown> | undefined;

    if (!row) {
      return {
        ok: false,
        status: 400,
        errorCode: 'OTP_NOT_FOUND',
        error: 'No pending OTP found. Please request a new OTP first.',
      };
    }

    const attempts = Number(row.attempts || 0);
    if (attempts >= 5) {
      return {
        ok: false,
        status: 429,
        errorCode: 'OTP_LOCKED',
        error: 'Maximum verification attempts reached. Request a new OTP.',
      };
    }

    if (Date.now() > Number(row.expires_at_ms)) {
      this.db.prepare('DELETE FROM mobile_otp_verifications WHERE farmer_id = ?').run(params.farmerId);
      return {
        ok: false,
        status: 400,
        errorCode: 'OTP_EXPIRED',
        error: 'OTP has expired. Please request a new OTP.',
      };
    }

    const derived = crypto.scryptSync(params.otpCode.trim(), String(row.salt), 32);
    const expected = Buffer.from(String(row.otp_hash), 'hex');
    const matched = derived.length === expected.length && crypto.timingSafeEqual(derived, expected);

    if (!matched) {
      this.db
        .prepare('UPDATE mobile_otp_verifications SET attempts = attempts + 1 WHERE farmer_id = ?')
        .run(params.farmerId);
      return {
        ok: false,
        status: 400,
        errorCode: 'OTP_INVALID',
        error: 'Invalid OTP code. Please check and try again.',
      };
    }

    const verifiedMobile = String(row.pending_mobile);
    const nowIso = new Date().toISOString();

    this.db.exec('BEGIN IMMEDIATE;');
    try {
      this.db.prepare('DELETE FROM mobile_otp_verifications WHERE farmer_id = ?').run(params.farmerId);
      this.db
        .prepare(
          `INSERT INTO farmer_sms_settings
            (farmer_id, farmer_name, mobile_number, mobile_verified, sms_consent, sms_consent_at, preferred_language, updated_at)
           VALUES (?, 'Farmer', ?, 1, 0, '', 'en', ?)
           ON CONFLICT(farmer_id) DO UPDATE SET
             mobile_number = excluded.mobile_number,
             mobile_verified = 1,
             updated_at = excluded.updated_at`
        )
        .run(params.farmerId, verifiedMobile, nowIso);
      this.db.exec('COMMIT;');
    } catch (e) {
      this.db.exec('ROLLBACK;');
      throw e;
    }

    return { ok: true, mobileNumber: verifiedMobile };
  }

  upsertReminder(input: {
    id: string;
    farmerId: string;
    farmId: string;
    farmName: string;
    cropName: string;
    taskTitle: string;
    description: string;
    category: string;
    reminderDate: string;
    reminderTime: string;
    smsEnabled: boolean;
    smsConsent: boolean;
    language: SupportedLang;
    completed: boolean;
    cancelled: boolean;
  }): { ok: true; reminder: ServerReminderRow } | { ok: false; status: number; error: string } {
    const settings = this.getFarmerSettings(input.farmerId);
    // Server strictly enforces registered farmer mobile number (never accepts arbitrary numbers)
    const boundMobile = settings?.mobileNumber || '';
    const effectiveConsent = Boolean(input.smsConsent && settings?.smsConsent);

    if (input.smsEnabled) {
      if (!boundMobile) {
        return {
          ok: false,
          status: 400,
          error: 'No registered mobile number found in your Farmer Profile. Save your mobile number first.',
        };
      }
      if (!effectiveConsent) {
        return {
          ok: false,
          status: 400,
          error: 'Explicit SMS consent is required before scheduling automated SMS reminders.',
        };
      }
    }

    let istParsed: ReturnType<typeof istDateTimeToUtcMs>;
    try {
      istParsed = istDateTimeToUtcMs(input.reminderDate, input.reminderTime);
    } catch (e) {
      return {
        ok: false,
        status: 400,
        error: e instanceof Error ? e.message : 'Invalid reminder schedule date/time.',
      };
    }

    const existing = this.getReminderById(input.id, input.farmerId);
    const nowIso = new Date().toISOString();
    const nowMs = Date.now();

    const scheduleChanged =
      !existing ||
      existing.reminderDate !== input.reminderDate ||
      existing.reminderTime !== istParsed.normalizedTime;

    let smsStatus: ReminderSmsStatus = 'disabled';
    let smsSentAt = existing?.smsSentAt ?? '';
    let smsAttemptCount = existing?.smsAttemptCount ?? 0;
    let smsLastError = existing?.smsLastError ?? '';
    let smsProviderMessageId = existing?.smsProviderMessageId ?? '';

    if (input.cancelled) {
      smsStatus = 'cancelled';
    } else if (!input.smsEnabled || input.completed) {
      smsStatus = existing?.smsStatus === 'sent' ? 'sent' : 'disabled';
    } else if (existing?.smsStatus === 'sent' && !scheduleChanged) {
      // Preserve sent status to strictly prevent duplicate SMS
      smsStatus = 'sent';
    } else if (nowMs - istParsed.utcMs > REMINDER_EXPIRY_WINDOW_MS) {
      smsStatus = 'expired';
      smsLastError = 'Reminder date/time is more than 24 hours past due (Asia/Kolkata).';
    } else {
      smsStatus = 'scheduled';
      if (scheduleChanged) {
        smsSentAt = '';
        smsAttemptCount = 0;
        smsLastError = '';
        smsProviderMessageId = '';
      }
    }

    this.db
      .prepare(
        `INSERT INTO farm_reminders (
          id, farmer_id, farm_id, farm_name, crop_name, task_title, description, category,
          reminder_date, reminder_time, scheduled_at_ist, scheduled_at_ms, next_attempt_at_ms,
          mobile_number, sms_enabled, sms_consent, language, sms_status, sms_attempt_count,
          sms_last_error, sms_provider_message_id, sms_sent_at, lock_token, completed, cancelled,
          created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
          farm_id = excluded.farm_id,
          farm_name = excluded.farm_name,
          crop_name = excluded.crop_name,
          task_title = excluded.task_title,
          description = excluded.description,
          category = excluded.category,
          reminder_date = excluded.reminder_date,
          reminder_time = excluded.reminder_time,
          scheduled_at_ist = excluded.scheduled_at_ist,
          scheduled_at_ms = excluded.scheduled_at_ms,
          next_attempt_at_ms = excluded.next_attempt_at_ms,
          mobile_number = excluded.mobile_number,
          sms_enabled = excluded.sms_enabled,
          sms_consent = excluded.sms_consent,
          language = excluded.language,
          sms_status = excluded.sms_status,
          sms_attempt_count = excluded.sms_attempt_count,
          sms_last_error = excluded.sms_last_error,
          sms_provider_message_id = excluded.sms_provider_message_id,
          sms_sent_at = excluded.sms_sent_at,
          lock_token = NULL,
          completed = excluded.completed,
          cancelled = excluded.cancelled,
          updated_at = excluded.updated_at
        WHERE farm_reminders.farmer_id = excluded.farmer_id`
      )
      .run(
        input.id,
        input.farmerId,
        input.farmId,
        input.farmName,
        input.cropName,
        input.taskTitle,
        input.description,
        input.category,
        input.reminderDate,
        istParsed.normalizedTime,
        istParsed.scheduledAtIst,
        istParsed.utcMs,
        istParsed.utcMs,
        boundMobile,
        input.smsEnabled ? 1 : 0,
        effectiveConsent ? 1 : 0,
        input.language,
        smsStatus,
        smsAttemptCount,
        smsLastError,
        smsProviderMessageId,
        smsSentAt,
        input.completed ? 1 : 0,
        input.cancelled ? 1 : 0,
        existing?.createdAt ?? nowIso,
        nowIso
      );

    return { ok: true, reminder: this.getReminderById(input.id, input.farmerId)! };
  }

  getReminderById(id: string, farmerId: string): ServerReminderRow | null {
    const row = this.db
      .prepare('SELECT * FROM farm_reminders WHERE id = ? AND farmer_id = ?')
      .get(id, farmerId) as Record<string, unknown> | undefined;
    return row ? this.mapReminderRow(row) : null;
  }

  listReminders(farmerId: string): ServerReminderRow[] {
    const rows = this.db
      .prepare('SELECT * FROM farm_reminders WHERE farmer_id = ? ORDER BY scheduled_at_ms ASC LIMIT 100')
      .all(farmerId) as Record<string, unknown>[];
    return rows.map((r) => this.mapReminderRow(r));
  }

  listDeliveryLogs(farmerId: string): SmsDeliveryLogRow[] {
    const rows = this.db
      .prepare('SELECT * FROM sms_delivery_logs WHERE farmer_id = ? ORDER BY attempted_at DESC LIMIT 60')
      .all(farmerId) as Record<string, unknown>[];
    return rows.map((r) => ({
      id: String(r.id),
      reminderId: String(r.reminder_id),
      farmerId: String(r.farmer_id),
      mobileNumber: String(r.mobile_number),
      language: String(r.language) as SupportedLang,
      provider: String(r.provider),
      messageText: String(r.message_text),
      status: String(r.status) as SmsDeliveryLogRow['status'],
      httpStatus: Number(r.http_status),
      providerResponse: String(r.provider_response || ''),
      providerMessageId: String(r.provider_message_id || ''),
      attemptNumber: Number(r.attempt_number),
      errorMessage: String(r.error_message || ''),
      attemptedAt: String(r.attempted_at),
    }));
  }

  deleteReminder(id: string, farmerId: string): void {
    this.db.prepare('DELETE FROM farm_reminders WHERE id = ? AND farmer_id = ?').run(id, farmerId);
  }

  private mapReminderRow(r: Record<string, unknown>): ServerReminderRow {
    return {
      id: String(r.id),
      farmerId: String(r.farmer_id),
      farmId: String(r.farm_id),
      farmName: String(r.farm_name),
      cropName: String(r.crop_name || ''),
      taskTitle: String(r.task_title),
      description: String(r.description || ''),
      category: String(r.category),
      reminderDate: String(r.reminder_date),
      reminderTime: String(r.reminder_time),
      scheduledAtIst: String(r.scheduled_at_ist),
      scheduledAtMs: Number(r.scheduled_at_ms),
      mobileNumber: String(r.mobile_number || ''),
      smsEnabled: Boolean(r.sms_enabled),
      smsConsent: Boolean(r.sms_consent),
      language: String(r.language || 'en') as SupportedLang,
      smsStatus: String(r.sms_status) as ReminderSmsStatus,
      smsAttemptCount: Number(r.sms_attempt_count || 0),
      smsLastError: String(r.sms_last_error || ''),
      smsProviderMessageId: String(r.sms_provider_message_id || ''),
      smsSentAt: String(r.sms_sent_at || ''),
      completed: Boolean(r.completed),
      cancelled: Boolean(r.cancelled),
      createdAt: String(r.created_at),
      updatedAt: String(r.updated_at),
    };
  }

  private recordDeliveryLog(log: SmsDeliveryLogRow): void {
    this.db
      .prepare(
        `INSERT INTO sms_delivery_logs (
          id, reminder_id, farmer_id, mobile_number, language, provider, message_text,
          status, http_status, provider_response, provider_message_id, attempt_number,
          error_message, attempted_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        log.id,
        log.reminderId,
        log.farmerId,
        log.mobileNumber,
        log.language,
        log.provider,
        log.messageText,
        log.status,
        log.httpStatus,
        log.providerResponse,
        log.providerMessageId,
        log.attemptNumber,
        log.errorMessage,
        log.attemptedAt
      );
  }

  async sendRegisteredTestSms(params: {
    farmerId: string;
    reminderId?: string;
    language: SupportedLang;
    farmName?: string;
    cropName?: string;
    taskTitle?: string;
  }): Promise<{ ok: boolean; log: SmsDeliveryLogRow }> {
    const settings = this.getFarmerSettings(params.farmerId);
    if (!settings || !settings.mobileNumber) {
      throw new Error('No registered mobile number found for your farmer profile.');
    }
    if (!settings.smsConsent) {
      throw new Error('Please enable SMS consent before sending a test reminder SMS.');
    }

    const { time24 } = getNowIstParts();
    const messageText = buildReminderSmsText({
      farmerName: settings.farmerName || 'Farmer',
      farmName: params.farmName || 'Demo Farm',
      cropName: params.cropName || '',
      taskTitle: params.taskTitle || 'Scheduled Farm Activity Test',
      reminderTime: time24,
      language: params.language,
    });

    const gatewayRes = await sendSmsViaGateway({
      mobileNumber: settings.mobileNumber,
      messageText,
      language: params.language,
      templateVars: {
        farmerName: settings.farmerName || 'Farmer',
        farmName: params.farmName || 'Demo Farm',
        taskTitle: params.taskTitle || 'Scheduled Farm Activity Test',
        cropName: params.cropName || '',
      },
    });

    const log: SmsDeliveryLogRow = {
      id: `log-${crypto.randomUUID()}`,
      reminderId: params.reminderId || `test-${Date.now()}`,
      farmerId: params.farmerId,
      mobileNumber: settings.mobileNumber,
      language: params.language,
      provider: gatewayRes.provider,
      messageText,
      status: gatewayRes.ok ? 'sent' : 'failed',
      httpStatus: gatewayRes.httpStatus,
      providerResponse: gatewayRes.providerResponse,
      providerMessageId: gatewayRes.providerMessageId,
      attemptNumber: 1,
      errorMessage: gatewayRes.errorMessage,
      attemptedAt: new Date().toISOString(),
    };

    this.recordDeliveryLog(log);
    return { ok: gatewayRes.ok, log };
  }

  async processDueReminders(nowMsOverride?: number): Promise<{
    expired: number;
    dispatched: number;
    sent: number;
    retrying: number;
    failed: number;
  }> {
    if (this.processing) {
      return { expired: 0, dispatched: 0, sent: 0, retrying: 0, failed: 0 };
    }
    this.processing = true;
    const stats = { expired: 0, dispatched: 0, sent: 0, retrying: 0, failed: 0 };

    try {
      const nowMs = nowMsOverride ?? Date.now();
      const nowIso = new Date(nowMs).toISOString();

      // 1. Mark missed/expired reminders (>24h past scheduled Asia/Kolkata timestamp)
      const expiredCandidates = this.db
        .prepare(
          `SELECT * FROM farm_reminders
           WHERE sms_enabled = 1 AND completed = 0 AND cancelled = 0 AND sms_sent_at = ''
             AND sms_status IN ('scheduled', 'retrying')
             AND ? - scheduled_at_ms > ?`
        )
        .all(nowMs, REMINDER_EXPIRY_WINDOW_MS) as Record<string, unknown>[];

      for (const raw of expiredCandidates) {
        const rem = this.mapReminderRow(raw);
        const settings = this.getFarmerSettings(rem.farmerId);
        const msgText = buildReminderSmsText({
          farmerName: settings?.farmerName || 'Farmer',
          farmName: rem.farmName,
          cropName: rem.cropName,
          taskTitle: rem.taskTitle,
          reminderTime: rem.reminderTime,
          language: rem.language,
        });
        const errMsg = 'Reminder window expired (>24 hours past scheduled Asia/Kolkata time).';
        const upd = this.db
          .prepare(
            `UPDATE farm_reminders
             SET sms_status = 'expired', sms_last_error = ?, lock_token = NULL, updated_at = ?
             WHERE id = ? AND sms_status IN ('scheduled', 'retrying') AND sms_sent_at = ''`
          )
          .run(errMsg, nowIso, rem.id);
        if (upd.changes === 1) {
          stats.expired += 1;
          this.recordDeliveryLog({
            id: `log-${crypto.randomUUID()}`,
            reminderId: rem.id,
            farmerId: rem.farmerId,
            mobileNumber: rem.mobileNumber || settings?.mobileNumber || 'unregistered',
            language: rem.language,
            provider: process.env.SMS_PROVIDER?.trim() || 'MSG91',
            messageText: msgText,
            status: 'expired',
            httpStatus: 410,
            providerResponse: errMsg,
            providerMessageId: '',
            attemptNumber: rem.smsAttemptCount + 1,
            errorMessage: errMsg,
            attemptedAt: nowIso,
          });
        }
      }

      // 2. Fetch due reminders
      const dueRows = this.db
        .prepare(
          `SELECT id FROM farm_reminders
           WHERE sms_enabled = 1 AND sms_consent = 1 AND completed = 0 AND cancelled = 0
             AND sms_sent_at = '' AND sms_status IN ('scheduled', 'retrying')
             AND lock_token IS NULL AND next_attempt_at_ms <= ?
           ORDER BY next_attempt_at_ms ASC LIMIT 25`
        )
        .all(nowMs) as Array<{ id: string }>;

      for (const { id } of dueRows) {
        const lockToken = crypto.randomUUID();
        let claimed: ServerReminderRow | null = null;

        // Atomic duplicate-prevention claim
        this.db.exec('BEGIN IMMEDIATE;');
        try {
          const upd = this.db
            .prepare(
              `UPDATE farm_reminders
               SET lock_token = ?, sms_status = 'sending', updated_at = ?
               WHERE id = ? AND sms_status IN ('scheduled', 'retrying')
                 AND sms_sent_at = '' AND lock_token IS NULL`
            )
            .run(lockToken, nowIso, id);
          if (upd.changes === 1) {
            const raw = this.db
              .prepare('SELECT * FROM farm_reminders WHERE id = ?')
              .get(id) as Record<string, unknown> | undefined;
            if (raw) claimed = this.mapReminderRow(raw);
          }
          this.db.exec('COMMIT;');
        } catch (err) {
          this.db.exec('ROLLBACK;');
          throw err;
        }

        if (!claimed) continue;
        stats.dispatched += 1;

        const settings = this.getFarmerSettings(claimed.farmerId);
        const targetMobile = settings?.mobileNumber || claimed.mobileNumber;
        const attemptNum = claimed.smsAttemptCount + 1;

        const messageText = buildReminderSmsText({
          farmerName: settings?.farmerName || 'Farmer',
          farmName: claimed.farmName,
          cropName: claimed.cropName,
          taskTitle: claimed.taskTitle,
          reminderTime: claimed.reminderTime,
          language: claimed.language,
        });

        const gatewayRes = await sendSmsViaGateway({
          mobileNumber: targetMobile,
          messageText,
          language: claimed.language,
          templateVars: {
            farmerName: settings?.farmerName || 'Farmer',
            farmName: claimed.farmName,
            taskTitle: claimed.taskTitle,
            cropName: claimed.cropName,
          },
        });

        const attemptIso = new Date().toISOString();

        if (gatewayRes.ok) {
          stats.sent += 1;
          this.db
            .prepare(
              `UPDATE farm_reminders
               SET sms_status = 'sent', sms_sent_at = ?, sms_attempt_count = ?,
                   sms_provider_message_id = ?, sms_last_error = '', lock_token = NULL, updated_at = ?
               WHERE id = ? AND lock_token = ?`
            )
            .run(
              attemptIso,
              attemptNum,
              gatewayRes.providerMessageId,
              attemptIso,
              claimed.id,
              lockToken
            );

          this.recordDeliveryLog({
            id: `log-${crypto.randomUUID()}`,
            reminderId: claimed.id,
            farmerId: claimed.farmerId,
            mobileNumber: targetMobile,
            language: claimed.language,
            provider: gatewayRes.provider,
            messageText,
            status: 'sent',
            httpStatus: gatewayRes.httpStatus,
            providerResponse: gatewayRes.providerResponse,
            providerMessageId: gatewayRes.providerMessageId,
            attemptNumber: attemptNum,
            errorMessage: '',
            attemptedAt: attemptIso,
          });
        } else if (gatewayRes.transient && attemptNum < MAX_RETRY_ATTEMPTS) {
          stats.retrying += 1;
          const retryDelayMs = attemptNum * 2 * 60 * 1000;
          this.db
            .prepare(
              `UPDATE farm_reminders
               SET sms_status = 'retrying', sms_attempt_count = ?, next_attempt_at_ms = ?,
                   sms_last_error = ?, lock_token = NULL, updated_at = ?
               WHERE id = ? AND lock_token = ?`
            )
            .run(
              attemptNum,
              Date.now() + retryDelayMs,
              gatewayRes.errorMessage.slice(0, 400),
              attemptIso,
              claimed.id,
              lockToken
            );

          this.recordDeliveryLog({
            id: `log-${crypto.randomUUID()}`,
            reminderId: claimed.id,
            farmerId: claimed.farmerId,
            mobileNumber: targetMobile,
            language: claimed.language,
            provider: gatewayRes.provider,
            messageText,
            status: 'retrying',
            httpStatus: gatewayRes.httpStatus,
            providerResponse: gatewayRes.providerResponse,
            providerMessageId: '',
            attemptNumber: attemptNum,
            errorMessage: gatewayRes.errorMessage.slice(0, 400),
            attemptedAt: attemptIso,
          });
        } else {
          stats.failed += 1;
          this.db
            .prepare(
              `UPDATE farm_reminders
               SET sms_status = 'failed', sms_attempt_count = ?, sms_last_error = ?,
                   lock_token = NULL, updated_at = ?
               WHERE id = ? AND lock_token = ?`
            )
            .run(
              attemptNum,
              gatewayRes.errorMessage.slice(0, 400),
              attemptIso,
              claimed.id,
              lockToken
            );

          this.recordDeliveryLog({
            id: `log-${crypto.randomUUID()}`,
            reminderId: claimed.id,
            farmerId: claimed.farmerId,
            mobileNumber: targetMobile,
            language: claimed.language,
            provider: gatewayRes.provider,
            messageText,
            status: 'failed',
            httpStatus: gatewayRes.httpStatus,
            providerResponse: gatewayRes.providerResponse,
            providerMessageId: '',
            attemptNumber: attemptNum,
            errorMessage: gatewayRes.errorMessage.slice(0, 400),
            attemptedAt: attemptIso,
          });
        }
      }

      return stats;
    } finally {
      this.processing = false;
    }
  }

  startScheduler(intervalMs = 30000): void {
    if (this.timer) return;
    setTimeout(() => {
      this.processDueReminders().catch((err) => {
        console.error('Initial SMS scheduler pass error:', err);
      });
    }, 3000);
    this.timer = setInterval(() => {
      this.processDueReminders().catch((err) => {
        console.error('SMS scheduler interval error:', err);
      });
    }, intervalMs);
  }

  stopScheduler(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }
}
