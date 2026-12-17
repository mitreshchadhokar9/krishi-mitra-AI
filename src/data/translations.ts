import { DashboardModule, LanguageCode } from '../types/krishi';

export type AiErrorCode =
  | 'MISSING_API_KEY'
  | 'INVALID_API_KEY'
  | 'QUOTA_EXCEEDED'
  | 'SERVICE_BUSY'
  | 'EMPTY_RESPONSE'
  | 'AUTH_REQUIRED'
  | 'BAD_REQUEST'
  | 'MODEL_NOT_FOUND'
  | 'FIRESTORE_ERROR'
  | 'TIMEOUT'
  | 'UNKNOWN';

export interface MobileTranslation {
  brandName: string;
  greetingPrefix: string;
  subtitle: string;
  addFarm: string;
  stats: {
    farms: string;
    activeCrops: string;
    advisories: string;
    openTasks: string;
  };
  todaysActions: string;
  noTasksEmpty: string;
  quickServices: string;
  services: {
    askVoice: string;
    helpline: string;
    weather: string;
    schedule: string;
    schemes: string;
    soilSeed: string;
    mandiPrices: string;
    seedInspection: string;
    sampleFarms: string;
    agricultureStudents: string;
    agricultureStudentsDesc: string;
    labExperts: string;
    labExpertsDesc: string;
  };
  weatherAlerts: string;
  kisanCallCentre: string;
  callNow: string;
  myFarms: string;
  latestAdvice: string;
  noAdviceEmpty: string;
  bottomNav: {
    dashboard: string;
    myFarms: string;
    advice: string;
    schemes: string;
    aiAssistant: string;
    profile: string;
  };
  navigation: {
    backToDashboard: string;
    loadingApp: string;
    syncingProfile: string;
    daylightNotice: string;
    menuTitle: string;
    menuItems: Record<DashboardModule, string>;
  };
  dashboardExtras: {
    taskSingular: string;
    taskPlural: string;
    openSchedule: string;
    manageAll: string;
    askAiBtn: string;
    viewAll: string;
    landArea: string;
    soilLabel: string;
    gpsPending: string;
    noFarmsEmpty: string;
    loadingWeather: string;
    addFarmWeatherHint: string;
    sevenDay: string;
    farmerFallback: string;
  };
  voiceSheet: {
    title: string;
    subtitle: string;
    startListening: string;
    listening: string;
    sendToAi: string;
    openAi: string;
    speechUnavailable: string;
  };
  adviceView: {
    title: string;
    subtitle: string;
    askNew: string;
    emptyText: string;
    openAiBtn: string;
    latestSoilTitle: string;
    noRecs: string;
    viewAllSoil: string;
  };
  aiAssistant: {
    title: string;
    description: string;
    generalContext: string;
    categories: Record<string, string>;
    quickPromptsHeading: string;
    quickPrompts: { category: string; question: string }[];
    historyHeading: string;
    emptyGreetingPrefix: string;
    emptyBody: string;
    loadingText: string;
    inputPlaceholder: string;
    askBtn: string;
    askingBtn: string;
    justNow: string;
    deleteAria: string;
    retryBtn: string;
    clearChatBtn: string;
    clearingBtn: string;
    errors: Record<AiErrorCode, string>;
  };
}

export const MOBILE_TRANSLATIONS: Record<LanguageCode, MobileTranslation> = {
  en: {
    brandName: 'Krishi Mitra AI',
    greetingPrefix: 'Namaste',
    subtitle: 'One farmer profile, every farm, AI advice that reaches your phone.',
    addFarm: 'Add Farm',
    stats: {
      farms: 'Farms',
      activeCrops: 'Active Crops',
      advisories: 'Advisories',
      openTasks: 'Open Tasks',
    },
    todaysActions: "Today's Actions",
    noTasksEmpty: 'No tasks scheduled for today. Enjoy a calm day in the field or add a reminder.',
    quickServices: 'Quick Services',
    services: {
      askVoice: 'Ask by Voice',
      helpline: 'Helpline',
      weather: 'Weather',
      schedule: 'Schedule',
      schemes: 'Schemes',
      soilSeed: 'Soil & Seed',
      mandiPrices: 'Mandi Prices',
      seedInspection: 'Seed Inspection',
      sampleFarms: 'Sample Farms',
      agricultureStudents: 'Agriculture Students',
      agricultureStudentsDesc:
        'Connect with agriculture students for farming knowledge, field research and practical assistance.',
      labExperts: 'Lab Experts',
      labExpertsDesc:
        'Connect with verified soil testing laboratories and agricultural experts.',
    },
    weatherAlerts: 'Weather alerts',
    kisanCallCentre: 'Kisan Call Centre',
    callNow: 'Call Now',
    myFarms: 'My Farms',
    latestAdvice: 'Latest Personalized Advice',
    noAdviceEmpty: 'No personalized advice yet. Ask the AI Assistant to generate field guidance.',
    bottomNav: {
      dashboard: 'Dashboard',
      myFarms: 'My Farms',
      advice: 'Advice',
      schemes: 'Schemes',
      aiAssistant: 'AI Assistant',
      profile: 'Profile',
    },
    navigation: {
      backToDashboard: 'Back to Dashboard',
      loadingApp: 'Loading Krishi Mitra AI...',
      syncingProfile: 'Syncing your farmer profile and plots...',
      daylightNotice: 'Daylight Cream Theme is active for clear outdoor readability.',
      menuTitle: 'Krishi Mitra AI Menu',
      menuItems: {
        overview: 'Dashboard',
        farms: 'My Farms & Add Farm',
        advice: 'Personalized Advice',
        weather: 'Weather Outlook',
        schedule: 'Farm Schedule',
        soil: 'Soil Health',
        seed: 'Seed Inspection',
        market: 'Mandi Prices',
        schemes: 'Government Schemes',
        students: 'Agriculture Students',
        labs: 'Lab Experts',
        assistant: 'AI Assistant',
        profile: 'Farmer Profile',
        about: 'About Us',
      },
    },
    dashboardExtras: {
      taskSingular: 'Task',
      taskPlural: 'Tasks',
      openSchedule: 'Open Schedule',
      manageAll: 'Manage all',
      askAiBtn: 'Ask AI Assistant',
      viewAll: 'View all',
      landArea: 'Land area',
      soilLabel: 'Soil',
      gpsPending: 'GPS Pending',
      noFarmsEmpty: 'No farms added yet. Add your first plot to unlock GPS weather and soil tracking.',
      loadingWeather: 'Fetching live GPS weather forecast...',
      addFarmWeatherHint:
        'Add a farm with GPS coordinates or update your profile location to view live weather alerts.',
      sevenDay: '7-Day',
      farmerFallback: 'Farmer',
    },
    voiceSheet: {
      title: 'Ask by Voice',
      subtitle: 'Speak your crop or soil question, then send it to the AI Farming Assistant.',
      startListening: 'Start Voice Input',
      listening: 'Listening...',
      sendToAi: 'Send to AI Assistant',
      openAi: 'Open AI Assistant',
      speechUnavailable:
        'Browser speech recognition is unavailable here. Use the AI Assistant text input.',
    },
    adviceView: {
      title: 'Latest Personalized Advice',
      subtitle: 'Saved AI advisories and soil recommendations linked to your farm plots.',
      askNew: 'Ask New Question',
      emptyText:
        'You have no saved AI advisories yet. Ask the AI Assistant a crop, pest, or fertilizer question to save advice here.',
      openAiBtn: 'Open AI Assistant',
      latestSoilTitle: 'Latest Soil Recommendations',
      noRecs: 'No recommendations added to this soil report.',
      viewAllSoil: 'View all Soil Reports →',
    },
    aiAssistant: {
      title: 'AI Farming Assistant',
      description:
        'Ask Krishi Mitra AI using your real farm plot, soil test, and live GPS weather context. Every advisory is saved to your history.',
      generalContext: 'Farmer Profile Context',
      categories: {
        'Crop Care': 'Crop Care',
        'Soil & Fertilizer': 'Soil & Fertilizer',
        'Pest & Disease': 'Pest Management',
        Irrigation: 'Irrigation',
        'Harvest & Market': 'Market Prices',
        Schemes: 'Government Schemes',
        General: 'General',
      },
      quickPromptsHeading: 'Quick Field Prompts',
      quickPrompts: [
        {
          category: 'Crop Care',
          question:
            'What crop care schedule and preventive spray should I follow based on current weather?',
        },
        {
          category: 'Soil & Fertilizer',
          question:
            'What NPK fertilizer dosage and organic carbon amendment do you recommend for my plot?',
        },
        {
          category: 'Irrigation',
          question: 'How should I adjust drip irrigation intervals over the next 7 days?',
        },
        {
          category: 'Pest & Disease',
          question:
            'How do I identify and control common pests and fungal diseases in my crop naturally and safely?',
        },
        {
          category: 'Harvest & Market',
          question:
            'When is the right harvest stage and how can I get better mandi prices for my produce?',
        },
        {
          category: 'Schemes',
          question:
            'Which Indian government agricultural schemes and subsidies am I eligible for based on my farm?',
        },
      ],
      historyHeading: 'Krishi Mitra AI Advisory History',
      emptyGreetingPrefix: 'Namaste',
      emptyBody:
        'Ask any farming question below or tap a quick prompt. Responses are tailored to your selected farm, soil report, and live weather, and saved to your account.',
      loadingText: 'Generating tailored agronomic guidance...',
      inputPlaceholder: 'Ask about crop care, fertilizer dosage, pests, or spray window...',
      askBtn: 'Ask',
      askingBtn: 'Asking...',
      justNow: 'Just now',
      deleteAria: 'Delete advisory',
      retryBtn: 'Retry',
      clearChatBtn: 'Clear Chat',
      clearingBtn: 'Clearing...',
      errors: {
        MISSING_API_KEY:
          'Server Gemini API key is not configured (GEMINI_API_KEY is missing or still set to placeholder MY_GEMINI_API_KEY). Add a valid key in Settings > Secrets.',
        INVALID_API_KEY:
          'Gemini API rejected the configured server API key (400/403). Please verify GEMINI_API_KEY in Settings > Secrets.',
        QUOTA_EXCEEDED:
          'Gemini API rate or quota limit reached (429). Please wait a moment and try again.',
        SERVICE_BUSY:
          'Gemini AI service is temporarily experiencing high demand (503). Please try again in a few seconds.',
        EMPTY_RESPONSE: 'Gemini AI returned an empty response. Please rephrase or try again.',
        AUTH_REQUIRED: 'Your sign-in session expired or is missing. Please sign in again.',
        BAD_REQUEST: 'Please enter a valid farming question (up to 1000 characters).',
        MODEL_NOT_FOUND:
          'The configured Gemini AI model or endpoint was not found (404). Please verify the model name.',
        FIRESTORE_ERROR: 'AI response generated, but saving to your farm history failed.',
        TIMEOUT: 'AI took longer than expected to respond. Please retry or shorten your question.',
        UNKNOWN: 'Could not get an AI response right now. Please try again.',
      },
    },
  },
  hi: {
    brandName: 'कृषि मित्र एआई',
    greetingPrefix: 'नमस्ते',
    subtitle: 'एक किसान प्रोफ़ाइल, हर खेत, और आपके फ़ोन तक पहुँचने वाली एआई सलाह।',
    addFarm: 'खेत जोड़ें',
    stats: {
      farms: 'खेत',
      activeCrops: 'सक्रिय फसलें',
      advisories: 'सलाह',
      openTasks: 'बाकी कार्य',
    },
    todaysActions: 'आज के कार्य',
    noTasksEmpty: 'आज के लिए कोई कार्य निर्धारित नहीं है।',
    quickServices: 'त्वरित सेवाएं',
    services: {
      askVoice: 'आवाज़ से पूछें',
      helpline: 'हेल्पलाइन',
      weather: 'मौसम',
      schedule: 'समय-सारणी',
      schemes: 'योजनाएं',
      soilSeed: 'मिट्टी व बीज',
      mandiPrices: 'मंडी भाव',
      seedInspection: 'बीज जांच',
      sampleFarms: 'नमूना खेत',
      agricultureStudents: 'कृषि छात्र',
      agricultureStudentsDesc:
        'खेती ज्ञान, क्षेत्रीय अनुसंधान और व्यावहारिक सहायता के लिए कृषि छात्रों से जुड़ें।',
      labExperts: 'लैब विशेषज्ञ',
      labExpertsDesc:
        'सत्यापित मिट्टी परीक्षण प्रयोगशालाओं और कृषि विशेषज्ञों से जुड़ें।',
    },
    weatherAlerts: 'मौसम चेतावनी',
    kisanCallCentre: 'किसान कॉल सेंटर',
    callNow: 'अभी कॉल करें',
    myFarms: 'मेरे खेत',
    latestAdvice: 'ताज़ा व्यक्तिगत सलाह',
    noAdviceEmpty: 'अभी कोई व्यक्तिगत सलाह उपलब्ध नहीं है।',
    bottomNav: {
      dashboard: 'डैशबोर्ड',
      myFarms: 'मेरे खेत',
      advice: 'सलाह',
      schemes: 'योजनाएं',
      aiAssistant: 'एआई सहायक',
      profile: 'प्रोफ़ाइल',
    },
    navigation: {
      backToDashboard: 'डैशबोर्ड पर वापस जाएं',
      loadingApp: 'कृषि मित्र एआई लोड हो रहा है...',
      syncingProfile: 'आपकी किसान प्रोफ़ाइल और खेत सिंक हो रहे हैं...',
      daylightNotice: 'बाहर धूप में स्पष्ट दिखने के लिए डेलाइट क्रीम थीम सक्रिय है।',
      menuTitle: 'कृषि मित्र एआई मेनू',
      menuItems: {
        overview: 'डैशबोर्ड',
        farms: 'मेरे खेत व नया खेत जोड़ें',
        advice: 'व्यक्तिगत सलाह',
        weather: 'मौसम पूर्वानुमान',
        schedule: 'खेत समय-सारणी',
        soil: 'मिट्टी स्वास्थ्य',
        seed: 'बीज जांच',
        market: 'मंडी भाव',
        schemes: 'सरकारी योजनाएं',
        students: 'कृषि छात्र',
        labs: 'लैब विशेषज्ञ',
        assistant: 'एआई सहायक',
        profile: 'किसान प्रोफ़ाइल',
        about: 'हमारे बारे में',
      },
    },
    dashboardExtras: {
      taskSingular: 'कार्य',
      taskPlural: 'कार्य',
      openSchedule: 'समय-सारणी खोलें',
      manageAll: 'सभी देखें',
      askAiBtn: 'एआई सहायक से पूछें',
      viewAll: 'सभी देखें',
      landArea: 'भूमि क्षेत्रफल',
      soilLabel: 'मिट्टी',
      gpsPending: 'जीपीएस प्रतीक्षित',
      noFarmsEmpty: 'अभी तक कोई खेत नहीं जोड़ा गया है। लाइव मौसम और मिट्टी जांच के लिए पहला खेत जोड़ें।',
      loadingWeather: 'लाइव जीपीएस मौसम पूर्वानुमान लोड हो रहा है...',
      addFarmWeatherHint:
        'लाइव मौसम चेतावनी देखने के लिए जीपीएस निर्देशांक के साथ खेत जोड़ें या प्रोफ़ाइल स्थान अपडेट करें।',
      sevenDay: '7-दिन',
      farmerFallback: 'किसान',
    },
    voiceSheet: {
      title: 'आवाज़ से पूछें',
      subtitle: 'अपनी फसल या मिट्टी से जुड़ा प्रश्न बोलें, फिर उसे एआई कृषि सहायक को भेजें।',
      startListening: 'बोलना शुरू करें',
      listening: 'सुन रहा है...',
      sendToAi: 'एआई सहायक को भेजें',
      openAi: 'एआई सहायक खोलें',
      speechUnavailable:
        'इस ब्राउज़र में वॉइस इनपुट उपलब्ध नहीं है। कृपया एआई सहायक में लिखकर पूछें।',
    },
    adviceView: {
      title: 'ताज़ा व्यक्तिगत सलाह',
      subtitle: 'आपके खेतों से जुड़ी सुरक्षित एआई सलाह और मिट्टी के सुझाव।',
      askNew: 'नया प्रश्न पूछें',
      emptyText:
        'अभी कोई सुरक्षित एआई सलाह नहीं है। फसल, कीट या खाद से जुड़ा प्रश्न पूछकर यहाँ सलाह सुरक्षित करें।',
      openAiBtn: 'एआई सहायक खोलें',
      latestSoilTitle: 'ताज़ा मिट्टी सिफारिशें',
      noRecs: 'इस मिट्टी रिपोर्ट में कोई सिफारिश नहीं जोड़ी गई है।',
      viewAllSoil: 'सभी मिट्टी रिपोर्ट देखें →',
    },
    aiAssistant: {
      title: 'एआई कृषि सहायक',
      description:
        'अपने खेत, मिट्टी जांच और लाइव जीपीएस मौसम की जानकारी के साथ कृषि मित्र एआई से पूछें। हर सलाह आपके इतिहास में सुरक्षित रहती है।',
      generalContext: 'किसान प्रोफ़ाइल संदर्भ',
      categories: {
        'Crop Care': 'फसल देखभाल',
        'Soil & Fertilizer': 'मिट्टी व उर्वरक',
        'Pest & Disease': 'कीट प्रबंधन',
        Irrigation: 'सिंचाई',
        'Harvest & Market': 'मंडी भाव व कटाई',
        Schemes: 'सरकारी योजनाएं',
        General: 'सामान्य',
      },
      quickPromptsHeading: 'त्वरित खेत प्रश्न',
      quickPrompts: [
        {
          category: 'Crop Care',
          question:
            'मौजूदा मौसम के अनुसार फसल की देखभाल और बचाव के लिए मुझे कौन-सी समय-सारणी अपनानी चाहिए?',
        },
        {
          category: 'Soil & Fertilizer',
          question:
            'मेरे खेत की मिट्टी के लिए आप कितनी एनपीके खाद और जैविक कार्बन की सलाह देते हैं?',
        },
        {
          category: 'Irrigation',
          question: 'अगले 7 दिनों में मुझे ड्रिप सिंचाई के अंतराल को कैसे समायोजित करना चाहिए?',
        },
        {
          category: 'Pest & Disease',
          question:
            'मेरी फसल में लगने वाले प्रमुख कीटों और फफूंद रोगों की पहचान और सुरक्षित नियंत्रण कैसे करें?',
        },
        {
          category: 'Harvest & Market',
          question:
            'मेरी फसल की कटाई का सही समय क्या है और मंडी में बेहतर भाव पाने के लिए क्या करूं?',
        },
        {
          category: 'Schemes',
          question:
            'मेरे खेत और फसल के आधार पर मैं किन प्रमुख सरकारी कृषि योजनाओं और सब्सिडी का लाभ ले सकता हूं?',
        },
      ],
      historyHeading: 'कृषि मित्र एआई सलाह इतिहास',
      emptyGreetingPrefix: 'नमस्ते',
      emptyBody:
        'नीचे खेती से जुड़ा कोई भी प्रश्न पूछें या ऊपर से त्वरित प्रश्न चुनें। उत्तर आपके चुने गए खेत, मिट्टी रिपोर्ट और लाइव मौसम के अनुसार दिए जाते हैं और आपके खाते में सुरक्षित रहते हैं।',
      loadingText: 'आपके खेत के अनुसार कृषि सलाह तैयार की जा रही है...',
      inputPlaceholder: 'फसल देखभाल, खाद की मात्रा, कीट या छिड़काव के समय के बारे में पूछें...',
      askBtn: 'पूछें',
      askingBtn: 'पूछ रहे हैं...',
      justNow: 'अभी',
      deleteAria: 'सलाह हटाएं',
      retryBtn: 'पुनः प्रयास करें',
      clearChatBtn: 'चैट साफ़ करें',
      clearingBtn: 'साफ़ हो रहा है...',
      errors: {
        MISSING_API_KEY:
          'सर्वर पर जेमिनी एपीआई कुंजी सेट नहीं है या अभी भी प्लेसहोल्डर मान पर है। कृपया सेटिंग्स में सीक्रेट्स के अंतर्गत मान्य कुंजी जोड़ें।',
        INVALID_API_KEY:
          'सर्वर की जेमिनी एपीआई कुंजी अमान्य या अनधिकृत है (400/403)। कृपया सेटिंग्स में सीक्रेट्स के अंतर्गत कुंजी जांचें।',
        QUOTA_EXCEEDED:
          'जेमिनी एपीआई की सीमा (429) अस्थायी रूप से पूरी हो गई है। कृपया कुछ क्षण प्रतीक्षा करके पुनः प्रयास करें।',
        SERVICE_BUSY:
          'जेमिनी एआई सेवा पर अभी अधिक भार है (503)। कृपया कुछ सेकंड बाद पुनः प्रयास करें।',
        EMPTY_RESPONSE: 'एआई सेवा से कोई उत्तर प्राप्त नहीं हुआ। कृपया प्रश्न दोबारा पूछें।',
        AUTH_REQUIRED: 'आपका लॉगिन सत्र समाप्त हो गया है। कृपया दोबारा साइन इन करें।',
        BAD_REQUEST: 'कृपया 1 से 1000 अक्षरों के बीच एक मान्य कृषि प्रश्न दर्ज करें।',
        MODEL_NOT_FOUND:
          'कॉन्फ़िगर किया गया जेमिनी एआई मॉडल या एंडपॉइंट नहीं मिला (404)। कृपया मॉडल का नाम जांचें।',
        FIRESTORE_ERROR: 'एआई उत्तर प्राप्त हुआ, लेकिन डेटाबेस इतिहास में सुरक्षित नहीं हो सका।',
        TIMEOUT: 'एआई उत्तर आने में अधिक समय लगा। कृपया पुनः प्रयास करें।',
        UNKNOWN: 'अभी एआई उत्तर प्राप्त नहीं हो सका। कृपया पुनः प्रयास करें।',
      },
    },
  },
  mr: {
    brandName: 'कृषी मित्र एआय',
    greetingPrefix: 'नमस्कार',
    subtitle: 'एक शेतकरी प्रोफाइल, प्रत्येक शेत, आणि तुमच्या फोनवर पोहोचणारा एआय सल्ला.',
    addFarm: 'शेत जोडा',
    stats: {
      farms: 'शेते',
      activeCrops: 'सक्रिय पिके',
      advisories: 'सल्ले',
      openTasks: 'प्रलंबित कामे',
    },
    todaysActions: 'आजची कामे',
    noTasksEmpty: 'आजसाठी कोणतेही काम नियोजित नाही.',
    quickServices: 'जलद सेवा',
    services: {
      askVoice: 'आवाजाने विचारा',
      helpline: 'हेल्पलाइन',
      weather: 'हवामान',
      schedule: 'वेळापत्रक',
      schemes: 'योजना',
      soilSeed: 'माती व बियाणे',
      mandiPrices: 'बाजारभाव',
      seedInspection: 'बियाणे तपासणी',
      sampleFarms: 'नमुना शेते',
      agricultureStudents: 'कृषी विद्यार्थी',
      agricultureStudentsDesc:
        'शेती ज्ञान, क्षेत्रीय संशोधन आणि प्रत्यक्ष मदतीसाठी कृषी विद्यार्थ्यांशी जोडा.',
      labExperts: 'लॅब तज्ज्ञ',
      labExpertsDesc:
        'सत्यापित माती परीक्षण प्रयोगशाळा आणि कृषी तज्ज्ञांशी जोडा.',
    },
    weatherAlerts: 'हवामान सूचना',
    kisanCallCentre: 'किसान कॉल सेंटर',
    callNow: 'आता कॉल करा',
    myFarms: 'माझी शेते',
    latestAdvice: 'ताजा वैयक्तिक सल्ला',
    noAdviceEmpty: 'अद्याप कोणताही वैयक्तिक सल्ला उपलब्ध नाही.',
    bottomNav: {
      dashboard: 'डॅशबोर्ड',
      myFarms: 'माझी शेते',
      advice: 'सल्ला',
      schemes: 'योजना',
      aiAssistant: 'एआय सहाय्यक',
      profile: 'प्रोफाइल',
    },
    navigation: {
      backToDashboard: 'डॅशबोर्डवर परत जा',
      loadingApp: 'कृषी मित्र एआय लोड होत आहे...',
      syncingProfile: 'तुमची शेतकरी प्रोफाइल आणि शेते समक्रमित होत आहेत...',
      daylightNotice: 'बाहेर स्पष्ट दिसण्यासाठी डेलाइट क्रीम थीम सक्रिय आहे.',
      menuTitle: 'कृषी मित्र एआय मेनू',
      menuItems: {
        overview: 'डॅशबोर्ड',
        farms: 'माझी शेते व नवीन शेत जोडा',
        advice: 'वैयक्तिक सल्ला',
        weather: 'हवामान अंदाज',
        schedule: 'शेत वेळापत्रक',
        soil: 'माती आरोग्य',
        seed: 'बियाणे तपासणी',
        market: 'बाजारभाव',
        schemes: 'सरकारी योजना',
        students: 'कृषी विद्यार्थी',
        labs: 'लॅब तज्ज्ञ',
        assistant: 'एआय सहाय्यक',
        profile: 'शेतकरी प्रोफाइल',
        about: 'आमच्याबद्दल',
      },
    },
    dashboardExtras: {
      taskSingular: 'काम',
      taskPlural: 'कामे',
      openSchedule: 'वेळापत्रक उघडा',
      manageAll: 'सर्व पहा',
      askAiBtn: 'एआय सहाय्यकाला विचारा',
      viewAll: 'सर्व पहा',
      landArea: 'जमीन क्षेत्रफळ',
      soilLabel: 'माती',
      gpsPending: 'जीपीएस प्रलंबित',
      noFarmsEmpty: 'अद्याप कोणतेही शेत जोडलेले नाही. थेट हवामान आणि माती तपासणीसाठी पहिले शेत जोडा.',
      loadingWeather: 'थेट जीपीएस हवामान अंदाज लोड होत आहे...',
      addFarmWeatherHint:
        'थेट हवामान सूचना पाहण्यासाठी जीपीएस निर्देशांकांसह शेत जोडा किंवा प्रोफाइल स्थान अद्ययावत करा.',
      sevenDay: '७-दिवस',
      farmerFallback: 'शेतकरी',
    },
    voiceSheet: {
      title: 'आवाजाने विचारा',
      subtitle: 'तुमचा पीक किंवा मातीविषयी प्रश्न बोला आणि एआय शेती सहाय्यकाकडे पाठवा.',
      startListening: 'बोलणे सुरू करा',
      listening: 'ऐकत आहे...',
      sendToAi: 'एआय सहाय्यकाकडे पाठवा',
      openAi: 'एआय सहाय्यक उघडा',
      speechUnavailable:
        'या ब्राउझरमध्ये आवाज इनपुट उपलब्ध नाही. कृपया एआय सहाय्यकात टाइप करून विचारा.',
    },
    adviceView: {
      title: 'ताजा वैयक्तिक सल्ला',
      subtitle: 'तुमच्या शेतांशी जोडलेले जतन केलेले एआय सल्ले आणि मातीच्या शिफारसी.',
      askNew: 'नवीन प्रश्न विचारा',
      emptyText:
        'अद्याप कोणतेही एआय सल्ले जतन केलेले नाहीत. पीक, कीड किंवा खतांबाबत प्रश्न विचारून येथे सल्ला जतन करा.',
      openAiBtn: 'एआय सहाय्यक उघडा',
      latestSoilTitle: 'ताज्या माती शिफारसी',
      noRecs: 'या माती अहवालात कोणतीही शिफारस जोडलेली नाही.',
      viewAllSoil: 'सर्व माती अहवाल पहा →',
    },
    aiAssistant: {
      title: 'एआय शेती सहाय्यक',
      description:
        'तुमचे शेत, माती परीक्षण आणि थेट जीपीएस हवामान संदर्भासह कृषी मित्र एआयला विचारा. प्रत्येक सल्ला तुमच्या इतिहासात जतन केला जातो.',
      generalContext: 'शेतकरी प्रोफाइल संदर्भ',
      categories: {
        'Crop Care': 'पीक काळजी',
        'Soil & Fertilizer': 'माती व खते',
        'Pest & Disease': 'कीड व्यवस्थापन',
        Irrigation: 'सिंचन',
        'Harvest & Market': 'बाजारभाव व काढणी',
        Schemes: 'सरकारी योजना',
        General: 'सामान्य',
      },
      quickPromptsHeading: 'त्वरित शेती प्रश्न',
      quickPrompts: [
        {
          category: 'Crop Care',
          question:
            'सध्याच्या हवामानानुसार पिकाची काळजी आणि बुरशीजन्य रोगांपासून बचावासाठी कोणती वेळापत्रक वापरावी?',
        },
        {
          category: 'Soil & Fertilizer',
          question:
            'माझ्या शेताच्या मातीसाठी तुम्ही एनपीके खताचे प्रमाण आणि सेंद्रिय कर्ब सुधारणेबाबत काय सल्ला देता?',
        },
        {
          category: 'Irrigation',
          question: 'पुढील ७ दिवसांत ठिबक सिंचनाच्या वेळापत्रकात कसा बदल करावा?',
        },
        {
          category: 'Pest & Disease',
          question:
            'माझ्या पिकावरील प्रमुख कीड व बुरशीजन्य रोगांची ओळख आणि सुरक्षित नियंत्रण कसे करावे?',
        },
        {
          category: 'Harvest & Market',
          question:
            'माझ्या पिकाची काढणी करण्याची योग्य वेळ कोणती आणि बाजारपेठेत चांगला भाव कसा मिळवावा?',
        },
        {
          category: 'Schemes',
          question:
            'माझ्या शेत व पिकाच्या आधारे मी कोणत्या प्रमुख सरकारी कृषी योजना आणि अनुदानासाठी पात्र आहे?',
        },
      ],
      historyHeading: 'कृषी मित्र एआय सल्ला इतिहास',
      emptyGreetingPrefix: 'नमस्कार',
      emptyBody:
        'खाली शेतीविषयी कोणताही प्रश्न विचारा किंवा वरील त्वरित प्रश्न निवडा. उत्तरे तुमच्या निवडलेल्या शेत, माती अहवाल आणि थेट हवामानानुसार दिली जातात व खात्यात जतन होतात.',
      loadingText: 'तुमच्या शेतानुसार कृषी सल्ला तयार केला जात आहे...',
      inputPlaceholder: 'पीक काळजी, खताचे प्रमाण, कीड किंवा फवारणीच्या वेळेबद्दल विचारा...',
      askBtn: 'विचारा',
      askingBtn: 'पाठवत आहे...',
      justNow: 'आत्ताच',
      deleteAria: 'सल्ला हटवा',
      retryBtn: 'पुन्हा प्रयत्न करा',
      clearChatBtn: 'चॅट साफ करा',
      clearingBtn: 'साफ होत आहे...',
      errors: {
        MISSING_API_KEY:
          'सर्व्हरवर जेमिनी एपीआय की सेट केलेली नाही किंवा ती अद्याप प्लेसहोल्डर मूल्यावर आहे. कृपया सेटिंग्जमधील सीक्रेट्समध्ये वैध की जोडा.',
        INVALID_API_KEY:
          'सर्व्हरची जेमिनी एपीआय की अवैध किंवा अनधिकृत आहे (400/403). कृपया सेटिंग्जमधील सीक्रेट्समध्ये की तपासा.',
        QUOTA_EXCEEDED:
          'जेमिनी एपीआयची मर्यादा (429) तात्पुरती पूर्ण झाली आहे. कृपया थोड्या वेळाने पुन्हा प्रयत्न करा.',
        SERVICE_BUSY:
          'जेमिनी एआय सेवेवर सध्या जास्त भार आहे (503). कृपया काही सेकंदांनी पुन्हा प्रयत्न करा.',
        EMPTY_RESPONSE: 'एआय सेवेकडून रिक्त उत्तर आले. कृपया प्रश्न पुन्हा विचारा.',
        AUTH_REQUIRED: 'तुमचे लॉगिन सत्र संपले आहे. कृपया पुन्हा साइन इन करा.',
        BAD_REQUEST: 'कृपया १ ते १००० अक्षरांदरम्यान वैध शेती प्रश्न लिहा.',
        MODEL_NOT_FOUND:
          'कॉन्फिगर केलेले जेमिनी एआय मॉडेल किंवा एंडपॉइंट सापडले नाही (404). कृपया मॉडेलचे नाव तपासा.',
        FIRESTORE_ERROR: 'एआय उत्तर मिळाले, परंतु डेटाबेस इतिहासात जतन करता आले नाही.',
        TIMEOUT: 'एआय उत्तर येण्यास जास्त वेळ लागला. कृपया पुन्हा प्रयत्न करा.',
        UNKNOWN: 'सध्या एआय उत्तर मिळू शकले नाही. कृपया पुन्हा प्रयत्न करा.',
      },
    },
  },
};
