import { LanguageCode, VerificationStatus } from '../types/krishi';

export interface CommunityCopy {
  common: {
    searchPlaceholder: string;
    state: string;
    district: string;
    city: string;
    allStates: string;
    verifiedOnly: string;
    sortNearest: string;
    kmAway: string;
    distanceUnavailable: string;
    email: string;
    mobileNumber: string;
    consentContactLabel: string;
    consentPrivateHint: string;
    verificationBadge: Record<VerificationStatus, string>;
    uploadDocLabel: string;
    optionalDocHint: string;
    submitBtn: string;
    savingBtn: string;
    cancelBtn: string;
    acceptBtn: string;
    rejectBtn: string;
    connectBtn: string;
    messageBtn: string;
    sendMsgBtn: string;
    msgPlaceholder: string;
    noMessages: string;
    notificationsTitle: string;
    markAllRead: string;
    noNotifications: string;
    unreadLabel: string;
    pendingReviewBanner: string;
    verifiedAccountBanner: string;
    rejectedBanner: string;
    adminTab: string;
    adminTitle: string;
    adminSubtitle: string;
    approveVerifyBtn: string;
    markUnderReviewBtn: string;
    rejectVerifyBtn: string;
    adminNotesPlaceholder: string;
    noPendingReviews: string;
    viewDocument: string;
    detectGps: string;
    gpsHelp: string;
  };
  students: {
    title: string;
    subtitle: string;
    tabs: {
      directory: string;
      myProfile: string;
      assistance: string;
      research: string;
      connections: string;
      admin: string;
    };
    filters: {
      institution: string;
      interest: string;
    };
    regTitle: string;
    regEditTitle: string;
    fullName: string;
    collegeName: string;
    universityName: string;
    course: string;
    yearOfStudy: string;
    areasOfInterest: string;
    interestPlaceholder: string;
    profilePhoto: string;
    studentIdDoc: string;
    saveStudentBtn: string;
    emptyDirectory: string;
    emptyDirectoryHint: string;
    requestHelpTitle: string;
    requestHelpBtn: string;
    selectFarm: string;
    selectStudentOptional: string;
    openToAllStudents: string;
    requestTitle: string;
    requestCategory: string;
    requestDescription: string;
    fieldPhotoOptional: string;
    submitHelpBtn: string;
    noRequestsYet: string;
    studentObservationLabel: string;
    studentRecommendationLabel: string;
    respondRequestBtn: string;
    closeRequestBtn: string;
    markInProgressBtn: string;
    researchTitle: string;
    newProjectBtn: string;
    projectTitle: string;
    projectInstitution: string;
    projectCrop: string;
    projectDesc: string;
    joinProjectBtn: string;
    leaveProjectBtn: string;
    participantsCount: string;
    knowledgeTitle: string;
    newPostBtn: string;
    postTitle: string;
    postCategory: string;
    postContent: string;
    postCropTag: string;
    publishPostBtn: string;
    noResearchYet: string;
    noPostsYet: string;
    connectionsTitle: string;
    noConnectionsYet: string;
    connectModalTitle: string;
    connectMsgPlaceholder: string;
    sendConnectionBtn: string;
    connectionStatuses: Record<'Pending' | 'Accepted' | 'Rejected', string>;
    requestCategories: Record<string, string>;
    requestStatuses: Record<string, string>;
  };
  labs: {
    title: string;
    subtitle: string;
    tabs: {
      directory: string;
      labDashboard: string;
      registerLab: string;
      registerExpert: string;
      messages: string;
      admin: string;
    };
    showLabs: string;
    showExperts: string;
    serviceFilter: string;
    specFilter: string;
    emptyLabs: string;
    emptyExperts: string;
    bookSoilTestBtn: string;
    bookModalTitle: string;
    selectFarm: string;
    sampleDate: string;
    notesLabel: string;
    submitTestReqBtn: string;
    labRegTitle: string;
    labName: string;
    authorizedContact: string;
    address: string;
    servicesLabel: string;
    servicesPlaceholder: string;
    accreditation: string;
    operatingHours: string;
    labCertDoc: string;
    saveLabBtn: string;
    expertRegTitle: string;
    expertName: string;
    qualification: string;
    specialization: string;
    experienceYears: string;
    organizationName: string;
    expertCertDoc: string;
    saveExpertBtn: string;
    myLabRequestsTitle: string;
    incomingLabRequestsTitle: string;
    noSoilRequests: string;
    startTestingBtn: string;
    submitResultsBtn: string;
    rejectionReasonPlaceholder: string;
    verifyRequiredHint: string;
    reportFormTitle: string;
    testDate: string;
    ph: string;
    nitrogen: string;
    phosphorus: string;
    potassium: string;
    organicCarbon: string;
    electricalConductivity: string;
    micronutrientsLabel: string;
    micronutrientsPlaceholder: string;
    healthScore: string;
    overallStatus: string;
    recommendationsLabel: string;
    recommendationsPlaceholder: string;
    reportFileLabel: string;
    publishVerifiedReportBtn: string;
    verifiedByLabTag: string;
    viewInSoilHealthBtn: string;
    requestStatuses: Record<'Requested' | 'Accepted' | 'Rejected' | 'Testing' | 'Completed', string>;
  };
}

export const COMMUNITY_TRANSLATIONS: Record<LanguageCode, CommunityCopy> = {
  en: {
    common: {
      searchPlaceholder: 'Search by name, city, district, or keyword...',
      state: 'State',
      district: 'District',
      city: 'City / Town',
      allStates: 'All States',
      verifiedOnly: 'Verified Only',
      sortNearest: 'Sort Nearest (GPS)',
      kmAway: 'km away',
      distanceUnavailable: 'GPS coordinates unavailable',
      email: 'Email Address',
      mobileNumber: 'Mobile Number',
      consentContactLabel:
        'I consent to share my contact details with accepted connections or active test participants.',
      consentPrivateHint:
        'Your email and mobile stay private during public browsing and are shared only with consent.',
      verificationBadge: {
        Pending: 'Pending Verification',
        'Under Review': 'Under Review',
        Verified: 'Verified',
        Rejected: 'Verification Rejected',
      },
      uploadDocLabel: 'Upload Verification Document (ID / Accreditation)',
      optionalDocHint: 'PDF or image (stored securely for admin verification review)',
      submitBtn: 'Submit',
      savingBtn: 'Saving...',
      cancelBtn: 'Cancel',
      acceptBtn: 'Accept',
      rejectBtn: 'Reject',
      connectBtn: 'Connect',
      messageBtn: 'Message',
      sendMsgBtn: 'Send',
      msgPlaceholder: 'Write a message...',
      noMessages: 'No messages in this conversation yet. Send a message below.',
      notificationsTitle: 'Notifications',
      markAllRead: 'Mark all read',
      noNotifications: 'No notifications yet.',
      unreadLabel: 'unread',
      pendingReviewBanner:
        'Your registration is currently Pending verification. An authorized administrator will review your credentials.',
      verifiedAccountBanner: 'Your registration is Verified and active across Krishi Mitra AI.',
      rejectedBanner:
        'Verification was declined. Review the admin note below, update details, and resubmit.',
      adminTab: 'Admin Verification',
      adminTitle: 'Credential & Verification Review Queue',
      adminSubtitle:
        'Review student IDs, laboratory accreditations, and expert credentials before granting Verified status.',
      approveVerifyBtn: 'Verify & Approve',
      markUnderReviewBtn: 'Under Review',
      rejectVerifyBtn: 'Reject',
      adminNotesPlaceholder: 'Optional verification note for applicant...',
      noPendingReviews: 'No student, laboratory, or expert submissions found yet.',
      viewDocument: 'View Submitted Document',
      detectGps: 'Detect My GPS',
      gpsHelp: 'Used only to calculate real distance from farmer plots.',
    },
    students: {
      title: 'Agriculture Students Network',
      subtitle:
        'Connect with verified agriculture students for field research, crop identification, and practical assistance.',
      tabs: {
        directory: 'Find Students',
        myProfile: 'Student Registration',
        assistance: 'Farmer Assistance',
        research: 'Research & Posts',
        connections: 'Connections & Chat',
        admin: 'Verify Queue',
      },
      filters: {
        institution: 'College / University',
        interest: 'Specialization / Interest',
      },
      regTitle: 'Register as Agriculture Student',
      regEditTitle: 'Your Student Profile',
      fullName: 'Full Name',
      collegeName: 'College Name',
      universityName: 'University Name',
      course: 'Course',
      yearOfStudy: 'Year of Study',
      areasOfInterest: 'Areas of Interest (comma separated)',
      interestPlaceholder: 'e.g., Soil Microbiology, Drip Irrigation, Organic Pest Control',
      profilePhoto: 'Profile Photo (Optional)',
      studentIdDoc: 'Student ID / Bonafide Letter',
      saveStudentBtn: 'Save Student Registration',
      emptyDirectory: 'No registered agriculture students match your filters yet.',
      emptyDirectoryHint:
        'Agriculture students can register via the Student Registration tab to appear here.',
      requestHelpTitle: 'Request Practical Assistance from Students',
      requestHelpBtn: 'New Assistance Request',
      selectFarm: 'Select Farm Plot',
      selectStudentOptional: 'Target Student (Optional)',
      openToAllStudents: 'Open to all verified nearby students',
      requestTitle: 'Issue / Question Title',
      requestCategory: 'Assistance Category',
      requestDescription: 'Field Observation & Details',
      fieldPhotoOptional: 'Upload Crop / Leaf Photo (Optional)',
      submitHelpBtn: 'Submit Assistance Request',
      noRequestsYet: 'No farmer assistance requests yet.',
      studentObservationLabel: 'Field Observation',
      studentRecommendationLabel: 'Practical Recommendation',
      respondRequestBtn: 'Submit Field Response',
      closeRequestBtn: 'Mark Resolved',
      markInProgressBtn: 'Take Request',
      researchTitle: 'Field Research & Study Opportunities',
      newProjectBtn: 'Post Research Project',
      projectTitle: 'Research Project Title',
      projectInstitution: 'College / Institution',
      projectCrop: 'Crop / Soil Focus',
      projectDesc: 'Methodology & Farmer Participation Details',
      joinProjectBtn: 'Join Study',
      leaveProjectBtn: 'Joined (Leave)',
      participantsCount: 'Participants',
      knowledgeTitle: 'Knowledge-Sharing Posts & Discussions',
      newPostBtn: 'Share Article / Note',
      postTitle: 'Post Title',
      postCategory: 'Topic Category',
      postContent: 'Practical Field Notes & Insights',
      postCropTag: 'Crop Tag',
      publishPostBtn: 'Publish Post',
      noResearchYet: 'No field research projects published yet.',
      noPostsYet: 'No knowledge-sharing posts yet.',
      connectionsTitle: 'Connections & Direct Messaging',
      noConnectionsYet: 'No connections yet. Request a connection from the Find Students tab.',
      connectModalTitle: 'Send Connection Request',
      connectMsgPlaceholder: 'Briefly introduce your farm plot, crop, or research interest...',
      sendConnectionBtn: 'Send Request',
      connectionStatuses: {
        Pending: 'Pending',
        Accepted: 'Connected',
        Rejected: 'Declined',
      },
      requestCategories: {
        'Crop Identification': 'Crop Identification',
        'Disease & Pest': 'Disease & Pest',
        'Nutrient Deficiency': 'Nutrient Deficiency',
        'Field Observation': 'Field Observation',
        Irrigation: 'Irrigation',
        'Soil & Crop Advice': 'Soil & Crop Advice',
        Other: 'Other',
      },
      requestStatuses: {
        Open: 'Open',
        'In Progress': 'In Progress',
        Answered: 'Answered',
        Closed: 'Closed',
      },
    },
    labs: {
      title: 'Soil Testing Labs & Experts',
      subtitle:
        'Find nearby verified soil laboratories and agronomists, request soil sample tests, and receive verified results directly in Soil Health.',
      tabs: {
        directory: 'Find Labs & Experts',
        labDashboard: 'Soil Testing Workflow',
        registerLab: 'Lab Registration',
        registerExpert: 'Expert Registration',
        messages: 'Lab Messages',
        admin: 'Verify Queue',
      },
      showLabs: 'Soil Testing Labs',
      showExperts: 'Agricultural Experts',
      serviceFilter: 'Testing Service (e.g., NPK, EC)',
      specFilter: 'Specialization',
      emptyLabs: 'No registered soil testing laboratories match your search yet.',
      emptyExperts: 'No registered agricultural experts match your search yet.',
      bookSoilTestBtn: 'Request Soil Test',
      bookModalTitle: 'Submit Soil Sample Testing Request',
      selectFarm: 'Select Your Farm Plot',
      sampleDate: 'Preferred Sample Date',
      notesLabel: 'Crop / Soil Concern Notes',
      submitTestReqBtn: 'Submit Soil Test Request',
      labRegTitle: 'Register Soil Testing Laboratory',
      labName: 'Laboratory Name',
      authorizedContact: 'Owner / Authorized Contact Person',
      address: 'Complete Street Address',
      servicesLabel: 'Available Testing Services (comma separated)',
      servicesPlaceholder: 'e.g., pH & EC, Macro NPK, Micronutrients (Zn/Fe/B), Organic Carbon, Water Salinity',
      accreditation: 'Accreditation / NABL / Govt Certification Details',
      operatingHours: 'Operating Hours',
      labCertDoc: 'Upload Lab Accreditation / License Document',
      saveLabBtn: 'Submit Lab Registration',
      expertRegTitle: 'Register as Agricultural / Soil Expert',
      expertName: 'Expert Full Name',
      qualification: 'Qualification (e.g., M.Sc. Soil Science, PhD Agronomy)',
      specialization: 'Specialization',
      experienceYears: 'Years of Experience',
      organizationName: 'Organization / Laboratory Name',
      expertCertDoc: 'Upload Degree / Expert Credential Document',
      saveExpertBtn: 'Submit Expert Registration',
      myLabRequestsTitle: 'My Submitted Soil Testing Requests',
      incomingLabRequestsTitle: 'Laboratory Incoming Testing Queue',
      noSoilRequests: 'No soil testing requests yet.',
      startTestingBtn: 'Start Testing',
      submitResultsBtn: 'Enter & Verify Soil Results',
      rejectionReasonPlaceholder: 'Reason if declining...',
      verifyRequiredHint:
        'Only Verified laboratories can publish official verified soil reports to farmer Soil Health dashboards.',
      reportFormTitle: 'Record Laboratory Soil Test Results',
      testDate: 'Testing Completion Date',
      ph: 'Soil pH (0-14)',
      nitrogen: 'Nitrogen N (kg/ha)',
      phosphorus: 'Phosphorus P (kg/ha)',
      potassium: 'Potassium K (kg/ha)',
      organicCarbon: 'Organic Carbon OC (%)',
      electricalConductivity: 'Electrical Conductivity EC (dS/m)',
      micronutrientsLabel: 'Micronutrients (one per line, e.g., Zinc: 1.4 ppm)',
      micronutrientsPlaceholder: 'Zinc (Zn): 1.2 ppm\nIron (Fe): 4.5 ppm\nBoron (B): 0.6 ppm\nSulphur (S): 14 ppm',
      healthScore: 'Health Score (0-100)',
      overallStatus: 'Soil Status',
      recommendationsLabel: 'Agronomic Recommendations (one per line)',
      recommendationsPlaceholder: 'Apply 2 tonnes FYM per acre\nAdd Zinc Sulphate 10 kg/acre at basal dose',
      reportFileLabel: 'Upload Signed Lab Report PDF/Image (Optional)',
      publishVerifiedReportBtn: 'Verify & Publish Soil Report',
      verifiedByLabTag: 'Laboratory Verified',
      viewInSoilHealthBtn: 'Open in Soil Health',
      requestStatuses: {
        Requested: 'Requested',
        Accepted: 'Accepted',
        Rejected: 'Rejected',
        Testing: 'Testing in Lab',
        Completed: 'Completed & Verified',
      },
    },
  },
  hi: {
    common: {
      searchPlaceholder: 'नाम, शहर, ज़िला या विषय से खोजें...',
      state: 'राज्य',
      district: 'ज़िला',
      city: 'शहर / कस्बा',
      allStates: 'सभी राज्य',
      verifiedOnly: 'केवल सत्यापित',
      sortNearest: 'नज़दीकी (जीपीएस अनुसार)',
      kmAway: 'किमी दूर',
      distanceUnavailable: 'जीपीएस निर्देशांक उपलब्ध नहीं',
      email: 'ईमेल पता',
      mobileNumber: 'मोबाइल नंबर',
      consentContactLabel:
        'मैं स्वीकृत संपर्कों या सक्रिय परीक्षण प्रतिभागियों के साथ अपना संपर्क साझा करने की सहमति देता/देती हूँ।',
      consentPrivateHint:
        'सार्वजनिक खोज में आपका ईमेल और मोबाइल नंबर गोपनीय रहते हैं और केवल सहमति से साझा होते हैं।',
      verificationBadge: {
        Pending: 'सत्यापन लंबित',
        'Under Review': 'समीक्षाधीन',
        Verified: 'सत्यापित',
        Rejected: 'सत्यापन अस्वीकृत',
      },
      uploadDocLabel: 'सत्यापन दस्तावेज़ अपलोड करें (आईडी / प्रमाणपत्र)',
      optionalDocHint: 'पीडीएफ या फोटो (एडमिन सत्यापन के लिए सुरक्षित)',
      submitBtn: 'जमा करें',
      savingBtn: 'सहेजा जा रहा है...',
      cancelBtn: 'रद्द करें',
      acceptBtn: 'स्वीकार करें',
      rejectBtn: 'अस्वीकार करें',
      connectBtn: 'जुड़ें',
      messageBtn: 'संदेश',
      sendMsgBtn: 'भेजें',
      msgPlaceholder: 'संदेश लिखें...',
      noMessages: 'इस बातचीत में अभी कोई संदेश नहीं है। नीचे संदेश भेजें।',
      notificationsTitle: 'सूचनाएं',
      markAllRead: 'सभी पठित करें',
      noNotifications: 'अभी कोई नई सूचना नहीं है।',
      unreadLabel: 'अपठित',
      pendingReviewBanner:
        'आपका पंजीकरण अभी सत्यापन के लिए लंबित है। अधिकृत एडमिन आपके दस्तावेज़ की जांच करेंगे।',
      verifiedAccountBanner: 'आपका पंजीकरण सत्यापित है और कृषि मित्र एआई पर सक्रिय है।',
      rejectedBanner:
        'सत्यापन अस्वीकृत हुआ। नीचे दिया गया नोट देखें, विवरण सुधारें और पुनः जमा करें।',
      adminTab: 'एडमिन सत्यापन',
      adminTitle: 'दस्तावेज़ व सत्यापन समीक्षा कतार',
      adminSubtitle:
        'सत्यापित स्थिति देने से पहले छात्र आईडी, प्रयोगशाला प्रमाणपत्र और विशेषज्ञ दस्तावेज़ जांचें।',
      approveVerifyBtn: 'सत्यापित व स्वीकृत करें',
      markUnderReviewBtn: 'समीक्षाधीन रखें',
      rejectVerifyBtn: 'अस्वीकार करें',
      adminNotesPlaceholder: 'आवेदक के लिए वैकल्पिक सत्यापन टिप्पणी...',
      noPendingReviews: 'अभी कोई छात्र, लैब या विशेषज्ञ आवेदन नहीं है।',
      viewDocument: 'जमा दस्तावेज़ देखें',
      detectGps: 'मेरा जीपीएस पहचानें',
      gpsHelp: 'केवल किसान के खेत से वास्तविक दूरी की गणना के लिए उपयोग होता है।',
    },
    students: {
      title: 'कृषि छात्र नेटवर्क',
      subtitle:
        'क्षेत्रीय अनुसंधान, फसल पहचान और व्यावहारिक खेती सहायता के लिए सत्यापित कृषि छात्रों से जुड़ें।',
      tabs: {
        directory: 'छात्र खोजें',
        myProfile: 'छात्र पंजीकरण',
        assistance: 'किसान सहायता',
        research: 'अनुसंधान व लेख',
        connections: 'संपर्क व चैट',
        admin: 'सत्यापन कतार',
      },
      filters: {
        institution: 'कॉलेज / विश्वविद्यालय',
        interest: 'रुचि / विशेषज्ञता',
      },
      regTitle: 'कृषि छात्र के रूप में पंजीकरण करें',
      regEditTitle: 'आपकी छात्र प्रोफ़ाइल',
      fullName: 'पूरा नाम',
      collegeName: 'कॉलेज का नाम',
      universityName: 'विश्वविद्यालय का नाम',
      course: 'पाठ्यक्रम',
      yearOfStudy: 'अध्ययन का वर्ष',
      areasOfInterest: 'रुचि के क्षेत्र (कॉमा से अलग करें)',
      interestPlaceholder: 'जैसे: मृदा सूक्ष्मजीव विज्ञान, ड्रिप सिंचाई, जैविक कीट नियंत्रण',
      profilePhoto: 'प्रोफ़ाइल फ़ोटो (वैकल्पिक)',
      studentIdDoc: 'छात्र पहचान पत्र / बोनाफ़ाइड प्रमाणपत्र',
      saveStudentBtn: 'छात्र पंजीकरण सहेजें',
      emptyDirectory: 'आपके फ़िल्टर के अनुसार अभी कोई पंजीकृत कृषि छात्र नहीं मिला।',
      emptyDirectoryHint: 'कृषि छात्र "छात्र पंजीकरण" टैब से पंजीकरण कर सकते हैं।',
      requestHelpTitle: 'कृषि छात्रों से व्यावहारिक सहायता मांगें',
      requestHelpBtn: 'नया सहायता अनुरोध',
      selectFarm: 'खेत चुनें',
      selectStudentOptional: 'लक्षित छात्र (वैकल्पिक)',
      openToAllStudents: 'सभी सत्यापित नज़दीकी छात्रों के लिए खुला',
      requestTitle: 'समस्या / प्रश्न का शीर्षक',
      requestCategory: 'सहायता श्रेणी',
      requestDescription: 'खेत का विवरण व अवलोकन',
      fieldPhotoOptional: 'फसल / पत्ती की फ़ोटो अपलोड करें (वैकल्पिक)',
      submitHelpBtn: 'सहायता अनुरोध भेजें',
      noRequestsYet: 'अभी कोई किसान सहायता अनुरोध नहीं है।',
      studentObservationLabel: 'क्षेत्रीय अवलोकन',
      studentRecommendationLabel: 'व्यावहारिक सुझाव',
      respondRequestBtn: 'सुझाव जमा करें',
      closeRequestBtn: 'हल हुआ चिह्नित करें',
      markInProgressBtn: 'अनुरोध स्वीकारें',
      researchTitle: 'क्षेत्रीय अनुसंधान व अध्ययन अवसर',
      newProjectBtn: 'अनुसंधान परियोजना जोड़ें',
      projectTitle: 'अनुसंधान परियोजना शीर्षक',
      projectInstitution: 'संस्थान / कॉलेज',
      projectCrop: 'फसल / मिट्टी विषय',
      projectDesc: 'पद्धति और किसान भागीदारी विवरण',
      joinProjectBtn: 'अध्ययन में जुड़ें',
      leaveProjectBtn: 'जुड़े हुए (हटें)',
      participantsCount: 'प्रतिभागी',
      knowledgeTitle: 'ज्ञान-साझाकरण लेख व चर्चाएं',
      newPostBtn: 'लेख / नोट साझा करें',
      postTitle: 'लेख का शीर्षक',
      postCategory: 'विषय श्रेणी',
      postContent: 'व्यावहारिक खेत नोट्स और सुझाव',
      postCropTag: 'फसल टैग',
      publishPostBtn: 'प्रकाशित करें',
      noResearchYet: 'अभी कोई क्षेत्रीय अनुसंधान परियोजना प्रकाशित नहीं है।',
      noPostsYet: 'अभी कोई ज्ञान-साझाकरण पोस्ट नहीं है।',
      connectionsTitle: 'संपर्क व सीधा संवाद',
      noConnectionsYet: 'अभी कोई संपर्क नहीं है। "छात्र खोजें" टैब से अनुरोध भेजें।',
      connectModalTitle: 'संपर्क अनुरोध भेजें',
      connectMsgPlaceholder: 'अपने खेत, फसल या अनुसंधान रुचि के बारे में संक्षेप में लिखें...',
      sendConnectionBtn: 'अनुरोध भेजें',
      connectionStatuses: {
        Pending: 'लंबित',
        Accepted: 'जुड़े हुए',
        Rejected: 'अस्वीकृत',
      },
      requestCategories: {
        'Crop Identification': 'फसल पहचान',
        'Disease & Pest': 'रोग व कीट',
        'Nutrient Deficiency': 'पोषक तत्व की कमी',
        'Field Observation': 'खेत अवलोकन',
        Irrigation: 'सिंचाई',
        'Soil & Crop Advice': 'मिट्टी व फसल सलाह',
        Other: 'अन्य',
      },
      requestStatuses: {
        Open: 'खुला',
        'In Progress': 'प्रगति पर',
        Answered: 'उत्तरित',
        Closed: 'पूर्ण',
      },
    },
    labs: {
      title: 'मिट्टी परीक्षण प्रयोगशालाएं व विशेषज्ञ',
      subtitle:
        'नज़दीकी सत्यापित मिट्टी परीक्षण लैब और कृषि विशेषज्ञ खोजें, जांच अनुरोध भेजें और सीधे मिट्टी स्वास्थ्य में रिपोर्ट प्राप्त करें।',
      tabs: {
        directory: 'लैब व विशेषज्ञ खोजें',
        labDashboard: 'मिट्टी परीक्षण कार्यप्रवाह',
        registerLab: 'लैब पंजीकरण',
        registerExpert: 'विशेषज्ञ पंजीकरण',
        messages: 'लैब संदेश',
        admin: 'सत्यापन कतार',
      },
      showLabs: 'मिट्टी परीक्षण लैब',
      showExperts: 'कृषि विशेषज्ञ',
      serviceFilter: 'परीक्षण सेवा (जैसे NPK, EC)',
      specFilter: 'विशेषज्ञता',
      emptyLabs: 'आपकी खोज के अनुसार अभी कोई पंजीकृत मिट्टी प्रयोगशाला नहीं मिली।',
      emptyExperts: 'आपकी खोज के अनुसार अभी कोई पंजीकृत कृषि विशेषज्ञ नहीं मिला।',
      bookSoilTestBtn: 'मिट्टी जांच अनुरोध भेजें',
      bookModalTitle: 'मिट्टी नमूना परीक्षण अनुरोध जमा करें',
      selectFarm: 'अपना खेत चुनें',
      sampleDate: 'नमूना संग्रह तिथि',
      notesLabel: 'फसल / मिट्टी समस्या विवरण',
      submitTestReqBtn: 'जांच अनुरोध भेजें',
      labRegTitle: 'मिट्टी परीक्षण प्रयोगशाला पंजीकृत करें',
      labName: 'प्रयोगशाला का नाम',
      authorizedContact: 'मालिक / अधिकृत संपर्क व्यक्ति',
      address: 'पूरा पता',
      servicesLabel: 'उपलब्ध परीक्षण सेवाएं (कॉमा से अलग)',
      servicesPlaceholder: 'जैसे: pH और EC, NPK, सूक्ष्म पोषक तत्व (Zn/Fe/B), जैविक कार्बन',
      accreditation: 'मान्यता / NABL / सरकारी प्रमाणन विवरण',
      operatingHours: 'कार्य समय',
      labCertDoc: 'प्रयोगशाला मान्यता / लाइसेंस दस्तावेज़ अपलोड करें',
      saveLabBtn: 'लैब पंजीकरण जमा करें',
      expertRegTitle: 'कृषि / मृदा विशेषज्ञ के रूप में पंजीकरण करें',
      expertName: 'विशेषज्ञ का पूरा नाम',
      qualification: 'योग्यता (जैसे: एम.एससी. मृदा विज्ञान, पीएचडी)',
      specialization: 'विशेषज्ञता',
      experienceYears: 'अनुभव (वर्षों में)',
      organizationName: 'संस्था / प्रयोगशाला का नाम',
      expertCertDoc: 'डिग्री / विशेषज्ञ प्रमाणपत्र अपलोड करें',
      saveExpertBtn: 'विशेषज्ञ पंजीकरण जमा करें',
      myLabRequestsTitle: 'मेरे भेजे गए मिट्टी जांच अनुरोध',
      incomingLabRequestsTitle: 'प्रयोगशाला प्राप्त जांच कतार',
      noSoilRequests: 'अभी कोई मिट्टी जांच अनुरोध नहीं है।',
      startTestingBtn: 'परीक्षण शुरू करें',
      submitResultsBtn: 'रिपोर्ट दर्ज व सत्यापित करें',
      rejectionReasonPlaceholder: 'अस्वीकार करने का कारण...',
      verifyRequiredHint:
        'केवल सत्यापित प्रयोगशालाएं ही किसान के मिट्टी स्वास्थ्य डैशबोर्ड पर सत्यापित रिपोर्ट प्रकाशित कर सकती हैं।',
      reportFormTitle: 'प्रयोगशाला मिट्टी जांच परिणाम दर्ज करें',
      testDate: 'परीक्षण पूर्ण तिथि',
      ph: 'मिट्टी pH (0-14)',
      nitrogen: 'नाइट्रोजन N (किग्रा/हे.)',
      phosphorus: 'फॉस्फोरस P (किग्रा/हे.)',
      potassium: 'पोटाश K (किग्रा/हे.)',
      organicCarbon: 'जैविक कार्बन OC (%)',
      electricalConductivity: 'विद्युत चालकता EC (dS/m)',
      micronutrientsLabel: 'सूक्ष्म पोषक तत्व (प्रति पंक्ति एक)',
      micronutrientsPlaceholder: 'जिंक (Zn): 1.2 ppm\nलोहा (Fe): 4.5 ppm\nबोरॉन (B): 0.6 ppm',
      healthScore: 'स्वास्थ्य स्कोर (0-100)',
      overallStatus: 'मिट्टी स्थिति',
      recommendationsLabel: 'उर्वरक व मिट्टी सुधार सुझाव (प्रति पंक्ति एक)',
      recommendationsPlaceholder: 'बुवाई से पहले 2 टन गोबर खाद डालें\n10 किग्रा/एकड़ जिंक सल्फेट मिलाएं',
      reportFileLabel: 'हस्ताक्षरित लैब रिपोर्ट PDF/फोटो अपलोड करें (वैकल्पिक)',
      publishVerifiedReportBtn: 'सत्यापित मिट्टी रिपोर्ट प्रकाशित करें',
      verifiedByLabTag: 'प्रयोगशाला सत्यापित',
      viewInSoilHealthBtn: 'मिट्टी स्वास्थ्य में देखें',
      requestStatuses: {
        Requested: 'अनुरोध भेजा गया',
        Accepted: 'स्वीकृत',
        Rejected: 'अस्वीकृत',
        Testing: 'लैब में परीक्षण जारी',
        Completed: 'पूर्ण व सत्यापित',
      },
    },
  },
  mr: {
    common: {
      searchPlaceholder: 'नाव, शहर, जिल्हा किंवा विषयानुसार शोधा...',
      state: 'राज्य',
      district: 'जिल्हा',
      city: 'शहर / गाव',
      allStates: 'सर्व राज्ये',
      verifiedOnly: 'फक्त सत्यापित',
      sortNearest: 'जवळचे (जीपीएसनुसार)',
      kmAway: 'किमी अंतरावर',
      distanceUnavailable: 'जीपीएस निर्देशांक उपलब्ध नाहीत',
      email: 'ईमेल पत्ता',
      mobileNumber: 'मोबाईल क्रमांक',
      consentContactLabel:
        'स्वीकृत संपर्क किंवा सक्रिय तपासणी सहभागींसोबत माझा संपर्क तपशील शेअर करण्यास माझी संमती आहे.',
      consentPrivateHint:
        'सार्वजनिक शोधात तुमचा ईमेल व मोबाईल गोपनीय राहतो आणि फक्त संमतीनेच शेअर केला जातो.',
      verificationBadge: {
        Pending: 'पडताळणी प्रलंबित',
        'Under Review': 'तपासणी सुरू',
        Verified: 'सत्यापित',
        Rejected: 'पडताळणी नाकारली',
      },
      uploadDocLabel: 'पडताळणी कागदपत्र अपलोड करा (ओळखपत्र / प्रमाणपत्र)',
      optionalDocHint: 'पीडीएफ किंवा फोटो (प्रशासकीय पडताळणीसाठी सुरक्षित)',
      submitBtn: 'सबमिट करा',
      savingBtn: 'जतन करत आहे...',
      cancelBtn: 'रद्द करा',
      acceptBtn: 'स्वीकारा',
      rejectBtn: 'नाकारा',
      connectBtn: 'जोडा',
      messageBtn: 'संदेश',
      sendMsgBtn: 'पाठवा',
      msgPlaceholder: 'संदेश लिहा...',
      noMessages: 'या संभाषणात अद्याप कोणतेही संदेश नाहीत. खाली संदेश पाठवा.',
      notificationsTitle: 'सूचना',
      markAllRead: 'सर्व वाचलेले करा',
      noNotifications: 'अद्याप कोणतीही नवीन सूचना नाही.',
      unreadLabel: 'न वाचलेल्या',
      pendingReviewBanner:
        'तुमची नोंदणी सध्या पडताळणीसाठी प्रलंबित आहे. अधिकृत प्रशासक तुमची कागदपत्रे तपासतील.',
      verifiedAccountBanner: 'तुमची नोंदणी सत्यापित असून कृषी मित्र एआयवर सक्रिय आहे.',
      rejectedBanner:
        'पडताळणी नाकारण्यात आली. खालील टीप पहा, माहिती सुधारून पुन्हा पाठवा.',
      adminTab: 'प्रशासक पडताळणी',
      adminTitle: 'कागदपत्रे व पडताळणी तपासणी रांग',
      adminSubtitle:
        'सत्यापित दर्जा देण्यापूर्वी विद्यार्थी ओळखपत्रे, प्रयोगशाळा प्रमाणपत्रे व तज्ज्ञ कागदपत्रे तपासा.',
      approveVerifyBtn: 'सत्यापित व मंजूर करा',
      markUnderReviewBtn: 'तपासणीत ठेवा',
      rejectVerifyBtn: 'नाकारा',
      adminNotesPlaceholder: 'अर्जदारासाठी ऐच्छिक पडताळणी टीप...',
      noPendingReviews: 'अद्याप कोणतेही विद्यार्थी, प्रयोगशाळा किंवा तज्ज्ञ अर्ज नाहीत.',
      viewDocument: 'सबमिट केलेले कागदपत्र पहा',
      detectGps: 'माझे जीपीएस ओळखा',
      gpsHelp: 'फक्त शेतकऱ्यांच्या शेतापासूनचे खरे अंतर मोजण्यासाठी वापरले जाते.',
    },
    students: {
      title: 'कृषी विद्यार्थी नेटवर्क',
      subtitle:
        'क्षेत्रीय संशोधन, पीक ओळख आणि प्रत्यक्ष शेती मदतीसाठी सत्यापित कृषी विद्यार्थ्यांशी जोडा.',
      tabs: {
        directory: 'विद्यार्थी शोधा',
        myProfile: 'विद्यार्थी नोंदणी',
        assistance: 'शेतकरी मदत',
        research: 'संशोधन व लेख',
        connections: 'संपर्क व चॅट',
        admin: 'पडताळणी रांग',
      },
      filters: {
        institution: 'महाविद्यालय / विद्यापीठ',
        interest: 'आवड / विशेष विषय',
      },
      regTitle: 'कृषी विद्यार्थी म्हणून नोंदणी करा',
      regEditTitle: 'तुमची विद्यार्थी प्रोफाइल',
      fullName: 'पूर्ण नाव',
      collegeName: 'महाविद्यालयाचे नाव',
      universityName: 'विद्यापीठाचे नाव',
      course: 'अभ्यासक्रम',
      yearOfStudy: 'शिक्षणाचे वर्ष',
      areasOfInterest: 'आवडीचे विषय (स्वल्पविरामाने वेगळे करा)',
      interestPlaceholder: 'उदा. मृदा सूक्ष्मजीवशास्त्र, ठिबक सिंचन, सेंद्रिय कीड नियंत्रण',
      profilePhoto: 'प्रोफाइल फोटो (ऐच्छिक)',
      studentIdDoc: 'विद्यार्थी ओळखपत्र / बोनाफाईड दाखला',
      saveStudentBtn: 'विद्यार्थी नोंदणी जतन करा',
      emptyDirectory: 'तुमच्या फिल्टरनुसार अद्याप कोणतेही नोंदणीकृत कृषी विद्यार्थी आढळले नाहीत.',
      emptyDirectoryHint: 'कृषी विद्यार्थी "विद्यार्थी नोंदणी" टॅबद्वारे नोंदणी करू शकतात.',
      requestHelpTitle: 'विद्यार्थ्यांकडून प्रत्यक्ष शेती मदत मागा',
      requestHelpBtn: 'नवीन मदत विनंती',
      selectFarm: 'शेत निवडा',
      selectStudentOptional: 'लक्षित विद्यार्थी (ऐच्छिक)',
      openToAllStudents: 'सर्व सत्यापित जवळच्या विद्यार्थ्यांसाठी खुले',
      requestTitle: 'समस्या / प्रश्नाचे शीर्षक',
      requestCategory: 'मदत श्रेणी',
      requestDescription: 'शेतातील निरीक्षण व तपशील',
      fieldPhotoOptional: 'पीक / पानाचा फोटो अपलोड करा (ऐच्छिक)',
      submitHelpBtn: 'मदत विनंती पाठवा',
      noRequestsYet: 'अद्याप कोणतीही शेतकरी मदत विनंती नाही.',
      studentObservationLabel: 'शेतातील निरीक्षण',
      studentRecommendationLabel: 'प्रत्यक्ष शिफारस',
      respondRequestBtn: 'सल्ला सबमिट करा',
      closeRequestBtn: 'पूर्ण झाले खूण करा',
      markInProgressBtn: 'विनंती स्वीकारा',
      researchTitle: 'क्षेत्रीय संशोधन व अभ्यास संधी',
      newProjectBtn: 'संशोधन प्रकल्प जोडा',
      projectTitle: 'संशोधन प्रकल्प शीर्षक',
      projectInstitution: 'संस्था / महाविद्यालय',
      projectCrop: 'पीक / माती विषय',
      projectDesc: 'पद्धत आणि शेतकरी सहभाग तपशील',
      joinProjectBtn: 'संशोधनात सहभागी व्हा',
      leaveProjectBtn: 'सहभागी (सोडा)',
      participantsCount: 'सहभागी',
      knowledgeTitle: 'ज्ञान-सामायिकीकरण लेख व चर्चा',
      newPostBtn: 'लेख / टीप शेअर करा',
      postTitle: 'लेखाचे शीर्षक',
      postCategory: 'विषय श्रेणी',
      postContent: 'प्रत्यक्ष शेती निरीक्षणे व माहिती',
      postCropTag: 'पीक टॅग',
      publishPostBtn: 'प्रकाशित करा',
      noResearchYet: 'अद्याप कोणताही क्षेत्रीय संशोधन प्रकल्प प्रकाशित नाही.',
      noPostsYet: 'अद्याप कोणताही ज्ञान-सामायिकीकरण लेख नाही.',
      connectionsTitle: 'संपर्क व थेट संवाद',
      noConnectionsYet: 'अद्याप कोणताही संपर्क नाही. "विद्यार्थी शोधा" टॅबमधून विनंती पाठवा.',
      connectModalTitle: 'संपर्क विनंती पाठवा',
      connectMsgPlaceholder: 'तुमचे शेत, पीक किंवा संशोधनाबद्दल थोडक्यात माहिती लिहा...',
      sendConnectionBtn: 'विनंती पाठवा',
      connectionStatuses: {
        Pending: 'प्रलंबित',
        Accepted: 'जोडलेले',
        Rejected: 'नाकारलेले',
      },
      requestCategories: {
        'Crop Identification': 'पीक ओळख',
        'Disease & Pest': 'रोग व कीड',
        'Nutrient Deficiency': 'अन्नद्रव्य कमतरता',
        'Field Observation': 'शेत निरीक्षण',
        Irrigation: 'सिंचन',
        'Soil & Crop Advice': 'माती व पीक सल्ला',
        Other: 'इतर',
      },
      requestStatuses: {
        Open: 'खुले',
        'In Progress': 'सुरू आहे',
        Answered: 'उत्तर दिलेले',
        Closed: 'पूर्ण',
      },
    },
    labs: {
      title: 'माती परीक्षण प्रयोगशाळा व तज्ज्ञ',
      subtitle:
        'जवळच्या सत्यापित माती प्रयोगशाळा आणि कृषी तज्ज्ञ शोधा, माती नमुना तपासणीची विनंती करा आणि थेट माती आरोग्यात अहवाल मिळवा.',
      tabs: {
        directory: 'लॅब व तज्ज्ञ शोधा',
        labDashboard: 'माती परीक्षण कार्यप्रवाह',
        registerLab: 'लॅब नोंदणी',
        registerExpert: 'तज्ज्ञ नोंदणी',
        messages: 'लॅब संदेश',
        admin: 'पडताळणी रांग',
      },
      showLabs: 'माती परीक्षण प्रयोगशाळा',
      showExperts: 'कृषी तज्ज्ञ',
      serviceFilter: 'तपासणी सेवा (उदा. NPK, EC)',
      specFilter: 'विशेषज्ञता',
      emptyLabs: 'तुमच्या शोधानुसार अद्याप कोणतीही नोंदणीकृत माती प्रयोगशाळा सापडली नाही.',
      emptyExperts: 'तुमच्या शोधानुसार अद्याप कोणतेही नोंदणीकृत कृषी तज्ज्ञ सापडले नाहीत.',
      bookSoilTestBtn: 'माती तपासणी विनंती करा',
      bookModalTitle: 'माती नमुना तपासणी विनंती पाठवा',
      selectFarm: 'तुमचे शेत निवडा',
      sampleDate: 'नमुना देण्याची तारीख',
      notesLabel: 'पीक / माती समस्येचा तपशील',
      submitTestReqBtn: 'तपासणी विनंती पाठवा',
      labRegTitle: 'माती परीक्षण प्रयोगशाळा नोंदणी करा',
      labName: 'प्रयोगशाळेचे नाव',
      authorizedContact: 'मालक / अधिकृत संपर्क व्यक्ती',
      address: 'संपूर्ण पत्ता',
      servicesLabel: 'उपलब्ध तपासणी सेवा (स्वल्पविरामाने वेगळ्या)',
      servicesPlaceholder: 'उदा. pH व EC, NPK, सूक्ष्म अन्नद्रव्ये (Zn/Fe/B), सेंद्रिय कर्ब',
      accreditation: 'मान्यता / NABL / शासकीय प्रमाणपत्र तपशील',
      operatingHours: 'कामाची वेळ',
      labCertDoc: 'प्रयोगशाळा मान्यता / परवाना कागदपत्र अपलोड करा',
      saveLabBtn: 'लॅब नोंदणी सबमिट करा',
      expertRegTitle: 'कृषी / मृदा तज्ज्ञ म्हणून नोंदणी करा',
      expertName: 'तज्ज्ञाचे पूर्ण नाव',
      qualification: 'शैक्षणिक पात्रता (उदा. M.Sc. मृदा विज्ञान, PhD)',
      specialization: 'विशेषज्ञता',
      experienceYears: 'अनुभव (वर्षे)',
      organizationName: 'संस्था / प्रयोगशाळेचे नाव',
      expertCertDoc: 'पदवी / तज्ज्ञ प्रमाणपत्र अपलोड करा',
      saveExpertBtn: 'तज्ज्ञ नोंदणी सबमिट करा',
      myLabRequestsTitle: 'माझ्या पाठवलेल्या माती तपासणी विनंत्या',
      incomingLabRequestsTitle: 'प्रयोगशाळेत आलेली तपासणी रांग',
      noSoilRequests: 'अद्याप कोणतीही माती तपासणी विनंती नाही.',
      startTestingBtn: 'तपासणी सुरू करा',
      submitResultsBtn: 'अहवाल भरा व सत्यापित करा',
      rejectionReasonPlaceholder: 'नाकारण्याचे कारण...',
      verifyRequiredHint:
        'फक्त सत्यापित प्रयोगशाळाच शेतकऱ्यांच्या माती आरोग्य विभागात अधिकृत सत्यापित अहवाल प्रकाशित करू शकतात.',
      reportFormTitle: 'प्रयोगशाळा माती परीक्षण निकाल नोंदवा',
      testDate: 'तपासणी पूर्ण दिनांक',
      ph: 'माती pH (०-१४)',
      nitrogen: 'नत्र N (किलो/हे.)',
      phosphorus: 'स्फुरद P (किलो/हे.)',
      potassium: 'पालाश K (किलो/हे.)',
      organicCarbon: 'सेंद्रिय कर्ब OC (%)',
      electricalConductivity: 'विद्युत वाहकता EC (dS/m)',
      micronutrientsLabel: 'सूक्ष्म अन्नद्रव्ये (प्रति ओळ एक)',
      micronutrientsPlaceholder: 'झिंक (Zn): 1.2 ppm\nलोह (Fe): 4.5 ppm\nबोरॉन (B): 0.6 ppm',
      healthScore: 'आरोग्य गुण (०-१००)',
      overallStatus: 'माती स्थिती',
      recommendationsLabel: 'खत व जमीन सुधारणा शिफारसी (प्रति ओळ एक)',
      recommendationsPlaceholder: 'पेरणीपूर्वी एकरी २ टन शेणखत टाका\nएकरी १० किलो झिंक सल्फेट द्या',
      reportFileLabel: 'स्वाक्षरी केलेला लॅब अहवाल PDF/फोटो अपलोड करा (ऐच्छिक)',
      publishVerifiedReportBtn: 'सत्यापित माती अहवाल प्रकाशित करा',
      verifiedByLabTag: 'प्रयोगशाळा सत्यापित',
      viewInSoilHealthBtn: 'माती आरोग्यात पहा',
      requestStatuses: {
        Requested: 'विनंती पाठवली',
        Accepted: 'स्वीकृत',
        Rejected: 'नाकारली',
        Testing: 'लॅबमध्ये तपासणी सुरू',
        Completed: 'पूर्ण व सत्यापित',
      },
    },
  },
};
