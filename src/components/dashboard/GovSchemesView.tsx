import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import {
  EvaluatedSchemeResult,
  FarmerLandCategory,
  FarmerProfile,
  FarmerSchemeProfile,
  FarmPlot,
  GovScheme,
  LandOwnershipType,
  LanguageCode,
  SavedScheme,
  SchemeEligibilityTier,
} from '../../types/krishi';
import { MODULE_TRANSLATIONS } from '../../data/moduleTranslations';
import {
  buildDefaultSchemeProfile,
  evaluateSchemesForProfile,
  inferLandCategory,
} from '../../utils/schemeEligibility';

interface GovSchemesViewProps {
  language?: LanguageCode;
  schemes: GovScheme[];
  savedSchemes: SavedScheme[];
  loading: boolean;
  farmerProfile?: FarmerProfile | null;
  farms?: FarmPlot[];
  schemeProfile?: FarmerSchemeProfile | null;
  onSaveSchemeProfile?: (profile: FarmerSchemeProfile) => Promise<void>;
  onToggleSaveScheme: (scheme: GovScheme) => Promise<void>;
  onApply: (scheme: GovScheme) => void;
}

const LAND_CATEGORY_LABELS: Record<LanguageCode, Record<FarmerLandCategory, string>> = {
  en: {
    marginal: 'Marginal (<= 1 ha)',
    small: 'Small (1 - 2 ha)',
    semi_medium: 'Semi-Medium (2 - 4 ha)',
    medium: 'Medium (4 - 10 ha)',
    large: 'Large (> 10 ha)',
    landless: 'Landless / No Land',
  },
  hi: {
    marginal: 'सीमांत (<= 1 हेक्टेयर)',
    small: 'लघु (1 - 2 हेक्टेयर)',
    semi_medium: 'अर्ध-मध्यम (2 - 4 हेक्टेयर)',
    medium: 'मध्यम (4 - 10 हेक्टेयर)',
    large: 'बड़ा (> 10 हेक्टेयर)',
    landless: 'भूमिहीन',
  },
  mr: {
    marginal: 'अत्यल्प भूधारक (<= १ हेक्टर)',
    small: 'अल्पभूधारक (१ - २ हेक्टर)',
    semi_medium: 'निम-मध्यम (२ - ४ हेक्टर)',
    medium: 'मध्यम (४ - १० हेक्टर)',
    large: 'मोठा शेतकरी (> १० हेक्टर)',
    landless: 'भूमिहीन',
  },
};

const OWNERSHIP_LABELS: Record<LanguageCode, Record<LandOwnershipType, string>> = {
  en: {
    owner: 'Owner Cultivator',
    tenant: 'Tenant Cultivator',
    sharecropper: 'Sharecropper',
    lessee: 'Registered Lessee',
  },
  hi: {
    owner: 'भूमि स्वामी किसान',
    tenant: 'किराएदार / काश्तकार',
    sharecropper: 'बटाईदार किसान',
    lessee: 'पट्टाधारक किसान',
  },
  mr: {
    owner: 'जमीन मालक शेतकरी',
    tenant: 'भाडेकरू शेतकरी',
    sharecropper: 'वाटेकरी शेतकरी',
    lessee: 'नोंदणीकृत पट्टेधारक',
  },
};

const TRI_LABELS: Record<LanguageCode, Record<'yes' | 'no' | 'unsure', string>> = {
  en: { yes: 'Yes', no: 'No', unsure: 'Not Sure' },
  hi: { yes: 'हाँ', no: 'नहीं', unsure: 'अनिश्चित' },
  mr: { yes: 'होय', no: 'नाही', unsure: 'खात्री नाही' },
};

const SCHEME_ELIGIBILITY_COPY: Record<
  LanguageCode,
  {
    profileBtn: string;
    hideProfileBtn: string;
    profileTitle: string;
    profileSubtitle: string;
    stateLabel: string;
    districtLabel: string;
    villageLabel: string;
    landAreaLabel: string;
    landUnitLabel: string;
    landCategoryLabel: string;
    ownershipLabel: string;
    socialCatLabel: string;
    irrigationMethodLabel: string;
    irrigationLabel: string;
    dbtLabel: string;
    pmKisanLabel: string;
    farmerIdLabel: string;
    kccLabel: string;
    saveProfileBtn: string;
    savingBtn: string;
    savedMsg: string;
    disclaimer: string;
    tiers: Record<SchemeEligibilityTier, { title: string; badge: string; empty: string }>;
    matchedHeading: string;
    verifyHeading: string;
    unmetHeading: string;
    docsHeading: string;
  }
> = {
  en: {
    profileBtn: 'Check My Eligibility',
    hideProfileBtn: 'Hide Eligibility Form',
    profileTitle: 'Farmer Eligibility Profile',
    profileSubtitle:
      'Pre-filled from your profile and farms. Update details to see transparent scheme classification.',
    stateLabel: 'State',
    districtLabel: 'District',
    villageLabel: 'Village / City',
    landAreaLabel: 'Total Landholding',
    landUnitLabel: 'Unit',
    landCategoryLabel: 'Land Category',
    ownershipLabel: 'Land Ownership',
    socialCatLabel: 'Social Category (Optional)',
    irrigationMethodLabel: 'Irrigation Source / Method',
    irrigationLabel: 'Irrigation Water Source Available on Farm',
    dbtLabel: 'Aadhaar-Seeded DBT Bank Account',
    pmKisanLabel: 'PM-KISAN Registered',
    farmerIdLabel: 'Farmer Registry ID (AgriStack)',
    kccLabel: 'Kisan Credit Card (KCC) Holder',
    saveProfileBtn: 'Save & Evaluate Schemes',
    savingBtn: 'Evaluating...',
    savedMsg: 'Eligibility profile saved and schemes updated.',
    disclaimer:
      'Indicative matching only—final approval always depends on official government portal verification, valid documents, and active scheme windows.',
    tiers: {
      eligible: {
        title: 'Likely Eligible',
        badge: 'Likely Eligible',
        empty: 'No schemes matched with full criteria yet.',
      },
      potentially_eligible: {
        title: 'Potentially Eligible (Verification Needed)',
        badge: 'Verification Needed',
        empty: 'No schemes in this tier.',
      },
      not_eligible: {
        title: 'Not Eligible / Insufficient Info',
        badge: 'Check Criteria',
        empty: 'No excluded schemes for your current profile.',
      },
    },
    matchedHeading: 'Matched Criteria',
    verifyHeading: 'Verification Needed',
    unmetHeading: 'Unmet Criteria',
    docsHeading: 'Key Documents',
  },
  hi: {
    profileBtn: 'मेरी पात्रता जांचें',
    hideProfileBtn: 'पात्रता फॉर्म छिपाएं',
    profileTitle: 'किसान पात्रता प्रोफ़ाइल',
    profileSubtitle:
      'आपकी प्रोफ़ाइल और खेतों से पहले से भरा हुआ। पारदर्शी योजना मिलान देखने के लिए विवरण अपडेट करें।',
    stateLabel: 'राज्य',
    districtLabel: 'जिला',
    villageLabel: 'गाँव / शहर',
    landAreaLabel: 'कुल भूमि क्षेत्रफल',
    landUnitLabel: 'इकाई',
    landCategoryLabel: 'भूमि श्रेणी',
    ownershipLabel: 'भूमि स्वामित्व',
    socialCatLabel: 'सामाजिक श्रेणी (वैकल्पिक)',
    irrigationMethodLabel: 'सिंचाई का स्रोत / विधि',
    irrigationLabel: 'खेत पर सिंचाई जल स्रोत उपलब्ध है',
    dbtLabel: 'आधार-लिंक्ड डीबीटी बैंक खाता',
    pmKisanLabel: 'PM-KISAN पंजीकृत',
    farmerIdLabel: 'किसान रजिस्ट्री ID (AgriStack)',
    kccLabel: 'किसान क्रेडिट कार्ड (KCC)',
    saveProfileBtn: 'सहेजें व पात्रता जांचें',
    savingBtn: 'जांच हो रही है...',
    savedMsg: 'पात्रता प्रोफ़ाइल सहेजी गई और योजनाएं अपडेट की गईं।',
    disclaimer:
      'यह केवल प्रारंभिक मार्गदर्शन है—अंतिम स्वीकृति आधिकारिक सरकारी पोर्टल जांच, मान्य दस्तावेज़ों और सक्रिय आवेदन विंडो पर निर्भर करती है।',
    tiers: {
      eligible: {
        title: 'संभावित रूप से पात्र',
        badge: 'संभावित पात्र',
        empty: 'अभी पूर्ण मानदंडों वाली कोई योजना नहीं मिली।',
      },
      potentially_eligible: {
        title: 'आंशिक पात्र (दस्तावेज़ सत्यापन आवश्यक)',
        badge: 'सत्यापन आवश्यक',
        empty: 'इस श्रेणी में कोई योजना नहीं है।',
      },
      not_eligible: {
        title: 'अपात्र / अपर्याप्त जानकारी',
        badge: 'मानदंड जांचें',
        empty: 'वर्तमान प्रोफ़ाइल के अनुसार कोई अपात्र योजना नहीं।',
      },
    },
    matchedHeading: 'मेल खाने वाले मानदंड',
    verifyHeading: 'सत्यापन आवश्यक',
    unmetHeading: 'अपूर्ण मानदंड',
    docsHeading: 'आवश्यक दस्तावेज़',
  },
  mr: {
    profileBtn: 'माझी पात्रता तपासा',
    hideProfileBtn: 'पात्रता फॉर्म लपवा',
    profileTitle: 'शेतकरी पात्रता प्रोफाइल',
    profileSubtitle:
      'तुमच्या प्रोफाइल व शेतांवरून आधीच भरलेले. पारदर्शक योजना वर्गीकरण पाहण्यासाठी तपशील अद्ययावत करा.',
    stateLabel: 'राज्य',
    districtLabel: 'जिल्हा',
    villageLabel: 'गाव / शहर',
    landAreaLabel: 'एकूण जमीन क्षेत्रफळ',
    landUnitLabel: 'एकक',
    landCategoryLabel: 'जमीन वर्गवारी',
    ownershipLabel: 'जमीन मालकी प्रकार',
    socialCatLabel: 'प्रवर्ग (ऐच्छिक)',
    irrigationMethodLabel: 'सिंचन पद्धत / स्रोत',
    irrigationLabel: 'शेतावर सिंचन पाण्याचा स्रोत उपलब्ध आहे',
    dbtLabel: 'आधार-संलग्न डीबीटी बँक खाते',
    pmKisanLabel: 'PM-KISAN नोंदणीकृत',
    farmerIdLabel: 'फार्मर रजिस्ट्री ID (AgriStack)',
    kccLabel: 'किसान क्रेडिट कार्ड (KCC)',
    saveProfileBtn: 'जतन करा व योजना तपासा',
    savingBtn: 'तपासत आहे...',
    savedMsg: 'पात्रता प्रोफाइल जतन झाली आणि योजना अद्ययावत केल्या.',
    disclaimer:
      'हे केवळ प्राथमिक मार्गदर्शन आहे—अंतिम मंजुरी शासकीय पोर्टल पडताळणी, वैध कागदपत्रे व सक्रिय मुदतीवर अवलंबून असते.',
    tiers: {
      eligible: {
        title: 'संभाव्य पात्र',
        badge: 'संभाव्य पात्र',
        empty: 'पूर्ण निकषांशी जुळणारी योजना अद्याप नाही.',
      },
      potentially_eligible: {
        title: 'संभाव्य पात्र (पडताळणी आवश्यक)',
        badge: 'पडताळणी आवश्यक',
        empty: 'या विभागात कोणतीही योजना नाही.',
      },
      not_eligible: {
        title: 'अपात्र / अपुरी माहिती',
        badge: 'निकष तपासा',
        empty: 'सध्याच्या प्रोफाइलनुसार कोणतीही अपात्र योजना नाही.',
      },
    },
    matchedHeading: 'जुळणारे निकष',
    verifyHeading: 'पडताळणी आवश्यक',
    unmetHeading: 'अपूर्ण निकष',
    docsHeading: 'आवश्यक कागदपत्रे',
  },
};

export const GovSchemesView: React.FC<GovSchemesViewProps> = ({
  language = 'en',
  schemes,
  savedSchemes,
  loading,
  farmerProfile = null,
  farms = [],
  schemeProfile = null,
  onSaveSchemeProfile,
  onToggleSaveScheme,
  onApply,
}) => {
  const g = MODULE_TRANSLATIONS[language].schemes;
  const copy = SCHEME_ELIGIBILITY_COPY[language];
  const triLabels = TRI_LABELS[language];
  const catLabels = LAND_CATEGORY_LABELS[language];
  const ownerLabels = OWNERSHIP_LABELS[language];

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | 'Saved' | GovScheme['category']>('All');
  const [showProfileForm, setShowProfileForm] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileNotice, setProfileNotice] = useState<string | null>(null);
  const [profileErr, setProfileErr] = useState<string | null>(null);

  const defaultDraft = useMemo(
    () =>
      schemeProfile ??
      buildDefaultSchemeProfile(farmerProfile?.uid || 'guest', farmerProfile, farms),
    [schemeProfile, farmerProfile, farms]
  );

  const [draft, setDraft] = useState<FarmerSchemeProfile>(defaultDraft);
  useEffect(() => {
    setDraft(defaultDraft);
  }, [defaultDraft]);

  const savedIds = new Set(savedSchemes.map((s) => s.schemeId));

  const filtered = schemes.filter((s) => {
    const matchesCat =
      category === 'All'
        ? true
        : category === 'Saved'
        ? savedIds.has(s.id)
        : s.category === category;
    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.description.toLowerCase().includes(q) ||
      s.ministry.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  const evaluated = useMemo(
    () => evaluateSchemesForProfile(filtered, draft, language),
    [filtered, draft, language]
  );

  const grouped: Record<SchemeEligibilityTier, EvaluatedSchemeResult[]> = useMemo(
    () => ({
      eligible: evaluated.filter((e) => e.tier === 'eligible'),
      potentially_eligible: evaluated.filter((e) => e.tier === 'potentially_eligible'),
      not_eligible: evaluated.filter((e) => e.tier === 'not_eligible'),
    }),
    [evaluated]
  );

  const handleSaveEligibility = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileNotice(null);
    setProfileErr(null);
    try {
      const updated: FarmerSchemeProfile = {
        ...draft,
        farmerCategory: inferLandCategory(draft.totalLandArea, draft.landUnit),
        updatedAtIso: new Date().toISOString(),
      };
      setDraft(updated);
      if (onSaveSchemeProfile) {
        await onSaveSchemeProfile(updated);
      }
      setProfileNotice(copy.savedMsg);
      setShowProfileForm(false);
    } catch (err) {
      setProfileErr(
        err instanceof Error ? err.message : MODULE_TRANSLATIONS[language].toasts.actionFailed
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const renderSchemeCard = (item: EvaluatedSchemeResult) => {
    const { scheme, tier, matchedCriteria, verificationNeeded, unmetCriteria, reasonSummary } =
      item;
    const isSaved = savedIds.has(scheme.id);

    const badgeClasses =
      tier === 'eligible'
        ? 'bg-[#E7EDE0] text-[#19733D] border-[#CFD9C4]'
        : tier === 'potentially_eligible'
        ? 'bg-[#FFFBEB] text-[#92400E] border-[#FDE68A]'
        : 'bg-[#FEF2F2] text-[#991B1B] border-[#FECACA]';

    return (
      <div
        key={scheme.id}
        className="bg-white border border-[#DDE3D5] rounded-2xl p-5 flex flex-col justify-between shadow-xs"
      >
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="space-y-1">
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold rounded-md border ${badgeClasses}`}
              >
                {tier === 'eligible' ? (
                  <CheckCircle2 className="w-3 h-3" />
                ) : tier === 'potentially_eligible' ? (
                  <HelpCircle className="w-3 h-3" />
                ) : (
                  <AlertCircle className="w-3 h-3" />
                )}
                <span>{copy.tiers[tier].badge}</span>
              </span>
              <p className="text-xs font-semibold text-[#19733D]">
                {g.categories[scheme.category] ?? scheme.category} · {scheme.deadline}
              </p>
            </div>

            <button
              type="button"
              onClick={() => void onToggleSaveScheme(scheme)}
              aria-label={isSaved ? g.savedBtn : g.saveBtn}
              className={`p-1.5 rounded-lg cursor-pointer shrink-0 ${
                isSaved ? 'bg-[#E7EDE0] text-[#19733D]' : 'text-[#4A6151] hover:bg-[#FFFDF0]'
              }`}
            >
              {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
            </button>
          </div>

          <h2 className="font-serif-heading font-semibold text-lg text-[#14291B]">
            {scheme.name}
          </h2>
          <p className="text-sm text-[#4A6151] leading-relaxed">{scheme.description}</p>
          <p className="text-xs font-medium text-[#14291B] bg-[#FFFDF0] border border-[#E5E8DA] rounded-lg px-2.5 py-1.5">
            {reasonSummary}
          </p>

          <div className="pt-3 border-t border-[#EAEEE3] space-y-2 text-xs">
            <div>
              <span className="font-semibold text-[#14291B]">{g.eligibilityLabel}: </span>
              <span className="text-[#4A6151]">{scheme.eligibility}</span>
            </div>
            <div>
              <span className="font-semibold text-[#14291B]">{g.benefitsLabel}: </span>
              <span className="text-[#4A6151]">{scheme.benefits}</span>
            </div>

            {matchedCriteria.length > 0 && (
              <div className="p-2.5 rounded-xl bg-[#F4F8F1] border border-[#DCE6D5] space-y-1">
                <p className="font-semibold text-[#19733D]">{copy.matchedHeading}</p>
                {matchedCriteria.map((m, idx) => (
                  <p key={idx} className="text-[#14291B]">
                    ✓ {m}
                  </p>
                ))}
              </div>
            )}

            {unmetCriteria.length > 0 && (
              <div className="p-2.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] space-y-1">
                <p className="font-semibold text-[#991B1B]">{copy.unmetHeading}</p>
                {unmetCriteria.map((u, idx) => (
                  <p key={idx} className="text-[#991B1B]">
                    • {u}
                  </p>
                ))}
              </div>
            )}

            {verificationNeeded.length > 0 && (
              <div className="p-2.5 rounded-xl bg-[#FFFDF0] border border-[#E5E8DA] space-y-1">
                <p className="font-semibold text-[#92400E]">{copy.verifyHeading}</p>
                {verificationNeeded.map((v, idx) => (
                  <p key={idx} className="text-[#4A6151]">
                    • {v}
                  </p>
                ))}
              </div>
            )}

            {scheme.documentsRequired.length > 0 && (
              <div>
                <span className="font-semibold text-[#14291B]">{copy.docsHeading}: </span>
                <span className="text-[#4A6151]">{scheme.documentsRequired.join(', ')}</span>
              </div>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => onApply(scheme)}
          className="mt-5 w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#19733D] hover:bg-[#145A30] rounded-xl transition-colors cursor-pointer"
        >
          {g.applyDetailsBtn}
        </button>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif-heading font-bold text-2xl text-[#14291B] tracking-tight">
            {g.title}
          </h1>
          <p className="text-sm text-[#4A6151] mt-0.5">{g.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => setShowProfileForm((prev) => !prev)}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#19733D] bg-[#E7EDE0] hover:bg-[#D8E2CE] rounded-xl cursor-pointer self-start"
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span>{showProfileForm ? copy.hideProfileBtn : copy.profileBtn}</span>
          {showProfileForm ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>

      {profileNotice && (
        <div className="p-3.5 rounded-xl bg-[#E7EDE0] border border-[#CFD9C4] text-xs font-medium text-[#14291B]">
          {profileNotice}
        </div>
      )}
      {profileErr && (
        <div className="p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#991B1B]">
          {profileErr}
        </div>
      )}

      {showProfileForm && (
        <form
          onSubmit={handleSaveEligibility}
          className="bg-white border border-[#DDE3D5] rounded-2xl p-5 space-y-4 shadow-xs"
        >
          <div>
            <h2 className="font-serif-heading font-semibold text-lg text-[#14291B]">
              {copy.profileTitle}
            </h2>
            <p className="text-xs text-[#4A6151] mt-0.5">{copy.profileSubtitle}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#14291B] mb-1">
                {copy.stateLabel}
              </label>
              <input
                type="text"
                value={draft.state}
                onChange={(e) => setDraft({ ...draft, state: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14291B] mb-1">
                {copy.districtLabel}
              </label>
              <input
                type="text"
                value={draft.district}
                onChange={(e) => setDraft({ ...draft, district: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14291B] mb-1">
                {copy.villageLabel}
              </label>
              <input
                type="text"
                value={draft.village}
                onChange={(e) => setDraft({ ...draft, village: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14291B] mb-1">
                {copy.landAreaLabel}
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  value={draft.totalLandArea}
                  onChange={(e) => {
                    const area = Math.max(0, Number(e.target.value) || 0);
                    setDraft({
                      ...draft,
                      totalLandArea: area,
                      farmerCategory: inferLandCategory(area, draft.landUnit),
                    });
                  }}
                  className="flex-1 px-3.5 py-2 text-sm tabular-nums bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                />
                <select
                  aria-label={copy.landUnitLabel}
                  value={draft.landUnit}
                  onChange={(e) => {
                    const unit = e.target.value as 'Acres' | 'Hectares';
                    setDraft({
                      ...draft,
                      landUnit: unit,
                      farmerCategory: inferLandCategory(draft.totalLandArea, unit),
                    });
                  }}
                  className="px-3 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
                >
                  <option value="Acres">Acres</option>
                  <option value="Hectares">Hectares</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14291B] mb-1">
                {copy.ownershipLabel}
              </label>
              <select
                value={draft.ownershipType}
                onChange={(e) =>
                  setDraft({ ...draft, ownershipType: e.target.value as LandOwnershipType })
                }
                className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
              >
                <option value="owner">{ownerLabels.owner}</option>
                <option value="tenant">{ownerLabels.tenant}</option>
                <option value="sharecropper">{ownerLabels.sharecropper}</option>
                <option value="lessee">{ownerLabels.lessee}</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14291B] mb-1">
                {copy.landCategoryLabel}
              </label>
              <input
                type="text"
                readOnly
                value={catLabels[draft.farmerCategory]}
                className="w-full px-3.5 py-2 text-sm bg-[#F4F6EE] text-[#385040] border border-[#DDE3D5] rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14291B] mb-1">
                {copy.socialCatLabel}
              </label>
              <select
                value={draft.socialCategory ?? 'General'}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    socialCategory: e.target.value as FarmerSchemeProfile['socialCategory'],
                  })
                }
                className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
              >
                <option value="General">General</option>
                <option value="OBC">OBC</option>
                <option value="SC">SC</option>
                <option value="ST">ST</option>
                <option value="prefer_not">Prefer not to say</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14291B] mb-1">
                {copy.dbtLabel}
              </label>
              <select
                value={draft.bankDbtLinked}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    bankDbtLinked: e.target.value as 'yes' | 'no' | 'unsure',
                  })
                }
                className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
              >
                <option value="yes">{triLabels.yes}</option>
                <option value="no">{triLabels.no}</option>
                <option value="unsure">{triLabels.unsure}</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14291B] mb-1">
                {copy.pmKisanLabel}
              </label>
              <select
                value={draft.pmKisanRegistered}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    pmKisanRegistered: e.target.value as 'yes' | 'no' | 'unsure',
                  })
                }
                className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
              >
                <option value="yes">{triLabels.yes}</option>
                <option value="no">{triLabels.no}</option>
                <option value="unsure">{triLabels.unsure}</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14291B] mb-1">
                {copy.farmerIdLabel}
              </label>
              <select
                value={draft.farmerRegistryId}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    farmerRegistryId: e.target.value as 'yes' | 'no' | 'unsure',
                  })
                }
                className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
              >
                <option value="yes">{triLabels.yes}</option>
                <option value="no">{triLabels.no}</option>
                <option value="unsure">{triLabels.unsure}</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14291B] mb-1">
                {copy.kccLabel}
              </label>
              <select
                value={draft.kccHolder}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    kccHolder: e.target.value as 'yes' | 'no' | 'unsure',
                  })
                }
                className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
              >
                <option value="yes">{triLabels.yes}</option>
                <option value="no">{triLabels.no}</option>
                <option value="unsure">{triLabels.unsure}</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14291B] mb-1">
                {copy.irrigationMethodLabel}
              </label>
              <input
                type="text"
                value={draft.irrigationMethod}
                onChange={(e) => setDraft({ ...draft, irrigationMethod: e.target.value })}
                className="w-full px-3.5 py-2 text-sm bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-5 pt-1">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#14291B] cursor-pointer">
              <input
                type="checkbox"
                checked={draft.hasIrrigation}
                onChange={(e) => setDraft({ ...draft, hasIrrigation: e.target.checked })}
                className="w-4 h-4 accent-[#19733D]"
              />
              <span>{copy.irrigationLabel}</span>
            </label>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingProfile}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#19733D] hover:bg-[#145A30] disabled:opacity-60 rounded-xl cursor-pointer"
            >
              {savingProfile ? copy.savingBtn : copy.saveProfileBtn}
            </button>
          </div>
        </form>
      )}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-[#4A6151] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder={g.searchPlaceholder}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-[#DDE3D5] rounded-xl focus:outline-none focus:border-[#19733D]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-white border border-[#DDE3D5] rounded-xl">
          {(
            [
              'All',
              'Saved',
              'Income Support',
              'Crop Insurance',
              'Irrigation',
              'Soil & Credit',
            ] as const
          ).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer ${
                category === cat
                  ? 'bg-[#19733D] text-white'
                  : 'text-[#385040] hover:bg-[#FFFDF0]'
              }`}
            >
              {cat === 'All'
                ? g.allFilter
                : cat === 'Saved'
                ? `${g.savedFilter} (${savedSchemes.length})`
                : g.categories[cat] ?? cat}
            </button>
          ))}
        </div>
      </div>

      <p className="text-xs text-[#4A6151] bg-[#FFFDF0] border border-[#DDE3D5] rounded-xl px-4 py-2.5">
        {copy.disclaimer}
      </p>

      {loading ? (
        <div className="bg-white border border-[#DDE3D5] rounded-2xl p-8 text-center text-sm text-[#4A6151]">
          {MODULE_TRANSLATIONS[language].market.loadingText}
        </div>
      ) : evaluated.length === 0 ? (
        <div className="bg-white border border-[#DDE3D5] rounded-2xl p-8 text-center text-sm text-[#4A6151]">
          {g.emptyText}
        </div>
      ) : (
        <div className="space-y-8">
          {(['eligible', 'potentially_eligible', 'not_eligible'] as const).map((tierKey) => {
            const list = grouped[tierKey];
            if (list.length === 0) return null;
            return (
              <section key={tierKey} className="space-y-3">
                <h2 className="font-serif-heading font-semibold text-lg text-[#14291B]">
                  {copy.tiers[tierKey].title} ({list.length})
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {list.map((item) => renderSchemeCard(item))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};
