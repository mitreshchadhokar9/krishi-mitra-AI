import { LanguageCode, NotificationServiceKey } from '../types/krishi';

export interface ModuleTranslationsBundle {
  header: {
    openMenu: string;
    notifications: string;
    switchToDark: string;
    switchToLight: string;
    darkEnabledNotice: string;
    lightEnabledNotice: string;
    helpline: string;
    profile: string;
    signOut: string;
    lightLabel: string;
    darkLabel: string;
  };
  authGate: {
    brandSubtitle: string;
    verifyTitle: string;
    verifyBodyPrefix: string;
    verifyBodySuffix: string;
    checkStatusBtn: string;
    checkingBtn: string;
    resendEmailBtn: string;
    backToSignIn: string;
    resendSuccess: string;
    stillPending: string;
    welcomeTitle: string;
    welcomeSubtitle: string;
    loginTab: string;
    registerTab: string;
    fullNameLabel: string;
    fullNamePlaceholder: string;
    mobileLabel: string;
    mobilePlaceholder: string;
    preferredLangLabel: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    forgotPasswordBtn: string;
    signInBtn: string;
    createAccountBtn: string;
    pleaseWait: string;
    orContinueWith: string;
    continueGoogleBtn: string;
    enterEmailFirst: string;
    resetSentPrefix: string;
    registerConsentNote: string;
    errAlreadyInUse: string;
    errInvalidCreds: string;
    errWeakPass: string;
    errPopupClosed: string;
  };
  farms: {
    title: string;
    subtitle: string;
    addNewPlotBtn: string;
    cancelAddBtn: string;
    noPlotsTitle: string;
    noPlotsDesc: string;
    addFirstBtn: string;
    totalPlotsLabel: string;
    totalAcreageLabel: string;
    soilTypeLabel: string;
    primaryCropLabel: string;
    irrigationLabel: string;
    editBtn: string;
    deleteBtn: string;
    confirmDeletePrompt: string;
    formTitleNew: string;
    formTitleEdit: string;
    farmNameLabel: string;
    farmNamePlaceholder: string;
    locationLabel: string;
    locationPlaceholder: string;
    areaLabel: string;
    unitLabel: string;
    unitAcres: string;
    unitHectares: string;
    soilSelectLabel: string;
    primaryCropInputLabel: string;
    cropStageLabel: string;
    sowingDateLabel: string;
    irrigationSelectLabel: string;
    multiCropsLabel: string;
    multiCropsPlaceholder: string;
    gpsPickerLabel: string;
    detectGpsBtn: string;
    detectingGps: string;
    gpsGridHint: string;
    latLabel: string;
    lngLabel: string;
    savePlotBtn: string;
    updatePlotBtn: string;
    savingBtn: string;
    cancelBtn: string;
    geoUnsupported: string;
    geoDenied: string;
    soilTypes: string[];
    cropStages: string[];
    irrigationMethods: string[];
  };
  soil: {
    title: string;
    subtitle: string;
    uploadReportBtn: string;
    closeFormBtn: string;
    noFarmsNotice: string;
    goToFarmsBtn: string;
    formHeading: string;
    selectFarmLabel: string;
    testDateLabel: string;
    labNameLabel: string;
    labNamePlaceholder: string;
    phLabel: string;
    ocLabel: string;
    nLabel: string;
    pLabel: string;
    kLabel: string;
    uploadFileLabel: string;
    fileSelectedPrefix: string;
    saveReportBtn: string;
    savingBtn: string;
    listHeading: string;
    noReportsEmpty: string;
    verifiedBadge: string;
    scoreLabel: string;
    labPrefix: string;
    updateAttachmentBtn: string;
    uploadingBtn: string;
    viewReportBtn: string;
    recsHeading: string;
    statusLabels: Record<'Optimal' | 'Moderate' | 'Needs Attention', string>;
    recLowN: string;
    recLowP: string;
    recLowK: string;
    recHighPh: string;
    recLowPh: string;
    recLowOc: string;
    recBalanced: string;
  };
  seed: {
    title: string;
    subtitle: string;
    formHeading: string;
    cropLabel: string;
    cropPlaceholder: string;
    varietyLabel: string;
    varietyPlaceholder: string;
    companyLabel: string;
    companyPlaceholder: string;
    batchLabel: string;
    batchPlaceholder: string;
    qrLabel: string;
    qrPlaceholder: string;
    expiryLabel: string;
    germinationLabel: string;
    moistureLabel: string;
    uploadLabel: string;
    choosePhotoBtn: string;
    cameraCaptureBtn: string;
    removePhotoBtn: string;
    noPhotoHint: string;
    verifyBtn: string;
    verifyingBtn: string;
    historyHeading: string;
    noRecordsEmpty: string;
    checkedOn: string;
    companyField: string;
    batchField: string;
    germinationField: string;
    moistureField: string;
    expiryField: string;
    qrField: string;
    selectPrompt: string;
    uploadedPhotoBadge: string;
    statusLabels: Record<'Certified Authentic' | 'Check Moisture' | 'Flagged', string>;
    summaryExpired: string;
    summaryMoisture: string;
    summaryVerified: string;
  };
  weather: {
    title: string;
    subtitle: string;
    sourceLabel: string;
    activeFarmLabel: string;
    profileFallback: string;
    refreshBtn: string;
    loadingForecast: string;
    noForecastYet: string;
    humidityLabel: string;
    windLabel: string;
    rainProbLabel: string;
    rainExpectedLabel: string;
    sprayWindowLabel: string;
    advisoryHeading: string;
    sevenDayHeading: string;
    conditions: Record<'Sunny' | 'Partly Cloudy' | 'Light Rain' | 'Cloudy', string>;
    sprayLabels: Record<'Ideal' | 'Moderate' | 'Avoid', string>;
    severities: Record<'Advisory' | 'Watch' | 'Action Needed', string>;
  };
  schedule: {
    title: string;
    subtitle: string;
    newReminderBtn: string;
    closeFormBtn: string;
    smsGatewayReady: string;
    smsGatewayMissing: string;
    istTimeLabel: string;
    registeredMobileLabel: string;
    mobileVerified: string;
    mobileNotVerified: string;
    manageMobileBtn: string;
    sendTestSmsBtn: string;
    sendingTestBtn: string;
    syncStatusBtn: string;
    syncingBtn: string;
    addFarmPrompt: string;
    goToFarmsBtn: string;
    formTitleNew: string;
    formTitleEdit: string;
    farmLabel: string;
    cropLabel: string;
    cropPlaceholder: string;
    taskTitleLabel: string;
    taskTitlePlaceholder: string;
    categoryLabel: string;
    dateLabel: string;
    timeLabel: string;
    langLabel: string;
    descLabel: string;
    descPlaceholder: string;
    smsToggleLabel: string;
    smsConsentLabel: string;
    saveReminderBtn: string;
    updateReminderBtn: string;
    savingBtn: string;
    upcomingTab: string;
    completedTab: string;
    logsTab: string;
    noUpcoming: string;
    noCompleted: string;
    noLogs: string;
    markDone: string;
    markUndone: string;
    editBtn: string;
    cancelSmsBtn: string;
    deleteBtn: string;
    confirmDelete: string;
    attemptLabel: string;
    categories: Record<string, string>;
    smsStatusLabels: Record<string, string>;
  };
  market: {
    title: string;
    subtitle: string;
    refreshBtn: string;
    refreshingBtn: string;
    stateLabel: string;
    allStates: string;
    districtLabel: string;
    districtPlaceholder: string;
    marketLabel: string;
    marketPlaceholder: string;
    commodityLabel: string;
    commodityPlaceholder: string;
    applyFilterBtn: string;
    avgModalLabel: string;
    highestMaxLabel: string;
    lowestMinLabel: string;
    recordsShownLabel: string;
    perQuintal: string;
    sourceLabel: string;
    lastUpdatedLabel: string;
    saveToDbBtn: string;
    savingDbBtn: string;
    savedNoticePrefix: string;
    priceAlertBtn: string;
    loadingText: string;
    emptyText: string;
    colCommodity: string;
    colMandi: string;
    colMin: string;
    colModal: string;
    colMax: string;
    colDate: string;
  };
  schemes: {
    title: string;
    subtitle: string;
    allFilter: string;
    savedFilter: string;
    searchPlaceholder: string;
    emptyText: string;
    deadlineLabel: string;
    benefitsLabel: string;
    eligibilityLabel: string;
    saveBtn: string;
    savedBtn: string;
    applyDetailsBtn: string;
    categories: Record<string, string>;
  };
  infoModal: {
    ministryLabel: string;
    descriptionLabel: string;
    benefitsLabel: string;
    eligibilityLabel: string;
    docsLabel: string;
    officialUrlLabel: string;
    openPortalBtn: string;
    saveBtn: string;
    savedBtn: string;
    closeBtn: string;
  };
  profile: {
    title: string;
    subtitle: string;
    signOutBtn: string;
    farmerFallback: string;
    farmsCountSuffix: string;
    acresLabel: string;
    idPrefix: string;
    uploadPhotoBtn: string;
    uploadingBtn: string;
    photoReadyMsg: string;
    fullNameLabel: string;
    mobileLabel: string;
    verifiedBadge: string;
    unverifiedBadge: string;
    otpNeededBadge: string;
    sendOtpBtn: string;
    sendingOtpBtn: string;
    otpSecurityHint: string;
    otpPlaceholder: string;
    verifyOtpBtn: string;
    verifyingOtpBtn: string;
    otpSentPrefix: string;
    mobileVerifiedPrefix: string;
    stateLabel: string;
    districtLabel: string;
    villageLabel: string;
    preferredLangLabel: string;
    latLabel: string;
    lngLabel: string;
    detectGpsBtn: string;
    smsConsentTitle: string;
    smsConsentDesc: string;
    smsGatewayNoticePrefix: string;
    saveProfileBtn: string;
    savingBtn: string;
    profileSavedMsg: string;
    notifPrefsTitle: string;
    notifPrefsSubtitle: string;
    importantAlertsLabel: string;
    regularUpdatesLabel: string;
    pushNotifLabel: string;
    pushNotifUnsupported: string;
    pushNotifDenied: string;
    pushServerNote: string;
    servicesToggleTitle: string;
    savePrefsBtn: string;
    prefsSavedMsg: string;
    privacySectionTitle: string;
    privacySectionSubtitle: string;
    exportDataBtn: string;
    deleteAccountBtn: string;
    confirmDeleteAccount: string;
    privacyRequestSubmitted: string;
    accountDeletedMsg: string;
  };
  subscriptions: {
    onlyTwoPaidBanner: string;
    freeForeverNote: string;
    studentsTitle: string;
    studentsDesc: string;
    labsTitle: string;
    labsDesc: string;
    monthlyLabel: string;
    yearlyLabel: string;
    saveYearlyBadge: string;
    perMonth: string;
    perYear: string;
    selectPlanHeading: string;
    legalHeading: string;
    age18Label: string;
    termsLabelPrefix: string;
    termsLinkText: string;
    privacyLabelPrefix: string;
    privacyLinkText: string;
    consentNote: string;
    payNowBtn: string;
    processingPayBtn: string;
    gatewayUnconfiguredTitle: string;
    gatewayUnconfiguredDesc: string;
    activeBadge: string;
    cancelledBadge: string;
    expiredBadge: string;
    validUntilLabel: string;
    cancelSubBtn: string;
    cancellingBtn: string;
    adminBypassBanner: string;
    adminPricingTitle: string;
    monthlyPriceInput: string;
    yearlyPriceInput: string;
    savePricesBtn: string;
    pricesSavedMsg: string;
    termsModalTitle: string;
    privacyModalTitle: string;
    termsContent: string[];
    privacyContent: string[];
    closeBtn: string;
    manageSubBtn: string;
  };
  notifications: {
    title: string;
    unreadLabel: string;
    markAllRead: string;
    emptyTitle: string;
    deleteAria: string;
    importantBadge: string;
    istSuffix: string;
    serviceNames: Record<NotificationServiceKey, string>;
  };
  voice: {
    micDenied: string;
    micNotFound: string;
    micUnavailable: string;
    micNetworkErr: string;
    micNoSpeech: string;
    checkingMic: string;
    speakHint: string;
    readAloudBtn: string;
    stopReadingBtn: string;
    askByVoiceBtn: string;
    stopListeningBtn: string;
  };
  toasts: {
    farmCreated: string;
    farmUpdated: string;
    farmDeleted: string;
    soilSaved: string;
    soilUpdated: string;
    seedVerified: string;
    reminderSaved: string;
    reminderCompleted: string;
    reminderCancelled: string;
    reminderDeleted: string;
    testSmsSent: string;
    testSmsFailed: string;
    profileSaved: string;
    schemeSaved: string;
    schemeRemoved: string;
    marketSaved: string;
    marketAlertCreated: string;
    studentSaved: string;
    labSaved: string;
    expertSaved: string;
    soilReqSubmitted: string;
    soilReqUpdated: string;
    labReportPublished: string;
    connectionSent: string;
    connectionUpdated: string;
    messageSent: string;
    subActivated: string;
    subCancelled: string;
    prefsSaved: string;
    notifDeleted: string;
    actionFailed: string;
  };
}

export const MODULE_TRANSLATIONS: Record<LanguageCode, ModuleTranslationsBundle> = {
  en: {
    header: {
      openMenu: 'Open menu',
      notifications: 'Notifications',
      switchToDark: 'Switch to Dark Mode',
      switchToLight: 'Switch to Light Mode',
      darkEnabledNotice: 'Dark Mode enabled.',
      lightEnabledNotice: 'Light Mode enabled.',
      helpline: 'Kisan Helpline',
      profile: 'Farmer Profile',
      signOut: 'Sign Out',
      lightLabel: 'Light',
      darkLabel: 'Dark',
    },
    authGate: {
      brandSubtitle: 'Smart Farm & Agronomic Assistant',
      verifyTitle: 'Verify Your Email Address',
      verifyBodyPrefix: 'We sent a verification link to',
      verifyBodySuffix: 'Open your inbox, click the link, then tap Check Verification Status below.',
      checkStatusBtn: 'Check Verification Status',
      checkingBtn: 'Checking...',
      resendEmailBtn: 'Resend Verification Email',
      backToSignIn: 'Back to Sign In',
      resendSuccess: 'Verification email sent again. Please check your inbox or spam folder.',
      stillPending: 'Email verification is still pending. Please click the link inside your inbox first.',
      welcomeTitle: 'Welcome to Krishi Mitra AI',
      welcomeSubtitle: 'All farmer crop, soil, seed, weather, mandi, and AI features are 100% free.',
      loginTab: 'Sign In',
      registerTab: 'Create Farmer Account',
      fullNameLabel: 'Full Name',
      fullNamePlaceholder: 'e.g., Ramesh Patil',
      mobileLabel: 'Mobile Number (India)',
      mobilePlaceholder: '+91 98234 51782',
      preferredLangLabel: 'Preferred Language',
      emailLabel: 'Email Address',
      emailPlaceholder: 'farmer@example.com',
      passwordLabel: 'Password',
      passwordPlaceholder: 'Minimum 6 characters',
      forgotPasswordBtn: 'Forgot password?',
      signInBtn: 'Sign In',
      createAccountBtn: 'Create Free Farmer Account',
      pleaseWait: 'Please wait...',
      orContinueWith: 'OR',
      continueGoogleBtn: 'Continue with Google',
      enterEmailFirst: 'Please enter your email address first to reset your password.',
      resetSentPrefix: 'Password reset link sent to ',
      registerConsentNote: 'By creating an account you agree to receive essential account security emails.',
      errAlreadyInUse: 'This email is already registered. Please sign in instead.',
      errInvalidCreds: 'Incorrect email or password. Please check your credentials.',
      errWeakPass: 'Password must be at least 6 characters long.',
      errPopupClosed: 'Google sign-in window was closed before completing.',
    },
    farms: {
      title: 'My Farms',
      subtitle: 'Manage farm parcels, soil types, sowing dates, and exact GPS coordinates.',
      addNewPlotBtn: 'Add New Farm Plot',
      cancelAddBtn: 'Cancel',
      noPlotsTitle: 'No farm plots registered yet',
      noPlotsDesc: 'Add your first farm plot to unlock tailored crop advisories, weather alerts, and soil reports.',
      addFirstBtn: 'Add Your First Farm Plot',
      totalPlotsLabel: 'Registered Plots',
      totalAcreageLabel: 'Total Area',
      soilTypeLabel: 'Soil Type',
      primaryCropLabel: 'Primary Crop',
      irrigationLabel: 'Irrigation',
      editBtn: 'Edit',
      deleteBtn: 'Delete',
      confirmDeletePrompt: 'Delete this farm plot? Associated tasks and alerts will remain separate.',
      formTitleNew: 'Register New Farm Plot',
      formTitleEdit: 'Update Farm Plot',
      farmNameLabel: 'Farm Plot Name',
      farmNamePlaceholder: 'e.g., North Cotton Block',
      locationLabel: 'Village / Taluka / District',
      locationPlaceholder: 'e.g., Ozar, Niphad, Nashik',
      areaLabel: 'Land Area',
      unitLabel: 'Unit',
      unitAcres: 'Acres',
      unitHectares: 'Hectares',
      soilSelectLabel: 'Soil Type',
      primaryCropInputLabel: 'Primary Crop',
      cropStageLabel: 'Crop Growth Stage',
      sowingDateLabel: 'Sowing Date',
      irrigationSelectLabel: 'Irrigation Method',
      multiCropsLabel: 'All Active Crops (comma-separated)',
      multiCropsPlaceholder: 'e.g., Soybean, Wheat, Chickpea',
      gpsPickerLabel: 'Tap Grid to Pick GPS Location or Detect Automatically',
      detectGpsBtn: 'Detect My GPS',
      detectingGps: 'Detecting...',
      gpsGridHint: 'Click anywhere inside the coordinate grid below to set field GPS marker.',
      latLabel: 'Latitude',
      lngLabel: 'Longitude',
      savePlotBtn: 'Save Farm Plot',
      updatePlotBtn: 'Save Changes',
      savingBtn: 'Saving...',
      cancelBtn: 'Cancel',
      geoUnsupported: 'GPS location is unavailable on this browser.',
      geoDenied: 'GPS permission denied. Tap the grid or enter coordinates manually.',
      soilTypes: ['Black Cotton Soil', 'Alluvial Loam', 'Red Soil', 'Sandy Loam', 'Clay Loam', 'Laterite Soil'],
      cropStages: ['Pre-Sowing / Prep', 'Germination', 'Vegetative Growth', 'Flowering & Fruiting', 'Maturity / Harvest'],
      irrigationMethods: ['Drip Irrigation', 'Sprinkler', 'Flood / Canal', 'Rainfed', 'Borewell Furrow'],
    },
    soil: {
      title: 'Soil Health & Lab Reports',
      subtitle: 'Track soil pH, NPK nutrients, organic carbon, and verified lab recommendations.',
      uploadReportBtn: 'Add Soil Test Report',
      closeFormBtn: 'Close Form',
      noFarmsNotice: 'Add a farm plot first so soil test metrics can be linked to your field.',
      goToFarmsBtn: 'Open My Farms',
      formHeading: 'Record Soil Lab Report',
      selectFarmLabel: 'Select Farm Plot',
      testDateLabel: 'Test Date',
      labNameLabel: 'Laboratory Name',
      labNamePlaceholder: 'e.g., District Soil Testing Lab, Nashik',
      phLabel: 'Soil pH',
      ocLabel: 'Organic Carbon (%)',
      nLabel: 'Nitrogen (kg/ha)',
      pLabel: 'Phosphorus (kg/ha)',
      kLabel: 'Potassium (kg/ha)',
      uploadFileLabel: 'Upload Lab PDF or Photo (optional)',
      fileSelectedPrefix: 'Selected:',
      saveReportBtn: 'Save Soil Report',
      savingBtn: 'Saving...',
      listHeading: 'Saved Soil Reports',
      noReportsEmpty: 'No soil reports recorded yet. Add your latest lab results above or request a test from Lab Experts.',
      verifiedBadge: 'Lab Verified',
      scoreLabel: 'Health Score',
      labPrefix: 'Lab:',
      updateAttachmentBtn: 'Attach / Update Report File',
      uploadingBtn: 'Uploading...',
      viewReportBtn: 'View Attachment',
      recsHeading: 'Agronomic Recommendations',
      statusLabels: {
        Optimal: 'Optimal',
        Moderate: 'Moderate',
        'Needs Attention': 'Needs Attention',
      },
      recLowN: 'Apply split Nitrogen doses via Neem-coated Urea or vermicompost top dressing.',
      recLowP: 'Supplement Phosphorus with DAP or Single Super Phosphate (SSP) near root zone.',
      recLowK: 'Apply Muriate of Potash (MOP) or sulphate of potash to boost stress tolerance.',
      recHighPh: 'Soil is alkaline; apply agricultural Gypsum and organic manure to lower pH.',
      recLowPh: 'Soil is acidic; incorporate agricultural lime based on soil buffer index.',
      recLowOc: 'Improve organic carbon by ploughing crop residue and applying 3–5 tons FYM/acre.',
      recBalanced: 'Nutrients are balanced. Maintain regular organic mulching and micronutrient checks.',
    },
    seed: {
      title: 'Seed Quality & Packet Verification',
      subtitle: 'Verify seed lot expiry, moisture level, germination rate, and batch QR details.',
      formHeading: 'Inspect New Seed Packet',
      cropLabel: 'Crop',
      cropPlaceholder: 'e.g., Cotton, Soybean',
      varietyLabel: 'Seed Variety / Hybrid',
      varietyPlaceholder: 'e.g., BG-II Hybrid / JS-335',
      companyLabel: 'Seed Company',
      companyPlaceholder: 'e.g., Mahyco / NSC / Nuziveedu',
      batchLabel: 'Batch / Lot Number',
      batchPlaceholder: 'e.g., LOT-2026-441A',
      qrLabel: 'QR / Tag Reference (optional)',
      qrPlaceholder: 'Paste or type QR tag code from seed label',
      expiryLabel: 'Packet Expiry Date',
      germinationLabel: 'Stated Germination (%)',
      moistureLabel: 'Moisture Content (%)',
      uploadLabel: 'Packet Photo Upload (optional)',
      choosePhotoBtn: 'Upload Photo',
      cameraCaptureBtn: 'Take Photo',
      removePhotoBtn: 'Remove',
      noPhotoHint: 'No packet photo attached yet. Upload or take a clear photo of the seed label.',
      verifyBtn: 'Verify & Save Inspection',
      verifyingBtn: 'Verifying...',
      historyHeading: 'Past Inspections',
      noRecordsEmpty: 'No seed inspections recorded yet.',
      checkedOn: 'Checked on',
      companyField: 'Company',
      batchField: 'Batch',
      germinationField: 'Germination',
      moistureField: 'Moisture',
      expiryField: 'Expiry Date',
      qrField: 'QR Data',
      selectPrompt: 'Select an inspection record to view full details.',
      uploadedPhotoBadge: 'Uploaded Seed Packet Photo',
      statusLabels: {
        'Certified Authentic': 'Certified Authentic',
        'Check Moisture': 'Check Moisture',
        Flagged: 'Flagged',
      },
      summaryExpired: 'Seed batch expiry date has passed — avoid sowing.',
      summaryMoisture: 'Moisture or germination is outside ideal range; run a wet-towel germination test before sowing.',
      summaryVerified: 'Lot expiry, moisture, and germination parameters meet quality benchmarks.',
    },
    weather: {
      title: '7-Day Agricultural Weather Outlook',
      subtitle: 'Live GPS meteorological forecast and safe spraying windows for your farm.',
      sourceLabel: 'Source',
      activeFarmLabel: 'Farm Location',
      profileFallback: 'Registered Farmer Profile GPS',
      refreshBtn: 'Refresh Forecast',
      loadingForecast: 'Loading live weather forecast...',
      noForecastYet: 'Weather data is unavailable right now. Tap Refresh Forecast.',
      humidityLabel: 'Humidity',
      windLabel: 'Wind',
      rainProbLabel: 'Rain Prob.',
      rainExpectedLabel: 'Rain',
      sprayWindowLabel: 'Spray Window',
      advisoryHeading: 'Field Weather Advisories',
      sevenDayHeading: '7-Day Farm Forecast',
      conditions: {
        Sunny: 'Sunny',
        'Partly Cloudy': 'Partly Cloudy',
        'Light Rain': 'Light Rain',
        Cloudy: 'Cloudy',
      },
      sprayLabels: {
        Ideal: 'Ideal Spraying',
        Moderate: 'Moderate',
        Avoid: 'Avoid Spraying',
      },
      severities: {
        Advisory: 'Advisory',
        Watch: 'Watch',
        'Action Needed': 'Action Needed',
      },
    },
    schedule: {
      title: 'Smart Farm Scheduler & SMS Reminders',
      subtitle: 'Schedule farm activities in Asia/Kolkata (IST) time with automated SMS reminders.',
      newReminderBtn: 'New Farm Reminder',
      closeFormBtn: 'Close Form',
      smsGatewayReady: 'Live SMS gateway active',
      smsGatewayMissing: 'SMS Gateway pending server configuration',
      istTimeLabel: 'Current IST',
      registeredMobileLabel: 'Registered SMS Number',
      mobileVerified: 'Verified',
      mobileNotVerified: 'Unverified',
      manageMobileBtn: 'Manage in Profile',
      sendTestSmsBtn: 'Send Test SMS',
      sendingTestBtn: 'Sending Test...',
      syncStatusBtn: 'Sync Status',
      syncingBtn: 'Syncing...',
      addFarmPrompt: 'Register at least one farm plot before scheduling farm reminders.',
      goToFarmsBtn: 'Add Farm Plot',
      formTitleNew: 'Create Smart Farm Reminder',
      formTitleEdit: 'Edit Farm Reminder',
      farmLabel: 'Select Farm',
      cropLabel: 'Crop Name',
      cropPlaceholder: 'e.g., Soybean, Wheat',
      taskTitleLabel: 'Task Title',
      taskTitlePlaceholder: 'e.g., Apply basal DAP & Urea split dose',
      categoryLabel: 'Category',
      dateLabel: 'Reminder Date (IST)',
      timeLabel: 'Reminder Time (IST)',
      langLabel: 'SMS Language',
      descLabel: 'Notes / Instructions (optional)',
      descPlaceholder: 'Dosage, equipment, or field block notes...',
      smsToggleLabel: 'Send automated SMS reminder to my registered mobile number',
      smsConsentLabel: 'I explicitly consent to receive scheduled farming reminder SMS on my registered number.',
      saveReminderBtn: 'Save Reminder',
      updateReminderBtn: 'Update Reminder',
      savingBtn: 'Saving...',
      upcomingTab: 'Upcoming',
      completedTab: 'Completed',
      logsTab: 'SMS Delivery Logs',
      noUpcoming: 'No upcoming reminders. Tap New Farm Reminder above to schedule one.',
      noCompleted: 'No completed reminders yet.',
      noLogs: 'No SMS delivery attempts recorded yet.',
      markDone: 'Mark Complete',
      markUndone: 'Reopen',
      editBtn: 'Edit',
      cancelSmsBtn: 'Cancel SMS',
      deleteBtn: 'Delete',
      confirmDelete: 'Delete this reminder permanently?',
      attemptLabel: 'Attempt',
      categories: {
        Irrigation: 'Irrigation',
        Fertilizer: 'Fertilizer Application',
        Pesticide: 'Pesticide Spraying',
        Sowing: 'Sowing',
        Harvesting: 'Harvesting',
        'Soil Testing': 'Soil Testing',
        'Crop Inspection': 'Crop Inspection',
        Other: 'Other Farming Activity',
      },
      smsStatusLabels: {
        disabled: 'In-App Only',
        scheduled: 'SMS Scheduled',
        sending: 'Sending',
        retrying: 'Retrying',
        sent: 'SMS Sent',
        failed: 'SMS Failed',
        expired: 'Expired',
        cancelled: 'Cancelled',
      },
    },
    market: {
      title: 'Live Mandi Market Prices',
      subtitle: 'Official AGMARKNET wholesale commodity rates (₹/Quintal) with optional price alerts.',
      refreshBtn: 'Refresh Prices',
      refreshingBtn: 'Refreshing...',
      stateLabel: 'State',
      allStates: 'All States',
      districtLabel: 'District',
      districtPlaceholder: 'e.g., Nashik',
      marketLabel: 'APMC Mandi',
      marketPlaceholder: 'e.g., Lasalgaon',
      commodityLabel: 'Commodity / Crop',
      commodityPlaceholder: 'e.g., Onion, Soybean',
      applyFilterBtn: 'Fetch Live Rates',
      avgModalLabel: 'Average Modal Price',
      highestMaxLabel: 'Highest Max Price',
      lowestMinLabel: 'Lowest Min Price',
      recordsShownLabel: 'Mandi Records',
      perQuintal: '/ Quintal',
      sourceLabel: 'Live Source',
      lastUpdatedLabel: 'Updated',
      saveToDbBtn: 'Save Snapshot',
      savingDbBtn: 'Saving...',
      savedNoticePrefix: 'Saved records to price history:',
      priceAlertBtn: 'Set Target Price Alert',
      loadingText: 'Fetching live AGMARKNET mandi rates...',
      emptyText: 'No live mandi records matched your current filter. Try clearing district/mandi or choosing another crop.',
      colCommodity: 'Commodity & Variety',
      colMandi: 'Mandi & District',
      colMin: 'Min ₹',
      colModal: 'Modal ₹',
      colMax: 'Max ₹',
      colDate: 'Arrival Date',
    },
    schemes: {
      title: 'Government Agricultural Schemes',
      subtitle: 'Official central and state farmer welfare programs, insurance, and subsidies.',
      allFilter: 'All Schemes',
      savedFilter: 'Saved',
      searchPlaceholder: 'Search PM-KISAN, crop insurance, irrigation, soil health...',
      emptyText: 'No schemes match your search.',
      deadlineLabel: 'Timeline',
      benefitsLabel: 'Key Benefits',
      eligibilityLabel: 'Eligibility',
      saveBtn: 'Save',
      savedBtn: 'Saved',
      applyDetailsBtn: 'Eligibility & Official Link',
      categories: {
        All: 'All',
        'Income Support': 'Income Support',
        'Crop Insurance': 'Crop Insurance',
        Irrigation: 'Irrigation',
        'Soil & Credit': 'Soil & Credit',
      },
    },
    infoModal: {
      ministryLabel: 'Ministry / Department',
      descriptionLabel: 'Overview',
      benefitsLabel: 'Benefits',
      eligibilityLabel: 'Eligibility Criteria',
      docsLabel: 'Documents Required',
      officialUrlLabel: 'Official Government Portal',
      openPortalBtn: 'Visit Official Portal',
      saveBtn: 'Save Scheme',
      savedBtn: 'Saved to Profile',
      closeBtn: 'Close',
    },
    profile: {
      title: 'Farmer Profile & Settings',
      subtitle: 'Manage your identity, GPS location, language, notification preferences, and privacy controls.',
      signOutBtn: 'Sign Out',
      farmerFallback: 'Farmer',
      farmsCountSuffix: 'Farms',
      acresLabel: 'Acres',
      idPrefix: 'ID',
      uploadPhotoBtn: 'Upload Photo',
      uploadingBtn: 'Uploading...',
      photoReadyMsg: 'Profile photo uploaded. Click Save Profile to apply.',
      fullNameLabel: 'Full Name',
      mobileLabel: 'Registered Mobile Number (SMS Destination)',
      verifiedBadge: 'Verified',
      unverifiedBadge: 'Unverified',
      otpNeededBadge: 'OTP Needed to Change',
      sendOtpBtn: 'Send OTP',
      sendingOtpBtn: 'Sending...',
      otpSecurityHint: 'For security, changing an existing registered mobile number requires OTP verification before saving.',
      otpPlaceholder: 'Enter 6-digit OTP',
      verifyOtpBtn: 'Verify OTP',
      verifyingOtpBtn: 'Checking...',
      otpSentPrefix: 'Verification OTP sent via SMS to',
      mobileVerifiedPrefix: 'Mobile number verified and updated:',
      stateLabel: 'State',
      districtLabel: 'District',
      villageLabel: 'Village / Town',
      preferredLangLabel: 'Preferred Language',
      latLabel: 'GPS Latitude',
      lngLabel: 'GPS Longitude',
      detectGpsBtn: 'Detect My GPS',
      smsConsentTitle: 'Consent for Automated Farm Reminder SMS',
      smsConsentDesc: 'I authorize Krishi Mitra AI to send scheduled farming reminder SMS messages in my selected language to my registered mobile number (Asia/Kolkata time).',
      smsGatewayNoticePrefix: 'SMS Gateway Status: Missing secrets on server —',
      saveProfileBtn: 'Save Profile',
      savingBtn: 'Saving...',
      profileSavedMsg: 'Farmer profile updated and saved.',
      notifPrefsTitle: 'Notification & Alert Preferences',
      notifPrefsSubtitle: 'Choose which Krishi Mitra AI services send in-app alerts and browser notifications.',
      importantAlertsLabel: 'Critical & Important Alerts (weather risks, lab reports, due tasks, mandi targets)',
      regularUpdatesLabel: 'Regular Activity Updates (saved records, community posts)',
      pushNotifLabel: 'Enable Browser Push Alerts (when app tab is open/permitted)',
      pushNotifUnsupported: 'Browser Notification API is not supported on this device.',
      pushNotifDenied: 'Notification permission was denied in your browser settings. In-app alerts remain active.',
      pushServerNote: 'Note: Background push when the browser is closed requires VAPID server push configuration; in-app & open-tab alerts work immediately.',
      servicesToggleTitle: 'Enabled Services',
      savePrefsBtn: 'Save Preferences',
      prefsSavedMsg: 'Notification preferences saved.',
      privacySectionTitle: 'Data Privacy & Account Controls',
      privacySectionSubtitle: 'Download or delete your personal farm records and submitted requests.',
      exportDataBtn: 'Request Data Export',
      deleteAccountBtn: 'Delete Account Data',
      confirmDeleteAccount: 'This will remove your farmer profile, farms, soil reports, seed records, tasks, and server reminders. Continue?',
      privacyRequestSubmitted: 'Privacy request recorded and logged.',
      accountDeletedMsg: 'Account data cleared. Signing out now.',
    },
    subscriptions: {
      onlyTwoPaidBanner: 'Only Agriculture Students & Lab Experts require a subscription. Every Farmer feature stays 100% FREE.',
      freeForeverNote: 'Free forever for farmers',
      studentsTitle: 'Agriculture Students Portal Subscription',
      studentsDesc: 'Unlock student verification, nearby farmer assistance queue, field research projects, and knowledge sharing.',
      labsTitle: 'Lab Experts & Soil Laboratory Subscription',
      labsDesc: 'Unlock accredited soil lab directory listing, sample test intake, verified report publishing, and analytics.',
      monthlyLabel: 'Monthly Plan',
      yearlyLabel: 'Yearly Plan',
      saveYearlyBadge: 'Annual Savings',
      perMonth: '/ month',
      perYear: '/ year',
      selectPlanHeading: '1. Select Billing Plan',
      legalHeading: '2. Eligibility & Legal Consents (Required)',
      age18Label: 'I confirm that I am 18 years of age or older.',
      termsLabelPrefix: 'I have read and agree to the ',
      termsLinkText: 'Terms & Conditions',
      privacyLabelPrefix: 'I consent to data processing as described in the ',
      privacyLinkText: 'Privacy Policy',
      consentNote: 'Your consent timestamp and versions are stored securely for compliance.',
      payNowBtn: 'Proceed to Verified Payment',
      processingPayBtn: 'Opening Secure Checkout...',
      gatewayUnconfiguredTitle: 'Online Payment Gateway Not Configured on Server',
      gatewayUnconfiguredDesc: 'RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET must be added in server secrets before paid checkout can activate subscriptions. All Farmer modules remain completely free to use.',
      activeBadge: 'Active Subscription',
      cancelledBadge: 'Cancelled',
      expiredBadge: 'Expired',
      validUntilLabel: 'Valid / Renewal Date',
      cancelSubBtn: 'Cancel Subscription',
      cancellingBtn: 'Cancelling...',
      adminBypassBanner: 'Admin Mode Active: Pricing configuration and verification queues unlocked.',
      adminPricingTitle: 'Admin Plan Pricing Configuration',
      monthlyPriceInput: 'Monthly Price (₹ INR)',
      yearlyPriceInput: 'Yearly Price (₹ INR)',
      savePricesBtn: 'Update Plan Prices',
      pricesSavedMsg: 'Subscription plan pricing updated.',
      termsModalTitle: 'Krishi Mitra AI — Paid Module Terms & Conditions (v2026-12)',
      privacyModalTitle: 'Krishi Mitra AI — Privacy & Data Protection Policy (v2026-12)',
      termsContent: [
        '1. Scope: Only the Agriculture Students Portal and Lab Experts Portal require an active paid subscription. All Farmer tools (Dashboard, AI Assistant, Weather, Soil Health, Seed Inspection, Farms, Schedule, Mandi Prices, Government Schemes) are free.',
        '2. Eligibility (18+): Paid module subscribers, agriculture students, and soil testing laboratories must be at least 18 years old and provide accurate academic or laboratory credentials.',
        '3. Billing & Cancellation: Plans renew monthly or yearly in INR as displayed before checkout. You may cancel anytime to stop future renewals while retaining access through your billing end date.',
        '4. Verification Integrity: Purchasing a subscription unlocks portal participation; verified badges still require genuine document review by the platform administrator.',
      ],
      privacyContent: [
        '1. Data Minimization: We collect only profile, location, verification, and farm parameters needed to deliver agronomic services and connect consenting users.',
        '2. Consent-Gated Contact Sharing: Mobile numbers and emails in Student and Lab directories are hidden unless explicitly consented or accepted in a connection.',
        '3. Payment Security: Card, UPI, and netbanking details are handled directly by Razorpay over encrypted HTTPS. We store only verified order/payment IDs and subscription status.',
        '4. User Rights: You may request data export or delete your personal farm records anytime from Farmer Profile → Data Privacy Controls.',
      ],
      closeBtn: 'Close',
      manageSubBtn: 'Subscription & Plan',
    },
    notifications: {
      title: 'Notifications',
      unreadLabel: 'unread',
      markAllRead: 'Mark all read',
      emptyTitle: 'You are all caught up. Notifications from all services will appear here.',
      deleteAria: 'Delete notification',
      importantBadge: 'Important',
      istSuffix: 'IST',
      serviceNames: {
        farms: 'My Farms',
        advice: 'Personalized Advice',
        weather: 'Weather Alerts',
        soil: 'Soil Health',
        seed: 'Seed Inspection',
        schedule: 'Farm Schedule',
        market: 'Mandi Prices',
        schemes: 'Gov Schemes',
        students: 'Agriculture Students',
        labs: 'Lab Experts',
        assistant: 'AI Assistant Alerts',
      },
    },
    voice: {
      micDenied: 'Microphone permission was denied. Enable microphone access in browser site settings, or type your question in AI Assistant.',
      micNotFound: 'No microphone hardware was detected on this device.',
      micUnavailable: 'Browser speech recognition is unavailable in this browser. Type your question directly in AI Assistant.',
      micNetworkErr: 'Speech service hit a network error. Please check your connection and retry.',
      micNoSpeech: 'No voice detected. Tap Start Voice Input and speak clearly near the microphone.',
      checkingMic: 'Checking microphone...',
      speakHint: 'Speak in English, Hindi, or Marathi matching your selected language.',
      readAloudBtn: 'Listen',
      stopReadingBtn: 'Stop',
      askByVoiceBtn: 'Speak',
      stopListeningBtn: 'Listening...',
    },
    toasts: {
      farmCreated: 'Farm plot saved successfully.',
      farmUpdated: 'Farm plot updated.',
      farmDeleted: 'Farm plot deleted.',
      soilSaved: 'Soil report saved successfully.',
      soilUpdated: 'Soil report updated.',
      seedVerified: 'Seed packet inspection saved.',
      reminderSaved: 'Farm reminder saved.',
      reminderCompleted: 'Reminder status updated.',
      reminderCancelled: 'SMS reminder cancelled.',
      reminderDeleted: 'Reminder deleted.',
      testSmsSent: 'Test SMS sent to your registered mobile.',
      testSmsFailed: 'Could not send test SMS.',
      profileSaved: 'Profile saved successfully.',
      schemeSaved: 'Scheme saved to your profile.',
      schemeRemoved: 'Scheme removed from saved list.',
      marketSaved: 'Live mandi prices saved to history.',
      marketAlertCreated: 'Mandi price alert threshold added.',
      studentSaved: 'Student registration & verification submitted.',
      labSaved: 'Laboratory registration submitted.',
      expertSaved: 'Expert registration submitted.',
      soilReqSubmitted: 'Soil test request sent to laboratory.',
      soilReqUpdated: 'Soil test request status updated.',
      labReportPublished: 'Verified soil report published.',
      connectionSent: 'Connection request sent.',
      connectionUpdated: 'Connection response saved.',
      messageSent: 'Message sent.',
      subActivated: 'Subscription verified and activated.',
      subCancelled: 'Subscription cancelled.',
      prefsSaved: 'Notification preferences updated.',
      notifDeleted: 'Notification deleted.',
      actionFailed: 'Action could not be completed. Please try again.',
    },
  },
  hi: {
    header: {
      openMenu: 'मेनू खोलें',
      notifications: 'सूचनाएं',
      switchToDark: 'डार्क मोड चालू करें',
      switchToLight: 'लाइट मोड चालू करें',
      darkEnabledNotice: 'डार्क मोड सक्रिय हो गया।',
      lightEnabledNotice: 'लाइट मोड सक्रिय हो गया।',
      helpline: 'किसान हेल्पलाइन',
      profile: 'किसान प्रोफ़ाइल',
      signOut: 'लॉग आउट',
      lightLabel: 'लाइट',
      darkLabel: 'डार्क',
    },
    authGate: {
      brandSubtitle: 'स्मार्ट खेती एवं कृषि सलाहकार',
      verifyTitle: 'अपना ईमेल सत्यापित करें',
      verifyBodyPrefix: 'हमने एक सत्यापन लिंक भेजा है:',
      verifyBodySuffix: 'कृपया अपना इनबॉक्स खोलें, लिंक पर क्लिक करें और नीचे स्थिति जांचें।',
      checkStatusBtn: 'सत्यापन स्थिति जांचें',
      checkingBtn: 'जांच हो रही है...',
      resendEmailBtn: 'सत्यापन ईमेल दोबारा भेजें',
      backToSignIn: 'लॉगिन पर वापस जाएं',
      resendSuccess: 'सत्यापन ईमेल दोबारा भेजा गया। कृपया इनबॉक्स या स्पैम फ़ोल्डर देखें।',
      stillPending: 'ईमेल सत्यापन अभी बाकी है। कृपया पहले ईमेल में दिए लिंक पर क्लिक करें।',
      welcomeTitle: 'कृषि मित्र एआई में स्वागत है',
      welcomeSubtitle: 'किसानों के लिए फसल, मिट्टी, बीज, मौसम, मंडी और एआई सुविधाएं 100% निःशुल्क हैं।',
      loginTab: 'साइन इन',
      registerTab: 'नया किसान खाता बनाएं',
      fullNameLabel: 'पूरा नाम',
      fullNamePlaceholder: 'उदा. रमेश पाटिल',
      mobileLabel: 'मोबाइल नंबर (भारत)',
      mobilePlaceholder: '+91 98234 51782',
      preferredLangLabel: 'पसंदीदा भाषा',
      emailLabel: 'ईमेल पता',
      emailPlaceholder: 'farmer@example.com',
      passwordLabel: 'पासवर्ड',
      passwordPlaceholder: 'न्यूनतम 6 अक्षर',
      forgotPasswordBtn: 'पासवर्ड भूल गए?',
      signInBtn: 'साइन इन करें',
      createAccountBtn: 'निःशुल्क किसान खाता बनाएं',
      pleaseWait: 'कृपया प्रतीक्षा करें...',
      orContinueWith: 'या',
      continueGoogleBtn: 'Google से जारी रखें',
      enterEmailFirst: 'पासवर्ड रीसेट करने के लिए कृपया पहले अपना ईमेल दर्ज करें।',
      resetSentPrefix: 'पासवर्ड रीसेट लिंक भेजा गया: ',
      registerConsentNote: 'खाता बनाने पर आप आवश्यक सुरक्षा ईमेल प्राप्त करने से सहमत होते हैं।',
      errAlreadyInUse: 'यह ईमेल पहले से पंजीकृत है। कृपया साइन इन करें।',
      errInvalidCreds: 'ईमेल या पासवर्ड गलत है। कृपया पुनः जांचें।',
      errWeakPass: 'पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।',
      errPopupClosed: 'Google साइन-इन विंडो पूरी होने से पहले बंद कर दी गई।',
    },
    farms: {
      title: 'मेरे खेत',
      subtitle: 'अपने खेत, मिट्टी का प्रकार, बुवाई की तारीख और सटीक जीपीएस स्थान प्रबंधित करें।',
      addNewPlotBtn: 'नया खेत जोड़ें',
      cancelAddBtn: 'रद्द करें',
      noPlotsTitle: 'अभी कोई खेत पंजीकृत नहीं है',
      noPlotsDesc: 'फसल सलाह, मौसम चेतावनी और मिट्टी जांच शुरू करने के लिए अपना पहला खेत जोड़ें।',
      addFirstBtn: 'अपना पहला खेत जोड़ें',
      totalPlotsLabel: 'पंजीकृत खेत',
      totalAcreageLabel: 'कुल क्षेत्रफल',
      soilTypeLabel: 'मिट्टी का प्रकार',
      primaryCropLabel: 'मुख्य फसल',
      irrigationLabel: 'सिंचाई',
      editBtn: 'संपादित करें',
      deleteBtn: 'हटाएं',
      confirmDeletePrompt: 'क्या आप इस खेत को हटाना चाहते हैं?',
      formTitleNew: 'नया खेत पंजीकृत करें',
      formTitleEdit: 'खेत विवरण अपडेट करें',
      farmNameLabel: 'खेत का नाम',
      farmNamePlaceholder: 'उदा. उत्तरी कपास प्लॉट',
      locationLabel: 'गाँव / तहसील / जिला',
      locationPlaceholder: 'उदा. ओझर, निफाड़, नासिक',
      areaLabel: 'क्षेत्रफल',
      unitLabel: 'इकाई',
      unitAcres: 'एकड़',
      unitHectares: 'हेक्टेयर',
      soilSelectLabel: 'मिट्टी का प्रकार',
      primaryCropInputLabel: 'मुख्य फसल',
      cropStageLabel: 'फसल की अवस्था',
      sowingDateLabel: 'बुवाई की तारीख',
      irrigationSelectLabel: 'सिंचाई विधि',
      multiCropsLabel: 'सभी सक्रिय फसलें (कॉमा से अलग लिखें)',
      multiCropsPlaceholder: 'उदा. सोयाबीन, गेहूँ, चना',
      gpsPickerLabel: 'जीपीएस स्थान चुनें या ऑटो-डिटेक्ट करें',
      detectGpsBtn: 'मेरा जीपीएस खोजें',
      detectingGps: 'खोजा जा रहा है...',
      gpsGridHint: 'खेत का जीपीएस सेट करने के लिए नीचे ग्रिड में कहीं भी टैप करें।',
      latLabel: 'अक्षांश (Latitude)',
      lngLabel: 'देशांतर (Longitude)',
      savePlotBtn: 'खेत सुरक्षित करें',
      updatePlotBtn: 'बदलाव सुरक्षित करें',
      savingBtn: 'सुरक्षित हो रहा है...',
      cancelBtn: 'रद्द करें',
      geoUnsupported: 'इस ब्राउज़र में जीपीएस उपलब्ध नहीं है।',
      geoDenied: 'लोकेशन अनुमति अस्वीकृत हुई। कृपया ग्रिड पर टैप करें या निर्देशांक लिखें।',
      soilTypes: ['काली मिट्टी', 'जलोढ़ दोमट', 'लाल मिट्टी', 'बलुई दोमट', 'चिकनी दोमट', 'लैटेराइट मिट्टी'],
      cropStages: ['बुवाई पूर्व तैयारी', 'अंकुरण', 'वानस्पतिक वृद्धि', 'फूल व फल अवस्था', 'पकने / कटाई अवस्था'],
      irrigationMethods: ['ड्रिप सिंचाई', 'स्प्रिंकलर', 'नहर / खुला पानी', 'वर्षा आधारित', 'बोरवेल नाली'],
    },
    soil: {
      title: 'मिट्टी स्वास्थ्य और लैब रिपोर्ट',
      subtitle: 'मिट्टी का pH, एनपीके पोषक तत्व, जैविक कार्बन और सत्यापित लैब सुझाव देखें।',
      uploadReportBtn: 'नई मिट्टी रिपोर्ट जोड़ें',
      closeFormBtn: 'फॉर्म बंद करें',
      noFarmsNotice: 'मिट्टी रिपोर्ट जोड़ने के लिए पहले कम से कम एक खेत पंजीकृत करें।',
      goToFarmsBtn: 'मेरे खेत खोलें',
      formHeading: 'मिट्टी लैब रिपोर्ट दर्ज करें',
      selectFarmLabel: 'खेत चुनें',
      testDateLabel: 'जांच की तारीख',
      labNameLabel: 'प्रयोगशाला का नाम',
      labNamePlaceholder: 'उदा. जिला मिट्टी परीक्षण प्रयोगशाला, नासिक',
      phLabel: 'मिट्टी का pH',
      ocLabel: 'जैविक कार्बन (%)',
      nLabel: 'नाइट्रोजन (kg/ha)',
      pLabel: 'फास्फोरस (kg/ha)',
      kLabel: 'पोटाश (kg/ha)',
      uploadFileLabel: 'लैब रिपोर्ट PDF या फोटो अपलोड करें (वैकल्पिक)',
      fileSelectedPrefix: 'चयनित फ़ाइल:',
      saveReportBtn: 'मिट्टी रिपोर्ट सुरक्षित करें',
      savingBtn: 'सुरक्षित हो रहा है...',
      listHeading: 'सुरक्षित मिट्टी रिपोर्ट',
      noReportsEmpty: 'अभी कोई मिट्टी रिपोर्ट नहीं है। ऊपर अपनी लैब रिपोर्ट जोड़ें या लैब विशेषज्ञ से जांच अनुरोध भेजें।',
      verifiedBadge: 'लैब सत्यापित',
      scoreLabel: 'स्वास्थ्य स्कोर',
      labPrefix: 'लैब:',
      updateAttachmentBtn: 'रिपोर्ट फ़ाइल जोड़ें / बदलें',
      uploadingBtn: 'अपलोड हो रहा है...',
      viewReportBtn: 'अटैचमेंट देखें',
      recsHeading: 'कृषि सिफारिशें',
      statusLabels: {
        Optimal: 'उत्तम',
        Moderate: 'मध्यम',
        'Needs Attention': 'ध्यान आवश्यक',
      },
      recLowN: 'नीम लेपित यूरिया या केंचुआ खाद की विभाजित खुराक से नाइट्रोजन की पूर्ति करें।',
      recLowP: 'जड़ों के पास डीएपी (DAP) या सिंगल सुपर फॉस्फेट (SSP) का प्रयोग करें।',
      recLowK: 'फसल की मजबूती के लिए पोटाश (MOP) की अनुशंसित मात्रा डालें।',
      recHighPh: 'मिट्टी क्षारीय है; pH संतुलित करने के लिए कृषि जिप्सम और गोबर खाद मिलाएं।',
      recLowPh: 'मिट्टी अम्लीय है; विशेषज्ञ अनुसार कृषि चूना मिलाएं।',
      recLowOc: 'जैविक कार्बन बढ़ाने के लिए 3–5 टन/एकड़ सड़ी गोबर खाद और फसल अवशेष मिलाएं।',
      recBalanced: 'पोषक तत्व संतुलित हैं। जैविक मल्चिंग और सूक्ष्म पोषक जांच जारी रखें।',
    },
    seed: {
      title: 'बीज गुणवत्ता और पैकेट जांच',
      subtitle: 'बीज की वैधता तिथि, नमी, अंकुरण दर और बैच क्यूआर विवरण सत्यापित करें।',
      formHeading: 'नया बीज पैकेट जांचें',
      cropLabel: 'फसल',
      cropPlaceholder: 'उदा. कपास, सोयाबीन',
      varietyLabel: 'किस्म / हाइब्रिड',
      varietyPlaceholder: 'उदा. BG-II हाइब्रिड / JS-335',
      companyLabel: 'बीज कंपनी',
      companyPlaceholder: 'उदा. महिको / NSC',
      batchLabel: 'बैच / लॉट नंबर',
      batchPlaceholder: 'उदा. LOT-2026-441A',
      qrLabel: 'क्यूआर / टैग कोड (वैकल्पिक)',
      qrPlaceholder: 'बीज लेबल का क्यूआर या लॉट कोड दर्ज करें',
      expiryLabel: 'पैकेट समाप्ति तिथि',
      germinationLabel: 'अंकित अंकुरण (%)',
      moistureLabel: 'नमी मात्रा (%)',
      uploadLabel: 'बीज पैकेट फोटो अपलोड (वैकल्पिक)',
      choosePhotoBtn: 'फोटो अपलोड करें',
      cameraCaptureBtn: 'कैमरा से फोटो लें',
      removePhotoBtn: 'हटाएं',
      noPhotoHint: 'अभी कोई पैकेट फोटो नहीं जोड़ा गया है। साफ लेबल फोटो अपलोड करें या कैप्चर करें।',
      verifyBtn: 'जांचें और सुरक्षित करें',
      verifyingBtn: 'जांच हो रही है...',
      historyHeading: 'पिछली बीज जांचें',
      noRecordsEmpty: 'अभी तक कोई बीज जांच दर्ज नहीं है।',
      checkedOn: 'जांच तिथि',
      companyField: 'कंपनी',
      batchField: 'बैच',
      germinationField: 'अंकुरण',
      moistureField: 'नमी',
      expiryField: 'समाप्ति तिथि',
      qrField: 'क्यूआर डेटा',
      selectPrompt: 'विवरण देखने के लिए किसी जांच रिकॉर्ड पर क्लिक करें।',
      uploadedPhotoBadge: 'अपलोड किया गया बीज पैकेट फोटो',
      statusLabels: {
        'Certified Authentic': 'प्रमाणित व शुद्ध',
        'Check Moisture': 'नमी जांचें',
        Flagged: 'संदिग्ध / सावधानी',
      },
      summaryExpired: 'बीज पैकेट की समाप्ति तिथि निकल चुकी है — बुवाई न करें।',
      summaryMoisture: 'नमी या अंकुरण आदर्श सीमा से बाहर है; बुवाई से पहले गीले कपड़े में अंकुरण परीक्षण करें।',
      summaryVerified: 'लॉट की वैधता, नमी और अंकुरण गुणवत्ता मानकों के अनुरूप हैं।',
    },
    weather: {
      title: '7-दिन कृषि मौसम पूर्वानुमान',
      subtitle: 'आपके खेत के जीपीएस स्थान का लाइव मौसम और छिड़काव का सही समय।',
      sourceLabel: 'स्रोत',
      activeFarmLabel: 'खेत स्थान',
      profileFallback: 'पंजीकृत किसान प्रोफ़ाइल जीपीएस',
      refreshBtn: 'मौसम ताज़ा करें',
      loadingForecast: 'लाइव मौसम पूर्वानुमान लोड हो रहा है...',
      noForecastYet: 'अभी मौसम डेटा उपलब्ध नहीं है। पुनः ताज़ा करें।',
      humidityLabel: 'नमी',
      windLabel: 'हवा',
      rainProbLabel: 'बारिश संभावना',
      rainExpectedLabel: 'वर्षा',
      sprayWindowLabel: 'छिड़काव समय',
      advisoryHeading: 'मौसम आधारित कृषि सलाह',
      sevenDayHeading: '7-दिन का पूर्वानुमान',
      conditions: {
        Sunny: 'धूप',
        'Partly Cloudy': 'आंशिक बादल',
        'Light Rain': 'हल्की बारिश',
        Cloudy: 'बादल',
      },
      sprayLabels: {
        Ideal: 'छिड़काव के लिए उत्तम',
        Moderate: 'सामान्य',
        Avoid: 'छिड़काव टालें',
      },
      severities: {
        Advisory: 'सलाह',
        Watch: 'निगरानी',
        'Action Needed': 'तुरंत कार्रवाई',
      },
    },
    schedule: {
      title: 'स्मार्ट खेत समय-सारणी और एसएमएस रिमाइंडर',
      subtitle: 'भारतीय समय (IST) में खेती के कार्य और स्वचालित एसएमएस रिमाइंडर सेट करें।',
      newReminderBtn: 'नया रिमाइंडर जोड़ें',
      closeFormBtn: 'फॉर्म बंद करें',
      smsGatewayReady: 'लाइव एसएमएस गेटवे सक्रिय',
      smsGatewayMissing: 'सर्वर पर एसएमएस गेटवे कॉन्फ़िगरेशन बाकी है',
      istTimeLabel: 'वर्तमान समय (IST)',
      registeredMobileLabel: 'पंजीकृत एसएमएस नंबर',
      mobileVerified: 'सत्यापित',
      mobileNotVerified: 'असत्यापित',
      manageMobileBtn: 'प्रोफ़ाइल में बदलें',
      sendTestSmsBtn: 'टेस्ट एसएमएस भेजें',
      sendingTestBtn: 'भेजा जा रहा है...',
      syncStatusBtn: 'स्थिति सिंक करें',
      syncingBtn: 'सिंक हो रहा है...',
      addFarmPrompt: 'रिमाइंडर बनाने से पहले कम से कम एक खेत जोड़ें।',
      goToFarmsBtn: 'खेत जोड़ें',
      formTitleNew: 'नया स्मार्ट खेत रिमाइंडर बनाएं',
      formTitleEdit: 'खेत रिमाइंडर संपादित करें',
      farmLabel: 'खेत चुनें',
      cropLabel: 'फसल का नाम',
      cropPlaceholder: 'उदा. सोयाबीन, गेहूँ',
      taskTitleLabel: 'कार्य का शीर्षक',
      taskTitlePlaceholder: 'उदा. डीएपी और यूरिया खाद डालना',
      categoryLabel: 'श्रेणी',
      dateLabel: 'रिमाइंडर तारीख (IST)',
      timeLabel: 'रिमाइंडर समय (IST)',
      langLabel: 'एसएमएस भाषा',
      descLabel: 'विवरण / निर्देश (वैकल्पिक)',
      descPlaceholder: 'मात्रा, उपकरण या खेत ब्लॉक विवरण...',
      smsToggleLabel: 'मेरे पंजीकृत मोबाइल पर स्वचालित एसएमएस रिमाइंडर भेजें',
      smsConsentLabel: 'मैं अपने पंजीकृत नंबर पर निर्धारित समय पर कृषि एसएमएस प्राप्त करने की स्पष्ट सहमति देता हूं।',
      saveReminderBtn: 'रिमाइंडर सुरक्षित करें',
      updateReminderBtn: 'रिमाइंडर अपडेट करें',
      savingBtn: 'सुरक्षित हो रहा है...',
      upcomingTab: 'आगामी',
      completedTab: 'पूर्ण',
      logsTab: 'एसएमएस डिलीवरी लॉग',
      noUpcoming: 'कोई आगामी रिमाइंडर नहीं है। नया रिमाइंडर जोड़ने के लिए ऊपर क्लिक करें।',
      noCompleted: 'अभी कोई पूर्ण रिमाइंडर नहीं है।',
      noLogs: 'अभी तक कोई एसएमएस लॉग दर्ज नहीं है।',
      markDone: 'पूर्ण चिह्नित करें',
      markUndone: 'पुनः खोलें',
      editBtn: 'संपादित करें',
      cancelSmsBtn: 'एसएमएस रद्द करें',
      deleteBtn: 'हटाएं',
      confirmDelete: 'क्या आप इस रिमाइंडर को हमेशा के लिए हटाना चाहते हैं?',
      attemptLabel: 'प्रयास',
      categories: {
        Irrigation: 'सिंचाई',
        Fertilizer: 'उर्वरक / खाद',
        Pesticide: 'कीटनाशक छिड़काव',
        Sowing: 'बुवाई',
        Harvesting: 'कटाई',
        'Soil Testing': 'मिट्टी जांच',
        'Crop Inspection': 'फसल निरीक्षण',
        Other: 'अन्य कृषि कार्य',
      },
      smsStatusLabels: {
        disabled: 'केवल ऐप में',
        scheduled: 'एसएमएस निर्धारित',
        sending: 'भेजा जा रहा है',
        retrying: 'पुनः प्रयास',
        sent: 'एसएमएस भेजा गया',
        failed: 'विफल',
        expired: 'समय समाप्त',
        cancelled: 'रद्द',
      },
    },
    market: {
      title: 'लाइव मंडी बाजार भाव',
      subtitle: 'आधिकारिक AGMARKNET थोक कृषि जिंस भाव (₹/क्विंटल) और मूल्य अलर्ट।',
      refreshBtn: 'भाव ताज़ा करें',
      refreshingBtn: 'ताज़ा हो रहा है...',
      stateLabel: 'राज्य',
      allStates: 'सभी राज्य',
      districtLabel: 'जिला',
      districtPlaceholder: 'उदा. नासिक',
      marketLabel: 'मंडी नाम',
      marketPlaceholder: 'उदा. लासलगांव',
      commodityLabel: 'फसल / जिंस',
      commodityPlaceholder: 'उदा. प्याज, सोयाबीन',
      applyFilterBtn: 'लाइव भाव देखें',
      avgModalLabel: 'औसत मॉडल भाव',
      highestMaxLabel: 'अधिकतम भाव',
      lowestMinLabel: 'न्यूनतम भाव',
      recordsShownLabel: 'मंडी रिकॉर्ड',
      perQuintal: '/ क्विंटल',
      sourceLabel: 'लाइव स्रोत',
      lastUpdatedLabel: 'अपडेट',
      saveToDbBtn: 'भाव सुरक्षित करें',
      savingDbBtn: 'सुरक्षित हो रहा है...',
      savedNoticePrefix: 'इतिहास में सुरक्षित रिकॉर्ड:',
      priceAlertBtn: 'लक्ष्य मूल्य अलर्ट जोड़ें',
      loadingText: 'लाइव मंडी भाव लोड हो रहे हैं...',
      emptyText: 'चुने गए फ़िल्टर के लिए कोई मंडी भाव नहीं मिला। कृपया फ़िल्टर बदलकर पुनः प्रयास करें।',
      colCommodity: 'जिंस व किस्म',
      colMandi: 'मंडी व जिला',
      colMin: 'न्यूनतम ₹',
      colModal: 'मॉडल ₹',
      colMax: 'अधिकतम ₹',
      colDate: 'आवक तिथि',
    },
    schemes: {
      title: 'सरकारी कृषि योजनाएं',
      subtitle: 'प्रमुख केंद्र और राज्य किसान कल्याण योजनाएं, फसल बीमा और सब्सिडी जानकारी।',
      allFilter: 'सभी योजनाएं',
      savedFilter: 'सुरक्षित',
      searchPlaceholder: 'पीएम-किसान, फसल बीमा, सिंचाई, मिट्टी स्वास्थ्य खोजें...',
      emptyText: 'आपकी खोज से मिलती कोई योजना नहीं मिली।',
      deadlineLabel: 'समय-सीमा',
      benefitsLabel: 'प्रमुख लाभ',
      eligibilityLabel: 'पात्रता',
      saveBtn: 'सुरक्षित करें',
      savedBtn: 'सुरक्षित',
      applyDetailsBtn: 'पात्रता व आधिकारिक लिंक',
      categories: {
        All: 'सभी',
        'Income Support': 'आय सहायता',
        'Crop Insurance': 'फसल बीमा',
        Irrigation: 'सिंचाई',
        'Soil & Credit': 'मिट्टी व ऋण',
      },
    },
    infoModal: {
      ministryLabel: 'मंत्रालय / विभाग',
      descriptionLabel: 'योजना विवरण',
      benefitsLabel: 'लाभ',
      eligibilityLabel: 'पात्रता मापदंड',
      docsLabel: 'आवश्यक दस्तावेज़',
      officialUrlLabel: 'आधिकारिक सरकारी पोर्टल',
      openPortalBtn: 'आधिकारिक पोर्टल खोलें',
      saveBtn: 'योजना सुरक्षित करें',
      savedBtn: 'प्रोफ़ाइल में सुरक्षित',
      closeBtn: 'बंद करें',
    },
    profile: {
      title: 'किसान प्रोफ़ाइल और सेटिंग्स',
      subtitle: 'अपनी पहचान, जीपीएस स्थान, भाषा, सूचना सेटिंग्स और डेटा गोपनीयता प्रबंधित करें।',
      signOutBtn: 'लॉग आउट',
      farmerFallback: 'किसान',
      farmsCountSuffix: 'खेत',
      acresLabel: 'एकड़',
      idPrefix: 'आईडी',
      uploadPhotoBtn: 'फोटो अपलोड करें',
      uploadingBtn: 'अपलोड हो रहा है...',
      photoReadyMsg: 'फोटो अपलोड हो गया। लागू करने के लिए प्रोफ़ाइल सुरक्षित करें दबाएं।',
      fullNameLabel: 'पूरा नाम',
      mobileLabel: 'पंजीकृत मोबाइल नंबर (एसएमएस नंबर)',
      verifiedBadge: 'सत्यापित',
      unverifiedBadge: 'असत्यापित',
      otpNeededBadge: 'बदलने के लिए OTP आवश्यक',
      sendOtpBtn: 'OTP भेजें',
      sendingOtpBtn: 'भेजा जा रहा है...',
      otpSecurityHint: 'सुरक्षा के लिए, पंजीकृत मोबाइल नंबर बदलने हेतु पहले OTP सत्यापन आवश्यक है।',
      otpPlaceholder: '6-अंकीय OTP दर्ज करें',
      verifyOtpBtn: 'OTP सत्यापित करें',
      verifyingOtpBtn: 'जांच हो रही है...',
      otpSentPrefix: 'सत्यापन OTP भेजा गया:',
      mobileVerifiedPrefix: 'मोबाइल नंबर सत्यापित और अपडेट हो गया:',
      stateLabel: 'राज्य',
      districtLabel: 'जिला',
      villageLabel: 'गाँव / शहर',
      preferredLangLabel: 'पसंदीदा भाषा',
      latLabel: 'जीपीएस अक्षांश',
      lngLabel: 'जीपीएस देशांतर',
      detectGpsBtn: 'मेरा जीपीएस खोजें',
      smsConsentTitle: 'स्वचालित खेत रिमाइंडर एसएमएस की सहमति',
      smsConsentDesc: 'मैं कृषि मित्र एआई को मेरी चुनी भाषा में पंजीकृत मोबाइल नंबर पर निर्धारित एसएमएस भेजने की अनुमति देता हूं।',
      smsGatewayNoticePrefix: 'एसएमएस गेटवे स्थिति: सर्वर सीक्रेट्स अधूरे हैं —',
      saveProfileBtn: 'प्रोफ़ाइल सुरक्षित करें',
      savingBtn: 'सुरक्षित हो रहा है...',
      profileSavedMsg: 'किसान प्रोफ़ाइल सफलतापूर्वक सुरक्षित हो गई।',
      notifPrefsTitle: 'सूचना और अलर्ट प्राथमिकताएं',
      notifPrefsSubtitle: 'चुनें कि किन सेवाओं से आपको इन-ऐप और ब्राउज़र अलर्ट मिलने चाहिए।',
      importantAlertsLabel: 'महत्वपूर्ण अलर्ट (मौसम खतरा, लैब रिपोर्ट, देय कार्य, मंडी लक्ष्य)',
      regularUpdatesLabel: 'सामान्य अपडेट (सुरक्षित रिकॉर्ड, समुदाय संदेश)',
      pushNotifLabel: 'ब्राउज़र पुश अलर्ट चालू करें (टैब खुले रहने पर)',
      pushNotifUnsupported: 'इस ब्राउज़र में Notification API समर्थित नहीं है।',
      pushNotifDenied: 'ब्राउज़र सेटिंग्स में सूचना अनुमति बंद है। ऐप के भीतर सूचनाएं चालू रहेंगी।',
      pushServerNote: 'नोट: ब्राउज़र बंद होने पर बैकग्राउंड पुश के लिए सर्वर VAPID सेटअप आवश्यक है; इन-ऐप सूचनाएं तुरंत काम करती हैं।',
      servicesToggleTitle: 'सक्रिय सेवाएं',
      savePrefsBtn: 'प्राथमिकताएं सुरक्षित करें',
      prefsSavedMsg: 'सूचना प्राथमिकताएं सुरक्षित हो गईं।',
      privacySectionTitle: 'डेटा गोपनीयता और खाता नियंत्रण',
      privacySectionSubtitle: 'अपने व्यक्तिगत खेत रिकॉर्ड निर्यात करें या खाता डेटा हटाने का अनुरोध करें।',
      exportDataBtn: 'डेटा निर्यात अनुरोध',
      deleteAccountBtn: 'खाता डेटा हटाएं',
      confirmDeleteAccount: 'इससे आपकी प्रोफ़ाइल, खेत, मिट्टी रिपोर्ट, बीज जांच, कार्य और सर्वर रिमाइंडर हट जाएंगे। क्या आप जारी रखना चाहते हैं?',
      privacyRequestSubmitted: 'गोपनीयता अनुरोध दर्ज कर लिया गया।',
      accountDeletedMsg: 'खाता डेटा साफ़ हो गया। लॉग आउट किया जा रहा है।',
    },
    subscriptions: {
      onlyTwoPaidBanner: 'केवल कृषि छात्र और लैब विशेषज्ञ मॉड्यूल सशुल्क हैं। किसानों के लिए बाकी सभी सुविधाएं 100% निःशुल्क हैं।',
      freeForeverNote: 'किसानों के लिए हमेशा निःशुल्क',
      studentsTitle: 'कृषि छात्र पोर्टल सदस्यता',
      studentsDesc: 'छात्र सत्यापन, नज़दीकी किसान सहायता, क्षेत्रीय शोध और ज्ञान साझाकरण अनलॉक करें।',
      labsTitle: 'लैब विशेषज्ञ एवं प्रयोगशाला सदस्यता',
      labsDesc: 'सत्यापित मिट्टी लैब डायरेक्टरी, नमूना अनुरोध प्रबंधन, सत्यापित रिपोर्ट प्रकाशन और एनालिटिक्स अनलॉक करें।',
      monthlyLabel: 'मासिक प्लान',
      yearlyLabel: 'वार्षिक प्लान',
      saveYearlyBadge: 'वार्षिक बचत',
      perMonth: '/ माह',
      perYear: '/ वर्ष',
      selectPlanHeading: '1. बिलिंग प्लान चुनें',
      legalHeading: '2. आयु और कानूनी सहमति (आवश्यक)',
      age18Label: 'मैं पुष्टि करता/करती हूं कि मेरी आयु 18 वर्ष या उससे अधिक है।',
      termsLabelPrefix: 'मैंने पढ़ा है और सहमत हूं: ',
      termsLinkText: 'नियम एवं शर्तें',
      privacyLabelPrefix: 'मैं डेटा प्रोसेसिंग हेतु सहमत हूं: ',
      privacyLinkText: 'गोपनीयता नीति',
      consentNote: 'अनुपालन के लिए आपकी सहमति की तिथि और संस्करण सुरक्षित रखे जाते हैं।',
      payNowBtn: 'सत्यापित भुगतान के लिए आगे बढ़ें',
      processingPayBtn: 'सुरक्षित चेकआउट खुल रहा है...',
      gatewayUnconfiguredTitle: 'सर्वर पर ऑनलाइन भुगतान गेटवे सेट नहीं है',
      gatewayUnconfiguredDesc: 'सशुल्क सदस्यता सक्रिय करने के लिए सर्वर सीक्रेट्स में RAZORPAY_KEY_ID और RAZORPAY_KEY_SECRET जोड़ना आवश्यक है। सभी किसान सेवाएं पूरी तरह निःशुल्क हैं।',
      activeBadge: 'सक्रिय सदस्यता',
      cancelledBadge: 'रद्द',
      expiredBadge: 'समाप्त',
      validUntilLabel: 'वैध / नवीनीकरण तिथि',
      cancelSubBtn: 'सदस्यता रद्द करें',
      cancellingBtn: 'रद्द हो रहा है...',
      adminBypassBanner: 'एडमिन मोड सक्रिय: मूल्य प्रबंधन और सत्यापन कतार उपलब्ध है।',
      adminPricingTitle: 'एडमिन प्लान मूल्य सेटिंग्स',
      monthlyPriceInput: 'मासिक शुल्क (₹ INR)',
      yearlyPriceInput: 'वार्षिक शुल्क (₹ INR)',
      savePricesBtn: 'प्लान मूल्य अपडेट करें',
      pricesSavedMsg: 'सदस्यता प्लान मूल्य अपडेट हो गए।',
      termsModalTitle: 'कृषि मित्र एआई — सशुल्क मॉड्यूल नियम एवं शर्तें (v2026-12)',
      privacyModalTitle: 'कृषि मित्र एआई — गोपनीयता और डेटा सुरक्षा नीति (v2026-12)',
      termsContent: [
        '1. दायरा: केवल कृषि छात्र और लैब विशेषज्ञ पोर्टल के लिए सक्रिय सदस्यता आवश्यक है। किसानों की सभी सेवाएं (डैशबोर्ड, एआई सहायक, मौसम, मिट्टी, बीज, खेत, समय-सारणी, मंडी भाव, योजनाएं) निःशुल्क हैं।',
        '2. पात्रता (18+): छात्र व लैब सदस्यता के लिए उपयोगकर्ता की आयु कम से कम 18 वर्ष होनी आवश्यक है और शैक्षणिक या लैब प्रमाण सही होने चाहिए।',
        '3. शुल्क व रद्दीकरण: भुगतान से पहले स्पष्ट मासिक या वार्षिक ₹ शुल्क दिखाया जाता है। आप कभी भी नवीनीकरण रद्द कर सकते हैं।',
        '4. सत्यापन: सदस्यता पोर्टल एक्सेस खोलती है, जबकि सत्यापित बैज व्यवस्थापक की जांच के बाद ही दिया जाता है।',
      ],
      privacyContent: [
        '1. सीमित डेटा संग्रह: केवल कृषि सलाह, प्रोफ़ाइल और सहमति-आधारित संपर्क के लिए आवश्यक जानकारी ली जाती है।',
        '2. सहमति-आधारित संपर्क: मोबाइल नंबर व ईमेल आपकी स्पष्ट सहमति या स्वीकृत कनेक्शन के बिना साझा नहीं होते।',
        '3. भुगतान सुरक्षा: कार्ड/UPI विवरण एन्क्रिप्टेड Razorpay गेटवे पर प्रोसेस होते हैं।',
        '4. उपयोगकर्ता अधिकार: आप किसान प्रोफ़ाइल → डेटा गोपनीयता नियंत्रण से अपना डेटा निर्यात या हटा सकते हैं।',
      ],
      closeBtn: 'बंद करें',
      manageSubBtn: 'सदस्यता व प्लान',
    },
    notifications: {
      title: 'सूचनाएं',
      unreadLabel: 'अपठित',
      markAllRead: 'सभी पठित करें',
      emptyTitle: 'अभी कोई नई सूचना नहीं है। सभी सेवाओं के अलर्ट यहाँ दिखेंगे।',
      deleteAria: 'सूचना हटाएं',
      importantBadge: 'महत्वपूर्ण',
      istSuffix: 'IST',
      serviceNames: {
        farms: 'मेरे खेत',
        advice: 'व्यक्तिगत सलाह',
        weather: 'मौसम चेतावनी',
        soil: 'मिट्टी स्वास्थ्य',
        seed: 'बीज जांच',
        schedule: 'खेत समय-सारणी',
        market: 'मंडी भाव',
        schemes: 'सरकारी योजनाएं',
        students: 'कृषि छात्र',
        labs: 'लैब विशेषज्ञ',
        assistant: 'एआई सहायक अलर्ट',
      },
    },
    voice: {
      micDenied: 'माइक्रोफ़ोन अनुमति अस्वीकृत हुई। कृपया ब्राउज़र सेटिंग्स में माइक्रोफ़ोन अनुमति दें या एआई सहायक में लिखें।',
      micNotFound: 'इस डिवाइस पर कोई माइक्रोफ़ोन नहीं मिला।',
      micUnavailable: 'इस ब्राउज़र में वॉइस पहचान उपलब्ध नहीं है। कृपया एआई सहायक में लिखकर पूछें।',
      micNetworkErr: 'वॉइस सेवा में नेटवर्क त्रुटि हुई। कृपया इंटरनेट जांचकर पुनः प्रयास करें।',
      micNoSpeech: 'कोई आवाज़ सुनाई नहीं दी। माइक बटन दबाकर स्पष्ट बोलें।',
      checkingMic: 'माइक्रोफ़ोन जांचा जा रहा है...',
      speakHint: 'अपनी चुनी भाषा (हिंदी/मराठी/अंग्रेज़ी) में बोलें।',
      readAloudBtn: 'सुनें',
      stopReadingBtn: 'रोकें',
      askByVoiceBtn: 'बोलें',
      stopListeningBtn: 'सुन रहा है...',
    },
    toasts: {
      farmCreated: 'खेत सफलतापूर्वक सुरक्षित हुआ।',
      farmUpdated: 'खेत विवरण अपडेट हो गया।',
      farmDeleted: 'खेत हटाया गया।',
      soilSaved: 'मिट्टी रिपोर्ट सुरक्षित हो गई।',
      soilUpdated: 'मिट्टी रिपोर्ट अपडेट हो गई।',
      seedVerified: 'बीज पैकेट जांच सुरक्षित हो गई।',
      reminderSaved: 'खेत रिमाइंडर सुरक्षित हो गया।',
      reminderCompleted: 'रिमाइंडर स्थिति अपडेट हुई।',
      reminderCancelled: 'एसएमएस रिमाइंडर रद्द किया गया।',
      reminderDeleted: 'रिमाइंडर हटाया गया।',
      testSmsSent: 'पंजीकृत मोबाइल पर टेस्ट एसएमएस भेजा गया।',
      testSmsFailed: 'टेस्ट एसएमएस नहीं भेजा जा सका।',
      profileSaved: 'प्रोफ़ाइल सफलतापूर्वक सुरक्षित हुई।',
      schemeSaved: 'योजना प्रोफ़ाइल में सुरक्षित की गई।',
      schemeRemoved: 'योजना सूची से हटाई गई।',
      marketSaved: 'मंडी भाव इतिहास में सुरक्षित किए गए।',
      marketAlertCreated: 'मंडी मूल्य अलर्ट जोड़ा गया।',
      studentSaved: 'छात्र पंजीकरण और सत्यापन सबमिट हुआ।',
      labSaved: 'लैब पंजीकरण सबमिट हुआ।',
      expertSaved: 'विशेषज्ञ पंजीकरण सबमिट हुआ।',
      soilReqSubmitted: 'मिट्टी जांच अनुरोध प्रयोगशाला को भेजा गया।',
      soilReqUpdated: 'मिट्टी जांच अनुरोध स्थिति अपडेट हुई।',
      labReportPublished: 'सत्यापित मिट्टी रिपोर्ट प्रकाशित हुई।',
      connectionSent: 'कनेक्शन अनुरोध भेजा गया।',
      connectionUpdated: 'कनेक्शन उत्तर सुरक्षित हुआ।',
      messageSent: 'संदेश भेजा गया।',
      subActivated: 'सदस्यता सत्यापित और सक्रिय हो गई।',
      subCancelled: 'सदस्यता रद्द कर दी गई।',
      prefsSaved: 'सूचना प्राथमिकताएं अपडेट हो गईं।',
      notifDeleted: 'सूचना हटाई गई।',
      actionFailed: 'कार्य पूरा नहीं हो सका। कृपया पुनः प्रयास करें।',
    },
  },
  mr: {
    header: {
      openMenu: 'मेनू उघडा',
      notifications: 'सूचना',
      switchToDark: 'डार्क मोड सुरू करा',
      switchToLight: 'लाइट मोड सुरू करा',
      darkEnabledNotice: 'डार्क मोड सक्रिय झाला.',
      lightEnabledNotice: 'लाइट मोड सक्रिय झाला.',
      helpline: 'किसान हेल्पलाइन',
      profile: 'शेतकरी प्रोफाइल',
      signOut: 'लॉग आउट',
      lightLabel: 'लाइट',
      darkLabel: 'डार्क',
    },
    authGate: {
      brandSubtitle: 'स्मार्ट शेती व कृषी सल्लागार',
      verifyTitle: 'तुमचा ईमेल सत्यापित करा',
      verifyBodyPrefix: 'आम्ही सत्यापन लिंक पाठवली आहे:',
      verifyBodySuffix: 'तुमचा इनबॉक्स उघडा, लिंकवर क्लिक करा आणि खालील स्थिती तपासा.',
      checkStatusBtn: 'सत्यापन स्थिती तपासा',
      checkingBtn: 'तपासत आहे...',
      resendEmailBtn: 'सत्यापन ईमेल पुन्हा पाठवा',
      backToSignIn: 'साइन इनवर परत जा',
      resendSuccess: 'सत्यापन ईमेल पुन्हा पाठवला. कृपया इनबॉक्स किंवा स्पॅम फोल्डर पहा.',
      stillPending: 'ईमेल सत्यापन अद्याप प्रलंबित आहे. कृपया आधी ईमेलमधील लिंकवर क्लिक करा.',
      welcomeTitle: 'कृषी मित्र एआय मध्ये स्वागत आहे',
      welcomeSubtitle: 'शेतकऱ्यांसाठी पीक, माती, बियाणे, हवामान, बाजारभाव व एआय सुविधा १००% मोफत आहेत.',
      loginTab: 'साइन इन',
      registerTab: 'नवीन शेतकरी खाते तयार करा',
      fullNameLabel: 'पूर्ण नाव',
      fullNamePlaceholder: 'उदा. रमेश पाटील',
      mobileLabel: 'मोबाइल क्रमांक (भारत)',
      mobilePlaceholder: '+91 98234 51782',
      preferredLangLabel: 'पसंतीची भाषा',
      emailLabel: 'ईमेल पत्ता',
      emailPlaceholder: 'farmer@example.com',
      passwordLabel: 'पासवर्ड',
      passwordPlaceholder: 'किमान ६ अक्षरे',
      forgotPasswordBtn: 'पासवर्ड विसरलात?',
      signInBtn: 'साइन इन करा',
      createAccountBtn: 'मोफत शेतकरी खाते तयार करा',
      pleaseWait: 'कृपया प्रतीक्षा करा...',
      orContinueWith: 'किंवा',
      continueGoogleBtn: 'Google सह सुरू ठेवा',
      enterEmailFirst: 'पासवर्ड रीसेट करण्यासाठी कृपया आधी तुमचा ईमेल लिहा.',
      resetSentPrefix: 'पासवर्ड रीसेट लिंक पाठवली: ',
      registerConsentNote: 'खाते तयार करून तुम्ही आवश्यक खाते सुरक्षा ईमेल मिळण्यास संमती देता.',
      errAlreadyInUse: 'हा ईमेल आधीपासून नोंदणीकृत आहे. कृपया साइन इन करा.',
      errInvalidCreds: 'ईमेल किंवा पासवर्ड चुकीचा आहे. कृपया पुन्हा तपासा.',
      errWeakPass: 'पासवर्ड किमान ६ अक्षरांचा असावा.',
      errPopupClosed: 'Google साइन-इन विंडो पूर्ण होण्यापूर्वीच बंद झाली.',
    },
    farms: {
      title: 'माझी शेते',
      subtitle: 'शेतांचे गट, मातीचा प्रकार, पेरणी तारीख आणि अचूक जीपीएस स्थान व्यवस्थापित करा.',
      addNewPlotBtn: 'नवीन शेत जोडा',
      cancelAddBtn: 'रद्द करा',
      noPlotsTitle: 'अद्याप कोणतेही शेत नोंदणीकृत नाही',
      noPlotsDesc: 'पीक सल्ला, हवामान सूचना आणि माती तपासणीसाठी तुमचे पहिले शेत जोडा.',
      addFirstBtn: 'तुमचे पहिले शेत जोडा',
      totalPlotsLabel: 'नोंदणीकृत शेते',
      totalAcreageLabel: 'एकूण क्षेत्रफळ',
      soilTypeLabel: 'मातीचा प्रकार',
      primaryCropLabel: 'मुख्य पीक',
      irrigationLabel: 'सिंचन',
      editBtn: 'संपादन करा',
      deleteBtn: 'हटवा',
      confirmDeletePrompt: 'हे शेत काढून टाकायचे आहे का?',
      formTitleNew: 'नवीन शेत नोंदणी करा',
      formTitleEdit: 'शेत माहिती अद्ययावत करा',
      farmNameLabel: 'शेताचे नाव',
      farmNamePlaceholder: 'उदा. उत्तर कापूस गट',
      locationLabel: 'गाव / तालुका / जिल्हा',
      locationPlaceholder: 'उदा. ओझर, निफाड, नाशिक',
      areaLabel: 'क्षेत्रफळ',
      unitLabel: 'एकक',
      unitAcres: 'एकर',
      unitHectares: 'हेक्टर',
      soilSelectLabel: 'मातीचा प्रकार',
      primaryCropInputLabel: 'मुख्य पीक',
      cropStageLabel: 'पिकाची अवस्था',
      sowingDateLabel: 'पेरणीची तारीख',
      irrigationSelectLabel: 'सिंचन पद्धत',
      multiCropsLabel: 'सर्व सक्रिय पिके (स्वल्पविरामाने वेगळी लिहा)',
      multiCropsPlaceholder: 'उदा. सोयाबीन, गहू, हरभरा',
      gpsPickerLabel: 'जीपीएस स्थान निवडा किंवा ऑटो-डिटेक्ट करा',
      detectGpsBtn: 'माझे जीपीएस शोधा',
      detectingGps: 'शोधत आहे...',
      gpsGridHint: 'शेताचा जीपीएस पिन सेट करण्यासाठी खालील ग्रीडमध्ये कुठेही टॅप करा.',
      latLabel: 'अक्षांश (Latitude)',
      lngLabel: 'रेखांश (Longitude)',
      savePlotBtn: 'शेत जतन करा',
      updatePlotBtn: 'बदल जतन करा',
      savingBtn: 'जतन होत आहे...',
      cancelBtn: 'रद्द करा',
      geoUnsupported: 'या ब्राउझरवर जीपीएस उपलब्ध नाही.',
      geoDenied: 'लोकेशन परवानगी नाकारली गेली. कृपया ग्रीडवर टॅप करा किंवा निर्देशांक लिहा.',
      soilTypes: ['काळी कसदार माती', 'गाळाची दोमट', 'तांबडी माती', 'वालुकामय दोमट', 'चिकणमाती', 'जांभी माती'],
      cropStages: ['पेरणीपूर्व मशागत', 'उगवण अवस्था', 'वाढीची अवस्था', 'फुलोरा व शेंगा/फळे', 'पक्वता व काढणी'],
      irrigationMethods: ['ठिबक सिंचन', 'तुषार सिंचन', 'पाट पाणी / कालवा', 'जिरायत / पावसावर', 'विहीर / बोअरवेल'],
    },
    soil: {
      title: 'माती आरोग्य व प्रयोगशाळा अहवाल',
      subtitle: 'मातीचा pH, एनपीके पोषकद्रव्ये, सेंद्रिय कर्ब आणि सत्यापित लॅब शिफारसी पहा.',
      uploadReportBtn: 'नवीन माती अहवाल जोडा',
      closeFormBtn: 'फॉर्म बंद करा',
      noFarmsNotice: 'माती अहवाल जोडण्यासाठी आधी किमान एक शेत नोंदणी करा.',
      goToFarmsBtn: 'माझी शेते उघडा',
      formHeading: 'माती प्रयोगशाळा अहवाल नोंदवा',
      selectFarmLabel: 'शेत निवडा',
      testDateLabel: 'तपासणी तारीख',
      labNameLabel: 'प्रयोगशाळेचे नाव',
      labNamePlaceholder: 'उदा. जिल्हा माती परीक्षण प्रयोगशाळा, नाशिक',
      phLabel: 'मातीचा pH',
      ocLabel: 'सेंद्रिय कर्ब (%)',
      nLabel: 'नायट्रोजन (kg/ha)',
      pLabel: 'फॉस्फरस (kg/ha)',
      kLabel: 'पालाश (kg/ha)',
      uploadFileLabel: 'लॅब अहवाल PDF किंवा फोटो अपलोड करा (ऐच्छिक)',
      fileSelectedPrefix: 'निवडलेली फाइल:',
      saveReportBtn: 'माती अहवाल जतन करा',
      savingBtn: 'जतन होत आहे...',
      listHeading: 'जतन केलेले माती अहवाल',
      noReportsEmpty: 'अद्याप कोणताही माती अहवाल नाही. वर तुमचा अहवाल जोडा किंवा लॅब तज्ज्ञांकडे तपासणी विनंती पाठवा.',
      verifiedBadge: 'लॅब सत्यापित',
      scoreLabel: 'आरोग्य गुण',
      labPrefix: 'प्रयोगशाळा:',
      updateAttachmentBtn: 'अहवाल फाइल जोडा / बदला',
      uploadingBtn: 'अपलोड होत आहे...',
      viewReportBtn: 'फाइल पहा',
      recsHeading: 'कृषी शिफारसी',
      statusLabels: {
        Optimal: 'उत्तम',
        Moderate: 'मध्यम',
        'Needs Attention': 'लक्ष देणे आवश्यक',
      },
      recLowN: 'निंबोळी कोटेड युरिया किंवा गांडूळ खताद्वारे नायट्रोजनची विभागून मात्रा द्या.',
      recLowP: 'मुळांजवळ डीएपी (DAP) किंवा सिंगल सुपर फॉस्फेट (SSP) वापरा.',
      recLowK: 'पिकाच्या प्रतिकारशक्तीसाठी म्युरेट ऑफ पोटॅश (MOP) ची मात्रा द्या.',
      recHighPh: 'माती चोपण/क्षारीय आहे; pH सुधारण्यासाठी जिप्सम आणि शेणखत वापरा.',
      recLowPh: 'माती आम्लधर्मी आहे; तज्ज्ञांच्या सल्ल्याने कृषी चुना मिसळा.',
      recLowOc: 'सेंद्रिय कर्ब वाढवण्यासाठी एकरी ३–५ टन कुजलेले शेणखत व पीक अवशेष जमिनीत गाडा.',
      recBalanced: 'पोषकद्रव्ये संतुलित आहेत. सेंद्रिय आच्छादन आणि सूक्ष्म अन्नद्रव्य तपासणी सुरू ठेवा.',
    },
    seed: {
      title: 'बियाणे गुणवत्ता व पॅकेट तपासणी',
      subtitle: 'बियाण्याची मुदत, ओलावा, उगवण क्षमता आणि बॅच क्यूआर तपशील तपासा.',
      formHeading: 'नवीन बियाणे पॅकेट तपासा',
      cropLabel: 'पीक',
      cropPlaceholder: 'उदा. कापूस, सोयाबीन',
      varietyLabel: 'वाण / संकरित जात',
      varietyPlaceholder: 'उदा. BG-II / JS-335',
      companyLabel: 'बियाणे कंपनी',
      companyPlaceholder: 'उदा. महिको / महाबीज',
      batchLabel: 'बॅच / लॉट क्रमांक',
      batchPlaceholder: 'उदा. LOT-2026-441A',
      qrLabel: 'क्यूआर / टॅग संदर्भ (ऐच्छिक)',
      qrPlaceholder: 'बियाणे लेबलवरील क्यूआर कोड लिहा',
      expiryLabel: 'पॅकेट अंतिम मुदत',
      germinationLabel: 'उगवण क्षमता (%)',
      moistureLabel: 'ओलावा प्रमाण (%)',
      uploadLabel: 'बियाणे पॅकेट फोटो अपलोड (ऐच्छिक)',
      choosePhotoBtn: 'फोटो अपलोड करा',
      cameraCaptureBtn: 'कॅमेऱ्याने फोटो काढा',
      removePhotoBtn: 'काढा',
      noPhotoHint: 'अद्याप कोणताही पॅकेट फोटो जोडलेला नाही. लेबलचा स्पष्ट फोटो अपलोड किंवा कॅप्चर करा.',
      verifyBtn: 'तपासा व जतन करा',
      verifyingBtn: 'तपासत आहे...',
      historyHeading: 'मागील तपासण्या',
      noRecordsEmpty: 'अद्याप कोणतीही बियाणे तपासणी नोंदवलेली नाही.',
      checkedOn: 'तपासणी दिनांक',
      companyField: 'कंपनी',
      batchField: 'बॅच',
      germinationField: 'उगवण',
      moistureField: 'ओलावा',
      expiryField: 'अंतिम मुदत',
      qrField: 'क्यूआर डेटा',
      selectPrompt: 'संपूर्ण माहिती पाहण्यासाठी एका तपासणी नोंदीवर क्लिक करा.',
      uploadedPhotoBadge: 'अपलोड केलेला बियाणे पॅकेट फोटो',
      statusLabels: {
        'Certified Authentic': 'प्रमाणित व शुद्ध',
        'Check Moisture': 'ओलावा तपासा',
        Flagged: 'सावधान / संशयास्पद',
      },
      summaryExpired: 'बियाणे पॅकेटची मुदत संपली आहे — पेरणी टाळा.',
      summaryMoisture: 'ओलावा किंवा उगवण प्रमाण आदर्श मर्यादेबाहेर आहे; पेरणीपूर्वी ओल्या कापडात उगवण चाचणी करा.',
      summaryVerified: 'बियाणे लॉटची मुदत, ओलावा आणि उगवण क्षमता मानकांनुसार योग्य आहे.',
    },
    weather: {
      title: '७-दिवसांचा कृषी हवामान अंदाज',
      subtitle: 'तुमच्या शेताच्या जीपीएस स्थानाचा थेट हवामान अंदाज व फवारणीसाठी सुरक्षित वेळ.',
      sourceLabel: 'स्रोत',
      activeFarmLabel: 'शेत स्थान',
      profileFallback: 'नोंदणीकृत शेतकरी प्रोफाइल जीपीएस',
      refreshBtn: 'अंदाज ताजा करा',
      loadingForecast: 'थेट हवामान अंदाज लोड होत आहे...',
      noForecastYet: 'सध्या हवामान माहिती उपलब्ध नाही. पुन्हा ताजा करा.',
      humidityLabel: 'आर्द्रता',
      windLabel: 'वारा',
      rainProbLabel: 'पाऊस शक्यता',
      rainExpectedLabel: 'पाऊस',
      sprayWindowLabel: 'फवारणी स्थिती',
      advisoryHeading: 'हवामान आधारित शेती सल्ला',
      sevenDayHeading: '७-दिवसांचा अंदाज',
      conditions: {
        Sunny: 'स्वच्छ सूर्यप्रकाश',
        'Partly Cloudy': 'अंशत: ढगाळ',
        'Light Rain': 'हलका पाऊस',
        Cloudy: 'ढगाळ',
      },
      sprayLabels: {
        Ideal: 'फवारणीसाठी उत्तम',
        Moderate: 'मध्यम',
        Avoid: 'फवारणी टाळा',
      },
      severities: {
        Advisory: 'सल्ला',
        Watch: 'लक्ष ठेवा',
        'Action Needed': 'तात्काळ कृती',
      },
    },
    schedule: {
      title: 'स्मार्ट शेत वेळापत्रक व एसएमएस स्मरणपत्रे',
      subtitle: 'भारतीय वेळेनुसार (IST) शेतीची कामे व स्वयंचलित एसएमएस स्मरणपत्रे सेट करा.',
      newReminderBtn: 'नवीन स्मरणपत्र जोडा',
      closeFormBtn: 'फॉर्म बंद करा',
      smsGatewayReady: 'थेट एसएमएस गेटवे सक्रिय',
      smsGatewayMissing: 'सर्व्हरवर एसएमएस गेटवे सेटअप प्रलंबित आहे',
      istTimeLabel: 'सध्याची वेळ (IST)',
      registeredMobileLabel: 'नोंदणीकृत एसएमएस क्रमांक',
      mobileVerified: 'सत्यापित',
      mobileNotVerified: 'असत्यापित',
      manageMobileBtn: 'प्रोफाइलमध्ये बदला',
      sendTestSmsBtn: 'चाचणी एसएमएस पाठवा',
      sendingTestBtn: 'पाठवत आहे...',
      syncStatusBtn: 'स्थिती समक्रमित करा',
      syncingBtn: 'समक्रमित होत आहे...',
      addFarmPrompt: 'स्मरणपत्र तयार करण्यापूर्वी किमान एक शेत जोडा.',
      goToFarmsBtn: 'शेत जोडा',
      formTitleNew: 'नवीन स्मार्ट शेत स्मरणपत्र तयार करा',
      formTitleEdit: 'शेत स्मरणपत्र संपादित करा',
      farmLabel: 'शेत निवडा',
      cropLabel: 'पिकाचे नाव',
      cropPlaceholder: 'उदा. सोयाबीन, गहू',
      taskTitleLabel: 'कामाचे शीर्षक',
      taskTitlePlaceholder: 'उदा. डीएपी आणि युरिया खताचा हप्ता देणे',
      categoryLabel: 'प्रकार',
      dateLabel: 'स्मरणपत्र तारीख (IST)',
      timeLabel: 'स्मरणपत्र वेळ (IST)',
      langLabel: 'एसएमएस भाषा',
      descLabel: 'टीप / सूचना (ऐच्छिक)',
      descPlaceholder: 'प्रमाण, यंत्रणा किंवा शेताचा भाग...',
      smsToggleLabel: 'माझ्या नोंदणीकृत मोबाइलवर स्वयंचलित एसएमएस स्मरणपत्र पाठवा',
      smsConsentLabel: 'माझ्या नोंदणीकृत क्रमांकावर निर्धारित वेळेत शेती एसएमएस मिळण्यास माझी स्पष्ट संमती आहे.',
      saveReminderBtn: 'स्मरणपत्र जतन करा',
      updateReminderBtn: 'स्मरणपत्र अद्ययावत करा',
      savingBtn: 'जतन होत आहे...',
      upcomingTab: 'येणारी कामे',
      completedTab: 'पूर्ण झालेली',
      logsTab: 'एसएमएस लॉग',
      noUpcoming: 'कोणतीही आगामी स्मरणपत्रे नाहीत. नवीन जोडण्यासाठी वरील बटणावर क्लिक करा.',
      noCompleted: 'अद्याप कोणतीही पूर्ण स्मरणपत्रे नाहीत.',
      noLogs: 'अद्याप कोणतीही एसएमएस पाठवण्याची नोंद नाही.',
      markDone: 'पूर्ण झाले',
      markUndone: 'पुन्हा उघडा',
      editBtn: 'संपादन',
      cancelSmsBtn: 'एसएमएस रद्द करा',
      deleteBtn: 'हटवा',
      confirmDelete: 'हे स्मरणपत्र कायमचे हटवायचे का?',
      attemptLabel: 'प्रयत्न',
      categories: {
        Irrigation: 'सिंचन / पाणी',
        Fertilizer: 'खत व्यवस्थापन',
        Pesticide: 'कीटकनाशक फवारणी',
        Sowing: 'पेरणी',
        Harvesting: 'काढणी',
        'Soil Testing': 'माती तपासणी',
        'Crop Inspection': 'पीक पाहणी',
        Other: 'इतर शेती काम',
      },
      smsStatusLabels: {
        disabled: 'केवळ ॲपमध्ये',
        scheduled: 'एसएमएस नियोजित',
        sending: 'पाठवत आहे',
        retrying: 'पुन्हा प्रयत्न',
        sent: 'एसएमएस पाठवला',
        failed: 'अयशस्वी',
        expired: 'मुदत संपली',
        cancelled: 'रद्द',
      },
    },
    market: {
      title: 'थेट मंडी बाजारभाव',
      subtitle: 'अधिकृत AGMARKNET घाऊक कृषी माल दर (₹/क्विंटल) आणि भाव सूचना.',
      refreshBtn: 'भाव ताजे करा',
      refreshingBtn: 'ताजे होत आहे...',
      stateLabel: 'राज्य',
      allStates: 'सर्व राज्ये',
      districtLabel: 'जिल्हा',
      districtPlaceholder: 'उदा. नाशिक',
      marketLabel: 'बाजार समिती',
      marketPlaceholder: 'उदा. लासलगाव',
      commodityLabel: 'शेतमाल / पीक',
      commodityPlaceholder: 'उदा. कांदा, सोयाबीन',
      applyFilterBtn: 'थेट दर पहा',
      avgModalLabel: 'सरासरी सर्वसाधारण दर',
      highestMaxLabel: 'कमाल उच्च दर',
      lowestMinLabel: 'किमान दर',
      recordsShownLabel: 'बाजार नोंदी',
      perQuintal: '/ क्विंटल',
      sourceLabel: 'थेट स्रोत',
      lastUpdatedLabel: 'अद्ययावत',
      saveToDbBtn: 'नोंदी जतन करा',
      savingDbBtn: 'जतन होत आहे...',
      savedNoticePrefix: 'इतिहासात जतन केलेल्या नोंदी:',
      priceAlertBtn: 'लक्ष्य भाव सूचना लावा',
      loadingText: 'थेट मंडी बाजारभाव लोड होत आहेत...',
      emptyText: 'निवडलेल्या फिल्टरसाठी कोणतेही बाजारभाव सापडले नाहीत. कृपया फिल्टर बदलून पुन्हा प्रयत्न करा.',
      colCommodity: 'शेतमाल व जात',
      colMandi: 'बाजार व जिल्हा',
      colMin: 'किमान ₹',
      colModal: 'सर्वसाधारण ₹',
      colMax: 'कमाल ₹',
      colDate: 'आवक तारीख',
    },
    schemes: {
      title: 'सरकारी कृषी योजना',
      subtitle: 'केंद्र व राज्य शासनाच्या शेतकरी कल्याण योजना, पीक विमा आणि अनुदान माहिती.',
      allFilter: 'सर्व योजना',
      savedFilter: 'जतन केलेल्या',
      searchPlaceholder: 'पीएम-किसान, पीक विमा, सिंचन, माती आरोग्य शोधा...',
      emptyText: 'तुमच्या शोधाशी जुळणारी योजना सापडली नाही.',
      deadlineLabel: 'कालावधी',
      benefitsLabel: 'प्रमुख लाभ',
      eligibilityLabel: 'पात्रता',
      saveBtn: 'जतन करा',
      savedBtn: 'जतन केले',
      applyDetailsBtn: 'पात्रता व अधिकृत लिंक',
      categories: {
        All: 'सर्व',
        'Income Support': 'आर्थिक मदत',
        'Crop Insurance': 'पीक विमा',
        Irrigation: 'सिंचन',
        'Soil & Credit': 'माती व कर्ज',
      },
    },
    infoModal: {
      ministryLabel: 'मंत्रालय / विभाग',
      descriptionLabel: 'माहिती',
      benefitsLabel: 'लाभ',
      eligibilityLabel: 'पात्रता अटी',
      docsLabel: 'आवश्यक कागदपत्रे',
      officialUrlLabel: 'अधिकृत शासकीय पोर्टल',
      openPortalBtn: 'अधिकृत पोर्टल उघडा',
      saveBtn: 'योजना जतन करा',
      savedBtn: 'प्रोफाइलमध्ये जतन',
      closeBtn: 'बंद करा',
    },
    profile: {
      title: 'शेतकरी प्रोफाइल व सेटिंग्ज',
      subtitle: 'तुमची ओळख, जीपीएस स्थान, भाषा, सूचना पसंती आणि डेटा गोपनीयता नियंत्रित करा.',
      signOutBtn: 'लॉग आउट',
      farmerFallback: 'शेतकरी',
      farmsCountSuffix: 'शेते',
      acresLabel: 'एकर',
      idPrefix: 'आयडी',
      uploadPhotoBtn: 'फोटो अपलोड करा',
      uploadingBtn: 'अपलोड होत आहे...',
      photoReadyMsg: 'फोटो अपलोड झाला. लागू करण्यासाठी प्रोफाइल जतन करा दाबा.',
      fullNameLabel: 'पूर्ण नाव',
      mobileLabel: 'नोंदणीकृत मोबाइल क्रमांक (एसएमएस क्रमांक)',
      verifiedBadge: 'सत्यापित',
      unverifiedBadge: 'असत्यापित',
      otpNeededBadge: 'बदलण्यासाठी OTP आवश्यक',
      sendOtpBtn: 'OTP पाठवा',
      sendingOtpBtn: 'पाठवत आहे...',
      otpSecurityHint: 'सुरक्षिततेसाठी, नोंदणीकृत मोबाइल क्रमांक बदलण्यापूर्वी OTP सत्यापन आवश्यक आहे.',
      otpPlaceholder: '६-अंकी OTP लिहा',
      verifyOtpBtn: 'OTP सत्यापित करा',
      verifyingOtpBtn: 'तपासत आहे...',
      otpSentPrefix: 'सत्यापन OTP पाठवला:',
      mobileVerifiedPrefix: 'मोबाइल क्रमांक सत्यापित व अद्ययावत झाला:',
      stateLabel: 'राज्य',
      districtLabel: 'जिल्हा',
      villageLabel: 'गाव / शहर',
      preferredLangLabel: 'पसंतीची भाषा',
      latLabel: 'जीपीएस अक्षांश',
      lngLabel: 'जीपीएस रेखांश',
      detectGpsBtn: 'माझे जीपीएस शोधा',
      smsConsentTitle: 'स्वयंचलित शेत स्मरणपत्र एसएमएससाठी संमती',
      smsConsentDesc: 'कृषी मित्र एआयने माझ्या निवडलेल्या भाषेत नोंदणीकृत मोबाइल क्रमांकावर नियोजित एसएमएस पाठवण्यास माझी परवानगी आहे.',
      smsGatewayNoticePrefix: 'एसएमएस गेटवे स्थिती: सर्व्हरवर कॉन्फिगरेशन अपूर्ण —',
      saveProfileBtn: 'प्रोफाइल जतन करा',
      savingBtn: 'जतन होत आहे...',
      profileSavedMsg: 'शेतकरी प्रोफाइल यशस्वीरित्या जतन झाले.',
      notifPrefsTitle: 'सूचना व अलर्ट प्राधान्ये',
      notifPrefsSubtitle: 'कोणत्या सेवांकडून ॲपमधील आणि ब्राउझर सूचना हव्यात ते निवडा.',
      importantAlertsLabel: 'महत्त्वाचे अलर्ट (हवामान धोका, लॅब अहवाल, प्रलंबित कामे, बाजारभाव लक्ष्य)',
      regularUpdatesLabel: 'नियमित अपडेट्स (जतन केलेल्या नोंदी, समुदाय संदेश)',
      pushNotifLabel: 'ब्राउझर पुश अलर्ट सुरू करा (टॅब उघडा असताना)',
      pushNotifUnsupported: 'या ब्राउझरवर Notification API उपलब्ध नाही.',
      pushNotifDenied: 'ब्राउझर सेटिंग्जमध्ये सूचना परवानगी नाकारली आहे. ॲपमधील सूचना सुरू राहतील.',
      pushServerNote: 'टीप: ब्राउझर बंद असताना पार्श्वभूमी पुशसाठी सर्व्हर VAPID सेटअप आवश्यक असतो; ॲपमधील सूचना तत्काळ कार्य करतात.',
      servicesToggleTitle: 'सक्रिय सेवा',
      savePrefsBtn: 'प्राधान्ये जतन करा',
      prefsSavedMsg: 'सूचना प्राधान्ये जतन झाली.',
      privacySectionTitle: 'डेटा गोपनीयता व खाते नियंत्रण',
      privacySectionSubtitle: 'तुमच्या शेतीविषयक नोंदी निर्यात करा किंवा खाते डेटा हटवण्याची विनंती करा.',
      exportDataBtn: 'डेटा निर्यात विनंती',
      deleteAccountBtn: 'खाते डेटा हटवा',
      confirmDeleteAccount: 'यामुळे तुमचे प्रोफाइल, शेते, माती अहवाल, बियाणे नोंदी, कामे व सर्व्हर स्मरणपत्रे हटवली जातील. पुढे जायचे का?',
      privacyRequestSubmitted: 'गोपनीयता विनंती नोंदवली गेली.',
      accountDeletedMsg: 'खाते डेटा साफ केला. आता साइन आउट होत आहे.',
    },
    subscriptions: {
      onlyTwoPaidBanner: 'केवळ कृषी विद्यार्थी आणि लॅब तज्ज्ञ विभाग सशुल्क आहेत. शेतकऱ्यांसाठी इतर सर्व सुविधा १००% मोफत आहेत.',
      freeForeverNote: 'शेतकऱ्यांसाठी कायम मोफत',
      studentsTitle: 'कृषी विद्यार्थी पोर्टल सदस्यता',
      studentsDesc: 'विद्यार्थी सत्यापन, जवळील शेतकरी मदत, क्षेत्रीय संशोधन व ज्ञान देवाणघेवाण अनलॉक करा.',
      labsTitle: 'लॅब तज्ज्ञ व प्रयोगशाळा सदस्यता',
      labsDesc: 'सत्यापित माती प्रयोगशाळा यादी, नमुना चाचणी व्यवस्थापन, सत्यापित अहवाल प्रकाशन व विश्लेषण अनलॉक करा.',
      monthlyLabel: 'मासिक प्लॅन',
      yearlyLabel: 'वार्षिक प्लॅन',
      saveYearlyBadge: 'वार्षिक बचत',
      perMonth: '/ महिना',
      perYear: '/ वर्ष',
      selectPlanHeading: '१. बिलिंग प्लॅन निवडा',
      legalHeading: '२. वय व कायदेशीर संमती (आवश्यक)',
      age18Label: 'मी पुष्टी करतो/करते की माझे वय १८ वर्षे किंवा त्याहून अधिक आहे.',
      termsLabelPrefix: 'मी वाचले आहे व मान्य आहे: ',
      termsLinkText: 'अटी व शर्ती',
      privacyLabelPrefix: 'मी डेटा प्रक्रियेस संमती देतो/देते: ',
      privacyLinkText: 'गोपनीयता धोरण',
      consentNote: 'कायदेशीर पूर्ततेसाठी तुमची संमती वेळ व आवृत्ती जतन केली जाते.',
      payNowBtn: 'सत्यापित पेमेंटसाठी पुढे जा',
      processingPayBtn: 'सुरक्षित चेकआउट उघडत आहे...',
      gatewayUnconfiguredTitle: 'सर्व्हरवर ऑनलाइन पेमेंट गेटवे सेट केलेले नाही',
      gatewayUnconfiguredDesc: 'सशुल्क सदस्यता सक्रिय करण्यासाठी सर्व्हर सीक्रेट्समध्ये RAZORPAY_KEY_ID आणि RAZORPAY_KEY_SECRET असणे आवश्यक आहे. सर्व शेतकरी सेवा पूर्णपणे मोफत आहेत.',
      activeBadge: 'सक्रिय सदस्यता',
      cancelledBadge: 'रद्द',
      expiredBadge: 'मुदत संपली',
      validUntilLabel: 'वैध / नूतनीकरण तारीख',
      cancelSubBtn: 'सदस्यता रद्द करा',
      cancellingBtn: 'रद्द होत आहे...',
      adminBypassBanner: 'प्रशासक मोड सक्रिय: दर नियंत्रण व सत्यापन रांग उपलब्ध आहे.',
      adminPricingTitle: 'प्रशासक प्लॅन दर सेटिंग्ज',
      monthlyPriceInput: 'मासिक दर (₹ INR)',
      yearlyPriceInput: 'वार्षिक दर (₹ INR)',
      savePricesBtn: 'प्लॅन दर अद्ययावत करा',
      pricesSavedMsg: 'सदस्यता दर अद्ययावत झाले.',
      termsModalTitle: 'कृषी मित्र एआय — सशुल्क विभाग अटी व शर्ती (v2026-12)',
      privacyModalTitle: 'कृषी मित्र एआय — गोपनीयता व डेटा संरक्षण धोरण (v2026-12)',
      termsContent: [
        '१. व्याप्ती: केवळ कृषी विद्यार्थी आणि लॅब तज्ज्ञ पोर्टलसाठी सशुल्क सदस्यता आवश्यक आहे. शेतकऱ्यांच्या सर्व सेवा (डॅशबोर्ड, एआय सहाय्यक, हवामान, माती, बियाणे, शेते, वेळापत्रक, बाजारभाव, योजना) मोफत आहेत.',
        '२. पात्रता (१८+): सशुल्क सेवांसाठी वय किमान १८ वर्षे असणे व अचूक शैक्षणिक/प्रयोगशाळा कागदपत्रे देणे आवश्यक आहे.',
        '३. शुल्क व रद्दीकरण: पेमेंटपूर्वी स्पष्ट मासिक किंवा वार्षिक ₹ शुल्क दाखवले जाते. तुम्ही केव्हाही नूतनीकरण रद्द करू शकता.',
        '४. सत्यापन: सदस्यतेमुळे पोर्टल प्रवेश मिळतो; सत्यापित बॅज प्रशासकाच्या पडताळणीनंतरच दिला जातो.',
      ],
      privacyContent: [
        '१. मर्यादित डेटा संकलन: केवळ कृषी सल्ला, प्रोफाइल आणि संमती-आधारित संपर्कासाठी आवश्यक माहिती वापरली जाते.',
        '२. संमतीशिवाय संपर्क गोपनीय: विद्यार्थी व लॅब निर्देशिकेतील मोबाइल/ईमेल संमती किंवा स्वीकारलेल्या कनेक्शनशिवाय दाखवले जात नाहीत.',
        '३. पेमेंट सुरक्षा: कार्ड/UPI माहिती एन्क्रिप्टेड Razorpay प्रणालीद्वारे हाताळली जाते.',
        '४. वापरकर्ता हक्क: तुम्ही शेतकरी प्रोफाइल → डेटा गोपनीयता नियंत्रणातून तुमचा डेटा निर्यात किंवा हटवू शकता.',
      ],
      closeBtn: 'बंद करा',
      manageSubBtn: 'सदस्यता व प्लॅन',
    },
    notifications: {
      title: 'सूचना',
      unreadLabel: 'न वाचलेल्या',
      markAllRead: 'सर्व वाचल्याचे चिन्हांकित करा',
      emptyTitle: 'सर्व सूचना वाचल्या आहेत. सर्व सेवांच्या सूचना येथे दिसतील.',
      deleteAria: 'सूचना हटवा',
      importantBadge: 'महत्त्वाचे',
      istSuffix: 'IST',
      serviceNames: {
        farms: 'माझी शेते',
        advice: 'वैयक्तिक सल्ला',
        weather: 'हवामान सूचना',
        soil: 'माती आरोग्य',
        seed: 'बियाणे तपासणी',
        schedule: 'शेत वेळापत्रक',
        market: 'बाजारभाव',
        schemes: 'सरकारी योजना',
        students: 'कृषी विद्यार्थी',
        labs: 'लॅब तज्ज्ञ',
        assistant: 'एआय सहाय्यक सूचना',
      },
    },
    voice: {
      micDenied: 'मायक्रोफोन परवानगी नाकारली गेली. कृपया ब्राउझर सेटिंग्जमध्ये माइक परवानगी द्या किंवा एआय सहाय्यकात टाइप करा.',
      micNotFound: 'या डिव्हाइसवर कोणताही मायक्रोफोन आढळला नाही.',
      micUnavailable: 'या ब्राउझरमध्ये आवाज ओळख उपलब्ध नाही. कृपया एआय सहाय्यकात टाइप करून विचारा.',
      micNetworkErr: 'आवाज सेवेत नेटवर्क त्रुटी आली. कृपया इंटरनेट तपासून पुन्हा प्रयत्न करा.',
      micNoSpeech: 'आवाज ऐकू आला नाही. माइक बटण दाबून स्पष्ट बोला.',
      checkingMic: 'मायक्रोफोन तपासत आहे...',
      speakHint: 'निवडलेल्या भाषेत (मराठी/हिंदी/इंग्रजी) बोला.',
      readAloudBtn: 'ऐका',
      stopReadingBtn: 'थांबवा',
      askByVoiceBtn: 'बोला',
      stopListeningBtn: 'ऐकत आहे...',
    },
    toasts: {
      farmCreated: 'शेत यशस्वीरित्या जतन झाले.',
      farmUpdated: 'शेत माहिती अद्ययावत झाली.',
      farmDeleted: 'शेत हटवले.',
      soilSaved: 'माती अहवाल जतन झाला.',
      soilUpdated: 'माती अहवाल अद्ययावत झाला.',
      seedVerified: 'बियाणे तपासणी जतन झाली.',
      reminderSaved: 'शेत स्मरणपत्र जतन झाले.',
      reminderCompleted: 'स्मरणपत्र स्थिती अद्ययावत झाली.',
      reminderCancelled: 'एसएमएस स्मरणपत्र रद्द केले.',
      reminderDeleted: 'स्मरणपत्र हटवले.',
      testSmsSent: 'नोंदणीकृत मोबाइलवर चाचणी एसएमएस पाठवला.',
      testSmsFailed: 'चाचणी एसएमएस पाठवता आला नाही.',
      profileSaved: 'प्रोफाइल यशस्वीरित्या जतन झाले.',
      schemeSaved: 'योजना प्रोफाइलमध्ये जतन केली.',
      schemeRemoved: 'योजना यादीतून काढली.',
      marketSaved: 'बाजारभाव इतिहासात जतन केले.',
      marketAlertCreated: 'बाजारभाव लक्ष्य सूचना जोडली.',
      studentSaved: 'विद्यार्थी नोंदणी व सत्यापन सबमिट झाले.',
      labSaved: 'प्रयोगशाळा नोंदणी सबमिट झाली.',
      expertSaved: 'तज्ज्ञ नोंदणी सबमिट झाली.',
      soilReqSubmitted: 'माती तपासणी विनंती प्रयोगशाळेला पाठवली.',
      soilReqUpdated: 'माती तपासणी विनंती स्थिती अद्ययावत झाली.',
      labReportPublished: 'सत्यापित माती अहवाल प्रकाशित झाला.',
      connectionSent: 'कनेक्शन विनंती पाठवली.',
      connectionUpdated: 'कनेक्शन प्रतिसाद जतन झाला.',
      messageSent: 'संदेश पाठवला.',
      subActivated: 'सदस्यता सत्यापित व सक्रिय झाली.',
      subCancelled: 'सदस्यता रद्द केली.',
      prefsSaved: 'सूचना प्राधान्ये जतन झाली.',
      notifDeleted: 'सूचना हटवली.',
      actionFailed: 'कृती पूर्ण होऊ शकली नाही. कृपया पुन्हा प्रयत्न करा.',
    },
  },
};
