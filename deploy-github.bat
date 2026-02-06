@echo off
echo Starting deployment process...
echo.

REM Check if git is installed
git --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Error: Git is not installed or not in PATH.
    echo Please install Git and try again.
    pause
    exit /b 1
)

echo Git detected. Preparing deployment...
echo.

REM Check if we're in a git repository
if not exist ".git" (
    echo Error: This directory is not a git repository.
    echo Please make sure you're in the correct project folder.
    pause
    exit /b 1
)

echo Adding all changes...
git add .

echo Committing changes...
set /p commit_message="Enter commit message (or press Enter for default): "
if "%commit_message%"=="" (
    set commit_message=Update website with Terms and Conditions modal
)

git commit -m "%commit_message%"

if %errorlevel% neq 0 (
    echo No changes to commit or commit failed.
    echo.
)

echo Pushing to GitHub...
git push origin main

if %errorlevel% equ 0 (
    echo.
    echo ===================================
    echo    GitHub Push Successful! 🚀
    echo ===================================
    echo.
    echo Changes pushed to GitHub successfully!
    echo GitHub Pages will automatically deploy your site.
    echo.
    echo To enable GitHub Pages:
    echo 1. Go to your repository settings on GitHub
    echo 2. Scroll to "Pages" section
    echo 3. Select "GitHub Actions" as the source
    echo 4. Your site will be available at:
    echo    https://gowtham-v-data.github.io/Tigveli/
    echo.
) else (
    echo.
    echo ===================================
    echo    GitHub Push Failed! ❌
    echo ===================================
    echo.
    echo Please check the error messages above.
    echo You might need to:
    echo - Check your internet connection
    echo - Verify your GitHub credentials
    echo - Make sure the remote repository exists
    echo.
)

pause