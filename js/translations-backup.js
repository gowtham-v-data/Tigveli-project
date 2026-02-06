// Clean Translations - Working Version
const translations = {
    en: {
        // Common
        appName: "Tigveli",
        brandName: "Tigveli",
        selectLanguage: "Select Language",

        // Landing Page
        landingTitle: "Tigveli",
        heroTitle: "Tigveli",
        heroMotto: "Automated collection using AI, reminders and tracking for successful collection from debtors",
        companyTitle: "Consistent Reminders. Intelligent Recovery. Better Cash Flow",

        // Navigation & Buttons
        loginBtn: "Sign In",
        dashboardBtn: "Dashboard", 
        registerBtn: "Get Started",

        // Features
        feature1: "Up to 50 debts per month",
        feature2: "Collective Insights",
        feature3: "Real-time Dashboard",
        feature4: "Advanced analytics",
        feature5: "Priority support",

        // About Section
        innovationExcellence: "Innovation Meets Excellence",
        aboutDescription: "We are dedicated to providing cutting-edge solutions that drive growth and success for businesses worldwide.",
        innovationFirst: "Innovation First",
        innovationDesc: "We leverage the latest technologies to create solutions that push boundaries and set new standards.",
        clientFocused: "Client Focused",
        clientDesc: "Your success is our priority. We work closely with you to understand and exceed your expectations.",

        // Services
        ourServices: "Our Services",
        comprehensiveSolutions: "Comprehensive Solutions",
        servicesDescription: "From strategy to implementation, we provide end-to-end services tailored to your unique needs.",

        // Contact
        getInTouch: "Get In Touch",
        readyToStart: "Ready to Get Started?",
        contactDescription: "Let's discuss how Tigveli can help transform your business and achieve your goals.",

        // Footer
        footerText: "© 2024 Tigveli. All rights reserved.",
        
        // Terms
        termsTitle: "Terms and Conditions - Tigveli",
        termsHeader: "Terms and Conditions",
        agreeText: "I have read and agree to the Terms and Conditions",
        backBtn: "Go Back",
        continueBtn: "Continue to Payment"
    },

    he: {
        // Common
        appName: "תגבהלי",
        brandName: "תגבהלי",
        selectLanguage: "בחירת שפה",

        // Landing Page
        landingTitle: "תגבהלי - פלטפורמת תובנות חכמה",
        heroTitle: "תגבהלי",
        heroMotto: "גביית חובות אוטומטית באמצעות בינה מלאכותית, תזכורות ומעקב לגביית חובות מוצלחת",
        companyTitle: "תזכורות עקביות. שחזור חכם. תזרים מזומנים טוב יותר",

        // Navigation & Buttons
        loginBtn: "התחברות",
        dashboardBtn: "לוח בקרה",
        registerBtn: "התחילו כאן",

        // Features
        feature1: "עד 50 חובות לחודש",
        feature2: "תובנות קולקטיביות",
        feature3: "לוח בקרה בזמן אמת",
        feature4: "אנליטיקה מתקדמת",
        feature5: "תמיכה עדיפה",

        // About Section
        innovationExcellence: "חדשנות פוגשת מצוינות",
        aboutDescription: "אנו מחויבים לספק פתרונות מתקדמים המניעים צמיחה והצלחה לעסקים ברחבי העולם.",
        innovationFirst: "חדשנות קודם כל",
        innovationDesc: "אנו מנצלים את הטכנולוגיות החדישות ביותר ליצירת פתרונות הדוחפים גבולות וקובעים סטנדרטים חדשים.",
        clientFocused: "ממוקד לקוח", 
        clientDesc: "ההצלחה שלכם היא העדיפות שלנו. אנו עובדים איתכם במקרוב כדי להבין ולעלות על הציפיות שלכם.",

        // Services
        ourServices: "השירותים שלנו",
        comprehensiveSolutions: "פתרונות מקיפים",
        servicesDescription: "מאסטרטגיה ועד יישום, אנו מספקים שירותים מקצה לקצה המותאמים לצרכים הייחודיים שלכם.",

        // Contact
        getInTouch: "צרו קשר",
        readyToStart: "מוכנים להתחיל?",
        contactDescription: "בואו נדון כיצד תגבהלי יכול לעזור לשנות את העסק שלכם ולהשיג את המטרות שלכם.",

        // Footer
        footerText: "© 2024 תגבהלי. כל הזכויות שמורות.",

        // Terms
        termsTitle: "תקנון ותנאי שימוש - תגבהלי",
        termsHeader: "תקנון ותנאי שימוש",
        agreeText: "אני מסכים/ה לתקנון ותנאי השימוש",
        backBtn: "חזרה",
        continueBtn: "המשך לתשלום"
    }
};

// Export translations
window.translations = translations;

console.log("✅ TRANSLATIONS LOADED SUCCESSFULLY!", {
    english: Object.keys(translations.en).length + " keys",
    hebrew: Object.keys(translations.he).length + " keys"
});