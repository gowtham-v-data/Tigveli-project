// Minimal inline language switcher for production deployment
// This ensures language switching always works regardless of external file loading

(function() {
    'use strict';
    
    // Ensure translations are available
    if (!window.translations) {
        console.error('❌ Translations not loaded!');
        return;
    }
    
    console.log('🔄 Initializing production language switcher');
    
    // Language switcher object
    const languageSwitcher = {
        currentLang: localStorage.getItem('selectedLanguage') || 'en',
        
        setLanguage: function(lang) {
            console.log('Setting language to:', lang);
            this.currentLang = lang;
            localStorage.setItem('selectedLanguage', lang);
            
            // Update document attributes
            document.documentElement.lang = lang;
            document.documentElement.dir = lang === 'he' ? 'rtl' : 'ltr';
            
            // Update all translatable elements
            this.updateElements(lang);
            this.updateButtons(lang);
        },
        
        updateElements: function(lang) {
            const translations = window.translations[lang];
            if (!translations) {
                console.warn('No translations for language:', lang);
                return;
            }
            
            // Update text content
            document.querySelectorAll('[data-key]').forEach(element => {
                const key = element.getAttribute('data-key');
                if (translations[key]) {
                    element.textContent = translations[key];
                }
            });
            
            // Update placeholders
            document.querySelectorAll('[data-placeholder-key]').forEach(element => {
                const key = element.getAttribute('data-placeholder-key');
                if (translations[key]) {
                    element.placeholder = translations[key];
                }
            });
        },
        
        updateButtons: function(lang) {
            // Update all language buttons
            document.querySelectorAll('.lang-btn, .mobile-lang-btn').forEach(btn => {
                btn.classList.remove('active');
                if (btn.id.includes(lang)) {
                    btn.classList.add('active');
                }
            });
        },
        
        init: function() {
            // Set up event listeners for all language buttons
            const selectors = [
                '#lang-en', '#lang-he', 
                '#lang-en-mobile', '#lang-he-mobile'
            ];
            
            selectors.forEach(selector => {
                const button = document.querySelector(selector);
                if (button) {
                    button.addEventListener('click', (e) => {
                        e.preventDefault();
                        const lang = e.target.id.replace('lang-', '').replace('-mobile', '');
                        this.setLanguage(lang);
                    });
                }
            });
            
            // Set initial language
            this.setLanguage(this.currentLang);
            console.log('✅ Production language switcher initialized');
        }
    };
    
    // Make globally available
    window.languageSwitcher = languageSwitcher;
    
    // Initialize when ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => languageSwitcher.init());
    } else {
        languageSwitcher.init();
    }
    
    // Also try after a delay to catch any late-loading elements
    setTimeout(() => languageSwitcher.init(), 1000);
    
})();