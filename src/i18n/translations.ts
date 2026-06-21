// Translation resources. To add a language, append to SUPPORTED_LANGUAGES and
// add a matching object to `resources` below. Missing keys fall back to English.

export type LangCode =
  | "en" | "hi" | "es" | "fr" | "ar" | "zh-CN" | "ja"
  | "ta" | "ml" | "de" | "pt" | "it" | "ru" | "ko"
  | "tr" | "th" | "ur" | "vi" | "bn" | "mr" | "te" | "kn";

export const SUPPORTED_LANGUAGES: { code: LangCode; native: string; english: string }[] = [
  { code: "en",    native: "English",     english: "English" },
  { code: "hi",    native: "हिन्दी",       english: "Hindi" },
  { code: "bn",    native: "বাংলা",        english: "Bengali" },
  { code: "ta",    native: "தமிழ்",        english: "Tamil" },
  { code: "te",    native: "తెలుగు",       english: "Telugu" },
  { code: "ml",    native: "മലയാളം",      english: "Malayalam" },
  { code: "kn",    native: "ಕನ್ನಡ",         english: "Kannada" },
  { code: "mr",    native: "मराठी",         english: "Marathi" },
  { code: "ur",    native: "اردو",          english: "Urdu" },
  { code: "ar",    native: "العربية",       english: "Arabic" },
  { code: "es",    native: "Español",      english: "Spanish" },
  { code: "fr",    native: "Français",     english: "French" },
  { code: "de",    native: "Deutsch",      english: "German" },
  { code: "it",    native: "Italiano",     english: "Italian" },
  { code: "pt",    native: "Português",    english: "Portuguese" },
  { code: "ru",    native: "Русский",       english: "Russian" },
  { code: "tr",    native: "Türkçe",       english: "Turkish" },
  { code: "zh-CN", native: "简体中文",       english: "Chinese (Simplified)" },
  { code: "ja",    native: "日本語",         english: "Japanese" },
  { code: "ko",    native: "한국어",          english: "Korean" },
  { code: "th",    native: "ไทย",           english: "Thai" },
  { code: "vi",    native: "Tiếng Việt",   english: "Vietnamese" },
];

type Dict = {
  nav: { home: string; features: string; pricing: string; about: string; contact: string; dashboard: string; login: string; logout: string; getStarted: string; language: string };
  footer: { tagline: string; product: string; company: string; legal: string; howItWorks: string; whatsapp: string; privacy: string; terms: string; refund: string; cancellation: string; help: string; rights: string };
  landing: { heroTitle1: string; heroTitle2: string; heroSub: string; ctaPrimary: string; ctaSecondary: string; noCard: string; featuresTitle1: string; featuresTitle2: string; featuresSub: string; stepsTitle1: string; stepsTitle2: string; stepsSub: string; pricingTitle1: string; pricingTitle2: string; pricingSub: string; popular: string; ctaTitle: string; ctaSub: string };
  auth: { login: string; loggingIn: string; signup: string; createAccount: string; creating: string; usernameOrEmail: string; username: string; email: string; password: string; confirmPassword: string; or: string; forgot: string; noAccount: string; haveAccount: string; signupLink: string; loginLink: string; welcomeBack: string; loginFailed: string; checkEmail: string; checkEmailSub: string; sentTo: string; goToLogin: string; resend: string; resending: string; resentSpam: string; emailVerified: string; emailVerifiedSub: string; continueLogin: string };
  menu: { loading: string; empty: string; addToCart: string; viewCart: string };
  common: { error: string; serverError: string };
  // Page-level strings. Optional so existing language dicts remain valid;
  // missing keys cleanly fall back to English via i18next fallbackLng.
  pages?: PagesDict;
};

type FeatureItem = { t: string; d: string };
type PagesDict = {
  about: { title1: string; title2: string; hero: string; storyTitle: string; storyBody: string; believeTitle: string; believeBody: string; cta: string };
  features: { title1: string; title2: string; sub: string; items: Record<"qr"|"menuMgmt"|"mobile"|"analytics"|"brand"|"secure"|"instant"|"kitchen"|"tracking"|"multi"|"payments"|"support", FeatureItem> };
  pricing: { title1: string; title2: string; sub: string; secured: string; processing: string; activePlan: string; currentHigher: string; startFree: string; contactUs: string; upgrade: string; subscribe: string; subscribeNow: string; currentPlan: string; mostPopular: string; upTo: string; tables: string };
  contact: {
    heroT1: string; heroT2: string; heroSub: string; chatWa: string; sendMsgBtn: string;
    methods: { emailT: string; emailD: string; waT: string; waD: string; chatT: string; chatD: string; chatDetail: string; mapT: string; mapD: string; mapDetail: string };
    sendT1: string; sendT2: string; sendSub: string; sent: string; sentBody: string; sendAnother: string;
    fName: string; fEmail: string; fPhone: string; fRest: string; fMsg: string;
    fNamePh: string; fEmailPh: string; fPhonePh: string; fRestPh: string; fMsgPh: string;
    sending: string; sendBtn: string;
    demoT1: string; demoT2: string; demoSub: string; demoFeat1: string; demoFeat2: string; demoFeat3: string; demoFeat4: string; demoBtn: string;
    whyTitle: string; stat1L: string; stat1S: string; stat2L: string; stat2S: string; stat3L: string; stat3S: string; stat4L: string; stat4S: string;
    testT1: string; testT2: string; testSub: string;
    faqT1: string; faqT2: string;
    mapT1: string; mapT2: string; mapSub: string;
    requiredFields: string; openingWa: string; failed: string;
  };
  privacy: { title: string; updated: string; s1T: string; s1B: string; s2T: string; s2B: string; s3T: string; s3B: string; s4T: string; s4B: string; s5T: string; s5B: string };
  terms: { title: string; updated: string; s1T: string; s1B: string; s2T: string; s2B: string; s3T: string; s3B: string; s4T: string; s4B: string; s5T: string; s5B: string; s6T: string; s6B: string };
  refund: { title: string; updated: string; intro: string; s1T: string; s1B: string; s2T: string; s2B: string; s3T: string; s3B: string; s4T: string; s4B: string; s5T: string; s5B: string };
  cancellation: { title: string; updated: string; intro: string; s1T: string; s1B: string; s2T: string; s2B: string; s2L1: string; s2L2: string; s2L3: string; s3T: string; s3B: string; s4T: string; s4B: string };
  menuView: {
    invalidLink: string; invalidLinkBody: string; menuNotFound: string; menuLoadFail: string;
    tableId: string; table: string; all: string; noItems: string; add: string; viewCart: string;
    itemsOne: string; itemsOther: string;
    yourOrder: string; orderPlaced: string; orderPlacedSub: string; each: string;
    optionalDetails: string; name: string; phone: string; yourName: string; phoneNumber: string;
    total: string; placing: string; placeOrder: string;
    kitchenStatus: string; orderHash: string; wantMore: string; dismiss: string;
    completedTitle: string; completedSub: string; cancelledTitle: string; cancelledSub: string;
    stReceived: string; stReceivedD: string; stConfirmed: string; stConfirmedD: string;
    stPreparing: string; stPreparingD: string; stReady: string; stReadyD: string;
    stCompleted: string; stCompletedD: string;
  };
};

const en: Dict = {
  nav: { home: "Home", features: "Features", pricing: "Pricing", about: "About", contact: "Contact", dashboard: "Dashboard", login: "Log In", logout: "Log Out", getStarted: "Get Started Free", language: "Language" },
  footer: { tagline: "Create beautiful digital menus with QR codes for your restaurant. Go contactless, save costs, and delight your customers.", product: "Product", company: "Company", legal: "Legal", howItWorks: "How It Works", whatsapp: "WhatsApp", privacy: "Privacy Policy", terms: "Terms of Service", refund: "Refund Policy", cancellation: "Cancellation Policy", help: "Help", rights: "All rights reserved." },
  landing: { heroTitle1: "Digital Menus,", heroTitle2: "Made Simple", heroSub: "Create beautiful QR code menus for your restaurant in minutes. Go contactless, reduce printing costs, and update your menu anytime — from anywhere.", ctaPrimary: "Get Started Free", ctaSecondary: "See How It Works", noCard: "No credit card required • Free forever plan", featuresTitle1: "Everything You Need to Go", featuresTitle2: "Digital", featuresSub: "Powerful tools to create, manage, and share your restaurant menu with ease.", stepsTitle1: "Get Started in", stepsTitle2: "3 Easy Steps", stepsSub: "From signup to serving digital menus — it takes less than 10 minutes.", pricingTitle1: "Simple,", pricingTitle2: "Transparent Pricing", pricingSub: "Start free and upgrade as your business grows.", popular: "Most Popular", ctaTitle: "Ready to Modernize Your Menu?", ctaSub: "Join hundreds of restaurants already using Zen Menu to serve their customers a better dining experience." },
  auth: { login: "Log In", loggingIn: "Logging in...", signup: "Sign Up", createAccount: "Create Account", creating: "Creating...", usernameOrEmail: "Username or Email", username: "Username", email: "Email", password: "Password", confirmPassword: "Confirm Password", or: "or", forgot: "Forgot password?", noAccount: "Don't have an account?", haveAccount: "Already have an account?", signupLink: "Sign Up", loginLink: "Log In", welcomeBack: "Welcome back!", loginFailed: "Login Failed", checkEmail: "Check Your Email", checkEmailSub: "Please click the link in the email to verify your account. Once verified, you can log in.", sentTo: "We've sent a verification link to", goToLogin: "Go to Login", resend: "Resend Verification Email", resending: "Resending...", resentSpam: "Didn't receive the email? Check your spam folder or click resend above.", emailVerified: "Email Verified!", emailVerifiedSub: "Your email has been successfully verified. You can now log in to your account.", continueLogin: "Continue to Login" },
  menu: { loading: "Loading menu...", empty: "No items available.", addToCart: "Add to cart", viewCart: "View cart" },
  common: { error: "Error", serverError: "Could not connect to server." },
  pages: {
    about: {
      title1: "About", title2: "ZenQR Menu",
      hero: "We're on a mission to modernize how restaurants present their menus — making dining contactless, fast, and beautiful for every guest.",
      storyTitle: "Our Story",
      storyBody: "ZenQR Menu was built to solve a simple problem: paper menus are expensive, slow to update, and unhygienic. We give restaurants a single dashboard to manage menus, generate QR codes per table, and update prices in real time.",
      believeTitle: "What We Believe",
      believeBody: "Great technology should be invisible. Diners scan, browse, and order — no apps, no logins, no friction. Restaurant owners get powerful tools without the complexity.",
      cta: "Start Free Today",
    },
    features: {
      title1: "Everything Your", title2: "Restaurant Needs",
      sub: "A complete digital menu platform — from QR generation to analytics — in one easy dashboard.",
      items: {
        qr: { t: "Custom QR Codes", d: "Generate styled, branded QR codes per table or location." },
        menuMgmt: { t: "Menu Management", d: "Add categories, items, prices, and photos in real time." },
        mobile: { t: "Mobile-First Menus", d: "Beautiful, fast-loading menus optimized for any phone." },
        analytics: { t: "Analytics", d: "Track scans, views, and the most popular items." },
        brand: { t: "Brand Customization", d: "Match your restaurant's colors, logo, and identity." },
        secure: { t: "Secure & Reliable", d: "Enterprise-grade hosting with daily backups." },
        instant: { t: "Instant Updates", d: "Change a price, and customers see it on the next scan." },
        kitchen: { t: "Real-Time Kitchen Workflow", d: "Give your kitchen a live, organized view of every order — from received to ready." },
        tracking: { t: "Live Order Tracking", d: "Keep diners engaged with an app-like experience that shows their order status in real time." },
        multi: { t: "Multi-Language Menus", d: "Serve global diners with menus that adapt to their preferred language instantly." },
        payments: { t: "Seamless Payments", d: "Accept secure online payments through Razorpay — UPI, cards, and wallets supported." },
        support: { t: "Free Onboarding & Support", d: "We set up your menu, QR codes, and branding for free — plus dedicated support whenever you need." },
      },
    },
    pricing: {
      title1: "Simple,", title2: "Transparent Pricing",
      sub: "Start free and upgrade as your business grows. No hidden fees, cancel anytime.",
      secured: "🔒 Payments secured by Razorpay • Cancel anytime • No hidden charges",
      processing: "Processing...", activePlan: "✓ Active Plan", currentHigher: "Current Plan is Higher",
      startFree: "Start Free", contactUs: "Contact Us", upgrade: "Upgrade", subscribe: "Subscribe", subscribeNow: "Subscribe Now",
      currentPlan: "Current Plan", mostPopular: "Most Popular", upTo: "Up to", tables: "tables",
    },
    contact: {
      heroT1: "Let's", heroT2: "Get in Touch",
      heroSub: "Have questions? Want a demo? We'd love to hear from you. Reach out and we'll respond within hours.",
      chatWa: "Chat on WhatsApp", sendMsgBtn: "Send a Message",
      methods: {
        emailT: "Email Us", emailD: "For support & sales enquiries",
        waT: "WhatsApp Only", waD: "Quick replies, Mon–Sat 10am–7pm",
        chatT: "Live Chat", chatD: "Instant support via WhatsApp", chatDetail: "Chat on WhatsApp",
        mapT: "Office Address", mapD: "Karnataka, India", mapDetail: "Gokulam, Mysore",
      },
      sendT1: "Send Us a", sendT2: "Message",
      sendSub: "Fill in the form and we'll get back to you within 24 hours.",
      sent: "Message Sent!", sentBody: "Thank you for reaching out. We'll get back to you shortly.",
      sendAnother: "Send Another Message",
      fName: "Name *", fEmail: "Email *", fPhone: "Phone (optional)", fRest: "Restaurant Name", fMsg: "Message / Requirement *",
      fNamePh: "Your name", fEmailPh: "you@example.com", fPhonePh: "+91-XXXXXXXXXX", fRestPh: "Your restaurant", fMsgPh: "Tell us what you're looking for...",
      sending: "Sending...", sendBtn: "Send Message",
      demoT1: "Book a", demoT2: "Free Demo",
      demoSub: "See Zen Menu in action! We'll walk you through the platform and show you how easy it is to digitize your restaurant menu.",
      demoFeat1: "Personalized walkthrough", demoFeat2: "Setup assistance included",
      demoFeat3: "No commitment required", demoFeat4: "Takes just 15 minutes",
      demoBtn: "Book Free Demo on WhatsApp",
      whyTitle: "Why Restaurants Choose Us",
      stat1L: "100+ Restaurants", stat1S: "Trust Zen Menu",
      stat2L: "< 10 Minutes", stat2S: "To go live",
      stat3L: "4.9/5 Rating", stat3S: "Customer satisfaction",
      stat4L: "99.9% Uptime", stat4S: "Always available",
      testT1: "Trusted by", testT2: "Restaurant Owners",
      testSub: "See what our customers have to say about Zen Menu.",
      faqT1: "Frequently Asked", faqT2: "Questions",
      mapT1: "Find", mapT2: "Us", mapSub: "Gokulam, Mysore, Karnataka, India",
      requiredFields: "Please fill in all required fields",
      openingWa: "Opening WhatsApp to send your message!",
      failed: "Something went wrong. Please try again.",
    },
    privacy: {
      title: "Privacy Policy", updated: "Last updated: May 2026",
      s1T: "1. Information We Collect", s1B: "We collect account details (name, email, restaurant info) and menu data you provide. We collect anonymous analytics on menu scans and views.",
      s2T: "2. How We Use Your Data", s2B: "To deliver the service, send transactional emails, process payments via Razorpay, and improve our product.",
      s3T: "3. Data Sharing", s3B: "We never sell your data. We share data only with processors required to run the service (hosting, payments, email).",
      s4T: "4. Your Rights", s4B: "You may request data export or account deletion any time at hello@zenqrmenu.com.",
      s5T: "5. Contact", s5B: "Questions? Email hello@zenqrmenu.com.",
    },
    terms: {
      title: "Terms of Service", updated: "Last updated: May 2026",
      s1T: "1. Acceptance", s1B: "By using ZenQR Menu, you agree to these terms.",
      s2T: "2. Subscriptions", s2B: "Paid plans renew monthly via Razorpay. Cancel any time from your dashboard.",
      s3T: "3. Acceptable Use", s3B: "Don't use the service for unlawful content or attempt to disrupt the platform.",
      s4T: "4. Refunds", s4B: "Refund requests within 7 days of a charge are reviewed case-by-case.",
      s5T: "5. Liability", s5B: "Service is provided \"as is\". We're not liable for indirect damages.",
      s6T: "6. Contact", s6B: "For questions, email hello@zenqrmenu.com.",
    },
    refund: {
      title: "Refund Policy", updated: "Last updated: May 2026",
      intro: "At ZenQR Menu, we strive to provide reliable digital menu and restaurant management services. This Refund Policy outlines the circumstances under which refunds may be granted.",
      s1T: "1. Subscription Payments", s1B: "All subscription fees paid for ZenQR Menu plans are generally non-refundable once the subscription has been activated.",
      s2T: "2. Duplicate Payments", s2B: "If you are charged multiple times for the same subscription due to a technical error, the duplicate payment will be refunded after verification.",
      s3T: "3. Service Unavailability", s3B: "In the event of prolonged service unavailability caused solely by ZenQR Menu, you may contact our support team for review and possible compensation or refund.",
      s4T: "4. Cancellation of Subscription", s4B: "Cancelling a subscription will prevent future renewals but will not automatically result in a refund for the current billing period.",
      s5T: "5. Contact Us", s5B: "For refund-related queries, please email us at",
    },
    cancellation: {
      title: "Cancellation Policy", updated: "Last updated: May 2026",
      intro: "This Cancellation Policy explains how you may cancel your ZenQR Menu subscription and what to expect after cancellation.",
      s1T: "1. Subscription Cancellation", s1B: "You may cancel your subscription at any time through your account dashboard or by contacting our support team.",
      s2T: "2. Effect of Cancellation", s2B: "Upon cancellation:",
      s2L1: "No future billing will occur.",
      s2L2: "Existing subscription benefits remain active until the end of the current billing cycle.",
      s2L3: "Access to premium features will expire after the subscription period ends.",
      s3T: "3. No Partial Refunds", s3B: "ZenQR Menu does not provide partial refunds for unused portions of subscription periods unless required by law.",
      s4T: "4. Contact Information", s4B: "For cancellation assistance, please email us at",
    },
    menuView: {
      invalidLink: "Invalid Menu Link",
      invalidLinkBody: "This QR code or link is missing the restaurant identifier. Please scan a valid QR code.",
      menuNotFound: "Menu Not Found",
      menuLoadFail: "Could not load the menu. The restaurant may not exist or the link is invalid.",
      tableId: "Table ID", table: "Table", all: "All", noItems: "No items in this category.",
      add: "ADD", viewCart: "View Cart →",
      itemsOne: "item", itemsOther: "items",
      yourOrder: "Your Order", orderPlaced: "Order Placed!", orderPlacedSub: "Your order has been sent to the kitchen",
      each: "each", optionalDetails: "Optional Details", name: "Name", phone: "Phone",
      yourName: "Your name", phoneNumber: "Phone number",
      total: "Total", placing: "Placing Order...", placeOrder: "Place Order",
      kitchenStatus: "Kitchen Status", orderHash: "Order #", wantMore: "Want more? Just add items below and place another order anytime.",
      dismiss: "Dismiss",
      completedTitle: "Completed", completedSub: "Enjoy your meal! You can keep ordering anytime from the menu below.",
      cancelledTitle: "Cancelled", cancelledSub: "Please speak to staff if you need help.",
      stReceived: "Order Received", stReceivedD: "Waiting for the kitchen to confirm",
      stConfirmed: "Confirmed", stConfirmedD: "Kitchen has confirmed your order",
      stPreparing: "Preparing", stPreparingD: "Your food is being prepared",
      stReady: "Ready for Delivery", stReadyD: "Your food is on its way to your table",
      stCompleted: "Completed", stCompletedD: "Enjoy! Table is ready for the next order",
    },
  },
};

const hi: Dict = {
  nav: { home: "होम", features: "विशेषताएँ", pricing: "मूल्य", about: "हमारे बारे में", contact: "संपर्क", dashboard: "डैशबोर्ड", login: "लॉग इन", logout: "लॉग आउट", getStarted: "मुफ़्त शुरू करें", language: "भाषा" },
  footer: { tagline: "अपने रेस्तरां के लिए QR कोड के साथ सुंदर डिजिटल मेनू बनाएं। संपर्क रहित जाएं, लागत बचाएं और ग्राहकों को प्रसन्न करें।", product: "उत्पाद", company: "कंपनी", legal: "क़ानूनी", howItWorks: "यह कैसे काम करता है", whatsapp: "व्हाट्सएप", privacy: "गोपनीयता नीति", terms: "सेवा की शर्तें", refund: "रिफ़ंड नीति", cancellation: "रद्दीकरण नीति", help: "सहायता", rights: "सर्वाधिकार सुरक्षित।" },
  landing: { heroTitle1: "डिजिटल मेनू,", heroTitle2: "आसान बनाया", heroSub: "मिनटों में अपने रेस्तरां के लिए सुंदर QR कोड मेनू बनाएं। संपर्क रहित जाएं, छपाई की लागत कम करें और कभी भी, कहीं से भी अपना मेनू अपडेट करें।", ctaPrimary: "मुफ़्त शुरू करें", ctaSecondary: "देखें यह कैसे काम करता है", noCard: "क्रेडिट कार्ड की आवश्यकता नहीं • हमेशा के लिए मुफ़्त योजना", featuresTitle1: "डिजिटल होने के लिए आवश्यक", featuresTitle2: "सब कुछ", featuresSub: "अपने रेस्तरां मेनू को आसानी से बनाने, प्रबंधित और साझा करने के लिए शक्तिशाली उपकरण।", stepsTitle1: "शुरू करें", stepsTitle2: "3 आसान चरणों में", stepsSub: "साइनअप से डिजिटल मेनू परोसने तक — इसमें 10 मिनट से भी कम समय लगता है।", pricingTitle1: "सरल,", pricingTitle2: "पारदर्शी मूल्य", pricingSub: "मुफ़्त शुरू करें और अपने व्यवसाय के बढ़ने के साथ अपग्रेड करें।", popular: "सबसे लोकप्रिय", ctaTitle: "अपना मेनू आधुनिक बनाने के लिए तैयार हैं?", ctaSub: "सैकड़ों रेस्तरां पहले से ही Zen Menu का उपयोग कर रहे हैं अपने ग्राहकों को बेहतर डाइनिंग अनुभव देने के लिए।" },
  auth: { login: "लॉग इन", loggingIn: "लॉग इन हो रहा है...", signup: "साइन अप", createAccount: "खाता बनाएं", creating: "बनाया जा रहा है...", usernameOrEmail: "यूज़रनेम या ईमेल", username: "यूज़रनेम", email: "ईमेल", password: "पासवर्ड", confirmPassword: "पासवर्ड की पुष्टि करें", or: "या", forgot: "पासवर्ड भूल गए?", noAccount: "खाता नहीं है?", haveAccount: "पहले से खाता है?", signupLink: "साइन अप करें", loginLink: "लॉग इन करें", welcomeBack: "वापसी पर स्वागत है!", loginFailed: "लॉग इन विफल", checkEmail: "अपना ईमेल देखें", checkEmailSub: "कृपया अपना खाता सत्यापित करने के लिए ईमेल में लिंक पर क्लिक करें। सत्यापित होने के बाद, आप लॉग इन कर सकते हैं।", sentTo: "हमने सत्यापन लिंक भेजा है", goToLogin: "लॉग इन पर जाएं", resend: "सत्यापन ईमेल पुनः भेजें", resending: "पुनः भेजा जा रहा है...", resentSpam: "ईमेल नहीं मिला? अपना स्पैम फ़ोल्डर देखें या ऊपर पुनः भेजें पर क्लिक करें।", emailVerified: "ईमेल सत्यापित!", emailVerifiedSub: "आपका ईमेल सफलतापूर्वक सत्यापित हो गया है। अब आप अपने खाते में लॉग इन कर सकते हैं।", continueLogin: "लॉग इन पर जारी रखें" },
  menu: { loading: "मेनू लोड हो रहा है...", empty: "कोई आइटम उपलब्ध नहीं।", addToCart: "कार्ट में जोड़ें", viewCart: "कार्ट देखें" },
  common: { error: "त्रुटि", serverError: "सर्वर से कनेक्ट नहीं हो सका।" },
  pages: {
    about: {
      title1: "हमारे बारे में", title2: "ZenQR Menu",
      hero: "हम रेस्तरां के मेनू प्रस्तुत करने के तरीके को आधुनिक बनाने के मिशन पर हैं — हर मेहमान के लिए डाइनिंग को संपर्क रहित, तेज़ और सुंदर बनाते हैं।",
      storyTitle: "हमारी कहानी",
      storyBody: "ZenQR Menu एक सरल समस्या को हल करने के लिए बनाया गया था: कागज़ के मेनू महंगे, अपडेट करने में धीमे और अस्वच्छ होते हैं। हम रेस्तरांओं को मेनू प्रबंधन, हर टेबल के लिए QR कोड बनाने और रीयल-टाइम में कीमतें अपडेट करने के लिए एक डैशबोर्ड देते हैं।",
      believeTitle: "हम क्या मानते हैं",
      believeBody: "बेहतरीन तकनीक अदृश्य होनी चाहिए। मेहमान स्कैन करें, ब्राउज़ करें और ऑर्डर करें — कोई ऐप नहीं, कोई लॉगिन नहीं, कोई परेशानी नहीं।",
      cta: "आज ही मुफ़्त शुरू करें",
    },
    features: {
      title1: "आपके रेस्तरां के लिए", title2: "सब कुछ",
      sub: "QR जनरेशन से एनालिटिक्स तक — एक आसान डैशबोर्ड में पूरा डिजिटल मेनू प्लेटफ़ॉर्म।",
      items: {
        qr: { t: "कस्टम QR कोड", d: "हर टेबल या स्थान के लिए ब्रांडेड QR कोड बनाएं।" },
        menuMgmt: { t: "मेनू प्रबंधन", d: "रीयल-टाइम में श्रेणियाँ, आइटम, कीमतें और फ़ोटो जोड़ें।" },
        mobile: { t: "मोबाइल-फ़र्स्ट मेनू", d: "किसी भी फ़ोन के लिए अनुकूलित सुंदर, तेज़ मेनू।" },
        analytics: { t: "एनालिटिक्स", d: "स्कैन, व्यूज़ और लोकप्रिय आइटम ट्रैक करें।" },
        brand: { t: "ब्रांड कस्टमाइज़ेशन", d: "अपने रेस्तरां के रंग, लोगो और पहचान से मेल खाएं।" },
        secure: { t: "सुरक्षित और विश्वसनीय", d: "दैनिक बैकअप के साथ एंटरप्राइज़-ग्रेड होस्टिंग।" },
        instant: { t: "तुरंत अपडेट", d: "कीमत बदलें, अगले स्कैन पर ग्राहकों को दिखेगी।" },
        kitchen: { t: "रीयल-टाइम किचन वर्कफ़्लो", d: "हर ऑर्डर का लाइव व्यू — मिलने से तैयार होने तक।" },
        tracking: { t: "लाइव ऑर्डर ट्रैकिंग", d: "ऐप जैसा अनुभव जो रीयल-टाइम में ऑर्डर स्टेटस दिखाता है।" },
        multi: { t: "बहु-भाषा मेनू", d: "वैश्विक मेहमानों को पसंदीदा भाषा में मेनू दें।" },
        payments: { t: "सहज भुगतान", d: "Razorpay के माध्यम से UPI, कार्ड और वॉलेट स्वीकारें।" },
        support: { t: "मुफ़्त ऑनबोर्डिंग और सहायता", d: "हम आपका मेनू, QR और ब्रांडिंग मुफ़्त में सेट करते हैं।" },
      },
    },
    pricing: {
      title1: "सरल,", title2: "पारदर्शी मूल्य",
      sub: "मुफ़्त शुरू करें और अपने व्यवसाय के बढ़ने के साथ अपग्रेड करें। कोई छिपी फीस नहीं, कभी भी रद्द करें।",
      secured: "🔒 भुगतान Razorpay द्वारा सुरक्षित • कभी भी रद्द करें • कोई छिपा शुल्क नहीं",
      processing: "प्रोसेसिंग...", activePlan: "✓ सक्रिय योजना", currentHigher: "मौजूदा योजना अधिक है",
      startFree: "मुफ़्त शुरू करें", contactUs: "संपर्क करें", upgrade: "अपग्रेड", subscribe: "सदस्यता लें", subscribeNow: "अभी सदस्यता लें",
      currentPlan: "वर्तमान योजना", mostPopular: "सबसे लोकप्रिय", upTo: "तक", tables: "टेबल",
    },
    contact: {
      heroT1: "आइए", heroT2: "संपर्क में रहें",
      heroSub: "प्रश्न हैं? डेमो चाहिए? हमसे संपर्क करें, हम घंटों में जवाब देंगे।",
      chatWa: "व्हाट्सएप पर चैट", sendMsgBtn: "संदेश भेजें",
      methods: {
        emailT: "ईमेल करें", emailD: "सहायता और बिक्री पूछताछ के लिए",
        waT: "केवल व्हाट्सएप", waD: "त्वरित जवाब, सोम–शनि सुबह 10 बजे–शाम 7 बजे",
        chatT: "लाइव चैट", chatD: "व्हाट्सएप के माध्यम से तुरंत सहायता", chatDetail: "व्हाट्सएप पर चैट",
        mapT: "कार्यालय पता", mapD: "कर्नाटक, भारत", mapDetail: "गोकुलम, मैसूर",
      },
      sendT1: "हमें भेजें", sendT2: "संदेश",
      sendSub: "फॉर्म भरें और हम 24 घंटे में जवाब देंगे।",
      sent: "संदेश भेजा गया!", sentBody: "संपर्क करने के लिए धन्यवाद। हम जल्द ही जवाब देंगे।",
      sendAnother: "एक और संदेश भेजें",
      fName: "नाम *", fEmail: "ईमेल *", fPhone: "फ़ोन (वैकल्पिक)", fRest: "रेस्तरां का नाम", fMsg: "संदेश / आवश्यकता *",
      fNamePh: "आपका नाम", fEmailPh: "you@example.com", fPhonePh: "+91-XXXXXXXXXX", fRestPh: "आपका रेस्तरां", fMsgPh: "हमें बताएं कि आप क्या ढूंढ रहे हैं...",
      sending: "भेज रहा है...", sendBtn: "संदेश भेजें",
      demoT1: "बुक करें", demoT2: "मुफ़्त डेमो",
      demoSub: "Zen Menu को एक्शन में देखें! हम आपको प्लेटफ़ॉर्म दिखाएंगे।",
      demoFeat1: "व्यक्तिगत वॉकथ्रू", demoFeat2: "सेटअप सहायता शामिल",
      demoFeat3: "कोई प्रतिबद्धता नहीं", demoFeat4: "केवल 15 मिनट लगते हैं",
      demoBtn: "व्हाट्सएप पर मुफ़्त डेमो बुक करें",
      whyTitle: "रेस्तरां हमें क्यों चुनते हैं",
      stat1L: "100+ रेस्तरां", stat1S: "Zen Menu पर भरोसा",
      stat2L: "< 10 मिनट", stat2S: "लाइव होने के लिए",
      stat3L: "4.9/5 रेटिंग", stat3S: "ग्राहक संतुष्टि",
      stat4L: "99.9% अपटाइम", stat4S: "हमेशा उपलब्ध",
      testT1: "विश्वास", testT2: "रेस्तरां मालिकों का",
      testSub: "हमारे ग्राहक Zen Menu के बारे में क्या कहते हैं।",
      faqT1: "अक्सर पूछे जाने वाले", faqT2: "प्रश्न",
      mapT1: "हमें", mapT2: "खोजें", mapSub: "गोकुलम, मैसूर, कर्नाटक, भारत",
      requiredFields: "कृपया सभी आवश्यक फ़ील्ड भरें",
      openingWa: "आपका संदेश भेजने के लिए व्हाट्सएप खुल रहा है!",
      failed: "कुछ गड़बड़ हो गई। कृपया पुनः प्रयास करें।",
    },
    privacy: {
      title: "गोपनीयता नीति", updated: "अंतिम अपडेट: मई 2026",
      s1T: "1. हम कौन सी जानकारी एकत्र करते हैं", s1B: "हम आपकी खाता जानकारी (नाम, ईमेल, रेस्तरां विवरण) और आपका मेनू डेटा एकत्र करते हैं। हम मेनू स्कैन और व्यूज़ पर अनाम एनालिटिक्स एकत्र करते हैं।",
      s2T: "2. हम आपके डेटा का उपयोग कैसे करते हैं", s2B: "सेवा प्रदान करने, लेन-देन संबंधी ईमेल भेजने, Razorpay के माध्यम से भुगतान संसाधित करने और हमारे उत्पाद को बेहतर बनाने के लिए।",
      s3T: "3. डेटा साझाकरण", s3B: "हम आपका डेटा कभी नहीं बेचते। हम सेवा चलाने के लिए आवश्यक प्रोसेसर के साथ ही डेटा साझा करते हैं।",
      s4T: "4. आपके अधिकार", s4B: "आप hello@zenqrmenu.com पर कभी भी डेटा निर्यात या खाता हटाने का अनुरोध कर सकते हैं।",
      s5T: "5. संपर्क", s5B: "प्रश्न? hello@zenqrmenu.com पर ईमेल करें।",
    },
    terms: {
      title: "सेवा की शर्तें", updated: "अंतिम अपडेट: मई 2026",
      s1T: "1. स्वीकृति", s1B: "ZenQR Menu का उपयोग करके आप इन शर्तों से सहमत हैं।",
      s2T: "2. सदस्यताएँ", s2B: "भुगतान योजनाएँ Razorpay के माध्यम से मासिक नवीनीकृत होती हैं। डैशबोर्ड से कभी भी रद्द करें।",
      s3T: "3. स्वीकार्य उपयोग", s3B: "सेवा का अवैध सामग्री के लिए उपयोग न करें या प्लेटफ़ॉर्म को बाधित करने का प्रयास न करें।",
      s4T: "4. रिफ़ंड", s4B: "शुल्क के 7 दिनों के भीतर रिफ़ंड अनुरोध केस-दर-केस आधार पर समीक्षा किए जाते हैं।",
      s5T: "5. दायित्व", s5B: "सेवा \"जैसी है\" प्रदान की जाती है। हम अप्रत्यक्ष क्षति के लिए ज़िम्मेदार नहीं हैं।",
      s6T: "6. संपर्क", s6B: "प्रश्नों के लिए, hello@zenqrmenu.com पर ईमेल करें।",
    },
    refund: {
      title: "रिफ़ंड नीति", updated: "अंतिम अपडेट: मई 2026",
      intro: "ZenQR Menu पर, हम विश्वसनीय डिजिटल मेनू और रेस्तरां प्रबंधन सेवाएँ प्रदान करने का प्रयास करते हैं। यह रिफ़ंड नीति उन परिस्थितियों को रेखांकित करती है जिनके तहत रिफ़ंड दिए जा सकते हैं।",
      s1T: "1. सदस्यता भुगतान", s1B: "ZenQR Menu योजनाओं के लिए भुगतान की गई सभी सदस्यता शुल्क सदस्यता सक्रिय होने के बाद आम तौर पर वापस नहीं की जाती हैं।",
      s2T: "2. डुप्लिकेट भुगतान", s2B: "यदि तकनीकी त्रुटि के कारण आपसे एक ही सदस्यता के लिए कई बार शुल्क लिया जाता है, तो सत्यापन के बाद डुप्लिकेट भुगतान वापस किया जाएगा।",
      s3T: "3. सेवा अनुपलब्धता", s3B: "केवल ZenQR Menu के कारण होने वाली लंबी सेवा अनुपलब्धता के मामले में, आप समीक्षा और संभावित मुआवज़े या रिफ़ंड के लिए हमारी सहायता टीम से संपर्क कर सकते हैं।",
      s4T: "4. सदस्यता रद्द करना", s4B: "सदस्यता रद्द करना भविष्य के नवीनीकरण को रोक देगा लेकिन वर्तमान बिलिंग अवधि के लिए स्वचालित रूप से रिफ़ंड नहीं होगा।",
      s5T: "5. हमसे संपर्क करें", s5B: "रिफ़ंड संबंधी प्रश्नों के लिए, कृपया हमें यहां ईमेल करें:",
    },
    cancellation: {
      title: "रद्दीकरण नीति", updated: "अंतिम अपडेट: मई 2026",
      intro: "यह रद्दीकरण नीति बताती है कि आप अपनी ZenQR Menu सदस्यता कैसे रद्द कर सकते हैं और रद्द करने के बाद क्या उम्मीद करें।",
      s1T: "1. सदस्यता रद्दीकरण", s1B: "आप अपने खाता डैशबोर्ड के माध्यम से या हमारी सहायता टीम से संपर्क करके किसी भी समय अपनी सदस्यता रद्द कर सकते हैं।",
      s2T: "2. रद्दीकरण का प्रभाव", s2B: "रद्द करने पर:",
      s2L1: "कोई भविष्य का बिलिंग नहीं होगा।",
      s2L2: "मौजूदा सदस्यता लाभ वर्तमान बिलिंग चक्र के अंत तक सक्रिय रहेंगे।",
      s2L3: "सदस्यता अवधि समाप्त होने के बाद प्रीमियम सुविधाओं तक पहुँच समाप्त हो जाएगी।",
      s3T: "3. कोई आंशिक रिफ़ंड नहीं", s3B: "ZenQR Menu कानून द्वारा आवश्यक नहीं होने पर सदस्यता अवधियों के अप्रयुक्त भागों के लिए आंशिक रिफ़ंड प्रदान नहीं करता है।",
      s4T: "4. संपर्क जानकारी", s4B: "रद्दीकरण सहायता के लिए, कृपया हमें यहां ईमेल करें:",
    },
    menuView: {
      invalidLink: "अमान्य मेनू लिंक",
      invalidLinkBody: "इस QR कोड या लिंक में रेस्तरां पहचानकर्ता नहीं है। कृपया एक मान्य QR कोड स्कैन करें।",
      menuNotFound: "मेनू नहीं मिला",
      menuLoadFail: "मेनू लोड नहीं हो सका। रेस्तरां मौजूद नहीं हो सकता है या लिंक अमान्य है।",
      tableId: "टेबल ID", table: "टेबल", all: "सभी", noItems: "इस श्रेणी में कोई आइटम नहीं।",
      add: "जोड़ें", viewCart: "कार्ट देखें →",
      itemsOne: "आइटम", itemsOther: "आइटम",
      yourOrder: "आपका ऑर्डर", orderPlaced: "ऑर्डर दिया गया!", orderPlacedSub: "आपका ऑर्डर किचन को भेज दिया गया है",
      each: "प्रत्येक", optionalDetails: "वैकल्पिक विवरण", name: "नाम", phone: "फ़ोन",
      yourName: "आपका नाम", phoneNumber: "फ़ोन नंबर",
      total: "कुल", placing: "ऑर्डर दे रहे हैं...", placeOrder: "ऑर्डर दें",
      kitchenStatus: "किचन स्थिति", orderHash: "ऑर्डर #", wantMore: "और चाहिए? बस नीचे आइटम जोड़ें और कभी भी एक और ऑर्डर दें।",
      dismiss: "खारिज करें",
      completedTitle: "पूर्ण", completedSub: "अपना भोजन एन्जॉय करें! आप नीचे मेनू से कभी भी ऑर्डर करना जारी रख सकते हैं।",
      cancelledTitle: "रद्द", cancelledSub: "यदि आपको सहायता चाहिए तो कृपया स्टाफ से बात करें।",
      stReceived: "ऑर्डर मिला", stReceivedD: "किचन की पुष्टि का इंतज़ार",
      stConfirmed: "पुष्टि की गई", stConfirmedD: "किचन ने आपके ऑर्डर की पुष्टि की है",
      stPreparing: "तैयार हो रहा है", stPreparingD: "आपका खाना तैयार हो रहा है",
      stReady: "डिलीवरी के लिए तैयार", stReadyD: "आपका खाना आपकी टेबल की ओर है",
      stCompleted: "पूर्ण", stCompletedD: "एन्जॉय करें! टेबल अगले ऑर्डर के लिए तैयार है",
    },
  },
};

const es: Dict = {
  nav: { home: "Inicio", features: "Funciones", pricing: "Precios", about: "Acerca de", contact: "Contacto", dashboard: "Panel", login: "Iniciar sesión", logout: "Cerrar sesión", getStarted: "Comenzar gratis", language: "Idioma" },
  footer: { tagline: "Crea hermosos menús digitales con códigos QR para tu restaurante. Vuélvete sin contacto, ahorra costos y deleita a tus clientes.", product: "Producto", company: "Empresa", legal: "Legal", howItWorks: "Cómo funciona", whatsapp: "WhatsApp", privacy: "Política de privacidad", terms: "Términos de servicio", refund: "Política de reembolso", cancellation: "Política de cancelación", help: "Ayuda", rights: "Todos los derechos reservados." },
  landing: { heroTitle1: "Menús Digitales,", heroTitle2: "Hechos Simples", heroSub: "Crea hermosos menús con código QR para tu restaurante en minutos. Vuélvete sin contacto, reduce costos de impresión y actualiza tu menú en cualquier momento.", ctaPrimary: "Comenzar gratis", ctaSecondary: "Ver cómo funciona", noCard: "Sin tarjeta de crédito • Plan gratuito para siempre", featuresTitle1: "Todo lo que necesitas para ser", featuresTitle2: "Digital", featuresSub: "Herramientas poderosas para crear, gestionar y compartir el menú de tu restaurante con facilidad.", stepsTitle1: "Comienza en", stepsTitle2: "3 sencillos pasos", stepsSub: "Desde el registro hasta servir menús digitales — toma menos de 10 minutos.", pricingTitle1: "Precios", pricingTitle2: "Simples y Transparentes", pricingSub: "Empieza gratis y mejora a medida que crece tu negocio.", popular: "Más Popular", ctaTitle: "¿Listo para modernizar tu menú?", ctaSub: "Únete a cientos de restaurantes que ya usan Zen Menu para brindar una mejor experiencia gastronómica." },
  auth: { login: "Iniciar sesión", loggingIn: "Iniciando sesión...", signup: "Registrarse", createAccount: "Crear cuenta", creating: "Creando...", usernameOrEmail: "Usuario o correo", username: "Usuario", email: "Correo", password: "Contraseña", confirmPassword: "Confirmar contraseña", or: "o", forgot: "¿Olvidaste la contraseña?", noAccount: "¿No tienes cuenta?", haveAccount: "¿Ya tienes cuenta?", signupLink: "Regístrate", loginLink: "Iniciar sesión", welcomeBack: "¡Bienvenido de nuevo!", loginFailed: "Error de inicio", checkEmail: "Revisa tu correo", checkEmailSub: "Haz clic en el enlace del correo para verificar tu cuenta. Una vez verificada, puedes iniciar sesión.", sentTo: "Enviamos un enlace de verificación a", goToLogin: "Ir a iniciar sesión", resend: "Reenviar correo de verificación", resending: "Reenviando...", resentSpam: "¿No recibiste el correo? Revisa tu spam o haz clic en reenviar.", emailVerified: "¡Correo verificado!", emailVerifiedSub: "Tu correo ha sido verificado con éxito. Ahora puedes iniciar sesión.", continueLogin: "Continuar a iniciar sesión" },
  menu: { loading: "Cargando menú...", empty: "No hay artículos disponibles.", addToCart: "Añadir al carrito", viewCart: "Ver carrito" },
  common: { error: "Error", serverError: "No se pudo conectar al servidor." },
};

const fr: Dict = {
  nav: { home: "Accueil", features: "Fonctionnalités", pricing: "Tarifs", about: "À propos", contact: "Contact", dashboard: "Tableau de bord", login: "Connexion", logout: "Déconnexion", getStarted: "Commencer gratuitement", language: "Langue" },
  footer: { tagline: "Créez de magnifiques menus numériques avec QR codes pour votre restaurant. Sans contact, économisez et ravissez vos clients.", product: "Produit", company: "Entreprise", legal: "Légal", howItWorks: "Comment ça marche", whatsapp: "WhatsApp", privacy: "Politique de confidentialité", terms: "Conditions d'utilisation", refund: "Politique de remboursement", cancellation: "Politique d'annulation", help: "Aide", rights: "Tous droits réservés." },
  landing: { heroTitle1: "Menus Numériques,", heroTitle2: "En Toute Simplicité", heroSub: "Créez de superbes menus QR pour votre restaurant en quelques minutes. Sans contact, réduisez les coûts d'impression et mettez à jour à tout moment.", ctaPrimary: "Commencer gratuitement", ctaSecondary: "Voir comment ça marche", noCard: "Pas de carte requise • Plan gratuit pour toujours", featuresTitle1: "Tout pour passer au", featuresTitle2: "Numérique", featuresSub: "Des outils puissants pour créer, gérer et partager votre menu en toute simplicité.", stepsTitle1: "Démarrez en", stepsTitle2: "3 étapes simples", stepsSub: "De l'inscription au service de menus numériques — en moins de 10 minutes.", pricingTitle1: "Tarifs", pricingTitle2: "Simples et Transparents", pricingSub: "Commencez gratuitement et évoluez avec votre activité.", popular: "Le plus populaire", ctaTitle: "Prêt à moderniser votre menu ?", ctaSub: "Rejoignez des centaines de restaurants qui utilisent déjà Zen Menu." },
  auth: { login: "Connexion", loggingIn: "Connexion...", signup: "S'inscrire", createAccount: "Créer un compte", creating: "Création...", usernameOrEmail: "Nom d'utilisateur ou e-mail", username: "Nom d'utilisateur", email: "E-mail", password: "Mot de passe", confirmPassword: "Confirmer le mot de passe", or: "ou", forgot: "Mot de passe oublié ?", noAccount: "Pas de compte ?", haveAccount: "Déjà un compte ?", signupLink: "S'inscrire", loginLink: "Se connecter", welcomeBack: "Bon retour !", loginFailed: "Échec de connexion", checkEmail: "Vérifiez votre e-mail", checkEmailSub: "Cliquez sur le lien dans l'e-mail pour vérifier votre compte.", sentTo: "Nous avons envoyé un lien à", goToLogin: "Aller à la connexion", resend: "Renvoyer l'e-mail", resending: "Envoi...", resentSpam: "Pas reçu ? Vérifiez vos spams ou cliquez sur renvoyer.", emailVerified: "E-mail vérifié !", emailVerifiedSub: "Votre e-mail a été vérifié. Vous pouvez vous connecter.", continueLogin: "Continuer vers la connexion" },
  menu: { loading: "Chargement du menu...", empty: "Aucun article disponible.", addToCart: "Ajouter au panier", viewCart: "Voir le panier" },
  common: { error: "Erreur", serverError: "Connexion au serveur impossible." },
};

const ar: Dict = {
  nav: { home: "الرئيسية", features: "الميزات", pricing: "الأسعار", about: "حول", contact: "اتصل", dashboard: "لوحة التحكم", login: "تسجيل الدخول", logout: "تسجيل الخروج", getStarted: "ابدأ مجانًا", language: "اللغة" },
  footer: { tagline: "أنشئ قوائم رقمية جميلة برموز QR لمطعمك. خدمة بدون لمس، توفير التكاليف وإسعاد عملائك.", product: "المنتج", company: "الشركة", legal: "قانوني", howItWorks: "كيف يعمل", whatsapp: "واتساب", privacy: "سياسة الخصوصية", terms: "شروط الخدمة", refund: "سياسة الاسترداد", cancellation: "سياسة الإلغاء", help: "مساعدة", rights: "جميع الحقوق محفوظة." },
  landing: { heroTitle1: "قوائم رقمية،", heroTitle2: "ببساطة", heroSub: "أنشئ قوائم QR جميلة لمطعمك في دقائق. بدون لمس، قلل تكاليف الطباعة وحدّث قائمتك في أي وقت.", ctaPrimary: "ابدأ مجانًا", ctaSecondary: "شاهد كيف يعمل", noCard: "بدون بطاقة ائتمان • خطة مجانية للأبد", featuresTitle1: "كل ما تحتاجه لتصبح", featuresTitle2: "رقميًا", featuresSub: "أدوات قوية لإنشاء وإدارة ومشاركة قائمة مطعمك بسهولة.", stepsTitle1: "ابدأ في", stepsTitle2: "3 خطوات سهلة", stepsSub: "من التسجيل إلى تقديم القوائم الرقمية — أقل من 10 دقائق.", pricingTitle1: "أسعار", pricingTitle2: "بسيطة وشفافة", pricingSub: "ابدأ مجانًا وارتقِ مع نمو عملك.", popular: "الأكثر شعبية", ctaTitle: "جاهز لتحديث قائمتك؟", ctaSub: "انضم إلى مئات المطاعم التي تستخدم Zen Menu." },
  auth: { login: "تسجيل الدخول", loggingIn: "جارٍ تسجيل الدخول...", signup: "إنشاء حساب", createAccount: "إنشاء حساب", creating: "جارٍ الإنشاء...", usernameOrEmail: "اسم المستخدم أو البريد", username: "اسم المستخدم", email: "البريد الإلكتروني", password: "كلمة المرور", confirmPassword: "تأكيد كلمة المرور", or: "أو", forgot: "نسيت كلمة المرور؟", noAccount: "ليس لديك حساب؟", haveAccount: "لديك حساب بالفعل؟", signupLink: "سجّل", loginLink: "سجّل الدخول", welcomeBack: "مرحبًا بعودتك!", loginFailed: "فشل تسجيل الدخول", checkEmail: "تحقق من بريدك", checkEmailSub: "اضغط على الرابط في البريد للتحقق من حسابك.", sentTo: "أرسلنا رابط التحقق إلى", goToLogin: "إلى تسجيل الدخول", resend: "إعادة إرسال البريد", resending: "جارٍ الإرسال...", resentSpam: "لم يصلك البريد؟ تحقق من سبام أو أعد الإرسال.", emailVerified: "تم التحقق من البريد!", emailVerifiedSub: "تم التحقق من بريدك بنجاح. يمكنك تسجيل الدخول الآن.", continueLogin: "متابعة إلى تسجيل الدخول" },
  menu: { loading: "جارٍ تحميل القائمة...", empty: "لا توجد عناصر.", addToCart: "أضف إلى السلة", viewCart: "عرض السلة" },
  common: { error: "خطأ", serverError: "تعذر الاتصال بالخادم." },
};

const zhCN: Dict = {
  nav: { home: "首页", features: "功能", pricing: "价格", about: "关于", contact: "联系", dashboard: "控制台", login: "登录", logout: "退出", getStarted: "免费开始", language: "语言" },
  footer: { tagline: "为您的餐厅创建带二维码的精美数字菜单。无接触、节省成本、取悦顾客。", product: "产品", company: "公司", legal: "法律", howItWorks: "工作原理", whatsapp: "WhatsApp", privacy: "隐私政策", terms: "服务条款", refund: "退款政策", cancellation: "取消政策", help: "帮助", rights: "保留所有权利。" },
  landing: { heroTitle1: "数字菜单，", heroTitle2: "化繁为简", heroSub: "几分钟内为您的餐厅创建精美的二维码菜单。无接触、降低印刷成本、随时随地更新菜单。", ctaPrimary: "免费开始", ctaSecondary: "查看工作原理", noCard: "无需信用卡 • 永久免费方案", featuresTitle1: "数字化所需的", featuresTitle2: "一切", featuresSub: "强大的工具，轻松创建、管理和分享您的餐厅菜单。", stepsTitle1: "通过", stepsTitle2: "3 个简单步骤开始", stepsSub: "从注册到提供数字菜单 — 不到 10 分钟。", pricingTitle1: "简单、", pricingTitle2: "透明的价格", pricingSub: "免费开始，随业务成长升级。", popular: "最受欢迎", ctaTitle: "准备好让菜单现代化了吗？", ctaSub: "加入数百家已在使用 Zen Menu 的餐厅。" },
  auth: { login: "登录", loggingIn: "登录中...", signup: "注册", createAccount: "创建账户", creating: "创建中...", usernameOrEmail: "用户名或邮箱", username: "用户名", email: "邮箱", password: "密码", confirmPassword: "确认密码", or: "或", forgot: "忘记密码？", noAccount: "没有账户？", haveAccount: "已有账户？", signupLink: "注册", loginLink: "登录", welcomeBack: "欢迎回来！", loginFailed: "登录失败", checkEmail: "查看您的邮箱", checkEmailSub: "请点击邮件中的链接验证您的账户。", sentTo: "我们已发送验证链接至", goToLogin: "前往登录", resend: "重新发送验证邮件", resending: "发送中...", resentSpam: "未收到邮件？检查垃圾邮件或重新发送。", emailVerified: "邮箱已验证！", emailVerifiedSub: "您的邮箱已成功验证，现在可以登录。", continueLogin: "继续登录" },
  menu: { loading: "正在加载菜单...", empty: "暂无项目。", addToCart: "加入购物车", viewCart: "查看购物车" },
  common: { error: "错误", serverError: "无法连接服务器。" },
};

const ja: Dict = {
  nav: { home: "ホーム", features: "機能", pricing: "料金", about: "概要", contact: "お問い合わせ", dashboard: "ダッシュボード", login: "ログイン", logout: "ログアウト", getStarted: "無料で始める", language: "言語" },
  footer: { tagline: "QRコードで美しいデジタルメニューを作成。非接触、コスト削減、顧客満足。", product: "プロダクト", company: "会社", legal: "法的事項", howItWorks: "仕組み", whatsapp: "WhatsApp", privacy: "プライバシーポリシー", terms: "利用規約", refund: "返金ポリシー", cancellation: "キャンセルポリシー", help: "ヘルプ", rights: "全著作権所有。" },
  landing: { heroTitle1: "デジタルメニューを、", heroTitle2: "シンプルに", heroSub: "数分で美しいQRメニューを作成。非接触、印刷コスト削減、いつでもどこでも更新可能。", ctaPrimary: "無料で始める", ctaSecondary: "仕組みを見る", noCard: "クレジットカード不要 • 永久無料プラン", featuresTitle1: "デジタル化に必要な", featuresTitle2: "すべて", featuresSub: "メニューを簡単に作成・管理・共有できる強力なツール。", stepsTitle1: "始め方", stepsTitle2: "簡単3ステップ", stepsSub: "登録から提供まで10分以内。", pricingTitle1: "シンプルで", pricingTitle2: "透明な料金", pricingSub: "無料で開始し、ビジネス成長に合わせてアップグレード。", popular: "一番人気", ctaTitle: "メニューを近代化しませんか？", ctaSub: "すでに数百のレストランがZen Menuを利用中。" },
  auth: { login: "ログイン", loggingIn: "ログイン中...", signup: "登録", createAccount: "アカウント作成", creating: "作成中...", usernameOrEmail: "ユーザー名またはメール", username: "ユーザー名", email: "メール", password: "パスワード", confirmPassword: "パスワード確認", or: "または", forgot: "パスワードをお忘れ？", noAccount: "アカウントがありませんか？", haveAccount: "すでにアカウントがありますか？", signupLink: "登録", loginLink: "ログイン", welcomeBack: "おかえりなさい！", loginFailed: "ログイン失敗", checkEmail: "メールをご確認ください", checkEmailSub: "メール内のリンクをクリックして認証してください。", sentTo: "認証リンクを送信しました：", goToLogin: "ログインへ", resend: "認証メールを再送", resending: "送信中...", resentSpam: "届かない場合は迷惑メールを確認するか再送してください。", emailVerified: "メール認証完了！", emailVerifiedSub: "メールの認証が完了しました。ログインできます。", continueLogin: "ログインへ進む" },
  menu: { loading: "メニュー読み込み中...", empty: "項目がありません。", addToCart: "カートに追加", viewCart: "カートを見る" },
  common: { error: "エラー", serverError: "サーバーに接続できません。" },
};

const ta: Dict = {
  nav: { home: "முகப்பு", features: "அம்சங்கள்", pricing: "விலை", about: "பற்றி", contact: "தொடர்பு", dashboard: "டாஷ்போர்டு", login: "உள்நுழை", logout: "வெளியேறு", getStarted: "இலவசமாக தொடங்கு", language: "மொழி" },
  footer: { tagline: "உங்கள் உணவகத்திற்கான QR குறியீட்டுடன் அழகான டிஜிட்டல் மெனுக்களை உருவாக்கவும்.", product: "தயாரிப்பு", company: "நிறுவனம்", legal: "சட்டம்", howItWorks: "எப்படி வேலை செய்கிறது", whatsapp: "வாட்ஸாப்", privacy: "தனியுரிமை கொள்கை", terms: "சேவை விதிமுறைகள்", refund: "பணத்திருப்பல் கொள்கை", cancellation: "ரத்து கொள்கை", help: "உதவி", rights: "அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை." },
  landing: { heroTitle1: "டிஜிட்டல் மெனுக்கள்,", heroTitle2: "எளிதாக்கப்பட்டது", heroSub: "நிமிடங்களில் அழகான QR மெனுக்களை உருவாக்கவும். தொடர்பற்ற, அச்சு செலவைக் குறைக்கவும், எப்போது வேண்டுமானாலும் புதுப்பிக்கவும்.", ctaPrimary: "இலவசமாக தொடங்கு", ctaSecondary: "எப்படி வேலை செய்கிறது பாருங்கள்", noCard: "கிரெடிட் கார்டு தேவையில்லை • நிரந்தர இலவச திட்டம்", featuresTitle1: "டிஜிட்டல் ஆக", featuresTitle2: "தேவையான அனைத்தும்", featuresSub: "உங்கள் மெனுவை எளிதாக உருவாக்க, நிர்வகிக்க மற்றும் பகிர சக்திவாய்ந்த கருவிகள்.", stepsTitle1: "தொடங்குங்கள்", stepsTitle2: "3 எளிய படிகளில்", stepsSub: "பதிவிலிருந்து சேவை வரை — 10 நிமிடங்களுக்கும் குறைவு.", pricingTitle1: "எளிய,", pricingTitle2: "வெளிப்படையான விலை", pricingSub: "இலவசமாக தொடங்கி உங்கள் வணிகத்துடன் மேம்படுத்துங்கள்.", popular: "மிகவும் பிரபலமான", ctaTitle: "உங்கள் மெனுவை நவீனப்படுத்த தயாரா?", ctaSub: "ஏற்கனவே Zen Menu பயன்படுத்தும் நூற்றுக்கணக்கான உணவகங்களுடன் சேருங்கள்." },
  auth: { login: "உள்நுழை", loggingIn: "உள்நுழைகிறது...", signup: "பதிவு செய்க", createAccount: "கணக்கு உருவாக்கு", creating: "உருவாக்குகிறது...", usernameOrEmail: "பயனர்பெயர் அல்லது மின்னஞ்சல்", username: "பயனர்பெயர்", email: "மின்னஞ்சல்", password: "கடவுச்சொல்", confirmPassword: "கடவுச்சொல் உறுதிசெய்", or: "அல்லது", forgot: "கடவுச்சொல் மறந்தீர்களா?", noAccount: "கணக்கு இல்லையா?", haveAccount: "ஏற்கனவே கணக்கு உள்ளதா?", signupLink: "பதிவு", loginLink: "உள்நுழை", welcomeBack: "மீண்டும் வரவேற்கிறோம்!", loginFailed: "உள்நுழைவு தோல்வி", checkEmail: "உங்கள் மின்னஞ்சலைப் பார்க்கவும்", checkEmailSub: "உங்கள் கணக்கை சரிபார்க்க மின்னஞ்சலில் உள்ள இணைப்பைக் கிளிக் செய்யவும்.", sentTo: "சரிபார்ப்பு இணைப்பை அனுப்பியுள்ளோம்:", goToLogin: "உள்நுழைவுக்கு செல்", resend: "சரிபார்ப்பு மின்னஞ்சலை மீண்டும் அனுப்பு", resending: "மீண்டும் அனுப்புகிறது...", resentSpam: "பெறவில்லையா? ஸ்பாமைப் பார்க்கவும் அல்லது மீண்டும் அனுப்பவும்.", emailVerified: "மின்னஞ்சல் சரிபார்க்கப்பட்டது!", emailVerifiedSub: "உங்கள் மின்னஞ்சல் வெற்றிகரமாக சரிபார்க்கப்பட்டது.", continueLogin: "உள்நுழைவைத் தொடரவும்" },
  menu: { loading: "மெனு ஏற்றுகிறது...", empty: "உருப்படிகள் இல்லை.", addToCart: "கூடைக்கு சேர்", viewCart: "கூடையைப் பார்" },
  common: { error: "பிழை", serverError: "சர்வருடன் இணைக்க முடியவில்லை." },
};

const ml: Dict = {
  nav: { home: "ഹോം", features: "സവിശേഷതകൾ", pricing: "വില", about: "ഞങ്ങളെപ്പറ്റി", contact: "ബന്ധപ്പെടുക", dashboard: "ഡാഷ്ബോർഡ്", login: "ലോഗിൻ", logout: "ലോഗൗട്ട്", getStarted: "സൗജന്യമായി തുടങ്ങുക", language: "ഭാഷ" },
  footer: { tagline: "നിങ്ങളുടെ റെസ്റ്റോറന്റിനായി QR കോഡുള്ള മനോഹരമായ ഡിജിറ്റൽ മെനുകൾ ഉണ്ടാക്കുക.", product: "ഉൽപ്പന്നം", company: "കമ്പനി", legal: "നിയമപരം", howItWorks: "എങ്ങനെ പ്രവർത്തിക്കുന്നു", whatsapp: "വാട്സ്ആപ്പ്", privacy: "സ്വകാര്യതാ നയം", terms: "സേവന വ്യവസ്ഥകൾ", refund: "റീഫണ്ട് നയം", cancellation: "റദ്ദാക്കൽ നയം", help: "സഹായം", rights: "എല്ലാ അവകാശങ്ങളും നിക്ഷിപ്തം." },
  landing: { heroTitle1: "ഡിജിറ്റൽ മെനുകൾ,", heroTitle2: "ലളിതമാക്കി", heroSub: "മിനിറ്റുകൾക്കുള്ളിൽ മനോഹരമായ QR മെനുകൾ ഉണ്ടാക്കുക. കോൺടാക്റ്റ്‌ലെസ്സ്, പ്രിന്റിംഗ് ചെലവ് കുറയ്ക്കുക, എപ്പോൾ വേണമെങ്കിലും അപ്ഡേറ്റ് ചെയ്യുക.", ctaPrimary: "സൗജന്യമായി തുടങ്ങുക", ctaSecondary: "എങ്ങനെ പ്രവർത്തിക്കുന്നു കാണുക", noCard: "ക്രെഡിറ്റ് കാർഡ് വേണ്ട • എന്നേക്കും സൗജന്യം", featuresTitle1: "ഡിജിറ്റലാകാൻ വേണ്ടതെല്ലാം", featuresTitle2: "ഇവിടെ", featuresSub: "നിങ്ങളുടെ മെനു എളുപ്പത്തിൽ സൃഷ്ടിക്കാനും കൈകാര്യം ചെയ്യാനും പങ്കിടാനും ശക്തമായ ഉപകരണങ്ങൾ.", stepsTitle1: "തുടങ്ങുക", stepsTitle2: "3 എളുപ്പ ഘട്ടങ്ങളിൽ", stepsSub: "സൈൻ‌അപ്പ് മുതൽ സേവനം വരെ — 10 മിനിറ്റിൽ താഴെ.", pricingTitle1: "ലളിതം,", pricingTitle2: "സുതാര്യമായ വില", pricingSub: "സൗജന്യമായി തുടങ്ങി ബിസിനസിനൊപ്പം വളരുക.", popular: "ഏറ്റവും ജനപ്രിയം", ctaTitle: "നിങ്ങളുടെ മെനു ആധുനികമാക്കാൻ തയ്യാറാണോ?", ctaSub: "Zen Menu ഉപയോഗിക്കുന്ന നൂറുകണക്കിന് റെസ്റ്റോറന്റുകൾക്കൊപ്പം ചേരുക." },
  auth: { login: "ലോഗിൻ", loggingIn: "ലോഗിൻ ചെയ്യുന്നു...", signup: "സൈൻ അപ്പ്", createAccount: "അക്കൗണ്ട് സൃഷ്ടിക്കുക", creating: "സൃഷ്ടിക്കുന്നു...", usernameOrEmail: "ഉപയോക്തൃനാമം അല്ലെങ്കിൽ ഇമെയിൽ", username: "ഉപയോക്തൃനാമം", email: "ഇമെയിൽ", password: "പാസ്‌വേഡ്", confirmPassword: "പാസ്‌വേഡ് സ്ഥിരീകരിക്കുക", or: "അല്ലെങ്കിൽ", forgot: "പാസ്‌വേഡ് മറന്നോ?", noAccount: "അക്കൗണ്ട് ഇല്ലേ?", haveAccount: "ഇതിനകം അക്കൗണ്ട് ഉണ്ടോ?", signupLink: "സൈൻ അപ്പ്", loginLink: "ലോഗിൻ", welcomeBack: "സ്വാഗതം!", loginFailed: "ലോഗിൻ പരാജയം", checkEmail: "നിങ്ങളുടെ ഇമെയിൽ പരിശോധിക്കുക", checkEmailSub: "അക്കൗണ്ട് സ്ഥിരീകരിക്കാൻ ഇമെയിലിലെ ലിങ്കിൽ ക്ലിക്ക് ചെയ്യുക.", sentTo: "സ്ഥിരീകരണ ലിങ്ക് അയച്ചു:", goToLogin: "ലോഗിനിലേക്ക് പോകുക", resend: "സ്ഥിരീകരണ ഇമെയിൽ വീണ്ടും അയയ്ക്കുക", resending: "അയയ്ക്കുന്നു...", resentSpam: "ലഭിച്ചില്ലേ? സ്പാം പരിശോധിക്കുക അല്ലെങ്കിൽ വീണ്ടും അയയ്ക്കുക.", emailVerified: "ഇമെയിൽ സ്ഥിരീകരിച്ചു!", emailVerifiedSub: "ഇമെയിൽ വിജയകരമായി സ്ഥിരീകരിച്ചു. ഇപ്പോൾ ലോഗിൻ ചെയ്യാം.", continueLogin: "ലോഗിനിലേക്ക് തുടരുക" },
  menu: { loading: "മെനു ലോഡ് ചെയ്യുന്നു...", empty: "ഇനങ്ങൾ ലഭ്യമല്ല.", addToCart: "കാർട്ടിലേക്ക് ചേർക്കുക", viewCart: "കാർട്ട് കാണുക" },
  common: { error: "പിശക്", serverError: "സെർവറുമായി ബന്ധിപ്പിക്കാനായില്ല." },
};

const de: Dict = {
  nav: { home: "Start", features: "Funktionen", pricing: "Preise", about: "Über uns", contact: "Kontakt", dashboard: "Dashboard", login: "Anmelden", logout: "Abmelden", getStarted: "Kostenlos starten", language: "Sprache" },
  footer: { tagline: "Erstellen Sie schöne digitale Speisekarten mit QR-Codes für Ihr Restaurant.", product: "Produkt", company: "Unternehmen", legal: "Rechtliches", howItWorks: "So funktioniert's", whatsapp: "WhatsApp", privacy: "Datenschutz", terms: "AGB", refund: "Rückerstattungsrichtlinie", cancellation: "Stornierungsrichtlinie", help: "Hilfe", rights: "Alle Rechte vorbehalten." },
  landing: { heroTitle1: "Digitale Speisekarten,", heroTitle2: "ganz einfach", heroSub: "Erstellen Sie in Minuten QR-Speisekarten. Kontaktlos, niedrigere Druckkosten, jederzeit aktualisierbar.", ctaPrimary: "Kostenlos starten", ctaSecondary: "So funktioniert's", noCard: "Keine Kreditkarte • Für immer kostenlos", featuresTitle1: "Alles für den", featuresTitle2: "digitalen Schritt", featuresSub: "Mächtige Tools zum Erstellen, Verwalten und Teilen Ihrer Speisekarte.", stepsTitle1: "Loslegen in", stepsTitle2: "3 einfachen Schritten", stepsSub: "Von der Anmeldung bis zur Auslieferung — in unter 10 Minuten.", pricingTitle1: "Einfache,", pricingTitle2: "transparente Preise", pricingSub: "Kostenlos starten und mit Ihrem Geschäft wachsen.", popular: "Am beliebtesten", ctaTitle: "Bereit, Ihre Speisekarte zu modernisieren?", ctaSub: "Hunderte Restaurants nutzen bereits Zen Menu." },
  auth: { login: "Anmelden", loggingIn: "Anmeldung...", signup: "Registrieren", createAccount: "Konto erstellen", creating: "Wird erstellt...", usernameOrEmail: "Benutzer oder E-Mail", username: "Benutzername", email: "E-Mail", password: "Passwort", confirmPassword: "Passwort bestätigen", or: "oder", forgot: "Passwort vergessen?", noAccount: "Noch kein Konto?", haveAccount: "Schon ein Konto?", signupLink: "Registrieren", loginLink: "Anmelden", welcomeBack: "Willkommen zurück!", loginFailed: "Anmeldung fehlgeschlagen", checkEmail: "E-Mail prüfen", checkEmailSub: "Klicken Sie auf den Link in der E-Mail, um Ihr Konto zu bestätigen.", sentTo: "Bestätigungslink gesendet an", goToLogin: "Zur Anmeldung", resend: "E-Mail erneut senden", resending: "Senden...", resentSpam: "Nicht erhalten? Spam prüfen oder erneut senden.", emailVerified: "E-Mail bestätigt!", emailVerifiedSub: "Ihre E-Mail wurde bestätigt. Sie können sich jetzt anmelden.", continueLogin: "Weiter zur Anmeldung" },
  menu: { loading: "Speisekarte wird geladen...", empty: "Keine Artikel verfügbar.", addToCart: "In den Warenkorb", viewCart: "Warenkorb ansehen" },
  common: { error: "Fehler", serverError: "Verbindung zum Server fehlgeschlagen." },
};

const pt: Dict = {
  nav: { home: "Início", features: "Recursos", pricing: "Preços", about: "Sobre", contact: "Contato", dashboard: "Painel", login: "Entrar", logout: "Sair", getStarted: "Começar grátis", language: "Idioma" },
  footer: { tagline: "Crie belos menus digitais com QR codes para o seu restaurante.", product: "Produto", company: "Empresa", legal: "Legal", howItWorks: "Como funciona", whatsapp: "WhatsApp", privacy: "Política de privacidade", terms: "Termos de serviço", refund: "Política de reembolso", cancellation: "Política de cancelamento", help: "Ajuda", rights: "Todos os direitos reservados." },
  landing: { heroTitle1: "Menus Digitais,", heroTitle2: "Simples Assim", heroSub: "Crie menus QR lindos em minutos. Sem contato, reduza custos de impressão e atualize a qualquer hora.", ctaPrimary: "Começar grátis", ctaSecondary: "Ver como funciona", noCard: "Sem cartão de crédito • Plano grátis para sempre", featuresTitle1: "Tudo o que você precisa para ir", featuresTitle2: "Digital", featuresSub: "Ferramentas poderosas para criar, gerenciar e compartilhar o seu menu.", stepsTitle1: "Comece em", stepsTitle2: "3 passos simples", stepsSub: "Do cadastro ao serviço — em menos de 10 minutos.", pricingTitle1: "Preços", pricingTitle2: "Simples e Transparentes", pricingSub: "Comece grátis e cresça com o seu negócio.", popular: "Mais popular", ctaTitle: "Pronto para modernizar seu menu?", ctaSub: "Junte-se a centenas de restaurantes que já usam o Zen Menu." },
  auth: { login: "Entrar", loggingIn: "Entrando...", signup: "Cadastrar", createAccount: "Criar conta", creating: "Criando...", usernameOrEmail: "Usuário ou e-mail", username: "Usuário", email: "E-mail", password: "Senha", confirmPassword: "Confirmar senha", or: "ou", forgot: "Esqueceu a senha?", noAccount: "Não tem uma conta?", haveAccount: "Já tem conta?", signupLink: "Cadastre-se", loginLink: "Entrar", welcomeBack: "Bem-vindo de volta!", loginFailed: "Falha no login", checkEmail: "Verifique seu e-mail", checkEmailSub: "Clique no link no e-mail para verificar sua conta.", sentTo: "Enviamos um link de verificação para", goToLogin: "Ir para login", resend: "Reenviar e-mail", resending: "Enviando...", resentSpam: "Não recebeu? Verifique o spam ou reenvie.", emailVerified: "E-mail verificado!", emailVerifiedSub: "Seu e-mail foi verificado. Você já pode entrar.", continueLogin: "Continuar para o login" },
  menu: { loading: "Carregando menu...", empty: "Sem itens disponíveis.", addToCart: "Adicionar ao carrinho", viewCart: "Ver carrinho" },
  common: { error: "Erro", serverError: "Não foi possível conectar ao servidor." },
};

// For the remaining languages we fall back to English copy initially.
// Drop in proper translations here when ready.
const fallback = en;

export const resources = {
  en:      { translation: en },
  hi:      { translation: hi },
  bn:      { translation: fallback },
  ta:      { translation: ta },
  te:      { translation: fallback },
  ml:      { translation: ml },
  kn:      { translation: fallback },
  mr:      { translation: fallback },
  ur:      { translation: fallback },
  ar:      { translation: ar },
  es:      { translation: es },
  fr:      { translation: fr },
  de:      { translation: de },
  it:      { translation: fallback },
  pt:      { translation: pt },
  ru:      { translation: fallback },
  tr:      { translation: fallback },
  "zh-CN": { translation: zhCN },
  ja:      { translation: ja },
  ko:      { translation: fallback },
  th:      { translation: fallback },
  vi:      { translation: fallback },
} as const;
