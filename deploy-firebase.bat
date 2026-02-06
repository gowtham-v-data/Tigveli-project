@echo off
echo Starting Firebase deployment...
echo.

REM Check if Firebase CLI is installed
firebase --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Error: Firebase CLI is not installed.
    echo Please install it by running: npm install -g firebase-tools
    echo Then run this script again.
    pause
    exit /b 1
)

echo Firebase CLI detected. Proceeding with deployment...
echo.

REM Login check
firebase projects:list >nul 2>&1
if %errorlevel% neq 0 (
    echo You need to login to Firebase first.
    echo Opening login process...
    firebase login
    if %errorlevel% neq 0 (
        echo Login failed. Please try again.
        pause
        exit /b 1
    )
)

echo Deploying to Firebase Hosting...
firebase deploy --only hosting

if %errorlevel% equ 0 (
    echo.
    echo ===================================
    echo    Deployment Successful! 🚀
    echo ===================================
    echo.
    echo Your website is now live!
    echo Check your Firebase console for the live URL.
    echo.
) else (
    echo.
    echo ===================================
    echo    Deployment Failed! ❌
    echo ===================================
    echo.
    echo Please check the error messages above.
    echo.
)

pause