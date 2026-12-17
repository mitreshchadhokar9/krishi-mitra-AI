import {
  CropSeason,
  LanguageCode,
  SoilParameterKey,
  SoilParameterResult,
  SoilPredictionAnalysis,
  SoilReport,
} from '../types/krishi';

export interface SoilInputMetrics {
  ph?: number;
  electricalConductivity?: number;
  organicCarbon?: number;
  nitrogen?: number;
  phosphorus?: number;
  potassium?: number;
  sulphur?: number;
  zinc?: number;
  iron?: number;
  copper?: number;
  boron?: number;
  manganese?: number;
}

interface LocalizedThree {
  en: string;
  hi: string;
  mr: string;
}

const pickLang = (obj: LocalizedThree, language: LanguageCode): string => obj[language] || obj.en;

interface ParameterSpec {
  key: SoilParameterKey;
  label: LocalizedThree;
  unit: string;
  weightPercent: number;
  optimalRangeText: string;
  evaluate: (val: number, language: LanguageCode) => {
    status: SoilParameterResult['status'];
    severityColor: SoilParameterResult['severityColor'];
    scorePercent: number;
    effectText: string;
    recommendationText: string;
  };
}

export const SOIL_PARAMETER_KEYS: SoilParameterKey[] = [
  'ph',
  'electricalConductivity',
  'organicCarbon',
  'nitrogen',
  'phosphorus',
  'potassium',
  'sulphur',
  'zinc',
  'iron',
  'copper',
  'boron',
  'manganese',
];

export const MICRONUTRIENT_KEYS: SoilParameterKey[] = [
  'sulphur',
  'zinc',
  'iron',
  'copper',
  'boron',
  'manganese',
];

const PARAMETER_SPECS: Record<SoilParameterKey, ParameterSpec> = {
  ph: {
    key: 'ph',
    label: { en: 'Soil pH', hi: 'मिट्टी का pH', mr: 'मातीचा pH' },
    unit: 'pH',
    weightPercent: 15,
    optimalRangeText: '6.0 – 8.5 (Neutral SHC)',
    evaluate: (v, lang) => {
      if (v < 6.0) {
        const severe = v < 5.5;
        return {
          status: 'Low',
          severityColor: severe ? 'red' : 'yellow',
          scorePercent: severe ? 35 : 60,
          effectText: pickLang(
            {
              en: 'Acidic soil lowers availability of Phosphorus, Calcium, and beneficial soil microbes.',
              hi: 'अम्लीय मिट्टी से फॉस्फोरस, कैल्शियम और लाभकारी सूक्ष्मजीवों की उपलब्धता घटती है।',
              mr: 'आम्लधर्मी मातीमुळे फॉस्फरस, कॅल्शियम आणि उपयुक्त जिवाणूंची उपलब्धता कमी होते.',
            },
            lang
          ),
          recommendationText: pickLang(
            {
              en: 'Apply agricultural lime (calcium carbonate) as per buffer test 3–4 weeks before sowing + FYM.',
              hi: 'बुवाई से 3–4 सप्ताह पहले मिट्टी की सिफारिश अनुसार कृषि चूना और गोबर खाद मिलाएं।',
              mr: 'पेरणीपूर्वी ३–४ आठवडे आधी मातीच्या शिफारशीनुसार कृषी चुना व शेणखत मिसळा.',
            },
            lang
          ),
        };
      }
      if (v > 8.5) {
        const severe = v > 9.0;
        return {
          status: 'High',
          severityColor: severe ? 'red' : 'yellow',
          scorePercent: severe ? 35 : 60,
          effectText: pickLang(
            {
              en: 'Alkaline/sodic pH locks up Iron, Zinc, Boron, and Phosphorus in soil solution.',
              hi: 'क्षारीय pH के कारण आयरन, जिंक, बोरॉन और फॉस्फोरस पौधों को नहीं मिल पाते।',
              mr: 'चोपण/क्षारीय pH मुळे लोह, जस्त, बोरॉन आणि फॉस्फरस पिकाला उपलब्ध होत नाहीत.',
            },
            lang
          ),
          recommendationText: pickLang(
            {
              en: 'Apply agricultural Gypsum based on soil gypsum requirement + green manuring (Dhaincha) and compost.',
              hi: 'जिप्सम आवश्यकता अनुसार कृषि जिप्सम, हरी खाद (ढैंचा) और कम्पोस्ट खाद का उपयोग करें।',
              mr: 'माती परीक्षणाप्रमाणे कृषी जिप्सम, हिरवळीचे खत (ताग/धैंचा) आणि कंपोस्ट वापरा.',
            },
            lang
          ),
        };
      }
      const peak = v >= 6.5 && v <= 7.8;
      return {
        status: 'Optimal',
        severityColor: 'green',
        scorePercent: peak ? 100 : 85,
        effectText: pickLang(
          {
            en: 'Neutral pH supports balanced availability of primary nutrients and microbial activity.',
            hi: 'संतुलित pH मुख्य पोषक तत्वों और सूक्ष्मजीव गतिविधि के लिए उपयुक्त है।',
            mr: 'संतुलित pH मुख्य अन्नद्रव्ये व उपयुक्त जिवाणूंच्या कार्यासाठी अनुकूल आहे.',
          },
          lang
        ),
        recommendationText: pickLang(
          {
            en: 'Maintain neutral pH by continuing organic manuring and avoiding excess single-salt fertilizers.',
            hi: 'जैविक खाद जारी रखकर संतुलित pH बनाए रखें।',
            mr: 'सेंद्रिय खते नियमित वापरून हा संतुलित pH टिकवा.',
          },
          lang
        ),
      };
    },
  },
  electricalConductivity: {
    key: 'electricalConductivity',
    label: { en: 'Salinity (EC)', hi: 'लवणता (EC)', mr: 'क्षारता (EC)' },
    unit: 'dS/m',
    weightPercent: 10,
    optimalRangeText: '< 1.0 dS/m (Normal)',
    evaluate: (v, lang) => {
      if (v > 2.0) {
        return {
          status: 'High',
          severityColor: 'red',
          scorePercent: 30,
          effectText: pickLang(
            {
              en: 'High soluble salts reduce root water uptake, causing germination failure and leaf tip burn.',
              hi: 'अधिक लवणता से जड़ें पानी नहीं सोख पातीं और अंकुरण व पत्तियों को नुकसान होता है।',
              mr: 'जास्त क्षारतेमुळे मुळे पाणी शोषू शकत नाहीत व उगवण आणि पानांवर ताण येतो.',
            },
            lang
          ),
          recommendationText: pickLang(
            {
              en: 'Ensure deep field drainage, leach salts with good-quality irrigation, and mulch with organic residue.',
              hi: 'खेत में जल निकासी सुधारें, मीठे पानी से लीचिंग करें और जैविक मल्चिंग अपनाएं।',
              mr: 'शेतात योग्य निचरा व्यवस्था करा, चांगल्या पाण्याने क्षार धुवून काढा व आच्छादन वापरा.',
            },
            lang
          ),
        };
      }
      if (v >= 1.0) {
        return {
          status: 'Medium',
          severityColor: 'yellow',
          scorePercent: 68,
          effectText: pickLang(
            {
              en: 'Moderate salinity may stress salt-sensitive crops like Onion, Chickpea, and young seedlings.',
              hi: 'मध्यम लवणता प्याज, चना और छोटे पौधों में तनाव पैदा कर सकती है।',
              mr: 'मध्यम क्षारतेचा कांदा, हरभरा आणि कोवळ्या रोपांवर ताण येऊ शकतो.',
            },
            lang
          ),
          recommendationText: pickLang(
            {
              en: 'Prefer drip irrigation for gentle root leaching and avoid high-salt-index fertilizers in one dose.',
              hi: 'ड्रिप सिंचाई अपनाएं और एक साथ अधिक रासायनिक उर्वरक देने से बचें।',
              mr: 'ठिबक सिंचन वापरा व जास्त क्षार निर्देशांक असलेली खते एकाच वेळी देऊ नका.',
            },
            lang
          ),
        };
      }
      return {
        status: 'Optimal',
        severityColor: 'green',
        scorePercent: 100,
        effectText: pickLang(
          {
            en: 'Low electrical conductivity ensures safe germination and healthy root osmotic uptake.',
            hi: 'सामान्य EC स्तर बीज अंकुरण और जड़ों के विकास के लिए सुरक्षित है।',
            mr: 'सामान्य EC पातळी बियाणे उगवण व मुळांच्या वाढीसाठी सुरक्षित आहे.',
          },
          lang
        ),
        recommendationText: pickLang(
          {
            en: 'Salinity is within safe SHC limits; test irrigation borewell water annually if summer evaporation is high.',
            hi: 'लवणता सुरक्षित सीमा में है; बोरवेल पानी की वार्षिक जांच करते रहें।',
            mr: 'क्षारता सुरक्षित मर्यादेत आहे; उन्हाळ्यात विहीर/बोअरवेल पाण्याची तपासणी करत रहा.',
          },
          lang
        ),
      };
    },
  },
  organicCarbon: {
    key: 'organicCarbon',
    label: { en: 'Organic Carbon (OC)', hi: 'जैविक कार्बन (OC)', mr: 'सेंद्रिय कर्ब (OC)' },
    unit: '%',
    weightPercent: 15,
    optimalRangeText: '> 0.75% High · 0.50–0.75% Med',
    evaluate: (v, lang) => {
      if (v < 0.5) {
        return {
          status: 'Low',
          severityColor: 'red',
          scorePercent: v < 0.3 ? 28 : 45,
          effectText: pickLang(
            {
              en: 'Low organic matter weakens soil water retention, crumb structure, and beneficial microflora.',
              hi: 'कम जैविक कार्बन से मिट्टी की नमी धारण क्षमता और उर्वरता तेजी से घटती है।',
              mr: 'कमी सेंद्रिय कर्बामुळे मातीची पाणी धरून ठेवण्याची क्षमता व सुपीकता कमी होते.',
            },
            lang
          ),
          recommendationText: pickLang(
            {
              en: 'Incorporate 4–5 tonnes FYM/compost per hectare, crop residue mulching, and green manuring.',
              hi: 'प्रति हेक्टेयर 4–5 टन अच्छी सड़ी गोबर खाद, फसल अवशेष मल्चिंग और हरी खाद डालें।',
              mr: 'हेक्टरी ४–५ टन कुजलेले शेणखत/कंपोस्ट, पीक अवशेष आच्छादन व हिरवळीचे खत वापरा.',
            },
            lang
          ),
        };
      }
      if (v <= 0.75) {
        return {
          status: 'Medium',
          severityColor: 'yellow',
          scorePercent: 75,
          effectText: pickLang(
            {
              en: 'Moderate organic carbon supports normal crop growth; can be raised to boost moisture resilience.',
              hi: 'मध्यम जैविक कार्बन सामान्य फसल के लिए ठीक है, इसे बढ़ाने से नमी संरक्षण बेहतर होगा।',
              mr: 'मध्यम सेंद्रिय कर्ब सामान्य पिकासाठी ठीक आहे; वाढवल्यास ओलावा टिकून राहील.',
            },
            lang
          ),
          recommendationText: pickLang(
            {
              en: 'Apply compost/vermicompost each season and avoid burning crop stubbles.',
              hi: 'हर सीजन में कम्पोस्ट/केंचुआ खाद डालें और पराली न जलाएं।',
              mr: 'प्रत्येक हंगामात कंपोस्ट/गांडूळ खत द्या आणि पिकाचे अवशेष जाळू नका.',
            },
            lang
          ),
        };
      }
      return {
        status: 'Optimal',
        severityColor: 'green',
        scorePercent: 100,
        effectText: pickLang(
          {
            en: 'Rich organic carbon enhances nutrient holding capacity, aeration, and drought resilience.',
            hi: 'उच्च जैविक कार्बन पोषक तत्व रोककर रखने और सूखा सहनशक्ति को बढ़ाता है।',
            mr: 'उत्तम सेंद्रिय कर्बामुळे अन्नद्रव्ये धरून ठेवण्याची व दुष्काळ सहनशक्ती वाढते.',
          },
          lang
        ),
        recommendationText: pickLang(
          {
            en: 'Maintain carbon reserves through crop rotation with pulses and residue recycling.',
            hi: 'दलहन फसल चक्र और अवशेष पुनर्चक्रण से कार्बन स्तर बनाए रखें।',
            mr: 'कडधान्य पीक फेरपालट व सेंद्रिय आच्छादनाने कर्ब पातळी टिकवून ठेवा.',
          },
          lang
        ),
      };
    },
  },
  nitrogen: {
    key: 'nitrogen',
    label: { en: 'Nitrogen (N)', hi: 'नायट्रोजन (N)', mr: 'नायट्रोजन (N)' },
    unit: 'kg/ha',
    weightPercent: 15,
    optimalRangeText: '280 – 560 kg/ha (SHC Med)',
    evaluate: (v, lang) => {
      if (v < 280) {
        return {
          status: 'Low',
          severityColor: v < 180 ? 'red' : 'yellow',
          scorePercent: v < 180 ? 35 : 55,
          effectText: pickLang(
            {
              en: 'Nitrogen deficiency causes yellowing of older leaves, stunted vegetative growth, and low tillering.',
              hi: 'नायट्रोजन की कमी से पुरानी पत्तियां पीली पड़ती हैं और वानस्पतिक बढ़वार रुक जाती है।',
              mr: 'नायट्रोजनच्या कमतरतेमुळे जुनी पाने पिवळी पडतात आणि पिकाची वाढ खुंटते.',
            },
            lang
          ),
          recommendationText: pickLang(
            {
              en: 'Apply Neem-coated Urea in 2–3 split doses matched to crop stages, plus Azotobacter/Rhizobium biofertilizer.',
              hi: 'नीम-लेपित यूरिया को फसल की अवस्था अनुसार 2–3 भागों में दें और जैव-उर्वरक का प्रयोग करें।',
              mr: 'निंबोळी कोटेड युरिया पिकाच्या अवस्थेनुसार २–३ हप्त्यांत द्या व जिवाणू खते वापरा.',
            },
            lang
          ),
        };
      }
      if (v > 560) {
        return {
          status: 'High',
          severityColor: 'yellow',
          scorePercent: 76,
          effectText: pickLang(
            {
              en: 'Excess nitrogen encourages soft lush growth prone to lodging, aphids, and fungal diseases.',
              hi: 'अधिक नायट्रोजन से पौधे कोमल होकर गिरने (लॉजिंग) और कीट-रोग के प्रति संवेदनशील हो जाते हैं।',
              mr: 'जास्त नायट्रोजनमुळे पीक लुसलुशीत होऊन लोळण्याचा व रसशोषक किडींचा प्रादुर्भाव वाढतो.',
            },
            lang
          ),
          recommendationText: pickLang(
            {
              en: 'Cut Nitrogen dose by 25–30%; balance with Potash and Zinc instead of top-dressing Urea.',
              hi: 'यूरिया की मात्रा 25–30% कम करें और पोटाश व जिंक से संतुलन बनाएं।',
              mr: 'युरियाची मात्रा २५–३०% कमी करा आणि पालाश व जस्ताचा समतोल राखा.',
            },
            lang
          ),
        };
      }
      return {
        status: 'Optimal',
        severityColor: 'green',
        scorePercent: 100,
        effectText: pickLang(
          {
            en: 'Adequate available Nitrogen supports strong leaf canopy and chlorophyll production.',
            hi: 'पर्याप्त नायट्रोजन स्वस्थ पत्तियों और प्रकाश-संश्लेषण में मदद करता है।',
            mr: 'योग्य नायट्रोजन पातळी निरोगी पानवाढ आणि हरितद्रव्य निर्मितीस मदत करते.',
          },
          lang
        ),
        recommendationText: pickLang(
          {
            en: 'Follow standard crop-recommended split Nitrogen application without excessive basal Urea.',
            hi: 'फसल की मानक सिफारिश के अनुसार विभाजित मात्रा में नायट्रोजन दें।',
            mr: 'पिकाच्या शिफारसीनुसार विभागून नायट्रोजन खताची मात्रा द्या.',
          },
          lang
        ),
      };
    },
  },
  phosphorus: {
    key: 'phosphorus',
    label: { en: 'Phosphorus (P)', hi: 'फॉस्फोरस (P)', mr: 'फॉस्फरस (P)' },
    unit: 'kg/ha',
    weightPercent: 15,
    optimalRangeText: '10 – 25 kg/ha (SHC Med)',
    evaluate: (v, lang) => {
      if (v < 10) {
        return {
          status: 'Low',
          severityColor: 'red',
          scorePercent: v < 5 ? 30 : 50,
          effectText: pickLang(
            {
              en: 'Low Phosphorus limits early root establishment, flowering, and pod/grain setting; leaves may turn purplish.',
              hi: 'फॉस्फोरस की कमी से जड़ों का विकास, फूल और दाने बनना प्रभावित होता है; पत्तियां बैंगनी दिख सकती हैं।',
              mr: 'फॉस्फरसच्या कमतरतेमुळे मुळांची वाढ, फुलोरा व दाणे भरणे मंदावते; पाने जांभळट दिसू शकतात.',
            },
            lang
          ),
          recommendationText: pickLang(
            {
              en: 'Apply basal DAP or Single Super Phosphate (SSP) near root zone along with PSB biofertilizer + compost.',
              hi: 'बुवाई के समय जड़ क्षेत्र के पास DAP या SSP तथा PSB जैव-उर्वरक और कम्पोस्ट दें।',
              mr: 'पेरणीवेळी मुळांजवळ DAP किंवा SSP सोबत PSB जिवाणू खत व शेणखत मिसळून द्या.',
            },
            lang
          ),
        };
      }
      if (v > 25) {
        return {
          status: 'High',
          severityColor: 'yellow',
          scorePercent: 78,
          effectText: pickLang(
            {
              en: 'Very high available Phosphorus can antagonize Zinc and Iron uptake in crops.',
              hi: 'अत्यधिक फॉस्फोरस पौधों द्वारा जिंक और आयरन के अवशोषण को बाधित कर सकता है।',
              mr: 'अतिरिक्त फॉस्फरसमुळे पिकाद्वारे जस्त आणि लोह शोषणात अडथळा येऊ शकतो.',
            },
            lang
          ),
          recommendationText: pickLang(
            {
              en: 'Reduce or skip DAP this season and monitor leaf Zinc/Iron levels.',
              hi: 'इस सीजन DAP की मात्रा कम करें या रोकें और जिंक/आयरन पर ध्यान दें।',
              mr: 'या हंगामात DAP खत कमी करा किंवा टाळा आणि जस्त/लोहावर लक्ष ठेवा.',
            },
            lang
          ),
        };
      }
      return {
        status: 'Optimal',
        severityColor: 'green',
        scorePercent: 100,
        effectText: pickLang(
          {
            en: 'Available Phosphorus is in ideal medium range for root growth and energy transfer.',
            hi: 'फॉस्फोरस जड़ विकास और फूल-फल निर्माण के लिए उपयुक्त स्तर पर है।',
            mr: 'फॉस्फरस पातळी मुळांची वाढ व फुलोऱ्यासाठी उत्तम मर्यादेत आहे.',
          },
          lang
        ),
        recommendationText: pickLang(
          {
            en: 'Maintain soil Phosphorus with maintenance basal dose or rock phosphate + PSB.',
            hi: 'संतुलित आधार खुराक और PSB से वर्तमान स्तर बनाए रखें।',
            mr: 'संतुलित पेरणीपूर्व खताद्वारे ही पातळी टिकवून ठेवा.',
          },
          lang
        ),
      };
    },
  },
  potassium: {
    key: 'potassium',
    label: { en: 'Potassium (K)', hi: 'पोटाश (K)', mr: 'पालाश (K)' },
    unit: 'kg/ha',
    weightPercent: 15,
    optimalRangeText: '120 – 280 kg/ha (SHC Med)',
    evaluate: (v, lang) => {
      if (v < 120) {
        return {
          status: 'Low',
          severityColor: 'red',
          scorePercent: v < 70 ? 32 : 52,
          effectText: pickLang(
            {
              en: 'Potassium deficiency reduces drought tolerance, stem strength, fruit size, and causes leaf margin scorching.',
              hi: 'पोटाश की कमी से सूखा सहनशक्ति, तने की मजबूती और दाने/फल की गुणवत्ता घटती है; पत्तियों के किनारे झुलसते हैं।',
              mr: 'पालाशच्या कमतरतेमुळे दुष्काळ सहनशक्ती, खोडाची ताकद व फळांचा दर्जा घटतो; पानांच्या कडा करपतात.',
            },
            lang
          ),
          recommendationText: pickLang(
            {
              en: 'Apply Muriate of Potash (MOP) or Sulphate of Potash (for chloride-sensitive crops like Potato/Tobacco/Onion).',
              hi: 'म्यूरेट ऑफ पोटाश (MOP) या प्याज/आलू हेतु सल्फेट ऑफ पोटाश (SOP) की सिफारिश मात्रा दें।',
              mr: 'म्युरेट ऑफ पोटॅश (MOP) किंवा कांदा/बटाटा पिकासाठी सल्फेट ऑफ पोटॅश (SOP) वापरा.',
            },
            lang
          ),
        };
      }
      if (v > 280) {
        return {
          status: 'High',
          severityColor: 'green',
          scorePercent: 92,
          effectText: pickLang(
            {
              en: 'Abundant exchangeable Potassium supports disease resilience and fruit quality; avoid excessive Mg antagonism.',
              hi: 'पर्याप्त पोटाश फसल की रोग प्रतिरोधक क्षमता और गुणवत्ता बढ़ाता है।',
              mr: 'भरपूर पालाशमुळे पिकाची रोगप्रतिकारशक्ती व गुणवत्ता सुधारते.',
            },
            lang
          ),
          recommendationText: pickLang(
            {
              en: 'Potash reserves are high; reduce external Potash fertilizer by 25–50% unless growing heavy feeders like Banana/Sugarcane.',
              hi: 'मिट्टी में पोटाश भरपूर है; केला/गन्ना के अलावा अतिरिक्त पोटाश 25–50% घटाएं।',
              mr: 'मातीत पालाश भरपूर आहे; केळी/ऊस सोडून इतर पिकांत २५–५०% कमी मात्रा द्या.',
            },
            lang
          ),
        };
      }
      return {
        status: 'Optimal',
        severityColor: 'green',
        scorePercent: 100,
        effectText: pickLang(
          {
            en: 'Medium-optimal Potassium improves water-use efficiency, grain weight, and pest resistance.',
            hi: 'संतुलित पोटाश जल उपयोग क्षमता, दाने के वजन और कीट प्रतिरोध को बढ़ाता है।',
            mr: 'संतुलित पालाशमुळे पाण्याचा कार्यक्षम वापर, दाण्याचे वजन व कीड प्रतिकार वाढतो.',
          },
          lang
        ),
        recommendationText: pickLang(
          {
            en: 'Continue maintenance Potassium schedule matched to crop demand.',
            hi: 'फसल की आवश्यकता अनुसार संतुलित पोटाश खुराक जारी रखें।',
            mr: 'पिकाच्या गरजेनुसार नियमित पालाश व्यवस्थापन सुरू ठेवा.',
          },
          lang
        ),
      };
    },
  },
  sulphur: {
    key: 'sulphur',
    label: { en: 'Sulphur (S)', hi: 'सल्फर (S)', mr: 'गंधक / सल्फर (S)' },
    unit: 'ppm',
    weightPercent: 2.5,
    optimalRangeText: '> 10 ppm (Optimal >20)',
    evaluate: (v, lang) => {
      if (v < 10) {
        return {
          status: 'Low',
          severityColor: 'red',
          scorePercent: 40,
          effectText: pickLang(
            {
              en: 'Sulphur deficiency yellows young upper leaves and lowers oil/protein content in Soybean, Mustard, Groundnut, and Onion.',
              hi: 'सल्फर की कमी से नई ऊपरी पत्तियां पीली पड़ती हैं और तिलहन/दलहन/प्याज में तेल व गुणवत्ता घटती है।',
              mr: 'गंधकाच्या कमतरतेमुळे शेंड्याची कोवळी पाने पिवळी पडतात आणि सोयाबीन/भुईमूग/कांद्यात गुणवत्ता घटते.',
            },
            lang
          ),
          recommendationText: pickLang(
            {
              en: 'Apply Bentonite Sulphur (20–25 kg/ha) or use SSP / Gypsum / Ammonium Sulphate in basal nutrition.',
              hi: 'बेंटोनाइट सल्फर (20–25 kg/ha) या आधार खाद में SSP / जिप्सम का प्रयोग करें।',
              mr: 'बेंटोनाइट सल्फर (२०–२५ किलो/हेक्टर) किंवा SSP / जिप्सम पेरणीवेळी द्या.',
            },
            lang
          ),
        };
      }
      if (v <= 20) {
        return {
          status: 'Medium',
          severityColor: 'yellow',
          scorePercent: 78,
          effectText: pickLang(
            {
              en: 'Marginal Sulphur; adequate for cereals, though oilseeds/onions respond well to maintenance dose.',
              hi: 'मध्यम सल्फर स्तर; अनाज के लिए ठीक, पर तिलहन और प्याज में हल्की खुराक लाभकारी होगी।',
              mr: 'मध्यम गंधक पातळी; तृणधान्यासाठी ठीक पण तेलबिया व कांद्यास हलकी मात्रा उपयुक्त ठरते.',
            },
            lang
          ),
          recommendationText: pickLang(
            {
              en: 'Use SSP or 10 kg/ha elemental Sulphur for Soybean, Mustard, or Onion.',
              hi: 'सोयाबीन, सरसों या प्याज में SSP या हल्का सल्फर उपयोग करें।',
              mr: 'सोयाबीन, मोहरी किंवा कांद्यासाठी SSP किंवा थोडा गंधक वापरा.',
            },
            lang
          ),
        };
      }
      return {
        status: 'Optimal',
        severityColor: 'green',
        scorePercent: 100,
        effectText: pickLang(
          {
            en: 'Sufficient Sulphur supports amino acid synthesis, pungency in Onion, and oilseed yield.',
            hi: 'पर्याप्त सल्फर तेल, प्रोटीन और प्याज की गुणवत्ता के लिए उत्तम है।',
            mr: 'पुरेशी गंधक पातळी प्रथिने, तेल टक्केवारी व कांद्याच्या दर्जासाठी उत्तम आहे.',
          },
          lang
        ),
        recommendationText: pickLang(
          {
            en: 'No immediate Sulphur amendment needed.',
            hi: 'अतिरिक्त सल्फर की तत्काल आवश्यकता नहीं है।',
            mr: 'सध्या अतिरिक्त गंधकाची आवश्यकता नाही.',
          },
          lang
        ),
      };
    },
  },
  zinc: {
    key: 'zinc',
    label: { en: 'Zinc (Zn)', hi: 'जिंक (Zn)', mr: 'जस्त / झिंक (Zn)' },
    unit: 'ppm',
    weightPercent: 2.5,
    optimalRangeText: '> 0.6 ppm (Optimal >1.2)',
    evaluate: (v, lang) => {
      if (v < 0.6) {
        return {
          status: 'Low',
          severityColor: 'red',
          scorePercent: 38,
          effectText: pickLang(
            {
              en: 'Zinc is India’s most widespread micronutrient deficiency; causes Khaira in rice, white bud in maize, and rosetting.',
              hi: 'जिंक की कमी से धान में खैरा रोग, मक्का में सफेद कली और पौधों में बौनापन आता है।',
              mr: 'जस्ताच्या कमतरतेमुळे भातावर खैरा रोग, मक्यात पांढरा शेंडा व पिकाची वाढ खुंटते.',
            },
            lang
          ),
          recommendationText: pickLang(
            {
              en: 'Apply Zinc Sulphate Heptahydrate (25 kg/ha soil application with compost) or 0.5% foliar spray.',
              hi: 'जिंक सल्फेट (25 kg/ha कम्पोस्ट के साथ) मिट्टी में या 0.5% पर्णीय छिड़काव करें।',
              mr: 'झिंक सल्फेट (२५ किलो/हेक्टर शेणखतात मिसळून) किंवा ०.५% फवारणी करा.',
            },
            lang
          ),
        };
      }
      if (v <= 1.2) {
        return {
          status: 'Medium',
          severityColor: 'yellow',
          scorePercent: 78,
          effectText: pickLang(
            {
              en: 'Marginal Zinc levels; deficiency risk increases in calcareous or high-P soils.',
              hi: 'मध्यम जिंक स्तर; क्षारीय या अधिक फॉस्फोरस वाली मिट्टी में कमी उभर सकती है।',
              mr: 'मध्यम जस्त पातळी; चुनखडीयुक्त किंवा जास्त फॉस्फरस मातीत कमतरता जाणवू शकते.',
            },
            lang
          ),
          recommendationText: pickLang(
            {
              en: 'Apply chelated Zn-EDTA foliar spray at active vegetative stage if mild interveinal chlorosis appears.',
              hi: 'वानस्पतिक अवस्था में लक्षण दिखने पर चिलेटेड जिंक-EDTA छिड़काव करें।',
              mr: 'वाढीच्या अवस्थेत लक्षणे दिसल्यास चिलेटेड झिंक-EDTA फवारणी करा.',
            },
            lang
          ),
        };
      }
      return {
        status: 'Optimal',
        severityColor: 'green',
        scorePercent: 100,
        effectText: pickLang(
          {
            en: 'Sufficient Zinc promotes auxin hormone synthesis and vigorous early canopy growth.',
            hi: 'पर्याप्त जिंक हार्मोन संतुलन और शुरुआती पौध विकास को मजबूत करता है।',
            mr: 'पुरेसे जस्त संजीवके व सुरुवातीच्या जोमदार वाढीसाठी उपयुक्त आहे.',
          },
          lang
        ),
        recommendationText: pickLang(
          {
            en: 'Zinc level is sufficient for this cropping cycle.',
            hi: 'इस फसल चक्र के लिए जिंक स्तर पर्याप्त है।',
            mr: 'या हंगामासाठी जस्त पातळी पुरेशी आहे.',
          },
          lang
        ),
      };
    },
  },
  iron: {
    key: 'iron',
    label: { en: 'Iron (Fe)', hi: 'आयरन (Fe)', mr: 'लोह / आयर्न (Fe)' },
    unit: 'ppm',
    weightPercent: 2.5,
    optimalRangeText: '> 4.5 ppm (Optimal >9.0)',
    evaluate: (v, lang) => {
      if (v < 4.5) {
        return {
          status: 'Low',
          severityColor: 'red',
          scorePercent: 40,
          effectText: pickLang(
            {
              en: 'Iron deficiency produces sharp interveinal chlorosis (yellow leaves with green veins) on youngest leaves.',
              hi: 'आयरन की कमी से नई पत्तियों की शिराओं के बीच पीलापन (पत्ती की नसें हरी) दिखता है।',
              mr: 'लोहाच्या कमतरतेमुळे कोवळ्या पानांच्या शिरा हिरव्या राहून मधला भाग पिवळा पडतो.',
            },
            lang
          ),
          recommendationText: pickLang(
            {
              en: 'Spray 0.5% Ferrous Sulphate + 0.1% Citric Acid twice at 10-day intervals; incorporate FYM to chelate Fe.',
              hi: '0.5% फेरस सल्फेट + 0.1% सिट्रिक एसिड का 10 दिन के अंतर से छिड़काव करें और गोबर खाद बढ़ाएं।',
              mr: '०.५% फेरस सल्फेट + ०.१% सायट्रिक ॲसिडची १० दिवसांच्या अंतराने फवारणी करा व शेणखत वापरा.',
            },
            lang
          ),
        };
      }
      if (v <= 9.0) {
        return {
          status: 'Medium',
          severityColor: 'yellow',
          scorePercent: 80,
          effectText: pickLang(
            {
              en: 'Moderate Iron; watch closely on calcareous Black Cotton soils where pH > 8.0 limits uptake.',
              hi: 'मध्यम आयरन; काली कपासी और उच्च pH मिट्टी में पत्तियों का रंग देखते रहें।',
              mr: 'मध्यम लोह; काळ्या चुनखडीयुक्त मातीत व जास्त pH मध्ये पानांच्या रंगाकडे लक्ष ठेवा.',
            },
            lang
          ),
          recommendationText: pickLang(
            {
              en: 'Use Fe-EDDHA chelate or compost-enriched Ferrous Sulphate if chlorosis develops.',
              hi: 'पीलापन दिखने पर चिलेटेड आयरन या कम्पोस्ट मिश्रित फेरस सल्फेट दें।',
              mr: 'पिवळेपणा दिसल्यास चिलेटेड लोह किंवा कंपोस्ट मिश्रित फेरस सल्फेट वापरा.',
            },
            lang
          ),
        };
      }
      return {
        status: 'Optimal',
        severityColor: 'green',
        scorePercent: 100,
        effectText: pickLang(
          {
            en: 'Optimal Iron ensures vibrant green foliage and high photosynthetic activity.',
            hi: 'उत्तम आयरन स्तर हरी पत्तियों और प्रकाश संश्लेषण को मजबूत रखता है।',
            mr: 'उत्तम लोह पातळी हिरवेपणा व प्रकाशसंश्लेषण कार्यक्षम ठेवते.',
          },
          lang
        ),
        recommendationText: pickLang(
          {
            en: 'Iron level is sufficient.',
            hi: 'आयरन स्तर पर्याप्त है।',
            mr: 'लोह पातळी पुरेशी आहे.',
          },
          lang
        ),
      };
    },
  },
  copper: {
    key: 'copper',
    label: { en: 'Copper (Cu)', hi: 'कॉपर (Cu)', mr: 'तांबे / कॉपर (Cu)' },
    unit: 'ppm',
    weightPercent: 2.5,
    optimalRangeText: '> 0.2 ppm (Optimal >0.6)',
    evaluate: (v, lang) => {
      if (v < 0.2) {
        return {
          status: 'Low',
          severityColor: 'red',
          scorePercent: 42,
          effectText: pickLang(
            {
              en: 'Copper deficiency causes dieback of shoot tips, twisted young leaves, and poor pollen viability.',
              hi: 'कॉपर की कमी से नए सिरे सूखने, पत्तियां मुड़ने और परागण में कमी की समस्या आती है।',
              mr: 'तांब्याच्या कमतरतेमुळे शेंडे वाळणे, कोवळी पाने वळणे व परागीभवन कमी होणे दिसते.',
            },
            lang
          ),
          recommendationText: pickLang(
            {
              en: 'Apply Copper Sulphate (2–5 kg/ha soil mix) or foliar chelated micronutrient blend.',
              hi: 'कॉपर सल्फेट (2–5 kg/ha) या चिलेटेड सूक्ष्म पोषक तत्व का छिड़काव करें।',
              mr: 'कॉपर सल्फेट (२–५ किलो/हेक्टर) किंवा सूक्ष्म अन्नद्रव्य फवारणी वापरा.',
            },
            lang
          ),
        };
      }
      if (v <= 0.6) {
        return {
          status: 'Medium',
          severityColor: 'yellow',
          scorePercent: 82,
          effectText: pickLang(
            {
              en: 'Borderline sufficient Copper supporting enzymatic respiration.',
              hi: 'कॉपर सीमांत पर्याप्त स्तर पर है।',
              mr: 'तांबे सीमांत पुरेशा पातळीवर आहे.',
            },
            lang
          ),
          recommendationText: pickLang(
            {
              en: 'Include multi-micronutrient foliar spray once at pre-flowering if needed.',
              hi: 'आवश्यक होने पर फूल आने से पहले मिश्रित सूक्ष्म तत्व स्प्रे करें।',
              mr: 'गरज भासल्यास फुलोऱ्यापूर्वी मिश्र सूक्ष्म अन्नद्रव्य फवारणी करा.',
            },
            lang
          ),
        };
      }
      return {
        status: 'Optimal',
        severityColor: 'green',
        scorePercent: 100,
        effectText: pickLang(
          {
            en: 'Adequate Copper supports lignin strength and reproductive enzyme systems.',
            hi: 'पर्याप्त कॉपर तने की मजबूती और प्रजनन एंजाइमों में सहायक है।',
            mr: 'पुरेसे तांबे खोडाची मजबुती व पुनरुत्पादन प्रक्रियेस मदत करते.',
          },
          lang
        ),
        recommendationText: pickLang(
          {
            en: 'Copper level is adequate.',
            hi: 'कॉपर स्तर पर्याप्त है।',
            mr: 'तांबे पातळी पुरेशी आहे.',
          },
          lang
        ),
      };
    },
  },
  boron: {
    key: 'boron',
    label: { en: 'Boron (B)', hi: 'बोरॉन (B)', mr: 'बोरॉन (B)' },
    unit: 'ppm',
    weightPercent: 2.5,
    optimalRangeText: '> 0.5 ppm (Optimal >1.0)',
    evaluate: (v, lang) => {
      if (v < 0.5) {
        return {
          status: 'Low',
          severityColor: 'red',
          scorePercent: 40,
          effectText: pickLang(
            {
              en: 'Boron deficiency triggers flower/boll shedding, hollow stems, cracked fruits, and poor grain filling.',
              hi: 'बोरॉन की कमी से फूल/टेंटे झड़ने, फल फटने और दाने खाली रहने की समस्या होती है।',
              mr: 'बोरॉनच्या कमतरतेमुळे फुले/बोंडे गळणे, फळे तडकणे व दाणे पोकळ राहणे दिसते.',
            },
            lang
          ),
          recommendationText: pickLang(
            {
              en: 'Apply Borax (10 kg/ha soil) or Solubor 0.1–0.2% foliar spray at pre-flowering; never overdose Boron.',
              hi: 'बोरेक्स (10 kg/ha) या फूल आने से पहले सोल्यूबोर 0.1–0.2% छिड़काव करें (अधिक मात्रा से बचें)।',
              mr: 'बोरॅक्स (१० किलो/हेक्टर) किंवा फुलोऱ्यापूर्वी ०.१–०.२% बोरॉन फवारणी करा; अतिमात्रा टाळा.',
            },
            lang
          ),
        };
      }
      if (v <= 1.0) {
        return {
          status: 'Medium',
          severityColor: 'yellow',
          scorePercent: 80,
          effectText: pickLang(
            {
              en: 'Moderate Boron; responsive crops like Cotton, Groundnut, Sunflower, and Tomato benefit from flowering spray.',
              hi: 'मध्यम बोरॉन; कपास, मूंगफली और टमाटर में फूल अवस्था में हल्का स्प्रे लाभकारी है।',
              mr: 'मध्यम बोरॉन; कापूस, भुईमूग व टोमॅटोमध्ये फुलोऱ्यात हलकी फवारणी फायदेशीर ठरते.',
            },
            lang
          ),
          recommendationText: pickLang(
            {
              en: 'Give 1 light foliar spray (0.1% Solubor) at bud initiation for Boron-loving crops.',
              hi: 'कली अवस्था में 0.1% बोरॉन का हल्का छिड़काव उपयोगी हो सकता है।',
              mr: 'कळी अवस्थेत ०.१% बोरॉनची हलकी फवारणी उपयुक्त ठरते.',
            },
            lang
          ),
        };
      }
      return {
        status: 'Optimal',
        severityColor: 'green',
        scorePercent: 100,
        effectText: pickLang(
          {
            en: 'Optimal Boron enables strong pollination, sugar translocation, and uniform fruit/pod set.',
            hi: 'उत्तम बोरॉन परागण, शर्करा परिवहन और फली/फल निर्माण को बेहतर बनाता है।',
            mr: 'उत्तम बोरॉनमुळे परागीभवन, अन्नरस वहन आणि एकसमान फळधारणा होते.',
          },
          lang
        ),
        recommendationText: pickLang(
          {
            en: 'Boron is sufficient; avoid adding excess Boron as toxicity range is narrow.',
            hi: 'बोरॉन पर्याप्त है; विषाक्तता से बचने हेतु अतिरिक्त बोरॉन न डालें।',
            mr: 'बोरॉन पुरेसे आहे; अतिरिक्त बोरॉन वापरू नका.',
          },
          lang
        ),
      };
    },
  },
  manganese: {
    key: 'manganese',
    label: { en: 'Manganese (Mn)', hi: 'मैंगनीज (Mn)', mr: 'मँगनीज (Mn)' },
    unit: 'ppm',
    weightPercent: 2.5,
    optimalRangeText: '> 2.0 ppm (Optimal >4.0)',
    evaluate: (v, lang) => {
      if (v < 2.0) {
        return {
          status: 'Low',
          severityColor: 'red',
          scorePercent: 42,
          effectText: pickLang(
            {
              en: 'Manganese deficiency appears commonly in Wheat/Soybean after Paddy; reduces photosynthesis and causes interveinal speckling.',
              hi: 'मैंगनीज की कमी धान के बाद गेहूँ या सोयाबीन में अधिक दिखती है और पत्तियों पर पीले धब्बे लाती है।',
              mr: 'मँगनीजची कमतरता भातानंतर गहू किंवा सोयाबीनमध्ये दिसते व पानांवर फिकट पिवळसर ठिपके येतात.',
            },
            lang
          ),
          recommendationText: pickLang(
            {
              en: 'Spray 0.5% Manganese Sulphate 2–3 times starting 25 days after sowing (foliar is faster than soil on high pH).',
              hi: 'बुवाई के 25 दिन बाद 0.5% मैंगनीज सल्फेट के 2–3 छिड़काव करें।',
              mr: 'पेरणीपासून २५ दिवसांनी ०.५% मँगनीज सल्फेटच्या २–३ फवारण्या करा.',
            },
            lang
          ),
        };
      }
      if (v <= 4.0) {
        return {
          status: 'Medium',
          severityColor: 'yellow',
          scorePercent: 82,
          effectText: pickLang(
            {
              en: 'Moderate Manganese; monitor Wheat on sandy-loam alkaline fields.',
              hi: 'मध्यम मैंगनीज; बलुई दोमट क्षारीय खेतों में गेहूँ की निगरानी करें।',
              mr: 'मध्यम मँगनीज; वालुकामय क्षारीय शेतात गव्हावर लक्ष ठेवा.',
            },
            lang
          ),
          recommendationText: pickLang(
            {
              en: 'Apply 1 foliar Manganese spray if mild pale streaks appear on middle leaves.',
              hi: 'हल्के पीले लक्षण दिखने पर 1 पर्णीय स्प्रे करें।',
              mr: 'फिकट पट्टे दिसल्यास एक मँगनीज फवारणी करा.',
            },
            lang
          ),
        };
      }
      return {
        status: 'Optimal',
        severityColor: 'green',
        scorePercent: 100,
        effectText: pickLang(
          {
            en: 'Sufficient Manganese supports chloroplast water-splitting and Nitrogen assimilation.',
            hi: 'पर्याप्त मैंगनीज प्रकाश-संश्लेषण और नायट्रोजन उपयोग को मजबूत रखता है।',
            mr: 'पुरेसे मँगनीज प्रकाशसंश्लेषण आणि नायट्रोजन शोषणास मदत करते.',
          },
          lang
        ),
        recommendationText: pickLang(
          {
            en: 'Manganese level is adequate.',
            hi: 'मैंगनीज स्तर पर्याप्त है।',
            mr: 'मँगनीज पातळी पुरेशी आहे.',
          },
          lang
        ),
      };
    },
  },
};

export function getAppScoreBand(
  score: number
): SoilPredictionAnalysis['bandLabel'] {
  if (score >= 85) return 'Excellent';
  if (score >= 70) return 'Good';
  if (score >= 50) return 'Moderate';
  if (score >= 30) return 'Poor';
  return 'Critical';
}

export function getSummaryStatusFromScore(score: number): SoilReport['status'] {
  if (score >= 70) return 'Optimal';
  if (score >= 50) return 'Moderate';
  return 'Needs Attention';
}

interface CropPreference {
  idealPh: [number, number];
  maxSafeEc: number;
  highNeedNutrients: SoilParameterKey[];
  preferredSoils: string[];
  preferredSeasons: CropSeason[];
  basal: LocalizedThree;
  topDress: LocalizedThree;
}

const CROP_PREFERENCES: Record<string, CropPreference> = {
  soybean: {
    idealPh: [6.0, 7.8],
    maxSafeEc: 1.2,
    highNeedNutrients: ['phosphorus', 'sulphur', 'potassium', 'zinc'],
    preferredSoils: ['black', 'loam', 'clay'],
    preferredSeasons: ['Kharif'],
    basal: {
      en: 'Soybean basal (~20:60:40 kg NPK/ha + 20 kg S): Inoculate seed with Bradyrhizobium + PSB before sowing.',
      hi: 'सोयाबीन आधार (~20:60:40 NPK + 20 kg सल्फर/हे.): बुवाई पूर्व बीज को राइजोबियम और PSB से उपचारित करें।',
      mr: 'सोयाबीन पेरणीपूर्वी (~२०:६०:४० NPK + २० किलो गंधक/हे.): बियाण्यास रायझोबियम व PSB बीजप्रक्रिया करा.',
    },
    topDress: {
      en: 'Spray 19:19:19 or 0:52:34 + Zinc/Boron micro-mix at flowering & pod filling if deficient.',
      hi: 'कमी होने पर फूल व फली भराव पर 0:52:34 एवं सूक्ष्म तत्व का छिड़काव करें।',
      mr: 'फुलोरा व शेंगा भरताना कमतरता असल्यास ०:५२:३४ व सूक्ष्म अन्नद्रव्यांची फवारणी करा.',
    },
  },
  cotton: {
    idealPh: [6.0, 8.3],
    maxSafeEc: 2.0,
    highNeedNutrients: ['potassium', 'nitrogen', 'boron', 'zinc'],
    preferredSoils: ['black', 'alluvial', 'clay'],
    preferredSeasons: ['Kharif'],
    basal: {
      en: 'Cotton basal: 50% K & 100% P + FYM 5 t/ha + 25 kg Zinc Sulphate if Zn < 0.6 ppm.',
      hi: 'कपास आधार: संपूर्ण फॉस्फोरस, 50% पोटाश, 5 टन गोबर खाद एवं कमी होने पर जिंक सल्फेट दें।',
      mr: 'कापूस पेरणीपूर्व: संपूर्ण फॉस्फरस, ५०% पालाश, ५ टन शेणखत व कमतरता असल्यास झिंक सल्फेट द्या.',
    },
    topDress: {
      en: 'Split Nitrogen in 3 doses (30, 60, 90 DAS) + foliar KNO3 (13:0:45) + 0.1% Boron during boll formation.',
      hi: 'नायट्रोजन 30, 60, 90 दिन पर विभाजित दें; बोंड बनते समय 13:0:45 और 0.1% बोरॉन स्प्रे करें।',
      mr: '३०, ६०, ९० दिवसांनी नायट्रोजन द्या; बोंडे धरताना १३:०:४५ व ०.१% बोरॉन फवारणी करा.',
    },
  },
  onion: {
    idealPh: [6.0, 7.6],
    maxSafeEc: 1.0,
    highNeedNutrients: ['sulphur', 'potassium', 'phosphorus', 'organicCarbon'],
    preferredSoils: ['loam', 'alluvial', 'sandy'],
    preferredSeasons: ['Rabi', 'Kharif'],
    basal: {
      en: 'Onion basal: Well-rotted FYM + P + S (Sulphur boosts bulb pungency & storage) + SOP instead of MOP if EC > 0.8.',
      hi: 'प्याज आधार: अच्छी सड़ी गोबर खाद, फॉस्फोरस और सल्फर दें; EC अधिक हो तो SOP का प्रयोग करें।',
      mr: 'कांदा लागवड: कुजलेले शेणखत, फॉस्फरस व गंधक द्या (साठवण क्षमतेसाठी उपयुक्त); EC जास्त असल्यास SOP वापरा.',
    },
    topDress: {
      en: 'Split N at 25 and 45 DAT; stop Nitrogen 30 days before harvest to prevent thick necks and rotting.',
      hi: 'रोपाई के 25 और 45 दिन पर नायट्रोजन दें; कटाई से 30 दिन पहले नायट्रोजन बंद करें।',
      mr: 'लागवडीनंतर २५ व ४५ दिवसांनी नायट्रोजन द्या; काढणीपूर्वी ३० दिवस आधी नायट्रोजन बंद करा.',
    },
  },
  wheat: {
    idealPh: [6.0, 8.2],
    maxSafeEc: 1.8,
    highNeedNutrients: ['nitrogen', 'phosphorus', 'zinc', 'manganese'],
    preferredSoils: ['alluvial', 'loam', 'clay', 'black'],
    preferredSeasons: ['Rabi'],
    basal: {
      en: 'Wheat basal: 50% N + 100% P + 100% K + 25 kg/ha ZnSO4 on Zn-deficient alluvial/black soils.',
      hi: 'गेहूँ आधार: 50% N, पूरा P व K तथा जिंक कमी वाले खेतों में 25 kg/ha जिंक सल्फेट दें।',
      mr: 'गहू पेरणी: ५०% N, संपूर्ण P व K आणि जस्ताची कमतरता असल्यास २५ किलो/हेक्टर झिंक सल्फेट द्या.',
    },
    topDress: {
      en: 'Remaining 50% N after 1st irrigation (CRI stage ~21 DAS); spray 0.5% MnSO4 if light yellowing occurs after paddy.',
      hi: 'शेष 50% N पहली सिंचाई (21 दिन) पर दें; धान के बाद पीलापन दिखे तो मैंगनीज सल्फेट स्प्रे करें।',
      mr: 'उरलेले ५०% N पहिल्या पाण्यावेळी (२१ दिवसांनी) द्या; भातानंतर पिवळेपणा दिसल्यास मँगनीज सल्फेट फवारा.',
    },
  },
  rice: {
    idealPh: [5.5, 7.8],
    maxSafeEc: 1.5,
    highNeedNutrients: ['nitrogen', 'zinc', 'iron', 'potassium'],
    preferredSoils: ['clay', 'alluvial', 'loam'],
    preferredSeasons: ['Kharif', 'Rabi'],
    basal: {
      en: 'Paddy basal: 33% N + 100% P + 50% K + 25 kg/ha Zinc Sulphate (never mix ZnSO4 directly with DAP).',
      hi: 'धान आधार: 33% N, पूरा P, 50% K और 25 kg/ha जिंक सल्फेट (जिंक को DAP में न मिलाएं)।',
      mr: 'भात लागवड: ३३% N, संपूर्ण P, ५०% K व २५ किलो/हेक्टर झिंक सल्फेट (DAP सोबत एकत्र मिसळू नका).',
    },
    topDress: {
      en: 'Split remaining N at active tillering and panicle initiation + remaining 50% K at panicle initiation.',
      hi: 'कल्ले निकलने और बालियां बनते समय शेष नायट्रोजन व पोटाश की मात्रा दें।',
      mr: 'फुटवे येताना व लोंब्या बाहेर पडताना उरलेले नायट्रोजन व पालाश द्या.',
    },
  },
  sugarcane: {
    idealPh: [6.0, 8.2],
    maxSafeEc: 1.5,
    highNeedNutrients: ['organicCarbon', 'potassium', 'nitrogen', 'iron', 'zinc'],
    preferredSoils: ['black', 'alluvial', 'loam'],
    preferredSeasons: ['Perennial', 'Rabi', 'Kharif'],
    basal: {
      en: 'Sugarcane basal: 10–15 t FYM/pressmud + 100% P + 50% K + Fe/Zn enrichment in compost if deficient.',
      hi: 'गन्ना आधार: 10–15 टन गोबर खाद/प्रेसमड + पूरा P + 50% K तथा कमी अनुसार आयरन/जिंक कम्पोस्ट दें।',
      mr: 'ऊस लागवड: १०–१५ टन शेणखत/प्रेसमड + संपूर्ण P + ५०% K व कमतरतेनुसार लोह/जस्त कंपोस्ट द्या.',
    },
    topDress: {
      en: 'Split Nitrogen across 45, 90, and 120–150 DAS (earthing-up) with balance 50% Potash.',
      hi: '45, 90 और 120–150 दिन (मिट्टी चढ़ाते समय) नायट्रोजन एवं शेष पोटाश दें।',
      mr: '४५, ९० व १२०–१५० दिवसांनी (बांधणीवेळी) विभागून नायट्रोजन आणि उरलेला पालाश द्या.',
    },
  },
};

function resolveCropPreference(cropName?: string): CropPreference {
  const normalized = (cropName || '').toLowerCase();
  if (normalized.includes('soy')) return CROP_PREFERENCES.soybean;
  if (normalized.includes('cotton') || normalized.includes('कपास') || normalized.includes('कापूस'))
    return CROP_PREFERENCES.cotton;
  if (normalized.includes('onion') || normalized.includes('प्याज') || normalized.includes('कांदा'))
    return CROP_PREFERENCES.onion;
  if (normalized.includes('wheat') || normalized.includes('गेह') || normalized.includes('गहू'))
    return CROP_PREFERENCES.wheat;
  if (normalized.includes('rice') || normalized.includes('paddy') || normalized.includes('धान') || normalized.includes('भात'))
    return CROP_PREFERENCES.rice;
  if (normalized.includes('sugar') || normalized.includes('गन्ना') || normalized.includes('ऊस'))
    return CROP_PREFERENCES.sugarcane;

  return {
    idealPh: [6.0, 8.0],
    maxSafeEc: 1.2,
    highNeedNutrients: ['nitrogen', 'phosphorus', 'potassium', 'organicCarbon'],
    preferredSoils: ['loam', 'alluvial', 'black'],
    preferredSeasons: ['Kharif', 'Rabi', 'Zaid', 'Perennial'],
    basal: {
      en: 'Apply soil-test-balanced FYM/compost along with basal Phosphorus and Potash near the root zone.',
      hi: 'मिट्टी जांच अनुसार गोबर खाद/कम्पोस्ट के साथ आधार फॉस्फोरस और पोटाश जड़ क्षेत्र में दें।',
      mr: 'माती परीक्षणानुसार शेणखत/कंपोस्ट सोबत पेरणीपूर्व फॉस्फरस व पालाश मुळांजवळ द्या.',
    },
    topDress: {
      en: 'Split Nitrogen in 2–3 vegetative applications and correct deficient micronutrients via foliar spray.',
      hi: 'वानस्पतिक बढ़वार में नायट्रोजन 2–3 बार में दें और कम सूक्ष्म तत्वों का छिड़काव करें।',
      mr: 'वाढीच्या काळात नायट्रोजन २–३ हप्त्यांत द्या व कमतरता असल्यास सूक्ष्म अन्नद्रव्यांची फवारणी करा.',
    },
  };
}

export function analyzeSoilAndPredictCrop(params: {
  metrics: SoilInputMetrics;
  cropName?: string;
  soilType?: string;
  season?: CropSeason;
  stateName?: string;
  districtName?: string;
  language?: LanguageCode;
}): SoilPredictionAnalysis {
  const lang = params.language || 'en';
  const results: SoilParameterResult[] = [];
  let weightedSum = 0;
  let activeWeightSum = 0;

  const providedMicronutrients = MICRONUTRIENT_KEYS.filter((k) => {
    const val = params.metrics[k];
    return typeof val === 'number' && !Number.isNaN(val);
  });
  const microWeightEach = providedMicronutrients.length > 0 ? 15 / providedMicronutrients.length : 0;

  for (const key of SOIL_PARAMETER_KEYS) {
    const spec = PARAMETER_SPECS[key];
    const rawVal = params.metrics[key];
    const hasVal = typeof rawVal === 'number' && Number.isFinite(rawVal) && rawVal >= 0;
    const isMicro = MICRONUTRIENT_KEYS.includes(key);
    const effectiveWeight = isMicro ? (hasVal ? microWeightEach : 0) : spec.weightPercent;

    if (!hasVal) {
      results.push({
        key,
        label: pickLang(spec.label, lang),
        unit: spec.unit,
        value: undefined,
        status: 'Not Provided',
        severityColor: 'gray',
        scorePercent: null,
        weightPercent: spec.weightPercent,
        optimalRangeText: spec.optimalRangeText,
        effectText: pickLang(
          {
            en: 'Not tested in this report. Excluded from health score calculation.',
            hi: 'इस रिपोर्ट में परीक्षण नहीं किया गया। स्कोर गणना में शामिल नहीं।',
            mr: 'या अहवालात तपासणी नाही. गुण मोजणीत समाविष्ट नाही.',
          },
          lang
        ),
        recommendationText: pickLang(
          {
            en: 'Request laboratory analysis for complete assessment.',
            hi: 'पूर्ण मूल्यांकन के लिए प्रयोगशाला जांच कराएं।',
            mr: 'संपूर्ण विश्लेषणासाठी प्रयोगशाळा तपासणी करा.',
          },
          lang
        ),
      });
      continue;
    }

    const evaluation = spec.evaluate(rawVal, lang);
    weightedSum += evaluation.scorePercent * effectiveWeight;
    activeWeightSum += effectiveWeight;

    results.push({
      key,
      label: pickLang(spec.label, lang),
      unit: spec.unit,
      value: rawVal,
      status: evaluation.status,
      severityColor: evaluation.severityColor,
      scorePercent: evaluation.scorePercent,
      weightPercent: Number(effectiveWeight.toFixed(1)),
      optimalRangeText: spec.optimalRangeText,
      effectText: evaluation.effectText,
      recommendationText: evaluation.recommendationText,
    });
  }

  const testedCount = results.filter((r) => r.scorePercent !== null).length;
  const score = activeWeightSum > 0 ? Math.round(weightedSum / activeWeightSum) : 0;
  const bandLabel = getAppScoreBand(score);
  const summaryStatus = getSummaryStatusFromScore(score);

  const deficiencies = results
    .filter((r) => r.status === 'Low' || (r.key === 'electricalConductivity' && r.status === 'High') || (r.key === 'ph' && r.status !== 'Optimal'))
    .map((r) => `${r.label}: ${r.value} ${r.unit} (${r.status})`);

  const recommendedActions = results
    .filter((r) => r.scorePercent !== null && r.scorePercent < 90)
    .slice(0, 6)
    .map((r) => `${r.label}: ${r.recommendationText}`);

  if (recommendedActions.length === 0 && testedCount > 0) {
    recommendedActions.push(
      pickLang(
        {
          en: 'Tested soil parameters are balanced. Continue seasonal organic compost and crop rotation.',
          hi: 'परीक्षित मिट्टी मानक संतुलित हैं। जैविक खाद व फसल चक्र जारी रखें।',
          mr: 'तपासलेले माती घटक संतुलित आहेत. सेंद्रिय खते व पीक फेरपालट सुरू ठेवा.',
        },
        lang
      )
    );
  }

  // Crop suitability & prediction calculation
  const cropDisplay = params.cropName?.trim() || pickLang({ en: 'Selected Field Crop', hi: 'चयनित फसल', mr: 'निवडलेले पीक' }, lang);
  const cropPref = resolveCropPreference(params.cropName);
  const limitingFactors: string[] = [];
  const lockupWarnings: string[] = [];
  const soilCorrectionSteps: string[] = [];
  let penaltyPoints = 0;

  if (typeof params.metrics.ph === 'number') {
    if (params.metrics.ph < cropPref.idealPh[0]) {
      penaltyPoints += 18;
      limitingFactors.push(
        pickLang(
          {
            en: `Acidic soil pH (${params.metrics.ph}) below ${cropDisplay} ideal (${cropPref.idealPh[0]}–${cropPref.idealPh[1]})`,
            hi: `अम्लीय pH (${params.metrics.ph}) ${cropDisplay} के आदर्श स्तर (${cropPref.idealPh[0]}–${cropPref.idealPh[1]}) से कम`,
            mr: `आम्लधर्मी pH (${params.metrics.ph}) ${cropDisplay} च्या आदर्श पातळीपेक्षा (${cropPref.idealPh[0]}–${cropPref.idealPh[1]}) कमी`,
          },
          lang
        )
      );
      lockupWarnings.push(
        pickLang(
          {
            en: 'Acidity risk: Phosphorus and Molybdenum availability drops; Rhizobium nodulation in pulses weakens.',
            hi: 'अम्लीयता जोखिम: फॉस्फोरस और मोलिब्डेनम की कमी तथा दलहन में जड़ गांठ बनना घटता है।',
            mr: 'आम्लता धोका: फॉस्फरस व मॉलिब्डेनम उपलब्धता घटते आणि कडधान्यातील गाठी कमी होतात.',
          },
          lang
        )
      );
      soilCorrectionSteps.push(results.find((r) => r.key === 'ph')!.recommendationText);
    } else if (params.metrics.ph > cropPref.idealPh[1]) {
      penaltyPoints += 18;
      limitingFactors.push(
        pickLang(
          {
            en: `Alkaline pH (${params.metrics.ph}) above ${cropDisplay} ideal (${cropPref.idealPh[0]}–${cropPref.idealPh[1]})`,
            hi: `क्षारीय pH (${params.metrics.ph}) ${cropDisplay} के आदर्श स्तर (${cropPref.idealPh[0]}–${cropPref.idealPh[1]}) से अधिक`,
            mr: `क्षारीय pH (${params.metrics.ph}) ${cropDisplay} च्या आदर्श पातळीपेक्षा (${cropPref.idealPh[0]}–${cropPref.idealPh[1]}) जास्त`,
          },
          lang
        )
      );
      lockupWarnings.push(
        pickLang(
          {
            en: 'Alkalinity lockup: Phosphorus fixes into insoluble Calcium compounds; Iron, Zinc & Boron chlorosis risk is high.',
            hi: 'क्षारीय लॉकअप: फॉस्फोरस स्थिर हो जाता है और आयरन, जिंक, बोरॉन की कमी का खतरा बढ़ता है।',
            mr: 'क्षारीय लॉकअप: फॉस्फरस अद्राव्य होतो आणि लोह, जस्त व बोरॉन कमतरतेचा धोका वाढतो.',
          },
          lang
        )
      );
      soilCorrectionSteps.push(results.find((r) => r.key === 'ph')!.recommendationText);
    }
  }

  if (typeof params.metrics.electricalConductivity === 'number' && params.metrics.electricalConductivity > cropPref.maxSafeEc) {
    penaltyPoints += 22;
    limitingFactors.push(
      pickLang(
        {
          en: `Salinity EC (${params.metrics.electricalConductivity} dS/m) exceeds ${cropDisplay} tolerance (${cropPref.maxSafeEc} dS/m)`,
          hi: `लवणता EC (${params.metrics.electricalConductivity} dS/m) ${cropDisplay} की सहन सीमा (${cropPref.maxSafeEc}) से अधिक है`,
          mr: `क्षारता EC (${params.metrics.electricalConductivity} dS/m) ${cropDisplay} च्या सहन मर्यादेपेक्षा (${cropPref.maxSafeEc}) जास्त आहे`,
        },
        lang
      )
    );
    soilCorrectionSteps.push(results.find((r) => r.key === 'electricalConductivity')!.recommendationText);
  }

  for (const key of cropPref.highNeedNutrients) {
    const r = results.find((item) => item.key === key);
    if (r && r.status === 'Low') {
      penaltyPoints += 14;
      limitingFactors.push(`${r.label}: ${r.value} ${r.unit} (${r.status})`);
      soilCorrectionSteps.push(`${r.label}: ${r.recommendationText}`);
    }
  }

  if (params.season && !cropPref.preferredSeasons.includes(params.season) && params.season !== 'Perennial') {
    limitingFactors.push(
      pickLang(
        {
          en: `Season check: ${cropDisplay} typically thrives best in ${cropPref.preferredSeasons.join('/')} rather than ${params.season}.`,
          hi: `मौसम जांच: ${cropDisplay} सामान्यतः ${cropPref.preferredSeasons.join('/')} में बेहतर प्रदर्शन करता है।`,
          mr: `हंगाम तपासणी: ${cropDisplay} सामान्यतः ${cropPref.preferredSeasons.join('/')} हंगामात अधिक चांगले येते.`,
        },
        lang
      )
    );
  }

  const suitabilityScore = Math.max(0, score - penaltyPoints);
  const rating: SoilPredictionAnalysis['cropSuitability']['rating'] =
    testedCount === 0
      ? 'Moderate Suitability'
      : suitabilityScore >= 72 && limitingFactors.length === 0
      ? 'High Suitability'
      : suitabilityScore >= 48
      ? 'Moderate Suitability'
      : 'Needs Correction First';

  const expectedYieldImpact =
    rating === 'High Suitability'
      ? pickLang(
          {
            en: 'Favorable soil fertility profile for target crop yield when paired with timely irrigation and pest scouting.',
            hi: 'समय पर सिंचाई व फसल देखभाल के साथ लक्ष्य उपज के लिए मिट्टी की उर्वरता अनुकूल है।',
            mr: 'वेळेवर सिंचन व पीक व्यवस्थापनासह अपेक्षित उत्पादनासाठी मातीची स्थिती अनुकूल आहे.',
          },
          lang
        )
      : rating === 'Moderate Suitability'
      ? pickLang(
          {
            en: 'Moderate yield potential; correcting the listed limiting nutrients before/during sowing can meaningfully lift grain/pod output.',
            hi: 'मध्यम उपज संभावना; बुवाई से पहले/दौरान सीमित पोषक तत्व सुधारने से उत्पादन में अच्छा लाभ मिलेगा।',
            mr: 'मध्यम उत्पादन शक्यता; पेरणीपूर्वी/वेळेवर मर्यादित घटक सुधारल्यास उत्पन्नात चांगली वाढ होईल.',
          },
          lang
        )
      : pickLang(
          {
            en: 'Elevated risk of nutrient stress, poor stand, or reduced yield unless pH/salinity and critical deficiencies are corrected first.',
            hi: 'pH/लवणता व प्रमुख पोषक कमियों को सुधारे बिना फसल तनाव और उपज गिरावट का जोखिम है।',
            mr: 'pH/क्षारता व मुख्य कमतरता आधी दुरुस्त न केल्यास पिकावर ताण व उत्पादन घटण्याचा धोका आहे.',
          },
          lang
        );

  return {
    score,
    bandLabel,
    summaryStatus,
    testedCount,
    totalParameters: SOIL_PARAMETER_KEYS.length,
    isPartial: testedCount < SOIL_PARAMETER_KEYS.length,
    parameters: results,
    deficiencies,
    recommendedActions,
    cropSuitability: {
      crop: cropDisplay,
      rating,
      expectedYieldImpact,
      limitingFactors,
      lockupWarnings,
      basalFertilizerPlan: pickLang(cropPref.basal, lang),
      topDressPlan: pickLang(cropPref.topDress, lang),
      soilCorrectionSteps: soilCorrectionSteps.slice(0, 5),
    },
  };
}

export function extractMetricsFromSoilReport(report: SoilReport): SoilInputMetrics {
  return {
    ph: typeof report.ph === 'number' ? report.ph : undefined,
    electricalConductivity:
      typeof report.electricalConductivity === 'number' ? report.electricalConductivity : undefined,
    organicCarbon: typeof report.organicCarbon === 'number' ? report.organicCarbon : undefined,
    nitrogen: typeof report.nitrogen === 'number' ? report.nitrogen : undefined,
    phosphorus: typeof report.phosphorus === 'number' ? report.phosphorus : undefined,
    potassium: typeof report.potassium === 'number' ? report.potassium : undefined,
    sulphur: typeof report.sulphur === 'number' ? report.sulphur : undefined,
    zinc: typeof report.zinc === 'number' ? report.zinc : undefined,
    iron: typeof report.iron === 'number' ? report.iron : undefined,
    copper: typeof report.copper === 'number' ? report.copper : undefined,
    boron: typeof report.boron === 'number' ? report.boron : undefined,
    manganese: typeof report.manganese === 'number' ? report.manganese : undefined,
  };
}
