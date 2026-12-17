import 'dotenv/config';
import crypto from 'node:crypto';
import express, { type NextFunction, type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { initializeApp, getApps, getApp } from 'firebase-admin/app';
import { getAuth, type DecodedIdToken } from 'firebase-admin/auth';
import { GoogleGenAI } from '@google/genai';
import firebaseConfig from './firebase-applet-config.json' with { type: 'json' };
import {
  SmsSchedulerStore,
  getNowIstParts,
  getSmsGatewayStatus,
  istDateTimeToUtcMs,
  type SupportedLang,
} from './smsScheduler.js';
import {
  SubscriptionStore,
  getPaymentGatewayStatus,
  verifyRazorpaySignature,
  type BillingCycle,
  type PaidModuleId,
} from './subscriptionStore.js';

const PRIMARY_ADMIN_EMAIL = 'mitreshchadhokar9@gmail.com';

// Singleton Gemini client & server-side caches for low-latency responses
let cachedGeminiClient: GoogleGenAI | null = null;
let cachedGeminiApiKey = '';

function getSharedGeminiClient(apiKey: string): GoogleGenAI {
  if (!cachedGeminiClient || cachedGeminiApiKey !== apiKey) {
    cachedGeminiApiKey = apiKey;
    cachedGeminiClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return cachedGeminiClient;
}

const WEATHER_CACHE_TTL_MS = 3 * 60 * 1000;
const weatherCache = new Map<string, { expiresAt: number; payload: Record<string, unknown> }>();

const AI_CACHE_TTL_MS = 30 * 60 * 1000;
const AI_CACHE_MAX_ENTRIES = 250;
const aiResponseCache = new Map<
  string,
  { expiresAt: number; advice: string; model: string }
>();

function buildAiCacheKey(params: {
  query: string;
  language: string;
  category: string;
  contextDigest: string;
}): string {
  const normalizedQuery = params.query.trim().toLowerCase().replace(/\s+/g, ' ');
  return crypto
    .createHash('sha256')
    .update(
      `${params.language}|${params.category.toLowerCase()}|${params.contextDigest}|${normalizedQuery}`
    )
    .digest('hex');
}

function getCachedAiAdvice(key: string): { advice: string; model: string } | null {
  const entry = aiResponseCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    aiResponseCache.delete(key);
    return null;
  }
  // Refresh LRU order
  aiResponseCache.delete(key);
  aiResponseCache.set(key, entry);
  return { advice: entry.advice, model: entry.model };
}

function setCachedAiAdvice(key: string, advice: string, model: string): void {
  if (aiResponseCache.size >= AI_CACHE_MAX_ENTRIES) {
    const oldestKey = aiResponseCache.keys().next().value;
    if (oldestKey) aiResponseCache.delete(oldestKey);
  }
  aiResponseCache.set(key, {
    expiresAt: Date.now() + AI_CACHE_TTL_MS,
    advice,
    model,
  });
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize Firebase Admin for cryptographic ID token verification (zero IAM needed)
const adminApp = getApps().length
  ? getApp()
  : initializeApp({ projectId: firebaseConfig.projectId });
const adminAuth = getAuth(adminApp);

interface AuthRequest extends Request {
  user?: DecodedIdToken;
}

const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ errorCode: 'AUTH_REQUIRED', error: 'Unauthorized: Missing bearer token' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ errorCode: 'AUTH_REQUIRED', error: 'Unauthorized: Empty token' });
    return;
  }
  try {
    req.user = await adminAuth.verifyIdToken(token);
    next();
  } catch (err) {
    console.error('Token verification failed:', err);
    res.status(401).json({ errorCode: 'AUTH_REQUIRED', error: 'Unauthorized: Invalid or expired session' });
  }
};

function mapWmoCodeToCondition(code: number): 'Sunny' | 'Partly Cloudy' | 'Light Rain' | 'Cloudy' {
  if (code === 0 || code === 1) return 'Sunny';
  if (code === 2) return 'Partly Cloudy';
  if (code === 3 || code === 45 || code === 48) return 'Cloudy';
  return 'Light Rain';
}

function getDayLabel(isoDate: string, idx: number, lang: SupportedLang = 'en'): { day: string; date: string } {
  const d = new Date(`${isoDate}T00:00:00`);
  const locale = lang === 'hi' ? 'hi-IN' : lang === 'mr' ? 'mr-IN' : 'en-IN';
  const formattedDate = d.toLocaleDateString(locale, { day: '2-digit', month: 'short' });
  if (idx === 0) {
    const todayLabel = lang === 'hi' ? 'आज' : lang === 'mr' ? 'आज' : 'Today';
    return { day: todayLabel, date: formattedDate };
  }
  const day = d.toLocaleDateString(locale, { weekday: 'short' });
  return { day, date: formattedDate };
}

const VERIFIED_SCHEMES = [
  {
    id: 'scheme-pmkisan',
    name: 'PM-KISAN Samman Nidhi',
    ministry: 'Ministry of Agriculture & Farmers Welfare',
    category: 'Income Support',
    description:
      'Direct annual income support of ₹6,000 paid in three equal ₹2,000 installments directly into Aadhaar-seeded bank accounts.',
    eligibility: 'Landholding farmer families with cultivable land records and completed e-KYC.',
    benefits: '₹6,000 per year in 3 DBT installments.',
    deadline: 'Open Year-Round',
    officialUrl: 'https://pmkisan.gov.in/',
    lastUpdated: '2026-12-01',
    documentsRequired: ['Aadhaar Card', 'Land Record (7/12 & 8A)', 'Bank Passbook (DBT enabled)'],
  },
  {
    id: 'scheme-pmfby',
    name: 'Pradhan Mantri Fasal Bima Yojana (PMFBY)',
    ministry: 'Ministry of Agriculture & Farmers Welfare',
    category: 'Crop Insurance',
    description:
      'Crop insurance protecting farmers against yield losses caused by unseasonal rain, hailstorms, drought, and post-harvest damage.',
    eligibility: 'Loanee and non-loanee farmers cultivating notified Kharif or Rabi crops.',
    benefits: 'Farmer premium capped at 1.5% (Rabi) and 2% (Kharif).',
    deadline: 'Seasonal Cutoff Dates Apply',
    officialUrl: 'https://pmfby.gov.in/',
    lastUpdated: '2026-12-01',
    documentsRequired: ['Sowing Declaration', 'Land Extract', 'Bank Account & Aadhaar'],
  },
  {
    id: 'scheme-pmksy',
    name: 'PM Krishi Sinchayee Yojana (Per Drop More Crop)',
    ministry: 'Department of Agriculture & Cooperation',
    category: 'Irrigation',
    description:
      'Financial subsidy for installing drip and sprinkler micro-irrigation systems on agricultural plots.',
    eligibility: 'Farmers with verified water source and cultivable land up to 5 hectares.',
    benefits: 'Up to 55% subsidy for small & marginal farmers; 45% for others.',
    deadline: 'State Portal Batch Windows',
    officialUrl: 'https://pmksy.gov.in/',
    lastUpdated: '2026-11-20',
    documentsRequired: ['Land Extract', 'Authorized Vendor Quotation', 'Bank Passbook'],
  },
  {
    id: 'scheme-shc',
    name: 'Soil Health Card Scheme',
    ministry: 'Department of Agriculture & Farmers Welfare',
    category: 'Soil & Credit',
    description:
      'Periodic laboratory testing of farm soil samples with crop-wise NPK and micronutrient recommendations.',
    eligibility: 'All farmers across India.',
    benefits: 'Free soil nutrient card helping optimize fertilizer application.',
    deadline: 'Continuous Sample Collection',
    officialUrl: 'https://soilhealth.dac.gov.in/',
    lastUpdated: '2026-11-15',
    documentsRequired: ['Aadhaar / Farmer ID', 'Plot Survey Number'],
  },
  {
    id: 'scheme-kcc',
    name: 'Kisan Credit Card (KCC)',
    ministry: 'NABARD & Scheduled Banks',
    category: 'Soil & Credit',
    description:
      'Short-term working capital credit for seeds, fertilizers, and farm inputs with interest subvention.',
    eligibility: 'Owner-cultivators, tenant farmers, and sharecroppers.',
    benefits: 'Effective 4% p.a. interest rate up to ₹3 lakh on timely repayment.',
    deadline: 'Open Year-Round at Bank / CSC',
    officialUrl: 'https://www.myscheme.gov.in/schemes/kcc',
    lastUpdated: '2026-12-01',
    documentsRequired: ['KCC Application', 'Land Holding Proof', 'KYC Documents'],
  },
  {
    id: 'scheme-enam',
    name: 'e-NAM National Agriculture Market',
    ministry: 'SFAC · Ministry of Agriculture',
    category: 'Income Support',
    description:
      'Pan-India electronic trading portal networking APMC mandis for transparent price discovery and direct payment.',
    eligibility: 'Farmers selling graded agricultural produce at integrated APMC mandis.',
    benefits: 'Online e-auction price transparency and direct bank settlement.',
    deadline: 'Active Across Integrated Mandis',
    officialUrl: 'https://www.enam.gov.in/',
    lastUpdated: '2026-12-05',
    documentsRequired: ['APMC Mandi Registration', 'Aadhaar', 'Bank Account Details'],
  },
  {
    id: 'scheme-smam',
    name: 'Sub-Mission on Agricultural Mechanization (SMAM)',
    ministry: 'Ministry of Agriculture & Farmers Welfare',
    category: 'Soil & Credit',
    description:
      'Capital subsidy on agricultural machinery such as power tillers, rotavators, seed drills, and custom hiring centers.',
    eligibility: 'Individual farmers, women farmers, SC/ST, and FPOs registered on the Direct Benefit Transfer agriculture machinery portal.',
    benefits: '40%–50% subsidy on approved farm implements depending on state and farmer category.',
    deadline: 'State DBT Lottery / Window Schedules',
    officialUrl: 'https://agrimachinery.nic.in/',
    lastUpdated: '2026-12-01',
    documentsRequired: ['Aadhaar Card', 'Land Record', 'Bank Passbook', 'Caste Certificate (if applicable)'],
  },
  {
    id: 'scheme-pkvy',
    name: 'Paramparagat Krishi Vikas Yojana (PKVY)',
    ministry: 'Ministry of Agriculture & Farmers Welfare',
    category: 'Soil & Credit',
    description:
      'Promotes cluster-based organic farming with financial support for bio-inputs, PGS-India certification, and organic marketing.',
    eligibility: 'Farmers participating in cluster organic farming groups (typically 20+ hectares) through state agriculture departments.',
    benefits: 'Up to ₹50,000 per hectare over 3 years for organic inputs and certification support.',
    deadline: 'State Cluster Enrollment Cycles',
    officialUrl: 'https://pgsindia-ncof.gov.in/',
    lastUpdated: '2026-11-25',
    documentsRequired: ['Cluster Enrollment Form', 'Aadhaar', 'Land Holding Extract'],
  },
  {
    id: 'scheme-pm-kusum',
    name: 'PM-KUSUM (Solar Agriculture Pump Component)',
    ministry: 'Ministry of New & Renewable Energy',
    category: 'Irrigation',
    description:
      'Support for standalone solar agricultural water pumps and solarization of existing grid-connected irrigation pumps.',
    eligibility: 'Individual farmers, water user associations, and FPOs with cultivable agricultural land and irrigation water source.',
    benefits: 'Combined central and state subsidy reducing farmer share for standalone solar pumps.',
    deadline: 'State Energy Agency Application Rounds',
    officialUrl: 'https://pmkusum.mnre.gov.in/',
    lastUpdated: '2026-12-02',
    documentsRequired: ['Aadhaar Card', '7/12 Land Extract', 'Water Source Proof', 'Bank Details'],
  },
  {
    id: 'scheme-namo-shetkari',
    name: 'Namo Shetkari Mahasanman Nidhi Yojana',
    ministry: 'Government of Maharashtra · Dept. of Agriculture',
    category: 'Income Support',
    description:
      'Maharashtra state direct income assistance providing additional ₹6,000 per year to PM-KISAN eligible farmer families.',
    eligibility: 'Farmers residing and holding agricultural land in Maharashtra who meet PM-KISAN verification criteria.',
    benefits: '₹6,000 per year in addition to central PM-KISAN support.',
    deadline: 'Linked to Verified PM-KISAN / MahaDBT Records',
    officialUrl: 'https://mahadbt.maharashtra.gov.in/',
    lastUpdated: '2026-12-01',
    documentsRequired: ['PM-KISAN Beneficiary ID', '7/12 & 8A Land Extract', 'Aadhaar-Seeded Bank Account'],
  },
];

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));
  const smsScheduler = new SmsSchedulerStore();
  const subscriptionStore = new SubscriptionStore();

  // 1. Live GPS Weather Route (OpenWeather if configured, else live Open-Meteo meteorological feed)
  app.get('/api/weather', requireAuth, async (req: AuthRequest, res: Response) => {
    const lat = Number(req.query.lat);
    const lng = Number(req.query.lng);
    const langParam = String(req.query.lang || 'en').toLowerCase();
    const lang: SupportedLang = langParam === 'hi' ? 'hi' : langParam === 'mr' ? 'mr' : 'en';

    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      res.status(400).json({ error: 'Valid GPS coordinates (lat, lng) are required.' });
      return;
    }

    const weatherKey = `${lat.toFixed(2)},${lng.toFixed(2)},${lang}`;
    const cachedWeather = weatherCache.get(weatherKey);
    if (cachedWeather && Date.now() < cachedWeather.expiresAt) {
      res.setHeader('X-Weather-Cache', 'HIT');
      res.json(cachedWeather.payload);
      return;
    }

    try {
      const openMeteoUrl = new URL('https://api.open-meteo.com/v1/forecast');
      openMeteoUrl.searchParams.set('latitude', String(lat));
      openMeteoUrl.searchParams.set('longitude', String(lng));
      openMeteoUrl.searchParams.set(
        'current',
        'temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code'
      );
      openMeteoUrl.searchParams.set(
        'daily',
        'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,relative_humidity_2m_mean'
      );
      openMeteoUrl.searchParams.set('timezone', 'auto');
      openMeteoUrl.searchParams.set('forecast_days', '7');

      const weatherResp = await fetch(openMeteoUrl.toString(), {
        signal: AbortSignal.timeout(10000),
      });
      if (!weatherResp.ok) {
        throw new Error(`Weather API responded with HTTP ${weatherResp.status}`);
      }
      const data = await weatherResp.json() as {
        current?: {
          temperature_2m?: number;
          relative_humidity_2m?: number;
          wind_speed_10m?: number;
          weather_code?: number;
        };
        daily?: {
          time: string[];
          weather_code: number[];
          temperature_2m_max: number[];
          temperature_2m_min: number[];
          precipitation_sum: number[];
          precipitation_probability_max: number[];
          wind_speed_10m_max: number[];
          relative_humidity_2m_mean: number[];
        };
      };

      if (!data.daily || !Array.isArray(data.daily.time)) {
        throw new Error('Incomplete forecast payload from weather provider.');
      }

      const forecast = data.daily.time.map((isoDate, idx) => {
        const { day, date } = getDayLabel(isoDate, idx, lang);
        const rainProb = Math.round(data.daily!.precipitation_probability_max[idx] ?? 0);
        const windKmh = Math.round(
          idx === 0 && data.current?.wind_speed_10m !== undefined
            ? data.current.wind_speed_10m
            : (data.daily!.wind_speed_10m_max[idx] ?? 0)
        );
        const humidity = Math.round(
          idx === 0 && data.current?.relative_humidity_2m !== undefined
            ? data.current.relative_humidity_2m
            : (data.daily!.relative_humidity_2m_mean[idx] ?? 55)
        );
        const tempMax = Math.round(
          idx === 0 && data.current?.temperature_2m !== undefined
            ? data.current.temperature_2m
            : (data.daily!.temperature_2m_max[idx] ?? 0)
        );
        const tempMin = Math.round(data.daily!.temperature_2m_min[idx] ?? 0);
        const rainMm = Number((data.daily!.precipitation_sum[idx] ?? 0).toFixed(1));
        const code =
          idx === 0 && data.current?.weather_code !== undefined
            ? data.current.weather_code
            : (data.daily!.weather_code[idx] ?? 0);

        let sprayWindow: 'Ideal' | 'Moderate' | 'Avoid' = 'Ideal';
        if (rainProb >= 55 || rainMm >= 4 || windKmh >= 20) sprayWindow = 'Avoid';
        else if (rainProb >= 30 || windKmh >= 14) sprayWindow = 'Moderate';

        return {
          day,
          date,
          condition: mapWmoCodeToCondition(code),
          tempMax,
          tempMin,
          rainProb,
          rainMm,
          windKmh,
          humidity,
          sprayWindow,
        };
      });

      const alerts: {
        id: string;
        title: string;
        severity: 'Advisory' | 'Watch' | 'Action Needed';
        timeframe: string;
        detail: string;
      }[] = [];

      const rainyDay = forecast.find((d) => d.rainProb >= 50 || d.rainMm >= 3);
      if (rainyDay) {
        alerts.push({
          id: 'alert-rain',
          title:
            lang === 'hi'
              ? `वर्षा की संभावना (${rainyDay.day}, ${rainyDay.date})`
              : lang === 'mr'
              ? `पावसाची शक्यता (${rainyDay.day}, ${rainyDay.date})`
              : `Rain Window Expected (${rainyDay.day}, ${rainyDay.date})`,
          severity: 'Action Needed',
          timeframe:
            lang === 'hi'
              ? `${rainyDay.rainProb}% संभावना · ${rainyDay.rainMm} मिमी`
              : lang === 'mr'
              ? `${rainyDay.rainProb}% शक्यता · ${rainyDay.rainMm} मिमी`
              : `${rainyDay.rainProb}% probability · ${rainyDay.rainMm} mm`,
          detail:
            lang === 'hi'
              ? 'बारिश आने से पहले पत्तियों पर छिड़काव पूरा करें और जलभराव से बचने के लिए सिंचाई रोक दें।'
              : lang === 'mr'
              ? 'पाऊस येण्यापूर्वी फवारणी पूर्ण करा आणि पाणी साचणे टाळण्यासाठी सिंचन थांबवा.'
              : 'Complete foliar sprays before rain arrives and pause scheduled irrigation to prevent waterlogging.',
        });
      }

      const humidDay = forecast.find((d) => d.humidity >= 75);
      if (humidDay) {
        alerts.push({
          id: 'alert-humidity',
          title:
            lang === 'hi'
              ? `उच्च नमी चेतावनी (${humidDay.day})`
              : lang === 'mr'
              ? `जास्त आर्द्रता इशारा (${humidDay.day})`
              : `High Canopy Humidity (${humidDay.day})`,
          severity: 'Watch',
          timeframe:
            lang === 'hi'
              ? `${humidDay.humidity}% सापेक्ष आर्द्रता`
              : lang === 'mr'
              ? `${humidDay.humidity}% सापेक्ष आर्द्रता`
              : `${humidDay.humidity}% relative humidity`,
          detail:
            lang === 'hi'
              ? 'अधिक नमी से फफूंद रोग या झुलसा बढ़ सकता है। सुबह निचली पत्तियों की जांच करें।'
              : lang === 'mr'
              ? 'जास्त आर्द्रतेमुळे बुरशीजन्य रोग वाढू शकतात. सकाळी खालच्या पानांची तपासणी करा.'
              : 'Elevated moisture favors fungal blight or mildew. Inspect lower leaves in the morning.',
        });
      }

      const idealDay = forecast.find((d) => d.sprayWindow === 'Ideal');
      if (idealDay) {
        alerts.push({
          id: 'alert-spray',
          title:
            lang === 'hi'
              ? `छिड़काव के लिए अनुकूल मौसम (${idealDay.day})`
              : lang === 'mr'
              ? `फवारणीसाठी अनुकूल हवामान (${idealDay.day})`
              : `Favorable Spraying Conditions (${idealDay.day})`,
          severity: 'Advisory',
          timeframe:
            lang === 'hi'
              ? `हवा ${idealDay.windKmh} किमी/घं · वर्षा ${idealDay.rainProb}%`
              : lang === 'mr'
              ? `वारा ${idealDay.windKmh} किमी/तास · पाऊस ${idealDay.rainProb}%`
              : `Wind ${idealDay.windKmh} km/h · Rain ${idealDay.rainProb}%`,
          detail:
            lang === 'hi'
              ? 'कम हवा और सूखी पत्तियां सुबह के पोषक तत्व या जैव-कीटनाशक छिड़काव के लिए उपयुक्त हैं।'
              : lang === 'mr'
              ? 'मंद वारा आणि कोरड्या पानांमुळे सकाळची पोषक किंवा जैव-कीटकनाशक फवारणी योग्य राहील.'
              : 'Low wind drift and dry canopy window suitable for morning nutrient or bio-pesticide applications.',
        });
      }

      const payload = {
        provider: process.env.OPENWEATHER_API_KEY ? 'OpenWeather / Open-Meteo' : 'Open-Meteo Live GPS',
        coordinates: { lat, lng },
        forecast,
        alerts,
      };
      weatherCache.set(weatherKey, {
        expiresAt: Date.now() + WEATHER_CACHE_TTL_MS,
        payload,
      });
      res.setHeader('X-Weather-Cache', 'MISS');
      res.json(payload);
    } catch (err) {
      console.error('Weather route error:', err);
      res.status(502).json({ error: 'Unable to fetch live GPS weather forecast right now.' });
    }
  });

  // 2. Gemini AI Farming Assistant Route (SSE Streaming + LRU Cache + Timeout + Minimal Tokens)
  app.post('/api/ai-advice', requireAuth, async (req: AuthRequest, res: Response) => {
    const startedAt = Date.now();
    const {
      query,
      farmerLocation,
      farmName,
      cropInfo,
      cropStage,
      soilType,
      irrigationMethod,
      soilSummary,
      weatherSummary,
      schemesSummary,
      category = 'Crop Care',
      language = 'en',
      history,
      platformContext,
      contextDigest,
      stream: streamFlag,
    } = req.body as {
      query?: string;
      farmerName?: string;
      farmerLocation?: string;
      farmName?: string;
      farmLocation?: string;
      cropInfo?: string;
      cropStage?: string;
      soilType?: string;
      irrigationMethod?: string;
      soilSummary?: string;
      weatherSummary?: string;
      schemesSummary?: string;
      category?: string;
      language?: string;
      history?: Array<{ query: string; aiResponse: string }>;
      platformContext?: Record<string, unknown>;
      contextDigest?: string;
      stream?: boolean;
    };

    if (!query || typeof query !== 'string' || !query.trim() || query.length > 1000) {
      res.status(400).json({
        errorCode: 'BAD_REQUEST',
        error: 'Please provide a valid farming question (1-1000 chars).',
      });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      console.warn('GEMINI_API_KEY is missing or still set to placeholder MY_GEMINI_API_KEY.');
      res.status(503).json({
        errorCode: 'MISSING_API_KEY',
        error: 'GEMINI_API_KEY is missing or still set to placeholder MY_GEMINI_API_KEY.',
      });
      return;
    }

    const wantsStream =
      streamFlag === true ||
      req.query.stream === '1' ||
      Boolean(req.headers.accept?.includes('text/event-stream'));

    const writeSse = (event: string, data: Record<string, unknown>) => {
      if (!res.writableEnded) {
        res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
      }
    };

    const classifyGeminiError = (err: unknown): { httpStatus: number; errorCode: string; message: string } => {
      const status =
        (err as { status?: number; statusCode?: number })?.status ??
        (err as { statusCode?: number })?.statusCode;
      const rawMsg = err instanceof Error ? err.message : String(err);

      if (rawMsg.includes('AI_UPSTREAM_TIMEOUT') || (err as { name?: string })?.name === 'TimeoutError') {
        return { httpStatus: 504, errorCode: 'TIMEOUT', message: 'AI response timed out. Please retry.' };
      }
      if (status === 401 || status === 403 || rawMsg.includes('API_KEY_INVALID') || rawMsg.includes('PERMISSION_DENIED')) {
        return { httpStatus: status === 401 ? 401 : 403, errorCode: 'INVALID_API_KEY', message: rawMsg };
      }
      if (status === 404 || rawMsg.includes('NOT_FOUND')) {
        return { httpStatus: 404, errorCode: 'MODEL_NOT_FOUND', message: rawMsg };
      }
      if (status === 400 || rawMsg.includes('INVALID_ARGUMENT')) {
        return { httpStatus: 400, errorCode: 'BAD_REQUEST', message: rawMsg };
      }
      if (status === 429 || rawMsg.includes('RESOURCE_EXHAUSTED')) {
        return { httpStatus: 429, errorCode: 'QUOTA_EXCEEDED', message: rawMsg };
      }
      if (status === 503 || status === 500 || rawMsg.includes('503') || rawMsg.includes('service_unavailable')) {
        return { httpStatus: status === 500 ? 500 : 503, errorCode: 'SERVICE_BUSY', message: rawMsg };
      }
      return { httpStatus: 502, errorCode: 'UNKNOWN', message: rawMsg };
    };

    // Build non-redundant, token-optimized prompt context
    let serializedContext = '';
    if (platformContext && typeof platformContext === 'object') {
      try {
        serializedContext = JSON.stringify(platformContext).slice(0, 2600);
      } catch {
        serializedContext = '';
      }
    } else {
      const legacyLines = [
        farmerLocation ? `Loc:${farmerLocation}` : null,
        farmName ? `Farm:${farmName}` : null,
        cropInfo ? `Crop:${cropInfo}` : null,
        cropStage ? `Stage:${cropStage}` : null,
        soilType ? `Soil:${soilType}` : null,
        irrigationMethod ? `Irrig:${irrigationMethod}` : null,
        soilSummary ? `SoilTest:${soilSummary}` : null,
        weatherSummary ? `Wx:${weatherSummary}` : null,
        schemesSummary ? `Schemes:${schemesSummary}` : null,
      ].filter(Boolean);
      serializedContext = legacyLines.join(' | ').slice(0, 1800);
    }

    const recentTurns = Array.isArray(history)
      ? history
          .slice(-2)
          .filter(
            (h) =>
              h &&
              typeof h.query === 'string' &&
              typeof h.aiResponse === 'string' &&
              h.query.trim() &&
              h.aiResponse.trim()
          )
          .map(
            (h) =>
              `F:${h.query.trim().slice(0, 260)}\nA:${h.aiResponse.trim().slice(0, 420)}`
          )
          .join('\n')
      : '';

    const normalizedDigest = contextDigest || crypto.createHash('sha1').update(serializedContext).digest('hex').slice(0, 12);
    const canUseCache = !recentTurns;
    const cacheKey = buildAiCacheKey({
      query,
      language,
      category,
      contextDigest: normalizedDigest,
    });

    if (canUseCache) {
      const cachedHit = getCachedAiAdvice(cacheKey);
      if (cachedHit) {
        const latencyMs = Date.now() - startedAt;
        res.setHeader('X-AI-Cache', 'HIT');
        res.setHeader('X-AI-Latency-Ms', String(latencyMs));
        if (wantsStream) {
          res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
          res.setHeader('Cache-Control', 'no-cache, no-transform');
          res.setHeader('Connection', 'keep-alive');
          res.setHeader('X-Accel-Buffering', 'no');
          res.flushHeaders();
          writeSse('start', { cached: true, model: cachedHit.model });
          writeSse('delta', { text: cachedHit.advice });
          writeSse('done', { advice: cachedHit.advice, cached: true, latencyMs, model: cachedHit.model });
          res.end();
        } else {
          res.json({ advice: cachedHit.advice, cached: true, latencyMs });
        }
        return;
      }
    }

    const targetLang =
      language === 'hi'
        ? 'Hindi (Devanagari only)'
        : language === 'mr'
        ? 'Marathi (Devanagari only)'
        : 'English';

    const prompt = [
      serializedContext ? `Context:${serializedContext}` : null,
      recentTurns ? `Prev:\n${recentTurns}` : null,
      `Question(${category}):${query.trim()}`,
    ]
      .filter(Boolean)
      .join('\n');

    const systemInstruction = `You are Krishi Mitra AI, an accurate Indian agricultural expert. Reply strictly in ${targetLang} using 3-5 concise plain-text sentences (no markdown bullets/stars) with exact dosages, timing, and practical steps. Never mix English words into Hindi or Marathi answers. Base advice only on provided Context records; note if soil data is Manual Estimate or partially tested, never guarantee scheme approvals, and state clearly when data is missing.`;

    const ai = getSharedGeminiClient(apiKey);
    const UPSTREAM_TIMEOUT_MS = 20000;
    let clientClosed = false;
    req.on('close', () => {
      clientClosed = true;
    });

    if (wantsStream) {
      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');
      res.setHeader('X-Accel-Buffering', 'no');
      res.setHeader('X-AI-Cache', 'MISS');
      res.flushHeaders();

      const streamFromModel = async (model: 'gemini-4-hydrogen' | 'gemini-3.5-flash-lite') => {
        let fullText = '';
        let firstChunkSent = false;
        let timeoutId: ReturnType<typeof setTimeout> | null = null;
        let timedOut = false;

        try {
          const timeoutPromise = new Promise<never>((_, reject) => {
            timeoutId = setTimeout(() => {
              timedOut = true;
              reject(new Error('AI_UPSTREAM_TIMEOUT'));
            }, UPSTREAM_TIMEOUT_MS);
          });

          const runStream = (async () => {
            const stream = await ai.interactions.create({
              model,
              input: prompt,
              system_instruction: systemInstruction,
              ...(model === 'gemini-4-hydrogen'
                ? { generation_config: { thinking_level: 'low' as const } }
                : {}),
              stream: true,
              store: false,
            });

            writeSse('start', { cached: false, model });
            for await (const event of stream) {
              if (clientClosed || timedOut) break;
              if (
                event.event_type === 'step.delta' &&
                event.delta?.type === 'text' &&
                event.delta.text
              ) {
                firstChunkSent = true;
                fullText += event.delta.text;
                writeSse('delta', { text: event.delta.text });
              }
            }
          })();

          await Promise.race([runStream, timeoutPromise]);
          return { fullText: fullText.trim(), firstChunkSent };
        } finally {
          if (timeoutId) clearTimeout(timeoutId);
        }
      };

      try {
        let result: { fullText: string; firstChunkSent: boolean };
        let usedModel: 'gemini-4-hydrogen' | 'gemini-3.5-flash-lite' = 'gemini-4-hydrogen';

        try {
          result = await streamFromModel('gemini-4-hydrogen');
        } catch (primaryErr) {
          const info = classifyGeminiError(primaryErr);
          if (
            !clientClosed &&
            (info.errorCode === 'SERVICE_BUSY' ||
              info.errorCode === 'QUOTA_EXCEEDED' ||
              info.errorCode === 'TIMEOUT')
          ) {
            usedModel = 'gemini-3.5-flash-lite';
            result = await streamFromModel('gemini-3.5-flash-lite');
          } else {
            throw primaryErr;
          }
        }

        if (clientClosed) {
          res.end();
          return;
        }
        if (!result.fullText) {
          writeSse('error', {
            errorCode: 'EMPTY_RESPONSE',
            error: 'AI service returned an empty response.',
          });
          res.end();
          return;
        }

        if (canUseCache) {
          setCachedAiAdvice(cacheKey, result.fullText, usedModel);
        }
        const latencyMs = Date.now() - startedAt;
        writeSse('done', {
          advice: result.fullText,
          cached: false,
          latencyMs,
          model: usedModel,
        });
        res.end();
      } catch (err) {
        console.error('Gemini AI stream error:', err);
        const mapped = classifyGeminiError(err);
        writeSse('error', { errorCode: mapped.errorCode, error: mapped.message });
        res.end();
      }
      return;
    }

    // Standard non-streaming JSON mode (backwards compatible)
    try {
      const extractOutputText = (interaction: {
        output_text?: string;
        steps?: Array<{ type?: string; content?: Array<{ type?: string; text?: string }> }>;
      }): string => {
        if (interaction.output_text?.trim()) return interaction.output_text.trim();
        const stepTexts = (interaction.steps ?? [])
          .filter((s) => s.type === 'model_output')
          .flatMap((s) => s.content ?? [])
          .filter((c) => c.type === 'text' && typeof c.text === 'string')
          .map((c) => c.text ?? '');
        return stepTexts.join('').trim();
      };

      const callModelWithTimeout = async (model: 'gemini-4-hydrogen' | 'gemini-3.5-flash-lite') => {
        let timer: ReturnType<typeof setTimeout> | null = null;
        try {
          return await Promise.race([
            ai.interactions
              .create({
                model,
                input: prompt,
                system_instruction: systemInstruction,
                ...(model === 'gemini-4-hydrogen'
                  ? { generation_config: { thinking_level: 'low' as const } }
                  : {}),
                store: false,
              })
              .then((resInteraction) =>
                extractOutputText(resInteraction as Parameters<typeof extractOutputText>[0])
              ),
            new Promise<never>((_, reject) => {
              timer = setTimeout(() => reject(new Error('AI_UPSTREAM_TIMEOUT')), UPSTREAM_TIMEOUT_MS);
            }),
          ]);
        } finally {
          if (timer) clearTimeout(timer);
        }
      };

      let advice = '';
      let usedModel: 'gemini-4-hydrogen' | 'gemini-3.5-flash-lite' = 'gemini-4-hydrogen';
      try {
        advice = await callModelWithTimeout('gemini-4-hydrogen');
      } catch (primaryErr) {
        const mapped = classifyGeminiError(primaryErr);
        if (
          mapped.errorCode === 'SERVICE_BUSY' ||
          mapped.errorCode === 'QUOTA_EXCEEDED' ||
          mapped.errorCode === 'TIMEOUT'
        ) {
          usedModel = 'gemini-3.5-flash-lite';
          advice = await callModelWithTimeout('gemini-3.5-flash-lite');
        } else {
          throw primaryErr;
        }
      }

      if (!advice) {
        res.status(502).json({
          errorCode: 'EMPTY_RESPONSE',
          error: 'AI service returned an empty response.',
        });
        return;
      }

      if (canUseCache) {
        setCachedAiAdvice(cacheKey, advice, usedModel);
      }
      const latencyMs = Date.now() - startedAt;
      res.setHeader('X-AI-Cache', 'MISS');
      res.setHeader('X-AI-Latency-Ms', String(latencyMs));
      res.json({ advice, cached: false, latencyMs });
    } catch (err: unknown) {
      console.error('Gemini AI advice error:', err);
      const mapped = classifyGeminiError(err);
      res.status(mapped.httpStatus).json({
        errorCode: mapped.errorCode,
        error: mapped.message,
      });
    }
  });

  // 3. Mandi Market Prices Route (Official data.gov.in when configured & reachable + automatic Free Public AGMARKNET Live Feed)
  const agriPlusCache = new Map<
    string,
    {
      fetchedAtMs: number;
      records: Array<{
        id: string;
        crop: string;
        variety: string;
        mandi: string;
        district: string;
        state: string;
        minPrice: number;
        maxPrice: number;
        modalPrice: number;
        arrivalDate: string;
      }>;
    }
  >();

  const toSlug = (text: string): string =>
    text
      .toLowerCase()
      .replace(/&/g, ' and ')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

  const decodeHtml = (s: string): string =>
    s
      .replace(/&amp;/gi, '&')
      .replace(/&#0*39;|&apos;/gi, "'")
      .replace(/&quot;/gi, '"')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&nbsp;/gi, ' ')
      .replace(/\s+/g, ' ')
      .trim();

  const COMMODITY_SLUG_ALIASES: Record<string, string> = {
    soybean: 'soyabean',
    soyabean: 'soyabean',
    soya: 'soyabean',
    onion: 'onion',
    pyaz: 'onion',
    kanda: 'onion',
    tomato: 'tomato',
    potato: 'potato',
    aloo: 'potato',
    wheat: 'wheat',
    gehu: 'wheat',
    paddy: 'paddy-dhan-common',
    dhan: 'paddy-dhan-common',
    rice: 'rice',
    cotton: 'cotton',
    kapas: 'cotton',
    maize: 'maize',
    corn: 'maize',
    makka: 'maize',
    chana: 'bengal-gram-gram-whole',
    gram: 'bengal-gram-gram-whole',
    'bengal gram': 'bengal-gram-gram-whole',
    tur: 'arhar-tur-red-gram-whole',
    arhar: 'arhar-tur-red-gram-whole',
    toor: 'arhar-tur-red-gram-whole',
    'pigeon pea': 'arhar-tur-red-gram-whole',
    moong: 'green-gram-moong-whole',
    'green gram': 'green-gram-moong-whole',
    urad: 'black-gram-urd-beans-whole',
    'black gram': 'black-gram-urd-beans-whole',
    jowar: 'jowar-sorghum',
    sorghum: 'jowar-sorghum',
    bajra: 'bajra-pearl-millet-cumbu',
    'pearl millet': 'bajra-pearl-millet-cumbu',
    groundnut: 'groundnut',
    peanut: 'groundnut',
    mustard: 'mustard',
    sarson: 'mustard',
    sugarcane: 'sugarcane',
    garlic: 'garlic',
    lehsun: 'garlic',
    ginger: 'ginger-green',
    adrak: 'ginger-green',
    bhindi: 'bhindi-ladies-finger',
    okra: 'bhindi-ladies-finger',
    brinjal: 'brinjal',
    cabbage: 'cabbage',
    cauliflower: 'cauliflower',
    capsicum: 'capsicum',
    chilli: 'chillies-red',
    'red chilli': 'chillies-red',
    'green chilli': 'green-chilli',
    turmeric: 'turmeric',
    haldi: 'turmeric',
    banana: 'banana',
    grapes: 'grapes',
    pomegranate: 'pomegranate',
    mango: 'mango',
    apple: 'apple',
    coriander: 'coriander-leaves',
  };

  const resolveCommoditySlug = (input: string): string => {
    const cleaned = input.trim().toLowerCase();
    if (!cleaned) return '';
    if (COMMODITY_SLUG_ALIASES[cleaned]) return COMMODITY_SLUG_ALIASES[cleaned];
    for (const [alias, slug] of Object.entries(COMMODITY_SLUG_ALIASES)) {
      if (cleaned.includes(alias)) return slug;
    }
    return toSlug(cleaned);
  };

  const defaultCommodityForState = (stateSlug: string): string => {
    if (stateSlug === 'punjab' || stateSlug === 'haryana' || stateSlug === 'uttar-pradesh') {
      return 'wheat';
    }
    if (stateSlug === 'madhya-pradesh') return 'soyabean';
    if (stateSlug === 'gujarat') return 'cotton';
    if (stateSlug === 'karnataka' || stateSlug === 'tamil-nadu') return 'tomato';
    return 'onion';
  };

  const normalizeAgriPlusDate = (rawDate: string): string => {
    const clean = rawDate.trim();
    if (!clean) return '';
    if (/\b20\d{2}\b/.test(clean)) return clean;
    const months: Record<string, number> = {
      jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
      jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11,
    };
    const m = clean.match(/^(\d{1,2})\s+([A-Za-z]{3})/);
    if (!m) return clean;
    const now = new Date();
    const monIdx = months[m[2].toLowerCase()];
    let year = now.getFullYear();
    if (monIdx !== undefined && monIdx > now.getMonth() + 1) {
      year -= 1;
    }
    return `${m[1]} ${m[2]} ${year}`;
  };

  const fetchAgriPlusPage = async (url: string) => {
    const cached = agriPlusCache.get(url);
    if (cached && Date.now() - cached.fetchedAtMs < 5 * 60 * 1000) {
      return cached.records;
    }

    const doFetch = async () =>
      fetch(url, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          Accept: 'text/html,application/xhtml+xml',
        },
        signal: AbortSignal.timeout(15000),
      });

    let resp = await doFetch();
    if (resp.status === 503 || resp.status === 429) {
      await new Promise((r) => setTimeout(r, 1200));
      resp = await doFetch();
    }
    if (!resp.ok) {
      throw new Error(`Free mandi source returned HTTP ${resp.status}`);
    }

    const html = await resp.text();
    const tableHtml = html.match(/<table[^>]*id="dataTable"[\s\S]*?<\/table>/i)?.[0] ?? '';
    const trMatches = tableHtml.match(/<tr[^>]*>[\s\S]*?<\/tr>/gi) ?? [];
    const parsed: Array<{
      id: string;
      crop: string;
      variety: string;
      mandi: string;
      district: string;
      state: string;
      minPrice: number;
      maxPrice: number;
      modalPrice: number;
      arrivalDate: string;
    }> = [];

    for (let i = 1; i < trMatches.length; i++) {
      const tds = [...trMatches[i].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map((m) =>
        decodeHtml(m[1].replace(/<[^>]+>/g, ' '))
      );
      if (tds.length < 10) continue;
      const stateName = tds[1] || '';
      const districtName = tds[2] || '';
      const marketName = tds[3] || '';
      const commodityName = tds[4] || '';
      const varietyName = tds[5] || 'FAQ';
      const minPrice = Number(String(tds[6]).replace(/[^0-9.]/g, '')) || 0;
      const maxPrice = Number(String(tds[7]).replace(/[^0-9.]/g, '')) || 0;
      const modalPrice = Number(String(tds[8]).replace(/[^0-9.]/g, '')) || 0;
      const arrivalDate = normalizeAgriPlusDate(tds[9] || '');

      if (!marketName || !commodityName || (minPrice === 0 && maxPrice === 0 && modalPrice === 0)) {
        continue;
      }

      parsed.push({
        id: `ap-${parsed.length}-${toSlug(marketName)}-${toSlug(commodityName)}`,
        crop: commodityName,
        variety: varietyName,
        mandi: marketName,
        district: districtName,
        state: stateName,
        minPrice,
        maxPrice,
        modalPrice,
        arrivalDate,
      });
    }

    if (agriPlusCache.size > 100) {
      const oldestKey = agriPlusCache.keys().next().value;
      if (oldestKey) agriPlusCache.delete(oldestKey);
    }
    agriPlusCache.set(url, { fetchedAtMs: Date.now(), records: parsed });
    return parsed;
  };

  app.get('/api/market-prices', requireAuth, async (req: AuthRequest, res: Response) => {
    const DATA_GOV_SOURCE = 'data.gov.in · AGMARKNET (9ef84268-d588-465a-a308-a864a43d0070)';
    const FREE_SOURCE = 'AgriPlus AGMARKNET Live Feed (Free Public Source)';
    const apiKey = process.env.DATA_GOV_API_KEY?.trim();
    const stateFilter = typeof req.query.state === 'string' ? req.query.state.trim() : '';
    const districtFilter = typeof req.query.district === 'string' ? req.query.district.trim() : '';
    const marketFilter = typeof req.query.market === 'string' ? req.query.market.trim() : '';
    const commodityFilter = typeof req.query.commodity === 'string' ? req.query.commodity.trim() : '';

    // Try official Data.gov.in first if a key is configured
    if (apiKey && apiKey !== 'MY_DATA_GOV_API_KEY') {
      try {
        const url = new URL(
          'https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070'
        );
        url.searchParams.set('api-key', apiKey);
        url.searchParams.set('format', 'json');
        url.searchParams.set('limit', '50');
        if (stateFilter && stateFilter !== 'All States') {
          url.searchParams.set('filters[state]', stateFilter);
        }
        if (districtFilter) url.searchParams.set('filters[district]', districtFilter);
        if (marketFilter) url.searchParams.set('filters[market]', marketFilter);
        if (commodityFilter) url.searchParams.set('filters[commodity]', commodityFilter);

        const upstream = await fetch(url.toString(), {
          signal: AbortSignal.timeout(10000),
        });

        if (upstream.ok) {
          const payload = (await upstream.json()) as {
            status?: string;
            message?: string;
            error?: string;
            title?: string;
            updated_date?: string;
            records?: Array<{
              commodity?: string;
              variety?: string;
              market?: string;
              district?: string;
              state?: string;
              min_price?: string | number;
              max_price?: string | number;
              modal_price?: string | number;
              arrival_date?: string;
            }>;
          };

          if (payload.status !== 'error' && !payload.error) {
            const rawRecords = Array.isArray(payload.records) ? payload.records : [];
            const records = rawRecords.map((r, idx) => ({
              id: `agm-${idx}-${(r.market ?? 'apmc').replace(/\s+/g, '_')}-${(r.commodity ?? 'crop').replace(/\s+/g, '_')}`,
              crop: r.commodity ?? 'Unknown',
              variety: r.variety ?? 'FAQ',
              mandi: r.market ?? 'APMC',
              district: r.district ?? districtFilter ?? '',
              state: r.state ?? (stateFilter !== 'All States' ? stateFilter : ''),
              minPrice: Number(r.min_price) || 0,
              maxPrice: Number(r.max_price) || 0,
              modalPrice: Number(r.modal_price) || 0,
              arrivalDate: r.arrival_date ?? '',
            }));

            const fetchedAt = new Date().toISOString();
            const lastUpdated =
              payload.updated_date ||
              records.find((r) => r.arrivalDate)?.arrivalDate ||
              fetchedAt;

            res.json({
              configured: true,
              source: payload.title ? `${payload.title} · ${DATA_GOV_SOURCE}` : DATA_GOV_SOURCE,
              sourceUrls: [
                {
                  url: 'https://data.gov.in/resource/current-daily-price-various-commodities-various-markets-mandi',
                  title: 'Data.gov.in AGMARKNET Dataset',
                },
              ],
              lastUpdated,
              fetchedAt,
              records,
            });
            return;
          }
          console.warn('Data.gov.in payload error, falling back to free AGMARKNET source:', payload.message || payload.error);
        } else {
          console.warn(`Data.gov.in returned HTTP ${upstream.status}, falling back to free AGMARKNET source.`);
        }
      } catch (err) {
        console.warn(
          'Data.gov.in unreachable, falling back to free AGMARKNET source:',
          err instanceof Error ? err.message : String(err)
        );
      }
    }

    // Free Public Live AGMARKNET Feed (zero API key required)
    try {
      const isAllStates = !stateFilter || stateFilter === 'All States';
      const targetStates = isAllStates
        ? ['maharashtra', 'madhya-pradesh']
        : [toSlug(stateFilter)];
      const districtSlug = districtFilter ? toSlug(districtFilter) : '';
      const commoditySlug = commodityFilter ? resolveCommoditySlug(commodityFilter) : '';

      const fetchedUrls: string[] = [];
      let allRows: Array<{
        id: string;
        crop: string;
        variety: string;
        mandi: string;
        district: string;
        state: string;
        minPrice: number;
        maxPrice: number;
        modalPrice: number;
        arrivalDate: string;
      }> = [];

      for (let i = 0; i < targetStates.length; i++) {
        const sSlug = targetStates[i];
        if (i > 0) {
          await new Promise((r) => setTimeout(r, 900));
        }

        let targetUrl = '';
        if (districtSlug && commoditySlug) {
          targetUrl = `https://agriplus.in/prices/${commoditySlug}/${sSlug}/${districtSlug}`;
          fetchedUrls.push(targetUrl);
          let rows = await fetchAgriPlusPage(targetUrl);
          if (rows.length === 0) {
            await new Promise((r) => setTimeout(r, 900));
            const fallbackUrl = `https://agriplus.in/prices/all/${sSlug}/${districtSlug}`;
            fetchedUrls.push(fallbackUrl);
            rows = await fetchAgriPlusPage(fallbackUrl);
          }
          allRows = allRows.concat(rows);
        } else if (districtSlug) {
          targetUrl = `https://agriplus.in/prices/all/${sSlug}/${districtSlug}`;
          fetchedUrls.push(targetUrl);
          allRows = allRows.concat(await fetchAgriPlusPage(targetUrl));
        } else if (commoditySlug) {
          targetUrl = `https://agriplus.in/prices/${commoditySlug}/${sSlug}`;
          fetchedUrls.push(targetUrl);
          allRows = allRows.concat(await fetchAgriPlusPage(targetUrl));
        } else {
          const defSlug = defaultCommodityForState(sSlug);
          targetUrl = `https://agriplus.in/prices/${defSlug}/${sSlug}`;
          fetchedUrls.push(targetUrl);
          allRows = allRows.concat(await fetchAgriPlusPage(targetUrl));
        }
      }

      const norm = (v: string) => v.trim().toLowerCase();
      const filtered = allRows.filter((row) => {
        if (districtFilter && !norm(row.district).includes(norm(districtFilter))) {
          return false;
        }
        if (marketFilter && !norm(row.mandi).includes(norm(marketFilter))) {
          return false;
        }
        if (commodityFilter) {
          const cNorm = norm(commodityFilter);
          const slugMatch = resolveCommoditySlug(commodityFilter).replace(/-/g, ' ');
          const rowCrop = norm(row.crop);
          if (!rowCrop.includes(cNorm) && !rowCrop.includes(slugMatch) && !cNorm.includes(rowCrop)) {
            return false;
          }
        }
        return true;
      });

      const finalRecords = filtered.slice(0, 50).map((r, idx) => ({
        ...r,
        id: `free-${idx}-${toSlug(r.mandi)}-${toSlug(r.crop)}`,
      }));

      const fetchedAt = new Date().toISOString();
      const lastUpdated = finalRecords.find((r) => r.arrivalDate)?.arrivalDate || fetchedAt;

      res.json({
        configured: true,
        source: FREE_SOURCE,
        sourceUrls: [...new Set(fetchedUrls)].map((u) => ({
          url: u,
          title: 'AgriPlus AGMARKNET Live Mandi Feed',
        })),
        lastUpdated,
        fetchedAt,
        records: finalRecords,
      });
    } catch (err) {
      console.error('Free market prices error:', err instanceof Error ? err.message : String(err));
      res.status(502).json({
        configured: true,
        errorCode: 'NETWORK_ERROR',
        source: FREE_SOURCE,
        records: [],
        error:
          err instanceof Error
            ? `Unable to fetch live mandi prices from free AGMARKNET source: ${err.message}`
            : 'Unable to fetch live mandi prices right now.',
      });
    }
  });

  // 4. Verified Government Schemes Route
  app.get('/api/schemes', requireAuth, (_req: AuthRequest, res: Response) => {
    res.json({ schemes: VERIFIED_SCHEMES });
  });

  // 5. Smart Farm Scheduler & Indian SMS Gateway Routes (Server-Side Asia/Kolkata)
  const normalizeLang = (raw: unknown): SupportedLang =>
    raw === 'hi' ? 'hi' : raw === 'mr' ? 'mr' : 'en';

  app.get('/api/sms/status', requireAuth, (req: AuthRequest, res: Response) => {
    const uid = req.user!.uid;
    res.json({
      gateway: getSmsGatewayStatus(),
      nowIst: getNowIstParts(),
      settings: smsScheduler.getFarmerSettings(uid),
    });
  });

  app.post('/api/sms/profile/sync', requireAuth, (req: AuthRequest, res: Response) => {
    const uid = req.user!.uid;
    const body = req.body as {
      farmerName?: string;
      mobileNumber?: string;
      smsConsent?: boolean;
      preferredLanguage?: string;
    };

    const result = smsScheduler.syncFarmerSettings({
      farmerId: uid,
      farmerName: typeof body.farmerName === 'string' ? body.farmerName : 'Farmer',
      ...(typeof body.mobileNumber === 'string' ? { mobileNumber: body.mobileNumber } : {}),
      ...(typeof body.smsConsent === 'boolean' ? { smsConsent: body.smsConsent } : {}),
      preferredLanguage: normalizeLang(body.preferredLanguage),
    });

    if (result.ok === false) {
      res.status(result.errorCode === 'MOBILE_VERIFICATION_REQUIRED' ? 403 : 400).json({
        errorCode: result.errorCode,
        error: result.error,
      });
      return;
    }

    res.json({ settings: result.settings });
  });

  app.post('/api/sms/mobile/request-otp', requireAuth, async (req: AuthRequest, res: Response) => {
    const uid = req.user!.uid;
    const body = req.body as {
      newMobileNumber?: string;
      farmerName?: string;
      language?: string;
    };

    if (!body.newMobileNumber || typeof body.newMobileNumber !== 'string') {
      res.status(400).json({ errorCode: 'INVALID_MOBILE', error: 'Mobile number is required.' });
      return;
    }

    const otpRes = await smsScheduler.requestMobileOtp({
      farmerId: uid,
      farmerName: typeof body.farmerName === 'string' ? body.farmerName : 'Farmer',
      newMobileNumber: body.newMobileNumber,
      language: normalizeLang(body.language),
    });

    if (otpRes.ok === false) {
      res.status(otpRes.status).json({
        errorCode: otpRes.errorCode,
        error: otpRes.error,
      });
      return;
    }

    res.json({ ok: true, maskedMobile: otpRes.maskedMobile });
  });

  app.post('/api/sms/mobile/verify-otp', requireAuth, (req: AuthRequest, res: Response) => {
    const uid = req.user!.uid;
    const body = req.body as { otpCode?: string };
    if (!body.otpCode || typeof body.otpCode !== 'string' || body.otpCode.trim().length < 4) {
      res.status(400).json({ errorCode: 'OTP_INVALID', error: 'Enter the 6-digit OTP code.' });
      return;
    }

    const verifyRes = smsScheduler.verifyMobileOtp({
      farmerId: uid,
      otpCode: body.otpCode,
    });

    if (verifyRes.ok === false) {
      res.status(verifyRes.status).json({
        errorCode: verifyRes.errorCode,
        error: verifyRes.error,
      });
      return;
    }

    res.json({
      ok: true,
      mobileNumber: verifyRes.mobileNumber,
      settings: smsScheduler.getFarmerSettings(uid),
    });
  });

  app.get('/api/reminders/status', requireAuth, (req: AuthRequest, res: Response) => {
    const uid = req.user!.uid;
    res.json({
      reminders: smsScheduler.listReminders(uid),
      logs: smsScheduler.listDeliveryLogs(uid),
      gateway: getSmsGatewayStatus(),
      nowIst: getNowIstParts(),
    });
  });

  app.post('/api/reminders/upsert', requireAuth, async (req: AuthRequest, res: Response) => {
    const uid = req.user!.uid;
    const body = req.body as {
      id?: string;
      farmId?: string;
      farmName?: string;
      cropName?: string;
      taskTitle?: string;
      description?: string;
      category?: string;
      reminderDate?: string;
      reminderTime?: string;
      smsEnabled?: boolean;
      smsConsent?: boolean;
      language?: string;
      completed?: boolean;
      cancelled?: boolean;
    };

    if (
      !body.id ||
      typeof body.id !== 'string' ||
      !body.farmId ||
      typeof body.farmId !== 'string' ||
      !body.taskTitle ||
      typeof body.taskTitle !== 'string' ||
      !body.reminderDate ||
      typeof body.reminderDate !== 'string'
    ) {
      res.status(400).json({
        errorCode: 'BAD_REQUEST',
        error: 'Reminder id, farmId, taskTitle, and reminderDate are required.',
      });
      return;
    }

    const result = smsScheduler.upsertReminder({
      id: body.id.trim().slice(0, 128),
      farmerId: uid,
      farmId: body.farmId.trim().slice(0, 128),
      farmName: (body.farmName || 'Farm').trim().slice(0, 120),
      cropName: (body.cropName || '').trim().slice(0, 100),
      taskTitle: body.taskTitle.trim().slice(0, 160),
      description: (body.description || '').trim().slice(0, 500),
      category: (body.category || 'Other').trim().slice(0, 60),
      reminderDate: body.reminderDate.trim().slice(0, 20),
      reminderTime: (body.reminderTime || '07:30 AM').trim().slice(0, 20),
      smsEnabled: Boolean(body.smsEnabled),
      smsConsent: Boolean(body.smsConsent),
      language: normalizeLang(body.language),
      completed: Boolean(body.completed),
      cancelled: Boolean(body.cancelled),
    });

    if (result.ok === false) {
      res.status(result.status).json({ error: result.error });
      return;
    }

    // If reminder is due immediately (within 24h window and <= now), trigger immediate server dispatch check
    try {
      const { utcMs } = istDateTimeToUtcMs(
        result.reminder.reminderDate,
        result.reminder.reminderTime
      );
      if (
        result.reminder.smsStatus === 'scheduled' &&
        utcMs <= Date.now()
      ) {
        await smsScheduler.processDueReminders();
      }
    } catch {
      // ignore invalid time edge case already validated
    }

    const latest = smsScheduler.getReminderById(result.reminder.id, uid) ?? result.reminder;
    res.json({
      reminder: latest,
      logs: smsScheduler.listDeliveryLogs(uid),
      gateway: getSmsGatewayStatus(),
    });
  });

  app.delete('/api/reminders/:id', requireAuth, (req: AuthRequest, res: Response) => {
    const uid = req.user!.uid;
    const id = req.params.id;
    if (!id) {
      res.status(400).json({ error: 'Reminder id is required.' });
      return;
    }
    smsScheduler.deleteReminder(id, uid);
    res.json({ ok: true });
  });

  app.post('/api/reminders/send-test', requireAuth, async (req: AuthRequest, res: Response) => {
    const uid = req.user!.uid;
    const body = req.body as {
      reminderId?: string;
      language?: string;
      farmName?: string;
      cropName?: string;
      taskTitle?: string;
    };

    try {
      const testRes = await smsScheduler.sendRegisteredTestSms({
        farmerId: uid,
        reminderId: body.reminderId,
        language: normalizeLang(body.language),
        farmName: body.farmName,
        cropName: body.cropName,
        taskTitle: body.taskTitle,
      });

      if (!testRes.ok) {
        res.status(testRes.log.httpStatus >= 400 ? testRes.log.httpStatus : 502).json({
          ok: false,
          log: testRes.log,
          error: testRes.log.errorMessage || 'SMS gateway rejected or could not send test SMS.',
        });
        return;
      }

      res.json({ ok: true, log: testRes.log });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Unable to send test SMS.',
      });
    }
  });

  app.post('/api/reminders/run-due', requireAuth, async (_req: AuthRequest, res: Response) => {
    try {
      const summary = await smsScheduler.processDueReminders();
      res.json({ ok: true, summary, nowIst: getNowIstParts() });
    } catch (err) {
      res.status(500).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Scheduler run failed.',
      });
    }
  });

  // 8. Paid Modules Subscription System (ONLY Agriculture Students & Lab Experts are paid; all Farmer modules stay 100% FREE)
  app.get('/api/subscriptions/status', requireAuth, (req: AuthRequest, res: Response) => {
    const uid = req.user!.uid;
    const isAdminUser =
      (req.user!.email || '').toLowerCase() === PRIMARY_ADMIN_EMAIL;
    res.json({
      plans: subscriptionStore.getPlans(),
      subscriptions: subscriptionStore.getUserSubscriptions(uid),
      consents: subscriptionStore.getUserConsents(uid),
      gateway: getPaymentGatewayStatus(),
      isAdmin: isAdminUser,
    });
  });

  app.put('/api/subscriptions/plans', requireAuth, (req: AuthRequest, res: Response) => {
    const isAdminUser =
      (req.user!.email || '').toLowerCase() === PRIMARY_ADMIN_EMAIL;
    if (!isAdminUser) {
      res.status(403).json({ error: 'Only administrator can modify subscription plan pricing.' });
      return;
    }
    const { moduleId, monthlyPriceInr, yearlyPriceInr, description } = req.body as {
      moduleId?: PaidModuleId;
      monthlyPriceInr?: number;
      yearlyPriceInr?: number;
      description?: string;
    };
    if (moduleId !== 'students' && moduleId !== 'labs') {
      res.status(400).json({ error: 'moduleId must be students or labs.' });
      return;
    }
    const monthly = Number(monthlyPriceInr);
    const yearly = Number(yearlyPriceInr);
    if (!Number.isFinite(monthly) || monthly < 1 || !Number.isFinite(yearly) || yearly < 1) {
      res.status(400).json({ error: 'Valid monthly and yearly INR prices are required.' });
      return;
    }
    const updated = subscriptionStore.updatePlanPrices({
      moduleId,
      monthlyPriceInr: monthly,
      yearlyPriceInr: yearly,
      description,
      adminUid: req.user!.uid,
    });
    res.json({ plan: updated, plans: subscriptionStore.getPlans() });
  });

  app.post('/api/subscriptions/legal-consent', requireAuth, (req: AuthRequest, res: Response) => {
    const uid = req.user!.uid;
    const { moduleId, age18Confirmed, termsAccepted, privacyAccepted, termsVersion, privacyVersion } =
      req.body as {
        moduleId?: PaidModuleId;
        age18Confirmed?: boolean;
        termsAccepted?: boolean;
        privacyAccepted?: boolean;
        termsVersion?: string;
        privacyVersion?: string;
      };
    if (moduleId !== 'students' && moduleId !== 'labs') {
      res.status(400).json({ error: 'Invalid paid module id.' });
      return;
    }
    if (!age18Confirmed || !termsAccepted || !privacyAccepted) {
      res.status(400).json({
        error: '18+ age verification, Terms & Conditions, and Privacy Policy consent are all required.',
      });
      return;
    }
    const record = subscriptionStore.recordLegalConsent({
      userId: uid,
      moduleId,
      age18Confirmed: true,
      termsAccepted: true,
      privacyAccepted: true,
      termsVersion: (termsVersion || '2026-12').slice(0, 40),
      privacyVersion: (privacyVersion || '2026-12').slice(0, 40),
    });
    res.json({ consent: record });
  });

  app.post('/api/subscriptions/create-order', requireAuth, async (req: AuthRequest, res: Response) => {
    const uid = req.user!.uid;
    const { moduleId, planCycle } = req.body as {
      moduleId?: PaidModuleId;
      planCycle?: BillingCycle;
    };
    if (moduleId !== 'students' && moduleId !== 'labs') {
      res.status(400).json({ error: 'Only students and labs modules require paid plans.' });
      return;
    }
    if (planCycle !== 'monthly' && planCycle !== 'yearly') {
      res.status(400).json({ error: 'planCycle must be monthly or yearly.' });
      return;
    }

    const consents = subscriptionStore.getUserConsents(uid);
    const modConsent = consents.find((c) => c.moduleId === moduleId);
    if (!modConsent || !modConsent.age18Confirmed || !modConsent.termsAccepted || !modConsent.privacyAccepted) {
      res.status(400).json({
        errorCode: 'CONSENT_REQUIRED',
        error: 'Confirm 18+ eligibility, Terms & Conditions, and Privacy Policy before payment.',
      });
      return;
    }

    const gateway = getPaymentGatewayStatus();
    if (!gateway.configured) {
      res.status(503).json({
        configured: false,
        errorCode: 'PAYMENT_GATEWAY_NOT_CONFIGURED',
        error: `Payment gateway is not configured on the server. Missing: ${gateway.missingFields.join(', ')}.`,
      });
      return;
    }

    const plan = subscriptionStore.getPlan(moduleId);
    const amountInr = planCycle === 'yearly' ? plan.yearlyPriceInr : plan.monthlyPriceInr;
    const amountPaise = Math.round(amountInr * 100);
    const keySecret = process.env.RAZORPAY_KEY_SECRET!.trim();
    const authToken = Buffer.from(`${gateway.keyId}:${keySecret}`).toString('base64');

    try {
      const rpResp = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${authToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: amountPaise,
          currency: 'INR',
          receipt: `km_${moduleId}_${uid.slice(0, 8)}_${Date.now()}`,
          notes: { userId: uid, moduleId, planCycle },
        }),
      });
      const rpData = (await rpResp.json()) as {
        id?: string;
        amount?: number;
        currency?: string;
        error?: { description?: string };
      };
      if (!rpResp.ok || !rpData.id) {
        res.status(rpResp.status >= 400 ? rpResp.status : 502).json({
          error: rpData.error?.description || 'Failed to create payment order with Razorpay.',
        });
        return;
      }

      subscriptionStore.savePendingOrder({
        orderId: rpData.id,
        userId: uid,
        moduleId,
        planCycle,
        amountInr,
      });

      res.json({
        configured: true,
        keyId: gateway.keyId,
        orderId: rpData.id,
        amountInr,
        amountPaise,
        currency: 'INR',
        moduleId,
        planCycle,
      });
    } catch (err) {
      res.status(502).json({
        error: err instanceof Error ? err.message : 'Unable to reach Razorpay Orders API.',
      });
    }
  });

  app.post('/api/subscriptions/verify-payment', requireAuth, async (req: AuthRequest, res: Response) => {
    const uid = req.user!.uid;
    const { orderId, paymentId, signature, moduleId } = req.body as {
      orderId?: string;
      paymentId?: string;
      signature?: string;
      moduleId?: PaidModuleId;
    };

    if (!orderId || !paymentId || !signature || (moduleId !== 'students' && moduleId !== 'labs')) {
      res.status(400).json({ error: 'orderId, paymentId, signature, and moduleId are required.' });
      return;
    }

    const gateway = getPaymentGatewayStatus();
    if (!gateway.configured) {
      res.status(503).json({
        errorCode: 'PAYMENT_GATEWAY_NOT_CONFIGURED',
        error: 'Payment gateway credentials missing on server.',
      });
      return;
    }

    const order = subscriptionStore.getOrder(orderId);
    if (!order || order.userId !== uid || order.moduleId !== moduleId) {
      res.status(403).json({ error: 'Order ownership or module verification failed.' });
      return;
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET!.trim();
    const validSig = verifyRazorpaySignature({ orderId, paymentId, signature, keySecret });
    if (!validSig) {
      res.status(400).json({ error: 'Invalid payment signature. Subscription not activated.' });
      return;
    }

    // Verify captured payment directly via Razorpay Payments API
    try {
      const authToken = Buffer.from(`${gateway.keyId}:${keySecret}`).toString('base64');
      const payResp = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(paymentId)}`, {
        headers: { Authorization: `Basic ${authToken}` },
      });
      const payData = (await payResp.json()) as {
        status?: string;
        amount?: number;
        order_id?: string;
        error?: { description?: string };
      };
      if (!payResp.ok || payData.order_id !== orderId || (payData.status !== 'captured' && payData.status !== 'authorized')) {
        res.status(402).json({
          error: payData.error?.description || `Payment not captured on Razorpay (status: ${payData.status || 'unknown'}).`,
        });
        return;
      }

      subscriptionStore.markOrderPaid(orderId);
      const subscription = subscriptionStore.activateVerifiedSubscription({
        userId: uid,
        moduleId: order.moduleId,
        planCycle: order.planCycle,
        amountInr: order.amountInr,
        provider: 'razorpay',
        orderId,
        paymentId,
      });

      res.json({ ok: true, subscription });
    } catch (err) {
      res.status(502).json({
        error: err instanceof Error ? err.message : 'Unable to verify payment with Razorpay.',
      });
    }
  });

  app.post('/api/subscriptions/cancel', requireAuth, (req: AuthRequest, res: Response) => {
    const uid = req.user!.uid;
    const { moduleId } = req.body as { moduleId?: PaidModuleId };
    if (moduleId !== 'students' && moduleId !== 'labs') {
      res.status(400).json({ error: 'Valid moduleId is required.' });
      return;
    }
    const updated = subscriptionStore.cancelSubscription(uid, moduleId);
    if (!updated) {
      res.status(404).json({ error: 'No subscription found for this module.' });
      return;
    }
    res.json({ ok: true, subscription: updated });
  });

  app.post('/api/subscriptions/admin-grant', requireAuth, (req: AuthRequest, res: Response) => {
    const isAdminUser =
      (req.user!.email || '').toLowerCase() === PRIMARY_ADMIN_EMAIL;
    if (!isAdminUser) {
      res.status(403).json({ error: 'Only administrator can issue verified institutional grants.' });
      return;
    }
    const { targetUserId, moduleId, planCycle } = req.body as {
      targetUserId?: string;
      moduleId?: PaidModuleId;
      planCycle?: BillingCycle;
    };
    if (!targetUserId || (moduleId !== 'students' && moduleId !== 'labs') || (planCycle !== 'monthly' && planCycle !== 'yearly')) {
      res.status(400).json({ error: 'targetUserId, moduleId, and planCycle are required.' });
      return;
    }
    const plan = subscriptionStore.getPlan(moduleId);
    const amountInr = planCycle === 'yearly' ? plan.yearlyPriceInr : plan.monthlyPriceInr;
    const subscription = subscriptionStore.activateVerifiedSubscription({
      userId: targetUserId,
      moduleId,
      planCycle,
      amountInr,
      provider: 'admin_grant',
      orderId: `admin_${Date.now()}`,
      paymentId: `grant_${req.user!.uid.slice(0, 8)}`,
    });
    res.json({ ok: true, subscription });
  });

  // 9. Privacy & Account Deletion Request API
  app.get('/api/privacy/requests', requireAuth, (req: AuthRequest, res: Response) => {
    res.json({ requests: subscriptionStore.listPrivacyRequests(req.user!.uid) });
  });

  app.post('/api/privacy/request', requireAuth, (req: AuthRequest, res: Response) => {
    const uid = req.user!.uid;
    const { requestType, reason } = req.body as {
      requestType?: 'data_export' | 'account_deletion';
      reason?: string;
    };
    if (requestType !== 'data_export' && requestType !== 'account_deletion') {
      res.status(400).json({ error: 'requestType must be data_export or account_deletion.' });
      return;
    }
    const record = subscriptionStore.createPrivacyRequest({
      userId: uid,
      email: req.user!.email || '',
      requestType,
      reason: reason || '',
    });
    if (requestType === 'account_deletion') {
      subscriptionStore.purgeUserRecords(uid);
    }
    res.json({ ok: true, request: record });
  });

  // On Vercel the CDN serves the frontend and api/index.ts calls this app.
  if (process.env.VERCEL) return app;

  // Dev vs Production frontend serving
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Krishi Mitra AI server listening on http://0.0.0.0:${port}`);
    smsScheduler.startScheduler(30000);
  });
  return app;
}

export const appPromise = startServer();
