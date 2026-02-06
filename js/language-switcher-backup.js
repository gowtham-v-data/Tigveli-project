// Simple Language Switcher
document.addEventListener('DOMContentLoaded', function() {
    const translations = window.translations;
    let currentLanguage = localStorage.getItem('selectedLanguage') || 'en';
    
    // Desktop language buttons
    const langEnBtn = document.getElementById('lang-en');
    const langHeBtn = document.getElementById('lang-he');
    
    // Mobile language buttons
    const langEnBtnMobile = document.getElementById('lang-en-mobile');
    const langHeBtnMobile = document.getElementById('lang-he-mobile');
    
    function switchLanguage(lang) {
        currentLanguage = lang;
        localStorage.setItem('selectedLanguage', lang);
        
        // Update active states - Desktop
        if (langEnBtn && langHeBtn) {
            langEnBtn.classList.toggle('active', lang === 'en');
            langHeBtn.classList.toggle('active', lang === 'he');
        }
        
        // Update active states - Mobile
        if (langEnBtnMobile && langHeBtnMobile) {
            langEnBtnMobile.classList.toggle('active', lang === 'en');
            langHeBtnMobile.classList.toggle('active', lang === 'he');
        }
        
        // Update text content
        if (translations && translations[lang]) {
            document.querySelectorAll('[data-key]').forEach(element => {
                const key = element.getAttribute('data-key');
                if (translations[lang][key]) {
                    element.textContent = translations[lang][key];
                }
            });
        }
        
        // Update document direction
        document.body.classList.toggle('lang-he', lang === 'he');
        document.body.classList.toggle('lang-en', lang === 'en');
        document.documentElement.dir = lang === 'he' ? 'rtl' : 'ltr';
        
        // Show/hide language-specific content
        document.querySelectorAll('.lang-en-only').forEach(el => {
            el.style.display = lang === 'en' ? 'block' : 'none';
        });
        document.querySelectorAll('.lang-he-only').forEach(el => {
            el.style.display = lang === 'he' ? 'block' : 'none';
        });
    }
    
    // Mobile menu functionality
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const mobileMenu = document.getElementById('mobileMenu');
    
    if (mobileMenuBtn && mobileMenu) {
        mobileMenuBtn.addEventListener('click', function() {
            mobileMenu.classList.toggle('active');
            mobileMenuBtn.classList.toggle('active');
        });
        
        // Close menu when clicking outside
        document.addEventListener('click', function(e) {
            if (!mobileMenu.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
                mobileMenu.classList.remove('active');
                mobileMenuBtn.classList.remove('active');
            }
        });
        
        // Close mobile menu after language selection
        if (langEnBtnMobile) {
            langEnBtnMobile.addEventListener('click', function() {
                setTimeout(() => {
                    mobileMenu.classList.remove('active');
                    mobileMenuBtn.classList.remove('active');
                }, 300);
            });
        }
        if (langHeBtnMobile) {
            langHeBtnMobile.addEventListener('click', function() {
                setTimeout(() => {
                    mobileMenu.classList.remove('active');
                    mobileMenuBtn.classList.remove('active');
                }, 300);
            });
        }
    }
});