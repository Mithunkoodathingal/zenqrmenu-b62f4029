// Translation resources. To add a language, append to SUPPORTED_LANGUAGES and
// add a matching object to `resources` below. Missing keys fall back to English.

export type LangCode =
  | "en"
  | "hi"
  | "es"
  | "fr"
  | "ar"
  | "zh-CN"
  | "ja"
  | "ta"
  | "ml"
  | "de"
  | "pt"
  | "it"
  | "ru"
  | "ko"
  | "tr"
  | "th"
  | "ur"
  | "vi"
  | "bn"
  | "mr"
  | "te"
  | "kn";

export const SUPPORTED_LANGUAGES: {
  code: LangCode;
  native: string;
  english: string;
}[] = [
  { code: "en", native: "English", english: "English" },
  { code: "hi", native: "हिन्दी", english: "Hindi" },
  { code: "bn", native: "বাংলা", english: "Bengali" },
  { code: "ta", native: "தமிழ்", english: "Tamil" },
  { code: "te", native: "తెలుగు", english: "Telugu" },
  { code: "ml", native: "മലയാളം", english: "Malayalam" },
  { code: "kn", native: "ಕನ್ನಡ", english: "Kannada" },
  { code: "mr", native: "मराठी", english: "Marathi" },
  { code: "ur", native: "اردو", english: "Urdu" },
  { code: "ar", native: "العربية", english: "Arabic" },
  { code: "es", native: "Español", english: "Spanish" },
  { code: "fr", native: "Français", english: "French" },
  { code: "de", native: "Deutsch", english: "German" },
  { code: "it", native: "Italiano", english: "Italian" },
  { code: "pt", native: "Português", english: "Portuguese" },
  { code: "ru", native: "Русский", english: "Russian" },
  { code: "tr", native: "Türkçe", english: "Turkish" },
  { code: "zh-CN", native: "简体中文", english: "Chinese (Simplified)" },
  { code: "ja", native: "日本語", english: "Japanese" },
  { code: "ko", native: "한국어", english: "Korean" },
  { code: "th", native: "ไทย", english: "Thai" },
  { code: "vi", native: "Tiếng Việt", english: "Vietnamese" },
];

type Dict = {
  nav: {
    home: string;
    features: string;
    pricing: string;
    about: string;
    contact: string;
    dashboard: string;
    login: string;
    logout: string;
    getStarted: string;
    language: string;
  };
  footer: {
    tagline: string;
    product: string;
    company: string;
    legal: string;
    howItWorks: string;
    whatsapp: string;
    privacy: string;
    terms: string;
    refund: string;
    cancellation: string;
    help: string;
    rights: string;
  };
  landing: {
    heroTitle1: string;
    heroTitle2: string;
    heroSub: string;
    ctaPrimary: string;
    ctaSecondary: string;
    noCard: string;
    featuresTitle1: string;
    featuresTitle2: string;
    featuresSub: string;
    stepsTitle1: string;
    stepsTitle2: string;
    stepsSub: string;
    pricingTitle1: string;
    pricingTitle2: string;
    pricingSub: string;
    popular: string;
    ctaTitle: string;
    ctaSub: string;
  };
  auth: {
    login: string;
    loggingIn: string;
    signup: string;
    createAccount: string;
    creating: string;
    usernameOrEmail: string;
    username: string;
    email: string;
    password: string;
    confirmPassword: string;
    or: string;
    forgot: string;
    noAccount: string;
    haveAccount: string;
    signupLink: string;
    loginLink: string;
    welcomeBack: string;
    loginFailed: string;
    checkEmail: string;
    checkEmailSub: string;
    sentTo: string;
    goToLogin: string;
    resend: string;
    resending: string;
    resentSpam: string;
    emailVerified: string;
    emailVerifiedSub: string;
    continueLogin: string;
  };
  menu: { loading: string; empty: string; addToCart: string; viewCart: string };
  common: { error: string; serverError: string };
  // Page-level strings. Optional so existing language dicts remain valid;
  // missing keys cleanly fall back to English via i18next fallbackLng.
  pages?: PagesDict;
  
  dashboard?: DashboardDict;
  
  menuLang?: { label: string; menuLanguage: string };
};

type DashboardDict = {
  sidebar: {
    manageMenu: string;
    viewOrders: string;
    generateQR: string;
    restaurant: string;
    analytics: string;
    overview?: string;
    kitchen?: string;
    location?: string;
    delivery?: string;
    partners?: string;
    inventory?: string;
    coupons?: string;
    reviews?: string;
    notifications?: string;
    staff?: string;
    paymentSettings?: string;
    paymentHistory?: string;
    refunds?: string;
    receipts?: string;
    reports?: string;
    subscription?: string;
    logout?: string;
    upgradePlan?: string;
    subscribeNow?: string;
    comingSoon?: string;
  };

  manageMenu: {
    title: string;
    createWithAI: string;
    category: string;
    item: string;
    items: string;
    addCategory: string;
    addItem: string;
    editCategory: string;
    editItem: string;
    deleteCategory: string;
    deleteItem: string;
    noItems: string;
    searchPlaceholder: string;
  };

  orders: {
    title: string;
    allOrders: string;
    newOrder: string;
    confirmed: string;
    preparing: string;
    ready: string;
    completed: string;
    cancelled: string;
    pending: string;
    table: string;
    order: string;
    customer: string;
    total: string;
    status: string;
    time: string;
    refresh: string;
    markReady: string;
    markCompleted: string;
  };

  qr: {
    title: string;
    chooseStyle: string;
    preview: string;
    addTable: string;
    table: string;
    minimal: string;
    dark: string;
    cool: string;
    vibrant: string;
    scanToView: string;
    download: string;
    delete: string;
  };

  restaurant: {
    title: string;
    coverPhoto: string;
    logo: string;
    uploadLogo: string;
    restaurantName: string;
    cuisineType: string;
    address: string;
    description: string;
    phone: string;
    email: string;
    website: string;
    openingHours: string;
    save: string;
    saving: string;
  };

  analytics: {
    title: string;
    totalOrders: string;
    revenue: string;
    pending: string;
    completed: string;
    cancelled: string;
    menuItems: string;
    categories: string;
    tables: string;
    orders: string;
    topOrdered: string;
    orderStatus: string;
    today: string;
    days7: string;
    days30: string;
    days90: string;
    year: string;
  };

  common: {
    add: string;
    edit: string;
    delete: string;
    save: string;
    cancel: string;
    close: string;
    preview: string;
    search: string;
    loading: string;
    yes: string;
    no: string;
    confirm: string;
    back: string;
    next: string;
  };
};
type FeatureItem = { t: string; d: string };
type PagesDict = {
  about: {
    title1: string;
    title2: string;
    hero: string;
    storyTitle: string;
    storyBody: string;
    believeTitle: string;
    believeBody: string;
    cta: string;
  };
  features: {
    title1: string;
    title2: string;
    sub: string;
    items: Record<
      | "qr"
      | "menuMgmt"
      | "mobile"
      | "analytics"
      | "brand"
      | "secure"
      | "instant"
      | "kitchen"
      | "tracking"
      | "multi"
      | "payments"
      | "support",
      FeatureItem
    >;
  };
  pricing: {
    title1: string;
    title2: string;
    sub: string;
    secured: string;
    processing: string;
    activePlan: string;
    currentHigher: string;
    startFree: string;
    contactUs: string;
    upgrade: string;
    subscribe: string;
    subscribeNow: string;
    currentPlan: string;
    mostPopular: string;
    upTo: string;
    tables: string;
  };
  contact: {
    heroT1: string;
    heroT2: string;
    heroSub: string;
    chatWa: string;
    sendMsgBtn: string;
    methods: {
      emailT: string;
      emailD: string;
      waT: string;
      waD: string;
      chatT: string;
      chatD: string;
      chatDetail: string;
      mapT: string;
      mapD: string;
      mapDetail: string;
    };
    sendT1: string;
    sendT2: string;
    sendSub: string;
    sent: string;
    sentBody: string;
    sendAnother: string;
    fName: string;
    fEmail: string;
    fPhone: string;
    fRest: string;
    fMsg: string;
    fNamePh: string;
    fEmailPh: string;
    fPhonePh: string;
    fRestPh: string;
    fMsgPh: string;
    sending: string;
    sendBtn: string;
    demoT1: string;
    demoT2: string;
    demoSub: string;
    demoFeat1: string;
    demoFeat2: string;
    demoFeat3: string;
    demoFeat4: string;
    demoBtn: string;
    whyTitle: string;
    stat1L: string;
    stat1S: string;
    stat2L: string;
    stat2S: string;
    stat3L: string;
    stat3S: string;
    stat4L: string;
    stat4S: string;
    testT1: string;
    testT2: string;
    testSub: string;
    faqT1: string;
    faqT2: string;
    mapT1: string;
    mapT2: string;
    mapSub: string;
    requiredFields: string;
    openingWa: string;
    failed: string;
  };
  privacy: {
    title: string;
    updated: string;
    s1T: string;
    s1B: string;
    s2T: string;
    s2B: string;
    s3T: string;
    s3B: string;
    s4T: string;
    s4B: string;
    s5T: string;
    s5B: string;
  };
  terms: {
    title: string;
    updated: string;
    s1T: string;
    s1B: string;
    s2T: string;
    s2B: string;
    s3T: string;
    s3B: string;
    s4T: string;
    s4B: string;
    s5T: string;
    s5B: string;
    s6T: string;
    s6B: string;
  };
  refund: {
    title: string;
    updated: string;
    intro: string;
    s1T: string;
    s1B: string;
    s2T: string;
    s2B: string;
    s3T: string;
    s3B: string;
    s4T: string;
    s4B: string;
    s5T: string;
    s5B: string;
  };
  cancellation: {
    title: string;
    updated: string;
    intro: string;
    s1T: string;
    s1B: string;
    s2T: string;
    s2B: string;
    s2L1: string;
    s2L2: string;
    s2L3: string;
    s3T: string;
    s3B: string;
    s4T: string;
    s4B: string;
  };
  menuView: {
    invalidLink: string;
    invalidLinkBody: string;
    menuNotFound: string;
    menuLoadFail: string;
    tableId: string;
    table: string;
    all: string;
    noItems: string;
    add: string;
    viewCart: string;
    itemsOne: string;
    itemsOther: string;
    yourOrder: string;
    orderPlaced: string;
    orderPlacedSub: string;
    each: string;
    optionalDetails: string;
    name: string;
    phone: string;
    yourName: string;
    phoneNumber: string;
    total: string;
    placing: string;
    placeOrder: string;
    kitchenStatus: string;
    orderHash: string;
    wantMore: string;
    dismiss: string;
    completedTitle: string;
    completedSub: string;
    cancelledTitle: string;
    cancelledSub: string;
    stReceived: string;
    stReceivedD: string;
    stConfirmed: string;
    stConfirmedD: string;
    stPreparing: string;
    stPreparingD: string;
    stReady: string;
    stReadyD: string;
    stCompleted: string;
    stCompletedD: string;
  };
};

const en: Dict = {
  nav: {
    home: "Home",
    features: "Features",
    pricing: "Pricing",
    about: "About",
    contact: "Contact",
    dashboard: "Dashboard",
    login: "Log In",
    logout: "Log Out",
    getStarted: "Get Started Free",
    language: "Language",
  },
  footer: {
    tagline:
      "Create beautiful digital menus with QR codes for your restaurant. Go contactless, save costs, and delight your customers.",
    product: "Product",
    company: "Company",
    legal: "Legal",
    howItWorks: "How It Works",
    whatsapp: "WhatsApp",
    privacy: "Privacy Policy",
    terms: "Terms of Service",
    refund: "Refund Policy",
    cancellation: "Cancellation Policy",
    help: "Help",
    rights: "All rights reserved.",
  },
  landing: {
    heroTitle1: "Digital Menus,",
    heroTitle2: "Made Simple",
    heroSub:
      "Create beautiful QR code menus for your restaurant in minutes. Go contactless, reduce printing costs, and update your menu anytime — from anywhere.",
    ctaPrimary: "Get Started Free",
    ctaSecondary: "See How It Works",
    noCard: "No credit card required • Free forever plan",
    featuresTitle1: "Everything You Need to Go",
    featuresTitle2: "Digital",
    featuresSub:
      "Powerful tools to create, manage, and share your restaurant menu with ease.",
    stepsTitle1: "Get Started in",
    stepsTitle2: "3 Easy Steps",
    stepsSub:
      "From signup to serving digital menus — it takes less than 10 minutes.",
    pricingTitle1: "Simple,",
    pricingTitle2: "Transparent Pricing",
    pricingSub: "Start free and upgrade as your business grows.",
    popular: "Most Popular",
    ctaTitle: "Ready to Modernize Your Menu?",
    ctaSub:
      "Join hundreds of restaurants already using Zen Menu to serve their customers a better dining experience.",
  },
  auth: {
    login: "Log In",
    loggingIn: "Logging in...",
    signup: "Sign Up",
    createAccount: "Create Account",
    creating: "Creating...",
    usernameOrEmail: "Username or Email",
    username: "Username",
    email: "Email",
    password: "Password",
    confirmPassword: "Confirm Password",
    or: "or",
    forgot: "Forgot password?",
    noAccount: "Don't have an account?",
    haveAccount: "Already have an account?",
    signupLink: "Sign Up",
    loginLink: "Log In",
    welcomeBack: "Welcome back!",
    loginFailed: "Login Failed",
    checkEmail: "Check Your Email",
    checkEmailSub:
      "Please click the link in the email to verify your account. Once verified, you can log in.",
    sentTo: "We've sent a verification link to",
    goToLogin: "Go to Login",
    resend: "Resend Verification Email",
    resending: "Resending...",
    resentSpam:
      "Didn't receive the email? Check your spam folder or click resend above.",
    emailVerified: "Email Verified!",
    emailVerifiedSub:
      "Your email has been successfully verified. You can now log in to your account.",
    continueLogin: "Continue to Login",
  },
  menu: {
    loading: "Loading menu...",
    empty: "No items available.",
    addToCart: "Add to cart",
    viewCart: "View cart",
  },
  common: { error: "Error", serverError: "Could not connect to server." },
  pages: {
    about: {
      title1: "About",
      title2: "ZenQR Menu",
      hero: "We're on a mission to modernize how restaurants present their menus — making dining contactless, fast, and beautiful for every guest.",
      storyTitle: "Our Story",
      storyBody:
        "ZenQR Menu was built to solve a simple problem: paper menus are expensive, slow to update, and unhygienic. We give restaurants a single dashboard to manage menus, generate QR codes per table, and update prices in real time.",
      believeTitle: "What We Believe",
      believeBody:
        "Great technology should be invisible. Diners scan, browse, and order — no apps, no logins, no friction. Restaurant owners get powerful tools without the complexity.",
      cta: "Start Free Today",
    },
    features: {
      title1: "Everything Your",
      title2: "Restaurant Needs",
      sub: "A complete digital menu platform — from QR generation to analytics — in one easy dashboard.",
      items: {
        qr: {
          t: "Custom QR Codes",
          d: "Generate styled, branded QR codes per table or location.",
        },
        menuMgmt: {
          t: "Menu Management",
          d: "Add categories, items, prices, and photos in real time.",
        },
        mobile: {
          t: "Mobile-First Menus",
          d: "Beautiful, fast-loading menus optimized for any phone.",
        },
        analytics: {
          t: "Analytics",
          d: "Track scans, views, and the most popular items.",
        },
        brand: {
          t: "Brand Customization",
          d: "Match your restaurant's colors, logo, and identity.",
        },
        secure: {
          t: "Secure & Reliable",
          d: "Enterprise-grade hosting with daily backups.",
        },
        instant: {
          t: "Instant Updates",
          d: "Change a price, and customers see it on the next scan.",
        },
        kitchen: {
          t: "Real-Time Kitchen Workflow",
          d: "Give your kitchen a live, organized view of every order — from received to ready.",
        },
        tracking: {
          t: "Live Order Tracking",
          d: "Keep diners engaged with an app-like experience that shows their order status in real time.",
        },
        multi: {
          t: "Multi-Language Menus",
          d: "Serve global diners with menus that adapt to their preferred language instantly.",
        },
        payments: {
          t: "Seamless Payments",
          d: "Accept secure online payments through Razorpay — UPI, cards, and wallets supported.",
        },
        support: {
          t: "Free Onboarding & Support",
          d: "We set up your menu, QR codes, and branding for free — plus dedicated support whenever you need.",
        },
      },
    },
    pricing: {
      title1: "Simple,",
      title2: "Transparent Pricing",
      sub: "Start free and upgrade as your business grows. No hidden fees, cancel anytime.",
      secured:
        "🔒 Payments secured by Razorpay • Cancel anytime • No hidden charges",
      processing: "Processing...",
      activePlan: "✓ Active Plan",
      currentHigher: "Current Plan is Higher",
      startFree: "Start Free",
      contactUs: "Contact Us",
      upgrade: "Upgrade",
      subscribe: "Subscribe",
      subscribeNow: "Subscribe Now",
      currentPlan: "Current Plan",
      mostPopular: "Most Popular",
      upTo: "Up to",
      tables: "tables",
    },
    contact: {
      heroT1: "Let's",
      heroT2: "Get in Touch",
      heroSub:
        "Have questions? Want a demo? We'd love to hear from you. Reach out and we'll respond within hours.",
      chatWa: "Chat on WhatsApp",
      sendMsgBtn: "Send a Message",
      methods: {
        emailT: "Email Us",
        emailD: "For support & sales enquiries",
        waT: "WhatsApp Only",
        waD: "Quick replies, Mon–Sat 10am–7pm",
        chatT: "Live Chat",
        chatD: "Instant support via WhatsApp",
        chatDetail: "Chat on WhatsApp",
        mapT: "Office Address",
        mapD: "Karnataka, India",
        mapDetail: "Gokulam, Mysore",
      },
      sendT1: "Send Us a",
      sendT2: "Message",
      sendSub: "Fill in the form and we'll get back to you within 24 hours.",
      sent: "Message Sent!",
      sentBody: "Thank you for reaching out. We'll get back to you shortly.",
      sendAnother: "Send Another Message",
      fName: "Name *",
      fEmail: "Email *",
      fPhone: "Phone (optional)",
      fRest: "Restaurant Name",
      fMsg: "Message / Requirement *",
      fNamePh: "Your name",
      fEmailPh: "you@example.com",
      fPhonePh: "+91-XXXXXXXXXX",
      fRestPh: "Your restaurant",
      fMsgPh: "Tell us what you're looking for...",
      sending: "Sending...",
      sendBtn: "Send Message",
      demoT1: "Book a",
      demoT2: "Free Demo",
      demoSub:
        "See Zen Menu in action! We'll walk you through the platform and show you how easy it is to digitize your restaurant menu.",
      demoFeat1: "Personalized walkthrough",
      demoFeat2: "Setup assistance included",
      demoFeat3: "No commitment required",
      demoFeat4: "Takes just 15 minutes",
      demoBtn: "Book Free Demo on WhatsApp",
      whyTitle: "Why Restaurants Choose Us",
      stat1L: "100+ Restaurants",
      stat1S: "Trust Zen Menu",
      stat2L: "< 10 Minutes",
      stat2S: "To go live",
      stat3L: "4.9/5 Rating",
      stat3S: "Customer satisfaction",
      stat4L: "99.9% Uptime",
      stat4S: "Always available",
      testT1: "Trusted by",
      testT2: "Restaurant Owners",
      testSub: "See what our customers have to say about Zen Menu.",
      faqT1: "Frequently Asked",
      faqT2: "Questions",
      mapT1: "Find",
      mapT2: "Us",
      mapSub: "Gokulam, Mysore, Karnataka, India",
      requiredFields: "Please fill in all required fields",
      openingWa: "Opening WhatsApp to send your message!",
      failed: "Something went wrong. Please try again.",
    },
    privacy: {
      title: "Privacy Policy",
      updated: "Last updated: May 2026",
      s1T: "1. Information We Collect",
      s1B: "We collect account details (name, email, restaurant info) and menu data you provide. We collect anonymous analytics on menu scans and views.",
      s2T: "2. How We Use Your Data",
      s2B: "To deliver the service, send transactional emails, process payments via Razorpay, and improve our product.",
      s3T: "3. Data Sharing",
      s3B: "We never sell your data. We share data only with processors required to run the service (hosting, payments, email).",
      s4T: "4. Your Rights",
      s4B: "You may request data export or account deletion any time at hello@zenqrmenu.com.",
      s5T: "5. Contact",
      s5B: "Questions? Email hello@zenqrmenu.com.",
    },
    terms: {
      title: "Terms of Service",
      updated: "Last updated: May 2026",
      s1T: "1. Acceptance",
      s1B: "By using ZenQR Menu, you agree to these terms.",
      s2T: "2. Subscriptions",
      s2B: "Paid plans renew monthly via Razorpay. Cancel any time from your dashboard.",
      s3T: "3. Acceptable Use",
      s3B: "Don't use the service for unlawful content or attempt to disrupt the platform.",
      s4T: "4. Refunds",
      s4B: "Refund requests within 7 days of a charge are reviewed case-by-case.",
      s5T: "5. Liability",
      s5B: 'Service is provided "as is". We\'re not liable for indirect damages.',
      s6T: "6. Contact",
      s6B: "For questions, email hello@zenqrmenu.com.",
    },
    refund: {
      title: "Refund Policy",
      updated: "Last updated: May 2026",
      intro:
        "At ZenQR Menu, we strive to provide reliable digital menu and restaurant management services. This Refund Policy outlines the circumstances under which refunds may be granted.",
      s1T: "1. Subscription Payments",
      s1B: "All subscription fees paid for ZenQR Menu plans are generally non-refundable once the subscription has been activated.",
      s2T: "2. Duplicate Payments",
      s2B: "If you are charged multiple times for the same subscription due to a technical error, the duplicate payment will be refunded after verification.",
      s3T: "3. Service Unavailability",
      s3B: "In the event of prolonged service unavailability caused solely by ZenQR Menu, you may contact our support team for review and possible compensation or refund.",
      s4T: "4. Cancellation of Subscription",
      s4B: "Cancelling a subscription will prevent future renewals but will not automatically result in a refund for the current billing period.",
      s5T: "5. Contact Us",
      s5B: "For refund-related queries, please email us at",
    },
    cancellation: {
      title: "Cancellation Policy",
      updated: "Last updated: May 2026",
      intro:
        "This Cancellation Policy explains how you may cancel your ZenQR Menu subscription and what to expect after cancellation.",
      s1T: "1. Subscription Cancellation",
      s1B: "You may cancel your subscription at any time through your account dashboard or by contacting our support team.",
      s2T: "2. Effect of Cancellation",
      s2B: "Upon cancellation:",
      s2L1: "No future billing will occur.",
      s2L2: "Existing subscription benefits remain active until the end of the current billing cycle.",
      s2L3: "Access to premium features will expire after the subscription period ends.",
      s3T: "3. No Partial Refunds",
      s3B: "ZenQR Menu does not provide partial refunds for unused portions of subscription periods unless required by law.",
      s4T: "4. Contact Information",
      s4B: "For cancellation assistance, please email us at",
    },
    menuView: {
      invalidLink: "Invalid Menu Link",
      invalidLinkBody:
        "This QR code or link is missing the restaurant identifier. Please scan a valid QR code.",
      menuNotFound: "Menu Not Found",
      menuLoadFail:
        "Could not load the menu. The restaurant may not exist or the link is invalid.",
      tableId: "Table ID",
      table: "Table",
      all: "All",
      noItems: "No items in this category.",
      add: "ADD",
      viewCart: "View Cart →",
      itemsOne: "item",
      itemsOther: "items",
      yourOrder: "Your Order",
      orderPlaced: "Order Placed!",
      orderPlacedSub: "Your order has been sent to the kitchen",
      each: "each",
      optionalDetails: "Optional Details",
      name: "Name",
      phone: "Phone",
      yourName: "Your name",
      phoneNumber: "Phone number",
      total: "Total",
      placing: "Placing Order...",
      placeOrder: "Place Order",
      kitchenStatus: "Kitchen Status",
      orderHash: "Order #",
      wantMore:
        "Want more? Just add items below and place another order anytime.",
      dismiss: "Dismiss",
      completedTitle: "Completed",
      completedSub:
        "Enjoy your meal! You can keep ordering anytime from the menu below.",
      cancelledTitle: "Cancelled",
      cancelledSub: "Please speak to staff if you need help.",
      stReceived: "Order Received",
      stReceivedD: "Waiting for the kitchen to confirm",
      stConfirmed: "Confirmed",
      stConfirmedD: "Kitchen has confirmed your order",
      stPreparing: "Preparing",
      stPreparingD: "Your food is being prepared",
      stReady: "Ready for Delivery",
      stReadyD: "Your food is on its way to your table",
      stCompleted: "Completed",
      stCompletedD: "Enjoy! Table is ready for the next order",
    },
  },
  
  dashboard: {
  sidebar: {
    manageMenu: "Manage Menu",
    viewOrders: "View Order",
    generateQR: "Generate QR",
    restaurant: "Restaurant",
    analytics: "Analytics",
    overview: "Overview",
    kitchen: "Kitchen (KDS)",
    location: "Location",
    delivery: "Delivery & Pickup",
    partners: "Delivery Partners",
    inventory: "Inventory",
    coupons: "Coupons",
    reviews: "Reviews",
    notifications: "Notifications",
    staff: "Staff",
    paymentSettings: "Payment Settings",
    paymentHistory: "Payment History",
    refunds: "Refunds",
    receipts: "Receipts",
    reports: "Reports",
    subscription: "Subscription",
    logout: "Log Out",
    upgradePlan: "Upgrade Plan",
    subscribeNow: "Subscribe Now",
    comingSoon: "Coming Soon",
  },

  manageMenu: {
    title: "Manage Menu",
    createWithAI: "Create Menu with AI",
    category: "Category",
    item: "Item",
    items: "items",
    addCategory: "Add Category",
    addItem: "Add Item",
    editCategory: "Edit Category",
    editItem: "Edit Item",
    deleteCategory: "Delete Category",
    deleteItem: "Delete Item",
    noItems: "No items available",
    searchPlaceholder: "Search menu...",
  },

  orders: {
    title: "View Orders",
    allOrders: "All Orders",
    newOrder: "New Order",
    confirmed: "Confirmed",
    preparing: "Preparing",
    ready: "Ready",
    completed: "Completed",
    cancelled: "Cancelled",
    pending: "Pending",
    table: "Table",
    order: "Order",
    customer: "Customer",
    total: "Total",
    status: "Status",
    time: "Time",
    refresh: "Refresh",
    markReady: "Mark Ready",
    markCompleted: "Mark Completed",
  },

  qr: {
    title: "Generate QR Codes",
    chooseStyle: "Choose QR Style",
    preview: "Preview",
    addTable: "Add Table",
    table: "Table",
    scanToView: "Scan to view menu",
    minimal: "Minimal",
    dark: "Dark",
    cool: "Cool",
    vibrant: "Vibrant",
    download: "Download",
    delete: "Delete",
  },

  restaurant: {
    title: "Restaurant Settings",
    coverPhoto: "Cover Photo",
    logo: "Restaurant Logo",
    uploadLogo: "Click to upload logo (square recommended)",
    restaurantName: "Restaurant Name",
    cuisineType: "Cuisine Type",
    address: "Address",
    description: "Description",
    phone: "Phone Number",
    email: "Email",
    website: "Website",
    openingHours: "Opening Hours",
    save: "Save Changes",
    saving: "Saving...",
  },

  analytics: {
    title: "Analytics",
    totalOrders: "Total Orders",
    revenue: "Revenue",
    pending: "Pending",
    completed: "Completed",
    cancelled: "Cancelled",
    menuItems: "Menu Items",
    categories: "Categories",
    tables: "Tables",
    orders: "Orders",
    topOrdered: "Top Ordered Items",
    orderStatus: "Order Status",
    today: "Today",
    days7: "7 Days",
    days30: "30 Days",
    days90: "90 Days",
    year: "1 Year",
  },

  common: {
    add: "Add",
    edit: "Edit",
    delete: "Delete",
    save: "Save",
    cancel: "Cancel",
    close: "Close",
    preview: "Preview",
    search: "Search",
    loading: "Loading...",
    yes: "Yes",
    no: "No",
    confirm: "Confirm",
    back: "Back",
    next: "Next",
  },
},
  menuLang: { label: "Language", menuLanguage: "Menu language" },
};

const hi: Dict = {
  nav: {
    home: "होम",
    features: "विशेषताएँ",
    pricing: "मूल्य",
    about: "हमारे बारे में",
    contact: "संपर्क",
    dashboard: "डैशबोर्ड",
    login: "लॉग इन",
    logout: "लॉग आउट",
    getStarted: "मुफ़्त शुरू करें",
    language: "भाषा",
  },
  footer: {
    tagline:
      "अपने रेस्तरां के लिए QR कोड के साथ सुंदर डिजिटल मेनू बनाएं। संपर्क रहित जाएं, लागत बचाएं और ग्राहकों को प्रसन्न करें।",
    product: "उत्पाद",
    company: "कंपनी",
    legal: "क़ानूनी",
    howItWorks: "यह कैसे काम करता है",
    whatsapp: "व्हाट्सएप",
    privacy: "गोपनीयता नीति",
    terms: "सेवा की शर्तें",
    refund: "रिफ़ंड नीति",
    cancellation: "रद्दीकरण नीति",
    help: "सहायता",
    rights: "सर्वाधिकार सुरक्षित।",
  },
  landing: {
    heroTitle1: "डिजिटल मेनू,",
    heroTitle2: "आसान बनाया",
    heroSub:
      "मिनटों में अपने रेस्तरां के लिए सुंदर QR कोड मेनू बनाएं। संपर्क रहित जाएं, छपाई की लागत कम करें और कभी भी, कहीं से भी अपना मेनू अपडेट करें।",
    ctaPrimary: "मुफ़्त शुरू करें",
    ctaSecondary: "देखें यह कैसे काम करता है",
    noCard: "क्रेडिट कार्ड की आवश्यकता नहीं • हमेशा के लिए मुफ़्त योजना",
    featuresTitle1: "डिजिटल होने के लिए आवश्यक",
    featuresTitle2: "सब कुछ",
    featuresSub:
      "अपने रेस्तरां मेनू को आसानी से बनाने, प्रबंधित और साझा करने के लिए शक्तिशाली उपकरण।",
    stepsTitle1: "शुरू करें",
    stepsTitle2: "3 आसान चरणों में",
    stepsSub:
      "साइनअप से डिजिटल मेनू परोसने तक — इसमें 10 मिनट से भी कम समय लगता है।",
    pricingTitle1: "सरल,",
    pricingTitle2: "पारदर्शी मूल्य",
    pricingSub:
      "मुफ़्त शुरू करें और अपने व्यवसाय के बढ़ने के साथ अपग्रेड करें।",
    popular: "सबसे लोकप्रिय",
    ctaTitle: "अपना मेनू आधुनिक बनाने के लिए तैयार हैं?",
    ctaSub:
      "सैकड़ों रेस्तरां पहले से ही Zen Menu का उपयोग कर रहे हैं अपने ग्राहकों को बेहतर डाइनिंग अनुभव देने के लिए।",
  },
  auth: {
    login: "लॉग इन",
    loggingIn: "लॉग इन हो रहा है...",
    signup: "साइन अप",
    createAccount: "खाता बनाएं",
    creating: "बनाया जा रहा है...",
    usernameOrEmail: "यूज़रनेम या ईमेल",
    username: "यूज़रनेम",
    email: "ईमेल",
    password: "पासवर्ड",
    confirmPassword: "पासवर्ड की पुष्टि करें",
    or: "या",
    forgot: "पासवर्ड भूल गए?",
    noAccount: "खाता नहीं है?",
    haveAccount: "पहले से खाता है?",
    signupLink: "साइन अप करें",
    loginLink: "लॉग इन करें",
    welcomeBack: "वापसी पर स्वागत है!",
    loginFailed: "लॉग इन विफल",
    checkEmail: "अपना ईमेल देखें",
    checkEmailSub:
      "कृपया अपना खाता सत्यापित करने के लिए ईमेल में लिंक पर क्लिक करें। सत्यापित होने के बाद, आप लॉग इन कर सकते हैं।",
    sentTo: "हमने सत्यापन लिंक भेजा है",
    goToLogin: "लॉग इन पर जाएं",
    resend: "सत्यापन ईमेल पुनः भेजें",
    resending: "पुनः भेजा जा रहा है...",
    resentSpam:
      "ईमेल नहीं मिला? अपना स्पैम फ़ोल्डर देखें या ऊपर पुनः भेजें पर क्लिक करें।",
    emailVerified: "ईमेल सत्यापित!",
    emailVerifiedSub:
      "आपका ईमेल सफलतापूर्वक सत्यापित हो गया है। अब आप अपने खाते में लॉग इन कर सकते हैं।",
    continueLogin: "लॉग इन पर जारी रखें",
  },
  menu: {
    loading: "मेनू लोड हो रहा है...",
    empty: "कोई आइटम उपलब्ध नहीं।",
    addToCart: "कार्ट में जोड़ें",
    viewCart: "कार्ट देखें",
  },
  common: { error: "त्रुटि", serverError: "सर्वर से कनेक्ट नहीं हो सका।" },
  pages: {
    about: {
      title1: "हमारे बारे में",
      title2: "ZenQR Menu",
      hero: "हम रेस्तरां के मेनू प्रस्तुत करने के तरीके को आधुनिक बनाने के मिशन पर हैं — हर मेहमान के लिए डाइनिंग को संपर्क रहित, तेज़ और सुंदर बनाते हैं।",
      storyTitle: "हमारी कहानी",
      storyBody:
        "ZenQR Menu एक सरल समस्या को हल करने के लिए बनाया गया था: कागज़ के मेनू महंगे, अपडेट करने में धीमे और अस्वच्छ होते हैं। हम रेस्तरांओं को मेनू प्रबंधन, हर टेबल के लिए QR कोड बनाने और रीयल-टाइम में कीमतें अपडेट करने के लिए एक डैशबोर्ड देते हैं।",
      believeTitle: "हम क्या मानते हैं",
      believeBody:
        "बेहतरीन तकनीक अदृश्य होनी चाहिए। मेहमान स्कैन करें, ब्राउज़ करें और ऑर्डर करें — कोई ऐप नहीं, कोई लॉगिन नहीं, कोई परेशानी नहीं।",
      cta: "आज ही मुफ़्त शुरू करें",
    },
    features: {
      title1: "आपके रेस्तरां के लिए",
      title2: "सब कुछ",
      sub: "QR जनरेशन से एनालिटिक्स तक — एक आसान डैशबोर्ड में पूरा डिजिटल मेनू प्लेटफ़ॉर्म।",
      items: {
        qr: {
          t: "कस्टम QR कोड",
          d: "हर टेबल या स्थान के लिए ब्रांडेड QR कोड बनाएं।",
        },
        menuMgmt: {
          t: "मेनू प्रबंधन",
          d: "रीयल-टाइम में श्रेणियाँ, आइटम, कीमतें और फ़ोटो जोड़ें।",
        },
        mobile: {
          t: "मोबाइल-फ़र्स्ट मेनू",
          d: "किसी भी फ़ोन के लिए अनुकूलित सुंदर, तेज़ मेनू।",
        },
        analytics: {
          t: "एनालिटिक्स",
          d: "स्कैन, व्यूज़ और लोकप्रिय आइटम ट्रैक करें।",
        },
        brand: {
          t: "ब्रांड कस्टमाइज़ेशन",
          d: "अपने रेस्तरां के रंग, लोगो और पहचान से मेल खाएं।",
        },
        secure: {
          t: "सुरक्षित और विश्वसनीय",
          d: "दैनिक बैकअप के साथ एंटरप्राइज़-ग्रेड होस्टिंग।",
        },
        instant: {
          t: "तुरंत अपडेट",
          d: "कीमत बदलें, अगले स्कैन पर ग्राहकों को दिखेगी।",
        },
        kitchen: {
          t: "रीयल-टाइम किचन वर्कफ़्लो",
          d: "हर ऑर्डर का लाइव व्यू — मिलने से तैयार होने तक।",
        },
        tracking: {
          t: "लाइव ऑर्डर ट्रैकिंग",
          d: "ऐप जैसा अनुभव जो रीयल-टाइम में ऑर्डर स्टेटस दिखाता है।",
        },
        multi: {
          t: "बहु-भाषा मेनू",
          d: "वैश्विक मेहमानों को पसंदीदा भाषा में मेनू दें।",
        },
        payments: {
          t: "सहज भुगतान",
          d: "Razorpay के माध्यम से UPI, कार्ड और वॉलेट स्वीकारें।",
        },
        support: {
          t: "मुफ़्त ऑनबोर्डिंग और सहायता",
          d: "हम आपका मेनू, QR और ब्रांडिंग मुफ़्त में सेट करते हैं।",
        },
      },
    },
    pricing: {
      title1: "सरल,",
      title2: "पारदर्शी मूल्य",
      sub: "मुफ़्त शुरू करें और अपने व्यवसाय के बढ़ने के साथ अपग्रेड करें। कोई छिपी फीस नहीं, कभी भी रद्द करें।",
      secured:
        "🔒 भुगतान Razorpay द्वारा सुरक्षित • कभी भी रद्द करें • कोई छिपा शुल्क नहीं",
      processing: "प्रोसेसिंग...",
      activePlan: "✓ सक्रिय योजना",
      currentHigher: "मौजूदा योजना अधिक है",
      startFree: "मुफ़्त शुरू करें",
      contactUs: "संपर्क करें",
      upgrade: "अपग्रेड",
      subscribe: "सदस्यता लें",
      subscribeNow: "अभी सदस्यता लें",
      currentPlan: "वर्तमान योजना",
      mostPopular: "सबसे लोकप्रिय",
      upTo: "तक",
      tables: "टेबल",
    },
    contact: {
      heroT1: "आइए",
      heroT2: "संपर्क में रहें",
      heroSub:
        "प्रश्न हैं? डेमो चाहिए? हमसे संपर्क करें, हम घंटों में जवाब देंगे।",
      chatWa: "व्हाट्सएप पर चैट",
      sendMsgBtn: "संदेश भेजें",
      methods: {
        emailT: "ईमेल करें",
        emailD: "सहायता और बिक्री पूछताछ के लिए",
        waT: "केवल व्हाट्सएप",
        waD: "त्वरित जवाब, सोम–शनि सुबह 10 बजे–शाम 7 बजे",
        chatT: "लाइव चैट",
        chatD: "व्हाट्सएप के माध्यम से तुरंत सहायता",
        chatDetail: "व्हाट्सएप पर चैट",
        mapT: "कार्यालय पता",
        mapD: "कर्नाटक, भारत",
        mapDetail: "गोकुलम, मैसूर",
      },
      sendT1: "हमें भेजें",
      sendT2: "संदेश",
      sendSub: "फॉर्म भरें और हम 24 घंटे में जवाब देंगे।",
      sent: "संदेश भेजा गया!",
      sentBody: "संपर्क करने के लिए धन्यवाद। हम जल्द ही जवाब देंगे।",
      sendAnother: "एक और संदेश भेजें",
      fName: "नाम *",
      fEmail: "ईमेल *",
      fPhone: "फ़ोन (वैकल्पिक)",
      fRest: "रेस्तरां का नाम",
      fMsg: "संदेश / आवश्यकता *",
      fNamePh: "आपका नाम",
      fEmailPh: "you@example.com",
      fPhonePh: "+91-XXXXXXXXXX",
      fRestPh: "आपका रेस्तरां",
      fMsgPh: "हमें बताएं कि आप क्या ढूंढ रहे हैं...",
      sending: "भेज रहा है...",
      sendBtn: "संदेश भेजें",
      demoT1: "बुक करें",
      demoT2: "मुफ़्त डेमो",
      demoSub: "Zen Menu को एक्शन में देखें! हम आपको प्लेटफ़ॉर्म दिखाएंगे।",
      demoFeat1: "व्यक्तिगत वॉकथ्रू",
      demoFeat2: "सेटअप सहायता शामिल",
      demoFeat3: "कोई प्रतिबद्धता नहीं",
      demoFeat4: "केवल 15 मिनट लगते हैं",
      demoBtn: "व्हाट्सएप पर मुफ़्त डेमो बुक करें",
      whyTitle: "रेस्तरां हमें क्यों चुनते हैं",
      stat1L: "100+ रेस्तरां",
      stat1S: "Zen Menu पर भरोसा",
      stat2L: "< 10 मिनट",
      stat2S: "लाइव होने के लिए",
      stat3L: "4.9/5 रेटिंग",
      stat3S: "ग्राहक संतुष्टि",
      stat4L: "99.9% अपटाइम",
      stat4S: "हमेशा उपलब्ध",
      testT1: "विश्वास",
      testT2: "रेस्तरां मालिकों का",
      testSub: "हमारे ग्राहक Zen Menu के बारे में क्या कहते हैं।",
      faqT1: "अक्सर पूछे जाने वाले",
      faqT2: "प्रश्न",
      mapT1: "हमें",
      mapT2: "खोजें",
      mapSub: "गोकुलम, मैसूर, कर्नाटक, भारत",
      requiredFields: "कृपया सभी आवश्यक फ़ील्ड भरें",
      openingWa: "आपका संदेश भेजने के लिए व्हाट्सएप खुल रहा है!",
      failed: "कुछ गड़बड़ हो गई। कृपया पुनः प्रयास करें।",
    },
    privacy: {
      title: "गोपनीयता नीति",
      updated: "अंतिम अपडेट: मई 2026",
      s1T: "1. हम कौन सी जानकारी एकत्र करते हैं",
      s1B: "हम आपकी खाता जानकारी (नाम, ईमेल, रेस्तरां विवरण) और आपका मेनू डेटा एकत्र करते हैं। हम मेनू स्कैन और व्यूज़ पर अनाम एनालिटिक्स एकत्र करते हैं।",
      s2T: "2. हम आपके डेटा का उपयोग कैसे करते हैं",
      s2B: "सेवा प्रदान करने, लेन-देन संबंधी ईमेल भेजने, Razorpay के माध्यम से भुगतान संसाधित करने और हमारे उत्पाद को बेहतर बनाने के लिए।",
      s3T: "3. डेटा साझाकरण",
      s3B: "हम आपका डेटा कभी नहीं बेचते। हम सेवा चलाने के लिए आवश्यक प्रोसेसर के साथ ही डेटा साझा करते हैं।",
      s4T: "4. आपके अधिकार",
      s4B: "आप hello@zenqrmenu.com पर कभी भी डेटा निर्यात या खाता हटाने का अनुरोध कर सकते हैं।",
      s5T: "5. संपर्क",
      s5B: "प्रश्न? hello@zenqrmenu.com पर ईमेल करें।",
    },
    terms: {
      title: "सेवा की शर्तें",
      updated: "अंतिम अपडेट: मई 2026",
      s1T: "1. स्वीकृति",
      s1B: "ZenQR Menu का उपयोग करके आप इन शर्तों से सहमत हैं।",
      s2T: "2. सदस्यताएँ",
      s2B: "भुगतान योजनाएँ Razorpay के माध्यम से मासिक नवीनीकृत होती हैं। डैशबोर्ड से कभी भी रद्द करें।",
      s3T: "3. स्वीकार्य उपयोग",
      s3B: "सेवा का अवैध सामग्री के लिए उपयोग न करें या प्लेटफ़ॉर्म को बाधित करने का प्रयास न करें।",
      s4T: "4. रिफ़ंड",
      s4B: "शुल्क के 7 दिनों के भीतर रिफ़ंड अनुरोध केस-दर-केस आधार पर समीक्षा किए जाते हैं।",
      s5T: "5. दायित्व",
      s5B: 'सेवा "जैसी है" प्रदान की जाती है। हम अप्रत्यक्ष क्षति के लिए ज़िम्मेदार नहीं हैं।',
      s6T: "6. संपर्क",
      s6B: "प्रश्नों के लिए, hello@zenqrmenu.com पर ईमेल करें।",
    },
    refund: {
      title: "रिफ़ंड नीति",
      updated: "अंतिम अपडेट: मई 2026",
      intro:
        "ZenQR Menu पर, हम विश्वसनीय डिजिटल मेनू और रेस्तरां प्रबंधन सेवाएँ प्रदान करने का प्रयास करते हैं। यह रिफ़ंड नीति उन परिस्थितियों को रेखांकित करती है जिनके तहत रिफ़ंड दिए जा सकते हैं।",
      s1T: "1. सदस्यता भुगतान",
      s1B: "ZenQR Menu योजनाओं के लिए भुगतान की गई सभी सदस्यता शुल्क सदस्यता सक्रिय होने के बाद आम तौर पर वापस नहीं की जाती हैं।",
      s2T: "2. डुप्लिकेट भुगतान",
      s2B: "यदि तकनीकी त्रुटि के कारण आपसे एक ही सदस्यता के लिए कई बार शुल्क लिया जाता है, तो सत्यापन के बाद डुप्लिकेट भुगतान वापस किया जाएगा।",
      s3T: "3. सेवा अनुपलब्धता",
      s3B: "केवल ZenQR Menu के कारण होने वाली लंबी सेवा अनुपलब्धता के मामले में, आप समीक्षा और संभावित मुआवज़े या रिफ़ंड के लिए हमारी सहायता टीम से संपर्क कर सकते हैं।",
      s4T: "4. सदस्यता रद्द करना",
      s4B: "सदस्यता रद्द करना भविष्य के नवीनीकरण को रोक देगा लेकिन वर्तमान बिलिंग अवधि के लिए स्वचालित रूप से रिफ़ंड नहीं होगा।",
      s5T: "5. हमसे संपर्क करें",
      s5B: "रिफ़ंड संबंधी प्रश्नों के लिए, कृपया हमें यहां ईमेल करें:",
    },
    cancellation: {
      title: "रद्दीकरण नीति",
      updated: "अंतिम अपडेट: मई 2026",
      intro:
        "यह रद्दीकरण नीति बताती है कि आप अपनी ZenQR Menu सदस्यता कैसे रद्द कर सकते हैं और रद्द करने के बाद क्या उम्मीद करें।",
      s1T: "1. सदस्यता रद्दीकरण",
      s1B: "आप अपने खाता डैशबोर्ड के माध्यम से या हमारी सहायता टीम से संपर्क करके किसी भी समय अपनी सदस्यता रद्द कर सकते हैं।",
      s2T: "2. रद्दीकरण का प्रभाव",
      s2B: "रद्द करने पर:",
      s2L1: "कोई भविष्य का बिलिंग नहीं होगा।",
      s2L2: "मौजूदा सदस्यता लाभ वर्तमान बिलिंग चक्र के अंत तक सक्रिय रहेंगे।",
      s2L3: "सदस्यता अवधि समाप्त होने के बाद प्रीमियम सुविधाओं तक पहुँच समाप्त हो जाएगी।",
      s3T: "3. कोई आंशिक रिफ़ंड नहीं",
      s3B: "ZenQR Menu कानून द्वारा आवश्यक नहीं होने पर सदस्यता अवधियों के अप्रयुक्त भागों के लिए आंशिक रिफ़ंड प्रदान नहीं करता है।",
      s4T: "4. संपर्क जानकारी",
      s4B: "रद्दीकरण सहायता के लिए, कृपया हमें यहां ईमेल करें:",
    },
    menuView: {
      invalidLink: "अमान्य मेनू लिंक",
      invalidLinkBody:
        "इस QR कोड या लिंक में रेस्तरां पहचानकर्ता नहीं है। कृपया एक मान्य QR कोड स्कैन करें।",
      menuNotFound: "मेनू नहीं मिला",
      menuLoadFail:
        "मेनू लोड नहीं हो सका। रेस्तरां मौजूद नहीं हो सकता है या लिंक अमान्य है।",
      tableId: "टेबल ID",
      table: "टेबल",
      all: "सभी",
      noItems: "इस श्रेणी में कोई आइटम नहीं।",
      add: "जोड़ें",
      viewCart: "कार्ट देखें →",
      itemsOne: "आइटम",
      itemsOther: "आइटम",
      yourOrder: "आपका ऑर्डर",
      orderPlaced: "ऑर्डर दिया गया!",
      orderPlacedSub: "आपका ऑर्डर किचन को भेज दिया गया है",
      each: "प्रत्येक",
      optionalDetails: "वैकल्पिक विवरण",
      name: "नाम",
      phone: "फ़ोन",
      yourName: "आपका नाम",
      phoneNumber: "फ़ोन नंबर",
      total: "कुल",
      placing: "ऑर्डर दे रहे हैं...",
      placeOrder: "ऑर्डर दें",
      kitchenStatus: "किचन स्थिति",
      orderHash: "ऑर्डर #",
      wantMore: "और चाहिए? बस नीचे आइटम जोड़ें और कभी भी एक और ऑर्डर दें।",
      dismiss: "खारिज करें",
      completedTitle: "पूर्ण",
      completedSub:
        "अपना भोजन एन्जॉय करें! आप नीचे मेनू से कभी भी ऑर्डर करना जारी रख सकते हैं।",
      cancelledTitle: "रद्द",
      cancelledSub: "यदि आपको सहायता चाहिए तो कृपया स्टाफ से बात करें।",
      stReceived: "ऑर्डर मिला",
      stReceivedD: "किचन की पुष्टि का इंतज़ार",
      stConfirmed: "पुष्टि की गई",
      stConfirmedD: "किचन ने आपके ऑर्डर की पुष्टि की है",
      stPreparing: "तैयार हो रहा है",
      stPreparingD: "आपका खाना तैयार हो रहा है",
      stReady: "डिलीवरी के लिए तैयार",
      stReadyD: "आपका खाना आपकी टेबल की ओर है",
      stCompleted: "पूर्ण",
      stCompletedD: "एन्जॉय करें! टेबल अगले ऑर्डर के लिए तैयार है",
    },
  },
dashboard: {
  sidebar: {
    manageMenu: "मेनू प्रबंधित करें",
    viewOrders: "ऑर्डर देखें",
    generateQR: "QR बनाएँ",
    restaurant: "रेस्तरां",
    analytics: "विश्लेषण",
  },

  manageMenu: {
    title: "मेनू प्रबंधित करें",
    createWithAI: "AI से मेनू बनाएँ",
    category: "श्रेणी",
    item: "आइटम",
    items: "आइटम",
    addCategory: "श्रेणी जोड़ें",
    addItem: "आइटम जोड़ें",
    editCategory: "श्रेणी संपादित करें",
    editItem: "आइटम संपादित करें",
    deleteCategory: "श्रेणी हटाएँ",
    deleteItem: "आइटम हटाएँ",
    noItems: "कोई आइटम उपलब्ध नहीं",
    searchPlaceholder: "मेनू खोजें...",
  },

  orders: {
    title: "ऑर्डर देखें",
    allOrders: "सभी ऑर्डर",
    newOrder: "नया ऑर्डर",
    confirmed: "पुष्टि",
    preparing: "तैयार हो रहा है",
    ready: "तैयार",
    completed: "पूर्ण",
    cancelled: "रद्द",
    pending: "लंबित",
    table: "टेबल",
    order: "ऑर्डर",
    customer: "ग्राहक",
    total: "कुल",
    status: "स्थिति",
    time: "समय",
    refresh: "रीफ़्रेश करें",
    markReady: "तैयार चिह्नित करें",
    markCompleted: "पूर्ण चिह्नित करें",
  },

  qr: {
    title: "QR कोड बनाएँ",
    chooseStyle: "QR शैली चुनें",
    preview: "पूर्वावलोकन",
    addTable: "टेबल जोड़ें",
    table: "टेबल",
    scanToView: "मेनू देखने के लिए स्कैन करें",
    minimal: "सरल",
    dark: "डार्क",
    cool: "आकर्षक",
    vibrant: "रंगीन",
    download: "डाउनलोड",
    delete: "हटाएँ",
  },

  restaurant: {
    title: "रेस्तरां सेटिंग्स",
    coverPhoto: "कवर फोटो",
    logo: "रेस्तरां लोगो",
    uploadLogo: "लोगो अपलोड करने के लिए क्लिक करें (वर्गाकार अनुशंसित)",
    restaurantName: "रेस्तरां का नाम",
    cuisineType: "व्यंजन प्रकार",
    address: "पता",
    description: "विवरण",
    phone: "फ़ोन नंबर",
    email: "ईमेल",
    website: "वेबसाइट",
    openingHours: "खुलने का समय",
    save: "परिवर्तन सहेजें",
    saving: "सहेजा जा रहा है...",
  },

  analytics: {
    title: "विश्लेषण",
    totalOrders: "कुल ऑर्डर",
    revenue: "राजस्व",
    pending: "लंबित",
    completed: "पूर्ण",
    cancelled: "रद्द",
    menuItems: "मेनू आइटम",
    categories: "श्रेणियाँ",
    tables: "टेबल",
    orders: "ऑर्डर",
    topOrdered: "सबसे अधिक ऑर्डर किए गए आइटम",
    orderStatus: "ऑर्डर स्थिति",
    today: "आज",
    days7: "7 दिन",
    days30: "30 दिन",
    days90: "90 दिन",
    year: "1 वर्ष",
  },

  common: {
    add: "जोड़ें",
    edit: "संपादित करें",
    delete: "हटाएँ",
    save: "सहेजें",
    cancel: "रद्द करें",
    close: "बंद करें",
    preview: "पूर्वावलोकन",
    search: "खोजें",
    loading: "लोड हो रहा है...",
    yes: "हाँ",
    no: "नहीं",
    confirm: "पुष्टि करें",
    back: "वापस",
    next: "अगला",
  },
},
  menuLang: { label: "भाषा", menuLanguage: "मेनू भाषा" },
};

const es: Dict = {
  nav: {
    home: "Inicio",
    features: "Funciones",
    pricing: "Precios",
    about: "Acerca de",
    contact: "Contacto",
    dashboard: "Panel",
    login: "Iniciar sesión",
    logout: "Cerrar sesión",
    getStarted: "Comenzar gratis",
    language: "Idioma",
  },
  footer: {
    tagline:
      "Crea hermosos menús digitales con códigos QR para tu restaurante. Vuélvete sin contacto, ahorra costos y deleita a tus clientes.",
    product: "Producto",
    company: "Empresa",
    legal: "Legal",
    howItWorks: "Cómo funciona",
    whatsapp: "WhatsApp",
    privacy: "Política de privacidad",
    terms: "Términos de servicio",
    refund: "Política de reembolso",
    cancellation: "Política de cancelación",
    help: "Ayuda",
    rights: "Todos los derechos reservados.",
  },
  landing: {
    heroTitle1: "Menús Digitales,",
    heroTitle2: "Hechos Simples",
    heroSub:
      "Crea hermosos menús con código QR para tu restaurante en minutos. Vuélvete sin contacto, reduce costos de impresión y actualiza tu menú en cualquier momento.",
    ctaPrimary: "Comenzar gratis",
    ctaSecondary: "Ver cómo funciona",
    noCard: "Sin tarjeta de crédito • Plan gratuito para siempre",
    featuresTitle1: "Todo lo que necesitas para ser",
    featuresTitle2: "Digital",
    featuresSub:
      "Herramientas poderosas para crear, gestionar y compartir el menú de tu restaurante con facilidad.",
    stepsTitle1: "Comienza en",
    stepsTitle2: "3 sencillos pasos",
    stepsSub:
      "Desde el registro hasta servir menús digitales — toma menos de 10 minutos.",
    pricingTitle1: "Precios",
    pricingTitle2: "Simples y Transparentes",
    pricingSub: "Empieza gratis y mejora a medida que crece tu negocio.",
    popular: "Más Popular",
    ctaTitle: "¿Listo para modernizar tu menú?",
    ctaSub:
      "Únete a cientos de restaurantes que ya usan Zen Menu para brindar una mejor experiencia gastronómica.",
  },
  auth: {
    login: "Iniciar sesión",
    loggingIn: "Iniciando sesión...",
    signup: "Registrarse",
    createAccount: "Crear cuenta",
    creating: "Creando...",
    usernameOrEmail: "Usuario o correo",
    username: "Usuario",
    email: "Correo",
    password: "Contraseña",
    confirmPassword: "Confirmar contraseña",
    or: "o",
    forgot: "¿Olvidaste la contraseña?",
    noAccount: "¿No tienes cuenta?",
    haveAccount: "¿Ya tienes cuenta?",
    signupLink: "Regístrate",
    loginLink: "Iniciar sesión",
    welcomeBack: "¡Bienvenido de nuevo!",
    loginFailed: "Error de inicio",
    checkEmail: "Revisa tu correo",
    checkEmailSub:
      "Haz clic en el enlace del correo para verificar tu cuenta. Una vez verificada, puedes iniciar sesión.",
    sentTo: "Enviamos un enlace de verificación a",
    goToLogin: "Ir a iniciar sesión",
    resend: "Reenviar correo de verificación",
    resending: "Reenviando...",
    resentSpam:
      "¿No recibiste el correo? Revisa tu spam o haz clic en reenviar.",
    emailVerified: "¡Correo verificado!",
    emailVerifiedSub:
      "Tu correo ha sido verificado con éxito. Ahora puedes iniciar sesión.",
    continueLogin: "Continuar a iniciar sesión",
  },
  menu: {
    loading: "Cargando menú...",
    empty: "No hay artículos disponibles.",
    addToCart: "Añadir al carrito",
    viewCart: "Ver carrito",
  },
  common: { error: "Error", serverError: "No se pudo conectar al servidor." },

  dashboard: {
  sidebar: {
    manageMenu: "Administrar Menú",
    viewOrders: "Ver Pedidos",
    generateQR: "Generar QR",
    restaurant: "Restaurante",
    analytics: "Analíticas",
  },

  manageMenu: {
    title: "Administrar Menú",
    createWithAI: "Crear Menú con IA",
    category: "Categoría",
    item: "Elemento",
    items: "elementos",
    addCategory: "Agregar Categoría",
    addItem: "Agregar Elemento",
    editCategory: "Editar Categoría",
    editItem: "Editar Elemento",
    deleteCategory: "Eliminar Categoría",
    deleteItem: "Eliminar Elemento",
    noItems: "No hay elementos disponibles",
    searchPlaceholder: "Buscar en el menú...",
  },

  orders: {
    title: "Ver Pedidos",
    allOrders: "Todos los Pedidos",
    newOrder: "Nuevo Pedido",
    confirmed: "Confirmado",
    preparing: "Preparando",
    ready: "Listo",
    completed: "Completado",
    cancelled: "Cancelado",
    pending: "Pendiente",
    table: "Mesa",
    order: "Pedido",
    customer: "Cliente",
    total: "Total",
    status: "Estado",
    time: "Hora",
    refresh: "Actualizar",
    markReady: "Marcar como Listo",
    markCompleted: "Marcar como Completado",
  },

  qr: {
    title: "Generar Códigos QR",
    chooseStyle: "Elegir Estilo QR",
    preview: "Vista Previa",
    addTable: "Agregar Mesa",
    table: "Mesa",
    scanToView: "Escanee para ver el menú",
    minimal: "Minimalista",
    dark: "Oscuro",
    cool: "Moderno",
    vibrant: "Vibrante",
    download: "Descargar",
    delete: "Eliminar",
  },

  restaurant: {
    title: "Configuración del Restaurante",
    coverPhoto: "Foto de Portada",
    logo: "Logotipo del Restaurante",
    uploadLogo: "Haga clic para subir el logotipo (se recomienda formato cuadrado)",
    restaurantName: "Nombre del Restaurante",
    cuisineType: "Tipo de Cocina",
    address: "Dirección",
    description: "Descripción",
    phone: "Número de Teléfono",
    email: "Correo Electrónico",
    website: "Sitio Web",
    openingHours: "Horario de Atención",
    save: "Guardar Cambios",
    saving: "Guardando...",
  },

  analytics: {
    title: "Analíticas",
    totalOrders: "Pedidos Totales",
    revenue: "Ingresos",
    pending: "Pendientes",
    completed: "Completados",
    cancelled: "Cancelados",
    menuItems: "Elementos del Menú",
    categories: "Categorías",
    tables: "Mesas",
    orders: "Pedidos",
    topOrdered: "Elementos Más Pedidos",
    orderStatus: "Estado de los Pedidos",
    today: "Hoy",
    days7: "7 Días",
    days30: "30 Días",
    days90: "90 Días",
    year: "1 Año",
  },

  common: {
    add: "Agregar",
    edit: "Editar",
    delete: "Eliminar",
    save: "Guardar",
    cancel: "Cancelar",
    close: "Cerrar",
    preview: "Vista Previa",
    search: "Buscar",
    loading: "Cargando...",
    yes: "Sí",
    no: "No",
    confirm: "Confirmar",
    back: "Atrás",
    next: "Siguiente",
  },
},

  pages: {
    about: {
      title1: "Acerca de",
      title2: "ZenQR Menu",
      hero: "Nuestra misión es modernizar la forma en que los restaurantes presentan sus menús, haciendo que la experiencia gastronómica sea rápida, sin contacto y atractiva para todos los clientes.",
      storyTitle: "Nuestra Historia",
      storyBody:
        "ZenQR Menu fue creado para resolver un problema simple: los menús impresos son costosos, difíciles de actualizar y poco higiénicos. Ofrecemos un panel único para gestionar menús, generar códigos QR por mesa y actualizar precios en tiempo real.",
      believeTitle: "Lo Que Creemos",
      believeBody:
        "La mejor tecnología debe ser invisible. Los clientes escanean, navegan y ordenan sin aplicaciones, sin registros y sin complicaciones.",
      cta: "Comienza Gratis Hoy",
    },

    features: {
      title1: "Todo Lo Que Tu",
      title2: "Restaurante Necesita",
      sub: "Una plataforma completa de menú digital, desde códigos QR hasta análisis, en un solo panel.",
      items: {
        qr: {
          t: "Códigos QR Personalizados",
          d: "Genera códigos QR personalizados para cada mesa o ubicación.",
        },
        menuMgmt: {
          t: "Gestión de Menú",
          d: "Añade categorías, artículos, precios e imágenes en tiempo real.",
        },
        mobile: {
          t: "Menús Optimizados para Móvil",
          d: "Menús rápidos y atractivos para cualquier dispositivo.",
        },
        analytics: {
          t: "Analítica",
          d: "Monitorea escaneos, visitas y artículos populares.",
        },
        brand: {
          t: "Personalización de Marca",
          d: "Adapta colores, logotipo e identidad de tu restaurante.",
        },
        secure: {
          t: "Seguro y Confiable",
          d: "Infraestructura empresarial con copias de seguridad diarias.",
        },
        instant: {
          t: "Actualizaciones Instantáneas",
          d: "Actualiza precios y cambios al instante.",
        },
        kitchen: {
          t: "Flujo de Cocina en Tiempo Real",
          d: "Gestiona pedidos desde recibidos hasta listos.",
        },
        tracking: {
          t: "Seguimiento de Pedidos",
          d: "Los clientes pueden seguir su pedido en tiempo real.",
        },
        multi: {
          t: "Menús Multilingües",
          d: "Muestra automáticamente el menú en el idioma preferido del cliente.",
        },
        payments: {
          t: "Pagos Integrados",
          d: "Acepta pagos seguros mediante Razorpay.",
        },
        support: {
          t: "Soporte Gratuito",
          d: "Configuración y asistencia sin coste adicional.",
        },
      },
    },

    pricing: {
      title1: "Precios",
      title2: "Claros y Transparentes",
      sub: "Empieza gratis y mejora a medida que tu negocio crece.",
      secured:
        "🔒 Pagos protegidos por Razorpay • Cancela cuando quieras • Sin cargos ocultos",
      processing: "Procesando...",
      activePlan: "✓ Plan Activo",
      currentHigher: "Tu plan actual es superior",
      startFree: "Comenzar Gratis",
      contactUs: "Contáctanos",
      upgrade: "Actualizar",
      subscribe: "Suscribirse",
      subscribeNow: "Suscribirse Ahora",
      currentPlan: "Plan Actual",
      mostPopular: "Más Popular",
      upTo: "Hasta",
      tables: "mesas",
    },

    contact: {
      heroT1: "Ponte en",
      heroT2: "Contacto",
      heroSub:
        "¿Tienes preguntas o quieres una demostración? Estamos aquí para ayudarte.",
      chatWa: "Chatear por WhatsApp",
      sendMsgBtn: "Enviar Mensaje",

      methods: {
        emailT: "Correo Electrónico",
        emailD: "Consultas de soporte y ventas",
        waT: "WhatsApp",
        waD: "Respuestas rápidas",
        chatT: "Chat en Vivo",
        chatD: "Soporte instantáneo",
        chatDetail: "Abrir WhatsApp",
        mapT: "Dirección",
        mapD: "India",
        mapDetail: "Mysore",
      },

      sendT1: "Envíanos un",
      sendT2: "Mensaje",
      sendSub: "Completa el formulario y responderemos pronto.",
      sent: "¡Mensaje Enviado!",
      sentBody: "Gracias por contactarnos.",
      sendAnother: "Enviar Otro Mensaje",

      fName: "Nombre *",
      fEmail: "Correo *",
      fPhone: "Teléfono",
      fRest: "Nombre del Restaurante",
      fMsg: "Mensaje *",

      fNamePh: "Tu nombre",
      fEmailPh: "correo@ejemplo.com",
      fPhonePh: "+34...",
      fRestPh: "Tu restaurante",
      fMsgPh: "Cuéntanos lo que necesitas",

      sending: "Enviando...",
      sendBtn: "Enviar",

      demoT1: "Reserva una",
      demoT2: "Demostración Gratuita",
      demoSub: "Descubre ZenQR Menu en acción.",
      demoFeat1: "Recorrido personalizado",
      demoFeat2: "Ayuda de configuración",
      demoFeat3: "Sin compromiso",
      demoFeat4: "Solo 15 minutos",
      demoBtn: "Reservar Demo",

      whyTitle: "Por Qué Nos Eligen",
      stat1L: "100+ Restaurantes",
      stat1S: "Confían en nosotros",
      stat2L: "<10 Minutos",
      stat2S: "Para empezar",
      stat3L: "4.9/5",
      stat3S: "Satisfacción",
      stat4L: "99.9%",
      stat4S: "Disponibilidad",

      testT1: "Con la Confianza de",
      testT2: "Propietarios de Restaurantes",
      testSub: "Lo que dicen nuestros clientes.",

      faqT1: "Preguntas",
      faqT2: "Frecuentes",

      mapT1: "Encuéntranos",
      mapT2: "",
      mapSub: "Mysore, India",

      requiredFields: "Completa todos los campos requeridos",
      openingWa: "Abriendo WhatsApp...",
      failed: "Algo salió mal.",
    },

    privacy: {
      title: "Política de Privacidad",
      updated: "Última actualización: Mayo 2026",
      s1T: "Información Recopilada",
      s1B: "Recopilamos información de cuenta y datos de menú.",
      s2T: "Uso de los Datos",
      s2B: "Para proporcionar y mejorar el servicio.",
      s3T: "Compartición de Datos",
      s3B: "Nunca vendemos tus datos.",
      s4T: "Tus Derechos",
      s4B: "Puedes solicitar exportación o eliminación de datos.",
      s5T: "Contacto",
      s5B: "Escríbenos a hello@zenqrmenu.com",
    },

    terms: {
      title: "Términos de Servicio",
      updated: "Última actualización: Mayo de 2026",
      s1T: "1. Aceptación",
      s1B: "Al utilizar ZenQR Menu, aceptas estos términos.",
      s2T: "2. Suscripciones",
      s2B: "Los planes de pago se renuevan mensualmente a través de Razorpay. Puedes cancelar en cualquier momento desde tu panel de control.",
      s3T: "3. Uso Aceptable",
      s3B: "No utilices el servicio para contenido ilegal ni intentes interrumpir la plataforma.",
      s4T: "4. Reembolsos",
      s4B: "Las solicitudes de reembolso realizadas dentro de los 7 días posteriores a un cargo se revisan caso por caso.",
      s5T: "5. Responsabilidad",
      s5B: "El servicio se proporciona «tal cual». No somos responsables de daños indirectos.",
      s6T: "6. Contacto",
      s6B: "Para consultas, envía un correo electrónico a [hello@zenqrmenu.com](mailto:hello@zenqrmenu.com).",
    },

    refund: {
      title: "Política de Reembolso",
      updated: "Última actualización: Mayo de 2026",
      intro:
        "En ZenQR Menu, nos esforzamos por ofrecer servicios confiables de menú digital y gestión de restaurantes. Esta Política de Reembolso describe las circunstancias en las que puede concederse un reembolso.",
      s1T: "1. Pagos de Suscripción",
      s1B: "Las tarifas de suscripción pagadas por los planes de ZenQR Menu generalmente no son reembolsables una vez activada la suscripción.",
      s2T: "2. Pagos Duplicados",
      s2B: "Si se te cobra varias veces por la misma suscripción debido a un error técnico, el pago duplicado será reembolsado después de la verificación correspondiente.",
      s3T: "3. Indisponibilidad del Servicio",
      s3B: "En caso de una indisponibilidad prolongada del servicio causada únicamente por ZenQR Menu, puedes contactar con nuestro equipo de soporte para una revisión y posible compensación o reembolso.",
      s4T: "4. Cancelación de la Suscripción",
      s4B: "Cancelar una suscripción evitará futuras renovaciones, pero no dará lugar automáticamente a un reembolso por el período de facturación actual.",
      s5T: "5. Contáctanos",
      s5B: "Para consultas relacionadas con reembolsos, envíanos un correo electrónico a",
    },

    cancellation: {
      title: "Política de Cancelación",
      updated: "Última actualización: Mayo de 2026",
      intro:
        "Esta Política de Cancelación explica cómo puedes cancelar tu suscripción a ZenQR Menu y qué esperar después de la cancelación.",
      s1T: "1. Cancelación de Suscripción",
      s1B: "Puedes cancelar tu suscripción en cualquier momento desde el panel de tu cuenta o contactando con nuestro equipo de soporte.",
      s2T: "2. Efectos de la Cancelación",
      s2B: "Tras la cancelación:",
      s2L1: "No se realizarán futuros cobros.",
      s2L2: "Los beneficios de la suscripción actual permanecerán activos hasta el final del ciclo de facturación vigente.",
      s2L3: "El acceso a las funciones premium expirará al finalizar el período de suscripción.",
      s3T: "3. Sin Reembolsos Parciales",
      s3B: "ZenQR Menu no ofrece reembolsos parciales por períodos de suscripción no utilizados, salvo que la ley lo exija.",
      s4T: "4. Información de Contacto",
      s4B: "Para obtener ayuda con una cancelación, envíanos un correo electrónico a",
    },

    menuView: {
      invalidLink: "Enlace de Menú Inválido",
      invalidLinkBody:
        "Este código QR o enlace no contiene el identificador del restaurante. Escanea un código QR válido.",
      menuNotFound: "Menú No Encontrado",
      menuLoadFail:
        "No se pudo cargar el menú. Es posible que el restaurante no exista o que el enlace sea inválido.",
      tableId: "ID de Mesa",
      table: "Mesa",
      all: "Todos",
      noItems: "No hay artículos en esta categoría.",
      add: "AÑADIR",
      viewCart: "Ver Carrito →",
      itemsOne: "artículo",
      itemsOther: "artículos",
      yourOrder: "Tu Pedido",
      orderPlaced: "¡Pedido Realizado!",
      orderPlacedSub: "Tu pedido ha sido enviado a la cocina",
      each: "cada uno",
      optionalDetails: "Detalles Opcionales",
      name: "Nombre",
      phone: "Teléfono",
      yourName: "Tu nombre",
      phoneNumber: "Número de teléfono",
      total: "Total",
      placing: "Realizando pedido...",
      placeOrder: "Realizar Pedido",
      kitchenStatus: "Estado de Cocina",
      orderHash: "Pedido #",
      wantMore:
        "¿Quieres más? Añade más artículos abajo y realiza otro pedido en cualquier momento.",
      dismiss: "Cerrar",
      completedTitle: "Completado",
      completedSub:
        "¡Disfruta tu comida! Puedes seguir pidiendo desde el menú de abajo.",
      cancelledTitle: "Cancelado",
      cancelledSub: "Habla con el personal si necesitas ayuda.",
      stReceived: "Pedido Recibido",
      stReceivedD: "Esperando confirmación de la cocina",
      stConfirmed: "Confirmado",
      stConfirmedD: "La cocina ha confirmado tu pedido",
      stPreparing: "Preparando",
      stPreparingD: "Tu comida está siendo preparada",
      stReady: "Listo para Entrega",
      stReadyD: "Tu comida está en camino a tu mesa",
      stCompleted: "Completado",
      stCompletedD: "¡Disfruta! La mesa está lista para el siguiente pedido",
    },
  },
};

const fr: Dict = {
  nav: {
    home: "Accueil",
    features: "Fonctionnalités",
    pricing: "Tarifs",
    about: "À propos",
    contact: "Contact",
    dashboard: "Tableau de bord",
    login: "Connexion",
    logout: "Déconnexion",
    getStarted: "Commencer gratuitement",
    language: "Langue",
  },
  footer: {
    tagline:
      "Créez de magnifiques menus numériques avec QR codes pour votre restaurant. Sans contact, économisez et ravissez vos clients.",
    product: "Produit",
    company: "Entreprise",
    legal: "Légal",
    howItWorks: "Comment ça marche",
    whatsapp: "WhatsApp",
    privacy: "Politique de confidentialité",
    terms: "Conditions d'utilisation",
    refund: "Politique de remboursement",
    cancellation: "Politique d'annulation",
    help: "Aide",
    rights: "Tous droits réservés.",
  },
  landing: {
    heroTitle1: "Menus Numériques,",
    heroTitle2: "En Toute Simplicité",
    heroSub:
      "Créez de superbes menus QR pour votre restaurant en quelques minutes. Sans contact, réduisez les coûts d'impression et mettez à jour à tout moment.",
    ctaPrimary: "Commencer gratuitement",
    ctaSecondary: "Voir comment ça marche",
    noCard: "Pas de carte requise • Plan gratuit pour toujours",
    featuresTitle1: "Tout pour passer au",
    featuresTitle2: "Numérique",
    featuresSub:
      "Des outils puissants pour créer, gérer et partager votre menu en toute simplicité.",
    stepsTitle1: "Démarrez en",
    stepsTitle2: "3 étapes simples",
    stepsSub:
      "De l'inscription au service de menus numériques — en moins de 10 minutes.",
    pricingTitle1: "Tarifs",
    pricingTitle2: "Simples et Transparents",
    pricingSub: "Commencez gratuitement et évoluez avec votre activité.",
    popular: "Le plus populaire",
    ctaTitle: "Prêt à moderniser votre menu ?",
    ctaSub:
      "Rejoignez des centaines de restaurants qui utilisent déjà Zen Menu.",
  },
  auth: {
    login: "Connexion",
    loggingIn: "Connexion...",
    signup: "S'inscrire",
    createAccount: "Créer un compte",
    creating: "Création...",
    usernameOrEmail: "Nom d'utilisateur ou e-mail",
    username: "Nom d'utilisateur",
    email: "E-mail",
    password: "Mot de passe",
    confirmPassword: "Confirmer le mot de passe",
    or: "ou",
    forgot: "Mot de passe oublié ?",
    noAccount: "Pas de compte ?",
    haveAccount: "Déjà un compte ?",
    signupLink: "S'inscrire",
    loginLink: "Se connecter",
    welcomeBack: "Bon retour !",
    loginFailed: "Échec de connexion",
    checkEmail: "Vérifiez votre e-mail",
    checkEmailSub:
      "Cliquez sur le lien dans l'e-mail pour vérifier votre compte.",
    sentTo: "Nous avons envoyé un lien à",
    goToLogin: "Aller à la connexion",
    resend: "Renvoyer l'e-mail",
    resending: "Envoi...",
    resentSpam: "Pas reçu ? Vérifiez vos spams ou cliquez sur renvoyer.",
    emailVerified: "E-mail vérifié !",
    emailVerifiedSub: "Votre e-mail a été vérifié. Vous pouvez vous connecter.",
    continueLogin: "Continuer vers la connexion",
  },
  menu: {
    loading: "Chargement du menu...",
    empty: "Aucun article disponible.",
    addToCart: "Ajouter au panier",
    viewCart: "Voir le panier",
  },
  common: { error: "Erreur", serverError: "Connexion au serveur impossible." },

  dashboard: {
  sidebar: {
    manageMenu: "Gérer le Menu",
    viewOrders: "Voir les Commandes",
    generateQR: "Générer un QR",
    restaurant: "Restaurant",
    analytics: "Analyses",
  },

  manageMenu: {
    title: "Gérer le Menu",
    createWithAI: "Créer un Menu avec l'IA",
    category: "Catégorie",
    item: "Article",
    items: "articles",
    addCategory: "Ajouter une Catégorie",
    addItem: "Ajouter un Article",
    editCategory: "Modifier la Catégorie",
    editItem: "Modifier l'Article",
    deleteCategory: "Supprimer la Catégorie",
    deleteItem: "Supprimer l'Article",
    noItems: "Aucun article disponible",
    searchPlaceholder: "Rechercher dans le menu...",
  },

  orders: {
    title: "Voir les Commandes",
    allOrders: "Toutes les Commandes",
    newOrder: "Nouvelle Commande",
    confirmed: "Confirmée",
    preparing: "En Préparation",
    ready: "Prête",
    completed: "Terminée",
    cancelled: "Annulée",
    pending: "En Attente",
    table: "Table",
    order: "Commande",
    customer: "Client",
    total: "Total",
    status: "Statut",
    time: "Heure",
    refresh: "Actualiser",
    markReady: "Marquer comme Prête",
    markCompleted: "Marquer comme Terminée",
  },

  qr: {
    title: "Générer des Codes QR",
    chooseStyle: "Choisir un Style de QR",
    preview: "Aperçu",
    addTable: "Ajouter une Table",
    table: "Table",
    scanToView: "Scannez pour voir le menu",
    minimal: "Minimaliste",
    dark: "Sombre",
    cool: "Moderne",
    vibrant: "Vif",
    download: "Télécharger",
    delete: "Supprimer",
  },

  restaurant: {
    title: "Paramètres du Restaurant",
    coverPhoto: "Photo de Couverture",
    logo: "Logo du Restaurant",
    uploadLogo: "Cliquez pour téléverser le logo (format carré recommandé)",
    restaurantName: "Nom du Restaurant",
    cuisineType: "Type de Cuisine",
    address: "Adresse",
    description: "Description",
    phone: "Numéro de Téléphone",
    email: "E-mail",
    website: "Site Web",
    openingHours: "Heures d'Ouverture",
    save: "Enregistrer les Modifications",
    saving: "Enregistrement...",
  },

  analytics: {
    title: "Analyses",
    totalOrders: "Total des Commandes",
    revenue: "Revenus",
    pending: "En Attente",
    completed: "Terminées",
    cancelled: "Annulées",
    menuItems: "Articles du Menu",
    categories: "Catégories",
    tables: "Tables",
    orders: "Commandes",
    topOrdered: "Articles les Plus Commandés",
    orderStatus: "Statut des Commandes",
    today: "Aujourd'hui",
    days7: "7 Jours",
    days30: "30 Jours",
    days90: "90 Jours",
    year: "1 An",
  },

  common: {
    add: "Ajouter",
    edit: "Modifier",
    delete: "Supprimer",
    save: "Enregistrer",
    cancel: "Annuler",
    close: "Fermer",
    preview: "Aperçu",
    search: "Rechercher",
    loading: "Chargement...",
    yes: "Oui",
    no: "Non",
    confirm: "Confirmer",
    back: "Retour",
    next: "Suivant",
  },
},
  
  pages: {
    about: {
      title1: "À propos",
      title2: "ZenQR Menu",
      hero: "Notre mission est de moderniser la manière dont les restaurants présentent leurs menus, en offrant une expérience rapide, sans contact et élégante à chaque client.",
      storyTitle: "Notre Histoire",
      storyBody:
        "ZenQR Menu a été créé pour résoudre un problème simple : les menus papier sont coûteux, difficiles à mettre à jour et peu hygiéniques. Nous fournissons un tableau de bord unique permettant de gérer les menus, générer des QR codes pour chaque table et mettre à jour les prix en temps réel.",
      believeTitle: "Nos Convictions",
      believeBody:
        "La meilleure technologie est celle qui devient invisible. Les clients scannent, consultent et commandent sans application, sans connexion et sans difficulté.",
      cta: "Commencez Gratuitement",
    },

    pricing: {
      title1: "Tarification",
      title2: "Simple et Transparente",
      sub: "Commencez gratuitement et évoluez avec votre activité.",
      secured:
        "🔒 Paiements sécurisés par Razorpay • Annulez à tout moment • Aucun frais caché",
      processing: "Traitement...",
      activePlan: "✓ Plan Actif",
      currentHigher: "Votre plan actuel est supérieur",
      startFree: "Commencer Gratuitement",
      contactUs: "Nous Contacter",
      upgrade: "Mettre à Niveau",
      subscribe: "S'abonner",
      subscribeNow: "S'abonner Maintenant",
      currentPlan: "Plan Actuel",
      mostPopular: "Le Plus Populaire",
      upTo: "Jusqu'à",
      tables: "tables",
    },

    privacy: {
      title: "Politique de Confidentialité",
      updated: "Dernière mise à jour : Mai 2026",
      s1T: "Informations Collectées",
      s1B: "Nous collectons les informations de compte et les données de menu que vous fournissez.",
      s2T: "Utilisation des Données",
      s2B: "Pour fournir et améliorer nos services.",
      s3T: "Partage des Données",
      s3B: "Nous ne vendons jamais vos données.",
      s4T: "Vos Droits",
      s4B: "Vous pouvez demander l'exportation ou la suppression de vos données.",
      s5T: "Contact",
      s5B: "Contactez-nous à hello@zenqrmenu.com.",
    },

    terms: {
      title: "Conditions d'utilisation",
      updated: "Dernière mise à jour : Mai 2026",
      s1T: "1. Acceptation",
      s1B: "En utilisant ZenQR Menu, vous acceptez ces conditions.",
      s2T: "2. Abonnements",
      s2B: "Les forfaits payants sont renouvelés chaque mois via Razorpay. Vous pouvez annuler à tout moment depuis votre tableau de bord.",
      s3T: "3. Utilisation Acceptable",
      s3B: "N'utilisez pas le service pour du contenu illégal et ne tentez pas de perturber la plateforme.",
      s4T: "4. Remboursements",
      s4B: "Les demandes de remboursement effectuées dans les 7 jours suivant un paiement sont examinées au cas par cas.",
      s5T: "5. Responsabilité",
      s5B: "Le service est fourni « tel quel ». Nous ne sommes pas responsables des dommages indirects.",
      s6T: "6. Contact",
      s6B: "Pour toute question, envoyez un e-mail à [hello@zenqrmenu.com](mailto:hello@zenqrmenu.com).",
    },

    refund: {
      title: "Politique de Remboursement",
      updated: "Dernière mise à jour : Mai 2026",
      intro:
        "Chez ZenQR Menu, nous nous efforçons de fournir des services fiables de menu numérique et de gestion de restaurant. Cette politique de remboursement décrit les circonstances dans lesquelles un remboursement peut être accordé.",
      s1T: "1. Paiements d'Abonnement",
      s1B: "Les frais d'abonnement payés pour les forfaits ZenQR Menu ne sont généralement pas remboursables une fois l'abonnement activé.",
      s2T: "2. Paiements en Double",
      s2B: "Si vous êtes facturé plusieurs fois pour le même abonnement en raison d'une erreur technique, le paiement en double sera remboursé après vérification.",
      s3T: "3. Indisponibilité du Service",
      s3B: "En cas d'indisponibilité prolongée du service causée uniquement par ZenQR Menu, vous pouvez contacter notre équipe d'assistance pour examen et éventuelle compensation ou remboursement.",
      s4T: "4. Annulation d'Abonnement",
      s4B: "L'annulation d'un abonnement empêchera les renouvellements futurs mais ne donnera pas automatiquement droit à un remboursement pour la période de facturation en cours.",
      s5T: "5. Nous Contacter",
      s5B: "Pour toute question relative aux remboursements, veuillez nous envoyer un e-mail à",
    },

    cancellation: {
      title: "Politique d'Annulation",
      updated: "Dernière mise à jour : Mai 2026",
      intro:
        "Cette politique d'annulation explique comment vous pouvez annuler votre abonnement ZenQR Menu et ce à quoi vous attendre après l'annulation.",
      s1T: "1. Annulation d'Abonnement",
      s1B: "Vous pouvez annuler votre abonnement à tout moment depuis votre tableau de bord ou en contactant notre équipe d'assistance.",
      s2T: "2. Effets de l'Annulation",
      s2B: "Après annulation :",
      s2L1: "Aucune facturation future ne sera effectuée.",
      s2L2: "Les avantages de l'abonnement actuel resteront actifs jusqu'à la fin du cycle de facturation en cours.",
      s2L3: "L'accès aux fonctionnalités premium expirera à la fin de la période d'abonnement.",
      s3T: "3. Aucun Remboursement Partiel",
      s3B: "ZenQR Menu n'accorde pas de remboursement partiel pour les périodes d'abonnement non utilisées, sauf si la loi l'exige.",
      s4T: "4. Informations de Contact",
      s4B: "Pour obtenir de l'aide concernant l'annulation, veuillez nous envoyer un e-mail à",
    },

    menuView: {
      invalidLink: "Lien de Menu Invalide",
      invalidLinkBody:
        "Ce QR code ou ce lien ne contient pas l'identifiant du restaurant. Veuillez scanner un QR code valide.",
      menuNotFound: "Menu Introuvable",
      menuLoadFail:
        "Impossible de charger le menu. Le restaurant n'existe peut-être pas ou le lien est invalide.",
      tableId: "ID de Table",
      table: "Table",
      all: "Tous",
      noItems: "Aucun article dans cette catégorie.",
      add: "AJOUTER",
      viewCart: "Voir le Panier →",
      itemsOne: "article",
      itemsOther: "articles",
      yourOrder: "Votre Commande",
      orderPlaced: "Commande Passée !",
      orderPlacedSub: "Votre commande a été envoyée à la cuisine",
      each: "chacun",
      optionalDetails: "Informations Facultatives",
      name: "Nom",
      phone: "Téléphone",
      yourName: "Votre nom",
      phoneNumber: "Numéro de téléphone",
      total: "Total",
      placing: "Commande en cours...",
      placeOrder: "Passer la Commande",
      kitchenStatus: "Statut de la Cuisine",
      orderHash: "Commande #",
      wantMore:
        "Vous en voulez plus ? Ajoutez simplement d'autres articles ci-dessous et passez une nouvelle commande à tout moment.",
      dismiss: "Fermer",
      completedTitle: "Terminée",
      completedSub:
        "Bon appétit ! Vous pouvez continuer à commander depuis le menu ci-dessous.",
      cancelledTitle: "Annulée",
      cancelledSub:
        "Veuillez contacter le personnel si vous avez besoin d'aide.",
      stReceived: "Commande Reçue",
      stReceivedD: "En attente de confirmation de la cuisine",
      stConfirmed: "Confirmée",
      stConfirmedD: "La cuisine a confirmé votre commande",
      stPreparing: "Préparation",
      stPreparingD: "Votre repas est en cours de préparation",
      stReady: "Prête à Servir",
      stReadyD: "Votre repas est en route vers votre table",
      stCompleted: "Terminée",
      stCompletedD:
        "Bon appétit ! La table est prête pour la prochaine commande",
    },

    features: {
      title1: "Tout ce dont votre",
      title2: "Restaurant a besoin",
      sub: "Une plateforme complète de menu numérique, des QR codes aux analyses, dans un seul tableau de bord.",
      items: {
        qr: {
          t: "QR Codes Personnalisés",
          d: "Créez des QR codes uniques pour chaque table ou emplacement.",
        },
        menuMgmt: {
          t: "Gestion du Menu",
          d: "Ajoutez catégories, articles, prix et photos en temps réel.",
        },
        mobile: {
          t: "Menus Optimisés Mobile",
          d: "Des menus rapides et élégants pour tous les téléphones.",
        },
        analytics: {
          t: "Analyses",
          d: "Suivez les scans, les vues et les plats populaires.",
        },
        brand: {
          t: "Personnalisation de Marque",
          d: "Adaptez les couleurs et le logo de votre restaurant.",
        },
        secure: {
          t: "Sécurisé et Fiable",
          d: "Hébergement professionnel avec sauvegardes quotidiennes.",
        },
        instant: {
          t: "Mises à Jour Instantanées",
          d: "Les modifications sont visibles immédiatement.",
        },
        kitchen: {
          t: "Gestion de Cuisine en Temps Réel",
          d: "Suivez chaque commande du début à la fin.",
        },
        tracking: {
          t: "Suivi des Commandes",
          d: "Les clients voient l'état de leur commande en direct.",
        },
        multi: {
          t: "Menus Multilingues",
          d: "Le menu s'adapte automatiquement à la langue du client.",
        },
        payments: {
          t: "Paiements Intégrés",
          d: "Acceptez des paiements sécurisés via Razorpay.",
        },
        support: {
          t: "Support Gratuit",
          d: "Configuration et assistance incluses.",
        },
      },
    },

    contact: {
      heroT1: "Prenons",
      heroT2: "Contact",
      heroSub:
        "Des questions ? Une démonstration ? Nous sommes là pour vous aider.",
      chatWa: "Discuter sur WhatsApp",
      sendMsgBtn: "Envoyer un Message",

      methods: {
        emailT: "E-mail",
        emailD: "Support et demandes commerciales",
        waT: "WhatsApp",
        waD: "Réponses rapides",
        chatT: "Chat en Direct",
        chatD: "Support instantané",
        chatDetail: "Ouvrir WhatsApp",
        mapT: "Adresse",
        mapD: "Inde",
        mapDetail: "Mysore",
      },

      sendT1: "Envoyez-nous",
      sendT2: "un Message",
      sendSub: "Remplissez le formulaire et nous vous répondrons rapidement.",
      sent: "Message Envoyé !",
      sentBody: "Merci de nous avoir contactés.",
      sendAnother: "Envoyer un Autre Message",

      fName: "Nom *",
      fEmail: "E-mail *",
      fPhone: "Téléphone",
      fRest: "Nom du Restaurant",
      fMsg: "Message / Demande *",

      fNamePh: "Votre nom",
      fEmailPh: "[vous@exemple.fr](mailto:vous@exemple.fr)",
      fPhonePh: "+33...",
      fRestPh: "Votre restaurant",
      fMsgPh: "Décrivez votre besoin",

      sending: "Envoi...",
      sendBtn: "Envoyer",

      demoT1: "Réserver une",
      demoT2: "Démo Gratuite",
      demoSub: "Découvrez ZenQR Menu en action.",
      demoFeat1: "Présentation personnalisée",
      demoFeat2: "Assistance à la configuration",
      demoFeat3: "Sans engagement",
      demoFeat4: "Seulement 15 minutes",
      demoBtn: "Réserver une Démo",

      whyTitle: "Pourquoi les Restaurants Nous Choisissent",
      stat1L: "100+ Restaurants",
      stat1S: "Nous font confiance",
      stat2L: "< 10 Minutes",
      stat2S: "Pour être opérationnel",
      stat3L: "Note de 4,9/5",
      stat3S: "Satisfaction client",
      stat4L: "99,9 % de disponibilité",
      stat4S: "Toujours accessible",

      testT1: "Approuvé par les",
      testT2: "Propriétaires de Restaurants",
      testSub: "Découvrez ce que disent nos clients.",

      faqT1: "Questions",
      faqT2: "Fréquentes",

      mapT1: "Nous",
      mapT2: "Trouver",
      mapSub: "Gokulam, Mysore, Karnataka, Inde",

      requiredFields: "Veuillez remplir tous les champs obligatoires",
      openingWa: "Ouverture de WhatsApp...",
      failed: "Une erreur est survenue.",
    },
  },
};

const ar: Dict = {
  nav: {
    home: "الرئيسية",
    features: "الميزات",
    pricing: "الأسعار",
    about: "حول",
    contact: "اتصل",
    dashboard: "لوحة التحكم",
    login: "تسجيل الدخول",
    logout: "تسجيل الخروج",
    getStarted: "ابدأ مجانًا",
    language: "اللغة",
  },
  footer: {
    tagline:
      "أنشئ قوائم رقمية جميلة برموز QR لمطعمك. خدمة بدون لمس، توفير التكاليف وإسعاد عملائك.",
    product: "المنتج",
    company: "الشركة",
    legal: "قانوني",
    howItWorks: "كيف يعمل",
    whatsapp: "واتساب",
    privacy: "سياسة الخصوصية",
    terms: "شروط الخدمة",
    refund: "سياسة الاسترداد",
    cancellation: "سياسة الإلغاء",
    help: "مساعدة",
    rights: "جميع الحقوق محفوظة.",
  },
  landing: {
    heroTitle1: "قوائم رقمية،",
    heroTitle2: "ببساطة",
    heroSub:
      "أنشئ قوائم QR جميلة لمطعمك في دقائق. بدون لمس، قلل تكاليف الطباعة وحدّث قائمتك في أي وقت.",
    ctaPrimary: "ابدأ مجانًا",
    ctaSecondary: "شاهد كيف يعمل",
    noCard: "بدون بطاقة ائتمان • خطة مجانية للأبد",
    featuresTitle1: "كل ما تحتاجه لتصبح",
    featuresTitle2: "رقميًا",
    featuresSub: "أدوات قوية لإنشاء وإدارة ومشاركة قائمة مطعمك بسهولة.",
    stepsTitle1: "ابدأ في",
    stepsTitle2: "3 خطوات سهلة",
    stepsSub: "من التسجيل إلى تقديم القوائم الرقمية — أقل من 10 دقائق.",
    pricingTitle1: "أسعار",
    pricingTitle2: "بسيطة وشفافة",
    pricingSub: "ابدأ مجانًا وارتقِ مع نمو عملك.",
    popular: "الأكثر شعبية",
    ctaTitle: "جاهز لتحديث قائمتك؟",
    ctaSub: "انضم إلى مئات المطاعم التي تستخدم Zen Menu.",
  },
  auth: {
    login: "تسجيل الدخول",
    loggingIn: "جارٍ تسجيل الدخول...",
    signup: "إنشاء حساب",
    createAccount: "إنشاء حساب",
    creating: "جارٍ الإنشاء...",
    usernameOrEmail: "اسم المستخدم أو البريد",
    username: "اسم المستخدم",
    email: "البريد الإلكتروني",
    password: "كلمة المرور",
    confirmPassword: "تأكيد كلمة المرور",
    or: "أو",
    forgot: "نسيت كلمة المرور؟",
    noAccount: "ليس لديك حساب؟",
    haveAccount: "لديك حساب بالفعل؟",
    signupLink: "سجّل",
    loginLink: "سجّل الدخول",
    welcomeBack: "مرحبًا بعودتك!",
    loginFailed: "فشل تسجيل الدخول",
    checkEmail: "تحقق من بريدك",
    checkEmailSub: "اضغط على الرابط في البريد للتحقق من حسابك.",
    sentTo: "أرسلنا رابط التحقق إلى",
    goToLogin: "إلى تسجيل الدخول",
    resend: "إعادة إرسال البريد",
    resending: "جارٍ الإرسال...",
    resentSpam: "لم يصلك البريد؟ تحقق من سبام أو أعد الإرسال.",
    emailVerified: "تم التحقق من البريد!",
    emailVerifiedSub: "تم التحقق من بريدك بنجاح. يمكنك تسجيل الدخول الآن.",
    continueLogin: "متابعة إلى تسجيل الدخول",
  },
  menu: {
    loading: "جارٍ تحميل القائمة...",
    empty: "لا توجد عناصر.",
    addToCart: "أضف إلى السلة",
    viewCart: "عرض السلة",
  },
  common: { error: "خطأ", serverError: "تعذر الاتصال بالخادم." },

  dashboard: {
  sidebar: {
    manageMenu: "إدارة القائمة",
    viewOrders: "عرض الطلبات",
    generateQR: "إنشاء رمز QR",
    restaurant: "المطعم",
    analytics: "التحليلات",
  },

  manageMenu: {
    title: "إدارة القائمة",
    createWithAI: "إنشاء قائمة باستخدام الذكاء الاصطناعي",
    category: "الفئة",
    item: "الصنف",
    items: "الأصناف",
    addCategory: "إضافة فئة",
    addItem: "إضافة صنف",
    editCategory: "تعديل الفئة",
    editItem: "تعديل الصنف",
    deleteCategory: "حذف الفئة",
    deleteItem: "حذف الصنف",
    noItems: "لا توجد أصناف متاحة",
    searchPlaceholder: "ابحث في القائمة...",
  },

  orders: {
    title: "عرض الطلبات",
    allOrders: "جميع الطلبات",
    newOrder: "طلب جديد",
    confirmed: "تم التأكيد",
    preparing: "قيد التحضير",
    ready: "جاهز",
    completed: "مكتمل",
    cancelled: "ملغي",
    pending: "قيد الانتظار",
    table: "الطاولة",
    order: "الطلب",
    customer: "العميل",
    total: "الإجمالي",
    status: "الحالة",
    time: "الوقت",
    refresh: "تحديث",
    markReady: "تحديد كجاهز",
    markCompleted: "تحديد كمكتمل",
  },

  qr: {
    title: "إنشاء رموز QR",
    chooseStyle: "اختر نمط رمز QR",
    preview: "معاينة",
    addTable: "إضافة طاولة",
    table: "طاولة",
    scanToView: "امسح لعرض القائمة",
    minimal: "بسيط",
    dark: "داكن",
    cool: "عصري",
    vibrant: "حيوي",
    download: "تنزيل",
    delete: "حذف",
  },

  restaurant: {
    title: "إعدادات المطعم",
    coverPhoto: "صورة الغلاف",
    logo: "شعار المطعم",
    uploadLogo: "انقر لرفع الشعار (يفضل أن يكون مربعًا)",
    restaurantName: "اسم المطعم",
    cuisineType: "نوع المطبخ",
    address: "العنوان",
    description: "الوصف",
    phone: "رقم الهاتف",
    email: "البريد الإلكتروني",
    website: "الموقع الإلكتروني",
    openingHours: "ساعات العمل",
    save: "حفظ التغييرات",
    saving: "جارٍ الحفظ...",
  },

  analytics: {
    title: "التحليلات",
    totalOrders: "إجمالي الطلبات",
    revenue: "الإيرادات",
    pending: "قيد الانتظار",
    completed: "المكتملة",
    cancelled: "الملغاة",
    menuItems: "عناصر القائمة",
    categories: "الفئات",
    tables: "الطاولات",
    orders: "الطلبات",
    topOrdered: "الأصناف الأكثر طلبًا",
    orderStatus: "حالة الطلبات",
    today: "اليوم",
    days7: "7 أيام",
    days30: "30 يومًا",
    days90: "90 يومًا",
    year: "سنة واحدة",
  },

  common: {
    add: "إضافة",
    edit: "تعديل",
    delete: "حذف",
    save: "حفظ",
    cancel: "إلغاء",
    close: "إغلاق",
    preview: "معاينة",
    search: "بحث",
    loading: "جارٍ التحميل...",
    yes: "نعم",
    no: "لا",
    confirm: "تأكيد",
    back: "رجوع",
    next: "التالي",
  },
},
  
  pages: {
    about: {
      title1: "من نحن",
      title2: "ZenQR Menu",
      hero: "مهمتنا هي تحديث الطريقة التي تعرض بها المطاعم قوائم الطعام الخاصة بها، مما يجعل تجربة تناول الطعام أسرع وأسهل وأكثر أمانًا.",
      storyTitle: "قصتنا",
      storyBody:
        "تم إنشاء ZenQR Menu لحل مشكلة بسيطة: القوائم الورقية مكلفة وصعبة التحديث وغير عملية. نحن نوفر منصة واحدة لإدارة القوائم وإنشاء رموز QR لكل طاولة وتحديث الأسعار في الوقت الفعلي.",
      believeTitle: "ما نؤمن به",
      believeBody:
        "أفضل التقنيات هي التي تعمل ببساطة للمستخدم. يمكن للعملاء تصفح القائمة وطلب الطعام دون الحاجة إلى تطبيق أو إنشاء حساب.",
      cta: "ابدأ مجانًا اليوم",
    },

    features: {
      title1: "كل ما يحتاجه",
      title2: "مطعمك",
      sub: "منصة متكاملة للقوائم الرقمية من رموز QR إلى التحليلات.",
      items: {
        qr: { t: "رموز QR مخصصة", d: "أنشئ رموز QR فريدة لكل طاولة أو موقع." },
        menuMgmt: {
          t: "إدارة القائمة",
          d: "قم بتحديث الأصناف والأسعار والصور فورًا.",
        },
        mobile: {
          t: "متوافق مع الهواتف",
          d: "تجربة رائعة على جميع الهواتف الذكية.",
        },
        analytics: {
          t: "التحليلات",
          d: "تتبع عمليات المسح والزيارات والأصناف الأكثر شعبية.",
        },
        brand: { t: "تخصيص العلامة التجارية", d: "استخدم شعار وألوان مطعمك." },
        secure: { t: "آمن وموثوق", d: "استضافة احترافية ونسخ احتياطي مستمر." },
        instant: { t: "تحديثات فورية", d: "تظهر التغييرات للعملاء مباشرة." },
        kitchen: { t: "إدارة المطبخ", d: "إدارة الطلبات في الوقت الفعلي." },
        tracking: { t: "تتبع الطلبات", d: "يمكن للعملاء متابعة حالة طلباتهم." },
        multi: { t: "قوائم متعددة اللغات", d: "اعرض القائمة بلغة العميل." },
        payments: {
          t: "مدفوعات مدمجة",
          d: "استقبل المدفوعات الإلكترونية بأمان.",
        },
        support: { t: "دعم مجاني", d: "مساعدة في الإعداد ودعم مستمر." },
      },
    },

    pricing: {
      title1: "أسعار",
      title2: "بسيطة وشفافة",
      sub: "ابدأ مجانًا وقم بالترقية مع نمو أعمالك.",
      secured:
        "🔒 مدفوعات آمنة عبر Razorpay • بدون رسوم مخفية • إلغاء في أي وقت",
      processing: "جارٍ المعالجة...",
      activePlan: "✓ الخطة النشطة",
      currentHigher: "خطتك الحالية أعلى",
      startFree: "ابدأ مجانًا",
      contactUs: "تواصل معنا",
      upgrade: "ترقية",
      subscribe: "اشترك",
      subscribeNow: "اشترك الآن",
      currentPlan: "الخطة الحالية",
      mostPopular: "الأكثر شعبية",
      upTo: "حتى",
      tables: "طاولات",
    },

    contact: {
      heroT1: "تواصل",
      heroT2: "معنا",
      heroSub: "هل لديك أسئلة أو ترغب في مشاهدة عرض توضيحي؟ نحن هنا للمساعدة.",
      chatWa: "الدردشة عبر واتساب",
      sendMsgBtn: "إرسال رسالة",

      methods: {
        emailT: "البريد الإلكتروني",
        emailD: "الدعم والاستفسارات التجارية",
        waT: "واتساب",
        waD: "استجابة سريعة",
        chatT: "دردشة مباشرة",
        chatD: "مساعدة فورية",
        chatDetail: "فتح واتساب",
        mapT: "العنوان",
        mapD: "الهند",
        mapDetail: "ميسور",
      },

      sendT1: "أرسل",
      sendT2: "لنا رسالة",
      sendSub: "املأ النموذج وسنرد عليك في أقرب وقت ممكن.",
      sent: "تم إرسال الرسالة!",
      sentBody: "شكرًا لتواصلك معنا.",
      sendAnother: "إرسال رسالة أخرى",

      fName: "الاسم *",
      fEmail: "البريد الإلكتروني *",
      fPhone: "رقم الهاتف",
      fRest: "اسم المطعم",
      fMsg: "الرسالة *",

      fNamePh: "اسمك",
      fEmailPh: "you@example.com",
      fPhonePh: "+91...",
      fRestPh: "اسم المطعم",
      fMsgPh: "اشرح احتياجاتك",

      sending: "جارٍ الإرسال...",
      sendBtn: "إرسال",

      demoT1: "عرض",
      demoT2: "توضيحي مجاني",
      demoSub: "شاهد كيف يعمل ZenQR Menu.",
      demoFeat1: "عرض شخصي",
      demoFeat2: "مساعدة في الإعداد",
      demoFeat3: "بدون التزام",
      demoFeat4: "15 دقيقة فقط",
      demoBtn: "احجز عرضًا توضيحيًا",

      whyTitle: "لماذا تختارنا المطاعم",
      stat1L: "100+ مطعم",
      stat1S: "يثق بنا",
      stat2L: "<10 دقائق",
      stat2S: "وقت الإعداد",
      stat3L: "4.9/5",
      stat3S: "رضا العملاء",
      stat4L: "99.9%",
      stat4S: "وقت التشغيل",

      testT1: "اختيار",
      testT2: "أصحاب المطاعم",
      testSub: "اكتشف ما يقوله عملاؤنا.",

      faqT1: "الأسئلة",
      faqT2: "الشائعة",

      mapT1: "اعثر",
      mapT2: "علينا",
      mapSub: "ميسور، الهند",

      requiredFields: "يرجى ملء جميع الحقول المطلوبة",
      openingWa: "جارٍ فتح واتساب...",
      failed: "حدث خطأ ما.",
    },
    privacy: {
      title: "سياسة الخصوصية",
      updated: "آخر تحديث: مايو 2026",

      s1T: "المعلومات التي نجمعها",
      s1B: "نقوم بجمع معلومات حسابك والبيانات التي تقدمها لقائمة الطعام الخاصة بك.",

      s2T: "استخدام البيانات",
      s2B: "نستخدم البيانات لتقديم خدماتنا وصيانتها وتحسينها.",

      s3T: "مشاركة البيانات",
      s3B: "لن نقوم أبدًا ببيع معلوماتك الشخصية لأي طرف ثالث.",

      s4T: "حقوقك",
      s4B: "يمكنك طلب تصدير بياناتك أو حذفها في أي وقت.",

      s5T: "التواصل معنا",
      s5B: "للاستفسارات المتعلقة بالخصوصية، راسلنا على hello@zenqrmenu.com.",
    },

    terms: {
      title: "شروط الخدمة",
      updated: "آخر تحديث: مايو 2026",

      s1T: "1. القبول",
      s1B: "باستخدام ZenQR Menu فإنك توافق على هذه الشروط.",

      s2T: "2. الاشتراكات",
      s2B: "يتم تجديد الخطط المدفوعة شهريًا عبر Razorpay. يمكنك الإلغاء في أي وقت.",

      s3T: "3. الاستخدام المقبول",
      s3B: "يُحظر استخدام الخدمة لمحتوى غير قانوني أو محاولة تعطيل المنصة.",

      s4T: "4. المبالغ المستردة",
      s4B: "تتم مراجعة طلبات استرداد الأموال المقدمة خلال 7 أيام من الدفع بشكل فردي.",

      s5T: "5. المسؤولية",
      s5B: "يتم تقديم الخدمة كما هي. نحن غير مسؤولين عن الأضرار غير المباشرة.",

      s6T: "6. التواصل",
      s6B: "للأسئلة والاستفسارات، راسلنا على hello@zenqrmenu.com.",
    },

    refund: {
      title: "سياسة الاسترداد",
      updated: "آخر تحديث: مايو 2026",

      intro:
        "تلتزم ZenQR Menu بتقديم خدمات قوائم رقمية وإدارة مطاعم موثوقة. توضح هذه السياسة الحالات التي يمكن فيها منح استرداد للأموال.",

      s1T: "1. مدفوعات الاشتراك",
      s1B: "بشكل عام، لا يمكن استرداد رسوم الاشتراك بعد تفعيل الاشتراك.",

      s2T: "2. المدفوعات المكررة",
      s2B: "إذا تم تحصيل الرسوم منك أكثر من مرة لنفس الاشتراك بسبب خطأ تقني، فسيتم رد المبلغ الزائد بعد التحقق.",

      s3T: "3. عدم توفر الخدمة",
      s3B: "في حالة عدم توفر الخدمة لفترة طويلة بسبب ZenQR Menu فقط، يمكنك التواصل مع فريق الدعم لمراجعة إمكانية التعويض أو الاسترداد.",

      s4T: "4. إلغاء الاشتراك",
      s4B: "إلغاء الاشتراك يمنع عمليات التجديد المستقبلية ولكنه لا يؤدي تلقائيًا إلى استرداد أموال فترة الفوترة الحالية.",

      s5T: "5. تواصل معنا",
      s5B: "للاستفسارات المتعلقة بالاسترداد، يرجى التواصل معنا على:",
    },

    cancellation: {
      title: "سياسة الإلغاء",
      updated: "آخر تحديث: مايو 2026",

      intro:
        "توضح هذه السياسة كيفية إلغاء اشتراك ZenQR Menu وما الذي سيحدث بعد الإلغاء.",

      s1T: "1. إلغاء الاشتراك",
      s1B: "يمكنك إلغاء اشتراكك في أي وقت من خلال لوحة التحكم الخاصة بك أو عبر التواصل مع فريق الدعم.",

      s2T: "2. أثر الإلغاء",
      s2B: "عند الإلغاء:",

      s2L1: "لن يتم تحصيل أي رسوم مستقبلية.",
      s2L2: "ستظل مزايا الاشتراك الحالية فعالة حتى نهاية دورة الفوترة الحالية.",
      s2L3: "ستنتهي صلاحية الوصول إلى الميزات المدفوعة بعد انتهاء فترة الاشتراك.",

      s3T: "3. لا توجد استردادات جزئية",
      s3B: "لا تقدم ZenQR Menu استردادًا جزئيًا للفترات غير المستخدمة ما لم يكن ذلك مطلوبًا بموجب القانون.",

      s4T: "4. معلومات التواصل",
      s4B: "للحصول على المساعدة بشأن الإلغاء، يرجى التواصل معنا على:",
    },

    menuView: {
      invalidLink: "رابط قائمة غير صالح",
      invalidLinkBody:
        "رمز QR أو الرابط هذا لا يحتوي على معرف المطعم. يرجى مسح رمز QR صالح.",

      menuNotFound: "القائمة غير موجودة",
      menuLoadFail:
        "تعذر تحميل القائمة. قد يكون المطعم غير موجود أو أن الرابط غير صالح.",

      tableId: "معرف الطاولة",
      table: "الطاولة",
      all: "الكل",
      noItems: "لا توجد عناصر في هذه الفئة.",

      add: "إضافة",
      viewCart: "عرض السلة ←",

      itemsOne: "عنصر",
      itemsOther: "عناصر",

      yourOrder: "طلبك",
      orderPlaced: "تم إرسال الطلب!",
      orderPlacedSub: "تم إرسال طلبك إلى المطبخ.",

      each: "للوحدة",

      optionalDetails: "تفاصيل اختيارية",
      name: "الاسم",
      phone: "الهاتف",

      yourName: "اسمك",
      phoneNumber: "رقم الهاتف",

      total: "الإجمالي",

      placing: "جارٍ إرسال الطلب...",
      placeOrder: "تأكيد الطلب",

      kitchenStatus: "حالة المطبخ",
      orderHash: "الطلب #",

      wantMore:
        "هل تريد المزيد؟ أضف المزيد من العناصر أدناه وقدّم طلبًا آخر في أي وقت.",

      dismiss: "إغلاق",

      completedTitle: "مكتمل",
      completedSub: "استمتع بوجبتك! يمكنك الطلب مرة أخرى في أي وقت.",

      cancelledTitle: "تم الإلغاء",
      cancelledSub: "يرجى التحدث إلى الموظفين إذا كنت بحاجة إلى المساعدة.",

      stReceived: "تم استلام الطلب",
      stReceivedD: "في انتظار تأكيد المطبخ",

      stConfirmed: "تم التأكيد",
      stConfirmedD: "أكد المطبخ طلبك",

      stPreparing: "قيد التحضير",
      stPreparingD: "يتم الآن إعداد طعامك",

      stReady: "جاهز للتقديم",
      stReadyD: "طعامك في طريقه إلى طاولتك",

      stCompleted: "مكتمل",
      stCompletedD: "استمتع! الطاولة جاهزة للطلب التالي",
    },
  },
};

const zhCN: Dict = {
  nav: {
    home: "首页",
    features: "功能",
    pricing: "价格",
    about: "关于我们",
    contact: "联系我们",
    dashboard: "控制台",
    login: "登录",
    logout: "退出登录",
    getStarted: "免费开始",
    language: "语言",
  },

  footer: {
    tagline:
      "为您的餐厅创建精美的二维码数字菜单。实现无接触点餐，降低成本，提升顾客体验。",
    product: "产品",
    company: "公司",
    legal: "法律",
    howItWorks: "工作原理",
    whatsapp: "WhatsApp",
    privacy: "隐私政策",
    terms: "服务条款",
    refund: "退款政策",
    cancellation: "取消政策",
    help: "帮助",
    rights: "版权所有。",
  },

  landing: {
    heroTitle1: "数字菜单，",
    heroTitle2: "简单高效",
    heroSub:
      "几分钟内为您的餐厅创建精美的二维码菜单。实现无接触服务，降低印刷成本，并可随时随地更新菜单。",
    ctaPrimary: "免费开始",
    ctaSecondary: "查看工作原理",
    noCard: "无需信用卡 • 永久免费方案",

    featuresTitle1: "数字化经营所需的",
    featuresTitle2: "一切功能",
    featuresSub: "强大的工具，帮助您轻松创建、管理和分享餐厅菜单。",

    stepsTitle1: "仅需",
    stepsTitle2: "3 个简单步骤",
    stepsSub: "从注册到提供数字菜单服务，仅需不到 10 分钟。",

    pricingTitle1: "简单",
    pricingTitle2: "透明的价格",
    pricingSub: "免费开始，随着业务增长灵活升级。",

    popular: "最受欢迎",

    ctaTitle: "准备升级您的菜单了吗？",
    ctaSub: "加入数百家已使用 Zen Menu 的餐厅，为顾客提供更好的用餐体验。",
  },

  auth: {
    login: "登录",
    loggingIn: "正在登录...",
    signup: "注册",
    createAccount: "创建账户",
    creating: "正在创建...",
    usernameOrEmail: "用户名或邮箱",
    username: "用户名",
    email: "电子邮箱",
    password: "密码",
    confirmPassword: "确认密码",

    or: "或",

    forgot: "忘记密码？",

    noAccount: "还没有账户？",
    haveAccount: "已有账户？",

    signupLink: "立即注册",
    loginLink: "立即登录",

    welcomeBack: "欢迎回来！",

    loginFailed: "登录失败",

    checkEmail: "查看您的邮箱",
    checkEmailSub: "请点击邮件中的链接验证您的账户。验证成功后即可登录。",

    sentTo: "验证链接已发送至",

    goToLogin: "前往登录",

    resend: "重新发送验证邮件",
    resending: "发送中...",

    resentSpam: "没有收到邮件？请检查垃圾邮件箱或重新发送。",

    emailVerified: "邮箱验证成功！",
    emailVerifiedSub: "您的邮箱已成功验证，现在可以登录账户。",

    continueLogin: "继续登录",
  },

  menu: {
    loading: "正在加载菜单...",
    empty: "暂无可用菜品。",
    addToCart: "加入购物车",
    viewCart: "查看购物车",
  },

  common: {
    error: "错误",
    serverError: "无法连接到服务器。",
  },

  dashboard: {
  sidebar: {
    manageMenu: "菜单管理",
    viewOrders: "查看订单",
    generateQR: "生成二维码",
    restaurant: "餐厅",
    analytics: "数据分析",
  },

  manageMenu: {
    title: "菜单管理",
    createWithAI: "使用 AI 创建菜单",
    category: "分类",
    item: "菜品",
    items: "菜品",
    addCategory: "添加分类",
    addItem: "添加菜品",
    editCategory: "编辑分类",
    editItem: "编辑菜品",
    deleteCategory: "删除分类",
    deleteItem: "删除菜品",
    noItems: "暂无菜品",
    searchPlaceholder: "搜索菜单...",
  },

  orders: {
    title: "查看订单",
    allOrders: "所有订单",
    newOrder: "新订单",
    confirmed: "已确认",
    preparing: "制作中",
    ready: "已完成",
    completed: "已完成",
    cancelled: "已取消",
    pending: "待处理",
    table: "餐桌",
    order: "订单",
    customer: "顾客",
    total: "总计",
    status: "状态",
    time: "时间",
    refresh: "刷新",
    markReady: "标记为已完成",
    markCompleted: "标记为已完成",
  },

  qr: {
    title: "生成二维码",
    chooseStyle: "选择二维码样式",
    preview: "预览",
    addTable: "添加餐桌",
    table: "餐桌",
    scanToView: "扫码查看菜单",
    minimal: "简约",
    dark: "深色",
    cool: "现代",
    vibrant: "鲜艳",
    download: "下载",
    delete: "删除",
  },

  restaurant: {
    title: "餐厅设置",
    coverPhoto: "封面图片",
    logo: "餐厅标志",
    uploadLogo: "点击上传标志（建议使用正方形图片）",
    restaurantName: "餐厅名称",
    cuisineType: "菜系",
    address: "地址",
    description: "描述",
    phone: "电话号码",
    email: "电子邮箱",
    website: "网站",
    openingHours: "营业时间",
    save: "保存更改",
    saving: "正在保存...",
  },

  analytics: {
    title: "数据分析",
    totalOrders: "订单总数",
    revenue: "营业收入",
    pending: "待处理",
    completed: "已完成",
    cancelled: "已取消",
    menuItems: "菜单项",
    categories: "分类",
    tables: "餐桌",
    orders: "订单",
    topOrdered: "最受欢迎菜品",
    orderStatus: "订单状态",
    today: "今天",
    days7: "7 天",
    days30: "30 天",
    days90: "90 天",
    year: "1 年",
  },

  common: {
    add: "添加",
    edit: "编辑",
    delete: "删除",
    save: "保存",
    cancel: "取消",
    close: "关闭",
    preview: "预览",
    search: "搜索",
    loading: "加载中...",
    yes: "是",
    no: "否",
    confirm: "确认",
    back: "返回",
    next: "下一步",
  },
},

  pages: {
    about: {
      title1: "关于",
      title2: "ZenQR Menu",

      hero: "我们的使命是革新餐厅展示菜单的方式，为每位顾客提供快速、无接触且优雅的用餐体验。",

      storyTitle: "我们的故事",

      storyBody:
        "ZenQR Menu 的诞生源于一个简单的问题：纸质菜单成本高、更新慢且不够卫生。我们为餐厅提供统一管理后台，可管理菜单、为每张餐桌生成二维码，并实时更新价格。",

      believeTitle: "我们的理念",

      believeBody:
        "优秀的技术应该是无形的。顾客只需扫码、浏览和点餐，无需安装应用、无需登录、无需任何复杂操作。",

      cta: "立即免费开始",
    },

    pricing: {
      title1: "价格方案",
      title2: "简单透明",

      sub: "免费开始，并随着业务增长灵活升级。",

      secured: "🔒 Razorpay 安全支付 • 随时取消 • 无隐藏费用",

      processing: "处理中...",

      activePlan: "✓ 当前方案",

      currentHigher: "您当前的方案更高级",

      startFree: "免费开始",

      contactUs: "联系我们",

      upgrade: "升级方案",

      subscribe: "订阅",

      subscribeNow: "立即订阅",

      currentPlan: "当前方案",

      mostPopular: "最受欢迎",

      upTo: "最多",

      tables: "张餐桌",
    },

    privacy: {
      title: "隐私政策",
      updated: "最后更新：2026年5月",

      s1T: "收集的信息",
      s1B: "我们会收集您提供的账户信息和菜单数据。",

      s2T: "数据使用",
      s2B: "用于提供和改进我们的服务。",

      s3T: "数据共享",
      s3B: "我们绝不会出售您的数据。",

      s4T: "您的权利",
      s4B: "您可以随时申请导出或删除您的数据。",

      s5T: "联系我们",
      s5B: "请通过 hello@zenqrmenu.com 联系我们。",
    },

    terms: {
      title: "服务条款",
      updated: "最后更新：2026年5月",

      s1T: "1. 条款接受",
      s1B: "使用 ZenQR Menu 即表示您同意本服务条款。",

      s2T: "2. 订阅服务",
      s2B: "付费方案通过 Razorpay 按月自动续费。您可以随时在控制台取消订阅。",

      s3T: "3. 合理使用",
      s3B: "不得利用本服务发布违法内容或尝试破坏平台运行。",

      s4T: "4. 退款",
      s4B: "付款后 7 天内提出的退款申请将根据具体情况审核。",

      s5T: "5. 责任限制",
      s5B: "本服务按“现状”提供，我们不对任何间接损失承担责任。",

      s6T: "6. 联系方式",
      s6B: "如有疑问，请发送邮件至 hello@zenqrmenu.com。",
    },

    refund: {
      title: "退款政策",
      updated: "最后更新：2026年5月",

      intro:
        "ZenQR Menu 致力于提供可靠的数字菜单和餐厅管理服务。本退款政策说明在何种情况下可获得退款。",

      s1T: "1. 订阅付款",
      s1B: "ZenQR Menu 的订阅费用在服务激活后通常不予退款。",

      s2T: "2. 重复扣款",
      s2B: "如果因技术问题导致同一订阅被重复扣费，经核实后将退还重复支付的金额。",

      s3T: "3. 服务不可用",
      s3B: "若因 ZenQR Menu 原因导致长时间服务中断，您可联系我们的支持团队申请审核，并可能获得补偿或退款。",

      s4T: "4. 取消订阅",
      s4B: "取消订阅后将停止未来续费，但当前计费周期通常不会自动退款。",

      s5T: "5. 联系我们",
      s5B: "如有退款相关问题，请发送电子邮件至",
    },

    cancellation: {
      title: "取消政策",
      updated: "最后更新：2026年5月",

      intro: "本取消政策说明如何取消您的 ZenQR Menu 订阅以及取消后会发生什么。",

      s1T: "1. 取消订阅",
      s1B: "您可以随时通过账户控制台或联系支持团队取消订阅。",

      s2T: "2. 取消后的影响",
      s2B: "取消后：",

      s2L1: "不会再产生新的续费账单。",

      s2L2: "当前订阅权益将在当前计费周期结束前继续有效。",

      s2L3: "高级功能将在订阅到期后失效。",

      s3T: "3. 不提供部分退款",

      s3B: "除法律另有规定外，ZenQR Menu 不会对未使用的订阅时间提供部分退款。",

      s4T: "4. 联系信息",

      s4B: "如需取消订阅帮助，请发送电子邮件至",
    },

    menuView: {
      invalidLink: "无效菜单链接",

      invalidLinkBody: "该二维码或链接缺少餐厅标识信息，请扫描有效二维码。",

      menuNotFound: "未找到菜单",

      menuLoadFail: "无法加载菜单。该餐厅可能不存在，或链接无效。",

      tableId: "餐桌编号",

      table: "餐桌",

      all: "全部",

      noItems: "该分类下暂无菜品。",

      add: "添加",

      viewCart: "查看购物车 →",

      itemsOne: "件商品",

      itemsOther: "件商品",

      yourOrder: "您的订单",

      orderPlaced: "订单已提交！",

      orderPlacedSub: "您的订单已发送至厨房",

      each: "每份",

      optionalDetails: "可选信息",

      name: "姓名",

      phone: "电话",

      yourName: "您的姓名",

      phoneNumber: "电话号码",

      total: "总计",

      placing: "正在提交订单...",

      placeOrder: "提交订单",

      kitchenStatus: "厨房状态",

      orderHash: "订单 #",

      wantMore: "还想点更多？只需继续添加菜品并随时提交新订单。",

      dismiss: "关闭",

      completedTitle: "已完成",

      completedSub: "祝您用餐愉快！您仍可继续从下方菜单点餐。",

      cancelledTitle: "已取消",

      cancelledSub: "如需帮助，请联系餐厅工作人员。",

      stReceived: "订单已接收",

      stReceivedD: "等待厨房确认",

      stConfirmed: "已确认",

      stConfirmedD: "厨房已确认您的订单",

      stPreparing: "制作中",

      stPreparingD: "您的餐点正在准备中",

      stReady: "已准备完成",

      stReadyD: "您的餐点正在送往餐桌",

      stCompleted: "已完成",

      stCompletedD: "祝您用餐愉快！餐桌已可继续下单",
    },

    features: {
      title1: "您的餐厅所需的",
      title2: "一切功能",

      sub: "从二维码生成到数据分析，一体化数字菜单平台尽在一个简单易用的控制台中。",

      items: {
        qr: {
          t: "自定义二维码",
          d: "为每张餐桌或位置生成专属品牌二维码。",
        },

        menuMgmt: {
          t: "菜单管理",
          d: "实时添加分类、菜品、价格和图片。",
        },

        mobile: {
          t: "移动端优化菜单",
          d: "适配所有手机的精美快速菜单。",
        },

        analytics: {
          t: "数据分析",
          d: "追踪扫码次数、浏览量和热门菜品。",
        },

        brand: {
          t: "品牌定制",
          d: "匹配您的餐厅品牌颜色、Logo 和风格。",
        },

        secure: {
          t: "安全可靠",
          d: "企业级托管服务与每日数据备份。",
        },

        instant: {
          t: "即时更新",
          d: "修改价格后，顾客下次扫码即可看到最新内容。",
        },

        kitchen: {
          t: "实时厨房管理",
          d: "实时追踪每个订单，从接收到完成全程可见。",
        },

        tracking: {
          t: "订单状态追踪",
          d: "顾客可实时查看订单处理状态。",
        },

        multi: {
          t: "多语言菜单",
          d: "菜单可自动适配顾客首选语言。",
        },

        payments: {
          t: "集成支付",
          d: "通过 Razorpay 安全接收在线付款。",
        },

        support: {
          t: "免费支持",
          d: "包含系统设置协助与持续技术支持。",
        },
      },
    },

    contact: {
      heroT1: "与我们",
      heroT2: "取得联系",

      heroSub: "有任何问题？想预约演示？我们随时为您提供帮助。",

      chatWa: "WhatsApp 联系",
      sendMsgBtn: "发送消息",

      methods: {
        emailT: "电子邮箱",
        emailD: "技术支持与商务咨询",

        waT: "WhatsApp",
        waD: "快速回复",

        chatT: "在线聊天",
        chatD: "即时客户支持",
        chatDetail: "打开 WhatsApp",

        mapT: "地址",
        mapD: "印度",
        mapDetail: "迈索尔",
      },

      sendT1: "给我们发送",
      sendT2: "消息",

      sendSub: "填写表单后，我们会尽快与您联系。",

      sent: "消息已发送！",
      sentBody: "感谢您的联系，我们将尽快回复。",
      sendAnother: "发送另一条消息",

      fName: "姓名 *",
      fEmail: "电子邮箱 *",
      fPhone: "电话",
      fRest: "餐厅名称",
      fMsg: "留言 / 需求 *",

      fNamePh: "您的姓名",
      fEmailPh: "you@example.com",
      fPhonePh: "+86...",
      fRestPh: "您的餐厅名称",
      fMsgPh: "请描述您的需求",

      sending: "发送中...",
      sendBtn: "发送",

      demoT1: "预约",
      demoT2: "免费演示",

      demoSub: "亲身体验 ZenQR Menu 的强大功能。",

      demoFeat1: "专属产品演示",
      demoFeat2: "配置协助",
      demoFeat3: "无需承诺",
      demoFeat4: "仅需 15 分钟",

      demoBtn: "预约演示",

      whyTitle: "为什么餐厅选择我们",

      stat1L: "100+ 家餐厅",
      stat1S: "信赖我们",

      stat2L: "< 10 分钟",
      stat2S: "即可上线",

      stat3L: "4.9/5 评分",
      stat3S: "客户满意度",

      stat4L: "99.9% 在线率",
      stat4S: "稳定可靠",

      testT1: "深受",
      testT2: "餐厅经营者信赖",

      testSub: "看看客户如何评价 ZenQR Menu。",

      faqT1: "常见",
      faqT2: "问题",

      mapT1: "找到",
      mapT2: "我们",

      mapSub: "印度卡纳塔克邦迈索尔市 Gokulam",

      requiredFields: "请填写所有必填字段",

      openingWa: "正在打开 WhatsApp...",

      failed: "发生错误，请稍后重试。",
    },
  },
};

const ja: Dict = {
  nav: {
    home: "ホーム",
    features: "機能",
    pricing: "料金",
    about: "概要",
    contact: "お問い合わせ",
    dashboard: "ダッシュボード",
    login: "ログイン",
    logout: "ログアウト",
    getStarted: "無料で始める",
    language: "言語",
  },
  footer: {
    tagline:
      "QRコードで美しいデジタルメニューを作成。非接触、コスト削減、顧客満足。",
    product: "プロダクト",
    company: "会社",
    legal: "法的事項",
    howItWorks: "仕組み",
    whatsapp: "WhatsApp",
    privacy: "プライバシーポリシー",
    terms: "利用規約",
    refund: "返金ポリシー",
    cancellation: "キャンセルポリシー",
    help: "ヘルプ",
    rights: "全著作権所有。",
  },
  landing: {
    heroTitle1: "デジタルメニューを、",
    heroTitle2: "シンプルに",
    heroSub:
      "数分で美しいQRメニューを作成。非接触、印刷コスト削減、いつでもどこでも更新可能。",
    ctaPrimary: "無料で始める",
    ctaSecondary: "仕組みを見る",
    noCard: "クレジットカード不要 • 永久無料プラン",
    featuresTitle1: "デジタル化に必要な",
    featuresTitle2: "すべて",
    featuresSub: "メニューを簡単に作成・管理・共有できる強力なツール。",
    stepsTitle1: "始め方",
    stepsTitle2: "簡単3ステップ",
    stepsSub: "登録から提供まで10分以内。",
    pricingTitle1: "シンプルで",
    pricingTitle2: "透明な料金",
    pricingSub: "無料で開始し、ビジネス成長に合わせてアップグレード。",
    popular: "一番人気",
    ctaTitle: "メニューを近代化しませんか？",
    ctaSub: "すでに数百のレストランがZen Menuを利用中。",
  },
  auth: {
    login: "ログイン",
    loggingIn: "ログイン中...",
    signup: "登録",
    createAccount: "アカウント作成",
    creating: "作成中...",
    usernameOrEmail: "ユーザー名またはメール",
    username: "ユーザー名",
    email: "メール",
    password: "パスワード",
    confirmPassword: "パスワード確認",
    or: "または",
    forgot: "パスワードをお忘れ？",
    noAccount: "アカウントがありませんか？",
    haveAccount: "すでにアカウントがありますか？",
    signupLink: "登録",
    loginLink: "ログイン",
    welcomeBack: "おかえりなさい！",
    loginFailed: "ログイン失敗",
    checkEmail: "メールをご確認ください",
    checkEmailSub: "メール内のリンクをクリックして認証してください。",
    sentTo: "認証リンクを送信しました：",
    goToLogin: "ログインへ",
    resend: "認証メールを再送",
    resending: "送信中...",
    resentSpam: "届かない場合は迷惑メールを確認するか再送してください。",
    emailVerified: "メール認証完了！",
    emailVerifiedSub: "メールの認証が完了しました。ログインできます。",
    continueLogin: "ログインへ進む",
  },
  menu: {
    loading: "メニュー読み込み中...",
    empty: "項目がありません。",
    addToCart: "カートに追加",
    viewCart: "カートを見る",
  },
  common: { error: "エラー", serverError: "サーバーに接続できません。" },

  dashboard: {
  sidebar: {
    manageMenu: "メニュー管理",
    viewOrders: "注文一覧",
    generateQR: "QRコード作成",
    restaurant: "レストラン",
    analytics: "分析",
  },

  manageMenu: {
    title: "メニュー管理",
    createWithAI: "AIでメニューを作成",
    category: "カテゴリ",
    item: "商品",
    items: "商品",
    addCategory: "カテゴリを追加",
    addItem: "商品を追加",
    editCategory: "カテゴリを編集",
    editItem: "商品を編集",
    deleteCategory: "カテゴリを削除",
    deleteItem: "商品を削除",
    noItems: "商品がありません",
    searchPlaceholder: "メニューを検索...",
  },

  orders: {
    title: "注文一覧",
    allOrders: "すべての注文",
    newOrder: "新規注文",
    confirmed: "確認済み",
    preparing: "調理中",
    ready: "準備完了",
    completed: "完了",
    cancelled: "キャンセル",
    pending: "保留中",
    table: "テーブル",
    order: "注文",
    customer: "お客様",
    total: "合計",
    status: "ステータス",
    time: "時間",
    refresh: "更新",
    markReady: "準備完了にする",
    markCompleted: "完了にする",
  },

  qr: {
    title: "QRコード作成",
    chooseStyle: "QRデザインを選択",
    preview: "プレビュー",
    addTable: "テーブルを追加",
    table: "テーブル",
    scanToView: "スキャンしてメニューを見る",
    minimal: "シンプル",
    dark: "ダーク",
    cool: "モダン",
    vibrant: "カラフル",
    download: "ダウンロード",
    delete: "削除",
  },

  restaurant: {
    title: "レストラン設定",
    coverPhoto: "カバー写真",
    logo: "レストランロゴ",
    uploadLogo: "クリックしてロゴをアップロード（正方形推奨）",
    restaurantName: "レストラン名",
    cuisineType: "料理の種類",
    address: "住所",
    description: "説明",
    phone: "電話番号",
    email: "メールアドレス",
    website: "ウェブサイト",
    openingHours: "営業時間",
    save: "変更を保存",
    saving: "保存中...",
  },

  analytics: {
    title: "分析",
    totalOrders: "注文数",
    revenue: "売上",
    pending: "保留中",
    completed: "完了",
    cancelled: "キャンセル",
    menuItems: "メニュー項目",
    categories: "カテゴリ",
    tables: "テーブル",
    orders: "注文",
    topOrdered: "人気メニュー",
    orderStatus: "注文状況",
    today: "今日",
    days7: "7日間",
    days30: "30日間",
    days90: "90日間",
    year: "1年間",
  },

  common: {
    add: "追加",
    edit: "編集",
    delete: "削除",
    save: "保存",
    cancel: "キャンセル",
    close: "閉じる",
    preview: "プレビュー",
    search: "検索",
    loading: "読み込み中...",
    yes: "はい",
    no: "いいえ",
    confirm: "確認",
    back: "戻る",
    next: "次へ",
  },
},
  
  pages: {
    about: {
      title1: "概要",
      title2: "ZenQR Menu",
      hero: "私たちの使命は、レストランのメニュー提供方法を近代化し、すべてのお客様に素早く、非接触で、快適な体験を提供することです。",
      storyTitle: "私たちのストーリー",
      storyBody:
        "ZenQR Menu は、紙のメニューが高コストで更新が難しく、衛生面にも課題があるという問題を解決するために生まれました。レストランは1つのダッシュボードからメニュー管理、テーブルごとのQRコード生成、価格更新をリアルタイムで行えます。",
      believeTitle: "私たちの理念",
      believeBody:
        "優れたテクノロジーは目立たないものです。お客様はアプリ不要、ログイン不要でスキャン・閲覧・注文ができます。",
      cta: "今すぐ無料で始める",
    },

    pricing: {
      title1: "料金プラン",
      title2: "シンプルで透明",
      sub: "無料で始めて、ビジネスの成長に合わせてアップグレードできます。",
      secured:
        "🔒 Razorpayによる安全な決済 • いつでも解約可能 • 隠れた料金なし",
      processing: "処理中...",
      activePlan: "✓ 有効なプラン",
      currentHigher: "現在のプランの方が上位です",
      startFree: "無料で始める",
      contactUs: "お問い合わせ",
      upgrade: "アップグレード",
      subscribe: "購読する",
      subscribeNow: "今すぐ購読",
      currentPlan: "現在のプラン",
      mostPopular: "人気No.1",
      upTo: "最大",
      tables: "テーブル",
    },

    privacy: {
      title: "プライバシーポリシー",
      updated: "最終更新: 2026年5月",
      s1T: "収集する情報",
      s1B: "アカウント情報およびメニューデータを収集します。",
      s2T: "データの利用",
      s2B: "サービス提供および改善のために使用します。",
      s3T: "データ共有",
      s3B: "お客様のデータを販売することはありません。",
      s4T: "お客様の権利",
      s4B: "データのエクスポートまたは削除を要求できます。",
      s5T: "お問い合わせ",
      s5B: "hello@zenqrmenu.com までご連絡ください。",
    },

    terms: {
      title: "利用規約",
      updated: "最終更新: 2026年5月",
      s1T: "1. 同意",
      s1B: "ZenQR Menuを利用することで本規約に同意したものとみなされます。",
      s2T: "2. サブスクリプション",
      s2B: "有料プランはRazorpayを通じて毎月更新されます。",
      s3T: "3. 適切な利用",
      s3B: "違法な目的で利用したり、サービスを妨害しないでください。",
      s4T: "4. 返金",
      s4B: "支払い後7日以内の返金申請は個別に審査されます。",
      s5T: "5. 責任",
      s5B: "本サービスは現状有姿で提供されます。",
      s6T: "6. お問い合わせ",
      s6B: "ご質問は hello@zenqrmenu.com まで。",
    },

    refund: {
      title: "返金ポリシー",
      updated: "最終更新: 2026年5月",
      intro:
        "ZenQR Menuは信頼性の高いデジタルメニューサービスを提供することを目指しています。",
      s1T: "1. サブスクリプション料金",
      s1B: "有効化後の料金は通常返金不可です。",
      s2T: "2. 重複決済",
      s2B: "技術的な問題による重複請求は確認後返金されます。",
      s3T: "3. サービス停止",
      s3B: "長時間のサービス停止が発生した場合はサポートへお問い合わせください。",
      s4T: "4. 解約",
      s4B: "解約すると今後の更新は停止しますが、現在の請求期間は返金されません。",
      s5T: "5. お問い合わせ",
      s5B: "返金に関するお問い合わせ先:",
    },

    cancellation: {
      title: "キャンセルポリシー",
      updated: "最終更新: 2026年5月",
      intro: "このポリシーではサブスクリプションの解約方法を説明します。",
      s1T: "1. サブスクリプション解約",
      s1B: "ダッシュボードまたはサポート経由でいつでも解約できます。",
      s2T: "2. 解約の影響",
      s2B: "解約後:",
      s2L1: "今後の請求は発生しません。",
      s2L2: "現在の特典は請求期間終了まで有効です。",
      s2L3: "プレミアム機能は契約終了後利用できなくなります。",
      s3T: "3. 部分返金なし",
      s3B: "法律で義務付けられている場合を除き部分返金は行いません。",
      s4T: "4. お問い合わせ",
      s4B: "解約サポート:",
    },

    features: {
      title1: "レストランに必要な",
      title2: "すべての機能",
      sub: "QRコード生成から分析機能まで、すべてを1つのダッシュボードで管理できます。",
      items: {
        qr: { t: "カスタムQRコード", d: "テーブルごとに専用QRコードを作成。" },
        menuMgmt: {
          t: "メニュー管理",
          d: "カテゴリー、商品、価格、画像を管理。",
        },
        mobile: {
          t: "モバイル最適化",
          d: "すべてのスマートフォンで快適表示。",
        },
        analytics: { t: "分析機能", d: "閲覧数や人気商品を分析。" },
        brand: { t: "ブランド設定", d: "店舗カラーやロゴを反映。" },
        secure: { t: "安全・信頼性", d: "毎日バックアップを実施。" },
        instant: { t: "即時更新", d: "変更内容を即座に反映。" },
        kitchen: { t: "キッチン管理", d: "注文をリアルタイム管理。" },
        tracking: { t: "注文追跡", d: "顧客が注文状況を確認可能。" },
        multi: { t: "多言語メニュー", d: "顧客の言語に自動対応。" },
        payments: { t: "オンライン決済", d: "Razorpayによる安全な支払い。" },
        support: { t: "無料サポート", d: "導入支援とサポート付き。" },
      },
    },

    contact: {
      heroT1: "お気軽に",
      heroT2: "お問い合わせください",
      heroSub: "ご質問やデモのご希望がありましたらご連絡ください。",
      chatWa: "WhatsAppで相談",
      sendMsgBtn: "メッセージ送信",

      methods: {
        emailT: "メール",
        emailD: "サポート・営業窓口",
        waT: "WhatsApp",
        waD: "迅速な対応",
        chatT: "ライブチャット",
        chatD: "即時サポート",
        chatDetail: "WhatsAppを開く",
        mapT: "所在地",
        mapD: "インド",
        mapDetail: "マイソール",
      },

      sendT1: "メッセージを",
      sendT2: "送信",
      sendSub: "フォームをご入力ください。",
      sent: "送信完了！",
      sentBody: "お問い合わせありがとうございます。",
      sendAnother: "別のメッセージを送る",

      fName: "お名前 *",
      fEmail: "メール *",
      fPhone: "電話番号",
      fRest: "レストラン名",
      fMsg: "メッセージ *",

      fNamePh: "お名前",
      fEmailPh: "you@example.com",
      fPhonePh: "+81...",
      fRestPh: "レストラン名",
      fMsgPh: "ご要望をご記入ください",

      sending: "送信中...",
      sendBtn: "送信",

      demoT1: "無料",
      demoT2: "デモ予約",
      demoSub: "ZenQR Menuを体験してください。",
      demoFeat1: "個別デモ",
      demoFeat2: "導入サポート",
      demoFeat3: "契約不要",
      demoFeat4: "15分で完了",
      demoBtn: "デモを予約",

      whyTitle: "選ばれる理由",

      stat1L: "100以上のレストラン",
      stat1S: "導入実績",

      stat2L: "10分以内",
      stat2S: "導入可能",

      stat3L: "4.9/5評価",
      stat3S: "高い満足度",

      stat4L: "99.9%稼働率",
      stat4S: "安定運用",

      testT1: "レストラン",
      testT2: "オーナーから信頼",
      testSub: "お客様の声をご覧ください。",

      faqT1: "よくある",
      faqT2: "質問",

      mapT1: "所在地",
      mapT2: "",
      mapSub: "インド・カルナータカ州マイソール",

      requiredFields: "必須項目を入力してください",
      openingWa: "WhatsAppを開いています...",
      failed: "エラーが発生しました。",
    },

    menuView: {
      invalidLink: "無効なメニューリンク",

      invalidLinkBody:
        "このQRコードまたはリンクにはレストラン識別子が含まれていません。有効なQRコードをスキャンしてください。",

      menuNotFound: "メニューが見つかりません",

      menuLoadFail:
        "メニューを読み込めませんでした。レストランが存在しないか、リンクが無効です。",

      tableId: "テーブルID",

      table: "テーブル",

      all: "すべて",

      noItems: "このカテゴリには商品がありません。",

      add: "追加",

      viewCart: "カートを見る →",

      itemsOne: "商品",

      itemsOther: "商品",

      yourOrder: "ご注文",

      orderPlaced: "注文完了！",

      orderPlacedSub: "ご注文はキッチンに送信されました",

      each: "各",

      optionalDetails: "任意情報",

      name: "名前",

      phone: "電話番号",

      yourName: "お名前",

      phoneNumber: "電話番号",

      total: "合計",

      placing: "注文中...",

      placeOrder: "注文する",

      kitchenStatus: "キッチン状況",

      orderHash: "注文番号 #",

      wantMore:
        "さらに注文しますか？下のメニューから商品を追加していつでも再注文できます。",

      dismiss: "閉じる",

      completedTitle: "完了",

      completedSub:
        "お食事をお楽しみください！下のメニューから引き続き注文できます。",

      cancelledTitle: "キャンセル済み",

      cancelledSub: "サポートが必要な場合はスタッフへお声がけください。",

      stReceived: "注文受付",

      stReceivedD: "キッチンの確認待ちです",

      stConfirmed: "確認済み",

      stConfirmedD: "キッチンが注文を確認しました",

      stPreparing: "調理中",

      stPreparingD: "お料理を準備しています",

      stReady: "提供準備完了",

      stReadyD: "お料理をテーブルへお届けしています",

      stCompleted: "完了",

      stCompletedD: "お食事をお楽しみください！次の注文を受け付けできます。",
    },
  },
};

const ta: Dict = {
  nav: {
    home: "முகப்பு",
    features: "அம்சங்கள்",
    pricing: "விலை",
    about: "பற்றி",
    contact: "தொடர்பு",
    dashboard: "டாஷ்போர்டு",
    login: "உள்நுழை",
    logout: "வெளியேறு",
    getStarted: "இலவசமாக தொடங்கு",
    language: "மொழி",
  },
  footer: {
    tagline:
      "உங்கள் உணவகத்திற்கான QR குறியீட்டுடன் அழகான டிஜிட்டல் மெனுக்களை உருவாக்கவும்.",
    product: "தயாரிப்பு",
    company: "நிறுவனம்",
    legal: "சட்டம்",
    howItWorks: "எப்படி வேலை செய்கிறது",
    whatsapp: "வாட்ஸாப்",
    privacy: "தனியுரிமை கொள்கை",
    terms: "சேவை விதிமுறைகள்",
    refund: "பணத்திருப்பல் கொள்கை",
    cancellation: "ரத்து கொள்கை",
    help: "உதவி",
    rights: "அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை.",
  },
  landing: {
    heroTitle1: "டிஜிட்டல் மெனுக்கள்,",
    heroTitle2: "எளிதாக்கப்பட்டது",
    heroSub:
      "நிமிடங்களில் அழகான QR மெனுக்களை உருவாக்கவும். தொடர்பற்ற, அச்சு செலவைக் குறைக்கவும், எப்போது வேண்டுமானாலும் புதுப்பிக்கவும்.",
    ctaPrimary: "இலவசமாக தொடங்கு",
    ctaSecondary: "எப்படி வேலை செய்கிறது பாருங்கள்",
    noCard: "கிரெடிட் கார்டு தேவையில்லை • நிரந்தர இலவச திட்டம்",
    featuresTitle1: "டிஜிட்டல் ஆக",
    featuresTitle2: "தேவையான அனைத்தும்",
    featuresSub:
      "உங்கள் மெனுவை எளிதாக உருவாக்க, நிர்வகிக்க மற்றும் பகிர சக்திவாய்ந்த கருவிகள்.",
    stepsTitle1: "தொடங்குங்கள்",
    stepsTitle2: "3 எளிய படிகளில்",
    stepsSub: "பதிவிலிருந்து சேவை வரை — 10 நிமிடங்களுக்கும் குறைவு.",
    pricingTitle1: "எளிய,",
    pricingTitle2: "வெளிப்படையான விலை",
    pricingSub: "இலவசமாக தொடங்கி உங்கள் வணிகத்துடன் மேம்படுத்துங்கள்.",
    popular: "மிகவும் பிரபலமான",
    ctaTitle: "உங்கள் மெனுவை நவீனப்படுத்த தயாரா?",
    ctaSub:
      "ஏற்கனவே Zen Menu பயன்படுத்தும் நூற்றுக்கணக்கான உணவகங்களுடன் சேருங்கள்.",
  },
  auth: {
    login: "உள்நுழை",
    loggingIn: "உள்நுழைகிறது...",
    signup: "பதிவு செய்க",
    createAccount: "கணக்கு உருவாக்கு",
    creating: "உருவாக்குகிறது...",
    usernameOrEmail: "பயனர்பெயர் அல்லது மின்னஞ்சல்",
    username: "பயனர்பெயர்",
    email: "மின்னஞ்சல்",
    password: "கடவுச்சொல்",
    confirmPassword: "கடவுச்சொல் உறுதிசெய்",
    or: "அல்லது",
    forgot: "கடவுச்சொல் மறந்தீர்களா?",
    noAccount: "கணக்கு இல்லையா?",
    haveAccount: "ஏற்கனவே கணக்கு உள்ளதா?",
    signupLink: "பதிவு",
    loginLink: "உள்நுழை",
    welcomeBack: "மீண்டும் வரவேற்கிறோம்!",
    loginFailed: "உள்நுழைவு தோல்வி",
    checkEmail: "உங்கள் மின்னஞ்சலைப் பார்க்கவும்",
    checkEmailSub:
      "உங்கள் கணக்கை சரிபார்க்க மின்னஞ்சலில் உள்ள இணைப்பைக் கிளிக் செய்யவும்.",
    sentTo: "சரிபார்ப்பு இணைப்பை அனுப்பியுள்ளோம்:",
    goToLogin: "உள்நுழைவுக்கு செல்",
    resend: "சரிபார்ப்பு மின்னஞ்சலை மீண்டும் அனுப்பு",
    resending: "மீண்டும் அனுப்புகிறது...",
    resentSpam: "பெறவில்லையா? ஸ்பாமைப் பார்க்கவும் அல்லது மீண்டும் அனுப்பவும்.",
    emailVerified: "மின்னஞ்சல் சரிபார்க்கப்பட்டது!",
    emailVerifiedSub: "உங்கள் மின்னஞ்சல் வெற்றிகரமாக சரிபார்க்கப்பட்டது.",
    continueLogin: "உள்நுழைவைத் தொடரவும்",
  },
  menu: {
    loading: "மெனு ஏற்றுகிறது...",
    empty: "உருப்படிகள் இல்லை.",
    addToCart: "கூடைக்கு சேர்",
    viewCart: "கூடையைப் பார்",
  },
  common: { error: "பிழை", serverError: "சர்வருடன் இணைக்க முடியவில்லை." },

  dashboard: {
  sidebar: {
    manageMenu: "மெனு நிர்வகிப்பு",
    viewOrders: "ஆர்டர்களைப் பார்க்க",
    generateQR: "QR உருவாக்கு",
    restaurant: "உணவகம்",
    analytics: "பகுப்பாய்வு",
  },

  manageMenu: {
    title: "மெனு நிர்வகிப்பு",
    createWithAI: "AI மூலம் மெனு உருவாக்கு",
    category: "வகை",
    item: "உணவு",
    items: "உணவுகள்",
    addCategory: "வகையைச் சேர்க்க",
    addItem: "உணவைச் சேர்க்க",
    editCategory: "வகையைத் திருத்து",
    editItem: "உணவைத் திருத்து",
    deleteCategory: "வகையை நீக்கு",
    deleteItem: "உணவை நீக்கு",
    noItems: "உணவுகள் எதுவும் இல்லை",
    searchPlaceholder: "மெனுவில் தேடுங்கள்...",
  },

  orders: {
    title: "ஆர்டர்களைப் பார்க்க",
    allOrders: "அனைத்து ஆர்டர்களும்",
    newOrder: "புதிய ஆர்டர்",
    confirmed: "உறுதிப்படுத்தப்பட்டது",
    preparing: "தயாராகிறது",
    ready: "தயார்",
    completed: "முடிந்தது",
    cancelled: "ரத்து செய்யப்பட்டது",
    pending: "நிலுவையில்",
    table: "மேசை",
    order: "ஆர்டர்",
    customer: "வாடிக்கையாளர்",
    total: "மொத்தம்",
    status: "நிலை",
    time: "நேரம்",
    refresh: "புதுப்பிக்கவும்",
    markReady: "தயார் என குறிக்கவும்",
    markCompleted: "முடிந்தது என குறிக்கவும்",
  },

  qr: {
    title: "QR குறியீடுகளை உருவாக்கு",
    chooseStyle: "QR வடிவத்தைத் தேர்ந்தெடுக்கவும்",
    preview: "முன்னோட்டம்",
    addTable: "மேசையைச் சேர்க்க",
    table: "மேசை",
    scanToView: "மெனுவைப் பார்க்க ஸ்கேன் செய்யவும்",
    minimal: "எளிமை",
    dark: "கருமை",
    cool: "நவீனம்",
    vibrant: "வண்ணமயமானது",
    download: "பதிவிறக்கு",
    delete: "நீக்கு",
  },

  restaurant: {
    title: "உணவக அமைப்புகள்",
    coverPhoto: "முகப்பு படம்",
    logo: "உணவக லோகோ",
    uploadLogo: "லோகோவை பதிவேற்ற கிளிக் செய்யவும் (சதுர வடிவம் பரிந்துரைக்கப்படுகிறது)",
    restaurantName: "உணவகத்தின் பெயர்",
    cuisineType: "உணவு வகை",
    address: "முகவரி",
    description: "விளக்கம்",
    phone: "தொலைபேசி எண்",
    email: "மின்னஞ்சல்",
    website: "இணையதளம்",
    openingHours: "திறந்திருக்கும் நேரம்",
    save: "மாற்றங்களைச் சேமிக்கவும்",
    saving: "சேமிக்கப்படுகிறது...",
  },

  analytics: {
    title: "பகுப்பாய்வு",
    totalOrders: "மொத்த ஆர்டர்கள்",
    revenue: "வருவாய்",
    pending: "நிலுவையில்",
    completed: "முடிந்தது",
    cancelled: "ரத்து செய்யப்பட்டது",
    menuItems: "மெனு உணவுகள்",
    categories: "வகைகள்",
    tables: "மேசைகள்",
    orders: "ஆர்டர்கள்",
    topOrdered: "அதிகம் ஆர்டர் செய்யப்பட்ட உணவுகள்",
    orderStatus: "ஆர்டர் நிலை",
    today: "இன்று",
    days7: "7 நாட்கள்",
    days30: "30 நாட்கள்",
    days90: "90 நாட்கள்",
    year: "1 ஆண்டு",
  },

  common: {
    add: "சேர்",
    edit: "திருத்து",
    delete: "நீக்கு",
    save: "சேமி",
    cancel: "ரத்து செய்",
    close: "மூடு",
    preview: "முன்னோட்டம்",
    search: "தேடு",
    loading: "ஏற்றப்படுகிறது...",
    yes: "ஆம்",
    no: "இல்லை",
    confirm: "உறுதிப்படுத்து",
    back: "பின்னால்",
    next: "அடுத்து",
  },
},
  

  pages: {
    about: {
      title1: "எங்களைப் பற்றி",
      title2: "ZenQR Menu",
      hero: "உணவகங்கள் தங்கள் மெனுக்களை வழங்கும் முறையை நவீனப்படுத்துவதே எங்கள் நோக்கம். வேகமான, எளிமையான மற்றும் தொடர்பற்ற உணவக அனுபவத்தை உருவாக்க உதவுகிறோம்.",
      storyTitle: "எங்கள் கதை",
      storyBody:
        "அச்சிடப்பட்ட மெனுக்கள் அதிக செலவு, புதுப்பிக்க சிரமம் மற்றும் சுகாதார ரீதியாக சிறந்தவை அல்ல. இந்த பிரச்சினையைத் தீர்க்க ZenQR Menu உருவாக்கப்பட்டது. QR மெனுக்கள், நேரடி புதுப்பிப்புகள் மற்றும் எளிய நிர்வாகத்தை வழங்குகிறோம்.",
      believeTitle: "நாங்கள் நம்புவது",
      believeBody:
        "சிறந்த தொழில்நுட்பம் என்பது பயனருக்கு எளிதாக செயல்படுவது. வாடிக்கையாளர்கள் எந்த ஆப்பும் நிறுவாமல், கணக்கை உருவாக்காமல் மெனுவைப் பார்வையிட்டு ஆர்டர் செய்ய முடியும்.",
      cta: "இன்றே இலவசமாக தொடங்குங்கள்",
    },

    features: {
      title1: "உங்கள் உணவகத்திற்கு",
      title2: "தேவையான அனைத்தும்",
      sub: "QR குறியீடுகளிலிருந்து பகுப்பாய்வுகள் வரை முழுமையான டிஜிட்டல் மெனு தளம்.",
      items: {
        qr: {
          t: "தனிப்பயன் QR குறியீடுகள்",
          d: "ஒவ்வொரு மேசைக்கும் அல்லது இடத்திற்கும் QR குறியீடுகளை உருவாக்குங்கள்.",
        },
        menuMgmt: {
          t: "மெனு நிர்வாகம்",
          d: "உணவுகள், விலைகள் மற்றும் படங்களை உடனுக்குடன் புதுப்பிக்கவும்.",
        },
        mobile: {
          t: "மொபைல் நட்பு",
          d: "அனைத்து ஸ்மார்ட்போன்களிலும் சிறப்பாக செயல்படும்.",
        },
        analytics: {
          t: "பகுப்பாய்வு",
          d: "ஸ்கேன், பார்வைகள் மற்றும் பிரபலமான உணவுகளை கண்காணிக்கவும்.",
        },
        brand: {
          t: "பிராண்ட் தனிப்பயனாக்கம்",
          d: "உங்கள் உணவகத்தின் நிறங்கள் மற்றும் லோகோவை பயன்படுத்துங்கள்.",
        },
        secure: {
          t: "பாதுகாப்பானது",
          d: "நம்பகமான ஹோஸ்டிங் மற்றும் காப்புப்பிரதி.",
        },
        instant: {
          t: "உடனடி புதுப்பிப்புகள்",
          d: "மாற்றங்கள் உடனடியாக வாடிக்கையாளர்களுக்கு தெரியும்.",
        },
        kitchen: {
          t: "சமையலறை மேலாண்மை",
          d: "ஆர்டர்களை நேரடியாக நிர்வகிக்கவும்.",
        },
        tracking: {
          t: "ஆர்டர் கண்காணிப்பு",
          d: "வாடிக்கையாளர்கள் ஆர்டர் நிலையைப் பார்க்கலாம்.",
        },
        multi: {
          t: "பல மொழி மெனுக்கள்",
          d: "வாடிக்கையாளரின் மொழியில் மெனுவைக் காட்டு.",
        },
        payments: {
          t: "ஒருங்கிணைந்த கட்டணங்கள்",
          d: "பாதுகாப்பான ஆன்லைன் கட்டணங்களை ஏற்றுக்கொள்ளுங்கள்.",
        },
        support: { t: "இலவச உதவி", d: "அமைப்பு மற்றும் தொடர்ச்சியான ஆதரவு." },
      },
    },

    pricing: {
      title1: "எளிய",
      title2: "மற்றும் வெளிப்படையான விலை",
      sub: "இலவசமாக தொடங்கி, உங்கள் வணிகம் வளரும்போது மேம்படுத்துங்கள்.",
      secured:
        "🔒 Razorpay மூலம் பாதுகாப்பான கட்டணம் • மறைமுக கட்டணங்கள் இல்லை • எப்போது வேண்டுமானாலும் ரத்து செய்யலாம்",
      processing: "செயலாக்கப்படுகிறது...",
      activePlan: "✓ செயலில் உள்ள திட்டம்",
      currentHigher: "தற்போதைய திட்டம் உயர்ந்தது",
      startFree: "இலவசமாக தொடங்கு",
      contactUs: "தொடர்பு கொள்ளுங்கள்",
      upgrade: "மேம்படுத்து",
      subscribe: "சந்தா செய்",
      subscribeNow: "இப்போது சந்தா செய்",
      currentPlan: "தற்போதைய திட்டம்",
      mostPopular: "மிகவும் பிரபலமானது",
      upTo: "வரை",
      tables: "மேசைகள்",
    },

    contact: {
      heroT1: "எங்களை",
      heroT2: "தொடர்பு கொள்ளுங்கள்",
      heroSub:
        "ஏதேனும் கேள்விகள் உள்ளனவா அல்லது நேரடி டெமோ பார்க்க விரும்புகிறீர்களா? நாங்கள் உதவ தயாராக இருக்கிறோம்.",
      chatWa: "WhatsApp இல் அரட்டை",
      sendMsgBtn: "செய்தி அனுப்பு",

      methods: {
        emailT: "மின்னஞ்சல்",
        emailD: "ஆதரவு மற்றும் வணிக விசாரணைகள்",
        waT: "WhatsApp",
        waD: "விரைவான பதில்",
        chatT: "நேரடி அரட்டை",
        chatD: "உடனடி உதவி",
        chatDetail: "WhatsApp திற",
        mapT: "முகவரி",
        mapD: "இந்தியா",
        mapDetail: "மைசூர்",
      },

      sendT1: "எங்களுக்கு",
      sendT2: "செய்தி அனுப்புங்கள்",
      sendSub: "படிவத்தை நிரப்புங்கள், நாங்கள் விரைவில் பதிலளிப்போம்.",
      sent: "செய்தி அனுப்பப்பட்டது!",
      sentBody: "எங்களை தொடர்புகொண்டதற்கு நன்றி.",
      sendAnother: "மற்றொரு செய்தி அனுப்பு",

      fName: "பெயர் *",
      fEmail: "மின்னஞ்சல் *",
      fPhone: "தொலைபேசி எண்",
      fRest: "உணவகத்தின் பெயர்",
      fMsg: "செய்தி *",

      fNamePh: "உங்கள் பெயர்",
      fEmailPh: "you@example.com",
      fPhonePh: "+91...",
      fRestPh: "உணவகத்தின் பெயர்",
      fMsgPh: "உங்கள் தேவையை விவரிக்கவும்",

      sending: "அனுப்பப்படுகிறது...",
      sendBtn: "அனுப்பு",

      demoT1: "இலவச",
      demoT2: "டெமோ பதிவு",
      demoSub: "ZenQR Menu எவ்வாறு செயல்படுகிறது என்பதைப் பாருங்கள்.",
      demoFeat1: "தனிப்பட்ட விளக்கம்",
      demoFeat2: "அமைப்பு உதவி",
      demoFeat3: "எந்த கட்டாயமும் இல்லை",
      demoFeat4: "15 நிமிடங்கள் மட்டுமே",
      demoBtn: "டெமோ பதிவு செய்",

      whyTitle: "ஏன் உணவகங்கள் எங்களைத் தேர்ந்தெடுக்கின்றன",
      stat1L: "100+ உணவகங்கள்",
      stat1S: "எங்களை நம்புகின்றன",
      stat2L: "<10 நிமிடங்கள்",
      stat2S: "அமைப்பு நேரம்",
      stat3L: "4.9/5",
      stat3S: "வாடிக்கையாளர் திருப்தி",
      stat4L: "99.9%",
      stat4S: "சேவை செயல்பாட்டு நேரம்",

      testT1: "உணவக",
      testT2: "உரிமையாளர்களின் விருப்பம்",
      testSub: "எங்கள் வாடிக்கையாளர்கள் என்ன சொல்கிறார்கள் என்பதைப் பாருங்கள்.",

      faqT1: "அடிக்கடி கேட்கப்படும்",
      faqT2: "கேள்விகள்",

      mapT1: "எங்களை",
      mapT2: "கண்டுபிடிக்கவும்",
      mapSub: "மைசூர், இந்தியா",

      requiredFields: "தேவையான அனைத்து புலங்களையும் நிரப்பவும்",
      openingWa: "WhatsApp திறக்கப்படுகிறது...",
      failed: "ஏதோ தவறு ஏற்பட்டது.",
    },

    privacy: {
      title: "தனியுரிமை கொள்கை",
      updated: "கடைசியாக புதுப்பிக்கப்பட்டது: மே 2026",

      s1T: "நாங்கள் சேகரிக்கும் தகவல்கள்",
      s1B: "உங்கள் கணக்கு தகவல்கள் மற்றும் நீங்கள் வழங்கும் மெனு தரவுகளை நாங்கள் சேகரிக்கிறோம்.",

      s2T: "தரவு பயன்பாடு",
      s2B: "எங்கள் சேவைகளை வழங்கவும், பராமரிக்கவும் மற்றும் மேம்படுத்தவும் இந்த தரவைப் பயன்படுத்துகிறோம்.",

      s3T: "தரவு பகிர்வு",
      s3B: "உங்கள் தனிப்பட்ட தகவல்களை நாங்கள் எந்த மூன்றாம் தரப்பிற்கும் விற்கமாட்டோம்.",

      s4T: "உங்கள் உரிமைகள்",
      s4B: "எந்த நேரத்திலும் உங்கள் தரவை ஏற்றுமதி செய்யவோ அல்லது நீக்கவோ கோரலாம்.",

      s5T: "தொடர்பு",
      s5B: "தனியுரிமை தொடர்பான கேள்விகளுக்கு hello@zenqrmenu.com க்கு மின்னஞ்சல் அனுப்பவும்.",
    },

    terms: {
      title: "சேவை விதிமுறைகள்",
      updated: "கடைசியாக புதுப்பிக்கப்பட்டது: மே 2026",

      s1T: "1. ஒப்புதல்",
      s1B: "ZenQR Menu-ஐ பயன்படுத்துவதன் மூலம் இந்த விதிமுறைகளை நீங்கள் ஏற்கிறீர்கள்.",

      s2T: "2. சந்தாக்கள்",
      s2B: "கட்டணத் திட்டங்கள் Razorpay மூலம் மாதந்தோறும் புதுப்பிக்கப்படும். நீங்கள் எப்போது வேண்டுமானாலும் ரத்து செய்யலாம்.",

      s3T: "3. ஏற்றுக்கொள்ளக்கூடிய பயன்பாடு",
      s3B: "சட்டவிரோத உள்ளடக்கத்திற்காக சேவையைப் பயன்படுத்தவோ அல்லது தளத்தை பாதிக்க முயற்சிக்கவோ கூடாது.",

      s4T: "4. பணத்திருப்பம்",
      s4B: "கட்டணம் செலுத்திய 7 நாட்களுக்குள் செய்யப்படும் பணத்திருப்ப கோரிக்கைகள் தனித்தனியாக பரிசீலிக்கப்படும்.",

      s5T: "5. பொறுப்பு",
      s5B: "சேவை 'இருப்பது போல' வழங்கப்படுகிறது. மறைமுக சேதங்களுக்கு நாங்கள் பொறுப்பல்ல.",

      s6T: "6. தொடர்பு",
      s6B: "கேள்விகளுக்கு hello@zenqrmenu.com க்கு மின்னஞ்சல் அனுப்பவும்.",
    },

    refund: {
      title: "பணத்திருப்ப கொள்கை",
      updated: "கடைசியாக புதுப்பிக்கப்பட்டது: மே 2026",

      intro:
        "ZenQR Menu நம்பகமான டிஜிட்டல் மெனு மற்றும் உணவக மேலாண்மை சேவைகளை வழங்க உறுதிபூண்டுள்ளது. இந்த கொள்கை எந்த சூழ்நிலைகளில் பணத்திருப்பம் வழங்கப்படும் என்பதை விளக்குகிறது.",

      s1T: "1. சந்தா கட்டணங்கள்",
      s1B: "சந்தா செயல்படுத்தப்பட்ட பிறகு செலுத்தப்பட்ட கட்டணங்கள் பொதுவாக திருப்பி வழங்கப்படமாட்டாது.",

      s2T: "2. இரட்டை கட்டணங்கள்",
      s2B: "தொழில்நுட்ப பிழையால் ஒரே சந்தாவிற்கு இருமுறை கட்டணம் வசூலிக்கப்பட்டால், சரிபார்ப்புக்குப் பிறகு கூடுதல் தொகை திருப்பி வழங்கப்படும்.",

      s3T: "3. சேவை கிடைக்காத நிலை",
      s3B: "ZenQR Menu காரணமாக சேவை நீண்ட காலம் கிடைக்கவில்லை என்றால், பணத்திருப்பம் அல்லது இழப்பீட்டிற்காக எங்கள் ஆதரவு குழுவைத் தொடர்புகொள்ளலாம்.",

      s4T: "4. சந்தா ரத்து",
      s4B: "சந்தாவை ரத்து செய்வது எதிர்கால புதுப்பிப்புகளை நிறுத்தும், ஆனால் தற்போதைய கட்டண காலத்திற்கு தானாக பணத்திருப்பம் வழங்கப்படாது.",

      s5T: "5. எங்களைத் தொடர்புகொள்ளவும்",
      s5B: "பணத்திருப்பம் தொடர்பான கேள்விகளுக்கு தொடர்புகொள்ளவும்:",
    },

    cancellation: {
      title: "ரத்து கொள்கை",
      updated: "கடைசியாக புதுப்பிக்கப்பட்டது: மே 2026",

      intro:
        "ZenQR Menu சந்தாவை எவ்வாறு ரத்து செய்வது மற்றும் அதன் பின்னர் என்ன நடக்கும் என்பதை இந்த கொள்கை விளக்குகிறது.",

      s1T: "1. சந்தா ரத்து",
      s1B: "உங்கள் டாஷ்போர்டு அல்லது ஆதரவு குழுவின் மூலம் எந்த நேரத்திலும் சந்தாவை ரத்து செய்யலாம்.",

      s2T: "2. ரத்துச் செய்ததின் விளைவு",
      s2B: "ரத்துச் செய்த பிறகு:",

      s2L1: "எதிர்காலத்தில் எந்த கட்டணமும் வசூலிக்கப்படாது.",
      s2L2: "தற்போதைய சந்தா நன்மைகள் பில்லிங் காலம் முடியும் வரை தொடரும்.",
      s2L3: "சந்தா காலம் முடிந்த பிறகு பிரீமியம் அம்சங்களுக்கான அணுகல் நிறுத்தப்படும்.",

      s3T: "3. பகுதி பணத்திருப்பம் இல்லை",
      s3B: "சட்டப்படி தேவைப்பட்டாலன்றி, பயன்படுத்தப்படாத காலத்திற்கு பகுதி பணத்திருப்பம் வழங்கப்படாது.",

      s4T: "4. தொடர்பு தகவல்",
      s4B: "ரத்து செய்வதில் உதவி தேவைப்பட்டால் தொடர்புகொள்ளவும்:",
    },

    menuView: {
      invalidLink: "தவறான மெனு இணைப்பு",
      invalidLinkBody:
        "இந்த QR குறியீடு அல்லது இணைப்பில் உணவக அடையாளம் இல்லை. சரியான QR குறியீட்டை ஸ்கேன் செய்யவும்.",

      menuNotFound: "மெனு கிடைக்கவில்லை",
      menuLoadFail:
        "மெனுவை ஏற்ற முடியவில்லை. உணவகம் இல்லாமல் இருக்கலாம் அல்லது இணைப்பு தவறாக இருக்கலாம்.",

      tableId: "மேசை ஐடி",
      table: "மேசை",
      all: "அனைத்தும்",
      noItems: "இந்த பிரிவில் உருப்படிகள் இல்லை.",

      add: "சேர்",
      viewCart: "கூடையைப் பார் →",

      itemsOne: "உருப்படி",
      itemsOther: "உருப்படிகள்",

      yourOrder: "உங்கள் ஆர்டர்",
      orderPlaced: "ஆர்டர் வெற்றிகரமாக அனுப்பப்பட்டது!",
      orderPlacedSub: "உங்கள் ஆர்டர் சமையலறைக்கு அனுப்பப்பட்டுள்ளது.",

      each: "ஒன்றுக்கு",

      optionalDetails: "விருப்ப விவரங்கள்",
      name: "பெயர்",
      phone: "தொலைபேசி",

      yourName: "உங்கள் பெயர்",
      phoneNumber: "தொலைபேசி எண்",

      total: "மொத்தம்",

      placing: "ஆர்டர் அனுப்பப்படுகிறது...",
      placeOrder: "ஆர்டர் செய்",

      kitchenStatus: "சமையலறை நிலை",
      orderHash: "ஆர்டர் #",

      wantMore:
        "இன்னும் வேண்டுமா? கீழே உருப்படிகளைச் சேர்த்து எப்போது வேண்டுமானாலும் மற்றொரு ஆர்டர் செய்யலாம்.",

      dismiss: "மூடு",

      completedTitle: "முடிந்தது",
      completedSub:
        "உங்கள் உணவை ரசியுங்கள்! நீங்கள் எப்போது வேண்டுமானாலும் மீண்டும் ஆர்டர் செய்யலாம்.",

      cancelledTitle: "ரத்து செய்யப்பட்டது",
      cancelledSub: "உதவி தேவைப்பட்டால் பணியாளர்களைத் தொடர்புகொள்ளவும்.",

      stReceived: "ஆர்டர் பெறப்பட்டது",
      stReceivedD: "சமையலறை உறுதிப்படுத்தலுக்காக காத்திருக்கிறது",

      stConfirmed: "உறுதிப்படுத்தப்பட்டது",
      stConfirmedD: "சமையலறை உங்கள் ஆர்டரை உறுதிப்படுத்தியுள்ளது",

      stPreparing: "தயாராகிறது",
      stPreparingD: "உங்கள் உணவு தயாராகிக் கொண்டிருக்கிறது",

      stReady: "விநியோகத்திற்கு தயார்",
      stReadyD: "உங்கள் உணவு உங்கள் மேசைக்கு வருகிறது",

      stCompleted: "முடிந்தது",
      stCompletedD: "ரசியுங்கள்! அடுத்த ஆர்டருக்காக மேசை தயார் நிலையில் உள்ளது",
    },
  },
};

const ml: Dict = {
  nav: {
    home: "ഹോം",
    features: "സവിശേഷതകൾ",
    pricing: "വില",
    about: "ഞങ്ങളെപ്പറ്റി",
    contact: "ബന്ധപ്പെടുക",
    dashboard: "ഡാഷ്ബോർഡ്",
    login: "ലോഗിൻ",
    logout: "ലോഗൗട്ട്",
    getStarted: "സൗജന്യമായി തുടങ്ങുക",
    language: "ഭാഷ",
  },
  footer: {
    tagline:
      "നിങ്ങളുടെ റെസ്റ്റോറന്റിനായി QR കോഡുള്ള മനോഹരമായ ഡിജിറ്റൽ മെനുകൾ ഉണ്ടാക്കുക.",
    product: "ഉൽപ്പന്നം",
    company: "കമ്പനി",
    legal: "നിയമപരം",
    howItWorks: "എങ്ങനെ പ്രവർത്തിക്കുന്നു",
    whatsapp: "വാട്സ്ആപ്പ്",
    privacy: "സ്വകാര്യതാ നയം",
    terms: "സേവന വ്യവസ്ഥകൾ",
    refund: "റീഫണ്ട് നയം",
    cancellation: "റദ്ദാക്കൽ നയം",
    help: "സഹായം",
    rights: "എല്ലാ അവകാശങ്ങളും നിക്ഷിപ്തം.",
  },

  landing: {
    heroTitle1: "ഡിജിറ്റൽ മെനുകൾ,",
    heroTitle2: "ലളിതമാക്കി",
    heroSub:
      "മിനിറ്റുകൾക്കുള്ളിൽ മനോഹരമായ QR മെനുകൾ ഉണ്ടാക്കുക. കോൺടാക്റ്റ്‌ലെസ്സ്, പ്രിന്റിംഗ് ചെലവ് കുറയ്ക്കുക, എപ്പോൾ വേണമെങ്കിലും അപ്ഡേറ്റ് ചെയ്യുക.",
    ctaPrimary: "സൗജന്യമായി തുടങ്ങുക",
    ctaSecondary: "എങ്ങനെ പ്രവർത്തിക്കുന്നു കാണുക",
    noCard: "ക്രെഡിറ്റ് കാർഡ് വേണ്ട • എന്നേക്കും സൗജന്യം",
    featuresTitle1: "ഡിജിറ്റലാകാൻ വേണ്ടതെല്ലാം",
    featuresTitle2: "ഇവിടെ",
    featuresSub:
      "നിങ്ങളുടെ മെനു എളുപ്പത്തിൽ സൃഷ്ടിക്കാനും കൈകാര്യം ചെയ്യാനും പങ്കിടാനും ശക്തമായ ഉപകരണങ്ങൾ.",
    stepsTitle1: "തുടങ്ങുക",
    stepsTitle2: "3 എളുപ്പ ഘട്ടങ്ങളിൽ",
    stepsSub: "സൈൻ‌അപ്പ് മുതൽ സേവനം വരെ — 10 മിനിറ്റിൽ താഴെ.",
    pricingTitle1: "ലളിതം,",
    pricingTitle2: "സുതാര്യമായ വില",
    pricingSub: "സൗജന്യമായി തുടങ്ങി ബിസിനസിനൊപ്പം വളരുക.",
    popular: "ഏറ്റവും ജനപ്രിയം",
    ctaTitle: "നിങ്ങളുടെ മെനു ആധുനികമാക്കാൻ തയ്യാറാണോ?",
    ctaSub:
      "Zen Menu ഉപയോഗിക്കുന്ന നൂറുകണക്കിന് റെസ്റ്റോറന്റുകൾക്കൊപ്പം ചേരുക.",
  },

  auth: {
    login: "ലോഗിൻ",
    loggingIn: "ലോഗിൻ ചെയ്യുന്നു...",
    signup: "സൈൻ അപ്പ്",
    createAccount: "അക്കൗണ്ട് സൃഷ്ടിക്കുക",
    creating: "സൃഷ്ടിക്കുന്നു...",
    usernameOrEmail: "ഉപയോക്തൃനാമം അല്ലെങ്കിൽ ഇമെയിൽ",
    username: "ഉപയോക്തൃനാമം",
    email: "ഇമെയിൽ",
    password: "പാസ്‌വേഡ്",
    confirmPassword: "പാസ്‌വേഡ് സ്ഥിരീകരിക്കുക",
    or: "അല്ലെങ്കിൽ",
    forgot: "പാസ്‌വേഡ് മറന്നോ?",
    noAccount: "അക്കൗണ്ട് ഇല്ലേ?",
    haveAccount: "ഇതിനകം അക്കൗണ്ട് ഉണ്ടോ?",
    signupLink: "സൈൻ അപ്പ്",
    loginLink: "ലോഗിൻ",
    welcomeBack: "സ്വാഗതം!",
    loginFailed: "ലോഗിൻ പരാജയം",
    checkEmail: "നിങ്ങളുടെ ഇമെയിൽ പരിശോധിക്കുക",
    checkEmailSub:
      "അക്കൗണ്ട് സ്ഥിരീകരിക്കാൻ ഇമെയിലിലെ ലിങ്കിൽ ക്ലിക്ക് ചെയ്യുക.",
    sentTo: "സ്ഥിരീകരണ ലിങ്ക് അയച്ചു:",
    goToLogin: "ലോഗിനിലേക്ക് പോകുക",
    resend: "സ്ഥിരീകരണ ഇമെയിൽ വീണ്ടും അയയ്ക്കുക",
    resending: "അയയ്ക്കുന്നു...",
    resentSpam: "ലഭിച്ചില്ലേ? സ്പാം പരിശോധിക്കുക അല്ലെങ്കിൽ വീണ്ടും അയയ്ക്കുക.",
    emailVerified: "ഇമെയിൽ സ്ഥിരീകരിച്ചു!",
    emailVerifiedSub: "ഇമെയിൽ വിജയകരമായി സ്ഥിരീകരിച്ചു. ഇപ്പോൾ ലോഗിൻ ചെയ്യാം.",
    continueLogin: "ലോഗിനിലേക്ക് തുടരുക",
  },
  menu: {
    loading: "മെനു ലോഡ് ചെയ്യുന്നു...",
    empty: "ഇനങ്ങൾ ലഭ്യമല്ല.",
    addToCart: "കാർട്ടിലേക്ക് ചേർക്കുക",
    viewCart: "കാർട്ട് കാണുക",
  },

  common: { error: "പിശക്", serverError: "സെർവറുമായി ബന്ധിപ്പിക്കാനായില്ല." },

  dashboard: {
    sidebar: {
        manageMenu: "മെനു നിയന്ത്രണം",
        viewOrders: "ഓർഡർ കാണുക",
        generateQR: "QR സൃഷ്ടിക്കുക",
        restaurant: "റസ്റ്റോറന്റ്",
        analytics: "വിശകലനം",
        overview: "അവലോകനം",
        kitchen: "അടുക്കള (KDS)",
        location: "സ്ഥലം",
        delivery: "ഡെലിവറി & പിക്കപ്പ്",
        partners: "ഡെലിവറി പങ്കാളികൾ",
        inventory: "സ്റ്റോക്ക്",
        coupons: "കൂപ്പണുകൾ",
        reviews: "അവലോകനങ്ങൾ",
        notifications: "അറിയിപ്പുകൾ",
        staff: "ജീവനക്കാർ",
        paymentSettings: "പേയ്‌മെന്റ് ക്രമീകരണങ്ങൾ",
        paymentHistory: "പേയ്‌മെന്റ് ചരിത്രം",
        refunds: "റീഫണ്ടുകൾ",
        receipts: "രസീതുകൾ",
        reports: "റിപ്പോർട്ടുകൾ",
        subscription: "സബ്സ്ക്രിപ്ഷൻ",
        logout: "പുറത്തുകടക്കുക",
        upgradePlan: "പ്ലാൻ അപ്ഗ്രേഡ് ചെയ്യുക",
        subscribeNow: "ഇപ്പോൾ സബ്സ്ക്രൈബ് ചെയ്യുക",
        comingSoon: "വരുന്നു",
    },

    manageMenu: {
        title: "മെനു നിയന്ത്രണം",
        createWithAI: "AI ഉപയോഗിച്ച് മെനു സൃഷ്ടിക്കുക",
        category: "വിഭാഗം",
        item: "വിഭവം",
        items: "വിഭവങ്ങൾ",
        addCategory: "വിഭാഗം ചേർക്കുക",
        addItem: "വിഭവം ചേർക്കുക",
        editCategory: "വിഭാഗം തിരുത്തുക",
        editItem: "വിഭവം തിരുത്തുക",
        deleteCategory: "വിഭാഗം ഇല്ലാതാക്കുക",
        deleteItem: "വിഭവം ഇല്ലാതാക്കുക",
        noItems: "വിഭവങ്ങളൊന്നും ലഭ്യമല്ല",
        searchPlaceholder: "മെനുവിൽ തിരയുക...",
    },

    orders: {
        title: "ഓർഡറുകൾ കാണുക",
        allOrders: "എല്ലാ ഓർഡറുകളും",
        newOrder: "പുതിയ ഓർഡർ",
        confirmed: "സ്ഥിരീകരിച്ചു",
        preparing: "തയ്യാറാക്കുന്നു",
        ready: "തയ്യാർ",
        completed: "പൂർത്തിയായി",
        cancelled: "റദ്ദാക്കി",
        pending: "തീരുമാനിക്കാനുള്ളത്",
        table: "ടേബിൾ",
        order: "ഓർഡർ",
        customer: "ഉപഭോക്താവ്",
        total: "ആകെ",
        status: "സ്ഥിതി",
        time: "സമയം",
        refresh: "പുതുക്കുക",
        markReady: "തയ്യാറായി എന്ന് അടയാളപ്പെടുത്തുക",
        markCompleted: "പൂർത്തിയായി എന്ന് അടയാളപ്പെടുത്തുക",
    },

    qr: {
        title: "QR കോഡുകൾ സൃഷ്ടിക്കുക",
        chooseStyle: "QR ശൈലി തിരഞ്ഞെടുക്കുക",
        preview: "പ്രിവ്യൂ",
        addTable: "ടേബിൾ ചേർക്കുക",
        table: "ടേബിൾ",
        scanToView: "മെനു കാണാൻ സ്കാൻ ചെയ്യുക",
        minimal: "ലളിതം",
        dark: "ഡാർക്ക്",
        cool: "ആധുനികം",
        vibrant: "വർണ്ണാഭമായ",
        download: "ഡൗൺലോഡ്",
        delete: "ഇല്ലാതാക്കുക",
    },

    restaurant: {
        title: "റസ്റ്റോറന്റ് ക്രമീകരണങ്ങൾ",
        coverPhoto: "കവർ ചിത്രം",
        logo: "റസ്റ്റോറന്റ് ലോഗോ",
        uploadLogo: "ലോഗോ അപ്‌ലോഡ് ചെയ്യാൻ ക്ലിക്ക് ചെയ്യുക (ചതുരാകൃതി ശുപാർശ ചെയ്യുന്നു)",
        restaurantName: "റസ്റ്റോറന്റിന്റെ പേര്",
        cuisineType: "പാചകരീതി",
        address: "വിലാസം",
        description: "വിവരണം",
        phone: "ഫോൺ നമ്പർ",
        email: "ഇമെയിൽ",
        website: "വെബ്സൈറ്റ്",
        openingHours: "പ്രവർത്തന സമയം",
        save: "മാറ്റങ്ങൾ സംരക്ഷിക്കുക",
        saving: "സംരക്ഷിക്കുന്നു...",
    },

    analytics: {
        title: "വിശകലനം",
        totalOrders: "ആകെ ഓർഡറുകൾ",
        revenue: "വരുമാനം",
        pending: "തീരുമാനിക്കാനുള്ളത്",
        completed: "പൂർത്തിയായി",
        cancelled: "റദ്ദാക്കി",
        menuItems: "മെനു വിഭവങ്ങൾ",
        categories: "വിഭാഗങ്ങൾ",
        tables: "ടേബിളുകൾ",
        orders: "ഓർഡറുകൾ",
        topOrdered: "ഏറ്റവും കൂടുതൽ ഓർഡർ ചെയ്ത വിഭവങ്ങൾ",
        orderStatus: "ഓർഡർ നില",
        today: "ഇന്ന്",
        days7: "7 ദിവസം",
        days30: "30 ദിവസം",
        days90: "90 ദിവസം",
        year: "1 വർഷം",
    },

    common: {
        add: "ചേർക്കുക",
        edit: "തിരുത്തുക",
        delete: "ഇല്ലാതാക്കുക",
        save: "സംരക്ഷിക്കുക",
        cancel: "റദ്ദാക്കുക",
        close: "അടയ്ക്കുക",
        preview: "പ്രിവ്യൂ",
        search: "തിരയുക",
        loading: "ലോഡ് ചെയ്യുന്നു...",
        yes: "അതെ",
        no: "ഇല്ല",
        confirm: "സ്ഥിരീകരിക്കുക",
        back: "പിന്നിലേക്ക്",
        next: "അടുത്തത്",
    },
},

  pages: {
    about: {
      title1: "ഞങ്ങളെക്കുറിച്ച്",
      title2: "ZenQR Menu",
      hero: "റെസ്റ്റോറന്റുകൾ അവരുടെ മെനുകൾ അവതരിപ്പിക്കുന്ന രീതി ആധുനികമാക്കുക എന്നതാണ് ഞങ്ങളുടെ ലക്ഷ്യം. അതുവഴി ഉപഭോക്താക്കൾക്ക് വേഗമേറിയതും ലളിതവും കോൺടാക്റ്റ്‌ലെസുമായ അനുഭവം ലഭിക്കും.",
      storyTitle: "ഞങ്ങളുടെ കഥ",
      storyBody:
        "അച്ചടിച്ച മെനുകൾ ചെലവേറിയതും അപ്ഡേറ്റ് ചെയ്യാൻ ബുദ്ധിമുട്ടുള്ളതുമാണ്. ഈ പ്രശ്നം പരിഹരിക്കാനാണ് ZenQR Menu രൂപീകരിച്ചത്. QR മെനുകൾ, തൽക്ഷണ അപ്ഡേറ്റുകൾ, ലളിതമായ മാനേജ്മെന്റ് എന്നിവ ഞങ്ങൾ നൽകുന്നു.",
      believeTitle: "ഞങ്ങൾ വിശ്വസിക്കുന്നത്",
      believeBody:
        "മികച്ച സാങ്കേതികവിദ്യ ഉപയോക്താവിന് എളുപ്പത്തിൽ ഉപയോഗിക്കാനാകുന്നതാണ്. ഉപഭോക്താക്കൾക്ക് ആപ്പ് ഇൻസ്റ്റാൾ ചെയ്യാതെയും അക്കൗണ്ട് സൃഷ്ടിക്കാതെയും മെനു കാണാനും ഓർഡർ ചെയ്യാനും കഴിയും.",
      cta: "ഇന്നുതന്നെ സൗജന്യമായി തുടങ്ങുക",
    },

    features: {
      title1: "നിങ്ങളുടെ റെസ്റ്റോറന്റിന്",
      title2: "ആവശ്യമായതെല്ലാം",
      sub: "QR കോഡുകളിൽ നിന്ന് അനലിറ്റിക്സ് വരെ സമ്പൂർണ്ണ ഡിജിറ്റൽ മെനു പ്ലാറ്റ്ഫോം.",
      items: {
        qr: {
          t: "ഇഷ്ടാനുസൃത QR കോഡുകൾ",
          d: "ഓരോ ടേബിളിനും സ്ഥലത്തിനും QR കോഡുകൾ സൃഷ്ടിക്കുക.",
        },
        menuMgmt: {
          t: "മെനു മാനേജ്മെന്റ്",
          d: "ഭക്ഷണങ്ങൾ, വിലകൾ, ചിത്രങ്ങൾ എന്നിവ തൽക്ഷണം അപ്ഡേറ്റ് ചെയ്യുക.",
        },
        mobile: {
          t: "മൊബൈൽ സൗഹൃദം",
          d: "എല്ലാ സ്മാർട്ട്ഫോണുകളിലും മികച്ച അനുഭവം.",
        },
        analytics: {
          t: "അനലിറ്റിക്സ്",
          d: "സ്കാനുകൾ, സന്ദർശനങ്ങൾ, ജനപ്രിയ വിഭവങ്ങൾ എന്നിവ നിരീക്ഷിക്കുക.",
        },
        brand: {
          t: "ബ്രാൻഡ് ഇഷ്ടാനുസൃതമാക്കൽ",
          d: "നിങ്ങളുടെ റെസ്റ്റോറന്റിന്റെ ലോഗോയും നിറങ്ങളും ഉപയോഗിക്കുക.",
        },
        secure: {
          t: "സുരക്ഷിതവും വിശ്വസനീയവും",
          d: "പ്രൊഫഷണൽ ഹോസ്റ്റിംഗും ബാക്കപ്പും.",
        },
        instant: {
          t: "തൽക്ഷണ അപ്ഡേറ്റുകൾ",
          d: "മാറ്റങ്ങൾ ഉടൻ ഉപഭോക്താക്കൾക്ക് ദൃശ്യമാകും.",
        },
        kitchen: {
          t: "അടുക്കള മാനേജ്മെന്റ്",
          d: "ഓർഡറുകൾ തത്സമയം കൈകാര്യം ചെയ്യുക.",
        },
        tracking: {
          t: "ഓർഡർ ട്രാക്കിംഗ്",
          d: "ഉപഭോക്താക്കൾക്ക് അവരുടെ ഓർഡർ നില കാണാം.",
        },
        multi: {
          t: "ബഹുഭാഷാ മെനുകൾ",
          d: "ഉപഭോക്താവിന്റെ ഭാഷയിൽ മെനു കാണിക്കുക.",
        },
        payments: {
          t: "സംയോജിത പേയ്‌മെന്റുകൾ",
          d: "സുരക്ഷിതമായ ഓൺലൈൻ പേയ്‌മെന്റുകൾ സ്വീകരിക്കുക.",
        },
        support: {
          t: "സൗജന്യ സഹായം",
          d: "സെറ്റപ്പിനും തുടർ പിന്തുണയ്ക്കും സഹായം.",
        },
      },
    },

    pricing: {
      title1: "ലളിതവും",
      title2: "സുതാര്യവുമായ വില",
      sub: "സൗജന്യമായി തുടങ്ങി നിങ്ങളുടെ ബിസിനസിനൊപ്പം വളരുക.",
      secured:
        "🔒 Razorpay വഴി സുരക്ഷിത പേയ്‌മെന്റ് • മറഞ്ഞിരിക്കുന്ന ചാർജുകളില്ല • എപ്പോൾ വേണമെങ്കിലും റദ്ദാക്കാം",
      processing: "പ്രോസസ്സ് ചെയ്യുന്നു...",
      activePlan: "✓ സജീവ പ്ലാൻ",
      currentHigher: "നിലവിലെ പ്ലാൻ ഉയർന്നതാണ്",
      startFree: "സൗജന്യമായി തുടങ്ങുക",
      contactUs: "ബന്ധപ്പെടുക",
      upgrade: "അപ്‌ഗ്രേഡ് ചെയ്യുക",
      subscribe: "സബ്സ്ക്രൈബ് ചെയ്യുക",
      subscribeNow: "ഇപ്പോൾ സബ്സ്ക്രൈബ് ചെയ്യുക",
      currentPlan: "നിലവിലെ പ്ലാൻ",
      mostPopular: "ഏറ്റവും ജനപ്രിയം",
      upTo: "വരെ",
      tables: "ടേബിളുകൾ",
    },

    contact: {
      heroT1: "ഞങ്ങളെ",
      heroT2: "ബന്ധപ്പെടുക",
      heroSub:
        "ചോദ്യങ്ങളുണ്ടോ അല്ലെങ്കിൽ ഡെമോ കാണണോ? ഞങ്ങൾ സഹായിക്കാൻ തയ്യാറാണ്.",
      chatWa: "WhatsApp-ൽ ചാറ്റ് ചെയ്യുക",
      sendMsgBtn: "സന്ദേശം അയയ്ക്കുക",

      methods: {
        emailT: "ഇമെയിൽ",
        emailD: "സഹായവും ബിസിനസ് അന്വേഷണങ്ങളും",
        waT: "WhatsApp",
        waD: "വേഗത്തിലുള്ള പ്രതികരണം",
        chatT: "ലൈവ് ചാറ്റ്",
        chatD: "തൽക്ഷണ സഹായം",
        chatDetail: "WhatsApp തുറക്കുക",
        mapT: "വിലാസം",
        mapD: "ഇന്ത്യ",
        mapDetail: "മൈസൂർ",
      },

      sendT1: "ഞങ്ങൾക്ക്",
      sendT2: "സന്ദേശം അയയ്ക്കുക",
      sendSub: "ഫോം പൂരിപ്പിക്കുക, ഞങ്ങൾ ഉടൻ പ്രതികരിക്കും.",
      sent: "സന്ദേശം അയച്ചു!",
      sentBody: "ഞങ്ങളെ ബന്ധപ്പെടുന്നതിനുള്ള നന്ദി.",
      sendAnother: "മറ്റൊരു സന്ദേശം അയയ്ക്കുക",

      fName: "പേര് *",
      fEmail: "ഇമെയിൽ *",
      fPhone: "ഫോൺ നമ്പർ",
      fRest: "റെസ്റ്റോറന്റിന്റെ പേര്",
      fMsg: "സന്ദേശം *",

      fNamePh: "നിങ്ങളുടെ പേര്",
      fEmailPh: "you@example.com",
      fPhonePh: "+91...",
      fRestPh: "റെസ്റ്റോറന്റിന്റെ പേര്",
      fMsgPh: "നിങ്ങളുടെ ആവശ്യം വിശദീകരിക്കുക",

      sending: "അയയ്ക്കുന്നു...",
      sendBtn: "അയയ്ക്കുക",

      demoT1: "സൗജന്യ",
      demoT2: "ഡെമോ ബുക്ക് ചെയ്യുക",
      demoSub: "ZenQR Menu എങ്ങനെ പ്രവർത്തിക്കുന്നു എന്ന് കാണുക.",
      demoFeat1: "വ്യക്തിഗത അവതരണം",
      demoFeat2: "സെറ്റപ്പ് സഹായം",
      demoFeat3: "ബാധ്യതകളൊന്നുമില്ല",
      demoFeat4: "15 മിനിറ്റ് മാത്രം",
      demoBtn: "ഡെമോ ബുക്ക് ചെയ്യുക",

      whyTitle: "റെസ്റ്റോറന്റുകൾ ഞങ്ങളെ തിരഞ്ഞെടുക്കുന്നതെന്തിന്",
      stat1L: "100+ റെസ്റ്റോറന്റുകൾ",
      stat1S: "ഞങ്ങളെ വിശ്വസിക്കുന്നു",
      stat2L: "<10 മിനിറ്റ്",
      stat2S: "സെറ്റപ്പ് സമയം",
      stat3L: "4.9/5",
      stat3S: "ഉപഭോക്തൃ സംതൃപ്തി",
      stat4L: "99.9%",
      stat4S: "അപ്‌ടൈം",

      testT1: "റെസ്റ്റോറന്റ്",
      testT2: "ഉടമകളുടെ തിരഞ്ഞെടുപ്പ്",
      testSub: "ഞങ്ങളുടെ ഉപഭോക്താക്കൾ പറയുന്നത് കാണുക.",

      faqT1: "പതിവായി ചോദിക്കുന്ന",
      faqT2: "ചോദ്യങ്ങൾ",

      mapT1: "ഞങ്ങളെ",
      mapT2: "കണ്ടെത്തുക",
      mapSub: "മൈസൂർ, ഇന്ത്യ",

      requiredFields: "ആവശ്യമായ എല്ലാ ഫീൽഡുകളും പൂരിപ്പിക്കുക",
      openingWa: "WhatsApp തുറക്കുന്നു...",
      failed: "എന്തോ പിഴവ് സംഭവിച്ചു.",
    },
    privacy: {
      title: "സ്വകാര്യതാ നയം",
      updated: "അവസാനം പുതുക്കിയത്: മേയ് 2026",

      s1T: "ഞങ്ങൾ ശേഖരിക്കുന്ന വിവരങ്ങൾ",
      s1B: "നിങ്ങളുടെ അക്കൗണ്ട് വിവരങ്ങളും നിങ്ങൾ നൽകുന്ന മെനു ഡാറ്റയും ഞങ്ങൾ ശേഖരിക്കുന്നു.",

      s2T: "ഡാറ്റയുടെ ഉപയോഗം",
      s2B: "ഞങ്ങളുടെ സേവനങ്ങൾ നൽകാനും പരിപാലിക്കാനും മെച്ചപ്പെടുത്താനും ഞങ്ങൾ ഡാറ്റ ഉപയോഗിക്കുന്നു.",

      s3T: "ഡാറ്റ പങ്കിടൽ",
      s3B: "നിങ്ങളുടെ വ്യക്തിഗത വിവരങ്ങൾ ഞങ്ങൾ ഒരിക്കലും മൂന്നാം കക്ഷികൾക്ക് വിൽക്കുകയില്ല.",

      s4T: "നിങ്ങളുടെ അവകാശങ്ങൾ",
      s4B: "നിങ്ങളുടെ ഡാറ്റ എപ്പോൾ വേണമെങ്കിലും എക്സ്പോർട്ട് ചെയ്യാനോ ഇല്ലാതാക്കാനോ ആവശ്യപ്പെടാം.",

      s5T: "ബന്ധപ്പെടുക",
      s5B: "സ്വകാര്യതയുമായി ബന്ധപ്പെട്ട ചോദ്യങ്ങൾക്ക് hello@zenqrmenu.com എന്ന വിലാസത്തിലേക്ക് ഇമെയിൽ ചെയ്യുക.",
    },

    terms: {
      title: "സേവന നിബന്ധനകൾ",
      updated: "അവസാനം പുതുക്കിയത്: മേയ് 2026",

      s1T: "1. അംഗീകാരം",
      s1B: "ZenQR Menu ഉപയോഗിക്കുന്നതിലൂടെ നിങ്ങൾ ഈ നിബന്ധനകൾ അംഗീകരിക്കുന്നു.",

      s2T: "2. സബ്സ്ക്രിപ്ഷനുകൾ",
      s2B: "പണമടച്ച പ്ലാനുകൾ Razorpay വഴി പ്രതിമാസം പുതുക്കപ്പെടും. നിങ്ങൾക്ക് എപ്പോൾ വേണമെങ്കിലും റദ്ദാക്കാം.",

      s3T: "3. അനുവദനീയമായ ഉപയോഗം",
      s3B: "നിയമവിരുദ്ധമായ ഉള്ളടക്കത്തിനായി സേവനം ഉപയോഗിക്കരുത് അല്ലെങ്കിൽ പ്ലാറ്റ്ഫോമിനെ തടസ്സപ്പെടുത്താൻ ശ്രമിക്കരുത്.",

      s4T: "4. റീഫണ്ടുകൾ",
      s4B: "പേയ്മെന്റിന് ശേഷം 7 ദിവസത്തിനുള്ളിൽ വരുന്ന റീഫണ്ട് അഭ്യർത്ഥനകൾ ഓരോന്നായി പരിശോധിക്കും.",

      s5T: "5. ബാധ്യത",
      s5B: "സേവനം 'ഉള്ളതുപോലെ' നൽകുന്നു. പരോക്ഷ നഷ്ടങ്ങൾക്ക് ഞങ്ങൾ ഉത്തരവാദികളല്ല.",

      s6T: "6. ബന്ധപ്പെടുക",
      s6B: "ചോദ്യങ്ങൾക്ക് hello@zenqrmenu.com എന്ന വിലാസത്തിലേക്ക് ഇമെയിൽ ചെയ്യുക.",
    },

    refund: {
      title: "റീഫണ്ട് നയം",
      updated: "അവസാനം പുതുക്കിയത്: മേയ് 2026",

      intro:
        "ZenQR Menu വിശ്വസനീയമായ ഡിജിറ്റൽ മെനു, റെസ്റ്റോറന്റ് മാനേജ്മെന്റ് സേവനങ്ങൾ നൽകാൻ പ്രതിജ്ഞാബദ്ധമാണ്. ഏത് സാഹചര്യത്തിലാണ് റീഫണ്ട് ലഭ്യമാകുക എന്നത് ഈ നയം വിശദീകരിക്കുന്നു.",

      s1T: "1. സബ്സ്ക്രിപ്ഷൻ പേയ്‌മെന്റുകൾ",
      s1B: "സബ്സ്ക്രിപ്ഷൻ സജീവമായതിന് ശേഷം അടച്ച ഫീസ് സാധാരണയായി തിരികെ നൽകുന്നതല്ല.",

      s2T: "2. ഇരട്ട പേയ്‌മെന്റുകൾ",
      s2B: "സാങ്കേതിക പിശക് കാരണം ഒരേ സബ്സ്ക്രിപ്ഷന് രണ്ടുതവണ പണം ഈടാക്കിയാൽ, സ്ഥിരീകരണത്തിന് ശേഷം അധിക തുക തിരികെ നൽകും.",

      s3T: "3. സേവന ലഭ്യതയില്ലായ്മ",
      s3B: "ZenQR Menu കാരണം ദീർഘകാലം സേവനം ലഭ്യമല്ലെങ്കിൽ, റീഫണ്ടിനോ നഷ്ടപരിഹാരത്തിനോ ഞങ്ങളുടെ സഹായ സംഘത്തെ ബന്ധപ്പെടാം.",

      s4T: "4. സബ്സ്ക്രിപ്ഷൻ റദ്ദാക്കൽ",
      s4B: "സബ്സ്ക്രിപ്ഷൻ റദ്ദാക്കുന്നത് ഭാവിയിലെ പുതുക്കലുകൾ നിർത്തും, എന്നാൽ നിലവിലെ ബില്ലിംഗ് കാലയളവിന് സ്വയമേവ റീഫണ്ട് ലഭിക്കില്ല.",

      s5T: "5. ഞങ്ങളെ ബന്ധപ്പെടുക",
      s5B: "റീഫണ്ടുമായി ബന്ധപ്പെട്ട ചോദ്യങ്ങൾക്ക് ബന്ധപ്പെടുക:",
    },

    cancellation: {
      title: "റദ്ദാക്കൽ നയം",
      updated: "അവസാനം പുതുക്കിയത്: മേയ് 2026",

      intro:
        "ZenQR Menu സബ്സ്ക്രിപ്ഷൻ എങ്ങനെ റദ്ദാക്കാം, അതിന് ശേഷം എന്ത് സംഭവിക്കും എന്നത് ഈ നയം വിശദീകരിക്കുന്നു.",

      s1T: "1. സബ്സ്ക്രിപ്ഷൻ റദ്ദാക്കൽ",
      s1B: "നിങ്ങളുടെ ഡാഷ്ബോർഡിലൂടെയോ സഹായ സംഘത്തെ ബന്ധപ്പെടുകയോ ചെയ്ത് എപ്പോൾ വേണമെങ്കിലും സബ്സ്ക്രിപ്ഷൻ റദ്ദാക്കാം.",

      s2T: "2. റദ്ദാക്കലിന്റെ ഫലം",
      s2B: "റദ്ദാക്കിയതിന് ശേഷം:",

      s2L1: "ഭാവിയിൽ ബില്ലിംഗ് ഉണ്ടാകില്ല.",
      s2L2: "നിലവിലെ സബ്സ്ക്രിപ്ഷൻ ആനുകൂല്യങ്ങൾ ബില്ലിംഗ് കാലയളവ് അവസാനിക്കുന്നതുവരെ തുടരും.",
      s2L3: "സബ്സ്ക്രിപ്ഷൻ കാലാവധി കഴിഞ്ഞാൽ പ്രീമിയം സവിശേഷതകളിലേക്കുള്ള പ്രവേശനം അവസാനിക്കും.",

      s3T: "3. ഭാഗിക റീഫണ്ടുകൾ ഇല്ല",
      s3B: "നിയമപ്രകാരം ആവശ്യമായ സാഹചര്യങ്ങൾ ഒഴികെ, ഉപയോഗിക്കാത്ത കാലയളവിന് ഭാഗിക റീഫണ്ടുകൾ നൽകില്ല.",

      s4T: "4. ബന്ധപ്പെടാനുള്ള വിവരങ്ങൾ",
      s4B: "റദ്ദാക്കൽ സഹായത്തിനായി ബന്ധപ്പെടുക:",
    },

    menuView: {
      invalidLink: "അസാധുവായ മെനു ലിങ്ക്",
      invalidLinkBody:
        "ഈ QR കോഡിലോ ലിങ്കിലോ റെസ്റ്റോറന്റ് ഐഡന്റിഫയർ ഇല്ല. ദയവായി സാധുവായ QR കോഡ് സ്കാൻ ചെയ്യുക.",

      menuNotFound: "മെനു കണ്ടെത്തിയില്ല",
      menuLoadFail:
        "മെനു ലോഡ് ചെയ്യാനായില്ല. റെസ്റ്റോറന്റ് നിലവിലില്ലായിരിക്കാം അല്ലെങ്കിൽ ലിങ്ക് അസാധുവായിരിക്കാം.",

      tableId: "ടേബിൾ ഐഡി",
      table: "ടേബിൾ",
      all: "എല്ലാം",
      noItems: "ഈ വിഭാഗത്തിൽ ഇനങ്ങളൊന്നുമില്ല.",

      add: "ചേർക്കുക",
      viewCart: "കാർട്ട് കാണുക →",

      itemsOne: "ഇനം",
      itemsOther: "ഇനങ്ങൾ",

      yourOrder: "നിങ്ങളുടെ ഓർഡർ",
      orderPlaced: "ഓർഡർ വിജയകരമായി നൽകി!",
      orderPlacedSub: "നിങ്ങളുടെ ഓർഡർ അടുക്കളയിലേക്ക് അയച്ചു.",

      each: "ഓരോന്നും",

      optionalDetails: "ഐച്ഛിക വിവരങ്ങൾ",
      name: "പേര്",
      phone: "ഫോൺ",

      yourName: "നിങ്ങളുടെ പേര്",
      phoneNumber: "ഫോൺ നമ്പർ",

      total: "ആകെ",

      placing: "ഓർഡർ നൽകുന്നു...",
      placeOrder: "ഓർഡർ ചെയ്യുക",

      kitchenStatus: "അടുക്കള നില",
      orderHash: "ഓർഡർ #",

      wantMore:
        "ഇനിയും വേണോ? താഴെ ഇനങ്ങൾ ചേർത്ത് എപ്പോൾ വേണമെങ്കിലും മറ്റൊരു ഓർഡർ നൽകാം.",

      dismiss: "അടയ്ക്കുക",

      completedTitle: "പൂർത്തിയായി",
      completedSub:
        "നിങ്ങളുടെ ഭക്ഷണം ആസ്വദിക്കൂ! എപ്പോൾ വേണമെങ്കിലും വീണ്ടും ഓർഡർ ചെയ്യാം.",

      cancelledTitle: "റദ്ദാക്കി",
      cancelledSub: "സഹായത്തിനായി ജീവനക്കാരെ സമീപിക്കുക.",

      stReceived: "ഓർഡർ ലഭിച്ചു",
      stReceivedD: "അടുക്കളയുടെ സ്ഥിരീകരണത്തിനായി കാത്തിരിക്കുന്നു",

      stConfirmed: "സ്ഥിരീകരിച്ചു",
      stConfirmedD: "അടുക്കള നിങ്ങളുടെ ഓർഡർ സ്ഥിരീകരിച്ചു",

      stPreparing: "തയ്യാറാക്കുന്നു",
      stPreparingD: "നിങ്ങളുടെ ഭക്ഷണം തയ്യാറാക്കുന്നു",

      stReady: "വിതരണത്തിന് തയ്യാറാണ്",
      stReadyD: "നിങ്ങളുടെ ഭക്ഷണം നിങ്ങളുടെ ടേബിളിലേക്ക് വരുന്നു",

      stCompleted: "പൂർത്തിയായി",
      stCompletedD: "ആസ്വദിക്കൂ! അടുത്ത ഓർഡറിനായി ടേബിൾ തയ്യാറാണ്",
    },
  },
};

const de: Dict = {
  nav: {
    home: "Start",
    features: "Funktionen",
    pricing: "Preise",
    about: "Über uns",
    contact: "Kontakt",
    dashboard: "Dashboard",
    login: "Anmelden",
    logout: "Abmelden",
    getStarted: "Kostenlos starten",
    language: "Sprache",
  },
  footer: {
    tagline:
      "Erstellen Sie schöne digitale Speisekarten mit QR-Codes für Ihr Restaurant.",
    product: "Produkt",
    company: "Unternehmen",
    legal: "Rechtliches",
    howItWorks: "So funktioniert's",
    whatsapp: "WhatsApp",
    privacy: "Datenschutz",
    terms: "AGB",
    refund: "Rückerstattungsrichtlinie",
    cancellation: "Stornierungsrichtlinie",
    help: "Hilfe",
    rights: "Alle Rechte vorbehalten.",
  },
  landing: {
    heroTitle1: "Digitale Speisekarten,",
    heroTitle2: "ganz einfach",
    heroSub:
      "Erstellen Sie in Minuten QR-Speisekarten. Kontaktlos, niedrigere Druckkosten, jederzeit aktualisierbar.",
    ctaPrimary: "Kostenlos starten",
    ctaSecondary: "So funktioniert's",
    noCard: "Keine Kreditkarte • Für immer kostenlos",
    featuresTitle1: "Alles für den",
    featuresTitle2: "digitalen Schritt",
    featuresSub:
      "Mächtige Tools zum Erstellen, Verwalten und Teilen Ihrer Speisekarte.",
    stepsTitle1: "Loslegen in",
    stepsTitle2: "3 einfachen Schritten",
    stepsSub: "Von der Anmeldung bis zur Auslieferung — in unter 10 Minuten.",
    pricingTitle1: "Einfache,",
    pricingTitle2: "transparente Preise",
    pricingSub: "Kostenlos starten und mit Ihrem Geschäft wachsen.",
    popular: "Am beliebtesten",
    ctaTitle: "Bereit, Ihre Speisekarte zu modernisieren?",
    ctaSub: "Hunderte Restaurants nutzen bereits Zen Menu.",
  },
  auth: {
    login: "Anmelden",
    loggingIn: "Anmeldung...",
    signup: "Registrieren",
    createAccount: "Konto erstellen",
    creating: "Wird erstellt...",
    usernameOrEmail: "Benutzer oder E-Mail",
    username: "Benutzername",
    email: "E-Mail",
    password: "Passwort",
    confirmPassword: "Passwort bestätigen",
    or: "oder",
    forgot: "Passwort vergessen?",
    noAccount: "Noch kein Konto?",
    haveAccount: "Schon ein Konto?",
    signupLink: "Registrieren",
    loginLink: "Anmelden",
    welcomeBack: "Willkommen zurück!",
    loginFailed: "Anmeldung fehlgeschlagen",
    checkEmail: "E-Mail prüfen",
    checkEmailSub:
      "Klicken Sie auf den Link in der E-Mail, um Ihr Konto zu bestätigen.",
    sentTo: "Bestätigungslink gesendet an",
    goToLogin: "Zur Anmeldung",
    resend: "E-Mail erneut senden",
    resending: "Senden...",
    resentSpam: "Nicht erhalten? Spam prüfen oder erneut senden.",
    emailVerified: "E-Mail bestätigt!",
    emailVerifiedSub:
      "Ihre E-Mail wurde bestätigt. Sie können sich jetzt anmelden.",
    continueLogin: "Weiter zur Anmeldung",
  },
  menu: {
    loading: "Speisekarte wird geladen...",
    empty: "Keine Artikel verfügbar.",
    addToCart: "In den Warenkorb",
    viewCart: "Warenkorb ansehen",
  },
  common: {
    error: "Fehler",
    serverError: "Verbindung zum Server fehlgeschlagen.",
  },

  dashboard: {
  sidebar: {
    manageMenu: "Menü verwalten",
    viewOrders: "Bestellungen anzeigen",
    generateQR: "QR-Code erstellen",
    restaurant: "Restaurant",
    analytics: "Analysen",
  },

  manageMenu: {
    title: "Menü verwalten",
    createWithAI: "Menü mit KI erstellen",
    category: "Kategorie",
    item: "Artikel",
    items: "Artikel",
    addCategory: "Kategorie hinzufügen",
    addItem: "Artikel hinzufügen",
    editCategory: "Kategorie bearbeiten",
    editItem: "Artikel bearbeiten",
    deleteCategory: "Kategorie löschen",
    deleteItem: "Artikel löschen",
    noItems: "Keine Artikel verfügbar",
    searchPlaceholder: "Menü durchsuchen...",
  },

  orders: {
    title: "Bestellungen anzeigen",
    allOrders: "Alle Bestellungen",
    newOrder: "Neue Bestellung",
    confirmed: "Bestätigt",
    preparing: "In Zubereitung",
    ready: "Bereit",
    completed: "Abgeschlossen",
    cancelled: "Storniert",
    pending: "Ausstehend",
    table: "Tisch",
    order: "Bestellung",
    customer: "Kunde",
    total: "Gesamt",
    status: "Status",
    time: "Uhrzeit",
    refresh: "Aktualisieren",
    markReady: "Als bereit markieren",
    markCompleted: "Als abgeschlossen markieren",
  },

  qr: {
    title: "QR-Codes erstellen",
    chooseStyle: "QR-Stil auswählen",
    preview: "Vorschau",
    addTable: "Tisch hinzufügen",
    table: "Tisch",
    scanToView: "Scannen, um das Menü anzuzeigen",
    minimal: "Minimal",
    dark: "Dunkel",
    cool: "Modern",
    vibrant: "Lebendig",
    download: "Herunterladen",
    delete: "Löschen",
  },

  restaurant: {
    title: "Restaurant-Einstellungen",
    coverPhoto: "Titelbild",
    logo: "Restaurant-Logo",
    uploadLogo: "Klicken Sie, um ein Logo hochzuladen (quadratisches Format empfohlen)",
    restaurantName: "Restaurantname",
    cuisineType: "Küchenstil",
    address: "Adresse",
    description: "Beschreibung",
    phone: "Telefonnummer",
    email: "E-Mail",
    website: "Website",
    openingHours: "Öffnungszeiten",
    save: "Änderungen speichern",
    saving: "Wird gespeichert...",
  },

  analytics: {
    title: "Analysen",
    totalOrders: "Gesamtbestellungen",
    revenue: "Umsatz",
    pending: "Ausstehend",
    completed: "Abgeschlossen",
    cancelled: "Storniert",
    menuItems: "Menüartikel",
    categories: "Kategorien",
    tables: "Tische",
    orders: "Bestellungen",
    topOrdered: "Beliebteste Artikel",
    orderStatus: "Bestellstatus",
    today: "Heute",
    days7: "7 Tage",
    days30: "30 Tage",
    days90: "90 Tage",
    year: "1 Jahr",
  },

  common: {
    add: "Hinzufügen",
    edit: "Bearbeiten",
    delete: "Löschen",
    save: "Speichern",
    cancel: "Abbrechen",
    close: "Schließen",
    preview: "Vorschau",
    search: "Suchen",
    loading: "Wird geladen...",
    yes: "Ja",
    no: "Nein",
    confirm: "Bestätigen",
    back: "Zurück",
    next: "Weiter",
  },
},

  
  pages: {
    about: {
      title1: "Über",
      title2: "ZenQR Menu",
      hero: "Unsere Mission ist es, die Art und Weise zu modernisieren, wie Restaurants ihre Speisekarten präsentieren.",
      storyTitle: "Unsere Geschichte",
      storyBody:
        "ZenQR Menu wurde entwickelt, um ein einfaches Problem zu lösen: Gedruckte Speisekarten sind teuer, schwer zu aktualisieren und unhygienisch.",
      believeTitle: "Woran Wir Glauben",
      believeBody: "Großartige Technologie sollte unsichtbar sein.",
      cta: "Kostenlos Starten",
    },

    pricing: {
      title1: "Einfache",
      title2: "Transparente Preise",
      sub: "Starten Sie kostenlos und wachsen Sie mit Ihrem Unternehmen.",
      secured:
        "🔒 Sichere Zahlungen über Razorpay • Jederzeit kündbar • Keine versteckten Gebühren",
      processing: "Verarbeitung...",
      activePlan: "✓ Aktiver Tarif",
      currentHigher: "Aktueller Tarif ist höher",
      startFree: "Kostenlos Starten",
      contactUs: "Kontaktieren Sie Uns",
      upgrade: "Upgrade",
      subscribe: "Abonnieren",
      subscribeNow: "Jetzt Abonnieren",
      currentPlan: "Aktueller Tarif",
      mostPopular: "Beliebtester Tarif",
      upTo: "Bis zu",
      tables: "Tische",
    },

    privacy: {
      title: "Datenschutzerklärung",
      updated: "Zuletzt aktualisiert: Mai 2026",
      s1T: "Gesammelte Informationen",
      s1B: "Wir erfassen Kontodaten und Menüdaten.",
      s2T: "Verwendung Ihrer Daten",
      s2B: "Zur Bereitstellung und Verbesserung unseres Dienstes.",
      s3T: "Datenweitergabe",
      s3B: "Wir verkaufen Ihre Daten niemals.",
      s4T: "Ihre Rechte",
      s4B: "Sie können jederzeit den Export oder die Löschung Ihrer Daten anfordern.",
      s5T: "Kontakt",
      s5B: "Kontaktieren Sie uns unter hello@zenqrmenu.com.",
    },
    terms: {
      title: "Nutzungsbedingungen",
      updated: "Zuletzt aktualisiert: Mai 2026",
      s1T: "1. Zustimmung",
      s1B: "Durch die Nutzung von ZenQR Menu stimmen Sie diesen Bedingungen zu.",
      s2T: "2. Abonnements",
      s2B: "Kostenpflichtige Tarife werden monatlich über Razorpay verlängert. Sie können jederzeit über Ihr Dashboard kündigen.",
      s3T: "3. Zulässige Nutzung",
      s3B: "Verwenden Sie den Dienst nicht für rechtswidrige Inhalte und versuchen Sie nicht, die Plattform zu stören.",
      s4T: "4. Rückerstattungen",
      s4B: "Rückerstattungsanfragen innerhalb von 7 Tagen nach einer Zahlung werden individuell geprüft.",
      s5T: "5. Haftung",
      s5B: "Der Dienst wird „wie besehen“ bereitgestellt. Wir haften nicht für indirekte Schäden.",
      s6T: "6. Kontakt",
      s6B: "Bei Fragen senden Sie bitte eine E-Mail an [hello@zenqrmenu.com](mailto:hello@zenqrmenu.com).",
    },

    refund: {
      title: "Rückerstattungsrichtlinie",
      updated: "Zuletzt aktualisiert: Mai 2026",
      intro:
        "Bei ZenQR Menu bemühen wir uns, zuverlässige digitale Menü- und Restaurantmanagement-Dienste bereitzustellen. Diese Rückerstattungsrichtlinie beschreibt die Umstände, unter denen eine Rückerstattung gewährt werden kann.",
      s1T: "1. Abonnementzahlungen",
      s1B: "Alle für ZenQR Menu-Pläne gezahlten Abonnementgebühren sind grundsätzlich nicht erstattungsfähig, sobald das Abonnement aktiviert wurde.",
      s2T: "2. Doppelte Zahlungen",
      s2B: "Wenn Ihnen aufgrund eines technischen Fehlers mehrfach dieselbe Abonnementgebühr berechnet wurde, wird die doppelte Zahlung nach Prüfung zurückerstattet.",
      s3T: "3. Dienstverfügbarkeit",
      s3B: "Im Falle einer längeren Dienstunterbrechung, die ausschließlich durch ZenQR Menu verursacht wurde, können Sie unser Support-Team kontaktieren, um eine mögliche Entschädigung oder Rückerstattung prüfen zu lassen.",
      s4T: "4. Kündigung des Abonnements",
      s4B: "Die Kündigung eines Abonnements verhindert zukünftige Verlängerungen, führt jedoch nicht automatisch zu einer Rückerstattung für den aktuellen Abrechnungszeitraum.",
      s5T: "5. Kontaktieren Sie Uns",
      s5B: "Für Fragen zu Rückerstattungen senden Sie bitte eine E-Mail an",
    },

    cancellation: {
      title: "Kündigungsrichtlinie",
      updated: "Zuletzt aktualisiert: Mai 2026",
      intro:
        "Diese Kündigungsrichtlinie erklärt, wie Sie Ihr ZenQR Menu-Abonnement kündigen können und was nach der Kündigung geschieht.",
      s1T: "1. Kündigung des Abonnements",
      s1B: "Sie können Ihr Abonnement jederzeit über Ihr Dashboard oder durch Kontaktaufnahme mit unserem Support-Team kündigen.",
      s2T: "2. Auswirkungen der Kündigung",
      s2B: "Nach der Kündigung:",
      s2L1: "Es erfolgen keine zukünftigen Abbuchungen.",
      s2L2: "Bestehende Abonnementvorteile bleiben bis zum Ende des aktuellen Abrechnungszeitraums aktiv.",
      s2L3: "Der Zugriff auf Premium-Funktionen endet nach Ablauf des Abonnementzeitraums.",
      s3T: "3. Keine Teilrückerstattungen",
      s3B: "ZenQR Menu gewährt keine Teilrückerstattungen für ungenutzte Teile eines Abonnementzeitraums, sofern dies nicht gesetzlich vorgeschrieben ist.",
      s4T: "4. Kontaktinformationen",
      s4B: "Für Unterstützung bei Kündigungen senden Sie bitte eine E-Mail an",
    },

    menuView: {
      invalidLink: "Ungültiger Menü-Link",
      invalidLinkBody:
        "Dieser QR-Code oder Link enthält keine Restaurantkennung. Bitte scannen Sie einen gültigen QR-Code.",
      menuNotFound: "Menü Nicht Gefunden",
      menuLoadFail:
        "Das Menü konnte nicht geladen werden. Das Restaurant existiert möglicherweise nicht oder der Link ist ungültig.",
      tableId: "Tisch-ID",
      table: "Tisch",
      all: "Alle",
      noItems: "Keine Artikel in dieser Kategorie.",
      add: "HINZUFÜGEN",
      viewCart: "Warenkorb Anzeigen →",
      itemsOne: "Artikel",
      itemsOther: "Artikel",
      yourOrder: "Ihre Bestellung",
      orderPlaced: "Bestellung Aufgegeben!",
      orderPlacedSub: "Ihre Bestellung wurde an die Küche gesendet",
      each: "pro Stück",
      optionalDetails: "Optionale Angaben",
      name: "Name",
      phone: "Telefon",
      yourName: "Ihr Name",
      phoneNumber: "Telefonnummer",
      total: "Gesamt",
      placing: "Bestellung wird aufgegeben...",
      placeOrder: "Bestellung Aufgeben",
      kitchenStatus: "Küchenstatus",
      orderHash: "Bestellung #",
      wantMore:
        "Möchten Sie mehr? Fügen Sie unten weitere Artikel hinzu und geben Sie jederzeit eine neue Bestellung auf.",
      dismiss: "Schließen",
      completedTitle: "Abgeschlossen",
      completedSub:
        "Guten Appetit! Sie können jederzeit weitere Bestellungen über das Menü unten aufgeben.",
      cancelledTitle: "Storniert",
      cancelledSub:
        "Bitte wenden Sie sich an das Personal, wenn Sie Hilfe benötigen.",
      stReceived: "Bestellung Erhalten",
      stReceivedD: "Warten auf Bestätigung durch die Küche",
      stConfirmed: "Bestätigt",
      stConfirmedD: "Die Küche hat Ihre Bestellung bestätigt",
      stPreparing: "In Vorbereitung",
      stPreparingD: "Ihr Essen wird zubereitet",
      stReady: "Bereit zur Lieferung",
      stReadyD: "Ihr Essen ist auf dem Weg zu Ihrem Tisch",
      stCompleted: "Abgeschlossen",
      stCompletedD:
        "Guten Appetit! Der Tisch ist bereit für die nächste Bestellung",
    },
    features: {
      title1: "Alles, was Ihr",
      title2: "Restaurant braucht",
      sub: "Eine vollständige digitale Menüplattform – von QR-Codes bis zu Analysen – in einem einzigen Dashboard.",
      items: {
        qr: {
          t: "Individuelle QR-Codes",
          d: "Erstellen Sie personalisierte QR-Codes für jeden Tisch oder Standort.",
        },
        menuMgmt: {
          t: "Menüverwaltung",
          d: "Fügen Sie Kategorien, Artikel, Preise und Fotos in Echtzeit hinzu.",
        },
        mobile: {
          t: "Mobile Menüs",
          d: "Schnelle und ansprechende Menüs für jedes Smartphone.",
        },
        analytics: {
          t: "Analysen",
          d: "Verfolgen Sie Scans, Aufrufe und beliebte Gerichte.",
        },
        brand: {
          t: "Markenanpassung",
          d: "Passen Sie Farben, Logo und Design Ihres Restaurants an.",
        },
        secure: {
          t: "Sicher & Zuverlässig",
          d: "Unternehmensgerechtes Hosting mit täglichen Backups.",
        },
        instant: {
          t: "Sofortige Aktualisierungen",
          d: "Preisänderungen werden sofort sichtbar.",
        },
        kitchen: {
          t: "Live-Küchenverwaltung",
          d: "Behalten Sie jede Bestellung von der Annahme bis zur Fertigstellung im Blick.",
        },
        tracking: {
          t: "Live-Bestellverfolgung",
          d: "Gäste können den Status ihrer Bestellung in Echtzeit verfolgen.",
        },
        multi: {
          t: "Mehrsprachige Menüs",
          d: "Menüs passen sich automatisch an die bevorzugte Sprache des Gastes an.",
        },
        payments: {
          t: "Nahtlose Zahlungen",
          d: "Akzeptieren Sie sichere Online-Zahlungen über Razorpay.",
        },
        support: {
          t: "Kostenloser Support",
          d: "Wir helfen bei Einrichtung, QR-Codes und Branding.",
        },
      },
    },

    contact: {
      heroT1: "Kontaktieren",
      heroT2: "Sie Uns",
      heroSub:
        "Haben Sie Fragen oder möchten Sie eine Demo? Wir helfen Ihnen gerne weiter.",
      chatWa: "WhatsApp Chat",
      sendMsgBtn: "Nachricht Senden",

      methods: {
        emailT: "E-Mail",
        emailD: "Für Support- und Verkaufsanfragen",
        waT: "WhatsApp",
        waD: "Schnelle Antworten",
        chatT: "Live-Chat",
        chatD: "Sofortiger Support",
        chatDetail: "WhatsApp öffnen",
        mapT: "Adresse",
        mapD: "Indien",
        mapDetail: "Mysore",
      },

      sendT1: "Senden Sie",
      sendT2: "eine Nachricht",
      sendSub:
        "Füllen Sie das Formular aus und wir melden uns innerhalb von 24 Stunden.",
      sent: "Nachricht Gesendet!",
      sentBody: "Vielen Dank für Ihre Nachricht.",
      sendAnother: "Weitere Nachricht Senden",

      fName: "Name *",
      fEmail: "E-Mail *",
      fPhone: "Telefon",
      fRest: "Restaurantname",
      fMsg: "Nachricht / Anfrage *",

      fNamePh: "Ihr Name",
      fEmailPh: "[sie@beispiel.de](mailto:sie@beispiel.de)",
      fPhonePh: "+49...",
      fRestPh: "Ihr Restaurant",
      fMsgPh: "Beschreiben Sie Ihr Anliegen",

      sending: "Wird gesendet...",
      sendBtn: "Nachricht senden",

      demoT1: "Kostenlose",
      demoT2: "Demo buchen",
      demoSub: "Erleben Sie ZenQR Menu in Aktion.",
      demoFeat1: "Persönliche Einführung",
      demoFeat2: "Unterstützung bei der Einrichtung",
      demoFeat3: "Keine Verpflichtung",
      demoFeat4: "Nur 15 Minuten",
      demoBtn: "Demo über WhatsApp buchen",

      whyTitle: "Warum Restaurants Uns Wählen",
      stat1L: "100+ Restaurants",
      stat1S: "Vertrauen uns",
      stat2L: "< 10 Minuten",
      stat2S: "Bis zum Start",
      stat3L: "4,9/5 Bewertung",
      stat3S: "Kundenzufriedenheit",
      stat4L: "99,9 % Verfügbarkeit",
      stat4S: "Immer erreichbar",

      testT1: "Vertraut von",
      testT2: "Restaurantbesitzern",
      testSub: "Erfahren Sie, was unsere Kunden sagen.",

      faqT1: "Häufig Gestellte",
      faqT2: "Fragen",

      mapT1: "Finden",
      mapT2: "Sie Uns",
      mapSub: "Gokulam, Mysore, Karnataka, Indien",

      requiredFields: "Bitte füllen Sie alle Pflichtfelder aus",
      openingWa: "WhatsApp wird geöffnet...",
      failed: "Etwas ist schiefgelaufen.",
    },
  },
};

const it: Dict = {
  nav: {
    home: "Home",
    features: "Funzionalità",
    pricing: "Prezzi",
    about: "Chi Siamo",
    contact: "Contatti",
    dashboard: "Dashboard",
    login: "Accedi",
    logout: "Esci",
    getStarted: "Inizia Gratis",
    language: "Lingua",
  },

  footer: {
    tagline:
      "Crea splendidi menu digitali con codici QR per il tuo ristorante. Riduci i costi e migliora l'esperienza dei clienti.",
    product: "Prodotto",
    company: "Azienda",
    legal: "Legale",
    howItWorks: "Come Funziona",
    whatsapp: "WhatsApp",
    privacy: "Informativa sulla Privacy",
    terms: "Termini di Servizio",
    refund: "Politica di Rimborso",
    cancellation: "Politica di Cancellazione",
    help: "Aiuto",
    rights: "Tutti i diritti riservati.",
  },

  landing: {
    heroTitle1: "Menu Digitali,",
    heroTitle2: "Resi Semplici",
    heroSub:
      "Crea splendidi menu con QR code per il tuo ristorante in pochi minuti. Elimina il contatto, riduci i costi di stampa e aggiorna il menu in qualsiasi momento.",
    ctaPrimary: "Inizia Gratis",
    ctaSecondary: "Scopri Come Funziona",
    noCard: "Nessuna carta di credito richiesta • Piano gratuito per sempre",
    featuresTitle1: "Tutto ciò di cui hai bisogno per diventare",
    featuresTitle2: "Digitale",
    featuresSub:
      "Strumenti potenti per creare, gestire e condividere il menu del tuo ristorante con facilità.",
    stepsTitle1: "Inizia in",
    stepsTitle2: "3 Semplici Passaggi",
    stepsSub:
      "Dalla registrazione alla pubblicazione del menu digitale in meno di 10 minuti.",
    pricingTitle1: "Prezzi",
    pricingTitle2: "Semplici e Trasparenti",
    pricingSub:
      "Inizia gratuitamente e aggiorna il piano quando la tua attività cresce.",
    popular: "Più Popolare",
    ctaTitle: "Pronto a Modernizzare il Tuo Menu?",
    ctaSub:
      "Unisciti a centinaia di ristoranti che utilizzano già Zen Menu per offrire un'esperienza migliore ai propri clienti.",
  },

  auth: {
    login: "Accedi",
    loggingIn: "Accesso in corso...",
    signup: "Registrati",
    createAccount: "Crea Account",
    creating: "Creazione in corso...",
    usernameOrEmail: "Nome utente o Email",
    username: "Nome utente",
    email: "Email",
    password: "Password",
    confirmPassword: "Conferma Password",
    or: "oppure",
    forgot: "Password dimenticata?",
    noAccount: "Non hai un account?",
    haveAccount: "Hai già un account?",
    signupLink: "Registrati",
    loginLink: "Accedi",
    welcomeBack: "Bentornato!",
    loginFailed: "Accesso Fallito",
    checkEmail: "Controlla la tua Email",
    checkEmailSub:
      "Fai clic sul collegamento ricevuto via email per verificare il tuo account.",
    sentTo: "Abbiamo inviato un link di verifica a",
    goToLogin: "Vai al Login",
    resend: "Invia Nuovamente l'Email",
    resending: "Invio in corso...",
    resentSpam:
      "Non hai ricevuto l'email? Controlla la cartella spam o riprova.",
    emailVerified: "Email Verificata!",
    emailVerifiedSub: "La tua email è stata verificata con successo.",
    continueLogin: "Continua al Login",
  },

  menu: {
    loading: "Caricamento menu...",
    empty: "Nessun articolo disponibile.",
    addToCart: "Aggiungi al carrello",
    viewCart: "Visualizza carrello",
  },

  common: {
    error: "Errore",
    serverError: "Impossibile connettersi al server.",
  },

  dashboard: {
  sidebar: {
    manageMenu: "Gestisci Menu",
    viewOrders: "Visualizza Ordini",
    generateQR: "Genera QR",
    restaurant: "Ristorante",
    analytics: "Analisi",
  },

  manageMenu: {
    title: "Gestisci Menu",
    createWithAI: "Crea Menu con IA",
    category: "Categoria",
    item: "Articolo",
    items: "articoli",
    addCategory: "Aggiungi Categoria",
    addItem: "Aggiungi Articolo",
    editCategory: "Modifica Categoria",
    editItem: "Modifica Articolo",
    deleteCategory: "Elimina Categoria",
    deleteItem: "Elimina Articolo",
    noItems: "Nessun articolo disponibile",
    searchPlaceholder: "Cerca nel menu...",
  },

  orders: {
    title: "Visualizza Ordini",
    allOrders: "Tutti gli Ordini",
    newOrder: "Nuovo Ordine",
    confirmed: "Confermato",
    preparing: "In Preparazione",
    ready: "Pronto",
    completed: "Completato",
    cancelled: "Annullato",
    pending: "In Attesa",
    table: "Tavolo",
    order: "Ordine",
    customer: "Cliente",
    total: "Totale",
    status: "Stato",
    time: "Ora",
    refresh: "Aggiorna",
    markReady: "Segna come Pronto",
    markCompleted: "Segna come Completato",
  },

  qr: {
    title: "Genera Codici QR",
    chooseStyle: "Scegli lo Stile QR",
    preview: "Anteprima",
    addTable: "Aggiungi Tavolo",
    table: "Tavolo",
    scanToView: "Scansiona per visualizzare il menu",
    minimal: "Minimal",
    dark: "Scuro",
    cool: "Moderno",
    vibrant: "Vivace",
    download: "Scarica",
    delete: "Elimina",
  },

  restaurant: {
    title: "Impostazioni del Ristorante",
    coverPhoto: "Foto di Copertina",
    logo: "Logo del Ristorante",
    uploadLogo: "Fai clic per caricare il logo (si consiglia un formato quadrato)",
    restaurantName: "Nome del Ristorante",
    cuisineType: "Tipo di Cucina",
    address: "Indirizzo",
    description: "Descrizione",
    phone: "Numero di Telefono",
    email: "Email",
    website: "Sito Web",
    openingHours: "Orari di Apertura",
    save: "Salva Modifiche",
    saving: "Salvataggio in corso...",
  },

  analytics: {
    title: "Analisi",
    totalOrders: "Ordini Totali",
    revenue: "Ricavi",
    pending: "In Attesa",
    completed: "Completati",
    cancelled: "Annullati",
    menuItems: "Articoli del Menu",
    categories: "Categorie",
    tables: "Tavoli",
    orders: "Ordini",
    topOrdered: "Articoli Più Ordinati",
    orderStatus: "Stato degli Ordini",
    today: "Oggi",
    days7: "7 Giorni",
    days30: "30 Giorni",
    days90: "90 Giorni",
    year: "1 Anno",
  },

  common: {
    add: "Aggiungi",
    edit: "Modifica",
    delete: "Elimina",
    save: "Salva",
    cancel: "Annulla",
    close: "Chiudi",
    preview: "Anteprima",
    search: "Cerca",
    loading: "Caricamento...",
    yes: "Sì",
    no: "No",
    confirm: "Conferma",
    back: "Indietro",
    next: "Avanti",
  },
},
  

  pages: {
    about: {
      title1: "Chi Siamo",
      title2: "ZenQR Menu",
      hero: "La nostra missione è modernizzare il modo in cui i ristoranti presentano i loro menu, rendendo l'esperienza gastronomica più veloce, moderna e senza contatto.",
      storyTitle: "La Nostra Storia",
      storyBody:
        "ZenQR Menu è nato per risolvere un problema semplice: i menu cartacei sono costosi, difficili da aggiornare e poco igienici. Offriamo ai ristoranti una dashboard unica per gestire i menu, generare QR code per ogni tavolo e aggiornare i prezzi in tempo reale.",
      believeTitle: "In Cosa Crediamo",
      believeBody:
        "La migliore tecnologia è quella che non si nota. I clienti scansionano, sfogliano e ordinano senza app, senza login e senza complicazioni.",
      cta: "Inizia Gratis Oggi",
    },

    features: {
      title1: "Tutto ciò di cui il tuo",
      title2: "Ristorante ha bisogno",
      sub: "Una piattaforma completa per menu digitali, dai QR code alle analisi, in un'unica dashboard.",
      items: {
        qr: {
          t: "QR Code Personalizzati",
          d: "Genera QR code personalizzati per ogni tavolo o posizione.",
        },
        menuMgmt: {
          t: "Gestione Menu",
          d: "Aggiungi categorie, articoli, prezzi e foto in tempo reale.",
        },
        mobile: {
          t: "Menu Mobile",
          d: "Menu veloci e ottimizzati per qualsiasi smartphone.",
        },
        analytics: {
          t: "Analisi",
          d: "Monitora scansioni, visualizzazioni e articoli più popolari.",
        },
        brand: {
          t: "Personalizzazione del Marchio",
          d: "Adatta colori, logo e identità del tuo ristorante.",
        },
        secure: {
          t: "Sicuro e Affidabile",
          d: "Hosting professionale con backup giornalieri.",
        },
        instant: {
          t: "Aggiornamenti Istantanei",
          d: "Modifica un prezzo e i clienti lo vedranno immediatamente.",
        },
        kitchen: {
          t: "Flusso di Lavoro della Cucina",
          d: "Gestisci ogni ordine in tempo reale dalla ricezione alla consegna.",
        },
        tracking: {
          t: "Tracciamento Ordini",
          d: "I clienti possono seguire lo stato del loro ordine in tempo reale.",
        },
        multi: {
          t: "Menu Multilingua",
          d: "Mostra automaticamente il menu nella lingua preferita del cliente.",
        },
        payments: {
          t: "Pagamenti Integrati",
          d: "Accetta pagamenti sicuri tramite Razorpay.",
        },
        support: {
          t: "Supporto Gratuito",
          d: "Configurazione e assistenza senza costi aggiuntivi.",
        },
      },
    },

    pricing: {
      title1: "Prezzi",
      title2: "Semplici e Trasparenti",
      sub: "Inizia gratuitamente e aggiorna il piano quando la tua attività cresce.",
      secured:
        "🔒 Pagamenti protetti da Razorpay • Nessun costo nascosto • Annulla in qualsiasi momento",
      processing: "Elaborazione...",
      activePlan: "✓ Piano Attivo",
      currentHigher: "Il Piano Attuale è Superiore",
      startFree: "Inizia Gratis",
      contactUs: "Contattaci",
      upgrade: "Aggiorna",
      subscribe: "Abbonati",
      subscribeNow: "Abbonati Ora",
      currentPlan: "Piano Attuale",
      mostPopular: "Più Popolare",
      upTo: "Fino a",
      tables: "tavoli",
    },

    privacy: {
      title: "Informativa sulla Privacy",
      updated: "Ultimo aggiornamento: Maggio 2026",
      s1T: "Informazioni Raccolte",
      s1B: "Raccogliamo le informazioni dell'account e i dati del menu forniti dall'utente.",
      s2T: "Utilizzo dei Dati",
      s2B: "Utilizziamo i dati per fornire, mantenere e migliorare i nostri servizi.",
      s3T: "Condivisione dei Dati",
      s3B: "Non vendiamo mai i tuoi dati personali a terzi.",
      s4T: "I Tuoi Diritti",
      s4B: "Puoi richiedere l'esportazione o l'eliminazione dei tuoi dati in qualsiasi momento.",
      s5T: "Contatti",
      s5B: "Per qualsiasi domanda relativa alla privacy, contattaci all'indirizzo [hello@zenqrmenu.com](mailto:hello@zenqrmenu.com).",
    },

    terms: {
      title: "Termini di Servizio",
      updated: "Ultimo aggiornamento: Maggio 2026",
      s1T: "1. Accettazione",
      s1B: "Utilizzando ZenQR Menu accetti i presenti termini e condizioni.",
      s2T: "2. Abbonamenti",
      s2B: "I piani a pagamento si rinnovano mensilmente tramite Razorpay. Puoi annullare in qualsiasi momento dal tuo pannello di controllo.",
      s3T: "3. Utilizzo Consentito",
      s3B: "Non utilizzare il servizio per contenuti illegali né tentare di compromettere la piattaforma.",
      s4T: "4. Rimborsi",
      s4B: "Le richieste di rimborso effettuate entro 7 giorni da un addebito saranno valutate caso per caso.",
      s5T: "5. Responsabilità",
      s5B: "Il servizio è fornito 'così com'è'. Non siamo responsabili per danni indiretti.",
      s6T: "6. Contatti",
      s6B: "Per domande o chiarimenti scrivi a [hello@zenqrmenu.com](mailto:hello@zenqrmenu.com).",
    },

    refund: {
      title: "Politica di Rimborso",
      updated: "Ultimo aggiornamento: Maggio 2026",
      intro:
        "ZenQR Menu si impegna a fornire servizi affidabili di menu digitali e gestione ristoranti. Questa politica descrive le condizioni per eventuali rimborsi.",
      s1T: "1. Pagamenti degli Abbonamenti",
      s1B: "Le quote di abbonamento per i piani ZenQR Menu non sono generalmente rimborsabili una volta attivato il servizio.",
      s2T: "2. Pagamenti Duplicati",
      s2B: "Se viene effettuato un doppio addebito a causa di un errore tecnico, il pagamento duplicato sarà rimborsato dopo verifica.",
      s3T: "3. Interruzione del Servizio",
      s3B: "In caso di prolungata indisponibilità del servizio causata esclusivamente da ZenQR Menu, il cliente può richiedere una revisione per un possibile rimborso o compensazione.",
      s4T: "4. Annullamento dell'Abbonamento",
      s4B: "L'annullamento dell'abbonamento impedirà i rinnovi futuri ma non darà automaticamente diritto a un rimborso per il periodo corrente.",
      s5T: "5. Contattaci",
      s5B: "Per richieste relative ai rimborsi contattaci all'indirizzo",
    },

    contact: {
      heroT1: "Mettiti in",
      heroT2: "Contatto",
      heroSub:
        "Hai domande o desideri una dimostrazione? Siamo qui per aiutarti.",
      chatWa: "Chatta su WhatsApp",
      sendMsgBtn: "Invia Messaggio",

      methods: {
        emailT: "Email",
        emailD: "Supporto e richieste commerciali",
        waT: "WhatsApp",
        waD: "Risposte rapide",
        chatT: "Chat Live",
        chatD: "Supporto immediato",
        chatDetail: "Apri WhatsApp",
        mapT: "Indirizzo",
        mapD: "India",
        mapDetail: "Mysore",
      },

      sendT1: "Inviaci un",
      sendT2: "Messaggio",
      sendSub: "Compila il modulo e ti risponderemo il prima possibile.",
      sent: "Messaggio Inviato!",
      sentBody: "Grazie per averci contattato.",
      sendAnother: "Invia un Altro Messaggio",

      fName: "Nome *",
      fEmail: "Email *",
      fPhone: "Telefono",
      fRest: "Nome del Ristorante",
      fMsg: "Messaggio *",

      fNamePh: "Il tuo nome",
      fEmailPh: "[tu@esempio.it](mailto:tu@esempio.it)",
      fPhonePh: "+39...",
      fRestPh: "Nome del tuo ristorante",
      fMsgPh: "Descrivi la tua richiesta",

      sending: "Invio in corso...",
      sendBtn: "Invia",

      demoT1: "Prenota una",
      demoT2: "Demo Gratuita",
      demoSub: "Scopri ZenQR Menu in azione.",
      demoFeat1: "Presentazione personalizzata",
      demoFeat2: "Assistenza alla configurazione",
      demoFeat3: "Nessun impegno",
      demoFeat4: "Solo 15 minuti",
      demoBtn: "Prenota una Demo",

      whyTitle: "Perché i Ristoranti ci Scelgono",
      stat1L: "100+ Ristoranti",
      stat1S: "Si fidano di noi",
      stat2L: "<10 Minuti",
      stat2S: "Per iniziare",
      stat3L: "4.9/5",
      stat3S: "Soddisfazione clienti",
      stat4L: "99.9%",
      stat4S: "Disponibilità",

      testT1: "Scelto dai",
      testT2: "Proprietari di Ristoranti",
      testSub: "Scopri cosa dicono i nostri clienti.",

      faqT1: "Domande",
      faqT2: "Frequenti",

      mapT1: "Dove",
      mapT2: "Trovarci",
      mapSub: "Mysore, India",

      requiredFields: "Compila tutti i campi obbligatori",
      openingWa: "Apertura WhatsApp...",
      failed: "Qualcosa è andato storto.",
    },

    cancellation: {
      title: "Politica di Cancellazione",
      updated: "Ultimo aggiornamento: Maggio 2026",
      intro:
        "Questa politica spiega come annullare il tuo abbonamento ZenQR Menu e cosa accade dopo la cancellazione.",
      s1T: "1. Cancellazione dell'Abbonamento",
      s1B: "Puoi annullare il tuo abbonamento in qualsiasi momento dal pannello di controllo o contattando il nostro team di supporto.",
      s2T: "2. Effetti della Cancellazione",
      s2B: "Dopo la cancellazione:",
      s2L1: "Non verranno effettuati ulteriori addebiti.",
      s2L2: "I vantaggi dell'abbonamento rimarranno attivi fino alla fine del periodo di fatturazione corrente.",
      s2L3: "L'accesso alle funzionalità premium terminerà alla scadenza dell'abbonamento.",
      s3T: "3. Nessun Rimborso Parziale",
      s3B: "ZenQR Menu non fornisce rimborsi parziali per periodi di abbonamento non utilizzati, salvo ove richiesto dalla legge.",
      s4T: "4. Informazioni di Contatto",
      s4B: "Per assistenza relativa alla cancellazione, contattaci all'indirizzo",
    },

    menuView: {
      invalidLink: "Link Menu Non Valido",
      invalidLinkBody:
        "Questo codice QR o collegamento non contiene l'identificativo del ristorante. Scansiona un QR code valido.",
      menuNotFound: "Menu Non Trovato",
      menuLoadFail:
        "Impossibile caricare il menu. Il ristorante potrebbe non esistere oppure il collegamento non è valido.",

      tableId: "ID Tavolo",
      table: "Tavolo",
      all: "Tutti",
      noItems: "Nessun articolo disponibile in questa categoria.",

      add: "AGGIUNGI",
      viewCart: "Visualizza Carrello →",

      itemsOne: "articolo",
      itemsOther: "articoli",

      yourOrder: "Il Tuo Ordine",
      orderPlaced: "Ordine Effettuato!",
      orderPlacedSub: "Il tuo ordine è stato inviato alla cucina",

      each: "ciascuno",

      optionalDetails: "Dettagli Opzionali",
      name: "Nome",
      phone: "Telefono",

      yourName: "Il tuo nome",
      phoneNumber: "Numero di telefono",

      total: "Totale",

      placing: "Invio Ordine...",
      placeOrder: "Effettua Ordine",

      kitchenStatus: "Stato della Cucina",
      orderHash: "Ordine #",

      wantMore:
        "Vuoi ordinare altro? Aggiungi altri articoli qui sotto ed effettua un nuovo ordine in qualsiasi momento.",

      dismiss: "Chiudi",

      completedTitle: "Completato",
      completedSub:
        "Buon appetito! Puoi continuare a ordinare dal menu qui sotto.",

      cancelledTitle: "Annullato",
      cancelledSub: "Contatta il personale se hai bisogno di assistenza.",

      stReceived: "Ordine Ricevuto",
      stReceivedD: "In attesa di conferma dalla cucina",

      stConfirmed: "Confermato",
      stConfirmedD: "La cucina ha confermato il tuo ordine",

      stPreparing: "In Preparazione",
      stPreparingD: "Il tuo cibo è in fase di preparazione",

      stReady: "Pronto per la Consegna",
      stReadyD: "Il tuo ordine è in arrivo al tavolo",

      stCompleted: "Completato",
      stCompletedD: "Buon appetito! Il tavolo è pronto per il prossimo ordine",
    },
  },
};

const ru: Dict = {
  nav: {
    home: "Главная",
    features: "Функции",
    pricing: "Тарифы",
    about: "О Нас",
    contact: "Контакты",
    dashboard: "Панель",
    login: "Войти",
    logout: "Выйти",
    getStarted: "Начать Бесплатно",
    language: "Язык",
  },

  footer: {
    tagline:
      "Создавайте красивые цифровые меню с QR-кодами для вашего ресторана.",
    product: "Продукт",
    company: "Компания",
    legal: "Правовая информация",
    howItWorks: "Как Это Работает",
    whatsapp: "WhatsApp",
    privacy: "Политика Конфиденциальности",
    terms: "Условия Использования",
    refund: "Политика Возврата",
    cancellation: "Политика Отмены",
    help: "Помощь",
    rights: "Все права защищены.",
  },

  landing: {
    heroTitle1: "Цифровые Меню,",
    heroTitle2: "Сделанные Просто",
    heroSub:
      "Создавайте красивые QR-меню для вашего ресторана за считанные минуты. Откажитесь от бумажных меню, сократите расходы на печать и обновляйте меню в любое время.",
    ctaPrimary: "Начать Бесплатно",
    ctaSecondary: "Посмотреть Как Это Работает",
    noCard: "Без банковской карты • Бесплатный тариф навсегда",

    featuresTitle1: "Всё Необходимое Для",
    featuresTitle2: "Перехода в Цифровой Формат",
    featuresSub:
      "Мощные инструменты для создания, управления и публикации меню вашего ресторана.",

    stepsTitle1: "Начните Всего за",
    stepsTitle2: "3 Простых Шага",
    stepsSub:
      "От регистрации до публикации цифрового меню менее чем за 10 минут.",

    pricingTitle1: "Простые",
    pricingTitle2: "И Прозрачные Тарифы",
    pricingSub:
      "Начните бесплатно и переходите на более высокий тариф по мере роста бизнеса.",

    popular: "Самый Популярный",

    ctaTitle: "Готовы Модернизировать Своё Меню?",
    ctaSub:
      "Присоединяйтесь к сотням ресторанов, которые уже используют Zen Menu для улучшения обслуживания своих гостей.",
  },

  auth: {
    login: "Войти",
    loggingIn: "Выполняется вход...",
    signup: "Регистрация",
    createAccount: "Создать Аккаунт",
    creating: "Создание аккаунта...",
    usernameOrEmail: "Имя пользователя или Email",
    username: "Имя пользователя",
    email: "Email",
    password: "Пароль",
    confirmPassword: "Подтвердите Пароль",
    or: "или",
    forgot: "Забыли пароль?",
    noAccount: "Нет аккаунта?",
    haveAccount: "Уже есть аккаунт?",
    signupLink: "Зарегистрироваться",
    loginLink: "Войти",
    welcomeBack: "С Возвращением!",
    loginFailed: "Ошибка Входа",

    checkEmail: "Проверьте Электронную Почту",
    checkEmailSub:
      "Перейдите по ссылке в письме, чтобы подтвердить свою учётную запись.",

    sentTo: "Мы отправили ссылку для подтверждения на",

    goToLogin: "Перейти ко Входу",

    resend: "Отправить Письмо Повторно",
    resending: "Повторная отправка...",

    resentSpam:
      "Не получили письмо? Проверьте папку «Спам» или отправьте письмо повторно.",

    emailVerified: "Email Подтверждён!",
    emailVerifiedSub: "Ваш адрес электронной почты успешно подтверждён.",

    continueLogin: "Продолжить Вход",
  },

  menu: {
    loading: "Загрузка меню...",
    empty: "Нет доступных блюд.",
    addToCart: "Добавить в корзину",
    viewCart: "Просмотреть корзину",
  },

  common: {
    error: "Ошибка",
    serverError: "Не удалось подключиться к серверу.",
  },

  dashboard: {
  sidebar: {
    manageMenu: "Управление меню",
    viewOrders: "Просмотр заказов",
    generateQR: "Создать QR-код",
    restaurant: "Ресторан",
    analytics: "Аналитика",
  },

  manageMenu: {
    title: "Управление меню",
    createWithAI: "Создать меню с помощью ИИ",
    category: "Категория",
    item: "Блюдо",
    items: "блюда",
    addCategory: "Добавить категорию",
    addItem: "Добавить блюдо",
    editCategory: "Изменить категорию",
    editItem: "Изменить блюдо",
    deleteCategory: "Удалить категорию",
    deleteItem: "Удалить блюдо",
    noItems: "Нет доступных блюд",
    searchPlaceholder: "Поиск по меню...",
  },

  orders: {
    title: "Просмотр заказов",
    allOrders: "Все заказы",
    newOrder: "Новый заказ",
    confirmed: "Подтвержден",
    preparing: "Готовится",
    ready: "Готов",
    completed: "Выполнен",
    cancelled: "Отменен",
    pending: "В ожидании",
    table: "Стол",
    order: "Заказ",
    customer: "Клиент",
    total: "Итого",
    status: "Статус",
    time: "Время",
    refresh: "Обновить",
    markReady: "Отметить как готовый",
    markCompleted: "Отметить как выполненный",
  },

  qr: {
    title: "Создание QR-кодов",
    chooseStyle: "Выберите стиль QR-кода",
    preview: "Предпросмотр",
    addTable: "Добавить стол",
    table: "Стол",
    scanToView: "Отсканируйте, чтобы открыть меню",
    minimal: "Минималистичный",
    dark: "Темный",
    cool: "Современный",
    vibrant: "Яркий",
    download: "Скачать",
    delete: "Удалить",
  },

  restaurant: {
    title: "Настройки ресторана",
    coverPhoto: "Обложка",
    logo: "Логотип ресторана",
    uploadLogo: "Нажмите, чтобы загрузить логотип (рекомендуется квадратный формат)",
    restaurantName: "Название ресторана",
    cuisineType: "Тип кухни",
    address: "Адрес",
    description: "Описание",
    phone: "Номер телефона",
    email: "Электронная почта",
    website: "Веб-сайт",
    openingHours: "Часы работы",
    save: "Сохранить изменения",
    saving: "Сохранение...",
  },

  analytics: {
    title: "Аналитика",
    totalOrders: "Всего заказов",
    revenue: "Доход",
    pending: "В ожидании",
    completed: "Выполнено",
    cancelled: "Отменено",
    menuItems: "Пункты меню",
    categories: "Категории",
    tables: "Столы",
    orders: "Заказы",
    topOrdered: "Самые популярные блюда",
    orderStatus: "Статус заказов",
    today: "Сегодня",
    days7: "7 дней",
    days30: "30 дней",
    days90: "90 дней",
    year: "1 год",
  },

  common: {
    add: "Добавить",
    edit: "Изменить",
    delete: "Удалить",
    save: "Сохранить",
    cancel: "Отмена",
    close: "Закрыть",
    preview: "Предпросмотр",
    search: "Поиск",
    loading: "Загрузка...",
    yes: "Да",
    no: "Нет",
    confirm: "Подтвердить",
    back: "Назад",
    next: "Далее",
  },
},
  

  pages: {
    about: {
      title1: "О Нас",
      title2: "ZenQR Menu",
      hero: "Наша миссия — модернизировать способ представления меню в ресторанах.",
      storyTitle: "Наша История",
      storyBody:
        "ZenQR Menu был создан для решения простой проблемы: бумажные меню дорогие и неудобны в обновлении.",
      believeTitle: "Во Что Мы Верим",
      believeBody: "Лучшие технологии работают незаметно для пользователя.",
      cta: "Начать Бесплатно",
    },

    features: {
      title1: "Всё, что нужно вашему",
      title2: "Ресторану",
      sub: "Полноценная платформа цифрового меню с QR-кодами.",
      items: {
        qr: {
          t: "Персональные QR-коды",
          d: "Создавайте QR-коды для каждого стола.",
        },
        menuMgmt: {
          t: "Управление Меню",
          d: "Обновляйте блюда и цены в реальном времени.",
        },
        mobile: { t: "Мобильные Меню", d: "Идеально для смартфонов." },
        analytics: {
          t: "Аналитика",
          d: "Отслеживайте просмотры и сканирования.",
        },
        brand: {
          t: "Брендирование",
          d: "Настройте цвета и логотип ресторана.",
        },
        secure: { t: "Безопасность", d: "Надёжный хостинг и резервные копии." },
        instant: {
          t: "Мгновенные Обновления",
          d: "Изменения отображаются сразу.",
        },
        kitchen: {
          t: "Работа Кухни",
          d: "Контроль заказов в реальном времени.",
        },
        tracking: {
          t: "Отслеживание Заказов",
          d: "Гости видят статус заказа.",
        },
        multi: { t: "Многоязычные Меню", d: "Поддержка нескольких языков." },
        payments: {
          t: "Онлайн Платежи",
          d: "Безопасная оплата через Razorpay.",
        },
        support: {
          t: "Бесплатная Поддержка",
          d: "Помощь в настройке и обслуживании.",
        },
      },
    },

    pricing: {
      title1: "Простые",
      title2: "Прозрачные Цены",
      sub: "Начните бесплатно и расширяйтесь по мере роста бизнеса.",
      secured: "🔒 Безопасные платежи",
      processing: "Обработка...",
      activePlan: "✓ Активный План",
      currentHigher: "Текущий план выше",
      startFree: "Начать Бесплатно",
      contactUs: "Связаться",
      upgrade: "Обновить",
      subscribe: "Подписаться",
      subscribeNow: "Подписаться Сейчас",
      currentPlan: "Текущий План",
      mostPopular: "Самый Популярный",
      upTo: "До",
      tables: "столов",
    },

    contact: {
      heroT1: "Свяжитесь",
      heroT2: "С Нами",
      heroSub:
        "Есть вопросы или хотите увидеть демонстрацию? Мы готовы помочь.",
      chatWa: "Написать в WhatsApp",
      sendMsgBtn: "Отправить Сообщение",

      methods: {
        emailT: "Электронная Почта",
        emailD: "Поддержка и коммерческие вопросы",
        waT: "WhatsApp",
        waD: "Быстрые ответы",
        chatT: "Онлайн-Чат",
        chatD: "Мгновенная поддержка",
        chatDetail: "Открыть WhatsApp",
        mapT: "Адрес",
        mapD: "Индия",
        mapDetail: "Майсур",
      },

      sendT1: "Отправьте",
      sendT2: "Сообщение",
      sendSub: "Заполните форму, и мы свяжемся с вами как можно скорее.",
      sent: "Сообщение Отправлено!",
      sentBody: "Спасибо за обращение.",
      sendAnother: "Отправить Ещё Одно Сообщение",

      fName: "Имя *",
      fEmail: "Email *",
      fPhone: "Телефон",
      fRest: "Название Ресторана",
      fMsg: "Сообщение *",

      fNamePh: "Ваше имя",
      fEmailPh: "[you@example.com](mailto:you@example.com)",
      fPhonePh: "+7...",
      fRestPh: "Название ресторана",
      fMsgPh: "Опишите ваш запрос",

      sending: "Отправка...",
      sendBtn: "Отправить",

      demoT1: "Записаться на",
      demoT2: "Бесплатную Демонстрацию",
      demoSub: "Посмотрите ZenQR Menu в действии.",
      demoFeat1: "Персональная презентация",
      demoFeat2: "Помощь с настройкой",
      demoFeat3: "Без обязательств",
      demoFeat4: "Всего 15 минут",
      demoBtn: "Записаться на Демонстрацию",

      whyTitle: "Почему Рестораны Выбирают Нас",
      stat1L: "100+ Ресторанов",
      stat1S: "Доверяют нам",
      stat2L: "<10 Минут",
      stat2S: "Для запуска",
      stat3L: "4.9/5",
      stat3S: "Удовлетворённость клиентов",
      stat4L: "99.9%",
      stat4S: "Доступность",

      testT1: "Нам Доверяют",
      testT2: "Владельцы Ресторанов",
      testSub: "Узнайте, что говорят наши клиенты.",

      faqT1: "Часто",
      faqT2: "Задаваемые Вопросы",

      mapT1: "Где Мы",
      mapT2: "Находимся",
      mapSub: "Майсур, Индия",

      requiredFields: "Пожалуйста, заполните все обязательные поля",
      openingWa: "Открытие WhatsApp...",
      failed: "Что-то пошло не так.",
    },

    privacy: {
      title: "Политика Конфиденциальности",
      updated: "Последнее обновление: Май 2026",
      s1T: "Собираемая Информация",
      s1B: "Мы собираем данные учётной записи и информацию меню, предоставленную пользователем.",
      s2T: "Использование Данных",
      s2B: "Мы используем данные для предоставления, поддержки и улучшения наших услуг.",
      s3T: "Передача Данных",
      s3B: "Мы никогда не продаём ваши персональные данные третьим лицам.",
      s4T: "Ваши Права",
      s4B: "Вы можете запросить экспорт или удаление ваших данных в любое время.",
      s5T: "Контакты",
      s5B: "По вопросам конфиденциальности пишите на [hello@zenqrmenu.com](mailto:hello@zenqrmenu.com).",
    },

    terms: {
      title: "Условия Использования",
      updated: "Последнее обновление: Май 2026",
      s1T: "1. Принятие Условий",
      s1B: "Используя ZenQR Menu, вы соглашаетесь с настоящими условиями.",
      s2T: "2. Подписки",
      s2B: "Платные тарифы продлеваются ежемесячно через Razorpay. Вы можете отменить подписку в любое время через панель управления.",
      s3T: "3. Допустимое Использование",
      s3B: "Не используйте сервис для незаконного контента и не пытайтесь нарушить работу платформы.",
      s4T: "4. Возврат Средств",
      s4B: "Запросы на возврат средств в течение 7 дней после списания рассматриваются индивидуально.",
      s5T: "5. Ответственность",
      s5B: "Сервис предоставляется «как есть». Мы не несём ответственности за косвенный ущерб.",
      s6T: "6. Контакты",
      s6B: "По всем вопросам пишите на [hello@zenqrmenu.com](mailto:hello@zenqrmenu.com).",
    },

    refund: {
      title: "Политика Возврата Средств",
      updated: "Последнее обновление: Май 2026",
      intro:
        "ZenQR Menu стремится предоставлять надёжные услуги цифрового меню и управления рестораном.",
      s1T: "1. Оплата Подписки",
      s1B: "Платежи за подписку обычно не подлежат возврату после активации услуги.",
      s2T: "2. Двойные Платежи",
      s2B: "Если произошло двойное списание по технической ошибке, лишняя сумма будет возвращена после проверки.",
      s3T: "3. Недоступность Сервиса",
      s3B: "В случае длительной недоступности сервиса по вине ZenQR Menu вы можете запросить рассмотрение вопроса о компенсации или возврате средств.",
      s4T: "4. Отмена Подписки",
      s4B: "Отмена подписки предотвращает будущие продления, но не гарантирует возврат средств за текущий период.",
      s5T: "5. Свяжитесь с Нами",
      s5B: "По вопросам возврата средств обращайтесь по адресу",
    },

    cancellation: {
      title: "Политика Отмены Подписки",
      updated: "Последнее обновление: Май 2026",
      intro:
        "Данная политика объясняет, как отменить подписку ZenQR Menu и что произойдёт после отмены.",
      s1T: "1. Отмена Подписки",
      s1B: "Вы можете отменить подписку в любое время через панель управления или обратившись в службу поддержки.",
      s2T: "2. Последствия Отмены",
      s2B: "После отмены:",
      s2L1: "Будущие списания производиться не будут.",
      s2L2: "Преимущества подписки сохраняются до окончания текущего расчётного периода.",
      s2L3: "Доступ к премиум-функциям закончится после завершения подписки.",
      s3T: "3. Частичный Возврат Не Предоставляется",
      s3B: "ZenQR Menu не предоставляет частичный возврат средств за неиспользованный период подписки, если это не требуется законом.",
      s4T: "4. Контактная Информация",
      s4B: "Для помощи с отменой подписки обращайтесь по адресу",
    },

    menuView: {
      invalidLink: "Недействительная Ссылка Меню",
      invalidLinkBody:
        "Этот QR-код или ссылка не содержит идентификатор ресторана. Пожалуйста, используйте действительный QR-код.",
      menuNotFound: "Меню Не Найдено",
      menuLoadFail:
        "Не удалось загрузить меню. Возможно, ресторан не существует или ссылка недействительна.",

      tableId: "ID Стола",
      table: "Стол",
      all: "Все",
      noItems: "В данной категории нет блюд.",

      add: "ДОБАВИТЬ",
      viewCart: "Открыть Корзину →",

      itemsOne: "товар",
      itemsOther: "товаров",

      yourOrder: "Ваш Заказ",
      orderPlaced: "Заказ Оформлен!",
      orderPlacedSub: "Ваш заказ отправлен на кухню",

      each: "за единицу",

      optionalDetails: "Дополнительная Информация",
      name: "Имя",
      phone: "Телефон",

      yourName: "Ваше имя",
      phoneNumber: "Номер телефона",

      total: "Итого",

      placing: "Оформление Заказа...",
      placeOrder: "Оформить Заказ",

      kitchenStatus: "Статус Кухни",
      orderHash: "Заказ #",

      wantMore:
        "Хотите заказать ещё? Добавьте блюда ниже и оформите новый заказ в любое время.",

      dismiss: "Закрыть",

      completedTitle: "Завершён",
      completedSub:
        "Приятного аппетита! Вы можете продолжать заказывать блюда из меню ниже.",

      cancelledTitle: "Отменён",
      cancelledSub:
        "Пожалуйста, обратитесь к персоналу, если вам нужна помощь.",

      stReceived: "Заказ Получен",
      stReceivedD: "Ожидается подтверждение кухни",

      stConfirmed: "Подтверждён",
      stConfirmedD: "Кухня подтвердила ваш заказ",

      stPreparing: "Готовится",
      stPreparingD: "Ваше блюдо готовится",

      stReady: "Готов к Доставке",
      stReadyD: "Ваш заказ направляется к вашему столу",

      stCompleted: "Завершён",
      stCompletedD: "Приятного аппетита! Стол готов к следующему заказу",
    },
  },
};

const pt: Dict = {
  nav: {
    home: "Início",
    features: "Recursos",
    pricing: "Preços",
    about: "Sobre",
    contact: "Contato",
    dashboard: "Painel",
    login: "Entrar",
    logout: "Sair",
    getStarted: "Começar Gratuitamente",
    language: "Idioma",
  },

  footer: {
    tagline:
      "Crie lindos cardápios digitais com QR Codes para seu restaurante.",
    product: "Produto",
    company: "Empresa",
    legal: "Legal",
    howItWorks: "Como Funciona",
    whatsapp: "WhatsApp",
    privacy: "Política de Privacidade",
    terms: "Termos de Serviço",
    refund: "Política de Reembolso",
    cancellation: "Política de Cancelamento",
    help: "Ajuda",
    rights: "Todos os direitos reservados.",
  },

  landing: {
    heroTitle1: "Menus Digitais,",
    heroTitle2: "Feitos Simples",
    heroSub:
      "Crie lindos menus com QR Code para o seu restaurante em minutos. Elimine o contacto físico, reduza os custos de impressão e atualize o menu a qualquer momento.",
    ctaPrimary: "Começar Gratuitamente",
    ctaSecondary: "Ver Como Funciona",
    noCard: "Sem cartão de crédito • Plano gratuito para sempre",

    featuresTitle1: "Tudo o que Precisa para se Tornar",
    featuresTitle2: "Digital",
    featuresSub:
      "Ferramentas poderosas para criar, gerir e partilhar o menu do seu restaurante.",

    stepsTitle1: "Comece em",
    stepsTitle2: "3 Passos Simples",
    stepsSub: "Do registo à publicação do menu digital em menos de 10 minutos.",

    pricingTitle1: "Preços",
    pricingTitle2: "Simples e Transparentes",
    pricingSub:
      "Comece gratuitamente e atualize o plano à medida que o seu negócio cresce.",

    popular: "Mais Popular",

    ctaTitle: "Pronto para Modernizar o Seu Menu?",
    ctaSub:
      "Junte-se a centenas de restaurantes que já utilizam o Zen Menu para oferecer uma melhor experiência aos seus clientes.",
  },

  auth: {
    login: "Entrar",
    loggingIn: "A entrar...",
    signup: "Registar-se",
    createAccount: "Criar Conta",
    creating: "A criar...",
    usernameOrEmail: "Nome de utilizador ou Email",
    username: "Nome de utilizador",
    email: "Email",
    password: "Palavra-passe",
    confirmPassword: "Confirmar Palavra-passe",
    or: "ou",
    forgot: "Esqueceu-se da palavra-passe?",
    noAccount: "Não tem uma conta?",
    haveAccount: "Já tem uma conta?",
    signupLink: "Registar-se",
    loginLink: "Entrar",
    welcomeBack: "Bem-vindo de volta!",
    loginFailed: "Falha no Login",
    checkEmail: "Verifique o seu Email",
    checkEmailSub:
      "Clique no link enviado por email para verificar a sua conta.",
    sentTo: "Enviámos um link de verificação para",
    goToLogin: "Ir para Login",
    resend: "Reenviar Email",
    resending: "A reenviar...",
    resentSpam:
      "Não recebeu o email? Verifique a pasta de spam ou tente novamente.",
    emailVerified: "Email Verificado!",
    emailVerifiedSub: "O seu email foi verificado com sucesso.",
    continueLogin: "Continuar para Login",
  },

  menu: {
    loading: "Carregando cardápio...",
    empty: "Nenhum item disponível.",
    addToCart: "Adicionar ao carrinho",
    viewCart: "Ver carrinho",
  },

  common: {
    error: "Erro",
    serverError: "Não foi possível conectar ao servidor.",
  },

  dashboard: {
  sidebar: {
    manageMenu: "Gerenciar Menu",
    viewOrders: "Ver Pedidos",
    generateQR: "Gerar QR",
    restaurant: "Restaurante",
    analytics: "Análises",
  },

  manageMenu: {
    title: "Gerenciar Menu",
    createWithAI: "Criar Menu com IA",
    category: "Categoria",
    item: "Item",
    items: "itens",
    addCategory: "Adicionar Categoria",
    addItem: "Adicionar Item",
    editCategory: "Editar Categoria",
    editItem: "Editar Item",
    deleteCategory: "Excluir Categoria",
    deleteItem: "Excluir Item",
    noItems: "Nenhum item disponível",
    searchPlaceholder: "Pesquisar no menu...",
  },

  orders: {
    title: "Ver Pedidos",
    allOrders: "Todos os Pedidos",
    newOrder: "Novo Pedido",
    confirmed: "Confirmado",
    preparing: "Em Preparo",
    ready: "Pronto",
    completed: "Concluído",
    cancelled: "Cancelado",
    pending: "Pendente",
    table: "Mesa",
    order: "Pedido",
    customer: "Cliente",
    total: "Total",
    status: "Status",
    time: "Horário",
    refresh: "Atualizar",
    markReady: "Marcar como Pronto",
    markCompleted: "Marcar como Concluído",
  },

  qr: {
    title: "Gerar Códigos QR",
    chooseStyle: "Escolha o Estilo do QR",
    preview: "Visualizar",
    addTable: "Adicionar Mesa",
    table: "Mesa",
    scanToView: "Escaneie para ver o menu",
    minimal: "Minimalista",
    dark: "Escuro",
    cool: "Moderno",
    vibrant: "Vibrante",
    download: "Baixar",
    delete: "Excluir",
  },

  restaurant: {
    title: "Configurações do Restaurante",
    coverPhoto: "Foto de Capa",
    logo: "Logo do Restaurante",
    uploadLogo: "Clique para enviar o logotipo (formato quadrado recomendado)",
    restaurantName: "Nome do Restaurante",
    cuisineType: "Tipo de Cozinha",
    address: "Endereço",
    description: "Descrição",
    phone: "Número de Telefone",
    email: "E-mail",
    website: "Site",
    openingHours: "Horário de Funcionamento",
    save: "Salvar Alterações",
    saving: "Salvando...",
  },

  analytics: {
    title: "Análises",
    totalOrders: "Total de Pedidos",
    revenue: "Receita",
    pending: "Pendentes",
    completed: "Concluídos",
    cancelled: "Cancelados",
    menuItems: "Itens do Menu",
    categories: "Categorias",
    tables: "Mesas",
    orders: "Pedidos",
    topOrdered: "Itens Mais Pedidos",
    orderStatus: "Status dos Pedidos",
    today: "Hoje",
    days7: "7 Dias",
    days30: "30 Dias",
    days90: "90 Dias",
    year: "1 Ano",
  },

  common: {
    add: "Adicionar",
    edit: "Editar",
    delete: "Excluir",
    save: "Salvar",
    cancel: "Cancelar",
    close: "Fechar",
    preview: "Visualizar",
    search: "Pesquisar",
    loading: "Carregando...",
    yes: "Sim",
    no: "Não",
    confirm: "Confirmar",
    back: "Voltar",
    next: "Próximo",
  },
},
  

  pages: {
    about: {
      title1: "Sobre",
      title2: "ZenQR Menu",
      hero: "A nossa missão é modernizar a forma como os restaurantes apresentam os seus menus, tornando a experiência mais rápida, moderna e sem contacto.",
      storyTitle: "A Nossa História",
      storyBody:
        "O ZenQR Menu foi criado para resolver um problema simples: os menus impressos são caros, difíceis de atualizar e pouco higiénicos.",
      believeTitle: "No Que Acreditamos",
      believeBody:
        "A melhor tecnologia é aquela que funciona sem esforço. Os clientes digitalizam, navegam e fazem pedidos sem aplicações ou complicações.",
      cta: "Comece Gratuitamente Hoje",
    },

    features: {
      title1: "Tudo o que o Seu",
      title2: "Restaurante Precisa",
      sub: "Uma plataforma completa de menus digitais, desde QR Codes até análises avançadas.",
      items: {
        qr: {
          t: "QR Codes Personalizados",
          d: "Crie QR Codes para cada mesa ou localização.",
        },
        menuMgmt: {
          t: "Gestão de Menus",
          d: "Atualize categorias, pratos e preços em tempo real.",
        },
        mobile: {
          t: "Menus Mobile",
          d: "Perfeitamente adaptados para smartphones.",
        },
        analytics: {
          t: "Análises",
          d: "Acompanhe visualizações e digitalizações.",
        },
        brand: {
          t: "Personalização da Marca",
          d: "Utilize as cores e logótipo do seu restaurante.",
        },
        secure: {
          t: "Seguro e Fiável",
          d: "Hospedagem profissional com cópias de segurança.",
        },
        instant: {
          t: "Atualizações Instantâneas",
          d: "As alterações aparecem imediatamente.",
        },
        kitchen: {
          t: "Fluxo da Cozinha",
          d: "Gestão de pedidos em tempo real.",
        },
        tracking: {
          t: "Rastreamento de Pedidos",
          d: "Os clientes acompanham os pedidos ao vivo.",
        },
        multi: { t: "Menus Multilíngues", d: "Suporte para vários idiomas." },
        payments: {
          t: "Pagamentos Integrados",
          d: "Pagamentos online seguros.",
        },
        support: {
          t: "Suporte Gratuito",
          d: "Ajuda na configuração e suporte contínuo.",
        },
      },
    },

    pricing: {
      title1: "Preços",
      title2: "Simples e Transparentes",
      sub: "Comece gratuitamente e atualize quando necessário.",
      secured:
        "🔒 Pagamentos protegidos pelo Razorpay • Sem custos ocultos • Cancele quando quiser",
      processing: "A processar...",
      activePlan: "✓ Plano Ativo",
      currentHigher: "O plano atual é superior",
      startFree: "Começar Gratuitamente",
      contactUs: "Contacte-nos",
      upgrade: "Atualizar",
      subscribe: "Subscrever",
      subscribeNow: "Subscrever Agora",
      currentPlan: "Plano Atual",
      mostPopular: "Mais Popular",
      upTo: "Até",
      tables: "mesas",
    },

    contact: {
      heroT1: "Entre em",
      heroT2: "Contacto",
      heroSub:
        "Tem dúvidas ou gostaria de uma demonstração? Estamos aqui para ajudar.",
      chatWa: "Conversar no WhatsApp",
      sendMsgBtn: "Enviar Mensagem",

      methods: {
        emailT: "Email",
        emailD: "Suporte e questões comerciais",
        waT: "WhatsApp",
        waD: "Respostas rápidas",
        chatT: "Chat ao Vivo",
        chatD: "Suporte instantâneo",
        chatDetail: "Abrir WhatsApp",
        mapT: "Morada",
        mapD: "Índia",
        mapDetail: "Mysore",
      },

      sendT1: "Envie-nos uma",
      sendT2: "Mensagem",
      sendSub:
        "Preencha o formulário e responderemos o mais rapidamente possível.",
      sent: "Mensagem Enviada!",
      sentBody: "Obrigado por entrar em contacto connosco.",
      sendAnother: "Enviar Outra Mensagem",

      fName: "Nome *",
      fEmail: "Email *",
      fPhone: "Telefone",
      fRest: "Nome do Restaurante",
      fMsg: "Mensagem *",

      fNamePh: "O seu nome",
      fEmailPh: "[voce@exemplo.pt](mailto:voce@exemplo.pt)",
      fPhonePh: "+351...",
      fRestPh: "Nome do seu restaurante",
      fMsgPh: "Descreva a sua necessidade",

      sending: "A enviar...",
      sendBtn: "Enviar",

      demoT1: "Agendar uma",
      demoT2: "Demonstração Gratuita",
      demoSub: "Veja o ZenQR Menu em ação.",
      demoFeat1: "Apresentação personalizada",
      demoFeat2: "Ajuda na configuração",
      demoFeat3: "Sem compromisso",
      demoFeat4: "Apenas 15 minutos",
      demoBtn: "Agendar Demonstração",

      whyTitle: "Porque os Restaurantes nos Escolhem",
      stat1L: "100+ Restaurantes",
      stat1S: "Confiam em nós",
      stat2L: "<10 Minutos",
      stat2S: "Para começar",
      stat3L: "4.9/5",
      stat3S: "Satisfação dos clientes",
      stat4L: "99.9%",
      stat4S: "Disponibilidade",

      testT1: "Aprovado por",
      testT2: "Proprietários de Restaurantes",
      testSub: "Veja o que dizem os nossos clientes.",

      faqT1: "Perguntas",
      faqT2: "Frequentes",

      mapT1: "Onde",
      mapT2: "Estamos",
      mapSub: "Mysore, Índia",

      requiredFields: "Preencha todos os campos obrigatórios",
      openingWa: "A abrir WhatsApp...",
      failed: "Algo correu mal.",
    },

    privacy: {
      title: "Política de Privacidade",
      updated: "Última atualização: Maio de 2026",
      s1T: "Informações Recolhidas",
      s1B: "Recolhemos informações da conta e dados do menu fornecidos por si.",
      s2T: "Utilização dos Dados",
      s2B: "Utilizamos os dados para fornecer, manter e melhorar os nossos serviços.",
      s3T: "Partilha de Dados",
      s3B: "Nunca vendemos os seus dados pessoais a terceiros.",
      s4T: "Os Seus Direitos",
      s4B: "Pode solicitar a exportação ou eliminação dos seus dados a qualquer momento.",
      s5T: "Contacto",
      s5B: "Para questões relacionadas com privacidade, contacte-nos através de [hello@zenqrmenu.com](mailto:hello@zenqrmenu.com).",
    },

    terms: {
      title: "Termos de Serviço",
      updated: "Última atualização: Maio de 2026",
      s1T: "1. Aceitação",
      s1B: "Ao utilizar o ZenQR Menu, concorda com estes termos.",
      s2T: "2. Subscrições",
      s2B: "Os planos pagos renovam-se mensalmente através do Razorpay. Pode cancelar a qualquer momento através do painel de controlo.",
      s3T: "3. Utilização Aceitável",
      s3B: "Não utilize o serviço para conteúdos ilegais nem tente comprometer a plataforma.",
      s4T: "4. Reembolsos",
      s4B: "Os pedidos de reembolso efetuados até 7 dias após uma cobrança serão analisados caso a caso.",
      s5T: "5. Responsabilidade",
      s5B: "O serviço é fornecido 'tal como está'. Não nos responsabilizamos por danos indiretos.",
      s6T: "6. Contacto",
      s6B: "Para dúvidas, envie um email para [hello@zenqrmenu.com](mailto:hello@zenqrmenu.com).",
    },

    refund: {
      title: "Política de Reembolso",
      updated: "Última atualização: Maio de 2026",
      intro:
        "No ZenQR Menu esforçamo-nos por fornecer serviços fiáveis de menus digitais e gestão de restaurantes.",
      s1T: "1. Pagamentos de Subscrição",
      s1B: "As taxas pagas pelos planos ZenQR Menu normalmente não são reembolsáveis após a ativação.",
      s2T: "2. Pagamentos Duplicados",
      s2B: "Se ocorrer uma cobrança duplicada devido a erro técnico, o valor será reembolsado após verificação.",
      s3T: "3. Indisponibilidade do Serviço",
      s3B: "Em caso de indisponibilidade prolongada causada exclusivamente pelo ZenQR Menu, poderá solicitar análise para eventual compensação ou reembolso.",
      s4T: "4. Cancelamento da Subscrição",
      s4B: "O cancelamento impede futuras renovações, mas não gera automaticamente reembolso do período atual.",
      s5T: "5. Contacte-nos",
      s5B: "Para questões relacionadas com reembolsos contacte-nos através de",
    },

    cancellation: {
      title: "Política de Cancelamento",
      updated: "Última atualização: Maio de 2026",
      intro:
        "Esta política explica como cancelar a sua subscrição ZenQR Menu e o que acontece após o cancelamento.",
      s1T: "1. Cancelamento da Subscrição",
      s1B: "Pode cancelar a sua subscrição a qualquer momento através do painel ou contactando o suporte.",
      s2T: "2. Efeitos do Cancelamento",
      s2B: "Após o cancelamento:",
      s2L1: "Não ocorrerão futuras cobranças.",
      s2L2: "Os benefícios permanecem ativos até ao final do ciclo de faturação atual.",
      s2L3: "O acesso às funcionalidades premium termina após o fim da subscrição.",
      s3T: "3. Sem Reembolsos Parciais",
      s3B: "O ZenQR Menu não oferece reembolsos parciais por períodos não utilizados, salvo quando exigido por lei.",
      s4T: "4. Informações de Contacto",
      s4B: "Para assistência relacionada com cancelamentos contacte-nos através de",
    },

    menuView: {
      invalidLink: "Link de Menu Inválido",
      invalidLinkBody:
        "Este QR Code ou link não contém o identificador do restaurante. Digitalize um QR Code válido.",
      menuNotFound: "Menu Não Encontrado",
      menuLoadFail:
        "Não foi possível carregar o menu. O restaurante pode não existir ou o link ser inválido.",

      tableId: "ID da Mesa",
      table: "Mesa",
      all: "Todos",
      noItems: "Não existem itens nesta categoria.",

      add: "ADICIONAR",
      viewCart: "Ver Carrinho →",

      itemsOne: "item",
      itemsOther: "itens",

      yourOrder: "O Seu Pedido",
      orderPlaced: "Pedido Efetuado!",
      orderPlacedSub: "O seu pedido foi enviado para a cozinha",

      each: "cada",

      optionalDetails: "Detalhes Opcionais",
      name: "Nome",
      phone: "Telefone",

      yourName: "O seu nome",
      phoneNumber: "Número de telefone",

      total: "Total",

      placing: "A Efetuar Pedido...",
      placeOrder: "Efetuar Pedido",

      kitchenStatus: "Estado da Cozinha",
      orderHash: "Pedido #",

      wantMore:
        "Deseja mais? Adicione itens abaixo e faça outro pedido a qualquer momento.",

      dismiss: "Fechar",

      completedTitle: "Concluído",
      completedSub:
        "Bom apetite! Pode continuar a fazer pedidos a partir do menu abaixo.",

      cancelledTitle: "Cancelado",
      cancelledSub: "Fale com um funcionário caso necessite de ajuda.",

      stReceived: "Pedido Recebido",
      stReceivedD: "A aguardar confirmação da cozinha",

      stConfirmed: "Confirmado",
      stConfirmedD: "A cozinha confirmou o seu pedido",

      stPreparing: "Em Preparação",
      stPreparingD: "A sua refeição está a ser preparada",

      stReady: "Pronto para Entrega",
      stReadyD: "A sua refeição está a caminho da mesa",

      stCompleted: "Concluído",
      stCompletedD: "Bom apetite! A mesa está pronta para o próximo pedido",
    },
  },
};

const tr: Dict = {
  nav: {
    home: "Ana Sayfa",
    features: "Özellikler",
    pricing: "Fiyatlandırma",
    about: "Hakkımızda",
    contact: "İletişim",
    dashboard: "Kontrol Paneli",
    login: "Giriş Yap",
    logout: "Çıkış Yap",
    getStarted: "Ücretsiz Başlayın",
    language: "Dil",
  },

  footer: {
    tagline:
      "Restoranınız için QR kodlu şık dijital menüler oluşturun. Temassız hizmet sunun, maliyetleri azaltın ve müşterilerinizi memnun edin.",
    product: "Ürün",
    company: "Şirket",
    legal: "Yasal",
    howItWorks: "Nasıl Çalışır",
    whatsapp: "WhatsApp",
    privacy: "Gizlilik Politikası",
    terms: "Hizmet Şartları",
    refund: "İade Politikası",
    cancellation: "İptal Politikası",
    help: "Yardım",
    rights: "Tüm hakları saklıdır.",
  },

  landing: {
    heroTitle1: "Dijital Menüler,",
    heroTitle2: "Kolaylaştırıldı",
    heroSub:
      "Dakikalar içinde restoranınız için harika QR menüler oluşturun. Temassız hizmet sunun, baskı maliyetlerini azaltın ve menünüzü istediğiniz zaman güncelleyin.",

    ctaPrimary: "Ücretsiz Başlayın",
    ctaSecondary: "Nasıl Çalıştığını Görün",

    noCard: "Kredi kartı gerekmez • Sonsuza kadar ücretsiz plan",

    featuresTitle1: "Dijitalleşmek İçin",
    featuresTitle2: "İhtiyacınız Olan Her Şey",
    featuresSub:
      "Restoran menünüzü kolayca oluşturmak, yönetmek ve paylaşmak için güçlü araçlar.",

    stepsTitle1: "Başlayın",
    stepsTitle2: "3 Kolay Adımda",
    stepsSub:
      "Kayıttan dijital menü yayınlamaya kadar 10 dakikadan kısa sürede.",

    pricingTitle1: "Basit",
    pricingTitle2: "Şeffaf Fiyatlandırma",
    pricingSub: "Ücretsiz başlayın ve işletmeniz büyüdükçe yükseltin.",

    popular: "En Popüler",

    ctaTitle: "Menünüzü Modernleştirmeye Hazır mısınız?",
    ctaSub:
      "Müşterilerine daha iyi bir deneyim sunmak için Zen Menu kullanan yüzlerce restorana katılın.",
  },

  auth: {
    login: "Giriş Yap",
    loggingIn: "Giriş Yapılıyor...",
    signup: "Kayıt Ol",
    createAccount: "Hesap Oluştur",
    creating: "Oluşturuluyor...",
    usernameOrEmail: "Kullanıcı Adı veya E-posta",
    username: "Kullanıcı Adı",
    email: "E-posta",
    password: "Şifre",
    confirmPassword: "Şifreyi Onayla",
    or: "veya",
    forgot: "Şifrenizi mi unuttunuz?",
    noAccount: "Hesabınız yok mu?",
    haveAccount: "Zaten hesabınız var mı?",
    signupLink: "Kayıt Ol",
    loginLink: "Giriş Yap",
    welcomeBack: "Tekrar Hoş Geldiniz!",
    loginFailed: "Giriş Başarısız",
    checkEmail: "E-postanızı Kontrol Edin",
    checkEmailSub:
      "Hesabınızı doğrulamak için e-postadaki bağlantıya tıklayın.",
    sentTo: "Doğrulama bağlantısı gönderildi:",
    goToLogin: "Girişe Git",
    resend: "E-postayı Yeniden Gönder",
    resending: "Gönderiliyor...",
    resentSpam:
      "E-postayı bulamadınız mı? Spam klasörünü kontrol edin veya tekrar gönderin.",
    emailVerified: "E-posta Doğrulandı!",
    emailVerifiedSub: "E-posta adresiniz başarıyla doğrulandı.",
    continueLogin: "Girişe Devam Et",
  },

  menu: {
    loading: "Menü yükleniyor...",
    empty: "Mevcut ürün bulunamadı.",
    addToCart: "Sepete Ekle",
    viewCart: "Sepeti Görüntüle",
  },

  common: {
    error: "Hata",
    serverError: "Sunucuya bağlanılamadı.",
  },

  dashboard: {
  sidebar: {
    manageMenu: "Menüyü Yönet",
    viewOrders: "Siparişleri Görüntüle",
    generateQR: "QR Oluştur",
    restaurant: "Restoran",
    analytics: "Analitik",
  },

  manageMenu: {
    title: "Menüyü Yönet",
    createWithAI: "Yapay Zeka ile Menü Oluştur",
    category: "Kategori",
    item: "Ürün",
    items: "ürün",
    addCategory: "Kategori Ekle",
    addItem: "Ürün Ekle",
    editCategory: "Kategoriyi Düzenle",
    editItem: "Ürünü Düzenle",
    deleteCategory: "Kategoriyi Sil",
    deleteItem: "Ürünü Sil",
    noItems: "Hiç ürün bulunamadı",
    searchPlaceholder: "Menüde ara...",
  },

  orders: {
    title: "Siparişleri Görüntüle",
    allOrders: "Tüm Siparişler",
    newOrder: "Yeni Sipariş",
    confirmed: "Onaylandı",
    preparing: "Hazırlanıyor",
    ready: "Hazır",
    completed: "Tamamlandı",
    cancelled: "İptal Edildi",
    pending: "Beklemede",
    table: "Masa",
    order: "Sipariş",
    customer: "Müşteri",
    total: "Toplam",
    status: "Durum",
    time: "Saat",
    refresh: "Yenile",
    markReady: "Hazır Olarak İşaretle",
    markCompleted: "Tamamlandı Olarak İşaretle",
  },

  qr: {
    title: "QR Kodları Oluştur",
    chooseStyle: "QR Stilini Seç",
    preview: "Önizleme",
    addTable: "Masa Ekle",
    table: "Masa",
    scanToView: "Menüyü görmek için tarayın",
    minimal: "Minimal",
    dark: "Koyu",
    cool: "Modern",
    vibrant: "Canlı",
    download: "İndir",
    delete: "Sil",
  },

  restaurant: {
    title: "Restoran Ayarları",
    coverPhoto: "Kapak Fotoğrafı",
    logo: "Restoran Logosu",
    uploadLogo: "Logo yüklemek için tıklayın (kare format önerilir)",
    restaurantName: "Restoran Adı",
    cuisineType: "Mutfak Türü",
    address: "Adres",
    description: "Açıklama",
    phone: "Telefon Numarası",
    email: "E-posta",
    website: "Web Sitesi",
    openingHours: "Çalışma Saatleri",
    save: "Değişiklikleri Kaydet",
    saving: "Kaydediliyor...",
  },

  analytics: {
    title: "Analitik",
    totalOrders: "Toplam Sipariş",
    revenue: "Gelir",
    pending: "Bekleyen",
    completed: "Tamamlanan",
    cancelled: "İptal Edilen",
    menuItems: "Menü Ürünleri",
    categories: "Kategoriler",
    tables: "Masalar",
    orders: "Siparişler",
    topOrdered: "En Çok Sipariş Edilen Ürünler",
    orderStatus: "Sipariş Durumu",
    today: "Bugün",
    days7: "7 Gün",
    days30: "30 Gün",
    days90: "90 Gün",
    year: "1 Yıl",
  },

  common: {
    add: "Ekle",
    edit: "Düzenle",
    delete: "Sil",
    save: "Kaydet",
    cancel: "İptal",
    close: "Kapat",
    preview: "Önizleme",
    search: "Ara",
    loading: "Yükleniyor...",
    yes: "Evet",
    no: "Hayır",
    confirm: "Onayla",
    back: "Geri",
    next: "İleri",
  },
},
  

  pages: {
    about: {
      title1: "Hakkımızda",
      title2: "ZenQR Menu",
      hero: "Misyonumuz, restoranların menülerini sunma şeklini modernleştirerek daha hızlı, daha güvenli ve temassız bir yemek deneyimi sağlamaktır.",
      storyTitle: "Hikayemiz",
      storyBody:
        "ZenQR Menu, basit bir sorunu çözmek için oluşturuldu: basılı menüler pahalıdır, güncellenmesi zordur ve hijyenik değildir. Restoranlara menülerini yönetebilecekleri, her masa için QR kod oluşturabilecekleri ve fiyatları anında güncelleyebilecekleri tek bir platform sunuyoruz.",
      believeTitle: "İnandığımız Şey",
      believeBody:
        "En iyi teknoloji görünmez olandır. Müşteriler uygulama indirmeden, kayıt olmadan ve karmaşıklık yaşamadan menüyü görüntüleyebilir ve sipariş verebilir.",
      cta: "Bugün Ücretsiz Başlayın",
    },

    features: {
      title1: "Restoranınızın",
      title2: "İhtiyaç Duyduğu Her Şey",
      sub: "QR kodlardan analizlere kadar tüm dijital menü ihtiyaçlarınızı karşılayan kapsamlı bir platform.",
      items: {
        qr: {
          t: "Özel QR Kodları",
          d: "Her masa veya konum için özel QR kodları oluşturun.",
        },
        menuMgmt: {
          t: "Menü Yönetimi",
          d: "Kategorileri, ürünleri, fiyatları ve görselleri anında güncelleyin.",
        },
        mobile: {
          t: "Mobil Uyumlu Menü",
          d: "Tüm telefonlarda hızlı ve kusursuz çalışan menüler.",
        },
        analytics: {
          t: "Analitikler",
          d: "Tarama sayıları, görüntülemeler ve popüler ürünleri takip edin.",
        },
        brand: {
          t: "Marka Özelleştirme",
          d: "Restoranınızın renklerini ve logosunu kullanın.",
        },
        secure: {
          t: "Güvenli ve Güvenilir",
          d: "Kurumsal düzeyde altyapı ve günlük yedekleme.",
        },
        instant: {
          t: "Anında Güncellemeler",
          d: "Menü değişikliklerini müşterilere hemen yansıtın.",
        },
        kitchen: {
          t: "Mutfak İş Akışı",
          d: "Siparişleri gerçek zamanlı olarak yönetin.",
        },
        tracking: {
          t: "Sipariş Takibi",
          d: "Müşteriler sipariş durumlarını canlı takip edebilir.",
        },
        multi: {
          t: "Çok Dilli Menü",
          d: "Menüleri müşterinin tercih ettiği dilde gösterin.",
        },
        payments: {
          t: "Entegre Ödemeler",
          d: "Güvenli çevrimiçi ödemeler kabul edin.",
        },
        support: {
          t: "Ücretsiz Destek",
          d: "Kurulum ve teknik destek dahildir.",
        },
      },
    },

    pricing: {
      title1: "Basit",
      title2: "Şeffaf Fiyatlandırma",
      sub: "Ücretsiz başlayın ve işletmeniz büyüdükçe yükseltin.",
      secured:
        "🔒 Razorpay ile güvenli ödeme • Gizli ücret yok • İstediğiniz zaman iptal edin",
      processing: "İşleniyor...",
      activePlan: "✓ Aktif Plan",
      currentHigher: "Mevcut planınız daha üst seviyede",
      startFree: "Ücretsiz Başlayın",
      contactUs: "Bize Ulaşın",
      upgrade: "Yükselt",
      subscribe: "Abone Ol",
      subscribeNow: "Şimdi Abone Ol",
      currentPlan: "Mevcut Plan",
      mostPopular: "En Popüler",
      upTo: "Kadar",
      tables: "masa",
    },

    contact: {
      heroT1: "Bizimle",
      heroT2: "İletişime Geçin",
      heroSub:
        "Sorularınız mı var veya bir demo görmek mi istiyorsunuz? Yardım etmek için buradayız.",
      chatWa: "WhatsApp ile İletişim",
      sendMsgBtn: "Mesaj Gönder",

      methods: {
        emailT: "E-posta",
        emailD: "Destek ve satış talepleri",
        waT: "WhatsApp",
        waD: "Hızlı yanıtlar",
        chatT: "Canlı Sohbet",
        chatD: "Anında destek",
        chatDetail: "WhatsApp Aç",
        mapT: "Adres",
        mapD: "Hindistan",
        mapDetail: "Mysore",
      },

      sendT1: "Bize Bir",
      sendT2: "Mesaj Gönderin",
      sendSub: "Formu doldurun, size en kısa sürede geri dönüş yapalım.",
      sent: "Mesaj Gönderildi!",
      sentBody: "Bizimle iletişime geçtiğiniz için teşekkür ederiz.",
      sendAnother: "Başka Bir Mesaj Gönder",

      fName: "Ad Soyad *",
      fEmail: "E-posta *",
      fPhone: "Telefon",
      fRest: "Restoran Adı",
      fMsg: "Mesaj *",

      fNamePh: "Adınız",
      fEmailPh: "[ornek@mail.com](mailto:ornek@mail.com)",
      fPhonePh: "+90...",
      fRestPh: "Restoran adınız",
      fMsgPh: "İhtiyacınızı açıklayın",

      sending: "Gönderiliyor...",
      sendBtn: "Gönder",

      demoT1: "Ücretsiz",
      demoT2: "Demo Talep Edin",
      demoSub: "ZenQR Menu'yu canlı olarak görün.",
      demoFeat1: "Kişisel sunum",
      demoFeat2: "Kurulum desteği",
      demoFeat3: "Taahhüt yok",
      demoFeat4: "Sadece 15 dakika",
      demoBtn: "Demo Talep Et",

      whyTitle: "Restoranlar Neden Bizi Seçiyor",
      stat1L: "100+ Restoran",
      stat1S: "Bize güveniyor",
      stat2L: "<10 Dakika",
      stat2S: "Kurulum süresi",
      stat3L: "4.9/5",
      stat3S: "Müşteri memnuniyeti",
      stat4L: "99.9%",
      stat4S: "Çalışma süresi",

      testT1: "Restoran",
      testT2: "Sahiplerinin Tercihi",
      testSub: "Müşterilerimizin görüşlerini okuyun.",

      faqT1: "Sıkça Sorulan",
      faqT2: "Sorular",

      mapT1: "Bizi",
      mapT2: "Bulun",
      mapSub: "Mysore, Hindistan",

      requiredFields: "Lütfen tüm zorunlu alanları doldurun",
      openingWa: "WhatsApp açılıyor...",
      failed: "Bir hata oluştu.",
    },

    privacy: {
      title: "Gizlilik Politikası",
      updated: "Son güncelleme: Mayıs 2026",

      s1T: "Toplanan Bilgiler",
      s1B: "Hesap bilgilerinizi ve tarafınızca sağlanan menü verilerini topluyoruz.",

      s2T: "Verilerin Kullanımı",
      s2B: "Verilerinizi hizmetlerimizi sunmak, sürdürmek ve geliştirmek için kullanıyoruz.",

      s3T: "Veri Paylaşımı",
      s3B: "Kişisel verilerinizi hiçbir zaman üçüncü taraflara satmayız.",

      s4T: "Haklarınız",
      s4B: "Verilerinizin dışa aktarılmasını veya silinmesini istediğiniz zaman talep edebilirsiniz.",

      s5T: "İletişim",
      s5B: "Gizlilikle ilgili sorularınız için [hello@zenqrmenu.com](mailto:hello@zenqrmenu.com) adresine ulaşabilirsiniz.",
    },

    terms: {
      title: "Hizmet Şartları",
      updated: "Son güncelleme: Mayıs 2026",

      s1T: "1. Kabul",
      s1B: "ZenQR Menu'yu kullanarak bu şartları kabul etmiş olursunuz.",

      s2T: "2. Abonelikler",
      s2B: "Ücretli planlar Razorpay üzerinden aylık olarak yenilenir. Kontrol panelinizden istediğiniz zaman iptal edebilirsiniz.",

      s3T: "3. Kabul Edilebilir Kullanım",
      s3B: "Hizmeti yasa dışı içerikler için kullanmayın ve platformun çalışmasını engellemeye çalışmayın.",

      s4T: "4. İadeler",
      s4B: "Ödeme tarihinden itibaren 7 gün içinde yapılan iade talepleri duruma göre değerlendirilir.",

      s5T: "5. Sorumluluk",
      s5B: "Hizmet 'olduğu gibi' sunulmaktadır. Dolaylı zararlardan sorumlu değiliz.",

      s6T: "6. İletişim",
      s6B: "Sorularınız için [hello@zenqrmenu.com](mailto:hello@zenqrmenu.com) adresine e-posta gönderebilirsiniz.",
    },

    refund: {
      title: "İade Politikası",
      updated: "Son güncelleme: Mayıs 2026",

      intro:
        "ZenQR Menu olarak güvenilir dijital menü ve restoran yönetim hizmetleri sunmayı hedefliyoruz. Bu politika, hangi durumlarda iade yapılabileceğini açıklamaktadır.",

      s1T: "1. Abonelik Ödemeleri",
      s1B: "ZenQR Menu abonelik planları için yapılan ödemeler, abonelik etkinleştirildikten sonra genellikle iade edilmez.",

      s2T: "2. Çift Ödeme",
      s2B: "Teknik bir hata nedeniyle aynı abonelik için birden fazla ödeme alınmışsa, doğrulama sonrasında fazla ödeme iade edilir.",

      s3T: "3. Hizmet Kesintisi",
      s3B: "Uzun süreli hizmet kesintisinin yalnızca ZenQR Menu kaynaklı olması durumunda destek ekibimizle iletişime geçerek olası bir iade veya telafi talebinde bulunabilirsiniz.",

      s4T: "4. Abonelik İptali",
      s4B: "Aboneliğin iptal edilmesi gelecekteki yenilemeleri durdurur ancak mevcut fatura dönemi için otomatik olarak iade hakkı oluşturmaz.",

      s5T: "5. Bize Ulaşın",
      s5B: "İadelerle ilgili sorularınız için bize şu adresten ulaşabilirsiniz:",
    },

    cancellation: {
      title: "İptal Politikası",
      updated: "Son güncelleme: Mayıs 2026",

      intro:
        "Bu politika, ZenQR Menu aboneliğinizi nasıl iptal edebileceğinizi ve iptal sonrasında neler olacağını açıklamaktadır.",

      s1T: "1. Abonelik İptali",
      s1B: "Aboneliğinizi istediğiniz zaman kontrol panelinizden veya destek ekibimizle iletişime geçerek iptal edebilirsiniz.",

      s2T: "2. İptalin Etkileri",
      s2B: "İptal sonrasında:",

      s2L1: "Gelecekte herhangi bir ücretlendirme yapılmaz.",
      s2L2: "Mevcut abonelik avantajları mevcut fatura dönemi sonuna kadar devam eder.",
      s2L3: "Premium özelliklere erişim abonelik süresi sona erdiğinde sonlandırılır.",

      s3T: "3. Kısmi İade Yok",
      s3B: "Yasal olarak zorunlu olmadığı sürece kullanılmayan abonelik süreleri için kısmi iade yapılmaz.",

      s4T: "4. İletişim Bilgileri",
      s4B: "İptal işlemleriyle ilgili yardım almak için şu adresten bize ulaşabilirsiniz:",
    },

    menuView: {
      invalidLink: "Geçersiz Menü Bağlantısı",
      invalidLinkBody:
        "Bu QR kodu veya bağlantı restoran kimliğini içermiyor. Lütfen geçerli bir QR kodu tarayın.",

      menuNotFound: "Menü Bulunamadı",
      menuLoadFail:
        "Menü yüklenemedi. Restoran mevcut olmayabilir veya bağlantı geçersiz olabilir.",

      tableId: "Masa Kimliği",
      table: "Masa",
      all: "Tümü",
      noItems: "Bu kategoride ürün bulunmuyor.",

      add: "EKLE",
      viewCart: "Sepeti Görüntüle →",

      itemsOne: "ürün",
      itemsOther: "ürün",

      yourOrder: "Siparişiniz",
      orderPlaced: "Sipariş Verildi!",
      orderPlacedSub: "Siparişiniz mutfağa gönderildi",

      each: "adet",

      optionalDetails: "İsteğe Bağlı Bilgiler",
      name: "Ad",
      phone: "Telefon",

      yourName: "Adınız",
      phoneNumber: "Telefon numarası",

      total: "Toplam",

      placing: "Sipariş Gönderiliyor...",
      placeOrder: "Sipariş Ver",

      kitchenStatus: "Mutfak Durumu",
      orderHash: "Sipariş #",

      wantMore:
        "Daha fazlasını mı istiyorsunuz? Aşağıdan ürün ekleyip istediğiniz zaman yeni sipariş verebilirsiniz.",

      dismiss: "Kapat",

      completedTitle: "Tamamlandı",
      completedSub:
        "Afiyet olsun! Aşağıdaki menüden istediğiniz zaman tekrar sipariş verebilirsiniz.",

      cancelledTitle: "İptal Edildi",
      cancelledSub: "Yardıma ihtiyacınız varsa lütfen personelle görüşün.",

      stReceived: "Sipariş Alındı",
      stReceivedD: "Mutfak onayı bekleniyor",

      stConfirmed: "Onaylandı",
      stConfirmedD: "Mutfak siparişinizi onayladı",

      stPreparing: "Hazırlanıyor",
      stPreparingD: "Yemeğiniz hazırlanıyor",

      stReady: "Teslime Hazır",
      stReadyD: "Siparişiniz masanıza getiriliyor",

      stCompleted: "Tamamlandı",
      stCompletedD: "Afiyet olsun! Masa bir sonraki sipariş için hazır.",
    },
  },
};

const ko: Dict = {
  nav: {
    home: "홈",
    features: "기능",
    pricing: "요금제",
    about: "회사 소개",
    contact: "문의하기",
    dashboard: "대시보드",
    login: "로그인",
    logout: "로그아웃",
    getStarted: "무료로 시작하기",
    language: "언어",
  },

  footer: {
    tagline:
      "레스토랑을 위한 아름다운 QR 코드 디지털 메뉴를 만드세요. 비대면 서비스를 제공하고 비용을 절감하며 고객 만족도를 높이세요.",
    product: "제품",
    company: "회사",
    legal: "법적 정보",
    howItWorks: "작동 방식",
    whatsapp: "WhatsApp",
    privacy: "개인정보 처리방침",
    terms: "서비스 이용약관",
    refund: "환불 정책",
    cancellation: "취소 정책",
    help: "도움말",
    rights: "모든 권리 보유.",
  },

  landing: {
    heroTitle1: "디지털 메뉴,",
    heroTitle2: "더 간단하게",
    heroSub:
      "몇 분 만에 레스토랑용 QR 코드 메뉴를 만드세요. 비대면 서비스를 제공하고 인쇄 비용을 줄이며 언제든지 메뉴를 업데이트할 수 있습니다.",

    ctaPrimary: "무료로 시작하기",
    ctaSecondary: "작동 방식 보기",

    noCard: "신용카드 불필요 • 평생 무료 플랜",

    featuresTitle1: "디지털 전환을 위한",
    featuresTitle2: "모든 기능",
    featuresSub:
      "레스토랑 메뉴를 쉽게 만들고 관리하며 공유할 수 있는 강력한 도구입니다.",

    stepsTitle1: "단",
    stepsTitle2: "3단계로 시작",
    stepsSub: "가입부터 디지털 메뉴 운영까지 10분 이내에 완료됩니다.",

    pricingTitle1: "간단하고",
    pricingTitle2: "투명한 요금제",
    pricingSub: "무료로 시작하고 비즈니스 성장에 따라 업그레이드하세요.",

    popular: "가장 인기",

    ctaTitle: "메뉴를 현대적으로 바꿀 준비가 되셨나요?",
    ctaSub:
      "이미 수백 개의 레스토랑이 Zen Menu를 사용하여 더 나은 고객 경험을 제공하고 있습니다.",
  },

  auth: {
    login: "로그인",
    loggingIn: "로그인 중...",
    signup: "회원가입",
    createAccount: "계정 만들기",
    creating: "계정 생성 중...",
    usernameOrEmail: "사용자 이름 또는 이메일",
    username: "사용자 이름",
    email: "이메일",
    password: "비밀번호",
    confirmPassword: "비밀번호 확인",
    or: "또는",
    forgot: "비밀번호를 잊으셨나요?",
    noAccount: "계정이 없으신가요?",
    haveAccount: "이미 계정이 있으신가요?",
    signupLink: "회원가입",
    loginLink: "로그인",
    welcomeBack: "다시 오신 것을 환영합니다!",
    loginFailed: "로그인 실패",

    checkEmail: "이메일을 확인하세요",
    checkEmailSub: "계정 인증을 위해 이메일의 링크를 클릭하세요.",

    sentTo: "인증 링크가 다음 주소로 전송되었습니다:",

    goToLogin: "로그인으로 이동",

    resend: "인증 이메일 다시 보내기",
    resending: "재전송 중...",

    resentSpam:
      "이메일을 받지 못하셨나요? 스팸 폴더를 확인하거나 다시 보내기를 클릭하세요.",

    emailVerified: "이메일 인증 완료!",
    emailVerifiedSub: "이메일이 성공적으로 인증되었습니다.",

    continueLogin: "로그인 계속하기",
  },

  menu: {
    loading: "메뉴 불러오는 중...",
    empty: "등록된 메뉴가 없습니다.",
    addToCart: "장바구니에 추가",
    viewCart: "장바구니 보기",
  },

  common: {
    error: "오류",
    serverError: "서버에 연결할 수 없습니다.",
  },

  dashboard: {
  sidebar: {
    manageMenu: "메뉴 관리",
    viewOrders: "주문 보기",
    generateQR: "QR 생성",
    restaurant: "레스토랑",
    analytics: "분석",
  },

  manageMenu: {
    title: "메뉴 관리",
    createWithAI: "AI로 메뉴 만들기",
    category: "카테고리",
    item: "메뉴",
    items: "메뉴",
    addCategory: "카테고리 추가",
    addItem: "메뉴 추가",
    editCategory: "카테고리 수정",
    editItem: "메뉴 수정",
    deleteCategory: "카테고리 삭제",
    deleteItem: "메뉴 삭제",
    noItems: "등록된 메뉴가 없습니다",
    searchPlaceholder: "메뉴 검색...",
  },

  orders: {
    title: "주문 보기",
    allOrders: "전체 주문",
    newOrder: "새 주문",
    confirmed: "확인됨",
    preparing: "준비 중",
    ready: "준비 완료",
    completed: "완료",
    cancelled: "취소됨",
    pending: "대기 중",
    table: "테이블",
    order: "주문",
    customer: "고객",
    total: "합계",
    status: "상태",
    time: "시간",
    refresh: "새로고침",
    markReady: "준비 완료로 표시",
    markCompleted: "완료로 표시",
  },

  qr: {
    title: "QR 코드 생성",
    chooseStyle: "QR 스타일 선택",
    preview: "미리보기",
    addTable: "테이블 추가",
    table: "테이블",
    scanToView: "메뉴를 보려면 스캔하세요",
    minimal: "미니멀",
    dark: "다크",
    cool: "모던",
    vibrant: "화려한",
    download: "다운로드",
    delete: "삭제",
  },

  restaurant: {
    title: "레스토랑 설정",
    coverPhoto: "커버 사진",
    logo: "레스토랑 로고",
    uploadLogo: "로고를 업로드하려면 클릭하세요 (정사각형 권장)",
    restaurantName: "레스토랑 이름",
    cuisineType: "음식 종류",
    address: "주소",
    description: "설명",
    phone: "전화번호",
    email: "이메일",
    website: "웹사이트",
    openingHours: "영업시간",
    save: "변경사항 저장",
    saving: "저장 중...",
  },

  analytics: {
    title: "분석",
    totalOrders: "총 주문 수",
    revenue: "매출",
    pending: "대기 중",
    completed: "완료",
    cancelled: "취소",
    menuItems: "메뉴 항목",
    categories: "카테고리",
    tables: "테이블",
    orders: "주문",
    topOrdered: "인기 메뉴",
    orderStatus: "주문 상태",
    today: "오늘",
    days7: "7일",
    days30: "30일",
    days90: "90일",
    year: "1년",
  },

  common: {
    add: "추가",
    edit: "수정",
    delete: "삭제",
    save: "저장",
    cancel: "취소",
    close: "닫기",
    preview: "미리보기",
    search: "검색",
    loading: "불러오는 중...",
    yes: "예",
    no: "아니오",
    confirm: "확인",
    back: "뒤로",
    next: "다음",
  },
},

  

  pages: {
    about: {
      title1: "회사 소개",
      title2: "ZenQR Menu",
      hero: "저희의 목표는 레스토랑이 메뉴를 제공하는 방식을 현대화하여 더 빠르고 편리하며 비대면 식사 경험을 제공하는 것입니다.",
      storyTitle: "우리의 이야기",
      storyBody:
        "ZenQR Menu는 간단한 문제를 해결하기 위해 만들어졌습니다. 종이 메뉴는 비용이 많이 들고 업데이트가 어렵고 위생적이지 않습니다. 우리는 레스토랑이 메뉴를 관리하고, 각 테이블별 QR 코드를 생성하며, 가격을 실시간으로 업데이트할 수 있는 통합 플랫폼을 제공합니다.",
      believeTitle: "우리가 믿는 가치",
      believeBody:
        "최고의 기술은 눈에 띄지 않는 기술입니다. 고객은 앱 설치나 회원가입 없이 메뉴를 보고 주문할 수 있어야 합니다.",
      cta: "지금 무료로 시작하기",
    },

    features: {
      title1: "레스토랑 운영에 필요한",
      title2: "모든 기능",
      sub: "QR 코드부터 분석 기능까지, 디지털 메뉴 운영에 필요한 모든 것을 제공합니다.",
      items: {
        qr: {
          t: "맞춤형 QR 코드",
          d: "각 테이블 또는 위치별 QR 코드를 생성하세요.",
        },
        menuMgmt: {
          t: "메뉴 관리",
          d: "카테고리, 메뉴, 가격, 이미지를 실시간으로 업데이트하세요.",
        },
        mobile: {
          t: "모바일 최적화 메뉴",
          d: "모든 스마트폰에서 빠르고 아름답게 표시됩니다.",
        },
        analytics: {
          t: "분석 기능",
          d: "스캔 수, 조회 수, 인기 메뉴를 확인하세요.",
        },
        brand: {
          t: "브랜드 맞춤 설정",
          d: "레스토랑 로고와 색상을 적용하세요.",
        },
        secure: {
          t: "안전하고 신뢰 가능",
          d: "기업 수준의 안정성과 일일 백업 제공.",
        },
        instant: {
          t: "즉시 업데이트",
          d: "메뉴 변경 사항이 즉시 고객에게 반영됩니다.",
        },
        kitchen: { t: "주방 주문 관리", d: "주문을 실시간으로 관리하세요." },
        tracking: {
          t: "주문 추적",
          d: "고객이 주문 상태를 실시간으로 확인할 수 있습니다.",
        },
        multi: { t: "다국어 메뉴", d: "고객 언어에 맞춰 메뉴를 표시합니다." },
        payments: { t: "통합 결제", d: "안전한 온라인 결제를 지원합니다." },
        support: { t: "무료 지원", d: "설정 및 운영 지원을 제공합니다." },
      },
    },

    pricing: {
      title1: "간단하고",
      title2: "투명한 요금제",
      sub: "무료로 시작하고 비즈니스 성장에 따라 업그레이드하세요.",
      secured: "🔒 Razorpay 보안 결제 • 숨겨진 비용 없음 • 언제든 취소 가능",
      processing: "처리 중...",
      activePlan: "✓ 현재 이용 중",
      currentHigher: "현재 플랜이 더 높은 등급입니다",
      startFree: "무료로 시작하기",
      contactUs: "문의하기",
      upgrade: "업그레이드",
      subscribe: "구독하기",
      subscribeNow: "지금 구독하기",
      currentPlan: "현재 플랜",
      mostPopular: "가장 인기",
      upTo: "최대",
      tables: "테이블",
    },

    contact: {
      heroT1: "문의",
      heroT2: "하기",
      heroSub:
        "궁금한 점이 있거나 데모를 보고 싶으신가요? 언제든지 문의하세요.",
      chatWa: "WhatsApp 채팅",
      sendMsgBtn: "메시지 보내기",

      methods: {
        emailT: "이메일",
        emailD: "지원 및 영업 문의",
        waT: "WhatsApp",
        waD: "빠른 응답",
        chatT: "실시간 채팅",
        chatD: "즉시 지원",
        chatDetail: "WhatsApp 열기",
        mapT: "주소",
        mapD: "인도",
        mapDetail: "마이소르",
      },

      sendT1: "메시지를",
      sendT2: "보내주세요",
      sendSub: "양식을 작성하시면 가능한 한 빨리 답변드리겠습니다.",
      sent: "메시지가 전송되었습니다!",
      sentBody: "문의해 주셔서 감사합니다.",
      sendAnother: "다른 메시지 보내기",

      fName: "이름 *",
      fEmail: "이메일 *",
      fPhone: "전화번호",
      fRest: "레스토랑 이름",
      fMsg: "메시지 *",

      fNamePh: "이름 입력",
      fEmailPh: "example@email.com",
      fPhonePh: "+82...",
      fRestPh: "레스토랑 이름",
      fMsgPh: "문의 내용을 입력하세요",

      sending: "전송 중...",
      sendBtn: "보내기",

      demoT1: "무료",
      demoT2: "데모 예약",
      demoSub: "ZenQR Menu를 직접 경험해 보세요.",
      demoFeat1: "맞춤형 소개",
      demoFeat2: "설정 지원",
      demoFeat3: "의무 없음",
      demoFeat4: "15분 소요",
      demoBtn: "데모 예약하기",

      whyTitle: "레스토랑이 ZenQR Menu를 선택하는 이유",
      stat1L: "100+ 레스토랑",
      stat1S: "이용 중",
      stat2L: "10분 미만",
      stat2S: "설정 시간",
      stat3L: "4.9/5",
      stat3S: "고객 만족도",
      stat4L: "99.9%",
      stat4S: "서비스 가동 시간",

      testT1: "레스토랑",
      testT2: "사장님들의 선택",
      testSub: "고객들의 후기를 확인해 보세요.",

      faqT1: "자주 묻는",
      faqT2: "질문",

      mapT1: "찾아오시는",
      mapT2: "길",
      mapSub: "마이소르, 인도",

      requiredFields: "필수 항목을 모두 입력해주세요",
      openingWa: "WhatsApp 열기...",
      failed: "문제가 발생했습니다.",
    },

    privacy: {
      title: "개인정보 처리방침",
      updated: "최종 업데이트: 2026년 5월",
      s1T: "수집하는 정보",
      s1B: "계정 정보 및 사용자가 제공한 메뉴 데이터를 수집합니다.",
      s2T: "데이터 사용",
      s2B: "서비스 제공, 유지 및 개선을 위해 데이터를 사용합니다.",
      s3T: "데이터 공유",
      s3B: "개인정보를 제3자에게 판매하지 않습니다.",
      s4T: "사용자의 권리",
      s4B: "언제든지 데이터 내보내기 또는 삭제를 요청할 수 있습니다.",
      s5T: "문의",
      s5B: "개인정보 관련 문의는 hello@zenqrmenu.com 으로 연락해 주세요.",
    },

    terms: {
      title: "서비스 이용약관",
      updated: "최종 업데이트: 2026년 5월",
      s1T: "1. 약관 동의",
      s1B: "ZenQR Menu를 사용함으로써 본 약관에 동의하게 됩니다.",
      s2T: "2. 구독",
      s2B: "유료 플랜은 Razorpay를 통해 매월 자동 갱신됩니다.",
      s3T: "3. 허용된 사용",
      s3B: "불법 콘텐츠 게시 또는 서비스 방해 행위를 금지합니다.",
      s4T: "4. 환불",
      s4B: "결제 후 7일 이내 환불 요청은 개별 검토됩니다.",
      s5T: "5. 책임 제한",
      s5B: "서비스는 '있는 그대로' 제공되며 간접 손해에 대한 책임을 지지 않습니다.",
      s6T: "6. 문의",
      s6B: "문의 사항은 hello@zenqrmenu.com 으로 연락해 주세요.",
    },

    refund: {
      title: "환불 정책",
      updated: "최종 업데이트: 2026년 5월",
      intro:
        "ZenQR Menu는 신뢰할 수 있는 디지털 메뉴 서비스를 제공하기 위해 노력합니다.",
      s1T: "1. 구독 결제",
      s1B: "구독이 활성화된 이후에는 일반적으로 환불되지 않습니다.",
      s2T: "2. 중복 결제",
      s2B: "기술적 오류로 중복 결제가 발생한 경우 확인 후 환불됩니다.",
      s3T: "3. 서비스 중단",
      s3B: "ZenQR Menu의 책임으로 장기간 서비스 장애가 발생한 경우 환불 또는 보상이 검토될 수 있습니다.",
      s4T: "4. 구독 취소",
      s4B: "구독 취소 시 향후 갱신은 중단되지만 현재 결제 기간은 환불되지 않습니다.",
      s5T: "5. 문의하기",
      s5B: "환불 관련 문의:",
    },

    cancellation: {
      title: "취소 정책",
      updated: "최종 업데이트: 2026년 5월",
      intro:
        "이 정책은 ZenQR Menu 구독 취소 방법과 취소 후 처리 내용을 설명합니다.",
      s1T: "1. 구독 취소",
      s1B: "언제든지 대시보드 또는 지원팀을 통해 취소할 수 있습니다.",
      s2T: "2. 취소 시 영향",
      s2B: "취소 후:",
      s2L1: "추가 결제가 발생하지 않습니다.",
      s2L2: "현재 결제 기간 종료 시까지 혜택이 유지됩니다.",
      s2L3: "프리미엄 기능은 구독 종료 시 비활성화됩니다.",
      s3T: "3. 부분 환불 불가",
      s3B: "법적으로 요구되지 않는 한 부분 환불은 제공되지 않습니다.",
      s4T: "4. 문의 정보",
      s4B: "취소 관련 문의:",
    },

    menuView: {
      invalidLink: "잘못된 메뉴 링크",
      invalidLinkBody: "이 QR 코드 또는 링크에는 레스토랑 정보가 없습니다.",
      menuNotFound: "메뉴를 찾을 수 없습니다",
      menuLoadFail:
        "메뉴를 불러올 수 없습니다. 레스토랑이 존재하지 않거나 링크가 잘못되었습니다.",

      tableId: "테이블 ID",
      table: "테이블",
      all: "전체",
      noItems: "이 카테고리에 상품이 없습니다.",

      add: "추가",
      viewCart: "장바구니 보기 →",

      itemsOne: "개 상품",
      itemsOther: "개 상품",

      yourOrder: "주문 내역",
      orderPlaced: "주문 완료!",
      orderPlacedSub: "주문이 주방으로 전송되었습니다.",

      each: "개당",

      optionalDetails: "추가 정보",
      name: "이름",
      phone: "전화번호",

      yourName: "이름",
      phoneNumber: "전화번호",

      total: "합계",

      placing: "주문 처리 중...",
      placeOrder: "주문하기",

      kitchenStatus: "주방 상태",
      orderHash: "주문번호 #",

      wantMore: "더 주문하시겠습니까? 아래 메뉴에서 추가 주문이 가능합니다.",

      dismiss: "닫기",

      completedTitle: "완료",
      completedSub: "맛있게 드세요! 언제든지 추가 주문 가능합니다.",

      cancelledTitle: "취소됨",
      cancelledSub: "도움이 필요하면 직원에게 문의하세요.",

      stReceived: "주문 접수",
      stReceivedD: "주방 확인 대기 중",

      stConfirmed: "확인됨",
      stConfirmedD: "주방에서 주문을 확인했습니다.",

      stPreparing: "조리 중",
      stPreparingD: "음식이 준비되고 있습니다.",

      stReady: "배달 준비 완료",
      stReadyD: "주문이 테이블로 이동 중입니다.",

      stCompleted: "완료",
      stCompletedD: "식사를 즐기세요! 다음 주문을 받을 준비가 되었습니다.",
    },
  },
};

const vi: Dict = {
  nav: {
    home: "Trang Chủ",
    features: "Tính Năng",
    pricing: "Bảng Giá",
    about: "Giới Thiệu",
    contact: "Liên Hệ",
    dashboard: "Bảng Điều Khiển",
    login: "Đăng Nhập",
    logout: "Đăng Xuất",
    getStarted: "Bắt Đầu Miễn Phí",
    language: "Ngôn Ngữ",
  },

  footer: {
    tagline:
      "Tạo menu kỹ thuật số đẹp mắt với mã QR cho nhà hàng của bạn. Phục vụ không tiếp xúc, tiết kiệm chi phí và nâng cao trải nghiệm khách hàng.",
    product: "Sản Phẩm",
    company: "Công Ty",
    legal: "Pháp Lý",
    howItWorks: "Cách Hoạt Động",
    whatsapp: "WhatsApp",
    privacy: "Chính Sách Bảo Mật",
    terms: "Điều Khoản Dịch Vụ",
    refund: "Chính Sách Hoàn Tiền",
    cancellation: "Chính Sách Hủy",
    help: "Trợ Giúp",
    rights: "Đã đăng ký bản quyền.",
  },

  landing: {
    heroTitle1: "Menu Kỹ Thuật Số,",
    heroTitle2: "Đơn Giản Hơn Bao Giờ Hết",
    heroSub:
      "Tạo menu QR đẹp mắt cho nhà hàng của bạn chỉ trong vài phút. Giảm chi phí in ấn và cập nhật menu bất cứ lúc nào.",

    ctaPrimary: "Bắt Đầu Miễn Phí",
    ctaSecondary: "Xem Cách Hoạt Động",

    noCard: "Không cần thẻ tín dụng • Gói miễn phí trọn đời",

    featuresTitle1: "Mọi Thứ Bạn Cần Để",
    featuresTitle2: "Chuyển Đổi Số",
    featuresSub:
      "Các công cụ mạnh mẽ giúp bạn tạo, quản lý và chia sẻ menu nhà hàng một cách dễ dàng.",

    stepsTitle1: "Bắt Đầu Chỉ Với",
    stepsTitle2: "3 Bước Đơn Giản",
    stepsSub:
      "Từ đăng ký đến vận hành menu kỹ thuật số trong chưa đầy 10 phút.",

    pricingTitle1: "Đơn Giản",
    pricingTitle2: "Và Minh Bạch",
    pricingSub: "Bắt đầu miễn phí và nâng cấp khi doanh nghiệp phát triển.",

    popular: "Phổ Biến Nhất",

    ctaTitle: "Sẵn Sàng Hiện Đại Hóa Menu Của Bạn?",
    ctaSub:
      "Tham gia cùng hàng trăm nhà hàng đang sử dụng Zen Menu để nâng cao trải nghiệm khách hàng.",
  },

  auth: {
    login: "Đăng Nhập",
    loggingIn: "Đang đăng nhập...",
    signup: "Đăng Ký",
    createAccount: "Tạo Tài Khoản",
    creating: "Đang tạo tài khoản...",
    usernameOrEmail: "Tên đăng nhập hoặc Email",
    username: "Tên Đăng Nhập",
    email: "Email",
    password: "Mật Khẩu",
    confirmPassword: "Xác Nhận Mật Khẩu",
    or: "hoặc",
    forgot: "Quên mật khẩu?",
    noAccount: "Chưa có tài khoản?",
    haveAccount: "Đã có tài khoản?",
    signupLink: "Đăng Ký",
    loginLink: "Đăng Nhập",
    welcomeBack: "Chào Mừng Trở Lại!",
    loginFailed: "Đăng Nhập Thất Bại",

    checkEmail: "Kiểm Tra Email",
    checkEmailSub:
      "Vui lòng nhấp vào liên kết trong email để xác minh tài khoản của bạn.",

    sentTo: "Liên kết xác minh đã được gửi đến",

    goToLogin: "Đi Đến Đăng Nhập",

    resend: "Gửi Lại Email",
    resending: "Đang gửi lại...",

    resentSpam:
      "Không nhận được email? Hãy kiểm tra thư mục spam hoặc gửi lại.",

    emailVerified: "Email Đã Được Xác Minh!",
    emailVerifiedSub: "Email của bạn đã được xác minh thành công.",

    continueLogin: "Tiếp Tục Đăng Nhập",
  },

  menu: {
    loading: "Đang tải menu...",
    empty: "Không có món ăn nào.",
    addToCart: "Thêm Vào Giỏ",
    viewCart: "Xem Giỏ Hàng",
  },

  common: {
    error: "Lỗi",
    serverError: "Không thể kết nối tới máy chủ.",
  },

  dashboard: {
  sidebar: {
    manageMenu: "Quản Lý Thực Đơn",
    viewOrders: "Xem Đơn Hàng",
    generateQR: "Tạo Mã QR",
    restaurant: "Nhà Hàng",
    analytics: "Phân Tích",
  },

  manageMenu: {
    title: "Quản Lý Thực Đơn",
    createWithAI: "Tạo Thực Đơn Bằng AI",
    category: "Danh Mục",
    item: "Món Ăn",
    items: "món ăn",
    addCategory: "Thêm Danh Mục",
    addItem: "Thêm Món Ăn",
    editCategory: "Chỉnh Sửa Danh Mục",
    editItem: "Chỉnh Sửa Món Ăn",
    deleteCategory: "Xóa Danh Mục",
    deleteItem: "Xóa Món Ăn",
    noItems: "Không có món ăn nào",
    searchPlaceholder: "Tìm kiếm trong thực đơn...",
  },

  orders: {
    title: "Xem Đơn Hàng",
    allOrders: "Tất Cả Đơn Hàng",
    newOrder: "Đơn Hàng Mới",
    confirmed: "Đã Xác Nhận",
    preparing: "Đang Chuẩn Bị",
    ready: "Sẵn Sàng",
    completed: "Hoàn Thành",
    cancelled: "Đã Hủy",
    pending: "Đang Chờ",
    table: "Bàn",
    order: "Đơn Hàng",
    customer: "Khách Hàng",
    total: "Tổng Cộng",
    status: "Trạng Thái",
    time: "Thời Gian",
    refresh: "Làm Mới",
    markReady: "Đánh Dấu Sẵn Sàng",
    markCompleted: "Đánh Dấu Hoàn Thành",
  },

  qr: {
    title: "Tạo Mã QR",
    chooseStyle: "Chọn Kiểu Mã QR",
    preview: "Xem Trước",
    addTable: "Thêm Bàn",
    table: "Bàn",
    scanToView: "Quét để xem thực đơn",
    minimal: "Tối Giản",
    dark: "Tối",
    cool: "Hiện Đại",
    vibrant: "Rực Rỡ",
    download: "Tải Xuống",
    delete: "Xóa",
  },

  restaurant: {
    title: "Cài Đặt Nhà Hàng",
    coverPhoto: "Ảnh Bìa",
    logo: "Logo Nhà Hàng",
    uploadLogo: "Nhấp để tải lên logo (khuyến nghị hình vuông)",
    restaurantName: "Tên Nhà Hàng",
    cuisineType: "Loại Ẩm Thực",
    address: "Địa Chỉ",
    description: "Mô Tả",
    phone: "Số Điện Thoại",
    email: "Email",
    website: "Trang Web",
    openingHours: "Giờ Mở Cửa",
    save: "Lưu Thay Đổi",
    saving: "Đang Lưu...",
  },

  analytics: {
    title: "Phân Tích",
    totalOrders: "Tổng Đơn Hàng",
    revenue: "Doanh Thu",
    pending: "Đang Chờ",
    completed: "Hoàn Thành",
    cancelled: "Đã Hủy",
    menuItems: "Món Ăn",
    categories: "Danh Mục",
    tables: "Bàn",
    orders: "Đơn Hàng",
    topOrdered: "Món Được Gọi Nhiều Nhất",
    orderStatus: "Trạng Thái Đơn Hàng",
    today: "Hôm Nay",
    days7: "7 Ngày",
    days30: "30 Ngày",
    days90: "90 Ngày",
    year: "1 Năm",
  },

  common: {
    add: "Thêm",
    edit: "Chỉnh Sửa",
    delete: "Xóa",
    save: "Lưu",
    cancel: "Hủy",
    close: "Đóng",
    preview: "Xem Trước",
    search: "Tìm Kiếm",
    loading: "Đang Tải...",
    yes: "Có",
    no: "Không",
    confirm: "Xác Nhận",
    back: "Quay Lại",
    next: "Tiếp Theo",
  },
},

  

  pages: {
    about: {
      title1: "Giới Thiệu",
      title2: "ZenQR Menu",
      hero: "Sứ mệnh của chúng tôi là hiện đại hóa cách các nhà hàng trình bày thực đơn, mang lại trải nghiệm nhanh hơn, hiện đại hơn và không tiếp xúc.",
      storyTitle: "Câu Chuyện Của Chúng Tôi",
      storyBody:
        "ZenQR Menu được tạo ra để giải quyết một vấn đề đơn giản: thực đơn giấy tốn kém, khó cập nhật và không đảm bảo vệ sinh. Chúng tôi cung cấp một nền tảng duy nhất để quản lý thực đơn, tạo mã QR cho từng bàn và cập nhật giá theo thời gian thực.",
      believeTitle: "Điều Chúng Tôi Tin Tưởng",
      believeBody:
        "Công nghệ tốt nhất là công nghệ hoạt động một cách tự nhiên. Khách hàng có thể quét mã, xem thực đơn và đặt món mà không cần cài ứng dụng hay đăng ký.",
      cta: "Bắt Đầu Miễn Phí Ngay Hôm Nay",
    },

    features: {
      title1: "Mọi Thứ Nhà Hàng",
      title2: "Của Bạn Cần",
      sub: "Nền tảng thực đơn kỹ thuật số toàn diện từ mã QR đến phân tích dữ liệu.",
      items: {
        qr: {
          t: "Mã QR Tùy Chỉnh",
          d: "Tạo mã QR riêng cho từng bàn hoặc khu vực.",
        },
        menuMgmt: {
          t: "Quản Lý Thực Đơn",
          d: "Cập nhật món ăn, danh mục, giá và hình ảnh theo thời gian thực.",
        },
        mobile: {
          t: "Tối Ưu Di Động",
          d: "Hiển thị đẹp trên mọi điện thoại thông minh.",
        },
        analytics: {
          t: "Phân Tích Dữ Liệu",
          d: "Theo dõi lượt quét, lượt xem và món ăn phổ biến.",
        },
        brand: {
          t: "Tùy Chỉnh Thương Hiệu",
          d: "Sử dụng màu sắc và logo của nhà hàng.",
        },
        secure: {
          t: "An Toàn & Đáng Tin Cậy",
          d: "Hạ tầng ổn định với sao lưu dữ liệu hàng ngày.",
        },
        instant: {
          t: "Cập Nhật Tức Thì",
          d: "Mọi thay đổi hiển thị ngay cho khách hàng.",
        },
        kitchen: {
          t: "Quản Lý Bếp",
          d: "Theo dõi đơn hàng theo thời gian thực.",
        },
        tracking: {
          t: "Theo Dõi Đơn Hàng",
          d: "Khách hàng có thể theo dõi trạng thái món ăn.",
        },
        multi: {
          t: "Đa Ngôn Ngữ",
          d: "Hiển thị menu bằng ngôn ngữ của khách hàng.",
        },
        payments: {
          t: "Thanh Toán Tích Hợp",
          d: "Hỗ trợ thanh toán trực tuyến an toàn.",
        },
        support: { t: "Hỗ Trợ Miễn Phí", d: "Hỗ trợ cài đặt và vận hành." },
      },
    },

    pricing: {
      title1: "Đơn Giản",
      title2: "Và Minh Bạch",
      sub: "Bắt đầu miễn phí và nâng cấp khi doanh nghiệp phát triển.",
      secured:
        "🔒 Thanh toán bảo mật bởi Razorpay • Không phí ẩn • Hủy bất cứ lúc nào",
      processing: "Đang xử lý...",
      activePlan: "✓ Gói Đang Hoạt Động",
      currentHigher: "Gói hiện tại cao hơn",
      startFree: "Bắt Đầu Miễn Phí",
      contactUs: "Liên Hệ",
      upgrade: "Nâng Cấp",
      subscribe: "Đăng Ký",
      subscribeNow: "Đăng Ký Ngay",
      currentPlan: "Gói Hiện Tại",
      mostPopular: "Phổ Biến Nhất",
      upTo: "Tối đa",
      tables: "bàn",
    },

    contact: {
      heroT1: "Liên Hệ",
      heroT2: "Với Chúng Tôi",
      heroSub:
        "Có câu hỏi hoặc muốn xem bản demo? Chúng tôi luôn sẵn sàng hỗ trợ.",
      chatWa: "Trò Chuyện Qua WhatsApp",
      sendMsgBtn: "Gửi Tin Nhắn",

      methods: {
        emailT: "Email",
        emailD: "Hỗ trợ và tư vấn kinh doanh",
        waT: "WhatsApp",
        waD: "Phản hồi nhanh",
        chatT: "Trò Chuyện Trực Tiếp",
        chatD: "Hỗ trợ tức thì",
        chatDetail: "Mở WhatsApp",
        mapT: "Địa Chỉ",
        mapD: "Ấn Độ",
        mapDetail: "Mysore",
      },

      sendT1: "Gửi",
      sendT2: "Tin Nhắn",
      sendSub: "Điền vào biểu mẫu và chúng tôi sẽ phản hồi sớm nhất có thể.",
      sent: "Đã Gửi Tin Nhắn!",
      sentBody: "Cảm ơn bạn đã liên hệ với chúng tôi.",
      sendAnother: "Gửi Tin Nhắn Khác",

      fName: "Họ Tên *",
      fEmail: "Email *",
      fPhone: "Số Điện Thoại",
      fRest: "Tên Nhà Hàng",
      fMsg: "Tin Nhắn *",

      fNamePh: "Tên của bạn",
      fEmailPh: "ban@example.com",
      fPhonePh: "+84...",
      fRestPh: "Tên nhà hàng",
      fMsgPh: "Mô tả yêu cầu của bạn",

      sending: "Đang gửi...",
      sendBtn: "Gửi",

      demoT1: "Đặt Lịch",
      demoT2: "Demo Miễn Phí",
      demoSub: "Khám phá ZenQR Menu hoạt động như thế nào.",
      demoFeat1: "Giới thiệu cá nhân",
      demoFeat2: "Hỗ trợ cài đặt",
      demoFeat3: "Không ràng buộc",
      demoFeat4: "Chỉ 15 phút",
      demoBtn: "Đặt Lịch Demo",

      whyTitle: "Tại Sao Các Nhà Hàng Chọn Chúng Tôi",
      stat1L: "100+ Nhà Hàng",
      stat1S: "Đang sử dụng",
      stat2L: "<10 Phút",
      stat2S: "Để thiết lập",
      stat3L: "4.9/5",
      stat3S: "Mức độ hài lòng",
      stat4L: "99.9%",
      stat4S: "Thời gian hoạt động",

      testT1: "Được Tin Dùng Bởi",
      testT2: "Chủ Nhà Hàng",
      testSub: "Xem khách hàng của chúng tôi nói gì.",

      faqT1: "Câu Hỏi",
      faqT2: "Thường Gặp",

      mapT1: "Tìm",
      mapT2: "Chúng Tôi",
      mapSub: "Mysore, Ấn Độ",

      requiredFields: "Vui lòng điền đầy đủ các trường bắt buộc",
      openingWa: "Đang mở WhatsApp...",
      failed: "Đã xảy ra lỗi.",
    },

    privacy: {
      title: "Chính Sách Bảo Mật",
      updated: "Cập nhật lần cuối: Tháng 5 năm 2026",

      s1T: "Thông Tin Thu Thập",
      s1B: "Chúng tôi thu thập thông tin tài khoản và dữ liệu thực đơn do bạn cung cấp.",

      s2T: "Cách Sử Dụng Dữ Liệu",
      s2B: "Chúng tôi sử dụng dữ liệu để cung cấp, duy trì và cải thiện dịch vụ.",

      s3T: "Chia Sẻ Dữ Liệu",
      s3B: "Chúng tôi không bao giờ bán dữ liệu cá nhân của bạn cho bên thứ ba.",

      s4T: "Quyền Của Bạn",
      s4B: "Bạn có thể yêu cầu xuất hoặc xóa dữ liệu của mình bất cứ lúc nào.",

      s5T: "Liên Hệ",
      s5B: "Đối với các câu hỏi về quyền riêng tư, vui lòng liên hệ hello@zenqrmenu.com.",
    },

    terms: {
      title: "Điều Khoản Dịch Vụ",
      updated: "Cập nhật lần cuối: Tháng 5 năm 2026",

      s1T: "1. Chấp Thuận",
      s1B: "Bằng việc sử dụng ZenQR Menu, bạn đồng ý với các điều khoản này.",

      s2T: "2. Gói Đăng Ký",
      s2B: "Các gói trả phí được gia hạn hàng tháng thông qua Razorpay. Bạn có thể hủy bất cứ lúc nào từ bảng điều khiển của mình.",

      s3T: "3. Sử Dụng Hợp Lệ",
      s3B: "Không sử dụng dịch vụ cho nội dung bất hợp pháp hoặc cố gắng làm gián đoạn nền tảng.",

      s4T: "4. Hoàn Tiền",
      s4B: "Các yêu cầu hoàn tiền trong vòng 7 ngày kể từ ngày thanh toán sẽ được xem xét theo từng trường hợp.",

      s5T: "5. Trách Nhiệm",
      s5B: "Dịch vụ được cung cấp theo hiện trạng. Chúng tôi không chịu trách nhiệm đối với các thiệt hại gián tiếp.",

      s6T: "6. Liên Hệ",
      s6B: "Mọi thắc mắc vui lòng gửi email đến hello@zenqrmenu.com.",
    },

    refund: {
      title: "Chính Sách Hoàn Tiền",
      updated: "Cập nhật lần cuối: Tháng 5 năm 2026",

      intro:
        "ZenQR Menu cam kết cung cấp dịch vụ menu kỹ thuật số và quản lý nhà hàng đáng tin cậy. Chính sách này giải thích các trường hợp có thể được hoàn tiền.",

      s1T: "1. Thanh Toán Gói Đăng Ký",
      s1B: "Phí đăng ký các gói ZenQR Menu thường không được hoàn lại sau khi dịch vụ đã được kích hoạt.",

      s2T: "2. Thanh Toán Trùng Lặp",
      s2B: "Nếu bạn bị tính phí nhiều lần do lỗi kỹ thuật, khoản thanh toán trùng lặp sẽ được hoàn lại sau khi xác minh.",

      s3T: "3. Dịch Vụ Không Khả Dụng",
      s3B: "Trong trường hợp dịch vụ bị gián đoạn kéo dài do lỗi từ ZenQR Menu, bạn có thể liên hệ đội ngũ hỗ trợ để được xem xét hoàn tiền hoặc bồi thường.",

      s4T: "4. Hủy Gói Đăng Ký",
      s4B: "Việc hủy đăng ký sẽ ngăn chặn các lần gia hạn trong tương lai nhưng không tự động đủ điều kiện hoàn tiền cho chu kỳ thanh toán hiện tại.",

      s5T: "5. Liên Hệ Với Chúng Tôi",
      s5B: "Đối với các yêu cầu liên quan đến hoàn tiền, vui lòng liên hệ:",
    },

    cancellation: {
      title: "Chính Sách Hủy",
      updated: "Cập nhật lần cuối: Tháng 5 năm 2026",

      intro:
        "Chính sách này giải thích cách hủy gói đăng ký ZenQR Menu và những gì sẽ xảy ra sau khi hủy.",

      s1T: "1. Hủy Đăng Ký",
      s1B: "Bạn có thể hủy đăng ký bất cứ lúc nào từ bảng điều khiển tài khoản hoặc bằng cách liên hệ đội ngũ hỗ trợ.",

      s2T: "2. Hiệu Lực Sau Khi Hủy",
      s2B: "Sau khi hủy:",

      s2L1: "Sẽ không có khoản thanh toán nào được thực hiện trong tương lai.",
      s2L2: "Các quyền lợi hiện tại vẫn duy trì đến hết chu kỳ thanh toán hiện tại.",
      s2L3: "Quyền truy cập các tính năng cao cấp sẽ kết thúc khi gói đăng ký hết hạn.",

      s3T: "3. Không Hoàn Tiền Một Phần",
      s3B: "ZenQR Menu không hoàn tiền cho phần thời gian chưa sử dụng của gói đăng ký, trừ khi pháp luật yêu cầu.",

      s4T: "4. Thông Tin Liên Hệ",
      s4B: "Để được hỗ trợ hủy đăng ký, vui lòng liên hệ:",
    },

    menuView: {
      invalidLink: "Liên Kết Menu Không Hợp Lệ",
      invalidLinkBody:
        "Mã QR hoặc liên kết này không chứa thông tin nhà hàng. Vui lòng quét mã QR hợp lệ.",

      menuNotFound: "Không Tìm Thấy Menu",
      menuLoadFail:
        "Không thể tải menu. Nhà hàng có thể không tồn tại hoặc liên kết không hợp lệ.",

      tableId: "Mã Bàn",
      table: "Bàn",
      all: "Tất Cả",
      noItems: "Không có món ăn nào trong danh mục này.",

      add: "THÊM",
      viewCart: "Xem Giỏ Hàng →",

      itemsOne: "món",
      itemsOther: "món",

      yourOrder: "Đơn Hàng Của Bạn",
      orderPlaced: "Đặt Hàng Thành Công!",
      orderPlacedSub: "Đơn hàng của bạn đã được gửi tới nhà bếp.",

      each: "mỗi món",

      optionalDetails: "Thông Tin Tùy Chọn",
      name: "Tên",
      phone: "Số Điện Thoại",

      yourName: "Tên của bạn",
      phoneNumber: "Số điện thoại",

      total: "Tổng Cộng",

      placing: "Đang Đặt Hàng...",
      placeOrder: "Đặt Hàng",

      kitchenStatus: "Trạng Thái Nhà Bếp",
      orderHash: "Đơn Hàng #",

      wantMore:
        "Muốn gọi thêm? Hãy thêm món bên dưới và đặt thêm đơn bất cứ lúc nào.",

      dismiss: "Đóng",

      completedTitle: "Hoàn Thành",
      completedSub:
        "Chúc ngon miệng! Bạn có thể tiếp tục gọi món từ menu bên dưới.",

      cancelledTitle: "Đã Hủy",
      cancelledSub: "Vui lòng liên hệ nhân viên nếu cần hỗ trợ.",

      stReceived: "Đã Nhận Đơn",
      stReceivedD: "Đang chờ nhà bếp xác nhận",

      stConfirmed: "Đã Xác Nhận",
      stConfirmedD: "Nhà bếp đã xác nhận đơn hàng của bạn",

      stPreparing: "Đang Chuẩn Bị",
      stPreparingD: "Món ăn của bạn đang được chế biến",

      stReady: "Sẵn Sàng Phục Vụ",
      stReadyD: "Đơn hàng của bạn đang được mang tới bàn",

      stCompleted: "Hoàn Thành",
      stCompletedD: "Chúc ngon miệng! Bàn đã sẵn sàng cho đơn hàng tiếp theo.",
    },
  },
};

const th: Dict = {
  nav: {
    home: "หน้าแรก",
    features: "คุณสมบัติ",
    pricing: "ราคา",
    about: "เกี่ยวกับเรา",
    contact: "ติดต่อเรา",
    dashboard: "แดชบอร์ด",
    login: "เข้าสู่ระบบ",
    logout: "ออกจากระบบ",
    getStarted: "เริ่มต้นฟรี",
    language: "ภาษา",
  },

  footer: {
    tagline:
      "สร้างเมนูดิจิทัลพร้อม QR Code สำหรับร้านอาหารของคุณ ให้บริการแบบไร้สัมผัส ประหยัดต้นทุน และสร้างความประทับใจให้ลูกค้า",
    product: "ผลิตภัณฑ์",
    company: "บริษัท",
    legal: "ข้อมูลทางกฎหมาย",
    howItWorks: "วิธีการทำงาน",
    whatsapp: "WhatsApp",
    privacy: "นโยบายความเป็นส่วนตัว",
    terms: "ข้อกำหนดการให้บริการ",
    refund: "นโยบายการคืนเงิน",
    cancellation: "นโยบายการยกเลิก",
    help: "ช่วยเหลือ",
    rights: "สงวนลิขสิทธิ์",
  },

  landing: {
    heroTitle1: "เมนูดิจิทัล",
    heroTitle2: "ที่ใช้งานง่าย",
    heroSub:
      "สร้างเมนู QR Code สำหรับร้านอาหารของคุณได้ในไม่กี่นาที ลดค่าใช้จ่ายในการพิมพ์ และอัปเดตเมนูได้ทุกเวลา",

    ctaPrimary: "เริ่มต้นฟรี",
    ctaSecondary: "ดูวิธีการทำงาน",

    noCard: "ไม่ต้องใช้บัตรเครดิต • ใช้งานฟรีตลอดไป",

    featuresTitle1: "ทุกสิ่งที่คุณต้องการ",
    featuresTitle2: "สำหรับการเปลี่ยนสู่ดิจิทัล",
    featuresSub:
      "เครื่องมือทรงพลังสำหรับสร้าง จัดการ และแชร์เมนูร้านอาหารของคุณ",

    stepsTitle1: "เริ่มต้นได้ใน",
    stepsTitle2: "3 ขั้นตอนง่ายๆ",
    stepsSub: "จากการสมัครสมาชิกจนถึงการใช้งานเมนูดิจิทัลในเวลาไม่ถึง 10 นาที",

    pricingTitle1: "ราคา",
    pricingTitle2: "ที่โปร่งใส",
    pricingSub: "เริ่มต้นฟรี และอัปเกรดเมื่อธุรกิจของคุณเติบโต",

    popular: "ยอดนิยมที่สุด",

    ctaTitle: "พร้อมยกระดับเมนูของคุณแล้วหรือยัง?",
    ctaSub:
      "เข้าร่วมกับร้านอาหารหลายร้อยแห่งที่ใช้ Zen Menu เพื่อมอบประสบการณ์ที่ดียิ่งขึ้นให้ลูกค้า",
  },

  auth: {
    login: "เข้าสู่ระบบ",
    loggingIn: "กำลังเข้าสู่ระบบ...",
    signup: "สมัครสมาชิก",
    createAccount: "สร้างบัญชี",
    creating: "กำลังสร้างบัญชี...",
    usernameOrEmail: "ชื่อผู้ใช้หรืออีเมล",
    username: "ชื่อผู้ใช้",
    email: "อีเมล",
    password: "รหัสผ่าน",
    confirmPassword: "ยืนยันรหัสผ่าน",
    or: "หรือ",
    forgot: "ลืมรหัสผ่าน?",
    noAccount: "ยังไม่มีบัญชี?",
    haveAccount: "มีบัญชีอยู่แล้ว?",
    signupLink: "สมัครสมาชิก",
    loginLink: "เข้าสู่ระบบ",
    welcomeBack: "ยินดีต้อนรับกลับ!",
    loginFailed: "เข้าสู่ระบบไม่สำเร็จ",

    checkEmail: "ตรวจสอบอีเมลของคุณ",
    checkEmailSub: "คลิกลิงก์ในอีเมลเพื่อยืนยันบัญชีของคุณ",

    sentTo: "เราได้ส่งลิงก์ยืนยันไปยัง",

    goToLogin: "ไปยังหน้าเข้าสู่ระบบ",

    resend: "ส่งอีเมลอีกครั้ง",
    resending: "กำลังส่งใหม่...",

    resentSpam: "ไม่ได้รับอีเมล? โปรดตรวจสอบโฟลเดอร์สแปมหรือส่งใหม่อีกครั้ง",

    emailVerified: "ยืนยันอีเมลสำเร็จ!",
    emailVerifiedSub: "อีเมลของคุณได้รับการยืนยันเรียบร้อยแล้ว",

    continueLogin: "ดำเนินการเข้าสู่ระบบต่อ",
  },

  menu: {
    loading: "กำลังโหลดเมนู...",
    empty: "ไม่มีรายการอาหาร",
    addToCart: "เพิ่มลงตะกร้า",
    viewCart: "ดูตะกร้า",
  },

  common: {
    error: "ข้อผิดพลาด",
    serverError: "ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้",
  },

  dashboard: {
  sidebar: {
    manageMenu: "จัดการเมนู",
    viewOrders: "ดูคำสั่งซื้อ",
    generateQR: "สร้าง QR",
    restaurant: "ร้านอาหาร",
    analytics: "การวิเคราะห์",
  },

  manageMenu: {
    title: "จัดการเมนู",
    createWithAI: "สร้างเมนูด้วย AI",
    category: "หมวดหมู่",
    item: "รายการอาหาร",
    items: "รายการอาหาร",
    addCategory: "เพิ่มหมวดหมู่",
    addItem: "เพิ่มรายการอาหาร",
    editCategory: "แก้ไขหมวดหมู่",
    editItem: "แก้ไขรายการอาหาร",
    deleteCategory: "ลบหมวดหมู่",
    deleteItem: "ลบรายการอาหาร",
    noItems: "ไม่มีรายการอาหาร",
    searchPlaceholder: "ค้นหาเมนู...",
  },

  orders: {
    title: "ดูคำสั่งซื้อ",
    allOrders: "คำสั่งซื้อทั้งหมด",
    newOrder: "คำสั่งซื้อใหม่",
    confirmed: "ยืนยันแล้ว",
    preparing: "กำลังเตรียม",
    ready: "พร้อมเสิร์ฟ",
    completed: "เสร็จสมบูรณ์",
    cancelled: "ยกเลิกแล้ว",
    pending: "รอดำเนินการ",
    table: "โต๊ะ",
    order: "คำสั่งซื้อ",
    customer: "ลูกค้า",
    total: "รวม",
    status: "สถานะ",
    time: "เวลา",
    refresh: "รีเฟรช",
    markReady: "ทำเครื่องหมายว่าพร้อม",
    markCompleted: "ทำเครื่องหมายว่าเสร็จสิ้น",
  },

  qr: {
    title: "สร้าง QR Code",
    chooseStyle: "เลือกสไตล์ QR",
    preview: "ตัวอย่าง",
    addTable: "เพิ่มโต๊ะ",
    table: "โต๊ะ",
    scanToView: "สแกนเพื่อดูเมนู",
    minimal: "มินิมอล",
    dark: "สีเข้ม",
    cool: "ทันสมัย",
    vibrant: "สดใส",
    download: "ดาวน์โหลด",
    delete: "ลบ",
  },

  restaurant: {
    title: "ตั้งค่าร้านอาหาร",
    coverPhoto: "รูปภาพหน้าปก",
    logo: "โลโก้ร้านอาหาร",
    uploadLogo: "คลิกเพื่ออัปโหลดโลโก้ (แนะนำรูปทรงสี่เหลี่ยมจัตุรัส)",
    restaurantName: "ชื่อร้านอาหาร",
    cuisineType: "ประเภทอาหาร",
    address: "ที่อยู่",
    description: "คำอธิบาย",
    phone: "หมายเลขโทรศัพท์",
    email: "อีเมล",
    website: "เว็บไซต์",
    openingHours: "เวลาทำการ",
    save: "บันทึกการเปลี่ยนแปลง",
    saving: "กำลังบันทึก...",
  },

  analytics: {
    title: "การวิเคราะห์",
    totalOrders: "จำนวนคำสั่งซื้อทั้งหมด",
    revenue: "รายได้",
    pending: "รอดำเนินการ",
    completed: "เสร็จสมบูรณ์",
    cancelled: "ยกเลิกแล้ว",
    menuItems: "รายการเมนู",
    categories: "หมวดหมู่",
    tables: "โต๊ะ",
    orders: "คำสั่งซื้อ",
    topOrdered: "เมนูที่สั่งมากที่สุด",
    orderStatus: "สถานะคำสั่งซื้อ",
    today: "วันนี้",
    days7: "7 วัน",
    days30: "30 วัน",
    days90: "90 วัน",
    year: "1 ปี",
  },

  common: {
    add: "เพิ่ม",
    edit: "แก้ไข",
    delete: "ลบ",
    save: "บันทึก",
    cancel: "ยกเลิก",
    close: "ปิด",
    preview: "ตัวอย่าง",
    search: "ค้นหา",
    loading: "กำลังโหลด...",
    yes: "ใช่",
    no: "ไม่",
    confirm: "ยืนยัน",
    back: "ย้อนกลับ",
    next: "ถัดไป",
  },
},

  

  pages: {
    about: {
      title1: "เกี่ยวกับ",
      title2: "ZenQR Menu",
      hero: "พันธกิจของเราคือการยกระดับวิธีที่ร้านอาหารนำเสนอเมนู ให้ทันสมัย รวดเร็ว และไร้สัมผัสมากยิ่งขึ้น",
      storyTitle: "เรื่องราวของเรา",
      storyBody:
        "ZenQR Menu ถูกสร้างขึ้นเพื่อแก้ปัญหาง่ายๆ อย่างหนึ่ง คือ เมนูกระดาษมีต้นทุนสูง อัปเดตยาก และไม่ถูกสุขลักษณะ เราจึงสร้างแพลตฟอร์มที่ช่วยให้ร้านอาหารจัดการเมนู สร้าง QR Code สำหรับแต่ละโต๊ะ และอัปเดตราคาได้แบบเรียลไทม์",
      believeTitle: "สิ่งที่เราเชื่อ",
      believeBody:
        "เทคโนโลยีที่ดีที่สุดคือเทคโนโลยีที่ใช้งานได้อย่างเป็นธรรมชาติ ลูกค้าสามารถสแกน ดูเมนู และสั่งอาหารได้โดยไม่ต้องติดตั้งแอปหรือสมัครสมาชิก",
      cta: "เริ่มต้นใช้งานฟรีวันนี้",
    },

    features: {
      title1: "ทุกสิ่งที่",
      title2: "ร้านอาหารของคุณต้องการ",
      sub: "แพลตฟอร์มเมนูดิจิทัลครบวงจร ตั้งแต่ QR Code ไปจนถึงระบบวิเคราะห์ข้อมูล",
      items: {
        qr: {
          t: "QR Code แบบกำหนดเอง",
          d: "สร้าง QR Code สำหรับแต่ละโต๊ะหรือแต่ละพื้นที่",
        },
        menuMgmt: {
          t: "จัดการเมนู",
          d: "อัปเดตรายการอาหาร ราคา และรูปภาพได้แบบเรียลไทม์",
        },
        mobile: { t: "รองรับมือถือ", d: "แสดงผลสวยงามบนสมาร์ทโฟนทุกเครื่อง" },
        analytics: {
          t: "ระบบวิเคราะห์",
          d: "ติดตามยอดสแกน ยอดเข้าชม และเมนูยอดนิยม",
        },
        brand: { t: "ปรับแต่งแบรนด์", d: "ใช้โลโก้และสีประจำร้านของคุณ" },
        secure: {
          t: "ปลอดภัยและเชื่อถือได้",
          d: "โฮสติ้งคุณภาพสูงพร้อมระบบสำรองข้อมูล",
        },
        instant: {
          t: "อัปเดตทันที",
          d: "เปลี่ยนแปลงเมนูแล้วลูกค้าเห็นได้ทันที",
        },
        kitchen: { t: "ระบบจัดการครัว", d: "จัดการคำสั่งซื้อแบบเรียลไทม์" },
        tracking: {
          t: "ติดตามคำสั่งซื้อ",
          d: "ลูกค้าสามารถติดตามสถานะอาหารได้",
        },
        multi: { t: "หลายภาษา", d: "แสดงเมนูตามภาษาของลูกค้า" },
        payments: {
          t: "ระบบชำระเงิน",
          d: "รองรับการชำระเงินออนไลน์อย่างปลอดภัย",
        },
        support: { t: "ซัพพอร์ตฟรี", d: "ช่วยเหลือในการติดตั้งและใช้งาน" },
      },
    },

    pricing: {
      title1: "ราคา",
      title2: "ที่ชัดเจนและโปร่งใส",
      sub: "เริ่มต้นฟรี และอัปเกรดตามการเติบโตของธุรกิจ",
      secured:
        "🔒 ชำระเงินปลอดภัยผ่าน Razorpay • ไม่มีค่าใช้จ่ายแอบแฝง • ยกเลิกได้ทุกเมื่อ",
      processing: "กำลังดำเนินการ...",
      activePlan: "✓ แผนที่ใช้งานอยู่",
      currentHigher: "แผนปัจจุบันสูงกว่า",
      startFree: "เริ่มต้นฟรี",
      contactUs: "ติดต่อเรา",
      upgrade: "อัปเกรด",
      subscribe: "สมัครใช้งาน",
      subscribeNow: "สมัครตอนนี้",
      currentPlan: "แผนปัจจุบัน",
      mostPopular: "ยอดนิยมที่สุด",
      upTo: "สูงสุด",
      tables: "โต๊ะ",
    },

    contact: {
      heroT1: "ติดต่อ",
      heroT2: "เรา",
      heroSub: "มีคำถามหรือต้องการดูตัวอย่างการใช้งาน? เรายินดีช่วยเหลือคุณ",
      chatWa: "แชทผ่าน WhatsApp",
      sendMsgBtn: "ส่งข้อความ",

      methods: {
        emailT: "อีเมล",
        emailD: "สอบถามข้อมูลและการสนับสนุน",
        waT: "WhatsApp",
        waD: "ตอบกลับรวดเร็ว",
        chatT: "แชทสด",
        chatD: "ช่วยเหลือทันที",
        chatDetail: "เปิด WhatsApp",
        mapT: "ที่อยู่",
        mapD: "ประเทศอินเดีย",
        mapDetail: "เมืองไมซอร์",
      },

      sendT1: "ส่ง",
      sendT2: "ข้อความถึงเรา",
      sendSub: "กรอกแบบฟอร์ม แล้วเราจะติดต่อกลับโดยเร็วที่สุด",
      sent: "ส่งข้อความสำเร็จ!",
      sentBody: "ขอบคุณที่ติดต่อเรา",
      sendAnother: "ส่งข้อความอีกครั้ง",

      fName: "ชื่อ *",
      fEmail: "อีเมล *",
      fPhone: "เบอร์โทรศัพท์",
      fRest: "ชื่อร้านอาหาร",
      fMsg: "ข้อความ *",

      fNamePh: "ชื่อของคุณ",
      fEmailPh: "you@example.com",
      fPhonePh: "+66...",
      fRestPh: "ชื่อร้านอาหาร",
      fMsgPh: "รายละเอียดที่ต้องการสอบถาม",

      sending: "กำลังส่ง...",
      sendBtn: "ส่งข้อความ",

      demoT1: "จอง",
      demoT2: "เดโมฟรี",
      demoSub: "ดูการทำงานของ ZenQR Menu แบบสด",
      demoFeat1: "สาธิตแบบส่วนตัว",
      demoFeat2: "ช่วยตั้งค่าระบบ",
      demoFeat3: "ไม่มีข้อผูกมัด",
      demoFeat4: "ใช้เวลาเพียง 15 นาที",
      demoBtn: "จองเดโม",

      whyTitle: "เหตุผลที่ร้านอาหารเลือกเรา",
      stat1L: "100+ ร้านอาหาร",
      stat1S: "ไว้วางใจเรา",
      stat2L: "<10 นาที",
      stat2S: "เริ่มต้นใช้งานได้",
      stat3L: "4.9/5",
      stat3S: "ความพึงพอใจของลูกค้า",
      stat4L: "99.9%",
      stat4S: "ความพร้อมในการให้บริการ",

      testT1: "ได้รับความไว้วางใจจาก",
      testT2: "เจ้าของร้านอาหาร",
      testSub: "ดูความคิดเห็นจากลูกค้าของเรา",

      faqT1: "คำถาม",
      faqT2: "ที่พบบ่อย",

      mapT1: "ค้นหา",
      mapT2: "เรา",
      mapSub: "ไมซอร์ ประเทศอินเดีย",

      requiredFields: "กรุณากรอกข้อมูลที่จำเป็นให้ครบ",
      openingWa: "กำลังเปิด WhatsApp...",
      failed: "เกิดข้อผิดพลาดบางอย่าง",
    },

    privacy: {
      title: "นโยบายความเป็นส่วนตัว",
      updated: "อัปเดตล่าสุด: พฤษภาคม 2026",

      s1T: "ข้อมูลที่เราเก็บรวบรวม",
      s1B: "เราเก็บข้อมูลบัญชีผู้ใช้และข้อมูลเมนูที่คุณให้ไว้",

      s2T: "การใช้ข้อมูล",
      s2B: "เราใช้ข้อมูลเพื่อให้บริการ ดูแล และปรับปรุงระบบของเรา",

      s3T: "การแบ่งปันข้อมูล",
      s3B: "เราไม่ขายข้อมูลส่วนบุคคลของคุณให้บุคคลที่สาม",

      s4T: "สิทธิของคุณ",
      s4B: "คุณสามารถขอส่งออกหรือลบข้อมูลของคุณได้ทุกเมื่อ",

      s5T: "ติดต่อเรา",
      s5B: "หากมีคำถามเกี่ยวกับความเป็นส่วนตัว กรุณาติดต่อ hello@zenqrmenu.com",
    },

    terms: {
      title: "ข้อกำหนดการให้บริการ",
      updated: "อัปเดตล่าสุด: พฤษภาคม 2026",

      s1T: "1. การยอมรับ",
      s1B: "เมื่อคุณใช้งาน ZenQR Menu ถือว่าคุณยอมรับข้อกำหนดเหล่านี้",

      s2T: "2. การสมัครสมาชิก",
      s2B: "แพ็กเกจแบบชำระเงินจะต่ออายุรายเดือนผ่าน Razorpay และสามารถยกเลิกได้ทุกเมื่อ",

      s3T: "3. การใช้งานที่เหมาะสม",
      s3B: "ห้ามใช้บริการเพื่อเนื้อหาที่ผิดกฎหมายหรือรบกวนการทำงานของระบบ",

      s4T: "4. การคืนเงิน",
      s4B: "คำขอคืนเงินภายใน 7 วันหลังการชำระเงินจะได้รับการพิจารณาเป็นรายกรณี",

      s5T: "5. ความรับผิด",
      s5B: "บริการนี้ให้ใช้งานตามสภาพที่เป็นอยู่ และเราไม่รับผิดชอบต่อความเสียหายทางอ้อม",

      s6T: "6. ติดต่อ",
      s6B: "หากมีคำถาม กรุณาส่งอีเมลถึง hello@zenqrmenu.com",
    },

    refund: {
      title: "นโยบายการคืนเงิน",
      updated: "อัปเดตล่าสุด: พฤษภาคม 2026",

      intro:
        "ZenQR Menu มุ่งมั่นในการให้บริการเมนูดิจิทัลและระบบจัดการร้านอาหารที่มีคุณภาพ นโยบายนี้อธิบายเงื่อนไขในการคืนเงิน",

      s1T: "1. การชำระค่าสมัครสมาชิก",
      s1B: "โดยทั่วไปค่าบริการจะไม่สามารถขอคืนได้หลังจากเปิดใช้งานแพ็กเกจแล้ว",

      s2T: "2. การชำระเงินซ้ำ",
      s2B: "หากเกิดการชำระเงินซ้ำเนื่องจากข้อผิดพลาดทางเทคนิค เราจะคืนเงินหลังการตรวจสอบ",

      s3T: "3. ระบบไม่พร้อมใช้งาน",
      s3B: "หากบริการไม่สามารถใช้งานได้เป็นเวลานานเนื่องจากปัญหาของ ZenQR Menu คุณสามารถติดต่อทีมงานเพื่อขอพิจารณาคืนเงินได้",

      s4T: "4. การยกเลิกแพ็กเกจ",
      s4B: "การยกเลิกจะหยุดการต่ออายุในอนาคต แต่ไม่รับประกันการคืนเงินสำหรับรอบบิลปัจจุบัน",

      s5T: "5. ติดต่อเรา",
      s5B: "สำหรับคำถามเกี่ยวกับการคืนเงิน กรุณาติดต่อ",
    },

    cancellation: {
      title: "นโยบายการยกเลิก",
      updated: "อัปเดตล่าสุด: พฤษภาคม 2026",

      intro:
        "นโยบายนี้อธิบายวิธีการยกเลิกการสมัครใช้งาน ZenQR Menu และผลหลังการยกเลิก",

      s1T: "1. การยกเลิกการสมัครสมาชิก",
      s1B: "คุณสามารถยกเลิกการสมัครสมาชิกได้ทุกเมื่อผ่านแดชบอร์ดหรือทีมสนับสนุน",

      s2T: "2. ผลหลังการยกเลิก",
      s2B: "เมื่อยกเลิกแล้ว:",

      s2L1: "จะไม่มีการเรียกเก็บเงินในอนาคต",
      s2L2: "สิทธิประโยชน์จะยังคงใช้งานได้จนจบรอบบิลปัจจุบัน",
      s2L3: "ฟีเจอร์พรีเมียมจะสิ้นสุดเมื่อแพ็กเกจหมดอายุ",

      s3T: "3. ไม่มีการคืนเงินบางส่วน",
      s3B: "เราไม่คืนเงินสำหรับระยะเวลาที่เหลืออยู่ของแพ็กเกจ เว้นแต่กฎหมายกำหนด",

      s4T: "4. ข้อมูลการติดต่อ",
      s4B: "หากต้องการความช่วยเหลือเกี่ยวกับการยกเลิก กรุณาติดต่อ",
    },

    menuView: {
      invalidLink: "ลิงก์เมนูไม่ถูกต้อง",
      invalidLinkBody:
        "QR Code หรือลิงก์นี้ไม่มีข้อมูลร้านอาหาร กรุณาสแกน QR Code ที่ถูกต้อง",

      menuNotFound: "ไม่พบเมนู",
      menuLoadFail:
        "ไม่สามารถโหลดเมนูได้ ร้านอาหารอาจไม่มีอยู่หรือ URL ไม่ถูกต้อง",

      tableId: "รหัสโต๊ะ",
      table: "โต๊ะ",
      all: "ทั้งหมด",
      noItems: "ไม่มีรายการอาหารในหมวดหมู่นี้",

      add: "เพิ่ม",
      viewCart: "ดูตะกร้า →",

      itemsOne: "รายการ",
      itemsOther: "รายการ",

      yourOrder: "คำสั่งซื้อของคุณ",
      orderPlaced: "สั่งซื้อสำเร็จ!",
      orderPlacedSub: "คำสั่งซื้อของคุณถูกส่งไปยังครัวแล้ว",

      each: "ต่อรายการ",

      optionalDetails: "ข้อมูลเพิ่มเติม",
      name: "ชื่อ",
      phone: "เบอร์โทรศัพท์",

      yourName: "ชื่อของคุณ",
      phoneNumber: "เบอร์โทรศัพท์",

      total: "รวมทั้งหมด",

      placing: "กำลังส่งคำสั่งซื้อ...",
      placeOrder: "สั่งอาหาร",

      kitchenStatus: "สถานะครัว",
      orderHash: "คำสั่งซื้อ #",

      wantMore:
        "ต้องการสั่งเพิ่มหรือไม่? คุณสามารถเพิ่มรายการและสั่งใหม่ได้ทุกเวลา",

      dismiss: "ปิด",

      completedTitle: "เสร็จสิ้น",
      completedSub: "ขอให้อร่อย! คุณสามารถสั่งอาหารเพิ่มเติมได้ทุกเวลา",

      cancelledTitle: "ยกเลิกแล้ว",
      cancelledSub: "กรุณาติดต่อพนักงานหากต้องการความช่วยเหลือ",

      stReceived: "รับคำสั่งซื้อแล้ว",
      stReceivedD: "กำลังรอการยืนยันจากครัว",

      stConfirmed: "ยืนยันแล้ว",
      stConfirmedD: "ครัวยืนยันคำสั่งซื้อของคุณแล้ว",

      stPreparing: "กำลังเตรียมอาหาร",
      stPreparingD: "อาหารของคุณกำลังถูกจัดเตรียม",

      stReady: "พร้อมเสิร์ฟ",
      stReadyD: "อาหารกำลังถูกนำไปที่โต๊ะของคุณ",

      stCompleted: "เสร็จสิ้น",
      stCompletedD: "ขอให้อร่อย! โต๊ะพร้อมสำหรับการสั่งครั้งถัดไป",
    },
  },
};

const bn: Dict = {
  nav: {
    home: "হোম",
    features: "বৈশিষ্ট্য",
    pricing: "মূল্য পরিকল্পনা",
    about: "আমাদের সম্পর্কে",
    contact: "যোগাযোগ",
    dashboard: "ড্যাশবোর্ড",
    login: "লগইন",
    logout: "লগআউট",
    getStarted: "বিনামূল্যে শুরু করুন",
    language: "ভাষা",
  },

  footer: {
    tagline:
      "আপনার রেস্টুরেন্টের জন্য QR কোডসহ সুন্দর ডিজিটাল মেনু তৈরি করুন। কনট্যাক্টলেস সেবা দিন, খরচ কমান এবং গ্রাহকদের সন্তুষ্ট করুন।",
    product: "পণ্য",
    company: "কোম্পানি",
    legal: "আইনি",
    howItWorks: "কিভাবে কাজ করে",
    whatsapp: "WhatsApp",
    privacy: "গোপনীয়তা নীতি",
    terms: "সেবার শর্তাবলী",
    refund: "রিফান্ড নীতি",
    cancellation: "বাতিলকরণ নীতি",
    help: "সহায়তা",
    rights: "সর্বস্বত্ব সংরক্ষিত।",
  },

  landing: {
    heroTitle1: "ডিজিটাল মেনু,",
    heroTitle2: "সহজে তৈরি",
    heroSub:
      "মাত্র কয়েক মিনিটে আপনার রেস্টুরেন্টের জন্য সুন্দর QR মেনু তৈরি করুন। প্রিন্টিং খরচ কমান এবং যেকোনো সময় মেনু আপডেট করুন।",

    ctaPrimary: "বিনামূল্যে শুরু করুন",
    ctaSecondary: "কিভাবে কাজ করে দেখুন",

    noCard: "কোনো ক্রেডিট কার্ড প্রয়োজন নেই • আজীবন ফ্রি প্ল্যান",

    featuresTitle1: "ডিজিটাল হওয়ার জন্য",
    featuresTitle2: "প্রয়োজনীয় সবকিছু",
    featuresSub:
      "রেস্টুরেন্ট মেনু তৈরি, পরিচালনা এবং শেয়ার করার জন্য শক্তিশালী টুল।",

    stepsTitle1: "শুরু করুন",
    stepsTitle2: "৩টি সহজ ধাপে",
    stepsSub: "সাইনআপ থেকে ডিজিটাল মেনু চালু করা পর্যন্ত ১০ মিনিটেরও কম সময়ে।",

    pricingTitle1: "সহজ",
    pricingTitle2: "ও স্বচ্ছ মূল্য",
    pricingSub:
      "বিনামূল্যে শুরু করুন এবং ব্যবসা বাড়ার সাথে সাথে আপগ্রেড করুন।",

    popular: "সবচেয়ে জনপ্রিয়",

    ctaTitle: "আপনার মেনুকে আধুনিক করতে প্রস্তুত?",
    ctaSub:
      "শত শত রেস্টুরেন্ট ইতিমধ্যেই Zen Menu ব্যবহার করে উন্নত গ্রাহক অভিজ্ঞতা প্রদান করছে।",
  },

  auth: {
    login: "লগইন",
    loggingIn: "লগইন হচ্ছে...",
    signup: "সাইন আপ",
    createAccount: "অ্যাকাউন্ট তৈরি করুন",
    creating: "অ্যাকাউন্ট তৈরি হচ্ছে...",
    usernameOrEmail: "ইউজারনেম অথবা ইমেইল",
    username: "ইউজারনেম",
    email: "ইমেইল",
    password: "পাসওয়ার্ড",
    confirmPassword: "পাসওয়ার্ড নিশ্চিত করুন",
    or: "অথবা",
    forgot: "পাসওয়ার্ড ভুলে গেছেন?",
    noAccount: "অ্যাকাউন্ট নেই?",
    haveAccount: "ইতিমধ্যে অ্যাকাউন্ট আছে?",
    signupLink: "সাইন আপ",
    loginLink: "লগইন",
    welcomeBack: "আবার স্বাগতম!",
    loginFailed: "লগইন ব্যর্থ হয়েছে",

    checkEmail: "ইমেইল চেক করুন",
    checkEmailSub: "আপনার অ্যাকাউন্ট যাচাই করতে ইমেইলের লিংকে ক্লিক করুন।",

    sentTo: "যাচাইকরণ লিংক পাঠানো হয়েছে",

    goToLogin: "লগইন পেজে যান",

    resend: "পুনরায় ইমেইল পাঠান",
    resending: "পাঠানো হচ্ছে...",

    resentSpam: "ইমেইল পাননি? স্প্যাম ফোল্ডার দেখুন অথবা আবার পাঠান।",

    emailVerified: "ইমেইল যাচাই সম্পন্ন!",
    emailVerifiedSub: "আপনার ইমেইল সফলভাবে যাচাই করা হয়েছে।",

    continueLogin: "লগইন চালিয়ে যান",
  },

  menu: {
    loading: "মেনু লোড হচ্ছে...",
    empty: "কোনো আইটেম উপলব্ধ নেই।",
    addToCart: "কার্টে যোগ করুন",
    viewCart: "কার্ট দেখুন",
  },

  common: {
    error: "ত্রুটি",
    serverError: "সার্ভারের সাথে সংযোগ করা যায়নি।",
  },

  dashboard: {
  sidebar: {
    manageMenu: "মেনু পরিচালনা",
    viewOrders: "অর্ডার দেখুন",
    generateQR: "QR তৈরি করুন",
    restaurant: "রেস্তোরাঁ",
    analytics: "বিশ্লেষণ",
  },

  manageMenu: {
    title: "মেনু পরিচালনা",
    createWithAI: "AI দিয়ে মেনু তৈরি করুন",
    category: "বিভাগ",
    item: "আইটেম",
    items: "আইটেম",
    addCategory: "বিভাগ যোগ করুন",
    addItem: "আইটেম যোগ করুন",
    editCategory: "বিভাগ সম্পাদনা করুন",
    editItem: "আইটেম সম্পাদনা করুন",
    deleteCategory: "বিভাগ মুছুন",
    deleteItem: "আইটেম মুছুন",
    noItems: "কোনো আইটেম উপলব্ধ নেই",
    searchPlaceholder: "মেনুতে অনুসন্ধান করুন...",
  },

  orders: {
    title: "অর্ডার দেখুন",
    allOrders: "সমস্ত অর্ডার",
    newOrder: "নতুন অর্ডার",
    confirmed: "নিশ্চিত",
    preparing: "প্রস্তুত হচ্ছে",
    ready: "প্রস্তুত",
    completed: "সম্পন্ন",
    cancelled: "বাতিল",
    pending: "অপেক্ষমাণ",
    table: "টেবিল",
    order: "অর্ডার",
    customer: "গ্রাহক",
    total: "মোট",
    status: "অবস্থা",
    time: "সময়",
    refresh: "রিফ্রেশ",
    markReady: "প্রস্তুত হিসেবে চিহ্নিত করুন",
    markCompleted: "সম্পন্ন হিসেবে চিহ্নিত করুন",
  },

  qr: {
    title: "QR কোড তৈরি করুন",
    chooseStyle: "QR স্টাইল নির্বাচন করুন",
    preview: "প্রিভিউ",
    addTable: "টেবিল যোগ করুন",
    table: "টেবিল",
    scanToView: "মেনু দেখতে স্ক্যান করুন",
    minimal: "সাধারণ",
    dark: "ডার্ক",
    cool: "আধুনিক",
    vibrant: "রঙিন",
    download: "ডাউনলোড",
    delete: "মুছুন",
  },

  restaurant: {
    title: "রেস্তোরাঁ সেটিংস",
    coverPhoto: "কভার ছবি",
    logo: "রেস্তোরাঁর লোগো",
    uploadLogo: "লোগো আপলোড করতে ক্লিক করুন (বর্গাকার ছবি সুপারিশ করা হয়)",
    restaurantName: "রেস্তোরাঁর নাম",
    cuisineType: "খাবারের ধরন",
    address: "ঠিকানা",
    description: "বিবরণ",
    phone: "ফোন নম্বর",
    email: "ইমেইল",
    website: "ওয়েবসাইট",
    openingHours: "খোলার সময়",
    save: "পরিবর্তন সংরক্ষণ করুন",
    saving: "সংরক্ষণ করা হচ্ছে...",
  },

  analytics: {
    title: "বিশ্লেষণ",
    totalOrders: "মোট অর্ডার",
    revenue: "আয়",
    pending: "অপেক্ষমাণ",
    completed: "সম্পন্ন",
    cancelled: "বাতিল",
    menuItems: "মেনু আইটেম",
    categories: "বিভাগ",
    tables: "টেবিল",
    orders: "অর্ডার",
    topOrdered: "সবচেয়ে বেশি অর্ডারকৃত আইটেম",
    orderStatus: "অর্ডারের অবস্থা",
    today: "আজ",
    days7: "৭ দিন",
    days30: "৩০ দিন",
    days90: "৯০ দিন",
    year: "১ বছর",
  },

  common: {
    add: "যোগ করুন",
    edit: "সম্পাদনা",
    delete: "মুছুন",
    save: "সংরক্ষণ করুন",
    cancel: "বাতিল",
    close: "বন্ধ করুন",
    preview: "প্রিভিউ",
    search: "অনুসন্ধান",
    loading: "লোড হচ্ছে...",
    yes: "হ্যাঁ",
    no: "না",
    confirm: "নিশ্চিত করুন",
    back: "পিছনে",
    next: "পরবর্তী",
  },
},

  

  pages: {
    about: {
      title1: "আমাদের সম্পর্কে",
      title2: "ZenQR Menu",
      hero: "আমাদের লক্ষ্য হলো রেস্টুরেন্টগুলো কীভাবে তাদের মেনু উপস্থাপন করে তা আধুনিক করা, যাতে গ্রাহকরা আরও দ্রুত, সহজ এবং কনট্যাক্টলেস অভিজ্ঞতা পান।",
      storyTitle: "আমাদের গল্প",
      storyBody:
        "ZenQR Menu তৈরি করা হয়েছে একটি সাধারণ সমস্যার সমাধানের জন্য: কাগজের মেনু ব্যয়বহুল, আপডেট করা কঠিন এবং স্বাস্থ্যসম্মত নয়। আমরা এমন একটি প্ল্যাটফর্ম তৈরি করেছি যেখানে রেস্টুরেন্টগুলো সহজেই মেনু পরিচালনা করতে, প্রতিটি টেবিলের জন্য QR কোড তৈরি করতে এবং রিয়েল-টাইমে আপডেট করতে পারে।",
      believeTitle: "আমরা যা বিশ্বাস করি",
      believeBody:
        "সেরা প্রযুক্তি হলো সেই প্রযুক্তি যা ব্যবহারকারীর জন্য সহজ ও স্বাভাবিক। গ্রাহকরা কোনো অ্যাপ ইনস্টল বা অ্যাকাউন্ট তৈরি ছাড়াই মেনু দেখতে এবং অর্ডার করতে পারবেন।",
      cta: "আজই বিনামূল্যে শুরু করুন",
    },

    features: {
      title1: "আপনার রেস্টুরেন্টের জন্য",
      title2: "প্রয়োজনীয় সবকিছু",
      sub: "QR কোড থেকে অ্যানালিটিক্স পর্যন্ত সম্পূর্ণ ডিজিটাল মেনু সমাধান।",
      items: {
        qr: {
          t: "কাস্টম QR কোড",
          d: "প্রতিটি টেবিল বা লোকেশনের জন্য QR কোড তৈরি করুন।",
        },
        menuMgmt: {
          t: "মেনু ম্যানেজমেন্ট",
          d: "খাবার, ক্যাটাগরি, মূল্য এবং ছবি সহজে আপডেট করুন।",
        },
        mobile: {
          t: "মোবাইল উপযোগী",
          d: "সব ধরনের স্মার্টফোনে দ্রুত ও সুন্দরভাবে কাজ করে।",
        },
        analytics: {
          t: "অ্যানালিটিক্স",
          d: "স্ক্যান, ভিউ এবং জনপ্রিয় আইটেম ট্র্যাক করুন।",
        },
        brand: {
          t: "ব্র্যান্ড কাস্টমাইজেশন",
          d: "আপনার রেস্টুরেন্টের রং ও লোগো ব্যবহার করুন।",
        },
        secure: {
          t: "নিরাপদ ও নির্ভরযোগ্য",
          d: "প্রফেশনাল হোস্টিং এবং ব্যাকআপ সুবিধা।",
        },
        instant: {
          t: "তাৎক্ষণিক আপডেট",
          d: "মেনু পরিবর্তন করলে গ্রাহকরা সাথে সাথেই দেখতে পাবেন।",
        },
        kitchen: {
          t: "কিচেন ম্যানেজমেন্ট",
          d: "রিয়েল-টাইমে অর্ডার পরিচালনা করুন।",
        },
        tracking: {
          t: "অর্ডার ট্র্যাকিং",
          d: "গ্রাহকরা অর্ডারের অবস্থা দেখতে পারবেন।",
        },
        multi: { t: "বহুভাষিক মেনু", d: "গ্রাহকের ভাষায় মেনু প্রদর্শন করুন।" },
        payments: {
          t: "ইন্টিগ্রেটেড পেমেন্ট",
          d: "নিরাপদ অনলাইন পেমেন্ট গ্রহণ করুন।",
        },
        support: { t: "ফ্রি সাপোর্ট", d: "সেটআপ এবং চলমান সহায়তা।" },
      },
    },

    pricing: {
      title1: "সহজ",
      title2: "ও স্বচ্ছ মূল্য",
      sub: "বিনামূল্যে শুরু করুন এবং ব্যবসা বাড়ার সাথে সাথে আপগ্রেড করুন।",
      secured:
        "🔒 Razorpay দ্বারা সুরক্ষিত পেমেন্ট • কোনো গোপন চার্জ নেই • যেকোনো সময় বাতিল করুন",
      processing: "প্রসেস করা হচ্ছে...",
      activePlan: "✓ সক্রিয় প্ল্যান",
      currentHigher: "বর্তমান প্ল্যান উচ্চতর",
      startFree: "বিনামূল্যে শুরু করুন",
      contactUs: "যোগাযোগ করুন",
      upgrade: "আপগ্রেড",
      subscribe: "সাবস্ক্রাইব করুন",
      subscribeNow: "এখনই সাবস্ক্রাইব করুন",
      currentPlan: "বর্তমান প্ল্যান",
      mostPopular: "সবচেয়ে জনপ্রিয়",
      upTo: "সর্বোচ্চ",
      tables: "টেবিল",
    },

    contact: {
      heroT1: "যোগাযোগ",
      heroT2: "করুন",
      heroSub: "কোনো প্রশ্ন আছে বা ডেমো দেখতে চান? আমরা সাহায্য করতে প্রস্তুত।",
      chatWa: "WhatsApp-এ চ্যাট করুন",
      sendMsgBtn: "বার্তা পাঠান",

      methods: {
        emailT: "ইমেইল",
        emailD: "সাপোর্ট এবং ব্যবসায়িক জিজ্ঞাসা",
        waT: "WhatsApp",
        waD: "দ্রুত উত্তর",
        chatT: "লাইভ চ্যাট",
        chatD: "তাৎক্ষণিক সহায়তা",
        chatDetail: "WhatsApp খুলুন",
        mapT: "ঠিকানা",
        mapD: "ভারত",
        mapDetail: "মাইসোর",
      },

      sendT1: "আমাদের",
      sendT2: "বার্তা পাঠান",
      sendSub: "ফর্ম পূরণ করুন, আমরা যত দ্রুত সম্ভব উত্তর দেব।",
      sent: "বার্তা পাঠানো হয়েছে!",
      sentBody: "যোগাযোগ করার জন্য ধন্যবাদ।",
      sendAnother: "আরেকটি বার্তা পাঠান",

      fName: "নাম *",
      fEmail: "ইমেইল *",
      fPhone: "ফোন নম্বর",
      fRest: "রেস্টুরেন্টের নাম",
      fMsg: "বার্তা *",

      fNamePh: "আপনার নাম",
      fEmailPh: "you@example.com",
      fPhonePh: "+880...",
      fRestPh: "রেস্টুরেন্টের নাম",
      fMsgPh: "আপনার প্রয়োজন বর্ণনা করুন",

      sending: "পাঠানো হচ্ছে...",
      sendBtn: "পাঠান",

      demoT1: "বিনামূল্যে",
      demoT2: "ডেমো বুক করুন",
      demoSub: "ZenQR Menu কীভাবে কাজ করে তা দেখুন।",
      demoFeat1: "ব্যক্তিগত উপস্থাপনা",
      demoFeat2: "সেটআপ সহায়তা",
      demoFeat3: "কোনো বাধ্যবাধকতা নেই",
      demoFeat4: "মাত্র ১৫ মিনিট",
      demoBtn: "ডেমো বুক করুন",

      whyTitle: "রেস্টুরেন্টগুলো কেন আমাদের বেছে নেয়",
      stat1L: "100+ রেস্টুরেন্ট",
      stat1S: "আমাদের বিশ্বাস করে",
      stat2L: "<10 মিনিট",
      stat2S: "সেটআপ সময়",
      stat3L: "4.9/5",
      stat3S: "গ্রাহক সন্তুষ্টি",
      stat4L: "99.9%",
      stat4S: "সার্ভিস আপটাইম",

      testT1: "রেস্টুরেন্ট",
      testT2: "মালিকদের পছন্দ",
      testSub: "আমাদের গ্রাহকরা কী বলছেন দেখুন।",

      faqT1: "প্রায়শই জিজ্ঞাসিত",
      faqT2: "প্রশ্নাবলী",

      mapT1: "আমাদের",
      mapT2: "খুঁজুন",
      mapSub: "মাইসোর, ভারত",

      requiredFields: "সব প্রয়োজনীয় ঘর পূরণ করুন",
      openingWa: "WhatsApp খোলা হচ্ছে...",
      failed: "কিছু সমস্যা হয়েছে।",
    },

    privacy: {
      title: "গোপনীয়তা নীতি",
      updated: "সর্বশেষ আপডেট: মে ২০২৬",
      s1T: "সংগৃহীত তথ্য",
      s1B: "আমরা অ্যাকাউন্ট তথ্য এবং আপনার প্রদত্ত মেনু ডেটা সংগ্রহ করি।",
      s2T: "ডেটার ব্যবহার",
      s2B: "আমরা সেবা প্রদান, রক্ষণাবেক্ষণ এবং উন্নতির জন্য ডেটা ব্যবহার করি।",
      s3T: "ডেটা শেয়ারিং",
      s3B: "আমরা কখনোই আপনার ব্যক্তিগত তথ্য তৃতীয় পক্ষের কাছে বিক্রি করি না।",
      s4T: "আপনার অধিকার",
      s4B: "আপনি যেকোনো সময় আপনার ডেটা রপ্তানি বা মুছে ফেলার অনুরোধ করতে পারেন।",
      s5T: "যোগাযোগ",
      s5B: "গোপনীয়তা সম্পর্কিত প্রশ্নের জন্য hello@zenqrmenu.com এ যোগাযোগ করুন।",
    },

    terms: {
      title: "সেবার শর্তাবলী",
      updated: "সর্বশেষ আপডেট: মে ২০২৬",
      s1T: "১. গ্রহণযোগ্যতা",
      s1B: "ZenQR Menu ব্যবহার করার মাধ্যমে আপনি এই শর্তাবলী মেনে নিচ্ছেন।",
      s2T: "২. সাবস্ক্রিপশন",
      s2B: "পেইড প্ল্যান Razorpay-এর মাধ্যমে মাসিক নবায়ন হয়।",
      s3T: "৩. গ্রহণযোগ্য ব্যবহার",
      s3B: "অবৈধ কনটেন্ট বা প্ল্যাটফর্মের ক্ষতিকর ব্যবহারের অনুমতি নেই।",
      s4T: "৪. রিফান্ড",
      s4B: "পেমেন্টের ৭ দিনের মধ্যে রিফান্ড অনুরোধ পৃথকভাবে পর্যালোচনা করা হবে।",
      s5T: "৫. দায়বদ্ধতা",
      s5B: "সেবা 'যেমন আছে' ভিত্তিতে প্রদান করা হয়।",
      s6T: "৬. যোগাযোগ",
      s6B: "প্রশ্নের জন্য hello@zenqrmenu.com এ ইমেইল করুন।",
    },

    refund: {
      title: "রিফান্ড নীতি",
      updated: "সর্বশেষ আপডেট: মে ২০২৬",
      intro:
        "ZenQR Menu নির্ভরযোগ্য ডিজিটাল মেনু এবং রেস্টুরেন্ট ম্যানেজমেন্ট সেবা প্রদানে প্রতিশ্রুতিবদ্ধ।",
      s1T: "১. সাবস্ক্রিপশন পেমেন্ট",
      s1B: "সক্রিয় হওয়ার পর সাধারণত সাবস্ক্রিপশন ফি ফেরতযোগ্য নয়।",
      s2T: "২. ডুপ্লিকেট পেমেন্ট",
      s2B: "প্রযুক্তিগত ত্রুটির কারণে দ্বৈত পেমেন্ট হলে যাচাইয়ের পর ফেরত দেওয়া হবে।",
      s3T: "৩. সেবা অনুপলব্ধতা",
      s3B: "ZenQR Menu-এর কারণে দীর্ঘমেয়াদী সেবা ব্যাহত হলে রিফান্ড বিবেচনা করা হতে পারে।",
      s4T: "৪. সাবস্ক্রিপশন বাতিল",
      s4B: "বাতিল করলে ভবিষ্যতের নবায়ন বন্ধ হবে, তবে বর্তমান বিলিং সময়ের জন্য স্বয়ংক্রিয় রিফান্ড হবে না।",
      s5T: "৫. যোগাযোগ করুন",
      s5B: "রিফান্ড সংক্রান্ত প্রশ্নের জন্য যোগাযোগ করুন:",
    },

    cancellation: {
      title: "বাতিলকরণ নীতি",
      updated: "সর্বশেষ আপডেট: মে ২০২৬",
      intro:
        "এই নীতিতে ZenQR Menu সাবস্ক্রিপশন বাতিল করার পদ্ধতি ব্যাখ্যা করা হয়েছে।",
      s1T: "১. সাবস্ক্রিপশন বাতিল",
      s1B: "আপনি যেকোনো সময় ড্যাশবোর্ড বা সাপোর্ট টিমের মাধ্যমে বাতিল করতে পারবেন।",
      s2T: "২. বাতিলের প্রভাব",
      s2B: "বাতিলের পর:",
      s2L1: "ভবিষ্যতে কোনো বিল করা হবে না।",
      s2L2: "বর্তমান সুবিধাগুলো বিলিং চক্র শেষ হওয়া পর্যন্ত চালু থাকবে।",
      s2L3: "প্রিমিয়াম সুবিধা সাবস্ক্রিপশন শেষ হলে বন্ধ হবে।",
      s3T: "৩. আংশিক রিফান্ড নেই",
      s3B: "আইন দ্বারা প্রয়োজন না হলে আংশিক রিফান্ড দেওয়া হয় না।",
      s4T: "৪. যোগাযোগের তথ্য",
      s4B: "বাতিলকরণ সহায়তার জন্য যোগাযোগ করুন:",
    },

    menuView: {
      invalidLink: "অবৈধ মেনু লিংক",
      invalidLinkBody: "এই QR কোড বা লিংকে রেস্টুরেন্টের তথ্য নেই।",
      menuNotFound: "মেনু পাওয়া যায়নি",
      menuLoadFail: "মেনু লোড করা যায়নি।",
      tableId: "টেবিল আইডি",
      table: "টেবিল",
      all: "সব",
      noItems: "এই বিভাগে কোনো আইটেম নেই।",
      add: "যোগ করুন",
      viewCart: "কার্ট দেখুন →",
      itemsOne: "আইটেম",
      itemsOther: "আইটেম",
      yourOrder: "আপনার অর্ডার",
      orderPlaced: "অর্ডার সম্পন্ন!",
      orderPlacedSub: "আপনার অর্ডার রান্নাঘরে পাঠানো হয়েছে।",
      each: "প্রতি",
      optionalDetails: "ঐচ্ছিক তথ্য",
      name: "নাম",
      phone: "ফোন",
      yourName: "আপনার নাম",
      phoneNumber: "ফোন নম্বর",
      total: "মোট",
      placing: "অর্ডার পাঠানো হচ্ছে...",
      placeOrder: "অর্ডার করুন",
      kitchenStatus: "কিচেন স্ট্যাটাস",
      orderHash: "অর্ডার #",
      wantMore: "আরও অর্ডার করতে চান? নিচে আইটেম যোগ করুন।",
      dismiss: "বন্ধ করুন",
      completedTitle: "সম্পন্ন",
      completedSub: "খাবার উপভোগ করুন! আপনি আবার অর্ডার করতে পারেন।",
      cancelledTitle: "বাতিল",
      cancelledSub: "সহায়তার জন্য কর্মীদের সাথে যোগাযোগ করুন।",
      stReceived: "অর্ডার গ্রহণ করা হয়েছে",
      stReceivedD: "কিচেন নিশ্চিতকরণের অপেক্ষায়",
      stConfirmed: "নিশ্চিত",
      stConfirmedD: "কিচেন আপনার অর্ডার নিশ্চিত করেছে",
      stPreparing: "প্রস্তুত হচ্ছে",
      stPreparingD: "আপনার খাবার প্রস্তুত করা হচ্ছে",
      stReady: "পরিবেশনের জন্য প্রস্তুত",
      stReadyD: "আপনার খাবার টেবিলের পথে",
      stCompleted: "সম্পন্ন",
      stCompletedD: "খাবার উপভোগ করুন!",
    },
  },
};

const ur: Dict = {
  nav: {
    home: "ہوم",
    features: "خصوصیات",
    pricing: "قیمتیں",
    about: "ہمارے بارے میں",
    contact: "رابطہ کریں",
    dashboard: "ڈیش بورڈ",
    login: "لاگ اِن",
    logout: "لاگ آؤٹ",
    getStarted: "مفت شروع کریں",
    language: "زبان",
  },

  footer: {
    tagline:
      "اپنے ریسٹورنٹ کے لیے QR کوڈ کے ساتھ خوبصورت ڈیجیٹل مینو بنائیں۔ بغیر رابطے کے سروس فراہم کریں، اخراجات کم کریں اور صارفین کو خوش رکھیں۔",
    product: "پروڈکٹ",
    company: "کمپنی",
    legal: "قانونی",
    howItWorks: "یہ کیسے کام کرتا ہے",
    whatsapp: "واٹس ایپ",
    privacy: "پرائیویسی پالیسی",
    terms: "سروس کی شرائط",
    refund: "ریفنڈ پالیسی",
    cancellation: "منسوخی پالیسی",
    help: "مدد",
    rights: "جملہ حقوق محفوظ ہیں۔",
  },

  landing: {
    heroTitle1: "ڈیجیٹل مینو،",
    heroTitle2: "آسان بنایا گیا",
    heroSub:
      "چند منٹوں میں اپنے ریسٹورنٹ کے لیے خوبصورت QR مینو بنائیں۔ پرنٹنگ کے اخراجات کم کریں اور کسی بھی وقت مینو اپ ڈیٹ کریں۔",

    ctaPrimary: "مفت شروع کریں",
    ctaSecondary: "دیکھیں یہ کیسے کام کرتا ہے",

    noCard: "کریڈٹ کارڈ کی ضرورت نہیں • ہمیشہ کے لیے مفت پلان",

    featuresTitle1: "ڈیجیٹل بننے کے لیے",
    featuresTitle2: "ضروری ہر چیز",
    featuresSub:
      "اپنے ریسٹورنٹ کے مینو کو بنانے، منظم کرنے اور شیئر کرنے کے لیے طاقتور ٹولز۔",

    stepsTitle1: "شروع کریں",
    stepsTitle2: "3 آسان مراحل میں",
    stepsSub: "سائن اپ سے ڈیجیٹل مینو چلانے تک 10 منٹ سے بھی کم وقت میں۔",

    pricingTitle1: "سادہ",
    pricingTitle2: "اور شفاف قیمتیں",
    pricingSub: "مفت شروع کریں اور کاروبار بڑھنے کے ساتھ اپ گریڈ کریں۔",

    popular: "سب سے مقبول",

    ctaTitle: "اپنے مینو کو جدید بنانے کے لیے تیار ہیں؟",
    ctaSub:
      "سینکڑوں ریسٹورنٹس میں شامل ہوں جو پہلے ہی Zen Menu استعمال کر رہے ہیں۔",
  },

  auth: {
    login: "لاگ اِن",
    loggingIn: "لاگ اِن ہو رہا ہے...",
    signup: "سائن اپ",
    createAccount: "اکاؤنٹ بنائیں",
    creating: "اکاؤنٹ بنایا جا رہا ہے...",
    usernameOrEmail: "یوزرنیم یا ای میل",
    username: "یوزرنیم",
    email: "ای میل",
    password: "پاس ورڈ",
    confirmPassword: "پاس ورڈ کی تصدیق کریں",
    or: "یا",
    forgot: "پاس ورڈ بھول گئے؟",
    noAccount: "اکاؤنٹ نہیں ہے؟",
    haveAccount: "پہلے سے اکاؤنٹ موجود ہے؟",
    signupLink: "سائن اپ کریں",
    loginLink: "لاگ اِن کریں",
    welcomeBack: "خوش آمدید!",
    loginFailed: "لاگ اِن ناکام",

    checkEmail: "اپنا ای میل چیک کریں",
    checkEmailSub:
      "اپنا اکاؤنٹ تصدیق کرنے کے لیے ای میل میں موجود لنک پر کلک کریں۔",

    sentTo: "تصدیقی لنک بھیج دیا گیا ہے",

    goToLogin: "لاگ اِن پر جائیں",

    resend: "ای میل دوبارہ بھیجیں",
    resending: "دوبارہ بھیجا جا رہا ہے...",

    resentSpam:
      "ای میل موصول نہیں ہوئی؟ اسپام فولڈر چیک کریں یا دوبارہ بھیجیں۔",

    emailVerified: "ای میل تصدیق ہو گئی!",
    emailVerifiedSub: "آپ کی ای میل کامیابی سے تصدیق ہو گئی ہے۔",

    continueLogin: "لاگ اِن جاری رکھیں",
  },

  menu: {
    loading: "مینو لوڈ ہو رہا ہے...",
    empty: "کوئی آئٹم دستیاب نہیں۔",
    addToCart: "کارٹ میں شامل کریں",
    viewCart: "کارٹ دیکھیں",
  },

  common: {
    error: "خرابی",
    serverError: "سرور سے رابطہ نہیں ہو سکا۔",
  },

  dashboard: {
  sidebar: {
    manageMenu: "مینو کا انتظام",
    viewOrders: "آرڈرز دیکھیں",
    generateQR: "QR بنائیں",
    restaurant: "ریستوران",
    analytics: "تجزیات",
  },

  manageMenu: {
    title: "مینو کا انتظام",
    createWithAI: "AI کے ذریعے مینو بنائیں",
    category: "زمرہ",
    item: "آئٹم",
    items: "آئٹمز",
    addCategory: "زمرہ شامل کریں",
    addItem: "آئٹم شامل کریں",
    editCategory: "زمرہ میں ترمیم کریں",
    editItem: "آئٹم میں ترمیم کریں",
    deleteCategory: "زمرہ حذف کریں",
    deleteItem: "آئٹم حذف کریں",
    noItems: "کوئی آئٹم دستیاب نہیں",
    searchPlaceholder: "مینو میں تلاش کریں...",
  },

  orders: {
    title: "آرڈرز دیکھیں",
    allOrders: "تمام آرڈرز",
    newOrder: "نیا آرڈر",
    confirmed: "تصدیق شدہ",
    preparing: "تیار کیا جا رہا ہے",
    ready: "تیار",
    completed: "مکمل",
    cancelled: "منسوخ",
    pending: "زیر التواء",
    table: "میز",
    order: "آرڈر",
    customer: "گاہک",
    total: "کل",
    status: "حالت",
    time: "وقت",
    refresh: "تازہ کریں",
    markReady: "تیار کے طور پر نشان زد کریں",
    markCompleted: "مکمل کے طور پر نشان زد کریں",
  },

  qr: {
    title: "QR کوڈ بنائیں",
    chooseStyle: "QR کا انداز منتخب کریں",
    preview: "پیش نظارہ",
    addTable: "میز شامل کریں",
    table: "میز",
    scanToView: "مینو دیکھنے کے لیے اسکین کریں",
    minimal: "سادہ",
    dark: "گہرا",
    cool: "جدید",
    vibrant: "شوخ",
    download: "ڈاؤن لوڈ",
    delete: "حذف کریں",
  },

  restaurant: {
    title: "ریستوران کی ترتیبات",
    coverPhoto: "کور تصویر",
    logo: "ریستوران کا لوگو",
    uploadLogo: "لوگو اپ لوڈ کرنے کے لیے کلک کریں (مربع شکل تجویز کی جاتی ہے)",
    restaurantName: "ریستوران کا نام",
    cuisineType: "کھانے کی قسم",
    address: "پتہ",
    description: "تفصیل",
    phone: "فون نمبر",
    email: "ای میل",
    website: "ویب سائٹ",
    openingHours: "اوقات کار",
    save: "تبدیلیاں محفوظ کریں",
    saving: "محفوظ کیا جا رہا ہے...",
  },

  analytics: {
    title: "تجزیات",
    totalOrders: "کل آرڈرز",
    revenue: "آمدنی",
    pending: "زیر التواء",
    completed: "مکمل",
    cancelled: "منسوخ",
    menuItems: "مینو آئٹمز",
    categories: "زمرے",
    tables: "میزیں",
    orders: "آرڈرز",
    topOrdered: "سب سے زیادہ آرڈر کیے گئے آئٹمز",
    orderStatus: "آرڈر کی حالت",
    today: "آج",
    days7: "7 دن",
    days30: "30 دن",
    days90: "90 دن",
    year: "1 سال",
  },

  common: {
    add: "شامل کریں",
    edit: "ترمیم کریں",
    delete: "حذف کریں",
    save: "محفوظ کریں",
    cancel: "منسوخ کریں",
    close: "بند کریں",
    preview: "پیش نظارہ",
    search: "تلاش",
    loading: "لوڈ ہو رہا ہے...",
    yes: "ہاں",
    no: "نہیں",
    confirm: "تصدیق کریں",
    back: "واپس",
    next: "اگلا",
  },
},

  pages: {
    about: {
      title1: "ہمارے بارے میں",
      title2: "ZenQR Menu",
      hero: "ہمارا مشن ریسٹورنٹس کے مینو پیش کرنے کے طریقے کو جدید بنانا ہے تاکہ صارفین کو تیز، آسان اور بغیر رابطے کے تجربہ حاصل ہو۔",
      storyTitle: "ہماری کہانی",
      storyBody:
        "ZenQR Menu ایک سادہ مسئلے کے حل کے لیے بنایا گیا: کاغذی مینو مہنگے ہوتے ہیں، اپ ڈیٹ کرنا مشکل ہوتا ہے اور صحت کے لحاظ سے بہترین نہیں ہوتے۔ ہم ریسٹورنٹس کو ایک ایسا پلیٹ فارم فراہم کرتے ہیں جہاں وہ مینو منظم کر سکیں، ہر میز کے لیے QR کوڈ بنا سکیں اور قیمتیں فوری طور پر اپ ڈیٹ کر سکیں۔",
      believeTitle: "ہم کس چیز پر یقین رکھتے ہیں",
      believeBody:
        "بہترین ٹیکنالوجی وہ ہے جو استعمال میں آسان ہو۔ صارفین بغیر کسی ایپ یا اکاؤنٹ کے مینو دیکھ اور آرڈر کر سکیں۔",
      cta: "آج ہی مفت شروع کریں",
    },

    features: {
      title1: "آپ کے ریسٹورنٹ کے لیے",
      title2: "ضروری ہر چیز",
      sub: "QR کوڈ سے لے کر اینالیٹکس تک، مکمل ڈیجیٹل مینو پلیٹ فارم۔",
      items: {
        qr: { t: "کسٹم QR کوڈز", d: "ہر میز یا مقام کے لیے QR کوڈ بنائیں۔" },
        menuMgmt: {
          t: "مینو مینجمنٹ",
          d: "آئٹمز، قیمتیں اور تصاویر فوری اپ ڈیٹ کریں۔",
        },
        mobile: { t: "موبائل فرینڈلی", d: "ہر اسمارٹ فون پر بہترین تجربہ۔" },
        analytics: {
          t: "اینالیٹکس",
          d: "اسکین، وزٹس اور مقبول آئٹمز ٹریک کریں۔",
        },
        brand: {
          t: "برانڈ کسٹمائزیشن",
          d: "اپنے ریسٹورنٹ کا لوگو اور رنگ استعمال کریں۔",
        },
        secure: {
          t: "محفوظ اور قابل اعتماد",
          d: "پیشہ ورانہ ہوسٹنگ اور بیک اپ۔",
        },
        instant: {
          t: "فوری اپ ڈیٹس",
          d: "تبدیلیاں فوراً صارفین کو نظر آئیں گی۔",
        },
        kitchen: { t: "کچن ورک فلو", d: "آرڈرز کو ریئل ٹائم میں منظم کریں۔" },
        tracking: {
          t: "آرڈر ٹریکنگ",
          d: "صارفین اپنے آرڈر کی حالت دیکھ سکتے ہیں۔",
        },
        multi: { t: "کثیر لسانی مینو", d: "صارف کی زبان میں مینو دکھائیں۔" },
        payments: {
          t: "ادائیگی کا نظام",
          d: "محفوظ آن لائن ادائیگیاں قبول کریں۔",
        },
        support: { t: "مفت سپورٹ", d: "سیٹ اپ اور مسلسل مدد۔" },
      },
    },

    pricing: {
      title1: "سادہ",
      title2: "اور شفاف قیمتیں",
      sub: "مفت شروع کریں اور کاروبار بڑھنے کے ساتھ اپ گریڈ کریں۔",
      secured:
        "🔒 Razorpay کے ذریعے محفوظ ادائیگی • کوئی خفیہ چارجز نہیں • کسی بھی وقت منسوخ کریں",
      processing: "پروسیسنگ جاری ہے...",
      activePlan: "✓ فعال پلان",
      currentHigher: "موجودہ پلان زیادہ بہتر ہے",
      startFree: "مفت شروع کریں",
      contactUs: "رابطہ کریں",
      upgrade: "اپ گریڈ کریں",
      subscribe: "سبسکرائب کریں",
      subscribeNow: "ابھی سبسکرائب کریں",
      currentPlan: "موجودہ پلان",
      mostPopular: "سب سے مقبول",
      upTo: "تک",
      tables: "میزیں",
    },

    contact: {
      heroT1: "ہم سے",
      heroT2: "رابطہ کریں",
      heroSub: "کوئی سوال ہے یا ڈیمو دیکھنا چاہتے ہیں؟ ہم مدد کے لیے حاضر ہیں۔",
      chatWa: "WhatsApp پر چیٹ کریں",
      sendMsgBtn: "پیغام بھیجیں",

      methods: {
        emailT: "ای میل",
        emailD: "سپورٹ اور کاروباری معلومات",
        waT: "WhatsApp",
        waD: "فوری جواب",
        chatT: "لائیو چیٹ",
        chatD: "فوری مدد",
        chatDetail: "WhatsApp کھولیں",
        mapT: "پتہ",
        mapD: "بھارت",
        mapDetail: "میسور",
      },

      sendT1: "ہمیں",
      sendT2: "پیغام بھیجیں",
      sendSub: "فارم پُر کریں، ہم جلد از جلد جواب دیں گے۔",
      sent: "پیغام بھیج دیا گیا!",
      sentBody: "ہم سے رابطہ کرنے کا شکریہ۔",
      sendAnother: "ایک اور پیغام بھیجیں",

      fName: "نام *",
      fEmail: "ای میل *",
      fPhone: "فون نمبر",
      fRest: "ریسٹورنٹ کا نام",
      fMsg: "پیغام *",

      fNamePh: "آپ کا نام",
      fEmailPh: "you@example.com",
      fPhonePh: "+92...",
      fRestPh: "ریسٹورنٹ کا نام",
      fMsgPh: "اپنی ضرورت بیان کریں",

      sending: "بھیجا جا رہا ہے...",
      sendBtn: "بھیجیں",

      demoT1: "مفت",
      demoT2: "ڈیمو بُک کریں",
      demoSub: "ZenQR Menu کو عملی طور پر دیکھیں۔",
      demoFeat1: "ذاتی پریزنٹیشن",
      demoFeat2: "سیٹ اپ میں مدد",
      demoFeat3: "کوئی پابندی نہیں",
      demoFeat4: "صرف 15 منٹ",
      demoBtn: "ڈیمو بُک کریں",

      whyTitle: "ریسٹورنٹس ہمیں کیوں منتخب کرتے ہیں",
      stat1L: "100+ ریسٹورنٹس",
      stat1S: "ہم پر اعتماد کرتے ہیں",
      stat2L: "<10 منٹ",
      stat2S: "سیٹ اپ وقت",
      stat3L: "4.9/5",
      stat3S: "صارف اطمینان",
      stat4L: "99.9%",
      stat4S: "اپ ٹائم",

      testT1: "ریسٹورنٹ",
      testT2: "مالکان کی پسند",
      testSub: "دیکھیں ہمارے صارفین کیا کہتے ہیں۔",

      faqT1: "اکثر پوچھے جانے",
      faqT2: "والے سوالات",

      mapT1: "ہمیں",
      mapT2: "تلاش کریں",
      mapSub: "میسور، بھارت",

      requiredFields: "براہ کرم تمام ضروری فیلڈز مکمل کریں",
      openingWa: "WhatsApp کھولا جا رہا ہے...",
      failed: "کچھ غلط ہو گیا۔",
    },

    privacy: {
      title: "پرائیویسی پالیسی",
      updated: "آخری اپ ڈیٹ: مئی 2026",
      s1T: "جمع کی جانے والی معلومات",
      s1B: "ہم اکاؤنٹ کی معلومات اور آپ کے فراہم کردہ مینو ڈیٹا کو جمع کرتے ہیں۔",
      s2T: "ڈیٹا کا استعمال",
      s2B: "ہم ڈیٹا کو اپنی سروسز فراہم کرنے، برقرار رکھنے اور بہتر بنانے کے لیے استعمال کرتے ہیں۔",
      s3T: "ڈیٹا شیئرنگ",
      s3B: "ہم کبھی بھی آپ کی ذاتی معلومات تیسرے فریق کو فروخت نہیں کرتے۔",
      s4T: "آپ کے حقوق",
      s4B: "آپ کسی بھی وقت اپنے ڈیٹا کی برآمد یا حذف کرنے کی درخواست کر سکتے ہیں۔",
      s5T: "رابطہ",
      s5B: "پرائیویسی سے متعلق سوالات کے لیے hello@zenqrmenu.com پر رابطہ کریں۔",
    },

    terms: {
      title: "سروس کی شرائط",
      updated: "آخری اپ ڈیٹ: مئی 2026",
      s1T: "1. قبولیت",
      s1B: "ZenQR Menu استعمال کرکے آپ ان شرائط سے اتفاق کرتے ہیں۔",
      s2T: "2. سبسکرپشن",
      s2B: "ادا شدہ پلانز Razorpay کے ذریعے ماہانہ تجدید ہوتے ہیں۔",
      s3T: "3. قابل قبول استعمال",
      s3B: "غیر قانونی مواد یا پلیٹ فارم کو نقصان پہنچانے کی کوشش کی اجازت نہیں۔",
      s4T: "4. ریفنڈ",
      s4B: "ادائیگی کے 7 دن کے اندر ریفنڈ درخواستوں کا جائزہ لیا جائے گا۔",
      s5T: "5. ذمہ داری",
      s5B: "سروس موجودہ حالت میں فراہم کی جاتی ہے۔",
      s6T: "6. رابطہ",
      s6B: "سوالات کے لیے hello@zenqrmenu.com پر ای میل کریں۔",
    },

    refund: {
      title: "ریفنڈ پالیسی",
      updated: "آخری اپ ڈیٹ: مئی 2026",
      intro:
        "ZenQR Menu قابل اعتماد ڈیجیٹل مینو اور ریسٹورنٹ مینجمنٹ سروسز فراہم کرنے کے لیے پرعزم ہے۔",
      s1T: "1. سبسکرپشن ادائیگیاں",
      s1B: "فعال ہونے کے بعد سبسکرپشن فیس عام طور پر واپس نہیں کی جاتی۔",
      s2T: "2. دوہری ادائیگی",
      s2B: "اگر تکنیکی خرابی سے دو بار ادائیگی ہو جائے تو تصدیق کے بعد واپس کی جائے گی۔",
      s3T: "3. سروس کی عدم دستیابی",
      s3B: "اگر ZenQR Menu کی وجہ سے طویل عرصے تک سروس بند رہے تو ریفنڈ پر غور کیا جا سکتا ہے۔",
      s4T: "4. سبسکرپشن منسوخی",
      s4B: "منسوخی مستقبل کی تجدید روک دے گی لیکن موجودہ مدت کا ریفنڈ خودکار نہیں ہوگا۔",
      s5T: "5. رابطہ کریں",
      s5B: "ریفنڈ سے متعلق سوالات کے لیے رابطہ کریں:",
    },

    cancellation: {
      title: "منسوخی پالیسی",
      updated: "آخری اپ ڈیٹ: مئی 2026",
      intro: "یہ پالیسی ZenQR Menu سبسکرپشن منسوخ کرنے کا طریقہ بیان کرتی ہے۔",
      s1T: "1. سبسکرپشن منسوخی",
      s1B: "آپ کسی بھی وقت ڈیش بورڈ یا سپورٹ ٹیم کے ذریعے منسوخ کر سکتے ہیں۔",
      s2T: "2. منسوخی کے اثرات",
      s2B: "منسوخی کے بعد:",
      s2L1: "مزید کوئی بلنگ نہیں ہوگی۔",
      s2L2: "موجودہ فوائد بلنگ سائیکل کے اختتام تک جاری رہیں گے۔",
      s2L3: "پریمیم فیچرز سبسکرپشن ختم ہونے پر بند ہو جائیں گے۔",
      s3T: "3. جزوی ریفنڈ نہیں",
      s3B: "قانونی ضرورت کے بغیر جزوی ریفنڈ فراہم نہیں کیا جاتا۔",
      s4T: "4. رابطے کی معلومات",
      s4B: "منسوخی میں مدد کے لیے رابطہ کریں:",
    },

    menuView: {
      invalidLink: "غلط مینو لنک",
      invalidLinkBody:
        "اس QR کوڈ یا لنک میں ریسٹورنٹ کی معلومات موجود نہیں ہیں۔",
      menuNotFound: "مینو نہیں ملا",
      menuLoadFail: "مینو لوڈ نہیں کیا جا سکا۔",
      tableId: "میز آئی ڈی",
      table: "میز",
      all: "تمام",
      noItems: "اس زمرے میں کوئی آئٹم نہیں۔",
      add: "شامل کریں",
      viewCart: "کارٹ دیکھیں →",
      itemsOne: "آئٹم",
      itemsOther: "آئٹمز",
      yourOrder: "آپ کا آرڈر",
      orderPlaced: "آرڈر مکمل!",
      orderPlacedSub: "آپ کا آرڈر کچن کو بھیج دیا گیا ہے۔",
      each: "فی",
      optionalDetails: "اضافی معلومات",
      name: "نام",
      phone: "فون",
      yourName: "آپ کا نام",
      phoneNumber: "فون نمبر",
      total: "کل",
      placing: "آرڈر بھیجا جا رہا ہے...",
      placeOrder: "آرڈر کریں",
      kitchenStatus: "کچن اسٹیٹس",
      orderHash: "آرڈر #",
      wantMore: "مزید آرڈر کرنا چاہتے ہیں؟ نیچے آئٹمز شامل کریں۔",
      dismiss: "بند کریں",
      completedTitle: "مکمل",
      completedSub: "اپنے کھانے کا لطف اٹھائیں!",
      cancelledTitle: "منسوخ",
      cancelledSub: "مدد کے لیے عملے سے رابطہ کریں۔",
      stReceived: "آرڈر موصول ہوا",
      stReceivedD: "کچن کی تصدیق کا انتظار",
      stConfirmed: "تصدیق شدہ",
      stConfirmedD: "کچن نے آرڈر کی تصدیق کر دی",
      stPreparing: "تیار کیا جا رہا ہے",
      stPreparingD: "آپ کا کھانا تیار کیا جا رہا ہے",
      stReady: "پیش کرنے کے لیے تیار",
      stReadyD: "آپ کا آرڈر میز کی طرف آ رہا ہے",
      stCompleted: "مکمل",
      stCompletedD: "اپنے کھانے کا لطف اٹھائیں!",
    },
  },
};

const te: Dict = {
  nav: {
    home: "హోమ్",
    features: "ఫీచర్లు",
    pricing: "ధరలు",
    about: "మా గురించి",
    contact: "సంప్రదించండి",
    dashboard: "డాష్‌బోర్డ్",
    login: "లాగిన్",
    logout: "లాగౌట్",
    getStarted: "ఉచితంగా ప్రారంభించండి",
    language: "భాష",
  },

  footer: {
    tagline:
      "మీ రెస్టారెంట్ కోసం QR కోడ్‌లతో అందమైన డిజిటల్ మెనూలను సృష్టించండి. కాంటాక్ట్‌లెస్ సేవలను అందించండి, ఖర్చులను తగ్గించండి మరియు కస్టమర్లను ఆకట్టుకోండి.",
    product: "ఉత్పత్తి",
    company: "కంపెనీ",
    legal: "చట్టపరమైన",
    howItWorks: "ఇది ఎలా పనిచేస్తుంది",
    whatsapp: "WhatsApp",
    privacy: "గోప్యతా విధానం",
    terms: "సేవా నిబంధనలు",
    refund: "వాపసు విధానం",
    cancellation: "రద్దు విధానం",
    help: "సహాయం",
    rights: "అన్ని హక్కులు పరిరక్షించబడ్డాయి.",
  },

  landing: {
    heroTitle1: "డిజిటల్ మెనూలు,",
    heroTitle2: "సులభంగా రూపొందించండి",
    heroSub:
      "కొన్ని నిమిషాల్లోనే మీ రెస్టారెంట్ కోసం అద్భుతమైన QR మెనూలను రూపొందించండి. ముద్రణ ఖర్చులను తగ్గించండి మరియు ఎప్పుడైనా మెనూను నవీకరించండి.",

    ctaPrimary: "ఉచితంగా ప్రారంభించండి",
    ctaSecondary: "ఇది ఎలా పనిచేస్తుందో చూడండి",

    noCard: "క్రెడిట్ కార్డ్ అవసరం లేదు • జీవితాంతం ఉచిత ప్లాన్",

    featuresTitle1: "డిజిటల్ మార్పు కోసం",
    featuresTitle2: "అవసరమైన ప్రతిదీ",
    featuresSub:
      "మీ రెస్టారెంట్ మెనూను సృష్టించడానికి, నిర్వహించడానికి మరియు పంచుకోవడానికి శక్తివంతమైన సాధనాలు.",

    stepsTitle1: "ప్రారంభించండి",
    stepsTitle2: "3 సులభమైన దశల్లో",
    stepsSub:
      "సైన్ అప్ నుండి డిజిటల్ మెనూ సేవల వరకు 10 నిమిషాల కంటే తక్కువ సమయంలో.",

    pricingTitle1: "సరళమైన",
    pricingTitle2: "మరియు పారదర్శక ధరలు",
    pricingSub:
      "ఉచితంగా ప్రారంభించి, మీ వ్యాపారం పెరిగే కొద్దీ అప్‌గ్రేడ్ చేసుకోండి.",

    popular: "అత్యంత ప్రజాదరణ పొందినది",

    ctaTitle: "మీ మెనూను ఆధునీకరించడానికి సిద్ధంగా ఉన్నారా?",
    ctaSub:
      "ఇప్పటికే వందలాది రెస్టారెంట్లు Zen Menu ఉపయోగించి తమ కస్టమర్లకు మెరుగైన అనుభవాన్ని అందిస్తున్నాయి.",
  },

  auth: {
    login: "లాగిన్",
    loggingIn: "లాగిన్ అవుతోంది...",
    signup: "సైన్ అప్",
    createAccount: "ఖాతా సృష్టించండి",
    creating: "ఖాతా సృష్టించబడుతోంది...",
    usernameOrEmail: "వినియోగదారు పేరు లేదా ఇమెయిల్",
    username: "వినియోగదారు పేరు",
    email: "ఇమెయిల్",
    password: "పాస్‌వర్డ్",
    confirmPassword: "పాస్‌వర్డ్ నిర్ధారించండి",
    or: "లేదా",
    forgot: "పాస్‌వర్డ్ మర్చిపోయారా?",
    noAccount: "ఖాతా లేదా?",
    haveAccount: "ఇప్పటికే ఖాతా ఉందా?",
    signupLink: "సైన్ అప్ చేయండి",
    loginLink: "లాగిన్ చేయండి",
    welcomeBack: "మళ్లీ స్వాగతం!",
    loginFailed: "లాగిన్ విఫలమైంది",

    checkEmail: "మీ ఇమెయిల్‌ను తనిఖీ చేయండి",
    checkEmailSub:
      "మీ ఖాతాను ధృవీకరించడానికి ఇమెయిల్‌లోని లింక్‌పై క్లిక్ చేయండి.",

    sentTo: "ధృవీకరణ లింక్ పంపబడింది",

    goToLogin: "లాగిన్ పేజీకి వెళ్లండి",

    resend: "ఇమెయిల్ మళ్లీ పంపండి",
    resending: "మళ్లీ పంపుతోంది...",

    resentSpam: "ఇమెయిల్ రాలేదా? స్పామ్ ఫోల్డర్‌ను చూడండి లేదా మళ్లీ పంపండి.",

    emailVerified: "ఇమెయిల్ ధృవీకరించబడింది!",
    emailVerifiedSub: "మీ ఇమెయిల్ విజయవంతంగా ధృవీకరించబడింది.",

    continueLogin: "లాగిన్ కొనసాగించండి",
  },

  menu: {
    loading: "మెనూ లోడ్ అవుతోంది...",
    empty: "అందుబాటులో అంశాలు లేవు.",
    addToCart: "కార్ట్‌లో చేర్చండి",
    viewCart: "కార్ట్ చూడండి",
  },

  common: {
    error: "లోపం",
    serverError: "సర్వర్‌తో కనెక్ట్ కాలేకపోయాము.",
  },

  dashboard: {
  sidebar: {
    manageMenu: "మెనూను నిర్వహించండి",
    viewOrders: "ఆర్డర్లను చూడండి",
    generateQR: "QR సృష్టించండి",
    restaurant: "రెస్టారెంట్",
    analytics: "విశ్లేషణలు",
  },

  manageMenu: {
    title: "మెనూను నిర్వహించండి",
    createWithAI: "AIతో మెనూను సృష్టించండి",
    category: "వర్గం",
    item: "అంశం",
    items: "అంశాలు",
    addCategory: "వర్గాన్ని జోడించండి",
    addItem: "అంశాన్ని జోడించండి",
    editCategory: "వర్గాన్ని సవరించండి",
    editItem: "అంశాన్ని సవరించండి",
    deleteCategory: "వర్గాన్ని తొలగించండి",
    deleteItem: "అంశాన్ని తొలగించండి",
    noItems: "ఏ అంశాలు అందుబాటులో లేవు",
    searchPlaceholder: "మెనూలో వెతకండి...",
  },

  orders: {
    title: "ఆర్డర్లను చూడండి",
    allOrders: "అన్ని ఆర్డర్లు",
    newOrder: "కొత్త ఆర్డర్",
    confirmed: "నిర్ధారించబడింది",
    preparing: "తయారు అవుతోంది",
    ready: "సిద్ధంగా ఉంది",
    completed: "పూర్తయింది",
    cancelled: "రద్దు చేయబడింది",
    pending: "పెండింగ్",
    table: "టేబుల్",
    order: "ఆర్డర్",
    customer: "కస్టమర్",
    total: "మొత్తం",
    status: "స్థితి",
    time: "సమయం",
    refresh: "రిఫ్రెష్",
    markReady: "సిద్ధంగా ఉందని గుర్తించండి",
    markCompleted: "పూర్తయిందని గుర్తించండి",
  },

  qr: {
    title: "QR కోడ్‌లను సృష్టించండి",
    chooseStyle: "QR శైలిని ఎంచుకోండి",
    preview: "ప్రివ్యూ",
    addTable: "టేబుల్ జోడించండి",
    table: "టేబుల్",
    scanToView: "మెనూ చూడటానికి స్కాన్ చేయండి",
    minimal: "సరళమైనది",
    dark: "డార్క్",
    cool: "ఆధునికం",
    vibrant: "రంగురంగుల",
    download: "డౌన్‌లోడ్",
    delete: "తొలగించండి",
  },

  restaurant: {
    title: "రెస్టారెంట్ సెట్టింగ్స్",
    coverPhoto: "కవర్ ఫోటో",
    logo: "రెస్టారెంట్ లోగో",
    uploadLogo: "లోగోను అప్‌లోడ్ చేయడానికి క్లిక్ చేయండి (చతురస్రాకారం సిఫార్సు చేయబడింది)",
    restaurantName: "రెస్టారెంట్ పేరు",
    cuisineType: "వంటకాల రకం",
    address: "చిరునామా",
    description: "వివరణ",
    phone: "ఫోన్ నంబర్",
    email: "ఇమెయిల్",
    website: "వెబ్‌సైట్",
    openingHours: "పని గంటలు",
    save: "మార్పులను సేవ్ చేయండి",
    saving: "సేవ్ చేస్తోంది...",
  },

  analytics: {
    title: "విశ్లేషణలు",
    totalOrders: "మొత్తం ఆర్డర్లు",
    revenue: "ఆదాయం",
    pending: "పెండింగ్",
    completed: "పూర్తయినవి",
    cancelled: "రద్దు చేయబడినవి",
    menuItems: "మెనూ అంశాలు",
    categories: "వర్గాలు",
    tables: "టేబుల్‌లు",
    orders: "ఆర్డర్లు",
    topOrdered: "అత్యధికంగా ఆర్డర్ చేసిన అంశాలు",
    orderStatus: "ఆర్డర్ స్థితి",
    today: "ఈ రోజు",
    days7: "7 రోజులు",
    days30: "30 రోజులు",
    days90: "90 రోజులు",
    year: "1 సంవత్సరం",
  },

  common: {
    add: "జోడించండి",
    edit: "సవరించండి",
    delete: "తొలగించండి",
    save: "సేవ్ చేయండి",
    cancel: "రద్దు చేయండి",
    close: "మూసివేయండి",
    preview: "ప్రివ్యూ",
    search: "వెతకండి",
    loading: "లోడ్ అవుతోంది...",
    yes: "అవును",
    no: "కాదు",
    confirm: "నిర్ధారించండి",
    back: "వెనుకకు",
    next: "తదుపరి",
  },
},

  

  pages: {
    about: {
      title1: "మా గురించి",
      title2: "ZenQR Menu",
      hero: "రెస్టారెంట్లు తమ మెనూలను ప్రదర్శించే విధానాన్ని ఆధునీకరించడం మా లక్ష్యం, తద్వారా కస్టమర్లకు వేగవంతమైన, సులభమైన మరియు కాంటాక్ట్‌లెస్ అనుభవాన్ని అందించగలుగుతారు.",
      storyTitle: "మా కథ",
      storyBody:
        "ZenQR Menu ఒక సాధారణ సమస్యను పరిష్కరించడానికి రూపొందించబడింది: ముద్రిత మెనూలు ఖరీదైనవి, నవీకరించడం కష్టం మరియు పరిశుభ్రత పరంగా ఉత్తమం కావు. మేము రెస్టారెంట్లకు మెనూలను నిర్వహించడానికి, ప్రతి టేబుల్‌కు QR కోడ్‌లను రూపొందించడానికి మరియు ధరలను తక్షణమే నవీకరించడానికి ఒకే ప్లాట్‌ఫారమ్‌ను అందిస్తున్నాము.",
      believeTitle: "మేము నమ్మేది",
      believeBody:
        "అత్యుత్తమ సాంకేతికత అనేది వినియోగదారునికి కనిపించకుండా పని చేసేది. కస్టమర్లు యాప్ ఇన్‌స్టాల్ చేయకుండా లేదా ఖాతా సృష్టించకుండా మెనూలను చూడగలగాలి మరియు ఆర్డర్ చేయగలగాలి.",
      cta: "ఈరోజే ఉచితంగా ప్రారంభించండి",
    },

    features: {
      title1: "మీ రెస్టారెంట్‌కు",
      title2: "అవసరమైన ప్రతిదీ",
      sub: "QR కోడ్‌ల నుండి విశ్లేషణల వరకు పూర్తి డిజిటల్ మెనూ ప్లాట్‌ఫారమ్.",
      items: {
        qr: {
          t: "అనుకూల QR కోడ్‌లు",
          d: "ప్రతి టేబుల్ లేదా ప్రాంతానికి ప్రత్యేక QR కోడ్‌లను సృష్టించండి.",
        },
        menuMgmt: {
          t: "మెనూ నిర్వహణ",
          d: "వంటకాలు, ధరలు మరియు చిత్రాలను తక్షణమే నవీకరించండి.",
        },
        mobile: {
          t: "మొబైల్ అనుకూలత",
          d: "ప్రతి స్మార్ట్‌ఫోన్‌లో అద్భుతంగా పనిచేస్తుంది.",
        },
        analytics: {
          t: "విశ్లేషణలు",
          d: "స్కాన్‌లు, సందర్శనలు మరియు ప్రముఖ అంశాలను ట్రాక్ చేయండి.",
        },
        brand: {
          t: "బ్రాండ్ అనుకూలీకరణ",
          d: "మీ రెస్టారెంట్ లోగో మరియు రంగులను ఉపయోగించండి.",
        },
        secure: {
          t: "సురక్షితమైనది & నమ్మదగినది",
          d: "ప్రొఫెషనల్ హోస్టింగ్ మరియు బ్యాకప్ సేవలు.",
        },
        instant: {
          t: "తక్షణ నవీకరణలు",
          d: "మార్పులు వెంటనే కస్టమర్లకు కనిపిస్తాయి.",
        },
        kitchen: {
          t: "వంటగది నిర్వహణ",
          d: "ఆర్డర్‌లను రియల్ టైమ్‌లో నిర్వహించండి.",
        },
        tracking: {
          t: "ఆర్డర్ ట్రాకింగ్",
          d: "కస్టమర్లు తమ ఆర్డర్ స్థితిని చూడగలరు.",
        },
        multi: { t: "బహుభాషా మెనూలు", d: "కస్టమర్ భాషలో మెనూను చూపించండి." },
        payments: {
          t: "చెల్లింపు సమీకరణ",
          d: "సురక్షితమైన ఆన్‌లైన్ చెల్లింపులను స్వీకరించండి.",
        },
        support: { t: "ఉచిత సహాయం", d: "సెట్టప్ మరియు కొనసాగుతున్న మద్దతు." },
      },
    },

    pricing: {
      title1: "సరళమైన",
      title2: "మరియు పారదర్శక ధరలు",
      sub: "ఉచితంగా ప్రారంభించి, మీ వ్యాపారం పెరిగే కొద్దీ అప్‌గ్రేడ్ చేసుకోండి.",
      secured:
        "🔒 Razorpay ద్వారా సురక్షిత చెల్లింపులు • దాచిన ఛార్జీలు లేవు • ఎప్పుడైనా రద్దు చేయండి",
      processing: "ప్రాసెస్ అవుతోంది...",
      activePlan: "✓ సక్రియ ప్లాన్",
      currentHigher: "ప్రస్తుత ప్లాన్ ఎక్కువ స్థాయిలో ఉంది",
      startFree: "ఉచితంగా ప్రారంభించండి",
      contactUs: "సంప్రదించండి",
      upgrade: "అప్‌గ్రేడ్",
      subscribe: "సబ్‌స్క్రైబ్ చేయండి",
      subscribeNow: "ఇప్పుడే సబ్‌స్క్రైబ్ చేయండి",
      currentPlan: "ప్రస్తుత ప్లాన్",
      mostPopular: "అత్యంత ప్రజాదరణ పొందినది",
      upTo: "గరిష్టంగా",
      tables: "టేబుళ్లు",
    },

    contact: {
      heroT1: "మమ్మల్ని",
      heroT2: "సంప్రదించండి",
      heroSub:
        "ఏవైనా ప్రశ్నలున్నాయా లేదా డెమో చూడాలనుకుంటున్నారా? మేము సహాయం చేయడానికి సిద్ధంగా ఉన్నాము.",
      chatWa: "WhatsAppలో చాట్ చేయండి",
      sendMsgBtn: "సందేశం పంపండి",

      methods: {
        emailT: "ఇమెయిల్",
        emailD: "మద్దతు మరియు వ్యాపార విచారణలు",
        waT: "WhatsApp",
        waD: "త్వరిత ప్రతిస్పందన",
        chatT: "ప్రత్యక్ష చాట్",
        chatD: "తక్షణ సహాయం",
        chatDetail: "WhatsApp తెరవండి",
        mapT: "చిరునామా",
        mapD: "భారతదేశం",
        mapDetail: "మైసూరు",
      },

      sendT1: "మాకు",
      sendT2: "సందేశం పంపండి",
      sendSub: "ఫారమ్‌ను పూరించండి, మేము వీలైనంత త్వరగా స్పందిస్తాము.",
      sent: "సందేశం పంపబడింది!",
      sentBody: "మమ్మల్ని సంప్రదించినందుకు ధన్యవాదాలు.",
      sendAnother: "మరొక సందేశం పంపండి",

      fName: "పేరు *",
      fEmail: "ఇమెయిల్ *",
      fPhone: "ఫోన్ నంబర్",
      fRest: "రెస్టారెంట్ పేరు",
      fMsg: "సందేశం *",

      fNamePh: "మీ పేరు",
      fEmailPh: "you@example.com",
      fPhonePh: "+91...",
      fRestPh: "రెస్టారెంట్ పేరు",
      fMsgPh: "మీ అవసరాన్ని వివరించండి",

      sending: "పంపబడుతోంది...",
      sendBtn: "పంపండి",

      demoT1: "ఉచిత",
      demoT2: "డెమో బుక్ చేయండి",
      demoSub: "ZenQR Menu ఎలా పనిచేస్తుందో చూడండి.",
      demoFeat1: "వ్యక్తిగత ప్రదర్శన",
      demoFeat2: "సెట్టప్ సహాయం",
      demoFeat3: "ఎటువంటి బాధ్యత లేదు",
      demoFeat4: "కేవలం 15 నిమిషాలు",
      demoBtn: "డెమో బుక్ చేయండి",

      whyTitle: "రెస్టారెంట్లు మమ్మల్ని ఎందుకు ఎంచుకుంటాయి",
      stat1L: "100+ రెస్టారెంట్లు",
      stat1S: "మమ్మల్ని విశ్వసిస్తున్నాయి",
      stat2L: "<10 నిమిషాలు",
      stat2S: "సెట్టప్ సమయం",
      stat3L: "4.9/5",
      stat3S: "కస్టమర్ సంతృప్తి",
      stat4L: "99.9%",
      stat4S: "అప్‌టైమ్",

      testT1: "రెస్టారెంట్",
      testT2: "యజమానుల ఎంపిక",
      testSub: "మా వినియోగదారులు ఏమి చెబుతున్నారో చూడండి.",

      faqT1: "తరచుగా అడిగే",
      faqT2: "ప్రశ్నలు",

      mapT1: "మమ్మల్ని",
      mapT2: "కనుగొనండి",
      mapSub: "మైసూరు, భారతదేశం",

      requiredFields: "దయచేసి అవసరమైన అన్ని ఫీల్డ్‌లను పూరించండి",
      openingWa: "WhatsApp తెరవబడుతోంది...",
      failed: "ఏదో తప్పు జరిగింది.",
    },

    privacy: {
      title: "గోప్యతా విధానం",
      updated: "చివరిసారిగా నవీకరించబడింది: మే 2026",

      s1T: "మేము సేకరించే సమాచారం",
      s1B: "మీ ఖాతా సమాచారం మరియు మీరు అందించిన మెనూ డేటాను మేము సేకరిస్తాము.",

      s2T: "డేటా వినియోగం",
      s2B: "మా సేవలను అందించడానికి, నిర్వహించడానికి మరియు మెరుగుపరచడానికి మేము డేటాను ఉపయోగిస్తాము.",

      s3T: "డేటా పంచుకోవడం",
      s3B: "మీ వ్యక్తిగత సమాచారాన్ని మేము ఎప్పుడూ మూడవ పక్షాలకు విక్రయించము.",

      s4T: "మీ హక్కులు",
      s4B: "మీ డేటాను ఎగుమతి చేయమని లేదా తొలగించమని మీరు ఎప్పుడైనా అభ్యర్థించవచ్చు.",

      s5T: "సంప్రదించండి",
      s5B: "గోప్యతకు సంబంధించిన ప్రశ్నల కోసం hello@zenqrmenu.com కు ఇమెయిల్ పంపండి.",
    },

    terms: {
      title: "సేవా నిబంధనలు",
      updated: "చివరిసారిగా నవీకరించబడింది: మే 2026",

      s1T: "1. అంగీకారం",
      s1B: "ZenQR Menu ను ఉపయోగించడం ద్వారా మీరు ఈ నిబంధనలను అంగీకరిస్తారు.",

      s2T: "2. సభ్యత్వాలు",
      s2B: "చెల్లింపు ప్లాన్‌లు Razorpay ద్వారా ప్రతి నెలా పునరుద్ధరించబడతాయి. మీరు ఎప్పుడైనా రద్దు చేయవచ్చు.",

      s3T: "3. ఆమోదయోగ్యమైన వినియోగం",
      s3B: "చట్టవిరుద్ధమైన కంటెంట్ కోసం సేవను ఉపయోగించవద్దు లేదా ప్లాట్‌ఫారమ్‌ను భంగపరచడానికి ప్రయత్నించవద్దు.",

      s4T: "4. వాపసులు",
      s4B: "చెల్లింపు తర్వాత 7 రోజుల్లోపు వచ్చిన వాపసు అభ్యర్థనలు కేసు ఆధారంగా పరిశీలించబడతాయి.",

      s5T: "5. బాధ్యత",
      s5B: "సేవ 'ఉన్నట్లుగానే' అందించబడుతుంది. పరోక్ష నష్టాలకు మేము బాధ్యత వహించము.",

      s6T: "6. సంప్రదించండి",
      s6B: "ప్రశ్నల కోసం hello@zenqrmenu.com కు ఇమెయిల్ పంపండి.",
    },

    refund: {
      title: "వాపసు విధానం",
      updated: "చివరిసారిగా నవీకరించబడింది: మే 2026",

      intro:
        "ZenQR Menu నమ్మదగిన డిజిటల్ మెనూ మరియు రెస్టారెంట్ నిర్వహణ సేవలను అందించడానికి కట్టుబడి ఉంది. ఈ విధానం వాపసులు ఎప్పుడు ఇవ్వబడవచ్చో వివరిస్తుంది.",

      s1T: "1. సభ్యత్వ చెల్లింపులు",
      s1B: "సభ్యత్వం సక్రియమైన తర్వాత సాధారణంగా చెల్లించిన ఫీజులు వాపసు చేయబడవు.",

      s2T: "2. డూప్లికేట్ చెల్లింపులు",
      s2B: "సాంకేతిక లోపం వల్ల ఒకే సభ్యత్వానికి రెండుసార్లు చెల్లింపు జరిగితే, ధృవీకరణ తర్వాత అదనపు మొత్తం తిరిగి ఇవ్వబడుతుంది.",

      s3T: "3. సేవ అందుబాటులో లేకపోవడం",
      s3B: "ZenQR Menu కారణంగా సేవ దీర్ఘకాలం అందుబాటులో లేకపోతే, మీరు వాపసు లేదా పరిహారం కోసం మద్దతు బృందాన్ని సంప్రదించవచ్చు.",

      s4T: "4. సభ్యత్వ రద్దు",
      s4B: "సభ్యత్వాన్ని రద్దు చేయడం వలన భవిష్యత్ పునరుద్ధరణలు ఆగిపోతాయి కానీ ప్రస్తుత బిల్లింగ్ కాలానికి స్వయంచాలకంగా వాపసు అందదు.",

      s5T: "5. మమ్మల్ని సంప్రదించండి",
      s5B: "వాపసులకు సంబంధించిన ప్రశ్నల కోసం మమ్మల్ని సంప్రదించండి:",
    },

    cancellation: {
      title: "రద్దు విధానం",
      updated: "చివరిసారిగా నవీకరించబడింది: మే 2026",

      intro:
        "ఈ విధానం ZenQR Menu సభ్యత్వాన్ని ఎలా రద్దు చేయాలో మరియు రద్దు తర్వాత ఏమి జరుగుతుందో వివరిస్తుంది.",

      s1T: "1. సభ్యత్వ రద్దు",
      s1B: "మీరు మీ డాష్‌బోర్డ్ ద్వారా లేదా మద్దతు బృందాన్ని సంప్రదించడం ద్వారా ఎప్పుడైనా సభ్యత్వాన్ని రద్దు చేయవచ్చు.",

      s2T: "2. రద్దు ప్రభావం",
      s2B: "రద్దు చేసిన తర్వాత:",

      s2L1: "భవిష్యత్తులో ఎటువంటి బిల్లింగ్ జరగదు.",
      s2L2: "ప్రస్తుత సభ్యత్వ ప్రయోజనాలు బిల్లింగ్ చక్రం ముగిసే వరకు కొనసాగుతాయి.",
      s2L3: "ప్రీమియం ఫీచర్లకు ప్రాప్యత సభ్యత్వ కాలం ముగిసిన తర్వాత నిలిపివేయబడుతుంది.",

      s3T: "3. పాక్షిక వాపసులు లేవు",
      s3B: "చట్టం ప్రకారం అవసరమైతే తప్ప, ఉపయోగించని కాలానికి పాక్షిక వాపసులు ఇవ్వబడవు.",

      s4T: "4. సంప్రదింపు సమాచారం",
      s4B: "రద్దుకు సంబంధించిన సహాయం కోసం మమ్మల్ని సంప్రదించండి:",
    },

    menuView: {
      invalidLink: "చెల్లని మెనూ లింక్",
      invalidLinkBody:
        "ఈ QR కోడ్ లేదా లింక్‌లో రెస్టారెంట్ గుర్తింపు లేదు. దయచేసి చెల్లుబాటు అయ్యే QR కోడ్‌ను స్కాన్ చేయండి.",

      menuNotFound: "మెనూ కనుగొనబడలేదు",
      menuLoadFail:
        "మెనూను లోడ్ చేయలేకపోయాము. రెస్టారెంట్ లేకపోవచ్చు లేదా లింక్ చెల్లకపోవచ్చు.",

      tableId: "టేబుల్ ID",
      table: "టేబుల్",
      all: "అన్నీ",
      noItems: "ఈ విభాగంలో అంశాలు లేవు.",

      add: "జోడించు",
      viewCart: "కార్ట్ చూడండి →",

      itemsOne: "అంశం",
      itemsOther: "అంశాలు",

      yourOrder: "మీ ఆర్డర్",
      orderPlaced: "ఆర్డర్ విజయవంతంగా పంపబడింది!",
      orderPlacedSub: "మీ ఆర్డర్ వంటగదికి పంపబడింది.",

      each: "ఒక్కోటి",

      optionalDetails: "ఐచ్ఛిక వివరాలు",
      name: "పేరు",
      phone: "ఫోన్",

      yourName: "మీ పేరు",
      phoneNumber: "ఫోన్ నంబర్",

      total: "మొత్తం",

      placing: "ఆర్డర్ పంపుతోంది...",
      placeOrder: "ఆర్డర్ చేయండి",

      kitchenStatus: "వంటగది స్థితి",
      orderHash: "ఆర్డర్ #",

      wantMore:
        "ఇంకా కావాలా? క్రింద అంశాలను జోడించి ఎప్పుడైనా మరో ఆర్డర్ ఇవ్వండి.",

      dismiss: "మూసివేయి",

      completedTitle: "పూర్తయింది",
      completedSub:
        "మీ భోజనాన్ని ఆస్వాదించండి! మీరు ఎప్పుడైనా మళ్లీ ఆర్డర్ చేయవచ్చు.",

      cancelledTitle: "రద్దు చేయబడింది",
      cancelledSub: "సహాయం కోసం సిబ్బందిని సంప్రదించండి.",

      stReceived: "ఆర్డర్ స్వీకరించబడింది",
      stReceivedD: "వంటగది నిర్ధారణ కోసం వేచి ఉంది",

      stConfirmed: "నిర్ధారించబడింది",
      stConfirmedD: "వంటగది మీ ఆర్డర్‌ను నిర్ధారించింది",

      stPreparing: "తయారవుతోంది",
      stPreparingD: "మీ ఆహారం సిద్ధం చేయబడుతోంది",

      stReady: "డెలివరీకి సిద్ధంగా ఉంది",
      stReadyD: "మీ ఆహారం మీ టేబుల్‌కి వస్తోంది",

      stCompleted: "పూర్తయింది",
      stCompletedD: "ఆస్వాదించండి! తదుపరి ఆర్డర్ కోసం టేబుల్ సిద్ధంగా ఉంది",
    },
  },
};

const kn: Dict = {
  nav: {
    home: "ಮುಖಪುಟ",
    features: "ವೈಶಿಷ್ಟ್ಯಗಳು",
    pricing: "ದರಗಳು",
    about: "ನಮ್ಮ ಬಗ್ಗೆ",
    contact: "ಸಂಪರ್ಕಿಸಿ",
    dashboard: "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
    login: "ಲಾಗಿನ್",
    logout: "ಲಾಗ್ ಔಟ್",
    getStarted: "ಉಚಿತವಾಗಿ ಪ್ರಾರಂಭಿಸಿ",
    language: "ಭಾಷೆ",
  },

  footer: {
    tagline:
      "ನಿಮ್ಮ ರೆಸ್ಟೋರೆಂಟ್‌ಗಾಗಿ QR ಕೋಡ್‌ಗಳೊಂದಿಗೆ ಸುಂದರ ಡಿಜಿಟಲ್ ಮೆನುಗಳನ್ನು ರಚಿಸಿ. ಸಂಪರ್ಕರಹಿತ ಸೇವೆ ನೀಡಿ, ವೆಚ್ಚವನ್ನು ಕಡಿಮೆ ಮಾಡಿ ಮತ್ತು ಗ್ರಾಹಕರನ್ನು ಸಂತೋಷಪಡಿಸಿ.",
    product: "ಉತ್ಪನ್ನ",
    company: "ಕಂಪನಿ",
    legal: "ಕಾನೂನು",
    howItWorks: "ಇದು ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ",
    whatsapp: "WhatsApp",
    privacy: "ಗೌಪ್ಯತಾ ನೀತಿ",
    terms: "ಸೇವಾ ನಿಯಮಗಳು",
    refund: "ಮರುಪಾವತಿ ನೀತಿ",
    cancellation: "ರದ್ದತಿ ನೀತಿ",
    help: "ಸಹಾಯ",
    rights: "ಎಲ್ಲ ಹಕ್ಕುಗಳನ್ನು ಕಾಯ್ದಿರಿಸಲಾಗಿದೆ.",
  },

  landing: {
    heroTitle1: "ಡಿಜಿಟಲ್ ಮೆನುಗಳು,",
    heroTitle2: "ಸುಲಭವಾಗಿ",
    heroSub:
      "ಕೆಲವೇ ನಿಮಿಷಗಳಲ್ಲಿ ನಿಮ್ಮ ರೆಸ್ಟೋರೆಂಟ್‌ಗಾಗಿ ಸುಂದರವಾದ QR ಮೆನುಗಳನ್ನು ರಚಿಸಿ. ಮುದ್ರಣ ವೆಚ್ಚವನ್ನು ಕಡಿಮೆ ಮಾಡಿ ಮತ್ತು ಯಾವುದೇ ಸಮಯದಲ್ಲಿ ಮೆನು ನವೀಕರಿಸಿ.",

    ctaPrimary: "ಉಚಿತವಾಗಿ ಪ್ರಾರಂಭಿಸಿ",
    ctaSecondary: "ಇದು ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ ನೋಡಿ",

    noCard: "ಕ್ರೆಡಿಟ್ ಕಾರ್ಡ್ ಅಗತ್ಯವಿಲ್ಲ • ಜೀವಮಾನ ಉಚಿತ ಯೋಜನೆ",

    featuresTitle1: "ಡಿಜಿಟಲ್ ಆಗಲು",
    featuresTitle2: "ಬೇಕಾದ ಎಲ್ಲವೂ",
    featuresSub:
      "ನಿಮ್ಮ ರೆಸ್ಟೋರೆಂಟ್ ಮೆನು ರಚಿಸಲು, ನಿರ್ವಹಿಸಲು ಮತ್ತು ಹಂಚಿಕೊಳ್ಳಲು ಶಕ್ತಿಯುತ ಸಾಧನಗಳು.",

    stepsTitle1: "ಪ್ರಾರಂಭಿಸಿ",
    stepsTitle2: "3 ಸುಲಭ ಹಂತಗಳಲ್ಲಿ",
    stepsSub:
      "ಸೈನ್ ಅಪ್‌ನಿಂದ ಡಿಜಿಟಲ್ ಮೆನು ಸೇವೆಯವರೆಗೆ 10 ನಿಮಿಷಕ್ಕಿಂತ ಕಡಿಮೆ ಸಮಯದಲ್ಲಿ.",

    pricingTitle1: "ಸರಳ",
    pricingTitle2: "ಮತ್ತು ಪಾರದರ್ಶಕ ದರಗಳು",
    pricingSub:
      "ಉಚಿತವಾಗಿ ಪ್ರಾರಂಭಿಸಿ ಮತ್ತು ನಿಮ್ಮ ವ್ಯವಹಾರ ಬೆಳೆಯುತ್ತಿದ್ದಂತೆ ಅಪ್‌ಗ್ರೇಡ್ ಮಾಡಿ.",

    popular: "ಅತ್ಯಂತ ಜನಪ್ರಿಯ",

    ctaTitle: "ನಿಮ್ಮ ಮೆನುವನ್ನು ಆಧುನೀಕರಿಸಲು ಸಿದ್ಧವೇ?",
    ctaSub: "ಈಗಾಗಲೇ Zen Menu ಬಳಸುತ್ತಿರುವ ನೂರಾರು ರೆಸ್ಟೋರೆಂಟ್‌ಗಳೊಂದಿಗೆ ಸೇರಿ.",
  },

  auth: {
    login: "ಲಾಗಿನ್",
    loggingIn: "ಲಾಗಿನ್ ಆಗುತ್ತಿದೆ...",
    signup: "ಸೈನ್ ಅಪ್",
    createAccount: "ಖಾತೆ ರಚಿಸಿ",
    creating: "ಖಾತೆ ರಚಿಸಲಾಗುತ್ತಿದೆ...",
    usernameOrEmail: "ಬಳಕೆದಾರ ಹೆಸರು ಅಥವಾ ಇಮೇಲ್",
    username: "ಬಳಕೆದಾರ ಹೆಸರು",
    email: "ಇಮೇಲ್",
    password: "ಪಾಸ್‌ವರ್ಡ್",
    confirmPassword: "ಪಾಸ್‌ವರ್ಡ್ ದೃಢೀಕರಿಸಿ",
    or: "ಅಥವಾ",
    forgot: "ಪಾಸ್‌ವರ್ಡ್ ಮರೆತಿರಾ?",
    noAccount: "ಖಾತೆ ಇಲ್ಲವೇ?",
    haveAccount: "ಈಗಾಗಲೇ ಖಾತೆ ಇದೆಯೇ?",
    signupLink: "ಸೈನ್ ಅಪ್ ಮಾಡಿ",
    loginLink: "ಲಾಗಿನ್ ಮಾಡಿ",
    welcomeBack: "ಮತ್ತೆ ಸ್ವಾಗತ!",
    loginFailed: "ಲಾಗಿನ್ ವಿಫಲವಾಗಿದೆ",

    checkEmail: "ನಿಮ್ಮ ಇಮೇಲ್ ಪರಿಶೀಲಿಸಿ",
    checkEmailSub:
      "ನಿಮ್ಮ ಖಾತೆಯನ್ನು ದೃಢೀಕರಿಸಲು ಇಮೇಲ್‌ನಲ್ಲಿರುವ ಲಿಂಕ್ ಕ್ಲಿಕ್ ಮಾಡಿ.",

    sentTo: "ದೃಢೀಕರಣ ಲಿಂಕ್ ಕಳುಹಿಸಲಾಗಿದೆ",

    goToLogin: "ಲಾಗಿನ್ ಪುಟಕ್ಕೆ ಹೋಗಿ",

    resend: "ಇಮೇಲ್ ಮರುಕಳುಹಿಸಿ",
    resending: "ಮರುಕಳುಹಿಸಲಾಗುತ್ತಿದೆ...",

    resentSpam:
      "ಇಮೇಲ್ ಸಿಕ್ಕಿಲ್ಲವೇ? ಸ್ಪ್ಯಾಮ್ ಫೋಲ್ಡರ್ ಪರಿಶೀಲಿಸಿ ಅಥವಾ ಮರುಕಳುಹಿಸಿ.",

    emailVerified: "ಇಮೇಲ್ ದೃಢೀಕರಿಸಲಾಗಿದೆ!",
    emailVerifiedSub: "ನಿಮ್ಮ ಇಮೇಲ್ ಯಶಸ್ವಿಯಾಗಿ ದೃಢೀಕರಿಸಲಾಗಿದೆ.",

    continueLogin: "ಲಾಗಿನ್ ಮುಂದುವರಿಸಿ",
  },

  menu: {
    loading: "ಮೆನು ಲೋಡ್ ಆಗುತ್ತಿದೆ...",
    empty: "ಯಾವುದೇ ಐಟಂಗಳು ಲಭ್ಯವಿಲ್ಲ.",
    addToCart: "ಕಾರ್ಟ್‌ಗೆ ಸೇರಿಸಿ",
    viewCart: "ಕಾರ್ಟ್ ವೀಕ್ಷಿಸಿ",
  },

  common: {
    error: "ದೋಷ",
    serverError: "ಸರ್ವರ್‌ಗೆ ಸಂಪರ್ಕಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.",
  },

  dashboard: {
  sidebar: {
    manageMenu: "ಮೆನು ನಿರ್ವಹಣೆ",
    viewOrders: "ಆರ್ಡರ್‌ಗಳನ್ನು ನೋಡಿ",
    generateQR: "QR ರಚಿಸಿ",
    restaurant: "ರೆಸ್ಟೋರೆಂಟ್",
    analytics: "ವಿಶ್ಲೇಷಣೆ",
  },

  manageMenu: {
    title: "ಮೆನು ನಿರ್ವಹಣೆ",
    createWithAI: "AI ಮೂಲಕ ಮೆನು ರಚಿಸಿ",
    category: "ವರ್ಗ",
    item: "ಐಟಂ",
    items: "ಐಟಂಗಳು",
    addCategory: "ವರ್ಗವನ್ನು ಸೇರಿಸಿ",
    addItem: "ಐಟಂ ಸೇರಿಸಿ",
    editCategory: "ವರ್ಗವನ್ನು ಸಂಪಾದಿಸಿ",
    editItem: "ಐಟಂ ಸಂಪಾದಿಸಿ",
    deleteCategory: "ವರ್ಗವನ್ನು ಅಳಿಸಿ",
    deleteItem: "ಐಟಂ ಅಳಿಸಿ",
    noItems: "ಯಾವುದೇ ಐಟಂಗಳು ಲಭ್ಯವಿಲ್ಲ",
    searchPlaceholder: "ಮೆನು ಹುಡುಕಿ...",
  },

  orders: {
    title: "ಆರ್ಡರ್‌ಗಳನ್ನು ನೋಡಿ",
    allOrders: "ಎಲ್ಲಾ ಆರ್ಡರ್‌ಗಳು",
    newOrder: "ಹೊಸ ಆರ್ಡರ್",
    confirmed: "ದೃಢೀಕರಿಸಲಾಗಿದೆ",
    preparing: "ತಯಾರಾಗುತ್ತಿದೆ",
    ready: "ಸಿದ್ಧವಾಗಿದೆ",
    completed: "ಪೂರ್ಣಗೊಂಡಿದೆ",
    cancelled: "ರದ್ದುಪಡಿಸಲಾಗಿದೆ",
    pending: "ಬಾಕಿಯಿದೆ",
    table: "ಮೇಜು",
    order: "ಆರ್ಡರ್",
    customer: "ಗ್ರಾಹಕ",
    total: "ಒಟ್ಟು",
    status: "ಸ್ಥಿತಿ",
    time: "ಸಮಯ",
    refresh: "ರಿಫ್ರೆಶ್",
    markReady: "ಸಿದ್ಧವಾಗಿದೆ ಎಂದು ಗುರುತಿಸಿ",
    markCompleted: "ಪೂರ್ಣಗೊಂಡಿದೆ ಎಂದು ಗುರುತಿಸಿ",
  },

  qr: {
    title: "QR ಕೋಡ್‌ಗಳನ್ನು ರಚಿಸಿ",
    chooseStyle: "QR ಶೈಲಿಯನ್ನು ಆಯ್ಕೆಮಾಡಿ",
    preview: "ಪೂರ್ವವೀಕ್ಷಣೆ",
    addTable: "ಮೇಜು ಸೇರಿಸಿ",
    table: "ಮೇಜು",
    scanToView: "ಮೆನು ನೋಡಲು ಸ್ಕ್ಯಾನ್ ಮಾಡಿ",
    minimal: "ಸರಳ",
    dark: "ಡಾರ್ಕ್",
    cool: "ಆಧುನಿಕ",
    vibrant: "ಬಣ್ಣಬಣ್ಣದ",
    download: "ಡೌನ್‌ಲೋಡ್",
    delete: "ಅಳಿಸಿ",
  },

  restaurant: {
    title: "ರೆಸ್ಟೋರೆಂಟ್ ಸೆಟ್ಟಿಂಗ್‌ಗಳು",
    coverPhoto: "ಕವರ್ ಫೋಟೋ",
    logo: "ರೆಸ್ಟೋರೆಂಟ್ ಲೋಗೋ",
    uploadLogo: "ಲೋಗೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಲು ಕ್ಲಿಕ್ ಮಾಡಿ (ಚೌಕಾಕಾರದ ಚಿತ್ರ ಶಿಫಾರಸು)",
    restaurantName: "ರೆಸ್ಟೋರೆಂಟ್ ಹೆಸರು",
    cuisineType: "ಅಡುಗೆ ಪ್ರಕಾರ",
    address: "ವಿಳಾಸ",
    description: "ವಿವರಣೆ",
    phone: "ದೂರವಾಣಿ ಸಂಖ್ಯೆ",
    email: "ಇಮೇಲ್",
    website: "ವೆಬ್‌ಸೈಟ್",
    openingHours: "ಕಾರ್ಯ ಸಮಯ",
    save: "ಬದಲಾವಣೆಗಳನ್ನು ಉಳಿಸಿ",
    saving: "ಉಳಿಸಲಾಗುತ್ತಿದೆ...",
  },

  analytics: {
    title: "ವಿಶ್ಲೇಷಣೆ",
    totalOrders: "ಒಟ್ಟು ಆರ್ಡರ್‌ಗಳು",
    revenue: "ಆದಾಯ",
    pending: "ಬಾಕಿಯಿದೆ",
    completed: "ಪೂರ್ಣಗೊಂಡಿದೆ",
    cancelled: "ರದ್ದುಪಡಿಸಲಾಗಿದೆ",
    menuItems: "ಮೆನು ಐಟಂಗಳು",
    categories: "ವರ್ಗಗಳು",
    tables: "ಮೇಜುಗಳು",
    orders: "ಆರ್ಡರ್‌ಗಳು",
    topOrdered: "ಹೆಚ್ಚು ಆರ್ಡರ್ ಮಾಡಿದ ಐಟಂಗಳು",
    orderStatus: "ಆರ್ಡರ್ ಸ್ಥಿತಿ",
    today: "ಇಂದು",
    days7: "7 ದಿನಗಳು",
    days30: "30 ದಿನಗಳು",
    days90: "90 ದಿನಗಳು",
    year: "1 ವರ್ಷ",
  },

  common: {
    add: "ಸೇರಿಸಿ",
    edit: "ಸಂಪಾದಿಸಿ",
    delete: "ಅಳಿಸಿ",
    save: "ಉಳಿಸಿ",
    cancel: "ರದ್ದುಮಾಡಿ",
    close: "ಮುಚ್ಚಿ",
    preview: "ಪೂರ್ವವೀಕ್ಷಣೆ",
    search: "ಹುಡುಕಿ",
    loading: "ಲೋಡ್ ಆಗುತ್ತಿದೆ...",
    yes: "ಹೌದು",
    no: "ಇಲ್ಲ",
    confirm: "ದೃಢೀಕರಿಸಿ",
    back: "ಹಿಂದೆ",
    next: "ಮುಂದೆ",
  },
},

  

  pages: {
    about: {
      title1: "ನಮ್ಮ ಬಗ್ಗೆ",
      title2: "ZenQR Menu",
      hero: "ರೆಸ್ಟೋರೆಂಟ್‌ಗಳು ತಮ್ಮ ಮೆನುಗಳನ್ನು ಪ್ರದರ್ಶಿಸುವ ವಿಧಾನವನ್ನು ಆಧುನೀಕರಿಸುವುದು ನಮ್ಮ ಉದ್ದೇಶ, ಇದರಿಂದ ಗ್ರಾಹಕರಿಗೆ ವೇಗವಾದ, ಸುಲಭವಾದ ಮತ್ತು ಸಂಪರ್ಕರಹಿತ ಅನುಭವವನ್ನು ಒದಗಿಸಬಹುದು.",
      storyTitle: "ನಮ್ಮ ಕಥೆ",
      storyBody:
        "ZenQR Menu ಅನ್ನು ಒಂದು ಸರಳ ಸಮಸ್ಯೆಯನ್ನು ಪರಿಹರಿಸಲು ನಿರ್ಮಿಸಲಾಗಿದೆ: ಮುದ್ರಿತ ಮೆನುಗಳು ದುಬಾರಿ, ನವೀಕರಿಸಲು ಕಷ್ಟಕರ ಮತ್ತು ಆರೋಗ್ಯಕರವಾಗಿರುವುದಿಲ್ಲ. ನಾವು ರೆಸ್ಟೋರೆಂಟ್‌ಗಳಿಗೆ ಮೆನುಗಳನ್ನು ನಿರ್ವಹಿಸಲು, ಪ್ರತಿ ಟೇಬಲ್‌ಗೆ QR ಕೋಡ್‌ಗಳನ್ನು ರಚಿಸಲು ಮತ್ತು ಬೆಲೆಗಳನ್ನು ತಕ್ಷಣ ನವೀಕರಿಸಲು ಒಂದೇ ವೇದಿಕೆಯನ್ನು ಒದಗಿಸುತ್ತೇವೆ.",
      believeTitle: "ನಾವು ನಂಬುವುದು",
      believeBody:
        "ಅತ್ಯುತ್ತಮ ತಂತ್ರಜ್ಞಾನವೆಂದರೆ ಬಳಕೆದಾರರಿಗೆ ಸರಳವಾಗಿ ಕೆಲಸ ಮಾಡುವ ತಂತ್ರಜ್ಞಾನ. ಗ್ರಾಹಕರು ಯಾವುದೇ ಆಪ್ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡದೆ ಅಥವಾ ಖಾತೆ ರಚಿಸದೆ ಮೆನು ವೀಕ್ಷಿಸಿ ಆರ್ಡರ್ ಮಾಡಬಹುದು.",
      cta: "ಇಂದೇ ಉಚಿತವಾಗಿ ಪ್ರಾರಂಭಿಸಿ",
    },

    features: {
      title1: "ನಿಮ್ಮ ರೆಸ್ಟೋರೆಂಟ್‌ಗೆ",
      title2: "ಬೇಕಾದ ಎಲ್ಲವೂ",
      sub: "QR ಕೋಡ್‌ಗಳಿಂದ ವಿಶ್ಲೇಷಣೆಗಳವರೆಗೆ ಸಂಪೂರ್ಣ ಡಿಜಿಟಲ್ ಮೆನು ವೇದಿಕೆ.",
      items: {
        qr: {
          t: "ಕಸ್ಟಮ್ QR ಕೋಡ್‌ಗಳು",
          d: "ಪ್ರತಿ ಟೇಬಲ್ ಅಥವಾ ಸ್ಥಳಕ್ಕೆ QR ಕೋಡ್ ರಚಿಸಿ.",
        },
        menuMgmt: {
          t: "ಮೆನು ನಿರ್ವಹಣೆ",
          d: "ಐಟಂಗಳು, ಬೆಲೆಗಳು ಮತ್ತು ಚಿತ್ರಗಳನ್ನು ತಕ್ಷಣ ನವೀಕರಿಸಿ.",
        },
        mobile: {
          t: "ಮೊಬೈಲ್ ಸ್ನೇಹಿ",
          d: "ಎಲ್ಲಾ ಸ್ಮಾರ್ಟ್‌ಫೋನ್‌ಗಳಲ್ಲಿ ಉತ್ತಮ ಅನುಭವ.",
        },
        analytics: {
          t: "ವಿಶ್ಲೇಷಣೆಗಳು",
          d: "ಸ್ಕ್ಯಾನ್‌ಗಳು, ಭೇಟಿಗಳು ಮತ್ತು ಜನಪ್ರಿಯ ಐಟಂಗಳನ್ನು ಟ್ರ್ಯಾಕ್ ಮಾಡಿ.",
        },
        brand: {
          t: "ಬ್ರಾಂಡ್ ಕಸ್ಟಮೈಸೇಶನ್",
          d: "ನಿಮ್ಮ ರೆಸ್ಟೋರೆಂಟ್‌ನ ಲೋಗೋ ಮತ್ತು ಬಣ್ಣಗಳನ್ನು ಬಳಸಿ.",
        },
        secure: {
          t: "ಸುರಕ್ಷಿತ ಮತ್ತು ವಿಶ್ವಾಸಾರ್ಹ",
          d: "ವೃತ್ತಿಪರ ಹೋಸ್ಟಿಂಗ್ ಮತ್ತು ಬ್ಯಾಕಪ್.",
        },
        instant: {
          t: "ತಕ್ಷಣದ ನವೀಕರಣಗಳು",
          d: "ಬದಲಾವಣೆಗಳು ತಕ್ಷಣ ಗ್ರಾಹಕರಿಗೆ ಗೋಚರಿಸುತ್ತವೆ.",
        },
        kitchen: {
          t: "ಅಡುಗೆಮನೆ ನಿರ್ವಹಣೆ",
          d: "ಆರ್ಡರ್‌ಗಳನ್ನು ನೈಜ ಸಮಯದಲ್ಲಿ ನಿರ್ವಹಿಸಿ.",
        },
        tracking: {
          t: "ಆರ್ಡರ್ ಟ್ರ್ಯಾಕಿಂಗ್",
          d: "ಗ್ರಾಹಕರು ತಮ್ಮ ಆರ್ಡರ್ ಸ್ಥಿತಿಯನ್ನು ನೋಡಬಹುದು.",
        },
        multi: {
          t: "ಬಹುಭಾಷಾ ಮೆನುಗಳು",
          d: "ಗ್ರಾಹಕರ ಭಾಷೆಯಲ್ಲಿ ಮೆನು ಪ್ರದರ್ಶಿಸಿ.",
        },
        payments: {
          t: "ಪಾವತಿ ವ್ಯವಸ್ಥೆ",
          d: "ಸುರಕ್ಷಿತ ಆನ್‌ಲೈನ್ ಪಾವತಿಗಳನ್ನು ಸ್ವೀಕರಿಸಿ.",
        },
        support: { t: "ಉಚಿತ ಸಹಾಯ", d: "ಸೆಟಪ್ ಮತ್ತು ನಿರಂತರ ಬೆಂಬಲ." },
      },
    },

    pricing: {
      title1: "ಸರಳ",
      title2: "ಮತ್ತು ಪಾರದರ್ಶಕ ದರಗಳು",
      sub: "ಉಚಿತವಾಗಿ ಪ್ರಾರಂಭಿಸಿ ಮತ್ತು ನಿಮ್ಮ ವ್ಯವಹಾರ ಬೆಳೆಯುತ್ತಿದ್ದಂತೆ ಅಪ್‌ಗ್ರೇಡ್ ಮಾಡಿ.",
      secured:
        "🔒 Razorpay ಮೂಲಕ ಸುರಕ್ಷಿತ ಪಾವತಿಗಳು • ಯಾವುದೇ ಗುಪ್ತ ಶುಲ್ಕಗಳಿಲ್ಲ • ಯಾವುದೇ ಸಮಯದಲ್ಲಿ ರದ್ದುಪಡಿಸಿ",
      processing: "ಪ್ರಕ್ರಿಯೆ ನಡೆಯುತ್ತಿದೆ...",
      activePlan: "✓ ಸಕ್ರಿಯ ಯೋಜನೆ",
      currentHigher: "ಪ್ರಸ್ತುತ ಯೋಜನೆ ಹೆಚ್ಚಿನದು",
      startFree: "ಉಚಿತವಾಗಿ ಪ್ರಾರಂಭಿಸಿ",
      contactUs: "ಸಂಪರ್ಕಿಸಿ",
      upgrade: "ಅಪ್‌ಗ್ರೇಡ್ ಮಾಡಿ",
      subscribe: "ಚಂದಾದಾರರಾಗಿ",
      subscribeNow: "ಈಗಲೇ ಚಂದಾದಾರರಾಗಿ",
      currentPlan: "ಪ್ರಸ್ತುತ ಯೋಜನೆ",
      mostPopular: "ಅತ್ಯಂತ ಜನಪ್ರಿಯ",
      upTo: "ಗರಿಷ್ಠ",
      tables: "ಟೇಬಲ್‌ಗಳು",
    },

    contact: {
      heroT1: "ನಮ್ಮನ್ನು",
      heroT2: "ಸಂಪರ್ಕಿಸಿ",
      heroSub:
        "ಯಾವುದೇ ಪ್ರಶ್ನೆಗಳಿವೆಯೇ ಅಥವಾ ಡೆಮೊ ನೋಡಲು ಬಯಸುವಿರಾ? ನಾವು ಸಹಾಯ ಮಾಡಲು ಸಿದ್ಧರಾಗಿದ್ದೇವೆ.",
      chatWa: "WhatsApp ನಲ್ಲಿ ಚಾಟ್ ಮಾಡಿ",
      sendMsgBtn: "ಸಂದೇಶ ಕಳುಹಿಸಿ",

      methods: {
        emailT: "ಇಮೇಲ್",
        emailD: "ಬೆಂಬಲ ಮತ್ತು ವ್ಯವಹಾರ ವಿಚಾರಣೆಗಳು",
        waT: "WhatsApp",
        waD: "ತ್ವರಿತ ಪ್ರತಿಕ್ರಿಯೆ",
        chatT: "ಲೈವ್ ಚಾಟ್",
        chatD: "ತಕ್ಷಣದ ಸಹಾಯ",
        chatDetail: "WhatsApp ತೆರೆಯಿರಿ",
        mapT: "ವಿಳಾಸ",
        mapD: "ಭಾರತ",
        mapDetail: "ಮೈಸೂರು",
      },

      sendT1: "ನಮಗೆ",
      sendT2: "ಸಂದೇಶ ಕಳುಹಿಸಿ",
      sendSub: "ಫಾರ್ಮ್ ಭರ್ತಿ ಮಾಡಿ, ನಾವು ಸಾಧ್ಯವಾದಷ್ಟು ಬೇಗ ಪ್ರತಿಕ್ರಿಯಿಸುತ್ತೇವೆ.",
      sent: "ಸಂದೇಶ ಕಳುಹಿಸಲಾಗಿದೆ!",
      sentBody: "ನಮ್ಮನ್ನು ಸಂಪರ್ಕಿಸಿದ್ದಕ್ಕೆ ಧನ್ಯವಾದಗಳು.",
      sendAnother: "ಮತ್ತೊಂದು ಸಂದೇಶ ಕಳುಹಿಸಿ",

      fName: "ಹೆಸರು *",
      fEmail: "ಇಮೇಲ್ *",
      fPhone: "ಫೋನ್ ಸಂಖ್ಯೆ",
      fRest: "ರೆಸ್ಟೋರೆಂಟ್ ಹೆಸರು",
      fMsg: "ಸಂದೇಶ *",

      fNamePh: "ನಿಮ್ಮ ಹೆಸರು",
      fEmailPh: "you@example.com",
      fPhonePh: "+91...",
      fRestPh: "ರೆಸ್ಟೋರೆಂಟ್ ಹೆಸರು",
      fMsgPh: "ನಿಮ್ಮ ಅಗತ್ಯವನ್ನು ವಿವರಿಸಿ",

      sending: "ಕಳುಹಿಸಲಾಗುತ್ತಿದೆ...",
      sendBtn: "ಕಳುಹಿಸಿ",

      demoT1: "ಉಚಿತ",
      demoT2: "ಡೆಮೊ ಬುಕ್ ಮಾಡಿ",
      demoSub: "ZenQR Menu ಹೇಗೆ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತದೆ ನೋಡಿ.",
      demoFeat1: "ವೈಯಕ್ತಿಕ ಪ್ರಸ್ತುತಿ",
      demoFeat2: "ಸೆಟಪ್ ಸಹಾಯ",
      demoFeat3: "ಯಾವುದೇ ಬದ್ಧತೆ ಇಲ್ಲ",
      demoFeat4: "ಕೇವಲ 15 ನಿಮಿಷಗಳು",
      demoBtn: "ಡೆಮೊ ಬುಕ್ ಮಾಡಿ",

      whyTitle: "ರೆಸ್ಟೋರೆಂಟ್‌ಗಳು ನಮ್ಮನ್ನು ಏಕೆ ಆಯ್ಕೆ ಮಾಡುತ್ತವೆ",
      stat1L: "100+ ರೆಸ್ಟೋರೆಂಟ್‌ಗಳು",
      stat1S: "ನಮ್ಮನ್ನು ನಂಬಿವೆ",
      stat2L: "<10 ನಿಮಿಷಗಳು",
      stat2S: "ಸೆಟಪ್ ಸಮಯ",
      stat3L: "4.9/5",
      stat3S: "ಗ್ರಾಹಕರ ತೃಪ್ತಿ",
      stat4L: "99.9%",
      stat4S: "ಅಪ್‌ಟೈಮ್",

      testT1: "ರೆಸ್ಟೋರೆಂಟ್",
      testT2: "ಮಾಲೀಕರ ಆಯ್ಕೆ",
      testSub: "ನಮ್ಮ ಗ್ರಾಹಕರು ಏನು ಹೇಳುತ್ತಾರೆ ನೋಡಿ.",

      faqT1: "ಪದೇ ಪದೇ ಕೇಳಲಾಗುವ",
      faqT2: "ಪ್ರಶ್ನೆಗಳು",

      mapT1: "ನಮ್ಮನ್ನು",
      mapT2: "ಹುಡುಕಿ",
      mapSub: "ಮೈಸೂರು, ಭಾರತ",

      requiredFields: "ದಯವಿಟ್ಟು ಎಲ್ಲಾ ಅಗತ್ಯ ಕ್ಷೇತ್ರಗಳನ್ನು ಭರ್ತಿ ಮಾಡಿ",
      openingWa: "WhatsApp ತೆರೆಯಲಾಗುತ್ತಿದೆ...",
      failed: "ಏನೋ ತಪ್ಪಾಗಿದೆ.",
    },

    privacy: {
      title: "ಗೌಪ್ಯತಾ ನೀತಿ",
      updated: "ಕೊನೆಯದಾಗಿ ನವೀಕರಿಸಲಾಗಿದೆ: ಮೇ 2026",

      s1T: "ನಾವು ಸಂಗ್ರಹಿಸುವ ಮಾಹಿತಿ",
      s1B: "ನಿಮ್ಮ ಖಾತೆ ಮಾಹಿತಿ ಮತ್ತು ನೀವು ಒದಗಿಸಿದ ಮೆನು ಡೇಟಾವನ್ನು ನಾವು ಸಂಗ್ರಹಿಸುತ್ತೇವೆ.",

      s2T: "ಡೇಟಾ ಬಳಕೆ",
      s2B: "ನಮ್ಮ ಸೇವೆಗಳನ್ನು ಒದಗಿಸಲು, ನಿರ್ವಹಿಸಲು ಮತ್ತು ಸುಧಾರಿಸಲು ನಾವು ಡೇಟಾವನ್ನು ಬಳಸುತ್ತೇವೆ.",

      s3T: "ಡೇಟಾ ಹಂಚಿಕೆ",
      s3B: "ನಿಮ್ಮ ವೈಯಕ್ತಿಕ ಮಾಹಿತಿಯನ್ನು ನಾವು ಎಂದಿಗೂ ಮೂರನೇ ವ್ಯಕ್ತಿಗಳಿಗೆ ಮಾರುವುದಿಲ್ಲ.",

      s4T: "ನಿಮ್ಮ ಹಕ್ಕುಗಳು",
      s4B: "ನಿಮ್ಮ ಡೇಟಾವನ್ನು ರಫ್ತು ಮಾಡಲು ಅಥವಾ ಅಳಿಸಲು ನೀವು ಯಾವುದೇ ಸಮಯದಲ್ಲಿ ವಿನಂತಿಸಬಹುದು.",

      s5T: "ಸಂಪರ್ಕಿಸಿ",
      s5B: "ಗೌಪ್ಯತೆಗೆ ಸಂಬಂಧಿಸಿದ ಪ್ರಶ್ನೆಗಳಿಗಾಗಿ hello@zenqrmenu.com ಗೆ ಇಮೇಲ್ ಮಾಡಿ.",
    },

    terms: {
      title: "ಸೇವಾ ನಿಯಮಗಳು",
      updated: "ಕೊನೆಯದಾಗಿ ನವೀಕರಿಸಲಾಗಿದೆ: ಮೇ 2026",

      s1T: "1. ಸ್ವೀಕಾರ",
      s1B: "ZenQR Menu ಬಳಸುವುದರಿಂದ ನೀವು ಈ ನಿಯಮಗಳನ್ನು ಒಪ್ಪುತ್ತೀರಿ.",

      s2T: "2. ಚಂದಾದಾರಿಕೆಗಳು",
      s2B: "ಪಾವತಿಸಿದ ಯೋಜನೆಗಳು Razorpay ಮೂಲಕ ಮಾಸಿಕವಾಗಿ ನವೀಕರಿಸಲಾಗುತ್ತವೆ. ನೀವು ಯಾವುದೇ ಸಮಯದಲ್ಲಿ ರದ್ದುಪಡಿಸಬಹುದು.",

      s3T: "3. ಸ್ವೀಕಾರಾರ್ಹ ಬಳಕೆ",
      s3B: "ಕಾನೂನುಬಾಹಿರ ವಿಷಯಗಳಿಗಾಗಿ ಸೇವೆಯನ್ನು ಬಳಸಬೇಡಿ ಅಥವಾ ವೇದಿಕೆಯನ್ನು ಅಡ್ಡಿಪಡಿಸಲು ಪ್ರಯತ್ನಿಸಬೇಡಿ.",

      s4T: "4. ಮರುಪಾವತಿಗಳು",
      s4B: "ಪಾವತಿಯ ನಂತರ 7 ದಿನಗಳೊಳಗಿನ ಮರುಪಾವತಿ ವಿನಂತಿಗಳನ್ನು ಪ್ರತ್ಯೇಕವಾಗಿ ಪರಿಶೀಲಿಸಲಾಗುತ್ತದೆ.",

      s5T: "5. ಹೊಣೆಗಾರಿಕೆ",
      s5B: "ಸೇವೆಯನ್ನು 'ಇರುವಂತೆಯೇ' ಒದಗಿಸಲಾಗುತ್ತದೆ. ಪರೋಕ್ಷ ಹಾನಿಗಳಿಗೆ ನಾವು ಹೊಣೆಗಾರರಲ್ಲ.",

      s6T: "6. ಸಂಪರ್ಕ",
      s6B: "ಪ್ರಶ್ನೆಗಳಿಗಾಗಿ hello@zenqrmenu.com ಗೆ ಇಮೇಲ್ ಮಾಡಿ.",
    },

    refund: {
      title: "ಮರುಪಾವತಿ ನೀತಿ",
      updated: "ಕೊನೆಯದಾಗಿ ನವೀಕರಿಸಲಾಗಿದೆ: ಮೇ 2026",

      intro:
        "ZenQR Menu ವಿಶ್ವಾಸಾರ್ಹ ಡಿಜಿಟಲ್ ಮೆನು ಮತ್ತು ರೆಸ್ಟೋರೆಂಟ್ ನಿರ್ವಹಣಾ ಸೇವೆಗಳನ್ನು ಒದಗಿಸಲು ಬದ್ಧವಾಗಿದೆ. ಈ ನೀತಿಯು ಯಾವ ಸಂದರ್ಭಗಳಲ್ಲಿ ಮರುಪಾವತಿ ದೊರೆಯಬಹುದು ಎಂಬುದನ್ನು ವಿವರಿಸುತ್ತದೆ.",

      s1T: "1. ಚಂದಾದಾರಿಕೆ ಪಾವತಿಗಳು",
      s1B: "ಚಂದಾದಾರಿಕೆ ಸಕ್ರಿಯಗೊಂಡ ನಂತರ ಸಾಮಾನ್ಯವಾಗಿ ಪಾವತಿಸಿದ ಶುಲ್ಕಗಳನ್ನು ಮರುಪಾವತಿಸಲಾಗುವುದಿಲ್ಲ.",

      s2T: "2. ದ್ವಿಗುಣ ಪಾವತಿಗಳು",
      s2B: "ತಾಂತ್ರಿಕ ದೋಷದಿಂದ ಒಂದೇ ಚಂದಾದಾರಿಕೆಗೆ ಎರಡು ಬಾರಿ ಪಾವತಿಯಾಗಿದ್ದರೆ, ಪರಿಶೀಲನೆಯ ನಂತರ ಹೆಚ್ಚುವರಿ ಮೊತ್ತವನ್ನು ಮರುಪಾವತಿಸಲಾಗುತ್ತದೆ.",

      s3T: "3. ಸೇವೆಯ ಲಭ್ಯತೆಯ ಕೊರತೆ",
      s3B: "ZenQR Menu ಕಾರಣದಿಂದಾಗಿ ಸೇವೆ ದೀರ್ಘಕಾಲ ಲಭ್ಯವಿಲ್ಲದಿದ್ದರೆ, ಮರುಪಾವತಿ ಅಥವಾ ಪರಿಹಾರಕ್ಕಾಗಿ ನಮ್ಮ ಬೆಂಬಲ ತಂಡವನ್ನು ಸಂಪರ್ಕಿಸಬಹುದು.",

      s4T: "4. ಚಂದಾದಾರಿಕೆ ರದ್ದುಪಡಿಸುವಿಕೆ",
      s4B: "ಚಂದಾದಾರಿಕೆಯನ್ನು ರದ್ದುಪಡಿಸುವುದರಿಂದ ಭವಿಷ್ಯದ ನವೀಕರಣಗಳು ನಿಲ್ಲುತ್ತವೆ, ಆದರೆ ಪ್ರಸ್ತುತ ಬಿಲ್ಲಿಂಗ್ ಅವಧಿಗೆ ಸ್ವಯಂಚಾಲಿತ ಮರುಪಾವತಿ ದೊರೆಯುವುದಿಲ್ಲ.",

      s5T: "5. ನಮ್ಮನ್ನು ಸಂಪರ್ಕಿಸಿ",
      s5B: "ಮರುಪಾವತಿಗೆ ಸಂಬಂಧಿಸಿದ ಪ್ರಶ್ನೆಗಳಿಗಾಗಿ ಸಂಪರ್ಕಿಸಿ:",
    },

    cancellation: {
      title: "ರದ್ದುಪಡಿಸುವಿಕೆ ನೀತಿ",
      updated: "ಕೊನೆಯದಾಗಿ ನವೀಕರಿಸಲಾಗಿದೆ: ಮೇ 2026",

      intro:
        "ಈ ನೀತಿಯು ZenQR Menu ಚಂದಾದಾರಿಕೆಯನ್ನು ಹೇಗೆ ರದ್ದುಪಡಿಸಬಹುದು ಮತ್ತು ನಂತರ ಏನಾಗುತ್ತದೆ ಎಂಬುದನ್ನು ವಿವರಿಸುತ್ತದೆ.",

      s1T: "1. ಚಂದಾದಾರಿಕೆ ರದ್ದುಪಡಿಸುವಿಕೆ",
      s1B: "ನಿಮ್ಮ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ಮೂಲಕ ಅಥವಾ ಬೆಂಬಲ ತಂಡವನ್ನು ಸಂಪರ್ಕಿಸುವ ಮೂಲಕ ನೀವು ಯಾವುದೇ ಸಮಯದಲ್ಲಿ ರದ್ದುಪಡಿಸಬಹುದು.",

      s2T: "2. ರದ್ದುಪಡಿಸುವಿಕೆಯ ಪರಿಣಾಮ",
      s2B: "ರದ್ದುಪಡಿಸಿದ ನಂತರ:",

      s2L1: "ಮುಂದಿನ ಯಾವುದೇ ಬಿಲ್ಲಿಂಗ್ ನಡೆಯುವುದಿಲ್ಲ.",
      s2L2: "ಪ್ರಸ್ತುತ ಚಂದಾದಾರಿಕೆಯ ಪ್ರಯೋಜನಗಳು ಬಿಲ್ಲಿಂಗ್ ಅವಧಿ ಮುಗಿಯುವವರೆಗೆ ಸಕ್ರಿಯವಾಗಿರುತ್ತವೆ.",
      s2L3: "ಪ್ರೀಮಿಯಂ ವೈಶಿಷ್ಟ್ಯಗಳ ಪ್ರವೇಶವು ಚಂದಾದಾರಿಕೆ ಅವಧಿ ಮುಗಿದ ನಂತರ ಕೊನೆಗೊಳ್ಳುತ್ತದೆ.",

      s3T: "3. ಭಾಗಶಃ ಮರುಪಾವತಿ ಇಲ್ಲ",
      s3B: "ಕಾನೂನಿನ ಪ್ರಕಾರ ಅಗತ್ಯವಿದ್ದರೆ ಹೊರತು, ಬಳಸದ ಅವಧಿಗೆ ಭಾಗಶಃ ಮರುಪಾವತಿ ನೀಡಲಾಗುವುದಿಲ್ಲ.",

      s4T: "4. ಸಂಪರ್ಕ ಮಾಹಿತಿ",
      s4B: "ರದ್ದುಪಡಿಸುವಿಕೆಗೆ ಸಹಾಯಕ್ಕಾಗಿ ಸಂಪರ್ಕಿಸಿ:",
    },

    menuView: {
      invalidLink: "ಅಮಾನ್ಯ ಮೆನು ಲಿಂಕ್",
      invalidLinkBody:
        "ಈ QR ಕೋಡ್ ಅಥವಾ ಲಿಂಕ್‌ನಲ್ಲಿ ರೆಸ್ಟೋರೆಂಟ್ ಗುರುತು ಇಲ್ಲ. ದಯವಿಟ್ಟು ಮಾನ್ಯ QR ಕೋಡ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ.",

      menuNotFound: "ಮೆನು ಕಂಡುಬಂದಿಲ್ಲ",
      menuLoadFail:
        "ಮೆನುವನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ರೆಸ್ಟೋರೆಂಟ್ ಅಸ್ತಿತ್ವದಲ್ಲಿಲ್ಲದಿರಬಹುದು ಅಥವಾ ಲಿಂಕ್ ಅಮಾನ್ಯವಾಗಿರಬಹುದು.",

      tableId: "ಟೇಬಲ್ ಐಡಿ",
      table: "ಟೇಬಲ್",
      all: "ಎಲ್ಲಾ",
      noItems: "ಈ ವಿಭಾಗದಲ್ಲಿ ಯಾವುದೇ ಐಟಂಗಳು ಇಲ್ಲ.",

      add: "ಸೇರಿಸಿ",
      viewCart: "ಕಾರ್ಟ್ ವೀಕ್ಷಿಸಿ →",

      itemsOne: "ಐಟಂ",
      itemsOther: "ಐಟಂಗಳು",

      yourOrder: "ನಿಮ್ಮ ಆದೇಶ",
      orderPlaced: "ಆದೇಶ ಯಶಸ್ವಿಯಾಗಿ ಸಲ್ಲಿಸಲಾಗಿದೆ!",
      orderPlacedSub: "ನಿಮ್ಮ ಆದೇಶವನ್ನು ಅಡುಗೆಮನೆಗೆ ಕಳುಹಿಸಲಾಗಿದೆ.",

      each: "ಪ್ರತಿ",

      optionalDetails: "ಐಚ್ಛಿಕ ವಿವರಗಳು",
      name: "ಹೆಸರು",
      phone: "ಫೋನ್",

      yourName: "ನಿಮ್ಮ ಹೆಸರು",
      phoneNumber: "ಫೋನ್ ಸಂಖ್ಯೆ",

      total: "ಒಟ್ಟು",

      placing: "ಆದೇಶ ಸಲ್ಲಿಸಲಾಗುತ್ತಿದೆ...",
      placeOrder: "ಆದೇಶಿಸಿ",

      kitchenStatus: "ಅಡುಗೆಮನೆ ಸ್ಥಿತಿ",
      orderHash: "ಆದೇಶ #",

      wantMore:
        "ಇನ್ನಷ್ಟು ಬೇಕೇ? ಕೆಳಗೆ ಐಟಂಗಳನ್ನು ಸೇರಿಸಿ ಮತ್ತು ಯಾವುದೇ ಸಮಯದಲ್ಲಿ ಮತ್ತೊಂದು ಆದೇಶ ಮಾಡಿ.",

      dismiss: "ಮುಚ್ಚಿ",

      completedTitle: "ಪೂರ್ಣಗೊಂಡಿದೆ",
      completedSub:
        "ನಿಮ್ಮ ಊಟವನ್ನು ಆನಂದಿಸಿ! ನೀವು ಯಾವುದೇ ಸಮಯದಲ್ಲಿ ಮತ್ತೆ ಆದೇಶಿಸಬಹುದು.",

      cancelledTitle: "ರದ್ದುಪಡಿಸಲಾಗಿದೆ",
      cancelledSub: "ಸಹಾಯಕ್ಕಾಗಿ ಸಿಬ್ಬಂದಿಯನ್ನು ಸಂಪರ್ಕಿಸಿ.",

      stReceived: "ಆದೇಶ ಸ್ವೀಕರಿಸಲಾಗಿದೆ",
      stReceivedD: "ಅಡುಗೆಮನೆಯ ದೃಢೀಕರಣಕ್ಕಾಗಿ ಕಾಯುತ್ತಿದೆ",

      stConfirmed: "ದೃಢೀಕರಿಸಲಾಗಿದೆ",
      stConfirmedD: "ಅಡುಗೆಮನೆ ನಿಮ್ಮ ಆದೇಶವನ್ನು ದೃಢೀಕರಿಸಿದೆ",

      stPreparing: "ತಯಾರಾಗುತ್ತಿದೆ",
      stPreparingD: "ನಿಮ್ಮ ಆಹಾರ ತಯಾರಾಗುತ್ತಿದೆ",

      stReady: "ವಿತರಿಸಲು ಸಿದ್ಧ",
      stReadyD: "ನಿಮ್ಮ ಆಹಾರವು ನಿಮ್ಮ ಟೇಬಲ್ ಕಡೆಗೆ ಬರುತ್ತಿದೆ",

      stCompleted: "ಪೂರ್ಣಗೊಂಡಿದೆ",
      stCompletedD: "ಆನಂದಿಸಿ! ಮುಂದಿನ ಆದೇಶಕ್ಕಾಗಿ ಟೇಬಲ್ ಸಿದ್ಧವಾಗಿದೆ",
    },
  },
};

const mr: Dict = {
  nav: {
    home: "मुख्यपृष्ठ",
    features: "वैशिष्ट्ये",
    pricing: "किंमत योजना",
    about: "आमच्याबद्दल",
    contact: "संपर्क",
    dashboard: "डॅशबोर्ड",
    login: "लॉगिन",
    logout: "लॉगआउट",
    getStarted: "मोफत सुरू करा",
    language: "भाषा",
  },

  footer: {
    tagline:
      "तुमच्या रेस्टॉरंटसाठी QR कोडसह सुंदर डिजिटल मेनू तयार करा. कॉन्टॅक्टलेस सेवा द्या, खर्च कमी करा आणि ग्राहकांना आनंदी ठेवा.",
    product: "उत्पादन",
    company: "कंपनी",
    legal: "कायदेशीर",
    howItWorks: "हे कसे कार्य करते",
    whatsapp: "WhatsApp",
    privacy: "गोपनीयता धोरण",
    terms: "सेवा अटी",
    refund: "परतावा धोरण",
    cancellation: "रद्द करण्याचे धोरण",
    help: "मदत",
    rights: "सर्व हक्क राखीव.",
  },

  landing: {
    heroTitle1: "डिजिटल मेनू,",
    heroTitle2: "सोपे बनवा",
    heroSub:
      "काही मिनिटांत तुमच्या रेस्टॉरंटसाठी आकर्षक QR मेनू तयार करा. छपाईचा खर्च कमी करा आणि कधीही मेनू अपडेट करा.",

    ctaPrimary: "मोफत सुरू करा",
    ctaSecondary: "हे कसे कार्य करते ते पहा",

    noCard: "क्रेडिट कार्डची गरज नाही • कायमस्वरूपी मोफत योजना",

    featuresTitle1: "डिजिटल होण्यासाठी",
    featuresTitle2: "आवश्यक सर्व काही",
    featuresSub:
      "तुमचा रेस्टॉरंट मेनू तयार, व्यवस्थापित आणि शेअर करण्यासाठी शक्तिशाली साधने.",

    stepsTitle1: "सुरुवात करा",
    stepsTitle2: "3 सोप्या टप्प्यांमध्ये",
    stepsSub:
      "साइनअपपासून डिजिटल मेनू सुरू करण्यापर्यंत 10 मिनिटांपेक्षा कमी वेळ.",

    pricingTitle1: "सोप्या",
    pricingTitle2: "आणि पारदर्शक किंमती",
    pricingSub: "मोफत सुरुवात करा आणि व्यवसाय वाढताच अपग्रेड करा.",

    popular: "सर्वाधिक लोकप्रिय",

    ctaTitle: "तुमचा मेनू आधुनिक बनवण्यासाठी तयार आहात?",
    ctaSub: "शेकडो रेस्टॉरंट्स आधीच Zen Menu वापरत आहेत.",
  },

  auth: {
    login: "लॉगिन",
    loggingIn: "लॉगिन होत आहे...",
    signup: "साइन अप",
    createAccount: "खाते तयार करा",
    creating: "खाते तयार होत आहे...",
    usernameOrEmail: "वापरकर्ता नाव किंवा ईमेल",
    username: "वापरकर्ता नाव",
    email: "ईमेल",
    password: "पासवर्ड",
    confirmPassword: "पासवर्डची पुष्टी करा",
    or: "किंवा",
    forgot: "पासवर्ड विसरलात?",
    noAccount: "खाते नाही?",
    haveAccount: "आधीच खाते आहे?",
    signupLink: "साइन अप करा",
    loginLink: "लॉगिन करा",
    welcomeBack: "पुन्हा स्वागत आहे!",
    loginFailed: "लॉगिन अयशस्वी",

    checkEmail: "तुमचा ईमेल तपासा",
    checkEmailSub: "तुमचे खाते सत्यापित करण्यासाठी ईमेलमधील लिंकवर क्लिक करा.",

    sentTo: "सत्यापन लिंक पाठवली आहे",

    goToLogin: "लॉगिनकडे जा",

    resend: "ईमेल पुन्हा पाठवा",
    resending: "पुन्हा पाठवत आहे...",

    resentSpam: "ईमेल मिळाला नाही? स्पॅम फोल्डर तपासा किंवा पुन्हा पाठवा.",

    emailVerified: "ईमेल सत्यापित झाला!",
    emailVerifiedSub: "तुमचा ईमेल यशस्वीरित्या सत्यापित झाला आहे.",

    continueLogin: "लॉगिन सुरू ठेवा",
  },

  menu: {
    loading: "मेनू लोड होत आहे...",
    empty: "कोणतेही आयटम उपलब्ध नाहीत.",
    addToCart: "कार्टमध्ये जोडा",
    viewCart: "कार्ट पहा",
  },

  common: {
    error: "त्रुटी",
    serverError: "सर्व्हरशी कनेक्ट होऊ शकले नाही.",
  },

  dashboard: {
  sidebar: {
    manageMenu: "मेनू व्यवस्थापित करा",
    viewOrders: "ऑर्डर पहा",
    generateQR: "QR तयार करा",
    restaurant: "रेस्टॉरंट",
    analytics: "विश्लेषण",
  },

  manageMenu: {
    title: "मेनू व्यवस्थापित करा",
    createWithAI: "AI द्वारे मेनू तयार करा",
    category: "श्रेणी",
    item: "आयटम",
    items: "आयटम",
    addCategory: "श्रेणी जोडा",
    addItem: "आयटम जोडा",
    editCategory: "श्रेणी संपादित करा",
    editItem: "आयटम संपादित करा",
    deleteCategory: "श्रेणी हटवा",
    deleteItem: "आयटम हटवा",
    noItems: "कोणतेही आयटम उपलब्ध नाहीत",
    searchPlaceholder: "मेनूमध्ये शोधा...",
  },

  orders: {
    title: "ऑर्डर पहा",
    allOrders: "सर्व ऑर्डर",
    newOrder: "नवीन ऑर्डर",
    confirmed: "पुष्टी झाली",
    preparing: "तयार होत आहे",
    ready: "तयार",
    completed: "पूर्ण",
    cancelled: "रद्द",
    pending: "प्रलंबित",
    table: "टेबल",
    order: "ऑर्डर",
    customer: "ग्राहक",
    total: "एकूण",
    status: "स्थिती",
    time: "वेळ",
    refresh: "रीफ्रेश करा",
    markReady: "तयार म्हणून चिन्हांकित करा",
    markCompleted: "पूर्ण म्हणून चिन्हांकित करा",
  },

  qr: {
    title: "QR कोड तयार करा",
    chooseStyle: "QR शैली निवडा",
    preview: "पूर्वावलोकन",
    addTable: "टेबल जोडा",
    table: "टेबल",
    scanToView: "मेनू पाहण्यासाठी स्कॅन करा",
    minimal: "साधे",
    dark: "गडद",
    cool: "आधुनिक",
    vibrant: "रंगीत",
    download: "डाउनलोड",
    delete: "हटवा",
  },

  restaurant: {
    title: "रेस्टॉरंट सेटिंग्ज",
    coverPhoto: "कव्हर फोटो",
    logo: "रेस्टॉरंट लोगो",
    uploadLogo: "लोगो अपलोड करण्यासाठी क्लिक करा (चौकोनी प्रतिमा शिफारसीय)",
    restaurantName: "रेस्टॉरंटचे नाव",
    cuisineType: "पाककृती प्रकार",
    address: "पत्ता",
    description: "वर्णन",
    phone: "फोन क्रमांक",
    email: "ईमेल",
    website: "वेबसाइट",
    openingHours: "कामकाजाची वेळ",
    save: "बदल जतन करा",
    saving: "जतन केले जात आहे...",
  },

  analytics: {
    title: "विश्लेषण",
    totalOrders: "एकूण ऑर्डर",
    revenue: "उत्पन्न",
    pending: "प्रलंबित",
    completed: "पूर्ण",
    cancelled: "रद्द",
    menuItems: "मेनू आयटम",
    categories: "श्रेण्या",
    tables: "टेबल",
    orders: "ऑर्डर",
    topOrdered: "सर्वाधिक ऑर्डर केलेले आयटम",
    orderStatus: "ऑर्डर स्थिती",
    today: "आज",
    days7: "७ दिवस",
    days30: "३० दिवस",
    days90: "९० दिवस",
    year: "१ वर्ष",
  },

  common: {
    add: "जोडा",
    edit: "संपादित करा",
    delete: "हटवा",
    save: "जतन करा",
    cancel: "रद्द करा",
    close: "बंद करा",
    preview: "पूर्वावलोकन",
    search: "शोधा",
    loading: "लोड होत आहे...",
    yes: "होय",
    no: "नाही",
    confirm: "पुष्टी करा",
    back: "मागे",
    next: "पुढे",
  },
},

  

  pages: {
    about: {
      title1: "आमच्याबद्दल",
      title2: "ZenQR Menu",
      hero: "रेस्टॉरंट्स त्यांचे मेनू सादर करण्याची पद्धत आधुनिक करणे हे आमचे ध्येय आहे, ज्यामुळे ग्राहकांना जलद, सोपा आणि संपर्करहित अनुभव मिळतो.",
      storyTitle: "आमची कहाणी",
      storyBody:
        "ZenQR Menu ची निर्मिती एका साध्या समस्येचे निराकरण करण्यासाठी करण्यात आली: छापील मेनू महाग असतात, अद्ययावत करणे कठीण असते आणि स्वच्छतेच्या दृष्टीने सर्वोत्तम नसतात. आम्ही रेस्टॉरंट्सना मेनू व्यवस्थापित करण्यासाठी, प्रत्येक टेबलसाठी QR कोड तयार करण्यासाठी आणि किंमती रिअल-टाइममध्ये अपडेट करण्यासाठी एकच प्लॅटफॉर्म प्रदान करतो.",
      believeTitle: "आमचा विश्वास",
      believeBody:
        "सर्वोत्तम तंत्रज्ञान तेच असते जे वापरण्यास अत्यंत सोपे असते. ग्राहक कोणतेही अॅप डाउनलोड न करता किंवा खाते तयार न करता मेनू पाहू शकतात आणि ऑर्डर देऊ शकतात.",
      cta: "आजच मोफत सुरू करा",
    },

    features: {
      title1: "तुमच्या रेस्टॉरंटसाठी",
      title2: "आवश्यक सर्व काही",
      sub: "QR कोडपासून विश्लेषणांपर्यंत संपूर्ण डिजिटल मेनू प्लॅटफॉर्म.",
      items: {
        qr: {
          t: "सानुकूल QR कोड",
          d: "प्रत्येक टेबल किंवा स्थानासाठी QR कोड तयार करा.",
        },
        menuMgmt: {
          t: "मेनू व्यवस्थापन",
          d: "आयटम, किंमती आणि फोटो त्वरित अपडेट करा.",
        },
        mobile: { t: "मोबाइल-अनुकूल", d: "सर्व स्मार्टफोनवर उत्कृष्ट अनुभव." },
        analytics: {
          t: "विश्लेषण",
          d: "स्कॅन, भेटी आणि लोकप्रिय पदार्थांचा मागोवा घ्या.",
        },
        brand: {
          t: "ब्रँड सानुकूलन",
          d: "तुमच्या रेस्टॉरंटचा लोगो आणि रंग वापरा.",
        },
        secure: {
          t: "सुरक्षित आणि विश्वासार्ह",
          d: "व्यावसायिक होस्टिंग आणि बॅकअप सेवा.",
        },
        instant: { t: "त्वरित अपडेट्स", d: "बदल त्वरित ग्राहकांना दिसतात." },
        kitchen: {
          t: "स्वयंपाकघर व्यवस्थापन",
          d: "ऑर्डर्सचे रिअल-टाइम व्यवस्थापन करा.",
        },
        tracking: {
          t: "ऑर्डर ट्रॅकिंग",
          d: "ग्राहक त्यांच्या ऑर्डरची स्थिती पाहू शकतात.",
        },
        multi: { t: "बहुभाषिक मेनू", d: "ग्राहकाच्या भाषेत मेनू दाखवा." },
        payments: {
          t: "एकात्मिक पेमेंट्स",
          d: "सुरक्षित ऑनलाइन पेमेंट स्वीकारा.",
        },
        support: { t: "मोफत सहाय्य", d: "सेटअप आणि सतत मदत." },
      },
    },

    pricing: {
      title1: "सोप्या",
      title2: "आणि पारदर्शक किंमती",
      sub: "मोफत सुरुवात करा आणि व्यवसाय वाढताच अपग्रेड करा.",
      secured:
        "🔒 Razorpay द्वारे सुरक्षित पेमेंट • कोणतेही लपविलेले शुल्क नाही • कधीही रद्द करा",
      processing: "प्रक्रिया सुरू आहे...",
      activePlan: "✓ सक्रिय योजना",
      currentHigher: "सध्याची योजना अधिक उच्च आहे",
      startFree: "मोफत सुरू करा",
      contactUs: "संपर्क करा",
      upgrade: "अपग्रेड करा",
      subscribe: "सदस्यता घ्या",
      subscribeNow: "आत्ताच सदस्यता घ्या",
      currentPlan: "सध्याची योजना",
      mostPopular: "सर्वाधिक लोकप्रिय",
      upTo: "पर्यंत",
      tables: "टेबल्स",
    },

    contact: {
      heroT1: "आमच्याशी",
      heroT2: "संपर्क साधा",
      heroSub:
        "काही प्रश्न आहेत किंवा डेमो पाहू इच्छिता? आम्ही मदतीसाठी तयार आहोत.",
      chatWa: "WhatsApp वर चॅट करा",
      sendMsgBtn: "संदेश पाठवा",

      methods: {
        emailT: "ईमेल",
        emailD: "सहाय्य आणि व्यावसायिक चौकशी",
        waT: "WhatsApp",
        waD: "त्वरित प्रतिसाद",
        chatT: "लाईव्ह चॅट",
        chatD: "तत्काळ मदत",
        chatDetail: "WhatsApp उघडा",
        mapT: "पत्ता",
        mapD: "भारत",
        mapDetail: "म्हैसूर",
      },

      sendT1: "आम्हाला",
      sendT2: "संदेश पाठवा",
      sendSub: "फॉर्म भरा आणि आम्ही शक्य तितक्या लवकर उत्तर देऊ.",
      sent: "संदेश पाठवला गेला!",
      sentBody: "आमच्याशी संपर्क साधल्याबद्दल धन्यवाद.",
      sendAnother: "आणखी एक संदेश पाठवा",

      fName: "नाव *",
      fEmail: "ईमेल *",
      fPhone: "फोन नंबर",
      fRest: "रेस्टॉरंटचे नाव",
      fMsg: "संदेश *",

      fNamePh: "तुमचे नाव",
      fEmailPh: "you@example.com",
      fPhonePh: "+91...",
      fRestPh: "रेस्टॉरंटचे नाव",
      fMsgPh: "तुमची गरज स्पष्ट करा",

      sending: "पाठवत आहे...",
      sendBtn: "पाठवा",

      demoT1: "मोफत",
      demoT2: "डेमो बुक करा",
      demoSub: "ZenQR Menu कसे कार्य करते ते पहा.",
      demoFeat1: "वैयक्तिक सादरीकरण",
      demoFeat2: "सेटअप मदत",
      demoFeat3: "कोणतीही बंधनकारक अट नाही",
      demoFeat4: "फक्त 15 मिनिटे",
      demoBtn: "डेमो बुक करा",

      whyTitle: "रेस्टॉरंट्स आम्हाला का निवडतात",
      stat1L: "100+ रेस्टॉरंट्स",
      stat1S: "आमच्यावर विश्वास ठेवतात",
      stat2L: "<10 मिनिटे",
      stat2S: "सेटअप वेळ",
      stat3L: "4.9/5",
      stat3S: "ग्राहक समाधान",
      stat4L: "99.9%",
      stat4S: "अपटाइम",

      testT1: "रेस्टॉरंट",
      testT2: "मालकांची पसंती",
      testSub: "आमचे ग्राहक काय म्हणतात ते पहा.",

      faqT1: "नेहमी विचारले जाणारे",
      faqT2: "प्रश्न",

      mapT1: "आम्हाला",
      mapT2: "शोधा",
      mapSub: "म्हैसूर, भारत",

      requiredFields: "कृपया सर्व आवश्यक माहिती भरा",
      openingWa: "WhatsApp उघडत आहे...",
      failed: "काहीतरी चूक झाली.",
    },

    privacy: {
      title: "गोपनीयता धोरण",
      updated: "शेवटचे अद्यतन: मे 2026",

      s1T: "आम्ही कोणती माहिती गोळा करतो",
      s1B: "आम्ही तुमची खाते माहिती आणि तुम्ही प्रदान केलेला मेनू डेटा गोळा करतो.",

      s2T: "डेटाचा वापर",
      s2B: "आमच्या सेवा प्रदान करण्यासाठी, देखभाल करण्यासाठी आणि सुधारण्यासाठी आम्ही डेटाचा वापर करतो.",

      s3T: "डेटा शेअरिंग",
      s3B: "आम्ही तुमची वैयक्तिक माहिती कधीही तृतीय पक्षाला विकत नाही.",

      s4T: "तुमचे अधिकार",
      s4B: "तुम्ही कोणत्याही वेळी तुमचा डेटा निर्यात किंवा हटविण्याची विनंती करू शकता.",

      s5T: "संपर्क",
      s5B: "गोपनीयतेसंबंधी प्रश्नांसाठी hello@zenqrmenu.com वर ईमेल करा.",
    },

    terms: {
      title: "सेवा अटी",
      updated: "शेवटचे अद्यतन: मे 2026",

      s1T: "1. स्वीकार",
      s1B: "ZenQR Menu वापरून तुम्ही या अटींना सहमती देता.",

      s2T: "2. सदस्यता",
      s2B: "सशुल्क योजना Razorpay द्वारे मासिक नूतनीकरण केल्या जातात. तुम्ही कधीही रद्द करू शकता.",

      s3T: "3. स्वीकारार्ह वापर",
      s3B: "बेकायदेशीर सामग्रीसाठी सेवा वापरू नका किंवा प्लॅटफॉर्ममध्ये अडथळा आणण्याचा प्रयत्न करू नका.",

      s4T: "4. परतावा",
      s4B: "पेमेंटनंतर 7 दिवसांच्या आत केलेल्या परताव्याच्या विनंत्या स्वतंत्रपणे तपासल्या जातील.",

      s5T: "5. जबाबदारी",
      s5B: "सेवा 'जशी आहे तशी' प्रदान केली जाते. अप्रत्यक्ष नुकसानीसाठी आम्ही जबाबदार नाही.",

      s6T: "6. संपर्क",
      s6B: "प्रश्नांसाठी hello@zenqrmenu.com वर ईमेल करा.",
    },

    refund: {
      title: "परतावा धोरण",
      updated: "शेवटचे अद्यतन: मे 2026",

      intro:
        "ZenQR Menu विश्वासार्ह डिजिटल मेनू आणि रेस्टॉरंट व्यवस्थापन सेवा प्रदान करण्यासाठी वचनबद्ध आहे. हे धोरण कोणत्या परिस्थितीत परतावा दिला जाऊ शकतो याचे स्पष्टीकरण देते.",

      s1T: "1. सदस्यता पेमेंट",
      s1B: "सदस्यता सक्रिय झाल्यानंतर भरलेली फी सामान्यतः परत केली जात नाही.",

      s2T: "2. दुहेरी पेमेंट",
      s2B: "तांत्रिक त्रुटीमुळे एकाच सदस्यतेसाठी दोनदा शुल्क आकारले गेले असल्यास, पडताळणीनंतर अतिरिक्त रक्कम परत केली जाईल.",

      s3T: "3. सेवा अनुपलब्धता",
      s3B: "ZenQR Menu मुळे सेवा दीर्घकाळ अनुपलब्ध असल्यास, परतावा किंवा भरपाईसाठी आमच्या सहाय्यक टीमशी संपर्क साधू शकता.",

      s4T: "4. सदस्यता रद्द करणे",
      s4B: "सदस्यता रद्द केल्याने भविष्यातील नूतनीकरणे थांबतील, परंतु चालू बिलिंग कालावधीसाठी स्वयंचलित परतावा मिळणार नाही.",

      s5T: "5. आमच्याशी संपर्क साधा",
      s5B: "परताव्यासंबंधी प्रश्नांसाठी संपर्क करा:",
    },

    cancellation: {
      title: "रद्द करण्याचे धोरण",
      updated: "शेवटचे अद्यतन: मे 2026",

      intro:
        "हे धोरण ZenQR Menu सदस्यता कशी रद्द करायची आणि त्यानंतर काय होईल हे स्पष्ट करते.",

      s1T: "1. सदस्यता रद्द करणे",
      s1B: "तुम्ही तुमच्या डॅशबोर्डमधून किंवा सहाय्यक टीमशी संपर्क साधून कोणत्याही वेळी सदस्यता रद्द करू शकता.",

      s2T: "2. रद्द केल्याचा परिणाम",
      s2B: "रद्द केल्यानंतर:",

      s2L1: "भविष्यात कोणतेही बिलिंग होणार नाही.",
      s2L2: "सध्याचे सदस्यत्व फायदे बिलिंग कालावधी संपेपर्यंत सक्रिय राहतील.",
      s2L3: "सदस्यत्व कालावधी संपल्यानंतर प्रीमियम वैशिष्ट्यांचा प्रवेश संपेल.",

      s3T: "3. अंशतः परतावा नाही",
      s3B: "कायद्याने आवश्यक असल्याशिवाय, न वापरलेल्या कालावधीसाठी अंशतः परतावा दिला जाणार नाही.",

      s4T: "4. संपर्क माहिती",
      s4B: "रद्द करण्यासंबंधी मदतीसाठी संपर्क करा:",
    },

    menuView: {
      invalidLink: "अवैध मेनू लिंक",
      invalidLinkBody:
        "या QR कोड किंवा लिंकमध्ये रेस्टॉरंट ओळख उपलब्ध नाही. कृपया वैध QR कोड स्कॅन करा.",

      menuNotFound: "मेनू सापडला नाही",
      menuLoadFail:
        "मेनू लोड करता आला नाही. रेस्टॉरंट अस्तित्वात नसू शकते किंवा लिंक अवैध असू शकते.",

      tableId: "टेबल आयडी",
      table: "टेबल",
      all: "सर्व",
      noItems: "या विभागात कोणतेही पदार्थ उपलब्ध नाहीत.",

      add: "जोडा",
      viewCart: "कार्ट पहा →",

      itemsOne: "पदार्थ",
      itemsOther: "पदार्थ",

      yourOrder: "तुमची ऑर्डर",
      orderPlaced: "ऑर्डर यशस्वीरित्या दिली!",
      orderPlacedSub: "तुमची ऑर्डर स्वयंपाकघरात पाठवण्यात आली आहे.",

      each: "प्रति",

      optionalDetails: "ऐच्छिक तपशील",
      name: "नाव",
      phone: "फोन",

      yourName: "तुमचे नाव",
      phoneNumber: "फोन नंबर",

      total: "एकूण",

      placing: "ऑर्डर पाठवली जात आहे...",
      placeOrder: "ऑर्डर द्या",

      kitchenStatus: "स्वयंपाकघर स्थिती",
      orderHash: "ऑर्डर #",

      wantMore: "आणखी हवे आहे का? खाली पदार्थ जोडा आणि कधीही दुसरी ऑर्डर द्या.",

      dismiss: "बंद करा",

      completedTitle: "पूर्ण झाले",
      completedSub:
        "तुमच्या जेवणाचा आनंद घ्या! तुम्ही कधीही पुन्हा ऑर्डर देऊ शकता.",

      cancelledTitle: "रद्द केले",
      cancelledSub: "मदतीसाठी कर्मचाऱ्यांशी संपर्क साधा.",

      stReceived: "ऑर्डर प्राप्त झाली",
      stReceivedD: "स्वयंपाकघराच्या पुष्टीकरणाची प्रतीक्षा",

      stConfirmed: "पुष्टी झाली",
      stConfirmedD: "स्वयंपाकघराने तुमची ऑर्डर पुष्टी केली आहे",

      stPreparing: "तयार केले जात आहे",
      stPreparingD: "तुमचे अन्न तयार केले जात आहे",

      stReady: "वितरणासाठी तयार",
      stReadyD: "तुमचे अन्न तुमच्या टेबलकडे येत आहे",

      stCompleted: "पूर्ण झाले",
      stCompletedD: "आनंद घ्या! पुढील ऑर्डरसाठी टेबल तयार आहे",
    },
  },
};

// For the remaining languages we fall back to English copy initially.
// Drop in proper translations here when ready.

const fallback = en;

export const resources = {
  en: { translation: en },
  hi: { translation: hi },
  bn: { translation: bn },
  ta: { translation: ta },
  te: { translation: te },
  ml: { translation: ml },
  kn: { translation: kn },
  mr: { translation: mr },
  ur: { translation: ur },
  ar: { translation: ar },
  es: { translation: es },
  fr: { translation: fr },
  de: { translation: de },
  it: { translation: it },
  pt: { translation: pt },
  ru: { translation: ru },
  tr: { translation: tr },
  "zh-CN": { translation: zhCN },
  ja: { translation: ja },
  ko: { translation: ko },
  th: { translation: th },
  vi: { translation: vi },
} as const;
