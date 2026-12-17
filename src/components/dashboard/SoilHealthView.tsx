import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  Edit3,
  FileText,
  FlaskConical,
  Plus,
  ShieldCheck,
  Sprout,
  UploadCloud,
} from 'lucide-react';
import {
  CropSeason,
  FarmerProfile,
  FarmPlot,
  LanguageCode,
  SoilReport,
} from '../../types/krishi';
import { MODULE_TRANSLATIONS } from '../../data/moduleTranslations';
import {
  analyzeSoilAndPredictCrop,
  extractMetricsFromSoilReport,
  SoilInputMetrics,
} from '../../utils/soilAnalysis';

interface SoilHealthViewProps {
  farmerProfile?: FarmerProfile;
  farms: FarmPlot[];
  reports: SoilReport[];
  language?: LanguageCode;
  onCreateReport: (report: Omit<SoilReport, 'id' | 'farmerId'>, file?: File) => Promise<void>;
  onUpdateReport: (
    reportId: string,
    updates: Partial<Omit<SoilReport, 'id' | 'farmerId' | 'farmId'>>,
    file?: File
  ) => Promise<void>;
  onOpenFarms: () => void;
  onAskAiPlan?: (prompt: string) => void;
}

const SOIL_TEXT = {
  en: {
    dataSourceLabel: 'Report Source',
    labSource: 'Certified / Printed Lab Report',
    manualSource: 'Manual Field Estimate',
    cropLabel: 'Target Crop',
    cropPlaceholder: 'e.g., Soybean, Cotton, Onion, Wheat',
    seasonLabel: 'Cropping Season',
    soilTypeLabel: 'Soil Type',
    stateLabel: 'State',
    districtLabel: 'District',
    blankHint: 'Leave blank if not tested — untested nutrients are never scored as 0.',
    appBandNote: 'Score & rating band are application-defined on Indian SHC thresholds.',
    manualWarn: 'Manual estimate — confirm with a soil testing lab before heavy amendments.',
    partialWarn: 'Partial test report — score reflects only tested parameters.',
    chartHeading: 'Nutrient Adequacy Chart (% of Optimal SHC Level)',
    paramsHeading: '12-Parameter Soil Health Breakdown',
    predictionHeading: 'Crop Suitability & Soil Report Prediction',
    askAiBtn: 'Ask AI for Deep Soil & Fertilizer Plan',
    basalLabel: 'Basal Nutrition Plan',
    topDressLabel: 'Top-Dressing & Foliar Plan',
    limitingLabel: 'Limiting Factors',
    lockupLabel: 'pH / Salinity Lockup Risk',
    correctionLabel: 'Correction Actions',
    notTested: 'Not Provided',
    testedOf: 'tested',
    ecLabel: 'EC (dS/m)',
    sLabel: 'Sulphur S (ppm)',
    znLabel: 'Zinc Zn (ppm)',
    feLabel: 'Iron Fe (ppm)',
    cuLabel: 'Copper Cu (ppm)',
    bLabel: 'Boron B (ppm)',
    mnLabel: 'Manganese Mn (ppm)',
    bands: {
      Excellent: 'Excellent (85–100%)',
      Good: 'Good (70–84%)',
      Moderate: 'Moderate (50–69%)',
      Poor: 'Poor (30–49%)',
      Critical: 'Critical (<30%)',
    },
    ratings: {
      'High Suitability': 'High Suitability',
      'Moderate Suitability': 'Moderate Suitability',
      'Needs Correction First': 'Needs Correction First',
    },
  },
  hi: {
    dataSourceLabel: 'रिपोर्ट का स्रोत',
    labSource: 'प्रयोगशाला (Lab) परीक्षण रिपोर्ट',
    manualSource: 'अनुमानित / मैनुअल प्रविष्टि',
    cropLabel: 'लक्ष्य फसल',
    cropPlaceholder: 'उदा. सोयाबीन, कपास, प्याज, गेहूँ',
    seasonLabel: 'फसल मौसम',
    soilTypeLabel: 'मिट्टी का प्रकार',
    stateLabel: 'राज्य',
    districtLabel: 'जिला',
    blankHint: 'जो तत्व नहीं जांचा गया हो उसे खाली छोड़ें — बिना जांचे तत्व को 0 नहीं माना जाता।',
    appBandNote: 'स्वास्थ्य स्कोर भारतीय SHC मानकों पर आधारित ऐप-परिभाषित संकेतक है।',
    manualWarn: 'मैनुअल अनुमान — बड़े उर्वरक खर्च से पहले लैब जांच से पुष्टि करें।',
    partialWarn: 'आंशिक परीक्षण रिपोर्ट — स्कोर केवल परीक्षित तत्वों के आधार पर है।',
    chartHeading: 'पोषक तत्व पर्याप्तता चार्ट (आदर्श SHC स्तर का %)',
    paramsHeading: '12-पैरामीटर मिट्टी स्वास्थ्य विश्लेषण',
    predictionHeading: 'फसल उपयुक्तता और मिट्टी रिपोर्ट पूर्वानुमान',
    askAiBtn: 'AI से विस्तृत मिट्टी व उर्वरक योजना पाएं',
    basalLabel: 'आधार (बेसल) पोषण योजना',
    topDressLabel: 'टॉप-ड्रेसिंग एवं पर्णीय योजना',
    limitingLabel: 'सीमित करने वाले कारक',
    lockupLabel: 'pH / लवणता लॉकअप चेतावनी',
    correctionLabel: 'सुधार के कदम',
    notTested: 'उपलब्ध नहीं',
    testedOf: 'जांचे गए',
    ecLabel: 'EC (dS/m)',
    sLabel: 'सल्फर S (ppm)',
    znLabel: 'जिंक Zn (ppm)',
    feLabel: 'आयरन Fe (ppm)',
    cuLabel: 'कॉपर Cu (ppm)',
    bLabel: 'बोरॉन B (ppm)',
    mnLabel: 'मैंगनीज Mn (ppm)',
    bands: {
      Excellent: 'उत्कृष्ट (85–100%)',
      Good: 'अच्छा (70–84%)',
      Moderate: 'मध्यम (50–69%)',
      Poor: 'कमज़ोर (30–49%)',
      Critical: 'गंभीर (<30%)',
    },
    ratings: {
      'High Suitability': 'उच्च उपयुक्तता',
      'Moderate Suitability': 'मध्यम उपयुक्तता',
      'Needs Correction First': 'पहले मिट्टी सुधार आवश्यक',
    },
  },
  mr: {
    dataSourceLabel: 'अहवाल स्रोत',
    labSource: 'प्रयोगशाळा (Lab) तपासणी अहवाल',
    manualSource: 'अंदाजे / मॅन्युअल नोंद',
    cropLabel: 'लक्ष्य पीक',
    cropPlaceholder: 'उदा. सोयाबीन, कापूस, कांदा, गहू',
    seasonLabel: 'हंगाम',
    soilTypeLabel: 'मातीचा प्रकार',
    stateLabel: 'राज्य',
    districtLabel: 'जिल्हा',
    blankHint: 'न तपासलेले घटक रिकामे सोडा — न तपासलेले घटक कधीही 0 मानले जात नाहीत.',
    appBandNote: 'आरोग्य गुण भारतीय SHC मानकांवर आधारित ॲप-परिभाषित श्रेणी आहेत.',
    manualWarn: 'मॅन्युअल अंदाज — मोठ्या सुधारणा करण्यापूर्वी प्रयोगशाळेत खात्री करा.',
    partialWarn: 'अपूर्ण तपासणी अहवाल — गुण फक्त तपासलेल्या घटकांवर आधारित आहेत.',
    chartHeading: 'अन्नद्रव्य पर्याप्तता तक्ता (आदर्श SHC पातळीचा %)',
    paramsHeading: '१२-घटक माती आरोग्य विश्लेषण',
    predictionHeading: 'पीक उपयुक्तता व माती अहवाल अंदाज',
    askAiBtn: 'AI कडून सखोल माती व खत नियोजन मिळवा',
    basalLabel: 'पेरणीपूर्व (बेसल) खत नियोजन',
    topDressLabel: 'पुढील हप्ते व फवारणी नियोजन',
    limitingLabel: 'मर्यादा आणणारे घटक',
    lockupLabel: 'pH / क्षारता लॉकअप धोका',
    correctionLabel: 'सुधारणा उपाय',
    notTested: 'माहिती नाही',
    testedOf: 'तपासले',
    ecLabel: 'क्षारता EC (dS/m)',
    sLabel: 'सल्फर S (ppm)',
    znLabel: 'झिंक Zn (ppm)',
    feLabel: 'लोह Fe (ppm)',
    cuLabel: 'कॉपर Cu (ppm)',
    bLabel: 'बोरॉन B (ppm)',
    mnLabel: 'मँगनीज Mn (ppm)',
    bands: {
      Excellent: 'उत्कृष्ट (85–100%)',
      Good: 'चांगले (70–84%)',
      Moderate: 'मध्यम (50–69%)',
      Poor: 'कमकुवत (30–49%)',
      Critical: 'अतिदक्ष (<30%)',
    },
    ratings: {
      'High Suitability': 'उच्च उपयुक्तता',
      'Moderate Suitability': 'मध्यम उपयुक्तता',
      'Needs Correction First': 'आधी माती सुधारणा आवश्यक',
    },
  },
} as const;

function parseOptNum(raw: string): number | undefined {
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  const n = Number(trimmed);
  return Number.isFinite(n) && n >= 0 ? n : undefined;
}

function numToStr(n: number | undefined): string {
  return typeof n === 'number' && Number.isFinite(n) ? String(n) : '';
}

export const SoilHealthView: React.FC<SoilHealthViewProps> = ({
  farmerProfile,
  farms,
  reports,
  language = 'en',
  onCreateReport,
  onUpdateReport,
  onOpenFarms,
  onAskAiPlan,
}) => {
  const sCopy = MODULE_TRANSLATIONS[language].soil;
  const toasts = MODULE_TRANSLATIONS[language].toasts;
  const fCopy = MODULE_TRANSLATIONS[language].farms;
  const ext = SOIL_TEXT[language];

  const fileRef = useRef<HTMLInputElement | null>(null);
  const [farmFilterId, setFarmFilterId] = useState<string>('ALL');
  const [selectedReportId, setSelectedReportId] = useState<string>(reports[0]?.id ?? '');
  const [formMode, setFormMode] = useState<'none' | 'create' | 'edit'>('none');
  const [editingReportId, setEditingReportId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // Form inputs (no fake 0 defaults)
  const [farmId, setFarmId] = useState(farms[0]?.id ?? '');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [labName, setLabName] = useState('');
  const [dataSource, setDataSource] = useState<'Lab Report' | 'Manual Estimate'>('Lab Report');
  const [cropName, setCropName] = useState(farms[0]?.crop ?? '');
  const [soilType, setSoilType] = useState(farms[0]?.soilType ?? '');
  const [season, setSeason] = useState<CropSeason>('Kharif');
  const [stateName, setStateName] = useState(farmerProfile?.state ?? '');
  const [districtName, setDistrictName] = useState(farmerProfile?.district ?? '');

  const [ph, setPh] = useState('');
  const [ec, setEc] = useState('');
  const [organicCarbon, setOrganicCarbon] = useState('');
  const [nitrogen, setNitrogen] = useState('');
  const [phosphorus, setPhosphorus] = useState('');
  const [potassium, setPotassium] = useState('');
  const [sulphur, setSulphur] = useState('');
  const [zinc, setZinc] = useState('');
  const [iron, setIron] = useState('');
  const [copper, setCopper] = useState('');
  const [boron, setBoron] = useState('');
  const [manganese, setManganese] = useState('');
  const [recommendationsText, setRecommendationsText] = useState('');
  const [reportFile, setReportFile] = useState<File | undefined>(undefined);

  // Interactive prediction simulator overrides for selected report
  const [simCrop, setSimCrop] = useState<string>('');
  const [simSeason, setSimSeason] = useState<CropSeason | ''>('');

  const filteredReports =
    farmFilterId === 'ALL' ? reports : reports.filter((r) => r.farmId === farmFilterId);

  const activeReport =
    filteredReports.find((r) => r.id === selectedReportId) ?? filteredReports[0] ?? null;

  const activeFarmForReport = activeReport
    ? farms.find((f) => f.id === activeReport.farmId)
    : undefined;

  const liveFormMetrics: SoilInputMetrics = useMemo(
    () => ({
      ph: parseOptNum(ph),
      electricalConductivity: parseOptNum(ec),
      organicCarbon: parseOptNum(organicCarbon),
      nitrogen: parseOptNum(nitrogen),
      phosphorus: parseOptNum(phosphorus),
      potassium: parseOptNum(potassium),
      sulphur: parseOptNum(sulphur),
      zinc: parseOptNum(zinc),
      iron: parseOptNum(iron),
      copper: parseOptNum(copper),
      boron: parseOptNum(boron),
      manganese: parseOptNum(manganese),
    }),
    [ph, ec, organicCarbon, nitrogen, phosphorus, potassium, sulphur, zinc, iron, copper, boron, manganese]
  );

  const liveFormAnalysis = useMemo(
    () =>
      analyzeSoilAndPredictCrop({
        metrics: liveFormMetrics,
        cropName,
        soilType,
        season,
        stateName,
        districtName,
        language,
      }),
    [liveFormMetrics, cropName, soilType, season, stateName, districtName, language]
  );

  const activeAnalysis = useMemo(() => {
    if (!activeReport) return null;
    const metrics = extractMetricsFromSoilReport(activeReport);
    return analyzeSoilAndPredictCrop({
      metrics,
      cropName:
        simCrop.trim() || activeReport.cropName || activeFarmForReport?.crop || '',
      soilType: activeReport.soilType || activeFarmForReport?.soilType || '',
      season: simSeason || activeReport.season || 'Kharif',
      stateName: activeReport.stateName || farmerProfile?.state || '',
      districtName: activeReport.districtName || farmerProfile?.district || '',
      language,
    });
  }, [activeReport, activeFarmForReport, simCrop, simSeason, farmerProfile, language]);

  const openCreateForm = () => {
    const defaultFarm = farms[0];
    setFormMode('create');
    setEditingReportId(null);
    setFarmId(defaultFarm?.id ?? '');
    setDate(new Date().toISOString().slice(0, 10));
    setLabName('');
    setDataSource('Lab Report');
    setCropName(defaultFarm?.crop ?? '');
    setSoilType(defaultFarm?.soilType ?? '');
    setSeason('Kharif');
    setStateName(farmerProfile?.state ?? '');
    setDistrictName(farmerProfile?.district ?? '');
    setPh('');
    setEc('');
    setOrganicCarbon('');
    setNitrogen('');
    setPhosphorus('');
    setPotassium('');
    setSulphur('');
    setZinc('');
    setIron('');
    setCopper('');
    setBoron('');
    setManganese('');
    setRecommendationsText('');
    setReportFile(undefined);
    setErrorMsg(null);
  };

  const openEditForm = (rep: SoilReport) => {
    const linkedFarm = farms.find((f) => f.id === rep.farmId);
    setFormMode('edit');
    setEditingReportId(rep.id);
    setFarmId(rep.farmId);
    setDate(rep.date);
    setLabName(rep.labName);
    setDataSource(rep.dataSource ?? (rep.verifiedByLab ? 'Lab Report' : 'Manual Estimate'));
    setCropName(rep.cropName ?? linkedFarm?.crop ?? '');
    setSoilType(rep.soilType ?? linkedFarm?.soilType ?? '');
    setSeason(rep.season ?? 'Kharif');
    setStateName(rep.stateName ?? farmerProfile?.state ?? '');
    setDistrictName(rep.districtName ?? farmerProfile?.district ?? '');
    setPh(numToStr(rep.ph));
    setEc(numToStr(rep.electricalConductivity));
    setOrganicCarbon(numToStr(rep.organicCarbon));
    setNitrogen(numToStr(rep.nitrogen));
    setPhosphorus(numToStr(rep.phosphorus));
    setPotassium(numToStr(rep.potassium));
    setSulphur(numToStr(rep.sulphur));
    setZinc(numToStr(rep.zinc));
    setIron(numToStr(rep.iron));
    setCopper(numToStr(rep.copper));
    setBoron(numToStr(rep.boron));
    setManganese(numToStr(rep.manganese));
    setRecommendationsText(rep.recommendations.join('\n'));
    setReportFile(undefined);
    setErrorMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetFarm = farms.find((f) => f.id === farmId);
    if (formMode === 'create' && !targetFarm) {
      setErrorMsg(sCopy.selectFarmLabel);
      return;
    }
    if (!labName.trim()) {
      setErrorMsg(sCopy.labNameLabel);
      return;
    }
    if (liveFormAnalysis.testedCount === 0) {
      setErrorMsg(ext.blankHint);
      return;
    }

    const manualRecs = recommendationsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    const mergedRecs =
      manualRecs.length > 0 ? manualRecs.slice(0, 12) : liveFormAnalysis.recommendedActions.slice(0, 10);

    const payloadBase: Omit<SoilReport, 'id' | 'farmerId' | 'farmId' | 'farmName'> = {
      date,
      labName: labName.trim(),
      ...liveFormMetrics,
      cropName: cropName.trim() || undefined,
      soilType: soilType.trim() || undefined,
      stateName: stateName.trim() || undefined,
      districtName: districtName.trim() || undefined,
      season,
      dataSource,
      predictionSummary: `${liveFormAnalysis.cropSuitability.rating} (${liveFormAnalysis.score}% · ${liveFormAnalysis.testedCount}/12 tested). ${liveFormAnalysis.cropSuitability.expectedYieldImpact}`.slice(
        0,
        580
      ),
      testedParameterCount: liveFormAnalysis.testedCount,
      healthScore: liveFormAnalysis.score,
      status: liveFormAnalysis.summaryStatus,
      recommendations: mergedRecs,
    };

    setSaving(true);
    setErrorMsg(null);
    setStatusMsg(null);

    try {
      if (formMode === 'edit' && editingReportId) {
        await onUpdateReport(editingReportId, payloadBase, reportFile);
        setStatusMsg(toasts.soilUpdated);
      } else if (targetFarm) {
        await onCreateReport(
          {
            ...payloadBase,
            farmId: targetFarm.id,
            farmName: targetFarm.name,
          },
          reportFile
        );
        setStatusMsg(toasts.soilSaved);
      }
      setFormMode('none');
      setEditingReportId(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : toasts.actionFailed);
    } finally {
      setSaving(false);
    }
  };

  const testedChartItems = activeAnalysis
    ? activeAnalysis.parameters.filter((p) => p.scorePercent !== null)
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif-heading font-bold text-2xl text-[#14291B] tracking-tight">
            {sCopy.title}
          </h1>
          <p className="text-sm text-[#4A6151] mt-0.5">{sCopy.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {farms.length > 0 && (
            <select
              aria-label={sCopy.selectFarmLabel}
              value={farmFilterId}
              onChange={(e) => setFarmFilterId(e.target.value)}
              className="px-3.5 py-2 text-xs font-medium bg-white border border-[#DDE3D5] rounded-xl text-[#14291B] focus:outline-none focus:border-[#19733D] cursor-pointer"
            >
              <option value="ALL">
                {language === 'hi' ? 'सभी खेत' : language === 'mr' ? 'सर्व शेते' : 'All Farms'} (
                {reports.length})
              </option>
              {farms.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          )}

          {farms.length > 0 && (
            <button
              type="button"
              onClick={() => (formMode === 'none' ? openCreateForm() : setFormMode('none'))}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-[#19733D] hover:bg-[#145A30] rounded-xl cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{formMode !== 'none' ? sCopy.closeFormBtn : sCopy.uploadReportBtn}</span>
            </button>
          )}
        </div>
      </div>

      {statusMsg && (
        <div className="p-3.5 rounded-xl bg-[#E7EDE0] border border-[#CFD9C4] text-xs font-medium text-[#14291B]">
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#991B1B]">
          {errorMsg}
        </div>
      )}

      {formMode !== 'none' && (
        <form
          onSubmit={handleSubmit}
          className="bg-white border border-[#DDE3D5] rounded-2xl p-5 sm:p-6 space-y-5 shadow-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-serif-heading font-semibold text-lg text-[#14291B]">
                {sCopy.formHeading}
              </h2>
              <p className="text-xs text-[#4A6151] mt-0.5">{ext.blankHint}</p>
            </div>
            <div className="px-3.5 py-2 rounded-xl bg-[#FFFDF0] border border-[#DDE3D5] text-xs font-semibold text-[#14291B] tabular-nums">
              {sCopy.scoreLabel}:{' '}
              <span className="text-[#19733D] font-bold">{liveFormAnalysis.score}%</span> ·{' '}
              {liveFormAnalysis.testedCount}/12 {ext.testedOf}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {formMode === 'create' && (
              <div>
                <label className="block text-xs font-semibold text-[#14291B] mb-1">
                  {sCopy.selectFarmLabel}
                </label>
                <select
                  value={farmId}
                  onChange={(e) => {
                    const nextFarm = farms.find((f) => f.id === e.target.value);
                    setFarmId(e.target.value);
                    if (nextFarm) {
                      setCropName(nextFarm.crop || '');
                      setSoilType(nextFarm.soilType || '');
                    }
                  }}
                  className="w-full px-3 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl focus:outline-none focus:border-[#19733D]"
                >
                  {farms.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-[#14291B] mb-1">
                {sCopy.testDateLabel}
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 text-sm tabular-nums bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14291B] mb-1">
                {sCopy.labNameLabel}
              </label>
              <input
                type="text"
                required
                placeholder={sCopy.labNamePlaceholder}
                value={labName}
                onChange={(e) => setLabName(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14291B] mb-1">
                {ext.dataSourceLabel}
              </label>
              <select
                value={dataSource}
                onChange={(e) =>
                  setDataSource(e.target.value as 'Lab Report' | 'Manual Estimate')
                }
                className="w-full px-3 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
              >
                <option value="Lab Report">{ext.labSource}</option>
                <option value="Manual Estimate">{ext.manualSource}</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#14291B] mb-1">
                {ext.cropLabel}
              </label>
              <input
                type="text"
                placeholder={ext.cropPlaceholder}
                value={cropName}
                onChange={(e) => setCropName(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14291B] mb-1">
                {ext.seasonLabel}
              </label>
              <select
                value={season}
                onChange={(e) => setSeason(e.target.value as CropSeason)}
                className="w-full px-3 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
              >
                <option value="Kharif">Kharif</option>
                <option value="Rabi">Rabi</option>
                <option value="Zaid">Zaid</option>
                <option value="Perennial">Perennial</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14291B] mb-1">
                {ext.soilTypeLabel}
              </label>
              <input
                type="text"
                value={soilType}
                onChange={(e) => setSoilType(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14291B] mb-1">
                {ext.stateLabel} / {ext.districtLabel}
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder={ext.stateLabel}
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                />
                <input
                  type="text"
                  placeholder={ext.districtLabel}
                  value={districtName}
                  onChange={(e) => setDistrictName(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                />
              </div>
            </div>
          </div>

          {/* 12 Soil Health Card Parameters */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#14291B] mb-1">
                {sCopy.phLabel}
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="14"
                placeholder="6.0–8.5"
                value={ph}
                onChange={(e) => setPh(e.target.value)}
                className="w-full px-3 py-2 text-sm tabular-nums bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14291B] mb-1">
                {ext.ecLabel}
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="50"
                placeholder="< 1.0"
                value={ec}
                onChange={(e) => setEc(e.target.value)}
                className="w-full px-3 py-2 text-sm tabular-nums bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14291B] mb-1">
                {sCopy.ocLabel}
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="20"
                placeholder="0.50–0.75"
                value={organicCarbon}
                onChange={(e) => setOrganicCarbon(e.target.value)}
                className="w-full px-3 py-2 text-sm tabular-nums bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14291B] mb-1">
                {sCopy.nLabel}
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="5000"
                placeholder="280–560"
                value={nitrogen}
                onChange={(e) => setNitrogen(e.target.value)}
                className="w-full px-3 py-2 text-sm tabular-nums bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14291B] mb-1">
                {sCopy.pLabel}
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="5000"
                placeholder="10–25"
                value={phosphorus}
                onChange={(e) => setPhosphorus(e.target.value)}
                className="w-full px-3 py-2 text-sm tabular-nums bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14291B] mb-1">
                {sCopy.kLabel}
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="5000"
                placeholder="120–280"
                value={potassium}
                onChange={(e) => setPotassium(e.target.value)}
                className="w-full px-3 py-2 text-sm tabular-nums bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14291B] mb-1">
                {ext.sLabel}
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="1000"
                placeholder="> 10"
                value={sulphur}
                onChange={(e) => setSulphur(e.target.value)}
                className="w-full px-3 py-2 text-sm tabular-nums bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14291B] mb-1">
                {ext.znLabel}
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="500"
                placeholder="> 0.6"
                value={zinc}
                onChange={(e) => setZinc(e.target.value)}
                className="w-full px-3 py-2 text-sm tabular-nums bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14291B] mb-1">
                {ext.feLabel}
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="500"
                placeholder="> 4.5"
                value={iron}
                onChange={(e) => setIron(e.target.value)}
                className="w-full px-3 py-2 text-sm tabular-nums bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14291B] mb-1">
                {ext.cuLabel}
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="500"
                placeholder="> 0.2"
                value={copper}
                onChange={(e) => setCopper(e.target.value)}
                className="w-full px-3 py-2 text-sm tabular-nums bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14291B] mb-1">
                {ext.bLabel}
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="500"
                placeholder="> 0.5"
                value={boron}
                onChange={(e) => setBoron(e.target.value)}
                className="w-full px-3 py-2 text-sm tabular-nums bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14291B] mb-1">
                {ext.mnLabel}
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="500"
                placeholder="> 2.0"
                value={manganese}
                onChange={(e) => setManganese(e.target.value)}
                className="w-full px-3 py-2 text-sm tabular-nums bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#14291B] mb-1">
                {sCopy.recsHeading} (auto-generated if left blank)
              </label>
              <textarea
                rows={3}
                value={recommendationsText}
                onChange={(e) => setRecommendationsText(e.target.value)}
                placeholder={liveFormAnalysis.recommendedActions[0] || sCopy.recBalanced}
                className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl focus:outline-none focus:border-[#19733D]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14291B] mb-1">
                {sCopy.uploadFileLabel}
              </label>
              <input
                ref={fileRef}
                type="file"
                accept=".pdf,image/*"
                onChange={(e) => setReportFile(e.target.files?.[0])}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="w-full h-[84px] inline-flex flex-col items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#19733D] bg-[#E7EDE0] hover:bg-[#D8E2CE] rounded-xl cursor-pointer border border-dashed border-[#19733D]/30"
              >
                <UploadCloud className="w-5 h-5" />
                <span>{reportFile ? reportFile.name : sCopy.uploadFileLabel}</span>
              </button>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setFormMode('none')}
              className="px-4 py-2 text-sm text-[#4A6151] cursor-pointer"
            >
              {fCopy.cancelBtn}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 text-sm font-semibold text-white bg-[#19733D] hover:bg-[#145A30] disabled:opacity-60 rounded-xl cursor-pointer"
            >
              {saving ? sCopy.savingBtn : sCopy.saveReportBtn}
            </button>
          </div>
        </form>
      )}

      {farms.length === 0 ? (
        <div className="bg-white border border-[#DDE3D5] rounded-2xl p-8 text-center shadow-xs space-y-3">
          <FlaskConical className="w-8 h-8 text-[#19733D] mx-auto" />
          <p className="text-sm text-[#4A6151] max-w-md mx-auto">{sCopy.noFarmsNotice}</p>
          <button
            type="button"
            onClick={onOpenFarms}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-[#19733D] hover:bg-[#145A30] rounded-xl cursor-pointer"
          >
            {sCopy.goToFarmsBtn}
          </button>
        </div>
      ) : !activeReport || !activeAnalysis ? (
        <div className="bg-white border border-[#DDE3D5] rounded-2xl p-8 text-center shadow-xs space-y-3">
          <FlaskConical className="w-8 h-8 text-[#19733D] mx-auto" />
          <p className="text-sm text-[#4A6151] max-w-md mx-auto">{sCopy.noReportsEmpty}</p>
          <button
            type="button"
            onClick={openCreateForm}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-[#19733D] hover:bg-[#145A30] rounded-xl cursor-pointer"
          >
            {sCopy.uploadReportBtn}
          </button>
        </div>
      ) : (
        <>
          {/* Source / Partial Warnings */}
          {(activeReport.dataSource === 'Manual Estimate' || activeAnalysis.isPartial) && (
            <div className="flex flex-wrap gap-2">
              {activeReport.dataSource === 'Manual Estimate' && !activeReport.verifiedByLab && (
                <div className="flex-1 min-w-[260px] p-3 rounded-xl bg-[#FEF3C7] border border-[#FDE68A] text-xs font-medium text-[#92400E] flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{ext.manualWarn}</span>
                </div>
              )}
              {activeAnalysis.isPartial && (
                <div className="flex-1 min-w-[260px] p-3 rounded-xl bg-[#FFFDF0] border border-[#DDE3D5] text-xs font-medium text-[#385040] flex items-center gap-2">
                  <FlaskConical className="w-4 h-4 shrink-0 text-[#19733D]" />
                  <span>
                    {ext.partialWarn} ({activeAnalysis.testedCount} / 12 {ext.testedOf})
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Top Row: Circular Health Gauge + SVG Bar Chart */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4 bg-white border border-[#DDE3D5] rounded-2xl p-5 flex flex-col justify-between shadow-xs space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-[#4A6151]">{sCopy.scoreLabel}</p>
                  <p className="text-[11px] text-[#4A6151]">{ext.appBandNote}</p>
                </div>
                <button
                  type="button"
                  onClick={() => openEditForm(activeReport)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#19733D] hover:underline cursor-pointer shrink-0"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>{fCopy.editBtn}</span>
                </button>
              </div>

              {/* SVG Circular Ring */}
              <div className="flex items-center gap-5 py-1">
                <div className="relative w-28 h-28 shrink-0">
                  <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                    <circle
                      cx="60"
                      cy="60"
                      r="50"
                      fill="none"
                      stroke="#E7EDE0"
                      strokeWidth="12"
                    />
                    <circle
                      cx="60"
                      cy="60"
                      r="50"
                      fill="none"
                      stroke={
                        activeAnalysis.score >= 70
                          ? '#19733D'
                          : activeAnalysis.score >= 50
                          ? '#D97706'
                          : '#DC2626'
                      }
                      strokeWidth="12"
                      strokeLinecap="round"
                      strokeDasharray={Math.PI * 100}
                      strokeDashoffset={
                        Math.PI * 100 * (1 - Math.min(100, Math.max(0, activeAnalysis.score)) / 100)
                      }
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="font-serif-heading font-bold text-2xl text-[#14291B] tabular-nums">
                      {activeAnalysis.score}%
                    </span>
                    <span className="text-[10px] font-semibold text-[#4A6151]">
                      {activeAnalysis.testedCount}/12 {ext.testedOf}
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span
                    className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      activeAnalysis.score >= 70
                        ? 'bg-[#E3F1E8] text-[#19733D]'
                        : activeAnalysis.score >= 50
                        ? 'bg-[#FEF3C7] text-[#92400E]'
                        : 'bg-[#FEE2E2] text-[#991B1B]'
                    }`}
                  >
                    {ext.bands[activeAnalysis.bandLabel]}
                  </span>
                  <p className="text-xs font-semibold text-[#14291B]">
                    {activeReport.farmName}
                  </p>
                  <p className="text-xs text-[#4A6151]">
                    {sCopy.labPrefix} {activeReport.labName}
                  </p>
                  <p className="text-[11px] text-[#4A6151] tabular-nums">{activeReport.date}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-[#EAEEE3] text-xs space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  {activeReport.verifiedByLab ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#E3F1E8] text-[#19733D]">
                      <ShieldCheck className="w-3 h-3" />
                      <span>{sCopy.verifiedBadge}</span>
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#FFFDF0] border border-[#DDE3D5] text-[#4A6151]">
                      {activeReport.dataSource || ext.labSource}
                    </span>
                  )}
                  {activeReport.reportFileUrl && (
                    <a
                      href={activeReport.reportFileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[#19733D] font-semibold hover:underline"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>{activeReport.reportFileName || sCopy.viewReportBtn}</span>
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* SVG Bar Chart Comparison */}
            <div className="lg:col-span-8 bg-white border border-[#DDE3D5] rounded-2xl p-5 shadow-xs space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-serif-heading font-semibold text-base text-[#14291B]">
                  {ext.chartHeading}
                </h2>
                <div className="flex items-center gap-3 text-[11px] text-[#4A6151]">
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-sm bg-[#19733D]" /> Optimal
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-sm bg-[#D97706]" /> Medium
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-sm bg-[#DC2626]" /> Critical
                  </span>
                </div>
              </div>

              {testedChartItems.length === 0 ? (
                <p className="text-xs text-[#4A6151] py-8 text-center">{ext.blankHint}</p>
              ) : (
                <div className="overflow-x-auto">
                  <svg
                    viewBox={`0 0 ${Math.max(480, testedChartItems.length * 56)} 180`}
                    className="w-full min-w-[440px] h-44"
                    role="img"
                    aria-label={ext.chartHeading}
                  >
                    {[25, 50, 75, 100].map((grid) => {
                      const y = 140 - grid * 1.15;
                      return (
                        <g key={grid}>
                          <line
                            x1="32"
                            y1={y}
                            x2={Math.max(470, testedChartItems.length * 56 - 10)}
                            y2={y}
                            stroke="#EAEEE3"
                            strokeDasharray="3 3"
                          />
                          <text x="4" y={y + 4} fontSize="10" fill="#64748B">
                            {grid}%
                          </text>
                        </g>
                      );
                    })}
                    {testedChartItems.map((item, idx) => {
                      const barW = 28;
                      const x = 42 + idx * 54;
                      const pct = item.scorePercent ?? 0;
                      const barH = Math.max(6, pct * 1.15);
                      const y = 140 - barH;
                      const fill =
                        item.severityColor === 'green'
                          ? '#19733D'
                          : item.severityColor === 'yellow'
                          ? '#D97706'
                          : '#DC2626';
                      const shortCode = item.key
                        .replace('electricalConductivity', 'EC')
                        .replace('organicCarbon', 'OC')
                        .replace('nitrogen', 'N')
                        .replace('phosphorus', 'P')
                        .replace('potassium', 'K')
                        .replace('sulphur', 'S')
                        .replace('zinc', 'Zn')
                        .replace('iron', 'Fe')
                        .replace('copper', 'Cu')
                        .replace('boron', 'B')
                        .replace('manganese', 'Mn')
                        .replace('ph', 'pH');
                      return (
                        <g key={item.key}>
                          <title>
                            {`${item.label}: ${item.value} ${item.unit} (${item.status} · ${pct}%)`}
                          </title>
                          <rect x={x} y={y} width={barW} height={barH} rx="6" fill={fill} />
                          <text
                            x={x + barW / 2}
                            y={y - 5}
                            textAnchor="middle"
                            fontSize="10"
                            fontWeight="600"
                            fill="#14291B"
                          >
                            {pct}%
                          </text>
                          <text
                            x={x + barW / 2}
                            y="158"
                            textAnchor="middle"
                            fontSize="11"
                            fontWeight="600"
                            fill="#385040"
                          >
                            {shortCode}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>
              )}
            </div>
          </div>

          {/* 12-Parameter SHC Grid */}
          <div className="space-y-3">
            <h2 className="font-serif-heading font-semibold text-base text-[#14291B]">
              {ext.paramsHeading}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
              {activeAnalysis.parameters.map((param) => {
                const badgeCls =
                  param.severityColor === 'green'
                    ? 'bg-[#E3F1E8] text-[#19733D]'
                    : param.severityColor === 'yellow'
                    ? 'bg-[#FEF3C7] text-[#92400E]'
                    : param.severityColor === 'red'
                    ? 'bg-[#FEE2E2] text-[#991B1B]'
                    : 'bg-[#F3F4F6] text-[#4B5563]';
                const barCls =
                  param.severityColor === 'green'
                    ? 'bg-[#19733D]'
                    : param.severityColor === 'yellow'
                    ? 'bg-[#D97706]'
                    : param.severityColor === 'red'
                    ? 'bg-[#DC2626]'
                    : 'bg-[#D1D5DB]';

                return (
                  <div
                    key={param.key}
                    className={`rounded-2xl p-4 border flex flex-col justify-between space-y-2.5 shadow-xs ${
                      param.status === 'Not Provided'
                        ? 'bg-[#FAFAFA] border-[#EAEEE3] opacity-80'
                        : 'bg-white border-[#DDE3D5]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold text-[#14291B]">{param.label}</p>
                        <p className="text-[11px] text-[#4A6151]">{param.optimalRangeText}</p>
                      </div>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${badgeCls}`}>
                        {param.status === 'Not Provided' ? ext.notTested : param.status}
                      </span>
                    </div>

                    <div>
                      <p className="font-bold text-xl text-[#14291B] tabular-nums">
                        {param.value !== undefined ? (
                          <>
                            {param.value}{' '}
                            <span className="text-xs font-normal text-[#4A6151]">{param.unit}</span>
                          </>
                        ) : (
                          <span className="text-sm font-medium text-[#6B7280]">{ext.notTested}</span>
                        )}
                      </p>
                      <div className="mt-1.5 w-full h-1.5 bg-[#E7EDE0] rounded-full overflow-hidden">
                        <div
                          className={`h-full ${barCls} rounded-full`}
                          style={{ width: `${param.scorePercent ?? 0}%` }}
                        />
                      </div>
                    </div>

                    <div className="text-[11px] leading-relaxed text-[#4A6151] space-y-1">
                      <p>{param.effectText}</p>
                      {param.value !== undefined && param.scorePercent !== null && param.scorePercent < 95 && (
                        <p className="text-[#14291B] font-medium">
                          → {param.recommendationText}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Crop Suitability & Prediction Panel */}
          <div className="bg-white border border-[#DDE3D5] rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Sprout className="w-5 h-5 text-[#19733D]" />
                <div>
                  <h2 className="font-serif-heading font-semibold text-lg text-[#14291B]">
                    {ext.predictionHeading}
                  </h2>
                  <p className="text-xs text-[#4A6151]">
                    {activeAnalysis.cropSuitability.crop} ·{' '}
                    {simSeason || activeReport.season || 'Kharif'}
                    {activeReport.soilType || activeFarmForReport?.soilType
                      ? ` · ${activeReport.soilType || activeFarmForReport?.soilType}`
                      : ''}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={simCrop}
                  onChange={(e) => setSimCrop(e.target.value)}
                  placeholder={activeReport.cropName || activeFarmForReport?.crop || ext.cropPlaceholder}
                  aria-label={ext.cropLabel}
                  className="px-3 py-1.5 text-xs bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                />
                <select
                  value={simSeason || activeReport.season || 'Kharif'}
                  onChange={(e) => setSimSeason(e.target.value as CropSeason)}
                  aria-label={ext.seasonLabel}
                  className="px-3 py-1.5 text-xs bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                >
                  <option value="Kharif">Kharif</option>
                  <option value="Rabi">Rabi</option>
                  <option value="Zaid">Zaid</option>
                  <option value="Perennial">Perennial</option>
                </select>
                {onAskAiPlan && (
                  <button
                    type="button"
                    onClick={() => {
                      const testedSummary = activeAnalysis.parameters
                        .filter((p) => p.value !== undefined)
                        .map((p) => `${p.label}=${p.value}${p.unit}(${p.status})`)
                        .join(', ');
                      onAskAiPlan(
                        `Analyze my soil report for ${activeReport.farmName} (Crop: ${activeAnalysis.cropSuitability.crop}, Season: ${simSeason || activeReport.season || 'Kharif'}, Score: ${activeAnalysis.score}% [${activeAnalysis.testedCount}/12 tested], Values: ${testedSummary}). Provide a step-by-step crop fertilizer & soil correction plan.`
                      );
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#19733D] hover:bg-[#145A30] rounded-xl cursor-pointer"
                  >
                    <Bot className="w-3.5 h-3.5" />
                    <span>{ext.askAiBtn}</span>
                  </button>
                )}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#FFFDF0] border border-[#DDE3D5] space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-sm text-[#14291B]">
                  {activeAnalysis.cropSuitability.crop}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                    activeAnalysis.cropSuitability.rating === 'High Suitability'
                      ? 'bg-[#E3F1E8] text-[#19733D]'
                      : activeAnalysis.cropSuitability.rating === 'Moderate Suitability'
                      ? 'bg-[#FEF3C7] text-[#92400E]'
                      : 'bg-[#FEE2E2] text-[#991B1B]'
                  }`}
                >
                  {ext.ratings[activeAnalysis.cropSuitability.rating]}
                </span>
              </div>
              <p className="text-xs text-[#385040] leading-relaxed">
                {activeAnalysis.cropSuitability.expectedYieldImpact}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-[#FFFDF0] border border-[#DDE3D5] space-y-2">
                <p className="font-semibold text-[#14291B]">{ext.basalLabel}</p>
                <p className="text-[#385040] leading-relaxed">
                  {activeAnalysis.cropSuitability.basalFertilizerPlan}
                </p>
                <p className="font-semibold text-[#14291B] pt-1">{ext.topDressLabel}</p>
                <p className="text-[#385040] leading-relaxed">
                  {activeAnalysis.cropSuitability.topDressPlan}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#FFFDF0] border border-[#DDE3D5] space-y-2">
                {activeAnalysis.cropSuitability.limitingFactors.length > 0 && (
                  <>
                    <p className="font-semibold text-[#991B1B]">{ext.limitingLabel}</p>
                    <ul className="list-disc pl-4 text-[#385040] space-y-1">
                      {activeAnalysis.cropSuitability.limitingFactors.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </>
                )}
                {activeAnalysis.cropSuitability.lockupWarnings.length > 0 && (
                  <>
                    <p className="font-semibold text-[#92400E] pt-1">{ext.lockupLabel}</p>
                    <ul className="list-disc pl-4 text-[#92400E] space-y-1">
                      {activeAnalysis.cropSuitability.lockupWarnings.map((w) => (
                        <li key={w}>{w}</li>
                      ))}
                    </ul>
                  </>
                )}
                {activeAnalysis.cropSuitability.soilCorrectionSteps.length > 0 && (
                  <>
                    <p className="font-semibold text-[#19733D] pt-1">{ext.correctionLabel}</p>
                    <ul className="list-disc pl-4 text-[#385040] space-y-1">
                      {activeAnalysis.cropSuitability.soilCorrectionSteps.map((step) => (
                        <li key={step}>{step}</li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Recommendations & Saved Reports History */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 bg-white border border-[#DDE3D5] rounded-2xl p-5 space-y-4 shadow-xs">
              <div className="flex items-center gap-2">
                <FlaskConical className="w-4 h-4 text-[#19733D]" />
                <h2 className="font-serif-heading font-semibold text-base text-[#14291B]">
                  {sCopy.recsHeading}
                </h2>
              </div>
              {activeReport.recommendations.length === 0 ? (
                <p className="text-sm text-[#4A6151]">{sCopy.recBalanced}</p>
              ) : (
                <ul className="space-y-2.5">
                  {activeReport.recommendations.map((rec) => (
                    <li
                      key={rec}
                      className="p-3 rounded-xl bg-[#FFFDF0] border border-[#DDE3D5] flex items-start gap-2.5 text-sm text-[#14291B]"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#19733D] shrink-0 mt-0.5" />
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="lg:col-span-7 bg-white border border-[#DDE3D5] rounded-2xl overflow-hidden shadow-xs">
              <div className="px-5 py-4 border-b border-[#EAEEE3]">
                <h2 className="font-serif-heading font-semibold text-base text-[#14291B]">
                  {sCopy.listHeading} ({filteredReports.length})
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#FFFDF0] border-b border-[#EAEEE3] text-xs font-semibold text-[#4A6151]">
                      <th className="py-2.5 px-5">{sCopy.selectFarmLabel}</th>
                      <th className="py-2.5 px-4">{sCopy.testDateLabel}</th>
                      <th className="py-2.5 px-4 text-right">pH</th>
                      <th className="py-2.5 px-4 text-right">N / P / K</th>
                      <th className="py-2.5 px-5 text-right">{sCopy.scoreLabel}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EAEEE3] text-sm">
                    {filteredReports.map((rep) => {
                      const selected = rep.id === activeReport.id;
                      return (
                        <tr
                          key={rep.id}
                          onClick={() => {
                            setSelectedReportId(rep.id);
                            setSimCrop('');
                            setSimSeason('');
                          }}
                          className={`cursor-pointer transition-colors ${
                            selected ? 'bg-[#E7EDE0]/60' : 'hover:bg-[#FFFDF0]'
                          }`}
                        >
                          <td className="py-3 px-5 font-medium text-[#14291B]">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span>{rep.farmName}</span>
                              {rep.verifiedByLab && (
                                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#E3F1E8] text-[#19733D]">
                                  <ShieldCheck className="w-3 h-3" />
                                  <span>{sCopy.verifiedBadge}</span>
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-4 tabular-nums text-xs text-[#4A6151]">
                            {rep.date}
                          </td>
                          <td className="py-3 px-4 text-right tabular-nums">
                            {rep.ph !== undefined ? rep.ph : '—'}
                          </td>
                          <td className="py-3 px-4 text-right tabular-nums text-xs text-[#385040]">
                            {rep.nitrogen ?? '—'} / {rep.phosphorus ?? '—'} / {rep.potassium ?? '—'}
                          </td>
                          <td className="py-3 px-5 text-right tabular-nums font-semibold text-[#19733D]">
                            {rep.healthScore}%
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
