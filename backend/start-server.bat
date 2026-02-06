@echo off
echo ========================================
echo     STARTING TIGVELI BACKEND SERVER
echo ========================================
echo.

echo Checking Python installation...
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Python is not installed or not in PATH!
    echo Please install Python from: https://python.org
    pause
    exit /b 1
)

echo Python found!
echo.

echo Installing dependencies...
pip install -r requirements.txt

echo.
echo Starting Flask development server...
echo Backend API will be available at: http://localhost:5000
echo Press Ctrl+C to stop the server
echo.

python server.py

pause