# Tigveli - Innovative Solutions for Tomorrow 🚀

A modern, fully-integrated web application with Firebase authentication, multi-language support, and automatic GitHub deployment.

## 🌟 What's New - GitHub & Firebase Integration!

Your Tigveli project now features:
- 🔄 **Automatic deployment** from GitHub to Firebase
- 🔐 **Seamless authentication** between main site and dashboard
- 🌍 **Live production URLs** ready to share
- 🎯 **Continuous Integration** with every code push

## 🚀 Features

- **Integrated Authentication**: Main website with Firebase auth integration
- **Smart Navigation**: Dynamic login/logout states across all pages
- **User Dashboard**: Secure access with Airtable integration
- **Multi-language Support**: English and Hebrew with full RTL support
- **Responsive Design**: Mobile-first, works on all devices
- **Modern UI**: Clean, professional design with smooth animations
- **Auto-Deployment**: GitHub → Firebase hosting pipeline
- **Production Ready**: Scalable and secure

## 🌐 Live URLs

**Production Site (Auto-deployed):**
- **Primary**: https://tigveli-4765a.web.app
- **Alternative**: https://tigveli-4765a.firebaseapp.com

## ⚡ Quick Start

### For Users:
1. Visit the live site: **https://tigveli-4765a.web.app**
2. Create an account or sign in
3. Access your personalized dashboard

### For Developers:
1. Run `setup-github-firebase.bat` for automated setup
2. Or follow the detailed guide in `GITHUB_FIREBASE_INTEGRATION.md`

## 📁 Project Structure

```
Tigveli/
├── index.html                    # Main landing page with auth integration
├── frontend/                     # All frontend assets
│   ├── login.html               # Login page
│   ├── register.html            # Registration page  
│   ├── dashboard.html           # Protected dashboard
│   ├── styles.css               # Main stylesheet
│   └── js/                      # JavaScript files
│       ├── language-switcher.js # Language functionality
│       └── translations.js     # Multi-language content
├── .github/workflows/           # GitHub Actions for auto-deployment
│   └── deploy-to-firebase.yml   # Firebase deployment workflow
├── firebase.json                # Firebase hosting configuration
├── GITHUB_FIREBASE_INTEGRATION.md # Complete integration guide
└── setup-github-firebase.bat    # Automated setup script
```

## 🛠 Technology Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Authentication**: Firebase Authentication v12.6.0
- **Hosting**: Firebase Hosting
- **Deployment**: GitHub Actions
- **Styling**: Custom CSS with CSS Grid/Flexbox
- **Fonts**: Google Fonts (Inter)
- **Icons**: Font Awesome 6.4.0
- **Multi-language**: JavaScript with RTL support

## 🚀 Setup & Deployment

### Option 1: Automated Setup (Recommended)
```bash
# Clone your repository
git clone https://github.com/your-username/tigveli.git
cd tigveli

# Run automated setup
setup-github-firebase.bat
```

### Option 2: Manual Setup
Follow the detailed guide in [GITHUB_FIREBASE_INTEGRATION.md](GITHUB_FIREBASE_INTEGRATION.md)

### Local Development
```bash
# Serve files locally (choose one):
python -m http.server 8000
# OR
npx serve .
# OR  
php -S localhost:8000

# Visit: http://localhost:8000
```

### 4. Production Deployment

#### Automatic GitHub to Firebase Deployment

Every push to the `main` branch automatically deploys to Firebase Hosting:

```bash
# Make your changes
git add .
git commit -m "Your update message"  
git push origin main

# 🚀 Automatic deployment triggers!
# Live in seconds at: https://tigveli-4765a.web.app
```

#### Setup Automatic Deployment

**First-time setup:**

1. **Generate Firebase token:**
   ```bash
   ./setup-firebase-token.bat
   ```
   
2. **Add token to GitHub:**
   - Go to: https://github.com/gowtham-v-data/Tigveli/settings/secrets/actions
   - Create secret: `FIREBASE_TOKEN` with the generated token
   
3. **Push changes:**
   ```bash
   git add .
   git commit -m "Setup auto-deployment"
   git push origin main
   ```

#### Manual Deployment Options

Deploy to any static hosting service:
- **Firebase Hosting**: `firebase deploy --only hosting`
- **Netlify**: Drag and drop the folder
- **Vercel**: Connect your GitHub repository  
- **GitHub Pages**: Push to a GitHub repository

#### Troubleshooting Deployment

If automatic deployment fails:
```bash
# Run diagnostics
./diagnose-deployment.bat

# Check GitHub Actions: 
# https://github.com/gowtham-v-data/Tigveli/actions
```

## 🌍 Language Support

### Supported Languages
- **English (EN)**: Left-to-right layout
- **Hebrew (עברית)**: Right-to-left layout with full RTL support

### Language Features
- Persistent language selection (localStorage)
- Real-time language switching
- RTL layout for Hebrew
- Translated placeholders and form labels
- Direction-aware CSS animations

### Adding New Languages

1. Add translations to `js/translations.js`:
```javascript
const translations = {
    en: { /* English translations */ },
    he: { /* Hebrew translations */ },
    es: { /* Spanish translations */ }
};
```

2. Add language button in HTML:
```html
<button id="lang-es" class="lang-btn">ES</button>
```

3. Update CSS for RTL support if needed.

## 🔐 Authentication Flow

1. **Landing Page** (`index.html`)
   - Product description and features
   - Login and Register buttons
   - Language switcher

2. **Registration** (`register.html`)
   - Email and password fields
   - Password confirmation
   - Real-time validation
   - Firebase user creation

3. **Login** (`login.html`)
   - Email and password fields
   - Error handling for invalid credentials
   - Firebase authentication

4. **Dashboard** (`dashboard.html`)
   - Protected route (requires authentication)
   - User email display
   - Loading animation
   - Automatic redirect to Airtable
   - Manual redirect option
   - Logout functionality

## 🎨 Design Features

- **Modern UI**: Clean, professional design
- **Responsive**: Mobile-first approach
- **Animations**: Smooth transitions and hover effects
- **Loading States**: User feedback during authentication
- **Error Handling**: User-friendly error messages
- **Accessibility**: Semantic HTML and keyboard navigation
- **Performance**: Optimized CSS and minimal JavaScript

## 🔒 Security Features

- **Input Validation**: Client-side validation for all forms
- **Firebase Security**: Server-side authentication
- **Protected Routes**: Dashboard requires authentication
- **Error Messages**: Safe, user-friendly error display
- **HTTPS Ready**: Secure for production deployment

## 📱 Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+
- Mobile browsers (iOS Safari, Chrome Mobile)

## 🚀 Performance

- **Fast Loading**: Minimal dependencies
- **CDN Resources**: Firebase and Google Fonts from CDN
- **Optimized CSS**: Efficient selectors and modern properties
- **Lazy Loading**: Progressive enhancement approach

## 🧪 Testing

### Manual Testing Checklist

- [ ] Landing page loads correctly
- [ ] Language switching works (EN ⇄ Hebrew)
- [ ] RTL layout works for Hebrew
- [ ] Registration creates new users
- [ ] Login works with valid credentials
- [ ] Login shows errors for invalid credentials
- [ ] Dashboard requires authentication
- [ ] Dashboard redirects to Airtable
- [ ] Logout works correctly
- [ ] Mobile responsive design
- [ ] All form validations work

### Test User Account

For testing, create a test account:
- Email: `test@example.com`
- Password: `test123`

## 🔧 Customization

### Colors and Styling

Update CSS custom properties in `styles.css`:

```css
:root {
    --primary-color: #2563eb;
    --primary-hover: #1d4ed8;
    /* Add your custom colors */
}
```

### Content and Copy

Update translations in `js/translations.js` to modify text content.

### Branding

1. Replace "Crowd Wisdom" with your brand name
2. Update colors to match your brand
3. Add your logo (replace text logo in navigation)

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📞 Support

For issues and questions:
1. Check the `FIREBASE_SETUP.md` for configuration help
2. Review the browser console for error messages
3. Ensure Firebase configuration is correct
4. Verify Airtable URL is accessible

## 🚀 Deployment Examples

### Netlify
```bash
# Build command: (none needed)
# Publish directory: .
```

### Vercel
```bash
# Framework Preset: Other
# Build Command: (none needed)
# Output Directory: .
```

### Firebase Hosting
```bash
firebase init hosting
firebase deploy
```

---

**Built with ❤️ for fast, secure, and accessible web applications.**T e s t   a u t o - d e p l o y   -   2 0 2 5 - 1 2 - 2 2   0 9 : 5 3 
 
 T e s t i n g   n e w   t o k e n   -   1 0 : 1 2 
 
 #   T i g v e l i - p r o j e c t  
 