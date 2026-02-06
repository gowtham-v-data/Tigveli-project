@echo off
echo ========================================
echo 🚀 TIGVELI SECURE DASHBOARD SETUP
echo ========================================
echo.

REM Check if we're in the backend directory
if not exist "package.json" (
    echo ❌ Error: Please run this script from the backend directory
    echo Usage: cd backend && setup.bat
    pause
    exit /b 1
)

echo ✅ Setting up Tigveli Secure Dashboard System
echo.

REM Step 1: Check Node.js
echo 🔍 Checking Node.js installation...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed
    echo Please install Node.js from: https://nodejs.org/
    pause
    exit /b 1
)
echo ✅ Node.js is installed
echo.

REM Step 2: Install dependencies
echo 📦 Installing Node.js dependencies...
npm install
if %errorlevel% neq 0 (
    echo ❌ Failed to install dependencies
    pause
    exit /b 1
)
echo ✅ Dependencies installed successfully
echo.

REM Step 3: Create .env file
if not exist ".env" (
    echo ⚙️ Creating environment configuration...
    copy .env.template .env >nul
    echo ✅ .env file created from template
    echo.
    
    echo 🔑 NEXT STEPS:
    echo 1. Get your Airtable API key from: https://airtable.com/account
    echo 2. Edit the .env file and add your API key:
    echo    AIRTABLE_API_KEY=your_actual_api_key_here
    echo 3. Generate a secure session secret (32+ characters)
    echo.
    echo 📝 Your Airtable is already configured:
    echo    ✅ Base ID: appPjrGLph0617HyE
    echo    ✅ Creditors Table: tblvNnGhCIC9EeXoL 
    echo    ✅ Users Table: tblesgk0BPNJ4Cht6
    echo    ✅ Debtors Table: tblklnfcxjnIkEuiX
    echo.
) else (
    echo ✅ .env file already exists
    echo.
)

REM Step 4: Check if API key is configured
findstr "YOUR_AIRTABLE_API_KEY_HERE" .env >nul 2>&1
if %errorlevel% equ 0 (
    echo ⚠️ WARNING: Please configure your Airtable API key in .env file
    echo    Edit AIRTABLE_API_KEY=YOUR_AIRTABLE_API_KEY_HERE
    echo.
)

echo 🎯 SETUP COMPLETE!
echo.
echo 📋 TO START THE SERVER:
echo    npm start                    # Production mode
echo    npm run dev                  # Development mode
echo.
echo 🔗 YOUR AIRTABLE TABLES:
echo    Creditors: https://airtable.com/appPjrGLph0617HyE/tblvNnGhCIC9EeXoL/viw9BlhMZD7AUKcE0?blocks=hide
echo    Users:     https://airtable.com/appPjrGLph0617HyE/tblesgk0BPNJ4Cht6/viwoj8f3tXXEQnLxx?blocks=hide  
echo    Debtors:   https://airtable.com/appPjrGLph0617HyE/tblklnfcxjnIkEuiX/viwPl1AC4YOI1ULJ4?blocks=hide
echo.
echo 📚 Documentation: See README.md for detailed setup instructions
echo.

pause