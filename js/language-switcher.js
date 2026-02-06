// LanguageSwitcher Class - Working Version
class LanguageSwitcher {
    constructor(translations = null) {
        this.translations = translations || window.translations;
        this.currentLanguage = localStorage.getItem('selectedLanguage') || 'en';
        this.init();
    }
    
    init() {
        // Get DOM elements
        this.langEnBtn = document.getElementById('lang-en');
        this.langHeBtn = document.getElementById('lang-he');
        this.langEnBtnMobile = document.getElementById('lang-en-mobile');
        this.langHeBtnMobile = document.getElementById('lang-he-mobile');
        this.mobileMenuBtn = document.getElementById('mobileMenuBtn');
        this.mobileMenu = document.getElementById('mobileMenu');
        
        this.setupEventListeners();
        this.setupMobileMenu();
        this.switchLanguage(this.currentLanguage);
    }

    // Language switching function
    switchLanguage(lang) {
        console.log(`🔄 Switching language from ${this.currentLanguage} to ${lang}`);
        
        this.currentLanguage = lang;
        localStorage.setItem('selectedLanguage', lang);
        
        // Update active states - Desktop
        if (this.langEnBtn) {
            this.langEnBtn.classList.toggle('active', lang === 'en');
            console.log('🎯 Desktop EN button active:', lang === 'en');
        }
        if (this.langHeBtn) {
            this.langHeBtn.classList.toggle('active', lang === 'he');
            console.log('🎯 Desktop HE button active:', lang === 'he');
        }
        
        // Update active states - Mobile
        if (this.langEnBtnMobile) {
            this.langEnBtnMobile.classList.toggle('active', lang === 'en');
            console.log('📱 Mobile EN button active:', lang === 'en');
        }
        if (this.langHeBtnMobile) {
            this.langHeBtnMobile.classList.toggle('active', lang === 'he');
            console.log('📱 Mobile HE button active:', lang === 'he');
        }
        
        // Update text content
        const translations = this.translations || window.translations;
        if (translations && translations[lang]) {
            console.log(`📚 Applying ${lang} translations...`);
            let updatedCount = 0;
            
            // Update text content
            document.querySelectorAll('[data-key]').forEach(element => {
                const key = element.getAttribute('data-key');
                if (translations[lang][key]) {
                    element.textContent = translations[lang][key];
                    updatedCount++;
                } else {
                    console.warn(`⚠️ Missing translation for key: ${key} in language: ${lang}`);
                }
            });
            
            // Update placeholders
            document.querySelectorAll('[data-placeholder-key]').forEach(element => {
                const key = element.getAttribute('data-placeholder-key');
                if (translations[lang][key]) {
                    element.placeholder = translations[lang][key];
                    updatedCount++;
                } else {
                    console.warn(`⚠️ Missing placeholder translation for key: ${key} in language: ${lang}`);
                }
            });
            
            console.log(`✅ Updated ${updatedCount} elements with ${lang} translations`);
            
            // Double-check Additional Features specifically
            setTimeout(() => {
                const additionalKeys = ['secureCompliant', 'secureDesc', 'improveRecovery', 'recoveryDesc', 'quickSetup', 'setupDesc'];
                additionalKeys.forEach(key => {
                    const element = document.querySelector(`[data-key="${key}"]`);
                    if (element && translations[lang][key]) {
                        if (element.textContent !== translations[lang][key]) {
                            console.log(`🔧 Post-update fix for ${key}: "${element.textContent}" → "${translations[lang][key]}"`);
                            element.textContent = translations[lang][key];
                        }
                    }
                });
            }, 100);
        } else {
            console.error(`❌ No translations available for language: ${lang}`);
            console.error('Available translations:', window.translations);
        }
        
        // Update direction for RTL
        document.documentElement.lang = lang;
        if (lang === 'he') {
            document.documentElement.dir = 'rtl';
            document.body.classList.add('rtl');
            console.log('🔄 Switched to RTL layout');
        } else {
            document.documentElement.dir = 'ltr';
            document.body.classList.remove('rtl');
            console.log('🔄 Switched to LTR layout');
        }
        
        // Update Hebrew-only elements
        document.querySelectorAll('.hebrew-only').forEach(el => {
            el.style.display = lang === 'he' ? 'block' : 'none';
        });
        
        console.log(`✅ Language switch to ${lang} completed`);
    }
    
    setupEventListeners() {
        console.log('🎯 Setting up language switcher event listeners...');
        
        // Add event listeners - Desktop
        if (this.langEnBtn) {
            console.log('✅ Desktop EN button found, adding listener');
            this.langEnBtn.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('🖱️ Desktop EN clicked');
                this.switchLanguage('en');
            });
        } else {
            console.log('❌ Desktop EN button not found');
        }
        
        if (this.langHeBtn) {
            console.log('✅ Desktop HE button found, adding listener');
            this.langHeBtn.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('🖱️ Desktop HE clicked');
                this.switchLanguage('he');
            });
        } else {
            console.log('❌ Desktop HE button not found');
        }
        
        // Add event listeners - Mobile
        if (this.langEnBtnMobile) {
            console.log('✅ Mobile EN button found, adding listener');
            this.langEnBtnMobile.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('🖱️ Mobile EN clicked');
                this.switchLanguage('en');
                this.closeMobileMenu();
            });
        } else {
            console.log('❌ Mobile EN button not found');
        }
        
        if (this.langHeBtnMobile) {
            console.log('✅ Mobile HE button found, adding listener');
            this.langHeBtnMobile.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('🖱️ Mobile HE clicked');
                this.switchLanguage('he');
                this.closeMobileMenu();
            });
        } else {
            console.log('❌ Mobile HE button not found');
        }
        
        console.log('🎯 Event listeners setup complete');
    }
    
    setupMobileMenu() {
        // Mobile menu functionality
        if (this.mobileMenuBtn && this.mobileMenu) {
            this.mobileMenuBtn.addEventListener('click', () => {
                this.mobileMenu.classList.toggle('active');
                this.mobileMenuBtn.classList.toggle('active');
            });
            
            // Close menu when clicking outside
            document.addEventListener('click', (e) => {
                if (!this.mobileMenu.contains(e.target) && !this.mobileMenuBtn.contains(e.target)) {
                    this.closeMobileMenu();
                }
            });
        }
    }
    
    closeMobileMenu() {
        setTimeout(() => {
            if (this.mobileMenu) this.mobileMenu.classList.remove('active');
            if (this.mobileMenuBtn) this.mobileMenuBtn.classList.remove('active');
        }, 300);
    }
    
    // Get current language
    getCurrentLanguage() {
        return this.currentLanguage;
    }
    
    // Set language with optional refresh parameter
    setLanguage(lang, refresh = true) {
        this.switchLanguage(lang);
        if (refresh) {
            this.updatePageText();
        }
    }
    
    // Update page text based on current language
    updatePageText() {
        if (!this.translations || !this.translations[this.currentLanguage]) {
            return;
        }
        
        const elements = document.querySelectorAll('[data-key]');
        elements.forEach(element => {
            const key = element.getAttribute('data-key');
            if (this.translations[this.currentLanguage][key]) {
                element.textContent = this.translations[this.currentLanguage][key];
            }
        });
        
        // Update placeholders
        const elementsWithPlaceholders = document.querySelectorAll('[data-placeholder-key]');
        elementsWithPlaceholders.forEach(element => {
            const key = element.getAttribute('data-placeholder-key');
            if (this.translations[this.currentLanguage][key]) {
                element.placeholder = this.translations[this.currentLanguage][key];
            }
        });
        
        // Update document direction
        document.documentElement.dir = this.currentLanguage === 'he' ? 'rtl' : 'ltr';
        document.documentElement.lang = this.currentLanguage;
    }
}

// Make LanguageSwitcher globally available
window.LanguageSwitcher = LanguageSwitcher;