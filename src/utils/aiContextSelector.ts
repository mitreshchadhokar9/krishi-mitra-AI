import {
  FarmerProfile,
  FarmerSchemeProfile,
  FarmerStudentRequest,
  FarmPlot,
  FarmReminder,
  FarmTask,
  GovScheme,
  LabReport,
  LanguageCode,
  MarketCropPrice,
  SavedScheme,
  SeedInspectionRecord,
  SoilReport,
  WeatherAlert,
  WeatherDay,
} from '../types/krishi';
import {
  analyzeSoilAndPredictCrop,
  extractMetricsFromSoilReport,
} from './soilAnalysis';
import {
  buildDefaultSchemeProfile,
  evaluateSchemesForProfile,
} from './schemeEligibility';

export interface SelectAiContextInput {
  query: string;
  category: string;
  language: LanguageCode;
  farmerProfile: FarmerProfile;
  farms: FarmPlot[];
  selectedFarm: FarmPlot | null;
  soilReports: SoilReport[];
  seedInspections: SeedInspectionRecord[];
  weatherForecast: WeatherDay[];
  weatherAlerts: WeatherAlert[];
  marketPrices: MarketCropPrice[];
  reminders: FarmReminder[];
  tasks: FarmTask[];
  schemes: GovScheme[];
  savedSchemes: SavedScheme[];
  schemeProfile: FarmerSchemeProfile | null;
  assistanceRequests: FarmerStudentRequest[];
  labReports: LabReport[];
}

export interface ContextSelectionResult {
  platformContext: Record<string, unknown>;
  contextDigest: string;
  matchedModules: string[];
}

function hasAnyKeyword(text: string, patterns: string[]): boolean {
  return patterns.some((p) => text.includes(p));
}

/**
 * Selects only the query-relevant, non-PII farmer records to minimize token usage
 * and Gemini response latency while preserving access to every Krishi Mitra module.
 */
export function selectRelevantAiContext(
  input: SelectAiContextInput
): ContextSelectionResult {
  const q = input.query.trim().toLowerCase();
  const cat = input.category.toLowerCase();
  const selectedFarm = input.selectedFarm ?? input.farms[0] ?? null;

  const isBroadQuery =
    hasAnyKeyword(q, [
      'all farm',
      'all my farm',
      'summary',
      'overview',
      'overall',
      'everything',
      'plan',
      'today',
      'what should i do',
      'full report',
      'सभी खेत',
      'संपूर्ण',
      'आज क्या',
      'योजना बना',
      'सर्व शेते',
      'संपूर्ण माहिती',
      'आज काय',
    ]);

  const needsSoil =
    cat.includes('soil') ||
    cat.includes('fertilizer') ||
    isBroadQuery ||
    hasAnyKeyword(q, [
      'soil',
      'ph',
      'npk',
      'nitrogen',
      'phosphorus',
      'potassium',
      'carbon',
      'zinc',
      'iron',
      'boron',
      'sulphur',
      'micronutrient',
      'fertilizer',
      'urea',
      'dap',
      'mop',
      'compost',
      'gypsum',
      'lime',
      'deficien',
      'मिट्टी',
      'मृदा',
      'खाद',
      'उर्वरक',
      'यूरिया',
      'नाइट्रोजन',
      'फॉस्फोरस',
      'पोटाश',
      'जिंक',
      'माती',
      'खत',
      'युरिया',
      'पालाश',
    ]);

  const needsSeed =
    cat.includes('crop care') ||
    isBroadQuery ||
    hasAnyKeyword(q, [
      'seed',
      'variety',
      'germination',
      'moisture',
      'batch',
      'expiry',
      'sowing',
      'बीज',
      'किस्म',
      'अंकुरण',
      'बुवाई',
      'बियाणे',
      'वाण',
      'उगवण',
      'पेरणी',
    ]);

  const needsWeather =
    cat.includes('irrigation') ||
    cat.includes('pest') ||
    cat.includes('crop care') ||
    isBroadQuery ||
    hasAnyKeyword(q, [
      'weather',
      'rain',
      'wind',
      'temp',
      'humidity',
      'spray',
      'irrigat',
      'water',
      'heat',
      'frost',
      'flood',
      'मौसम',
      'बारिश',
      'हवा',
      'सिंचाई',
      'छिड़काव',
      'पानी',
      'हवामान',
      'पाऊस',
      'फवारणी',
      'पाणी',
    ]);

  const needsMandi =
    cat.includes('market') ||
    cat.includes('harvest') ||
    isBroadQuery ||
    hasAnyKeyword(q, [
      'mandi',
      'price',
      'rate',
      'market',
      'sell',
      'apmc',
      'quintal',
      'harvest',
      'मंडी',
      'भाव',
      'बाजार',
      'दाम',
      'कटाई',
      'बाजारभाव',
      'दर',
      'विक्री',
      'काढणी',
    ]);

  const needsSchedule =
    isBroadQuery ||
    hasAnyKeyword(q, [
      'schedule',
      'reminder',
      'task',
      'alarm',
      'sms',
      'due',
      'tomorrow',
      'week',
      'next',
      'कार्य',
      'रिमाइंडर',
      'अलार्म',
      'कल',
      'सप्ताह',
      'वेळापत्रक',
      'कामे',
      'आठवण',
      'उद्या',
    ]);

  const needsSchemes =
    cat.includes('scheme') ||
    isBroadQuery ||
    hasAnyKeyword(q, [
      'scheme',
      'yojana',
      'subsidy',
      'kisan',
      'insurance',
      'bima',
      'kcc',
      'loan',
      'eligib',
      'kusum',
      'namo',
      'pkvy',
      'enam',
      'योजना',
      'सब्सिडी',
      'अनुदान',
      'बीमा',
      'पात्रता',
      'कर्ज',
      'विमा',
      'पात्र',
    ]);

  const needsCommunityLab =
    isBroadQuery ||
    hasAnyKeyword(q, [
      'student',
      'lab',
      'expert',
      'scientist',
      'research',
      'verified',
      'छात्र',
      'लैब',
      'प्रयोगशाला',
      'विशेषज्ञ',
      'विद्यार्थी',
      'तज्ज्ञ',
    ]);

  const matchedModules: string[] = ['region', 'farm'];
  const ctx: Record<string, unknown> = {
    loc: [input.farmerProfile.village, input.farmerProfile.district, input.farmerProfile.state]
      .filter(Boolean)
      .join(', '),
  };

  if (selectedFarm) {
    ctx.farm = {
      name: selectedFarm.name,
      loc: selectedFarm.location,
      area: `${selectedFarm.areaAcres} ${selectedFarm.areaUnit}`,
      soil: selectedFarm.soilType,
      crop: (selectedFarm.crops?.length ? selectedFarm.crops : [selectedFarm.crop]).join(', '),
      stage: selectedFarm.cropStage,
      sowing: selectedFarm.sowingDate,
      irrig: selectedFarm.irrigationMethod,
    };
  }

  if (isBroadQuery && input.farms.length > 1) {
    ctx.allFarms = input.farms.slice(0, 5).map((f) => ({
      name: f.name,
      crop: f.crop,
      area: `${f.areaAcres}${f.areaUnit === 'Hectares' ? 'ha' : 'ac'}`,
      stage: f.cropStage,
    }));
  }

  if (needsSoil && input.soilReports.length > 0) {
    matchedModules.push('soil');
    const targetReports = isBroadQuery
      ? input.soilReports.slice(0, 2)
      : [
          (selectedFarm
            ? input.soilReports.find((r) => r.farmId === selectedFarm.id)
            : undefined) ?? input.soilReports[0],
        ].filter(Boolean);

    ctx.soil = targetReports.map((r) => {
      const analysis = analyzeSoilAndPredictCrop({
        metrics: extractMetricsFromSoilReport(r),
        cropName: r.cropName || selectedFarm?.crop,
        soilType: r.soilType || selectedFarm?.soilType,
        season: r.season,
        language: 'en',
      });
      const vals = Object.fromEntries(
        analysis.parameters
          .filter((p) => p.status !== 'Not Provided' && p.value !== undefined)
          .map((p) => [p.key, `${p.value}${p.unit ? ` ${p.unit}` : ''}(${p.status})`])
      );
      return {
        farm: r.farmName,
        date: r.date,
        src: r.dataSource || (r.verifiedByLab ? 'Lab Report' : 'Manual Estimate'),
        tested: `${analysis.testedCount}/${analysis.totalParameters}`,
        score: `${analysis.score}/100`,
        vals,
        low: analysis.deficiencies.slice(0, 5),
        suitability: analysis.cropSuitability.rating,
      };
    });
  }

  if (needsSeed && input.seedInspections.length > 0) {
    matchedModules.push('seed');
    const cropHint = (selectedFarm?.crop || '').toLowerCase();
    const relevantSeeds = input.seedInspections
      .filter((s) => !cropHint || s.crop.toLowerCase().includes(cropHint) || q.includes(s.crop.toLowerCase()))
      .slice(0, 3);
    const seedList = relevantSeeds.length > 0 ? relevantSeeds : input.seedInspections.slice(0, 3);
    ctx.seeds = seedList.map((s) => ({
      crop: s.crop,
      var: s.variety,
      germ: s.germinationRate,
      moist: s.moistureContent,
      exp: s.expiryDate,
      rate: s.seedRateKgPerAcre || undefined,
      status: s.qualityStatus,
    }));
  }

  if (needsWeather && (input.weatherForecast.length > 0 || input.weatherAlerts.length > 0)) {
    matchedModules.push('weather');
    ctx.wx = {
      days: input.weatherForecast.slice(0, 3).map((w) => ({
        d: `${w.day}(${w.date})`,
        cond: w.condition,
        t: `${w.tempMin}-${w.tempMax}C`,
        rain: `${w.rainProb}%`,
        wind: `${w.windKmh}kmh`,
        spray: w.sprayWindow,
      })),
      alerts: input.weatherAlerts.slice(0, 2).map((a) => `${a.severity}:${a.title}`),
    };
  }

  if (needsMandi && input.marketPrices.length > 0) {
    matchedModules.push('mandi');
    const cropLower = (selectedFarm?.crop || '').toLowerCase();
    const prioritized = [...input.marketPrices]
      .sort((a, b) => {
        const aHit = (cropLower && a.crop.toLowerCase().includes(cropLower)) || q.includes(a.crop.toLowerCase()) ? 1 : 0;
        const bHit = (cropLower && b.crop.toLowerCase().includes(cropLower)) || q.includes(b.crop.toLowerCase()) ? 1 : 0;
        return bHit - aHit;
      })
      .slice(0, 5);
    ctx.mandi = prioritized.map((m) => ({
      crop: m.crop,
      mandi: `${m.mandi},${m.district}`,
      modal: m.modalPrice,
      range: `${m.minPrice}-${m.maxPrice}`,
      date: m.arrivalDate,
    }));
  }

  if (needsSchedule) {
    const openRem = input.reminders.filter((r) => !r.completed && !r.cancelled).slice(0, 5);
    const openTasks = input.tasks.filter((t) => !t.completed).slice(0, 4);
    if (openRem.length > 0 || openTasks.length > 0) {
      matchedModules.push('schedule');
      ctx.sched = {
        reminders: openRem.map((r) => `${r.taskTitle}@${r.reminderDate} ${r.reminderTime} IST(${r.farmName})`),
        tasks: openTasks.map((t) => `${t.title}(${t.dueDate})`),
      };
    }
  }

  if (needsSchemes && input.schemes.length > 0) {
    matchedModules.push('schemes');
    const effectiveProfile =
      input.schemeProfile ??
      buildDefaultSchemeProfile(input.farmerProfile.uid, input.farmerProfile, input.farms);
    const evaluated = evaluateSchemesForProfile(input.schemes, effectiveProfile, 'en');
    ctx.schemes = {
      land: `${effectiveProfile.totalLandArea} ${effectiveProfile.landUnit}(${effectiveProfile.farmerCategory})`,
      owner: effectiveProfile.ownershipType,
      irrig: effectiveProfile.hasIrrigation,
      saved: input.savedSchemes.slice(0, 5).map((s) => s.schemeName),
      eligible: evaluated.filter((e) => e.tier === 'eligible').map((e) => e.scheme.name),
      verify: evaluated.filter((e) => e.tier === 'potentially_eligible').map((e) => e.scheme.name),
    };
  }

  if (needsCommunityLab) {
    const advNotes = input.assistanceRequests
      .filter((a) => a.farmerId === input.farmerProfile.uid && (a.studentRecommendation || a.studentObservation))
      .slice(0, 3)
      .map((a) => ({ crop: a.cropName, issue: a.title, rec: a.studentRecommendation || a.studentObservation }));
    const labsOwned = input.labReports
      .filter((l) => l.farmerId === input.farmerProfile.uid)
      .slice(0, 2)
      .map((l) => ({ lab: l.labName, score: l.healthScore, status: l.status, recs: l.recommendations.slice(0, 2) }));
    if (advNotes.length > 0 || labsOwned.length > 0) {
      matchedModules.push('labs');
      ctx.experts = { student: advNotes, labs: labsOwned };
    }
  }

  const serialized = JSON.stringify(ctx);
  // Deterministic lightweight digest used in cache keys
  let hash = 2166136261;
  for (let i = 0; i < serialized.length; i += 1) {
    hash ^= serialized.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  return {
    platformContext: ctx,
    contextDigest: `${matchedModules.join('+')}:${(hash >>> 0).toString(36)}`,
    matchedModules,
  };
}
