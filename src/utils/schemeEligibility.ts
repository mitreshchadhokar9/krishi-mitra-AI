import {
  EvaluatedSchemeResult,
  FarmerLandCategory,
  FarmerProfile,
  FarmerSchemeProfile,
  FarmPlot,
  GovScheme,
  LanguageCode,
} from '../types/krishi';

const HECTARES_PER_ACRE = 0.404686;

export function toHectares(area: number, unit: 'Acres' | 'Hectares'): number {
  const safe = Number.isFinite(area) && area > 0 ? area : 0;
  return unit === 'Hectares' ? safe : safe * HECTARES_PER_ACRE;
}

export function inferLandCategory(
  area: number,
  unit: 'Acres' | 'Hectares' = 'Acres'
): FarmerLandCategory {
  const hectares = toHectares(area, unit);
  if (hectares <= 0) return 'landless';
  if (hectares <= 1.0) return 'marginal';
  if (hectares <= 2.0) return 'small';
  if (hectares <= 4.0) return 'semi_medium';
  if (hectares <= 10.0) return 'medium';
  return 'large';
}

export function buildDefaultSchemeProfile(
  uid: string,
  farmerProfile: FarmerProfile | null,
  farms: FarmPlot[]
): FarmerSchemeProfile {
  const totalAcres = Number(
    farms
      .reduce(
        (sum, f) => sum + (f.areaUnit === 'Hectares' ? f.areaAcres * 2.47105 : f.areaAcres),
        0
      )
      .toFixed(2)
  );
  const crops = Array.from(
    new Set(
      farms.flatMap((f) => [f.crop, ...(f.crops ?? [])]).map((c) => c.trim()).filter(Boolean)
    )
  );
  const primaryIrrigation = farms[0]?.irrigationMethod || 'Rainfed';
  const hasIrrigation = farms.some(
    (f) => f.irrigationMethod && !f.irrigationMethod.toLowerCase().includes('rainfed')
  );

  return {
    userId: uid,
    state: farmerProfile?.state || 'Maharashtra',
    district: farmerProfile?.district || '',
    village: farmerProfile?.village || '',
    totalLandArea: totalAcres,
    landUnit: 'Acres',
    farmerCategory: inferLandCategory(totalAcres, 'Acres'),
    ownershipType: totalAcres > 0 ? 'owner' : 'tenant',
    hasIrrigation,
    irrigationMethod: primaryIrrigation,
    mainCrops: crops,
    socialCategory: 'General',
    annualIncomeBand: 'prefer_not',
    pmKisanRegistered: 'unsure',
    farmerRegistryId: 'unsure',
    kccHolder: 'unsure',
    bankDbtLinked: 'unsure',
    updatedAtIso: new Date().toISOString(),
  };
}

interface TextBundle {
  dbtOk: string;
  dbtMissing: string;
  dbtUnsure: string;
  landOwnerOk: string;
  landlessNo: string;
  landVerifyTenant: string;
  stateMahOk: string;
  stateNotMah: string;
  irrigationNeeded: string;
  irrigationOk: string;
  areaWithinLimit: string;
  areaAboveLimit: string;
  verifyPortal: string;
  verifyCrops: string;
  verifyIncomeCap: string;
  verifyOrganicCluster: string;
  verifyKycLand: string;
  verifyApmc: string;
  verifyScStPriority: string;
  verifyPmKisanLink: string;
  summaryEligible: string;
  summaryPotential: string;
  summaryNotEligible: string;
}

const LABELS: Record<LanguageCode, TextBundle> = {
  en: {
    dbtOk: 'Aadhaar-seeded DBT bank account confirmed',
    dbtMissing: 'Requires Aadhaar-seeded DBT bank account',
    dbtUnsure: 'Confirm that your bank account is Aadhaar-seeded for DBT transfers',
    landOwnerOk: 'Cultivable landholding recorded under ownership',
    landlessNo: 'Scheme requires recorded cultivable land ownership in your name',
    landVerifyTenant: 'Verify tenant/sharecropper eligibility & state land record notification',
    stateMahOk: 'Maharashtra landholding matches Namo Shetkari eligibility',
    stateNotMah: 'Applicable only to farmers holding agricultural land in Maharashtra',
    irrigationNeeded: 'Confirm available water source on farm for irrigation equipment/pump',
    irrigationOk: 'Farm irrigation source available for micro-irrigation / solar pump',
    areaWithinLimit: 'Landholding falls within standard scheme subsidy ceiling (up to 5 ha)',
    areaAboveLimit: 'Landholding exceeds standard small-farmer subsidy slab; confirm upper cap',
    verifyPortal: 'Verify active state portal application window & sanction budget',
    verifyCrops: 'Verify notified crops & season cutoff dates in your block/taluka',
    verifyIncomeCap: 'Confirm PM-KISAN institutional & income-tax exclusion rules',
    verifyOrganicCluster: 'Requires joining a 20+ hectare PKVY cluster via Agriculture Dept',
    verifyKycLand: 'Complete Aadhaar e-KYC & Farmer Registry ID / 7-12 verification',
    verifyApmc: 'Register farm plot & produce details at integrated APMC / e-NAM mandi',
    verifyScStPriority: 'Higher subsidy slabs may apply; verify category certificate on portal',
    verifyPmKisanLink: 'Active PM-KISAN beneficiary ID is normally required for Namo Shetkari payouts',
    summaryEligible: 'Key eligibility criteria match your saved farm profile.',
    summaryPotential: 'Potentially eligible — a few scheme rules require official document/portal verification.',
    summaryNotEligible: 'One or more core eligibility requirements do not match your current profile.',
  },
  hi: {
    dbtOk: 'आधार-लिंक्ड डीबीटी बैंक खाता उपलब्ध है',
    dbtMissing: 'आधार-लिंक्ड डीबीटी बैंक खाता आवश्यक है',
    dbtUnsure: 'पुष्टि करें कि आपका बैंक खाता आधार डीबीटी से जुड़ा है',
    landOwnerOk: 'स्वयं के नाम पर कृषि भूमि स्वामित्व दर्ज है',
    landlessNo: 'इस योजना के लिए किसान के नाम कृषि भूमि स्वामित्व आवश्यक है',
    landVerifyTenant: 'बटाईदार/पट्टाधारक पात्रता व राज्य भूमि नियम की जांच करें',
    stateMahOk: 'महाराष्ट्र निवासी व कृषि भूमि नमो शेतकरी योजना के अनुरूप',
    stateNotMah: 'केवल महाराष्ट्र राज्य में कृषि भूमि रखने वाले किसानों के लिए लागू',
    irrigationNeeded: 'सिंचाई यंत्र/पंप के लिए खेत पर जल स्रोत की पुष्टि करें',
    irrigationOk: 'सूक्ष्म सिंचाई / सोलर पंप के लिए सिंचाई जल स्रोत उपलब्ध है',
    areaWithinLimit: 'भूमि क्षेत्रफल सामान्य सब्सिडी सीमा (5 हेक्टेयर तक) के भीतर है',
    areaAboveLimit: 'भूमि क्षेत्रफल मानक लघु-किसान सीमा से अधिक है; ऊपरी सीमा जांचें',
    verifyPortal: 'राज्य/केंद्र पोर्टल पर सक्रिय आवेदन विंडो व स्वीकृति जांच आवश्यक',
    verifyCrops: 'अपने ब्लॉक में वर्तमान मौसम की अधिसूचित फसलें व अंतिम तिथि जांचें',
    verifyIncomeCap: 'PM-KISAN आयकर व संस्थागत अपवाद नियमों की स्वयं पुष्टि करें',
    verifyOrganicCluster: 'स्थानीय कृषि विभाग के माध्यम से PKVY जैविक क्लस्टर से जुड़ना आवश्यक',
    verifyKycLand: 'आधार e-KYC एवं किसान रजिस्ट्री ID / खतौनी सत्यापन पूरा करें',
    verifyApmc: 'नजदीकी e-NAM संलग्न APMC मंडी में पंजीकरण आवश्यक',
    verifyScStPriority: 'श्रेणी अनुसार उच्च सब्सिडी संभव; पोर्टल पर प्रमाणपत्र सत्यापित करें',
    verifyPmKisanLink: 'नमो शेतकरी किस्त के लिए सक्रिय PM-KISAN पंजीकरण आवश्यक होता है',
    summaryEligible: 'आपकी किसान प्रोफ़ाइल से मुख्य पात्रता मानदंड मेल खाते हैं।',
    summaryPotential: 'संभावित रूप से पात्र — कुछ शर्तों के लिए आधिकारिक दस्तावेज़/पोर्टल जांच आवश्यक है।',
    summaryNotEligible: 'वर्तमान प्रोफ़ाइल के अनुसार एक या अधिक मुख्य मानदंड मेल नहीं खाते।',
  },
  mr: {
    dbtOk: 'आधार-संलग्न डीबीटी बँक खाते उपलब्ध आहे',
    dbtMissing: 'आधार-संलग्न डीबीटी बँक खाते आवश्यक आहे',
    dbtUnsure: 'तुमचे बँक खाते आधार डीबीटीशी जोडलेले असल्याची खात्री करा',
    landOwnerOk: 'स्वतःच्या नावे शेतजमीन मालकी नोंदवलेली आहे',
    landlessNo: 'या योजनेसाठी स्वतःच्या नावे शेतजमीन मालकी आवश्यक आहे',
    landVerifyTenant: 'भाडेकरू/वाटेकरी शेतकरी पात्रता व राज्य नियम तपासा',
    stateMahOk: 'महाराष्ट्र राज्य शेतजमीन नमो शेतकरी योजनेसाठी पात्र',
    stateNotMah: 'ही योजना केवळ महाराष्ट्र राज्यातील शेतजमिनीसाठी लागू आहे',
    irrigationNeeded: 'ठिबक/सोलर पंपासाठी शेतावर पाण्याचा स्रोत तपासा',
    irrigationOk: 'सूक्ष्म सिंचन / सौर पंपासाठी सिंचन जलस्रोत उपलब्ध आहे',
    areaWithinLimit: 'जमीन क्षेत्रफळ सामान्य अनुदान मर्यादेत (५ हेक्टरपर्यंत) आहे',
    areaAboveLimit: 'क्षेत्रफळ लहान शेतकरी मर्यादेपेक्षा जास्त आहे; कमाल मर्यादा तपासा',
    verifyPortal: 'शासकीय पोर्टलवर अर्ज मुदत व निधी उपलब्धता तपासा',
    verifyCrops: 'तालुक्यात चालू हंगामासाठी अधिसूचित पिके व अंतिम तारीख तपासा',
    verifyIncomeCap: 'PM-KISAN आयकर व संस्थात्मक अपवर्जन अटी तपासा',
    verifyOrganicCluster: 'कृषी विभागामार्फत २०+ हेक्टर PKVY सेंद्रिय गटात नोंदणी आवश्यक',
    verifyKycLand: 'आधार e-KYC, फार्मर आयडी व ७/१२ पडताळणी पूर्ण करा',
    verifyApmc: 'जवळच्या e-NAM संलग्न बाजार समितीत (APMC) नोंदणी आवश्यक',
    verifyScStPriority: 'अतिरिक्त अनुदान लागू होऊ शकते; पोर्टलवर जात प्रमाणपत्र तपासा',
    verifyPmKisanLink: 'नमो शेतकरी योजनेसाठी सक्रिय PM-KISAN नोंदणी सामान्यतः आवश्यक असते',
    summaryEligible: 'तुमच्या प्रोफाइलनुसार मुख्य पात्रता निकष जुळतात.',
    summaryPotential: 'संभाव्य पात्र — काही निकषांसाठी अधिकृत कागदपत्रे/पोर्टल पडताळणी आवश्यक आहे.',
    summaryNotEligible: 'सध्याच्या प्रोफाइलनुसार एक किंवा अधिक मुख्य निकष जुळत नाहीत.',
  },
};

export function evaluateSchemesForProfile(
  schemes: GovScheme[],
  profile: FarmerSchemeProfile,
  language: LanguageCode
): EvaluatedSchemeResult[] {
  const L = LABELS[language];
  const stateLower = (profile.state || '').trim().toLowerCase();
  const hectares = toHectares(profile.totalLandArea, profile.landUnit);
  const isOwner = profile.ownershipType === 'owner';
  const isLandless = profile.farmerCategory === 'landless' || hectares <= 0;

  return schemes.map((scheme) => {
    const matchedCriteria: string[] = [];
    const verificationNeeded: string[] = [];
    const unmetCriteria: string[] = [];

    const checkDbt = (requiredForEligibility: boolean) => {
      if (profile.bankDbtLinked === 'yes') {
        matchedCriteria.push(L.dbtOk);
      } else if (profile.bankDbtLinked === 'no') {
        if (requiredForEligibility) unmetCriteria.push(L.dbtMissing);
        else verificationNeeded.push(L.dbtMissing);
      } else {
        verificationNeeded.push(L.dbtUnsure);
      }
    };

    if (scheme.id === 'scheme-pmkisan') {
      if (isLandless || !isOwner) {
        unmetCriteria.push(isLandless ? L.landlessNo : L.landVerifyTenant);
      } else {
        matchedCriteria.push(L.landOwnerOk);
      }
      checkDbt(true);
      if (profile.farmerRegistryId === 'no' || profile.farmerRegistryId === 'unsure') {
        verificationNeeded.push(L.verifyKycLand);
      }
      verificationNeeded.push(L.verifyIncomeCap);
    } else if (scheme.id === 'scheme-namo-shetkari') {
      if (stateLower.includes('maharashtra') || stateLower.includes('महाराष्ट्र')) {
        matchedCriteria.push(L.stateMahOk);
      } else {
        unmetCriteria.push(L.stateNotMah);
      }
      if (isLandless || !isOwner) {
        unmetCriteria.push(isLandless ? L.landlessNo : L.landVerifyTenant);
      } else {
        matchedCriteria.push(L.landOwnerOk);
      }
      checkDbt(true);
      if (profile.pmKisanRegistered === 'no') {
        unmetCriteria.push(L.verifyPmKisanLink);
      } else if (profile.pmKisanRegistered === 'unsure') {
        verificationNeeded.push(L.verifyPmKisanLink);
      } else {
        matchedCriteria.push(L.verifyPmKisanLink);
      }
    } else if (scheme.id === 'scheme-pmfby') {
      if (hectares > 0) matchedCriteria.push(L.landOwnerOk);
      else verificationNeeded.push(L.landVerifyTenant);
      checkDbt(false);
      verificationNeeded.push(L.verifyCrops);
    } else if (scheme.id === 'scheme-pmksy' || scheme.id === 'scheme-pm-kusum') {
      if (profile.hasIrrigation) matchedCriteria.push(L.irrigationOk);
      else verificationNeeded.push(L.irrigationNeeded);

      if (hectares > 0 && hectares <= 5) matchedCriteria.push(L.areaWithinLimit);
      else if (hectares > 5) verificationNeeded.push(L.areaAboveLimit);
      else unmetCriteria.push(L.landlessNo);

      if (isOwner && hectares > 0) matchedCriteria.push(L.landOwnerOk);
      else if (hectares > 0) verificationNeeded.push(L.landVerifyTenant);

      verificationNeeded.push(L.verifyPortal);
    } else if (scheme.id === 'scheme-kcc') {
      if (hectares > 0) matchedCriteria.push(L.landOwnerOk);
      else verificationNeeded.push(L.landVerifyTenant);
      checkDbt(false);
      verificationNeeded.push(L.verifyPortal);
    } else if (scheme.id === 'scheme-shc') {
      if (hectares > 0) matchedCriteria.push(L.landOwnerOk);
      verificationNeeded.push(L.verifyKycLand);
    } else if (scheme.id === 'scheme-enam') {
      checkDbt(false);
      verificationNeeded.push(L.verifyApmc);
    } else if (scheme.id === 'scheme-pkvy') {
      if (hectares > 0) matchedCriteria.push(L.landOwnerOk);
      verificationNeeded.push(L.verifyOrganicCluster);
    } else {
      // SMAM & general agricultural schemes
      if (hectares > 0) matchedCriteria.push(L.landOwnerOk);
      else verificationNeeded.push(L.landVerifyTenant);
      checkDbt(false);
      if (profile.socialCategory === 'SC' || profile.socialCategory === 'ST') {
        verificationNeeded.push(L.verifyScStPriority);
      }
      verificationNeeded.push(L.verifyPortal);
    }

    let tier: EvaluatedSchemeResult['tier'] = 'potentially_eligible';
    if (unmetCriteria.length > 0) {
      tier = 'not_eligible';
    } else if (matchedCriteria.length >= 2) {
      tier = 'eligible';
    } else {
      tier = 'potentially_eligible';
    }

    const reasonSummary =
      tier === 'eligible'
        ? L.summaryEligible
        : tier === 'not_eligible'
        ? L.summaryNotEligible
        : L.summaryPotential;

    return {
      scheme,
      tier,
      matchedCriteria,
      verificationNeeded,
      unmetCriteria,
      reasonSummary,
    };
  });
}
