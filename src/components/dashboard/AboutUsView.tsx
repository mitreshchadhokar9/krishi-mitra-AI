import React from 'react';
import {
  Bell,
  CalendarClock,
  FlaskConical,
  GraduationCap,
  HeartHandshake,
  Mail,
  MessageSquareText,
  Microscope,
  ScrollText,
  ShieldCheck,
  Sprout,
  Store,
  Target,
  UserCheck,
  Wallet,
} from 'lucide-react';
import { LanguageCode } from '../../types/krishi';

interface AboutUsViewProps {
  language?: LanguageCode;
  onNavigate?: (module: 'assistant' | 'soil' | 'schemes' | 'about') => void;
}

interface FeatureItem {
  title: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ABOUT_COPY: Record<
  LanguageCode,
  {
    pageTitle: string;
    pageSubtitle: string;
    aboutHeading: string;
    aboutBody: string[];
    missionHeading: string;
    missionBody: string;
    visionHeading: string;
    visionBody: string;
    offeringsHeading: string;
    offeringsSubtitle: string;
    offerings: FeatureItem[];
    connectionHeading: string;
    connectionBody: string;
    principles: string[];
    freePromiseTitle: string;
    freePromiseDesc: string;
    managedHeading: string;
    managedByLabel: string;
    managedByValue: string;
    contactEmailLabel: string;
    contactEmailValue: string;
    quickAiBtn: string;
  }
> = {
  en: {
    pageTitle: 'About Krishi Mitra AI',
    pageSubtitle:
      'A practical digital companion built to empower Indian farmers with honest agronomy, timely alerts, and connected rural support.',
    aboutHeading: 'Who We Are & Why Krishi Mitra AI Exists',
    aboutBody: [
      'Krishi Mitra AI is an integrated agricultural decision-support platform designed specifically for Indian farmers, progressive cultivators, agriculture students, and verified soil testing laboratories.',
      'Farming across India requires clear, localized answers—from interpreting 12-parameter Soil Health Card nutrient readings and checking APMC mandi prices to timing irrigation around local weather and discovering eligible government support schemes.',
    ],
    missionHeading: 'Our Mission',
    missionBody:
      'To make field-ready agronomic guidance, soil health analytics, transparent market rates, crop calendar discipline, and government scheme clarity accessible in simple regional languages—completely free for every farmer.',
    visionHeading: 'Our Vision',
    visionBody:
      'A connected Indian agricultural ecosystem where farmers, local soil laboratories, and agriculture students collaborate seamlessly to lift soil fertility, protect harvests, and strengthen farm incomes without middlemen friction.',
    offeringsHeading: 'What Krishi Mitra AI Offers',
    offeringsSubtitle: 'Every tool is built around real farm records—never guesswork or fabricated data.',
    offerings: [
      {
        title: 'Trilingual AI Farming Assistant',
        desc: 'Ask by text or voice in English, Hindi, or Marathi using your actual farm plots, soil data, live GPS weather, and schedule.',
        icon: MessageSquareText,
      },
      {
        title: '12-Parameter Soil Health & Crop Prediction',
        desc: 'Standard Indian Soil Health Card scoring (pH, EC, OC, N, P, K, S, Zn, Fe, Cu, B, Mn) plus crop-season suitability insights.',
        icon: FlaskConical,
      },
      {
        title: '7-Day GPS Weather & Spray Windows',
        desc: 'Plot-specific rainfall, wind speed, and humidity forecasts with clear Ideal / Moderate / Avoid spray guidance.',
        icon: CalendarClock,
      },
      {
        title: 'Live APMC Mandi Prices',
        desc: 'Real commodity-wise minimum, maximum, and modal prices sourced from AGMARKNET feeds with zero synthetic pricing.',
        icon: Store,
      },
      {
        title: 'Smart Farm Scheduler, Alarms & IST SMS',
        desc: 'Time-zone accurate (Asia/Kolkata) task planning with in-app alarm chimes and consented regional-language SMS reminders.',
        icon: Bell,
      },
      {
        title: 'Seed Lot Inspection & History',
        desc: 'Track seed varieties, batch numbers, germination rates, moisture levels, seed treatments, and expiry dates with edits anytime.',
        icon: Sprout,
      },
      {
        title: 'Verified Government Schemes & Eligibility',
        desc: 'Explore central and state farmer welfare programs matched transparently against your farm size, ownership, and crops.',
        icon: ScrollText,
      },
      {
        title: 'Agriculture Students & Lab Experts Network',
        desc: 'Optional collaboration bridges connecting farmers with agricultural students for field assistance and verified labs for tested reports.',
        icon: GraduationCap,
      },
    ],
    connectionHeading: 'Our Goal: Connecting Farmers to Actionable Support',
    connectionBody:
      'Beyond software tools, Krishi Mitra AI bridges the gap between farm gates and institutional expertise. Farmers can request practical field guidance from agriculture students, commission lab soil tests that automatically update their Soil Health Card history, and receive multilingual alerts before critical sowing, fertilizer, or harvest windows.',
    principles: [
      '100% Free Forever for Farmer features (Farms, AI Assistant, Weather, Soil Health, Seed Inspection, Schedule, Mandi Prices, and Schemes).',
      'Truth-first telemetry: only real measurements and verified feeds—manual estimates and unverified records are always labeled clearly.',
      'Strict privacy protection: sensitive personal numbers, identity records, and payment details are never shared with external AI prompts.',
    ],
    freePromiseTitle: 'Farmer-First Access Guarantee',
    freePromiseDesc:
      'All core farmer tools on Krishi Mitra AI remain 100% free. Dedicated collaboration portals for Agriculture Students and Lab Experts operate under optional institutional plans.',
    managedHeading: 'Platform Governance & Contact',
    managedByLabel: 'Managed By',
    managedByValue: 'Mitresh',
    contactEmailLabel: 'Contact Email',
    contactEmailValue: 'mitreshforworks19@gmail.com',
    quickAiBtn: 'Ask Krishi Mitra AI',
  },
  hi: {
    pageTitle: 'कृषि मित्र एआई के बारे में',
    pageSubtitle:
      'भारतीय किसानों को सटीक कृषि ज्ञान, समय पर अलर्ट और विश्वसनीय सहयोग से सशक्त बनाने वाला एक डिजिटल साथी।',
    aboutHeading: 'हमारा परिचय और उद्देश्य',
    aboutBody: [
      'कृषि मित्र एआई एक एकीकृत कृषि सहायता मंच है जिसे विशेष रूप से भारतीय किसानों, कृषि छात्रों और सत्यापित मिट्टी परीक्षण प्रयोगशालाओं के लिए तैयार किया गया है।',
      'सही खेती निर्णय लेने के लिए स्पष्ट जानकारी आवश्यक है—चाहे 12-मापदंड मृदा स्वास्थ्य कार्ड को समझना हो, एपीएमसी मंडी भाव देखना हो, मौसम के अनुसार छिड़काव का समय तय करना हो या सरकारी योजनाओं की पात्रता जांचनी हो।',
    ],
    missionHeading: 'हमारा मिशन',
    missionBody:
      'हर भारतीय किसान को सरल क्षेत्रीय भाषाओं में खेत-उपयोगी एआई सलाह, वैज्ञानिक मिट्टी विश्लेषण, पारदर्शी मंडी भाव, समयबद्ध कार्य अनुस्मारक और सरकारी योजनाओं की स्पष्ट जानकारी पूरी तरह निःशुल्क उपलब्ध कराना।',
    visionHeading: 'हमारा विज़न',
    visionBody:
      'एक ऐसा जुड़ा हुआ भारतीय कृषि तंत्र जहाँ किसान, मिट्टी प्रयोगशालाएं और कृषि छात्र मिलकर मिट्टी की उर्वरता बढ़ाएं, फसल की सुरक्षा करें और खेती की आय को मजबूत बनाएं।',
    offeringsHeading: 'कृषि मित्र एआई की प्रमुख सेवाएं',
    offeringsSubtitle: 'हर सुविधा आपके वास्तविक खेत डेटा पर आधारित है—कोई अनुमानित या नकली आंकड़े नहीं।',
    offerings: [
      {
        title: 'त्रिभाषी एआई कृषि सहायक',
        desc: 'अंग्रेज़ी, हिंदी या मराठी में बोलकर या लिखकर अपने खेत, मिट्टी रिपोर्ट, लाइव मौसम और शेड्यूल के आधार पर सलाह पाएं।',
        icon: MessageSquareText,
      },
      {
        title: '12-मापदंड मिट्टी स्वास्थ्य व फसल पूर्वानुमान',
        desc: 'भारतीय मृदा स्वास्थ्य कार्ड मानकों (pH, EC, OC, N, P, K, S, Zn, Fe, Cu, B, Mn) के अनुसार स्कोरिंग और फसल उपयुक्तता।',
        icon: FlaskConical,
      },
      {
        title: '7-दिवसीय जीपीएस मौसम व छिड़काव मार्गदर्शन',
        desc: 'खेत के स्थान के अनुसार बारिश, हवा और नमी का पूर्वानुमान तथा छिड़काव के लिए स्पष्ट संकेत।',
        icon: CalendarClock,
      },
      {
        title: 'लाइव एपीएमसी मंडी भाव',
        desc: 'AGMARKNET स्रोतों से वास्तविक न्यूनतम, अधिकतम और मॉडल भाव—बिना किसी बनावटी कीमत के।',
        icon: Store,
      },
      {
        title: 'स्मार्ट शेड्यूलर, अलार्म व IST एसएमएस',
        desc: 'Asia/Kolkata समय के अनुसार रिमाइंडर, इन-ऐप ध्वनि अलार्म और सहमति आधारित एसएमएस सूचनाएं।',
        icon: Bell,
      },
      {
        title: 'बीज लॉट जांच व संपादन इतिहास',
        desc: 'बीज किस्म, बैच नंबर, अंकुरण दर, नमी, बीज उपचार और समाप्ति तिथि का पूरा रिकॉर्ड।',
        icon: Sprout,
      },
      {
        title: 'सरकारी योजनाएं व पात्रता जांच',
        desc: 'केंद्र और राज्य की सत्यापित कृषि योजनाओं का आपकी भूमि और फसल के अनुसार पारदर्शी मिलान।',
        icon: ScrollText,
      },
      {
        title: 'कृषि छात्र व लैब विशेषज्ञ नेटवर्क',
        desc: 'क्षेत्रीय सहायता के लिए कृषि छात्रों और प्रमाणित मिट्टी जांच के लिए प्रयोगशालाओं से सीधा जुड़ाव।',
        icon: Microscope,
      },
    ],
    connectionHeading: 'हमारा लक्ष्य: किसानों को सही सहायता से जोड़ना',
    connectionBody:
      'कृषि मित्र एआई केवल सॉफ्टवेयर नहीं, बल्कि किसान और कृषि विशेषज्ञता के बीच एक सेतु है। किसान छात्रों से व्यावहारिक सहायता मांग सकते हैं, सत्यापित लैब से मिट्टी परीक्षण करा सकते हैं और बुवाई से कटाई तक समय पर अलर्ट प्राप्त कर सकते हैं।',
    principles: [
      'किसानों की सभी मुख्य सेवाएं (खेत प्रबंधन, एआई सहायक, मौसम, मिट्टी स्वास्थ्य, बीज जांच, शेड्यूल, मंडी भाव और योजनाएं) हमेशा 100% निःशुल्क।',
      'डेटा की सच्चाई: केवल वास्तविक लैब या उपयोगकर्ता प्रविष्टियाँ—अनुमान और प्रमाणित रिपोर्ट हमेशा अलग स्पष्ट रूप से दिखती हैं।',
      'गोपनीयता सुरक्षा: मोबाइल नंबर, ईमेल, दस्तावेज़ या भुगतान विवरण कभी भी बाहरी एआई प्रॉम्प्ट में नहीं भेजे जाते।',
    ],
    freePromiseTitle: 'किसान-प्रथम निःशुल्क सेवा संकल्प',
    freePromiseDesc:
      'कृषि मित्र एआई पर किसानों की सभी मुख्य सुविधाएं पूरी तरह निःशुल्क हैं। कृषि छात्र और लैब विशेषज्ञ पोर्टल वैकल्पिक संस्थागत सदस्यता के अंतर्गत संचालित होते हैं।',
    managedHeading: 'प्लेटफ़ॉर्म प्रबंधन एवं संपर्क',
    managedByLabel: 'प्रबंधित (Managed By)',
    managedByValue: 'Mitresh',
    contactEmailLabel: 'संपर्क ईमेल (Contact Email)',
    contactEmailValue: 'mitreshforworks19@gmail.com',
    quickAiBtn: 'कृषि मित्र एआई से पूछें',
  },
  mr: {
    pageTitle: 'कृषी मित्र एआय बद्दल',
    pageSubtitle:
      'भारतीय शेतकऱ्यांना अचूक कृषी मार्गदर्शन, वेळेवर सूचना आणि विश्वासार्ह तज्ज्ञ सहकार्याने सक्षम करणारा डिजिटल साथीदार.',
    aboutHeading: 'आमची ओळख आणि उद्देश',
    aboutBody: [
      'कृषी मित्र एआय हे भारतीय शेतकरी, कृषी विद्यार्थी आणि प्रमाणित माती परीक्षण प्रयोगशाळांसाठी तयार केलेले एक एकत्रित कृषी सहाय्य व्यासपीठ आहे.',
      'शेतीतील योग्य निर्णयांसाठी स्पष्ट माहिती आवश्यक असते—मग ती १२-घटक माती आरोग्य पत्रिका समजून घेणे असो, बाजारभाव तपासणे असो, हवामानानुसार फवारणी वेळ ठरवणे असो किंवा सरकारी योजनांची पात्रता पाहणे असो.',
    ],
    missionHeading: 'आमचे ध्येय (Mission)',
    missionBody:
      'प्रत्येक भारतीय शेतकऱ्याला सोप्या प्रादेशिक भाषांमध्ये शेतीसाठी उपयुक्त एआय सल्ला, वैज्ञानिक माती विश्लेषण, पारदर्शक बाजारभाव, वेळेचे नियोजन आणि सरकारी योजनांची स्पष्ट माहिती पूर्णपणे मोफत उपलब्ध करून देणे.',
    visionHeading: 'आमची दृष्टी (Vision)',
    visionBody:
      'असा जोडलेला भारतीय कृषी समुदाय जिथे शेतकरी, माती प्रयोगशाळा आणि कृषी विद्यार्थी एकत्र येऊन मातीची सुपीकता वाढवतील, पिकांचे संरक्षण करतील आणि शेतकरी उत्पन्न बळकट करतील.',
    offeringsHeading: 'कृषी मित्र एआय मधील प्रमुख सेवा',
    offeringsSubtitle: 'प्रत्येक सेवा तुमच्या खऱ्या शेत नोंदींवर आधारित आहे—कोणताही खोटा किंवा अंदाजे डेटा नाही.',
    offerings: [
      {
        title: 'त्रिभाषिक एआय शेती सहाय्यक',
        desc: 'इंग्रजी, हिंदी किंवा मराठीत बोलून किंवा टाइप करून तुमच्या शेतांच्या, मातीच्या आणि हवामानाच्या नोंदींनुसार सल्ला मिळवा.',
        icon: MessageSquareText,
      },
      {
        title: '१२-घटक माती आरोग्य व पीक अंदाज',
        desc: 'भारतीय माती आरोग्य मानकांनुसार (pH, EC, OC, N, P, K, S, Zn, Fe, Cu, B, Mn) गुणांकन व हंगामानुसार पीक उपयुक्तता.',
        icon: FlaskConical,
      },
      {
        title: '७-दिवसांचे जीपीएस हवामान व फवारणी मार्गदर्शन',
        desc: 'शेताच्या अचूक स्थानानुसार पाऊस, वारा व आर्द्रता अंदाज आणि फवारणीसाठी योग्य वेळेचे संकेत.',
        icon: CalendarClock,
      },
      {
        title: 'थेट बाजारभाव (APMC Mandi)',
        desc: 'AGMARKNET स्रोतांमधून वास्तविक किमान, कमाल व सर्वसाधारण दर—कोणत्याही बनावट दरांशिवाय.',
        icon: Store,
      },
      {
        title: 'स्मार्ट वेळापत्रक, अलार्म व IST एसएमएस',
        desc: 'Asia/Kolkata वेळेनुसार कामांचे नियोजन, इन-अॅप ध्वनी अलार्म आणि संमती आधारित एसएमएस आठवणी.',
        icon: Bell,
      },
      {
        title: 'बियाणे तपासणी व अद्ययावत इतिहास',
        desc: 'वाण, बॅच क्रमांक, उगवण क्षमता, ओलावा, बीजप्रक्रिया आणि मुदत तारखेचा संपूर्ण तपशील.',
        icon: Sprout,
      },
      {
        title: 'सरकारी योजना व पात्रता तपासणी',
        desc: 'केंद्र व राज्य सरकारच्या योजनांची तुमच्या जमीन, सिंचन आणि पिकांशी पारदर्शक तुलना.',
        icon: ScrollText,
      },
      {
        title: 'कृषी विद्यार्थी व लॅब तज्ज्ञ नेटवर्क',
        desc: 'क्षेत्रीय मदतीसाठी कृषी विद्यार्थ्यांशी आणि अचूक अहवालांसाठी प्रमाणित प्रयोगशाळांशी जोडणी.',
        icon: Microscope,
      },
    ],
    connectionHeading: 'आमचे उद्दिष्ट: शेतकऱ्यांना थेट मदतीशी जोडणे',
    connectionBody:
      'कृषी मित्र एआय हे शेतकरी आणि तज्ज्ञांमधील दुवा आहे. शेतकरी विद्यार्थ्यांशी क्षेत्रीय मदतीसाठी संपर्क साधू शकतात, प्रमाणित लॅबकडून माती तपासणी करू शकतात आणि पेरणीपासून कापणीपर्यंत वेळेवर सूचना मिळवू शकतात.',
    principles: [
      'शेतकऱ्यांच्या सर्व मुख्य सेवा (शेते, एआय सहाय्यक, हवामान, माती आरोग्य, बियाणे तपासणी, वेळापत्रक, बाजारभाव व योजना) कायम १००% मोफत.',
      'सत्यावर आधारित माहिती: प्रयोगशाळा अहवाल आणि अंदाजित नोंदी नेहमी स्पष्टपणे वेगळ्या दाखवल्या जातात.',
      'गोपनीयता संरक्षण: मोबाईल क्रमांक, ईमेल, कागदपत्रे किंवा पेमेंट तपशील कधीही बाह्य एआय प्रॉम्प्टमध्ये पाठवले जात नाहीत.',
    ],
    freePromiseTitle: 'शेतकरी-प्रथम मोफत सेवा हमी',
    freePromiseDesc:
      'कृषी मित्र एआयवरील शेतकऱ्यांच्या सर्व मुख्य सुविधा पूर्णपणे मोफत राहतील. कृषी विद्यार्थी आणि लॅब तज्ज्ञ पोर्टल स्वतंत्र सदस्यता योजनांतर्गत कार्य करतात.',
    managedHeading: 'व्यासपीठ व्यवस्थापन व संपर्क',
    managedByLabel: 'व्यवस्थापन (Managed By)',
    managedByValue: 'Mitresh',
    contactEmailLabel: 'संपर्क ईमेल (Contact Email)',
    contactEmailValue: 'mitreshforworks19@gmail.com',
    quickAiBtn: 'कृषी मित्र एआयला विचारा',
  },
};

export const AboutUsView: React.FC<AboutUsViewProps> = ({ language = 'en', onNavigate }) => {
  const c = ABOUT_COPY[language];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif-heading font-bold text-2xl text-[#14291B] tracking-tight">
            {c.pageTitle}
          </h1>
          <p className="text-sm text-[#4A6151] mt-0.5">{c.pageSubtitle}</p>
        </div>
        {onNavigate && (
          <button
            type="button"
            onClick={() => onNavigate('assistant')}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#19733D] hover:bg-[#145A30] rounded-xl cursor-pointer self-start"
          >
            <MessageSquareText className="w-4 h-4" />
            <span>{c.quickAiBtn}</span>
          </button>
        )}
      </div>

      {/* Overview Card */}
      <section className="bg-white border border-[#DDE3D5] rounded-2xl p-6 shadow-xs space-y-3">
        <div className="flex items-center gap-2.5 text-[#19733D]">
          <Sprout className="w-5 h-5" />
          <h2 className="font-serif-heading font-semibold text-lg text-[#14291B]">
            {c.aboutHeading}
          </h2>
        </div>
        {c.aboutBody.map((para, idx) => (
          <p key={idx} className="text-sm text-[#385040] leading-relaxed">
            {para}
          </p>
        ))}
      </section>

      {/* Mission & Vision */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white border border-[#DDE3D5] rounded-2xl p-6 shadow-xs space-y-2.5">
          <div className="flex items-center gap-2 text-[#19733D]">
            <Target className="w-5 h-5" />
            <h2 className="font-serif-heading font-semibold text-lg text-[#14291B]">
              {c.missionHeading}
            </h2>
          </div>
          <p className="text-sm text-[#385040] leading-relaxed">{c.missionBody}</p>
        </div>

        <div className="bg-white border border-[#DDE3D5] rounded-2xl p-6 shadow-xs space-y-2.5">
          <div className="flex items-center gap-2 text-[#19733D]">
            <HeartHandshake className="w-5 h-5" />
            <h2 className="font-serif-heading font-semibold text-lg text-[#14291B]">
              {c.visionHeading}
            </h2>
          </div>
          <p className="text-sm text-[#385040] leading-relaxed">{c.visionBody}</p>
        </div>
      </section>

      {/* What Krishi Mitra AI Offers */}
      <section className="bg-white border border-[#DDE3D5] rounded-2xl p-6 shadow-xs space-y-4">
        <div>
          <h2 className="font-serif-heading font-semibold text-lg text-[#14291B]">
            {c.offeringsHeading}
          </h2>
          <p className="text-xs text-[#4A6151] mt-0.5">{c.offeringsSubtitle}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {c.offerings.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="p-4 rounded-xl bg-[#FFFDF0] border border-[#DDE3D5] flex items-start gap-3"
              >
                <div className="w-9 h-9 rounded-xl bg-[#E7EDE0] text-[#19733D] flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold text-[#14291B]">{item.title}</h3>
                  <p className="text-xs text-[#4A6151] leading-relaxed">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Farmer Connection & Free Promise */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white border border-[#DDE3D5] rounded-2xl p-6 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-[#19733D]">
            <ShieldCheck className="w-5 h-5" />
            <h2 className="font-serif-heading font-semibold text-lg text-[#14291B]">
              {c.connectionHeading}
            </h2>
          </div>
          <p className="text-sm text-[#385040] leading-relaxed">{c.connectionBody}</p>
          <ul className="space-y-2 pt-2">
            {c.principles.map((p, i) => (
              <li key={i} className="text-xs text-[#14291B] flex items-start gap-2">
                <span className="mt-1 w-1.5 h-1.5 rounded-full bg-[#19733D] shrink-0" />
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-5 bg-[#E7EDE0] border border-[#CFD9C4] rounded-2xl p-6 shadow-xs flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-[#19733D]">
              <Wallet className="w-5 h-5" />
              <h2 className="font-serif-heading font-semibold text-lg text-[#14291B]">
                {c.freePromiseTitle}
              </h2>
            </div>
            <p className="text-sm text-[#385040] leading-relaxed">{c.freePromiseDesc}</p>
          </div>
        </div>
      </section>

      {/* Mandatory Platform Governance & Contact Block */}
      <footer className="bg-white border border-[#DDE3D5] rounded-2xl p-6 shadow-xs space-y-3">
        <h2 className="font-serif-heading font-semibold text-base text-[#14291B]">
          {c.managedHeading}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div className="p-4 rounded-xl bg-[#FFFDF0] border border-[#DDE3D5] flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#E7EDE0] text-[#19733D] flex items-center justify-center shrink-0">
              <UserCheck className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs text-[#4A6151]">{c.managedByLabel}</p>
              <p className="font-semibold text-[#14291B]">{c.managedByValue}</p>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#FFFDF0] border border-[#DDE3D5] flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#E7EDE0] text-[#19733D] flex items-center justify-center shrink-0">
              <Mail className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-[#4A6151]">{c.contactEmailLabel}</p>
              <a
                href={`mailto:${c.contactEmailValue}`}
                className="font-semibold text-[#19733D] hover:underline break-all"
              >
                {c.contactEmailValue}
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
