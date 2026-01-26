@echo off
REM SkyGuard DAO - Backend Startup Script

echo ========================================
echo   SkyGuard DAO - Backend Startup
echo ========================================
echo.

echo [1/3] Checking Python installation...
python --version
if errorlevel 1 (
    echo ERROR: Python is not installed or not in PATH
    pause
    exit /b 1
)

echo.
echo [2/3] Installing Python dependencies...
cd /d "%~dp0backend"
pip install -r requirements.txt
if errorlevel 1 (
    echo ERROR: Failed to install dependencies
    pause
    exit /b 1
)

echo.
echo [3/3] Starting Flask backend server...
echo.
echo Backend will be available at: http://localhost:5000
echo Press Ctrl+C to stop the server
echo.

REM Set Flask environment variables
set FLASK_APP=api.app
set FLASK_ENV=development
set PYTHONPATH=%~dp0backend

REM Start the Flask app
python -m flask run --host=0.0.0.0 --port=5000

if errorlevel 1 (
    echo.
    echo ERROR: Failed to start Flask server
    echo Check if port 5000 is already in use
    echo.
)

pause
