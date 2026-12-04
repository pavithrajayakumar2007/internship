import { Language } from '../types';

export const LANGUAGE_LABELS: Record<Language, string> = {
  en: 'English',
  ta: 'தமிழ்',
  hi: 'हिन्दी',
};

export interface Translations {
  appTitle: string;
  appSubtitle: string;
  navHome: string;
  navMonitor: string;
  navRegistry: string;
  navDocs: string;
  navAI: string;
  loginTitle: string;
  loginSubtitle: string;
  citizenTab: string;
  officialTab: string;
  emailLabel: string;
  passwordLabel: string;
  signInBtn: string;
  demoCitizenBtn: string;
  demoOfficialBtn: string;
  demoHint: string;
  logoutBtn: string;
  roleCitizen: string;
  roleOfficial: string;
  complaintBoxTitle: string;
  complaintBoxSubtitle: string;
  houseIdLabel: string;
  ownerNameLabel: string;
  disputedFieldLabel: string;
  complaintDescLabel: string;
  submitComplaintBtn: string;
  complaintSuccess: string;
  kpiTapCoverage: string;
  kpiToiletCoverage: string;
  kpiRwhCoverage: string;
  kpiDrainageCoverage: string;
  kpiWaterSafe: string;
  kpiPendingComplaints: string;
  downloadReportPdf: string;
  downloadReportCsv: string;
  adminOnlyReportNote: string;
  wardBreakdownTitle: string;
  wardLabel: string;
  householdsLabel: string;
  membersLabel: string;
  searchPlaceholder: string;
  allWards: string;
  filterAll: string;
  filterPending: string;
  filterGaps: string;
  addHouseholdBtn: string;
  editHouseholdBtn: string;
  saveChangesBtn: string;
  cancelBtn: string;
  complaintCenterTitle: string;
  markResolvedBtn: string;
  reopenPendingBtn: string;
  schemesHeading: string;
  docsHeading: string;
  uploadDocTitle: string;
  uploadDocBtn: string;
  qaHeading: string;
  askQuestionPlaceholder: string;
  postQuestionBtn: string;
  postAnswerPlaceholder: string;
  submitAnswerBtn: string;
  aiTitle: string;
  aiSubtitle: string;
  aiInputPlaceholder: string;
  aiSendBtn: string;
  aiQuickAuditWard: string;
  aiQuickComplaints: string;
  aiQuickHH04: string;
  aiQuickHH10: string;
  reportDataIssueBtn: string;
  statusFunctional: string;
  statusNonFunctional: string;
  statusNotConnected: string;
  statusProperFunctional: string;
  statusNeedsRepair: string;
  statusNone: string;
  statusInstalled: string;
  statusNotInstalled: string;
  statusCoveredProper: string;
  statusOpen: string;
  statusBlocked: string;
  statusPendingReview: string;
  statusResolved: string;
  fieldTap: string;
  fieldToilet: string;
  fieldRwh: string;
  fieldDrainage: string;
  fieldWaterQuality: string;
  fieldFamilyCount: string;
  globalAlertBannerTitle: string;
  monitorTitle: string;
  monitorSubtitle: string;
  monitorSimulateBtn: string;
  monitorTestErrorBtn: string;
  monitorResetAlert: string;
  monitorLastUpdated: string;
  monitorNextUpdateIn: string;
  monitorPhLabel: string;
  monitorTurbidityLabel: string;
  monitorWaterLevelLabel: string;
  monitorTapStatusLabel: string;
  monitorTapOpen: string;
  monitorTapPermanentNote: string;
  monitorStatusSafe: string;
  monitorStatusBreach: string;
  monitorAlertActiveHeading: string;
  monitorNominalBanner: string;
  monitorHistoryHeading: string;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    appTitle: 'AquaNiti',
    appSubtitle: 'Community Water Intelligence & Household Registry',
    navHome: 'Overview',
    navMonitor: 'Live Monitor',
    navRegistry: 'Registry',
    navDocs: 'Docs & Q&A',
    navAI: 'AI Auditor',
    loginTitle: 'AquaNiti Water Portal',
    loginSubtitle: 'Real-time Water Telemetry, Household Registry & Grievance Tracking',
    citizenTab: 'Citizen Login',
    officialTab: 'Official (Admin)',
    emailLabel: 'Email Address',
    passwordLabel: 'Passcode / Password',
    signInBtn: 'Sign In to Portal',
    demoCitizenBtn: 'One-Tap Demo Citizen',
    demoOfficialBtn: 'One-Tap Demo Official',
    demoHint: 'Instant access pre-loaded with all 25 households & complaint records',
    logoutBtn: 'Sign Out',
    roleCitizen: 'Citizen View',
    roleOfficial: 'Official Admin',
    complaintBoxTitle: 'Report Wrong Household Data / Raise Complaint',
    complaintBoxSubtitle: 'Flag any discrepancy in tap, toilet, rainwater harvesting, drainage, or family survey data.',
    houseIdLabel: 'House ID (e.g. HH-04)',
    ownerNameLabel: 'Owner Name',
    disputedFieldLabel: 'Incorrect Data Field',
    complaintDescLabel: 'Correction Details / Issue Description',
    submitComplaintBtn: 'Submit Correction Complaint',
    complaintSuccess: 'Complaint logged for official review.',
    kpiTapCoverage: 'Tap Water Coverage (JJM)',
    kpiToiletCoverage: 'Functional Toilets (SBM-G)',
    kpiRwhCoverage: 'Rainwater Harvesting',
    kpiDrainageCoverage: 'Covered Drainage (AMRUT)',
    kpiWaterSafe: 'Water Quality Safe',
    kpiPendingComplaints: 'Pending Citizen Complaints',
    downloadReportPdf: 'Download Report (PDF)',
    downloadReportCsv: 'Export CSV',
    adminOnlyReportNote: 'Full report export is enabled for Official (Admin) accounts.',
    wardBreakdownTitle: 'Ward-Wise Water & Sanitation Compliance (Wards 1–5)',
    wardLabel: 'Ward',
    householdsLabel: 'Households',
    membersLabel: 'Members',
    searchPlaceholder: 'Search House ID, owner, or street...',
    allWards: 'All Wards',
    filterAll: 'All (25)',
    filterPending: 'Flagged Complaints',
    filterGaps: 'With Gaps',
    addHouseholdBtn: 'Add Household',
    editHouseholdBtn: 'Edit Record',
    saveChangesBtn: 'Save Record',
    cancelBtn: 'Cancel',
    complaintCenterTitle: 'Citizen Data Correction Complaints',
    markResolvedBtn: 'Mark Resolved',
    reopenPendingBtn: 'Reopen Pending',
    schemesHeading: 'Five Core Water & Sanitation Missions',
    docsHeading: 'Official Guidelines & Uploaded Records',
    uploadDocTitle: 'Upload Official Document (Admin)',
    uploadDocBtn: 'Upload PDF / Image',
    qaHeading: 'Citizen–Official Q&A Forum',
    askQuestionPlaceholder: 'Ask a question about tap connections, RWH subsidies, or water quality...',
    postQuestionBtn: 'Post Question',
    postAnswerPlaceholder: 'Write official response...',
    submitAnswerBtn: 'Publish Answer',
    aiTitle: 'AI Mission & Complaint Auditor',
    aiSubtitle: 'Real-time household scheme matching, gap analysis & pending grievance escalation across 25 households.',
    aiInputPlaceholder: 'Ask about HH-04, Ward 3 gaps, scheme eligibility, or pending complaints...',
    aiSendBtn: 'Run Audit',
    aiQuickAuditWard: 'Full Status & Pending Complaints',
    aiQuickComplaints: 'Escalate Pending Grievances',
    aiQuickHH04: 'Audit HH-04 Eligibility',
    aiQuickHH10: 'Audit HH-10 Eligibility',
    reportDataIssueBtn: 'Raise Complaint',
    statusFunctional: 'Functional',
    statusNonFunctional: 'Non-Functional',
    statusNotConnected: 'Not Connected',
    statusProperFunctional: 'Proper & Functional',
    statusNeedsRepair: 'Needs Repair',
    statusNone: 'None',
    statusInstalled: 'Installed',
    statusNotInstalled: 'Not Installed',
    statusCoveredProper: 'Covered & Proper',
    statusOpen: 'Open',
    statusBlocked: 'Blocked',
    statusPendingReview: 'Pending Review',
    statusResolved: 'Resolved',
    fieldTap: 'Tap Connection',
    fieldToilet: 'Toilet Status',
    fieldRwh: 'Rainwater Harvesting',
    fieldDrainage: 'Drainage System',
    fieldWaterQuality: 'Water Quality',
    fieldFamilyCount: 'Family Count',
    globalAlertBannerTitle: 'Water Quality Alert',
    monitorTitle: 'Live Water Telemetry Monitor',
    monitorSubtitle: 'Simulated 10-minute water sensor stream tracking pH, turbidity, reservoir level, and tap flow.',
    monitorSimulateBtn: 'Simulate Next 10-Min Update',
    monitorTestErrorBtn: 'Test Error Alert',
    monitorResetAlert: 'Clear Alert',
    monitorLastUpdated: 'Last Updated',
    monitorNextUpdateIn: 'Next Update In',
    monitorPhLabel: 'pH Value',
    monitorTurbidityLabel: 'Turbidity Value',
    monitorWaterLevelLabel: 'Water Level',
    monitorTapStatusLabel: 'Tap Status',
    monitorTapOpen: 'Open',
    monitorTapPermanentNote: 'Continuous distribution flow active — permanently Open.',
    monitorStatusSafe: 'Within Safe Range',
    monitorStatusBreach: 'Threshold Exceeded',
    monitorAlertActiveHeading: 'Sensor Threshold Breach / Simulation Alert',
    monitorNominalBanner: 'All live water parameters are operating within safe bounds.',
    monitorHistoryHeading: '10-Minute Interval Telemetry Log',
  },
  ta: {
    appTitle: 'AquaNiti',
    appSubtitle: 'சமூக நீர் கண்காணிப்பு & குடும்பப் பதிவேடு',
    navHome: 'முகப்பு',
    navMonitor: 'நேரடி கண்காணிப்பு',
    navRegistry: 'பதிவேடு',
    navDocs: 'ஆவணங்கள்',
    navAI: 'AI தணிக்கை',
    loginTitle: 'AquaNiti நீர் தளம்',
    loginSubtitle: 'நேரடி நீர் தரக் கண்காணிப்பு, குடும்பப் பதிவேடு & புகார் தீர்வு',
    citizenTab: 'குடிமக்கள் உள்நுழைவு',
    officialTab: 'அதிகாரி (நிர்வாகி)',
    emailLabel: 'மின்னஞ்சல் முகவரி',
    passwordLabel: 'கடவுச்சொல்',
    signInBtn: 'உள்நுழையவும்',
    demoCitizenBtn: 'மாதிரி குடிமக்கள் உள்நுழைவு',
    demoOfficialBtn: 'மாதிரி அதிகாரி உள்நுழைவு',
    demoHint: '25 குடும்ப பதிவுகள் மற்றும் புகார்களுடன் உடனடி அணுகல்',
    logoutBtn: 'வெளியேறு',
    roleCitizen: 'குடிமக்கள் பார்வை',
    roleOfficial: 'அதிகாரி நிர்வாகம்',
    complaintBoxTitle: 'தவறான குடும்பத் தரவைப் புகாரளிக்கவும்',
    complaintBoxSubtitle: 'குழாய், கழிப்பறை, மழைநீர் சேகரிப்பு, வடிகால் அல்லது குடும்ப எண்ணிக்கையில் உள்ள தவறுகளைப் பதிவு செய்யுங்கள்.',
    houseIdLabel: 'வீட்டு எண் (எ.கா. HH-04)',
    ownerNameLabel: 'உரிமையாளர் பெயர்',
    disputedFieldLabel: 'தவறான தரவுப் புலம்',
    complaintDescLabel: 'திருத்த விவரம் / புகார் விளக்கம்',
    submitComplaintBtn: 'புகாரைச் சமர்ப்பிக்கவும்',
    complaintSuccess: 'அதிகாரி ஆய்வுக்கு புகார் பதிவு செய்யப்பட்டது.',
    kpiTapCoverage: 'குழாய் நீர் இணைப்பு (JJM)',
    kpiToiletCoverage: 'செயல்பாட்டு கழிப்பறை (SBM-G)',
    kpiRwhCoverage: 'மழைநீர் சேகரிப்பு (RWH)',
    kpiDrainageCoverage: 'மூடிய வடிகால் (AMRUT)',
    kpiWaterSafe: 'பாதுகாப்பான நீர் தரம்',
    kpiPendingComplaints: 'நிலுவையில் உள்ள புகார்கள்',
    downloadReportPdf: 'அறிக்கை பதிவிறக்கம் (PDF)',
    downloadReportCsv: 'CSV பதிவிறக்கம்',
    adminOnlyReportNote: 'முழு அறிக்கை பதிவிறக்கம் அதிகாரிகளுக்கு மட்டுமே.',
    wardBreakdownTitle: 'வார்டு வாரியான நீர் & சுகாதார இணக்க நிலை (வார்டு 1–5)',
    wardLabel: 'வார்டு',
    householdsLabel: 'குடும்பங்கள்',
    membersLabel: 'உறுப்பினர்கள்',
    searchPlaceholder: 'வீட்டு எண், பெயர் அல்லது தெரு தேடு...',
    allWards: 'அனைத்து வார்டுகள்',
    filterAll: 'அனைத்தும் (25)',
    filterPending: 'புகார் உள்ளவை',
    filterGaps: 'குறைபாடுகள் உள்ளவை',
    addHouseholdBtn: 'வீடு சேர்',
    editHouseholdBtn: 'திருத்து',
    saveChangesBtn: 'சேமி',
    cancelBtn: 'ரத்து செய்',
    complaintCenterTitle: 'குடிமக்கள் தரவு திருத்தப் புகார்கள்',
    markResolvedBtn: 'தீர்க்கப்பட்டது என குறி',
    reopenPendingBtn: 'நிலுவைக்கு மாற்று',
    schemesHeading: 'ஐந்து முக்கிய நீர் & சுகாதாரத் திட்டங்கள்',
    docsHeading: 'அரசு வழிகாட்டுதல்கள் & ஆவணங்கள்',
    uploadDocTitle: 'அதிகாரப்பூர்வ ஆவணம் பதிவேற்றம் (நிர்வாகி)',
    uploadDocBtn: 'PDF / படம் பதிவேற்று',
    qaHeading: 'குடிமக்கள்–அதிகாரி கேள்வி பதில் தளம்',
    askQuestionPlaceholder: 'குழாய் இணைப்பு, RWH மானியம் அல்லது நீர் தரம் குறித்து கேளுங்கள்...',
    postQuestionBtn: 'கேள்வியை பதிவிடு',
    postAnswerPlaceholder: 'அதிகாரப்பூர்வ பதிலை எழுதவும்...',
    submitAnswerBtn: 'பதிலை வெளியிடு',
    aiTitle: 'AI திட்டம் & புகார் தணிக்கையாளர்',
    aiSubtitle: '25 குடும்பங்களின் திட்ட தகுதி, குறைபாடுகள் மற்றும் நிலுவைப் புகார் கண்காணிப்பு.',
    aiInputPlaceholder: 'HH-04, வார்டு 3 குறைகள் அல்லது நிலுவைப் புகார்கள் பற்றி கேளுங்கள்...',
    aiSendBtn: 'தணிக்கை செய்',
    aiQuickAuditWard: 'முழு நிலை & நிலுவைப் புகார்கள்',
    aiQuickComplaints: 'நிலுவைப் புகார் பட்டியல்',
    aiQuickHH04: 'HH-04 தகுதி தணிக்கை',
    aiQuickHH10: 'HH-10 தகுதி தணிக்கை',
    reportDataIssueBtn: 'புகார் செய்',
    statusFunctional: 'செயல்பாட்டில் உள்ளது',
    statusNonFunctional: 'செயல்படவில்லை',
    statusNotConnected: 'இணைக்கப்படவில்லை',
    statusProperFunctional: 'சரியாக உள்ளது',
    statusNeedsRepair: 'பழுது தேவை',
    statusNone: 'இல்லை',
    statusInstalled: 'நிறுவப்பட்டது',
    statusNotInstalled: 'நிறுவப்படவில்லை',
    statusCoveredProper: 'மூடிய & சரியான',
    statusOpen: 'திறந்த நிலை',
    statusBlocked: 'அடைபட்டுள்ளது',
    statusPendingReview: 'ஆய்வில் உள்ளது',
    statusResolved: 'தீர்க்கப்பட்டது',
    fieldTap: 'குழாய் இணைப்பு',
    fieldToilet: 'கழிப்பறை நிலை',
    fieldRwh: 'மழைநீர் சேகரிப்பு',
    fieldDrainage: 'வடிகால் அமைப்பு',
    fieldWaterQuality: 'நீர் தரம்',
    fieldFamilyCount: 'குடும்ப உறுப்பினர் எண்ணிக்கை',
    globalAlertBannerTitle: 'நீர் தர எச்சரிக்கை',
    monitorTitle: 'நேரடி நீர் தரக் கண்காணிப்பு',
    monitorSubtitle: 'pH, கலங்கல் தன்மை, நீர்மட்டம் மற்றும் குழாய் நிலையை 10 நிமிட இடைவெளியில் கண்காணிக்கும் தளம்.',
    monitorSimulateBtn: 'அடுத்த 10-நிமிட புதுப்பிப்பை இயக்கு',
    monitorTestErrorBtn: 'எச்சரிக்கை சோதனை',
    monitorResetAlert: 'எச்சரிக்கை நீக்கு',
    monitorLastUpdated: 'கடைசியாக புதுப்பிக்கப்பட்டது',
    monitorNextUpdateIn: 'அடுத்த புதுப்பிப்பு',
    monitorPhLabel: 'pH மதிப்பு',
    monitorTurbidityLabel: 'கலங்கல் தன்மை',
    monitorWaterLevelLabel: 'நீர் மட்டம்',
    monitorTapStatusLabel: 'குழாய் நிலை',
    monitorTapOpen: 'Open',
    monitorTapPermanentNote: 'தொடர் நீர் விநியோகம் — எப்போதும் Open நிலையில் உள்ளது.',
    monitorStatusSafe: 'பாதுகாப்பான அளவு',
    monitorStatusBreach: 'வரம்பு மீறியது',
    monitorAlertActiveHeading: 'நீர் தர வரம்பு மீறல் எச்சரிக்கை',
    monitorNominalBanner: 'அனைத்து நேரடி நீர் அளவுகளும் பாதுகாப்பான வரம்பில் உள்ளன.',
    monitorHistoryHeading: '10-நிமிட இடைவெளி பதிவுகள்',
  },
  hi: {
    appTitle: 'AquaNiti',
    appSubtitle: 'सामुदायिक जल निगरानी एवं घरेलू पंजीकरण',
    navHome: 'सारांश',
    navMonitor: 'लाइव मॉनिटर',
    navRegistry: 'पंजीकरण',
    navDocs: 'दस्तावेज़',
    navAI: 'AI ऑडिटर',
    loginTitle: 'AquaNiti जल पोर्टल',
    loginSubtitle: 'रीयल-टाइम जल गुणवत्ता निगरानी, घरेलू पंजीकरण और शिकायत निवारण',
    citizenTab: 'नागरिक लॉगिन',
    officialTab: 'अधिकारी (एडमिन)',
    emailLabel: 'ईमेल पता',
    passwordLabel: 'पासवर्ड',
    signInBtn: 'पोर्टल में लॉगिन करें',
    demoCitizenBtn: 'डेमो नागरिक लॉगिन',
    demoOfficialBtn: 'डेमो अधिकारी लॉगिन',
    demoHint: 'सभी 25 परिवारों और शिकायतों के साथ त्वरित परीक्षण',
    logoutBtn: 'लॉगआउट',
    roleCitizen: 'नागरिक मोड',
    roleOfficial: 'अधिकारी एडमिन',
    complaintBoxTitle: 'गलत घरेलू डेटा रिपोर्ट करें / शिकायत दर्ज करें',
    complaintBoxSubtitle: 'नल कनेक्शन, शौचालय, वर्षा जल संचयन, नाली या परिवार संख्या की त्रुटि सुधार हेतु भेजें।',
    houseIdLabel: 'मकान आईडी (जैसे HH-04)',
    ownerNameLabel: 'भवन स्वामी का नाम',
    disputedFieldLabel: 'त्रुटिपूर्ण डेटा क्षेत्र',
    complaintDescLabel: 'सुधार विवरण / शिकायत लिखें',
    submitComplaintBtn: 'सुधार शिकायत दर्ज करें',
    complaintSuccess: 'शिकायत अधिकारी समीक्षा के लिए दर्ज हो गई है।',
    kpiTapCoverage: 'नल जल कवरेज (JJM)',
    kpiToiletCoverage: 'कार्यशील शौचालय (SBM-G)',
    kpiRwhCoverage: 'वर्षा जल संचयन (RWH)',
    kpiDrainageCoverage: 'ढकी हुई नाली (AMRUT)',
    kpiWaterSafe: 'सुरक्षित जल गुणवत्ता',
    kpiPendingComplaints: 'लंबित नागरिक शिकायतें',
    downloadReportPdf: 'रिपोर्ट डाउनलोड (PDF)',
    downloadReportCsv: 'CSV निर्यात करें',
    adminOnlyReportNote: 'पूर्ण रिपोर्ट डाउनलोड केवल अधिकारी (एडमिन) के लिए उपलब्ध है।',
    wardBreakdownTitle: 'वार्ड-वार जल एवं स्वच्छता अनुपालन (वार्ड 1–5)',
    wardLabel: 'वार्ड',
    householdsLabel: 'परिवार',
    membersLabel: 'सदस्य',
    searchPlaceholder: 'मकान आईडी, नाम या गली खोजें...',
    allWards: 'सभी वार्ड',
    filterAll: 'सभी (25)',
    filterPending: 'शिकायत वाले',
    filterGaps: 'सुविधा अभाव वाले',
    addHouseholdBtn: 'नया परिवार जोड़ें',
    editHouseholdBtn: 'संपादित करें',
    saveChangesBtn: 'सहेजें',
    cancelBtn: 'रद्द करें',
    complaintCenterTitle: 'नागरिक डेटा सुधार शिकायत केंद्र',
    markResolvedBtn: 'निस्तारित चिह्नित करें',
    reopenPendingBtn: 'लंबित करें',
    schemesHeading: 'पाँच प्रमुख जल एवं स्वच्छता मिशन',
    docsHeading: 'योजना दिशानिर्देश एवं अपलोड रिकॉर्ड',
    uploadDocTitle: 'आधिकारिक दस्तावेज़ अपलोड (एडमिन)',
    uploadDocBtn: 'PDF / छवि अपलोड करें',
    qaHeading: 'नागरिक–अधिकारी प्रश्नोत्तर मंच',
    askQuestionPlaceholder: 'नल कनेक्शन, RWH अनुदान या जल गुणवत्ता पर प्रश्न पूछें...',
    postQuestionBtn: 'प्रश्न भेजें',
    postAnswerPlaceholder: 'आधिकारिक उत्तर लिखें...',
    submitAnswerBtn: 'उत्तर प्रकाशित करें',
    aiTitle: 'AI मिशन एवं शिकायत ऑडिटर',
    aiSubtitle: '25 परिवारों के लिए योजना पात्रता मिलान, कमी विश्लेषण और लंबित शिकायत ट्रैकिंग।',
    aiInputPlaceholder: 'HH-04, वार्ड 3 की कमियां या लंबित शिकायतों के बारे में पूछें...',
    aiSendBtn: 'ऑडिट करें',
    aiQuickAuditWard: 'पूर्ण स्थिति एवं लंबित शिकायतें',
    aiQuickComplaints: 'लंबित शिकायत सूची',
    aiQuickHH04: 'HH-04 पात्रता जांच',
    aiQuickHH10: 'HH-10 पात्रता जांच',
    reportDataIssueBtn: 'शिकायत करें',
    statusFunctional: 'कार्यशील',
    statusNonFunctional: 'खराब / बंद',
    statusNotConnected: 'कनेक्शन नहीं',
    statusProperFunctional: 'उचित व कार्यशील',
    statusNeedsRepair: 'मरम्मत आवश्यक',
    statusNone: 'उपलब्ध नहीं',
    statusInstalled: 'स्थापित',
    statusNotInstalled: 'स्थापित नहीं',
    statusCoveredProper: 'ढकी व उचित',
    statusOpen: 'खुली नाली',
    statusBlocked: 'अवरुद्ध',
    statusPendingReview: 'समीक्षा लंबित',
    statusResolved: 'निस्तारित',
    fieldTap: 'नल कनेक्शन',
    fieldToilet: 'शौचालय स्थिति',
    fieldRwh: 'वर्षा जल संचयन',
    fieldDrainage: 'नाली व्यवस्था',
    fieldWaterQuality: 'जल गुणवत्ता',
    fieldFamilyCount: 'परिवार सदस्य संख्या',
    globalAlertBannerTitle: 'जल गुणवत्ता चेतावनी',
    monitorTitle: 'लाइव जल टेलीमेट्री मॉनिटर',
    monitorSubtitle: 'pH, टर्बिडिटी, जल स्तर और नल स्थिति की 10-मिनट सिमुलेटेड निगरानी।',
    monitorSimulateBtn: 'अगला 10-मिनट अपडेट चलाएं',
    monitorTestErrorBtn: 'त्रुटि चेतावनी जांचें',
    monitorResetAlert: 'चेतावनी हटाएं',
    monitorLastUpdated: 'अंतिम अपडेट',
    monitorNextUpdateIn: 'अगला अपडेट',
    monitorPhLabel: 'pH मान',
    monitorTurbidityLabel: 'टर्बिडिटी मान',
    monitorWaterLevelLabel: 'जल स्तर',
    monitorTapStatusLabel: 'नल स्थिति',
    monitorTapOpen: 'Open',
    monitorTapPermanentNote: 'निरंतर जल प्रवाह सक्रिय — स्थायी रूप से Open।',
    monitorStatusSafe: 'सुरक्षित सीमा में',
    monitorStatusBreach: 'सीमा से बाहर',
    monitorAlertActiveHeading: 'सेंसर सीमा उल्लंघन / सिमुलेशन चेतावनी',
    monitorNominalBanner: 'सभी लाइव जल पैरामीटर सुरक्षित सीमा में हैं।',
    monitorHistoryHeading: '10-मिनट अंतराल लॉग',
  },
};
