import React, { createContext, useContext, useState } from 'react';

const translations = {
  en: {
    appName: 'CivicResolve',
    appTagline: 'Grievance Management System',
    appSubtitle: 'Smart Grievance Lodging and Tracking Across Multiple Departments (Frontend Demo)',

    // Language
    english: 'English',
    tamil: 'தமிழ்',

    // Common
    loading: 'Loading...',
    save: 'Save',
    cancel: 'Cancel',
    close: 'Close',
    submit: 'Submit',
    search: 'Search',
    filter: 'Filter',
    all: 'All',
    allDepartments: 'All Departments',
    allStatuses: 'All Statuses',
    allPriorities: 'All Priorities',
    filterByPriority: 'Filter by Priority',
    prioritySummary: 'Complaints by Priority',
    view: 'View',
    edit: 'Edit',
    actions: 'Actions',
    back: 'Back',
    logout: 'Logout',
    refresh: 'Refresh',
    delete: 'Delete',
    active: 'Active',
    inactive: 'Inactive',
    noData: 'No records found.',
    optional: 'Optional',
    required: 'Required',

    // Auth
    welcomeBack: 'Welcome back',
    loginSubtitle: 'Sign in with a demo account or your registered email to manage grievances.',
    adminLoginTitle: 'Administrator Sign In',
    adminLoginSubtitle: 'Review submitted complaints, assign departments, and update statuses.',
    createAccount: 'Create your account',
    registerSubtitle: 'Register a local demo account to submit and track complaints.',
    forgotPasswordTitle: 'Reset your password',
    forgotPasswordSubtitle: 'Enter your registered demo email to generate a local reset code.',
    fullName: 'Full Name',
    email: 'Email Address',
    mobileNumber: 'Mobile Number',
    password: 'Password',
    confirmPassword: 'Confirm Password',
    forgotPassword: 'Forgot password?',
    signIn: 'Sign In',
    signingIn: 'Signing in...',
    register: 'Register',
    registering: 'Creating account...',
    noAccount: "Don't have an account?",
    alreadyAccount: 'Already have an account?',
    citizenLoginLink: 'Citizen Login',
    adminLoginLink: 'Admin Login',
    registerLink: 'Register now',
    backToLogin: 'Back to login',
    requestResetToken: 'Generate Reset Code',
    resetToken: 'Reset Code',
    newPassword: 'New Password',
    resetPasswordBtn: 'Reset Password',
    passwordsMismatch: 'Passwords do not match.',
    passwordTooShort: 'Password must be at least 6 characters.',
    demoCredentials: 'Demo Account',
    fillDemoCredentials: 'Fill Demo Credentials',
    authHeroTitle: 'Simple, Transparent Grievance Tracking',
    authHeroDesc: 'Report civic issues in English or Tamil. Automated keyword classification suggests the right department instantly, and all demo data stays saved in your browser.',
    featureAiClassify: 'Rule-Based Auto-Classification',
    featureAiClassifyDesc: 'Suggests department & category using keyword rules.',
    featureTracking: '3-Step Status Tracking',
    featureTrackingDesc: 'Follow complaints from Pending to In Progress and Resolved.',
    featureBilingual: 'English & Tamil Support',
    featureBilingualDesc: 'Clean bilingual interface with local browser storage.',

    // Navigation
    navDashboard: 'Dashboard',
    navSubmitGrievance: 'Submit Grievance',
    navTrackGrievance: 'Track Grievance',
    navMyGrievances: 'My Grievances',
    navAllGrievances: 'All Grievances',
    navDepartments: 'Departments',
    navNotifications: 'Notifications',
    citizenPortal: 'Citizen Portal',
    adminPortal: 'Admin Portal',

    // Citizen Dashboard
    hello: 'Hello',
    dashboardOverview: 'Here is an overview of your civic complaints saved in this browser.',
    totalGrievances: 'Total Complaints',
    pendingGrievances: 'Pending',
    inProgressGrievances: 'In Progress',
    resolvedGrievances: 'Resolved',
    recentComplaints: 'Recent Complaints',
    complaintStats: 'Complaints by Department',
    viewAll: 'View All',
    askAiAssistant: 'Help Assistant',
    aiShortcutTitle: 'Need help choosing a department?',
    aiShortcutDesc: 'Use the rule-based assistant to match keywords or look up your complaint ID status.',
    openChatbot: 'Open Assistant',
    noComplaintsYet: 'You have not submitted any complaints yet.',
    submitFirstComplaint: 'Submit your first complaint',

    // Table headers
    grievanceId: 'Complaint ID',
    title: 'Title',
    category: 'Category',
    department: 'Department',
    priority: 'Priority',
    status: 'Status',
    submittedDate: 'Date',
    latestUpdate: 'Latest Update',
    citizen: 'Citizen',

    // Grievance Submission
    submitGrievanceTitle: 'Register a New Complaint',
    submitGrievanceDesc: 'Describe the civic issue clearly. Rule-based keyword matching will suggest the department automatically — you can change it anytime.',
    complaintTitle: 'Complaint Title',
    complaintTitlePlaceholder: 'e.g., Water pipeline leakage on Main Street',
    complaintDescription: 'Complaint Description',
    complaintDescriptionPlaceholder: 'Describe the problem (e.g., water leakage, road damage, garbage collection, streetlight failure, drainage)...',
    location: 'Location / Area',
    locationPlaceholder: 'e.g., Anna Nagar, Ward 12',
    address: 'Full Address',
    addressPlaceholder: 'Street name, landmark, door number...',
    uploadImage: 'Upload Evidence Image',
    uploadHint: 'PNG, JPG or WEBP up to 1 MB (stored locally)',
    removeImage: 'Remove image',
    analyzeWithAi: 'Suggest Department',
    analyzing: 'Checking...',
    aiRecommendations: 'Rule-Based Suggestion',
    aiReviewHint: 'Automated keyword matching (demo, not a real AI model). Review or change the department and category manually before submitting.',
    aiReasoning: 'Matched Keywords',
    selectDepartment: 'Select Department',
    selectPriority: 'Select Priority',
    categoryPlaceholder: 'e.g., Water Supply',
    submitComplaintBtn: 'Submit Complaint',
    submitting: 'Submitting...',
    grievanceSubmittedTitle: 'Complaint Submitted Successfully!',
    grievanceSubmittedDesc: 'Your complaint has been saved in browser localStorage with the unique ID below.',
    trackThisGrievance: 'Track This Complaint',
    submitAnother: 'Submit Another',

    // Priorities
    priorityLow: 'Low',
    priorityMedium: 'Medium',
    priorityHigh: 'High',
    priorityCritical: 'Critical',

    // Statuses (3 core statuses)
    statusPending: 'Pending',
    statusInProgress: 'In Progress',
    statusResolved: 'Resolved',

    // Tracking
    trackTitle: 'Track Complaint Progress',
    trackDesc: 'Enter your complaint ID or pick one of your complaints to view its current status and update history.',
    enterGrievanceId: 'Enter Complaint ID (e.g., CR-2026-1001)',
    trackBtn: 'Track',
    progressTimeline: 'Status Timeline',
    statusHistory: 'Status Update History',
    complaintDetails: 'Complaint Details',
    attachedImage: 'Attached Image',
    yourComplaints: 'Your Complaints',
    notAssignedYet: 'Not assigned yet',
    noRemarks: 'No remarks added yet.',

    // Admin
    adminDashboardTitle: 'Administrator Dashboard',
    adminDashboardDesc: 'View all complaints saved locally, filter by department or status, and update progress immediately.',
    searchPlaceholder: 'Search by complaint ID or title...',
    filterByStatus: 'Filter by Status',
    manageGrievance: 'Manage',
    citizenInfo: 'Citizen Information',
    aiSuggestedCategory: 'Suggested Category',
    aiRecommendedDept: 'Suggested Department',
    assignDepartment: 'Assign Department',
    updateStatus: 'Update Status',
    adminRemarks: 'Remarks',
    adminRemarksPlaceholder: 'Add update remarks for the citizen...',
    saveChanges: 'Save Changes',
    updating: 'Updating...',
    updatedSuccess: 'Complaint updated and saved to localStorage.',

    // Departments
    departmentsTitle: 'Department Management',
    departmentsDesc: 'Manage municipal departments used for complaint routing and rule-based classification.',
    addDepartment: 'Add Department',
    editDepartment: 'Edit Department',
    departmentName: 'Department Name',
    departmentCode: 'Code',
    departmentDescription: 'Description',
    departmentEmail: 'Contact Email',
    departmentStatus: 'Status',
    saveDepartment: 'Save Department',

    // Notifications
    notifications: 'Notifications',
    markAllRead: 'Mark all read',
    noNotifications: 'No notifications yet.',

    // Assistant Widget
    chatbotTitle: 'CivicResolve Help Assistant',
    chatbotSubtitle: 'Rule-based demo helper • English & தமிழ்',
    chatbotPlaceholder: 'Describe an issue or enter a complaint ID (e.g., CR-2026-1001)...',
    chatbotWelcome: 'Hi! I am a simple rule-based assistant for this demo. Describe a problem to find the right department, ask how to submit, or check a complaint ID stored in your browser.',
    chatbotSend: 'Send',
    chatbotThinking: 'Checking...',
    chatbotClear: 'Clear chat',
    chatbotErrorTitle: 'Assistant Error',
    chatbotSuggested1: 'Streetlight failure on my road',
    chatbotSuggested2: 'What is the status of my complaints?',
    chatbotSuggested3: 'How do I submit a complaint?',
  },
  ta: {
    appName: 'CivicResolve',
    appTagline: 'குறை தீர்ப்பு மேலாண்மை',
    appSubtitle: 'பல்வேறு துறைகளில் எளிதாக புகார் பதிவு மற்றும் கண்காணிப்பு (உள்ளூர் டெமோ)',

    // Language
    english: 'English',
    tamil: 'தமிழ்',

    // Common
    loading: 'ஏற்றப்படுகிறது...',
    save: 'சேமி',
    cancel: 'ரத்து செய்',
    close: 'மூடு',
    submit: 'சமர்ப்பி',
    search: 'தேடு',
    filter: 'வடிகட்டு',
    all: 'அனைத்தும்',
    allDepartments: 'அனைத்து துறைகள்',
    allStatuses: 'அனைத்து நிலைகள்',
    allPriorities: 'அனைத்து முன்னுரிமைகள்',
    filterByPriority: 'முன்னுரிமை மூலம் வடிகட்டு',
    prioritySummary: 'முன்னுரிமை வாரியான புகார்கள்',
    view: 'பார்',
    edit: 'திருத்து',
    actions: 'செயல்கள்',
    back: 'பின்செல்',
    logout: 'வெளியேறு',
    refresh: 'புதுப்பி',
    delete: 'நீக்கு',
    active: 'செயலில்',
    inactive: 'செயலற்றது',
    noData: 'பதிவுகள் எதுவும் இல்லை.',
    optional: 'விருப்பமானது',
    required: 'அவசியம்',

    // Auth
    welcomeBack: 'மீண்டும் வருக',
    loginSubtitle: 'புகார்களை பதிவு செய்யவும் கண்காணிக்கவும் டெமோ கணக்கில் உள்நுழையவும்.',
    adminLoginTitle: 'நிர்வாகி உள்நுழைவு',
    adminLoginSubtitle: 'புகார்களை பார்வையிட, துறை ஒதுக்க மற்றும் நிலையை மாற்ற உள்நுழையவும்.',
    createAccount: 'புதிய கணக்கை உருவாக்கவும்',
    registerSubtitle: 'உள்ளூர் டெமோ கணக்கை பதிவு செய்து புகார்களை கண்காணிக்கவும்.',
    forgotPasswordTitle: 'கடவுச்சொல் மீட்டமைப்பு',
    forgotPasswordSubtitle: 'உள்ளூர் மீட்டமைப்பு குறியீட்டை பெற உங்கள் மின்னஞ்சலை உள்ளிடவும்.',
    fullName: 'முழுப் பெயர்',
    email: 'மின்னஞ்சல் முகவரி',
    mobileNumber: 'கைபேசி எண்',
    password: 'கடவுச்சொல்',
    confirmPassword: 'கடவுச்சொல்லை உறுதி செய்க',
    forgotPassword: 'கடவுச்சொல் மறந்ததா?',
    signIn: 'உள்நுழை',
    signingIn: 'உள்நுழைகிறது...',
    register: 'பதிவு செய்',
    registering: 'கணக்கு உருவாக்கப்படுகிறது...',
    noAccount: 'கணக்கு இல்லையா?',
    alreadyAccount: 'ஏற்கனவே கணக்கு உள்ளதா?',
    citizenLoginLink: 'குடிமகன் உள்நுழைவு',
    adminLoginLink: 'நிர்வாகி உள்நுழைவு',
    registerLink: 'இப்போது பதிவு செய்',
    backToLogin: 'உள்நுழைவு பக்கத்திற்கு திரும்பு',
    requestResetToken: 'மீட்டமைப்பு குறியீடு பெறுக',
    resetToken: 'மீட்டமைப்பு குறியீடு',
    newPassword: 'புதிய கடவுச்சொல்',
    resetPasswordBtn: 'கடவுச்சொல்லை மாற்று',
    passwordsMismatch: 'கடவுச்சொற்கள் பொருந்தவில்லை.',
    passwordTooShort: 'கடவுச்சொல் குறைந்தது 6 எழுத்துகள் இருக்க வேண்டும்.',
    demoCredentials: 'டெமோ கணக்கு',
    fillDemoCredentials: 'டெமோ விவரங்களை நிரப்பு',
    authHeroTitle: 'எளிய மற்றும் வெளிப்படையான புகார் கண்காணிப்பு',
    authHeroDesc: 'தமிழ் அல்லது ஆங்கிலத்தில் புகார் அளிக்கலாம். விதி-அடிப்படையிலான முக்கிய சொல் வகைப்பாடு சரியான துறையை பரிந்துரைக்கும்.',
    featureAiClassify: 'விதி-அடிப்படையிலான வகைப்பாடு',
    featureAiClassifyDesc: 'முக்கிய சொற்கள் மூலம் துறை மற்றும் வகையை பரிந்துரைக்கும்.',
    featureTracking: '3-நிலை புகார் கண்காணிப்பு',
    featureTrackingDesc: 'நிலுவையில் முதல் தீர்க்கப்பட்டது வரை நிலையை காணலாம்.',
    featureBilingual: 'தமிழ் & ஆங்கிலம் ஆதரவு',
    featureBilingualDesc: 'உலாவி சேமிப்புடன் எளிமையான தமிழ் இடைமுகம்.',

    // Navigation
    navDashboard: 'முகப்பு',
    navSubmitGrievance: 'புகார் பதிவு',
    navTrackGrievance: 'புகார் கண்காணிப்பு',
    navMyGrievances: 'என் புகார்கள்',
    navAllGrievances: 'அனைத்து புகார்கள்',
    navDepartments: 'துறைகள்',
    navNotifications: 'அறிவிப்புகள்',
    citizenPortal: 'குடிமகன் தளம்',
    adminPortal: 'நிர்வாகி தளம்',

    // Citizen Dashboard
    hello: 'வணக்கம்',
    dashboardOverview: 'உங்கள் உலாவியில் சேமிக்கப்பட்ட புகார்களின் சுருக்கம் இங்கே உள்ளது.',
    totalGrievances: 'மொத்த புகார்கள்',
    pendingGrievances: 'நிலுவையில்',
    inProgressGrievances: 'நடைபெறுகிறது',
    resolvedGrievances: 'தீர்க்கப்பட்டது',
    recentComplaints: 'சமீபத்திய புகார்கள்',
    complaintStats: 'துறை வாரியான புகார்கள்',
    viewAll: 'அனைத்தையும் பார்',
    askAiAssistant: 'உதவி சாட்',
    aiShortcutTitle: 'துறை தேர்வில் உதவி தேவையா?',
    aiShortcutDesc: 'சரியான துறையை கண்டறிய அல்லது புகார் நிலையை சரிபார்க்க உதவி சாட்டை பயன்படுத்தவும்.',
    openChatbot: 'உதவியாளரை திற',
    noComplaintsYet: 'நீங்கள் இன்னும் எந்த புகாரும் பதிவு செய்யவில்லை.',
    submitFirstComplaint: 'உங்கள் முதல் புகாரை பதிவு செய்',

    // Table headers
    grievanceId: 'புகார் எண்',
    title: 'தலைப்பு',
    category: 'வகை',
    department: 'துறை',
    priority: 'முன்னுரிமை',
    status: 'நிலை',
    submittedDate: 'தேதி',
    latestUpdate: 'சமீபத்திய தகவல்',
    citizen: 'குடிமகன்',

    // Grievance Submission
    submitGrievanceTitle: 'புதிய புகார் பதிவு',
    submitGrievanceDesc: 'பிரச்சினையை தெளிவாக எழுதுங்கள். முக்கிய சொற்கள் மூலம் சரியான துறை பரிந்துரைக்கப்படும் — தேவைப்பட்டால் மாற்றலாம்.',
    complaintTitle: 'புகார் தலைப்பு',
    complaintTitlePlaceholder: 'எ.கா: எங்கள் தெருவில் குடிநீர் கசிவு',
    complaintDescription: 'புகார் விவரம்',
    complaintDescriptionPlaceholder: 'பிரச்சினையை எழுதுங்கள் (தண்ணீர் கசிவு, சாலை பள்ளம், குப்பை, தெரு விளக்கு, சாக்கடை)...',
    location: 'இடம் / பகுதி',
    locationPlaceholder: 'எ.கா: அண்ணா நகர், வார்டு 12',
    address: 'முழு முகவரி',
    addressPlaceholder: 'தெரு பெயர், அடையாளம், வீட்டு எண்...',
    uploadImage: 'புகைப்படம் இணைக்கவும்',
    uploadHint: 'PNG, JPG அல்லது WEBP (அதிகபட்சம் 1 MB)',
    removeImage: 'படத்தை நீக்கு',
    analyzeWithAi: 'துறை பரிந்துரை',
    analyzing: 'சரிபார்க்கிறது...',
    aiRecommendations: 'விதி-அடிப்படையிலான பரிந்துரை',
    aiReviewHint: 'இது தானியங்கி முக்கிய சொல் பொருத்தம் (உண்மையான AI அல்ல). சமர்ப்பிக்கும் முன் துறையை மாற்றலாம்.',
    aiReasoning: 'பொருந்திய சொற்கள்',
    selectDepartment: 'துறையை தேர்ந்தெடுக்கவும்',
    selectPriority: 'முன்னுரிமையை தேர்ந்தெடுக்கவும்',
    categoryPlaceholder: 'எ.கா: குடிநீர் விநியோகம்',
    submitComplaintBtn: 'புகாரை சமர்ப்பி',
    submitting: 'சமர்ப்பிக்கிறது...',
    grievanceSubmittedTitle: 'புகார் வெற்றிகரமாக பதிவு செய்யப்பட்டது!',
    grievanceSubmittedDesc: 'உங்கள் புகார் கீழே உள்ள எண்ணுடன் உலாவி சேமிப்பில் பதிவு செய்யப்பட்டது.',
    trackThisGrievance: 'இந்த புகாரை கண்காணி',
    submitAnother: 'மற்றொரு புகார் பதிவு',

    // Priorities
    priorityLow: 'குறைவு',
    priorityMedium: 'நடுத்தரம்',
    priorityHigh: 'அதிகம்',
    priorityCritical: 'மிக அவசரம்',

    // Statuses
    statusPending: 'நிலுவையில்',
    statusInProgress: 'நடைபெறுகிறது',
    statusResolved: 'தீர்க்கப்பட்டது',

    // Tracking
    trackTitle: 'புகார் நிலை கண்காணிப்பு',
    trackDesc: 'புகார் எண்ணை உள்ளிடவும் அல்லது உங்கள் புகார்களில் ஒன்றை தேர்ந்தெடுத்து நிலையை காணவும்.',
    enterGrievanceId: 'புகார் எண் (எ.கா: CR-2026-1001)',
    trackBtn: 'கண்காணி',
    progressTimeline: 'நிலை காலவரிசை',
    statusHistory: 'நிலை மாற்ற வரலாறு',
    complaintDetails: 'புகார் விவரங்கள்',
    attachedImage: 'இணைக்கப்பட்ட படம்',
    yourComplaints: 'உங்கள் புகார்கள்',
    notAssignedYet: 'இன்னும் ஒதுக்கப்படவில்லை',
    noRemarks: 'இன்னும் குறிப்புகள் இல்லை.',

    // Admin
    adminDashboardTitle: 'நிர்வாகி முகப்பு',
    adminDashboardDesc: 'அனைத்து புகார்களையும் பார்வையிட்டு, துறை அல்லது நிலை மூலம் வடிகட்டி புதுப்பிக்கவும்.',
    searchPlaceholder: 'புகார் எண் அல்லது தலைப்பு மூலம் தேடு...',
    filterByStatus: 'நிலை மூலம் வடிகட்டு',
    manageGrievance: 'நிர்வகி',
    citizenInfo: 'குடிமகன் விவரம்',
    aiSuggestedCategory: 'பரிந்துரைத்த வகை',
    aiRecommendedDept: 'பரிந்துரைத்த துறை',
    assignDepartment: 'துறை ஒதுக்கீடு',
    updateStatus: 'நிலையை மாற்று',
    adminRemarks: 'குறிப்புகள்',
    adminRemarksPlaceholder: 'குடிமகனுக்கான தகவல் குறிப்பை எழுதுங்கள்...',
    saveChanges: 'மாற்றங்களை சேமி',
    updating: 'சேமிக்கிறது...',
    updatedSuccess: 'புகார் நிலை வெற்றிகரமாக புதுப்பிக்கப்பட்டது.',

    // Departments
    departmentsTitle: 'துறை மேலாண்மை',
    departmentsDesc: 'புகார் ஒதுக்கீடு மற்றும் வகைப்பாட்டுக்கான துறைகளை நிர்வகிக்கவும்.',
    addDepartment: 'புதிய துறை சேர்',
    editDepartment: 'துறையை திருத்து',
    departmentName: 'துறை பெயர்',
    departmentCode: 'குறியீடு',
    departmentDescription: 'விளக்கம்',
    departmentEmail: 'தொடர்பு மின்னஞ்சல்',
    departmentStatus: 'நிலை',
    saveDepartment: 'துறையை சேமி',

    // Notifications
    notifications: 'அறிவிப்புகள்',
    markAllRead: 'அனைத்தையும் படித்ததாக குறி',
    noNotifications: 'அறிவிப்புகள் எதுவும் இல்லை.',

    // Assistant Widget
    chatbotTitle: 'CivicResolve உதவியாளர்',
    chatbotSubtitle: 'விதி-அடிப்படையிலான டெமோ • தமிழ் & English',
    chatbotPlaceholder: 'பிரச்சினையை எழுதுங்கள் அல்லது புகார் எண்ணை (CR-2026-1001) கேளுங்கள்...',
    chatbotWelcome: 'வணக்கம்! நான் இந்த டெமோவிற்கான விதி-அடிப்படையிலான உதவியாளர். சரியான துறையை அறிய பிரச்சினையை எழுதலாம் அல்லது உங்கள் புகார் எண்ணின் நிலையை கேட்கலாம்.',
    chatbotSend: 'அனுப்பு',
    chatbotThinking: 'சரிபார்க்கிறது...',
    chatbotClear: 'உரையாடலை அழி',
    chatbotErrorTitle: 'உதவியாளர் பிழை',
    chatbotSuggested1: 'எங்கள் தெருவில் விளக்கு எரியவில்லை',
    chatbotSuggested2: 'என் புகார்களின் நிலை என்ன?',
    chatbotSuggested3: 'புகார் பதிவு செய்வது எப்படி?',
  },
};

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('civicresolve_lang') || 'en';
  });

  const changeLanguage = (lang) => {
    setLanguage(lang);
    localStorage.setItem('civicresolve_lang', lang);
  };

  const t = (key) => {
    return translations[language]?.[key] || translations.en[key] || key;
  };

  const translateStatus = (status) => {
    const map = {
      PENDING: t('statusPending'),
      IN_PROGRESS: t('statusInProgress'),
      RESOLVED: t('statusResolved'),
    };
    return map[status] || status;
  };

  const translatePriority = (priority) => {
    const normalized = String(priority || '').trim().toUpperCase();
    const map = {
      LOW: t('priorityLow'),
      MEDIUM: t('priorityMedium'),
      HIGH: t('priorityHigh'),
      CRITICAL: t('priorityHigh'),
    };
    return map[normalized] || t('priorityMedium');
  };

  return (
    <LanguageContext.Provider
      value={{ language, setLanguage: changeLanguage, t, translateStatus, translatePriority }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
