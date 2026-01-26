@echo off
REM Reset all data and generate dummy data for testing

echo ========================================
echo   SkyGuard DAO - Reset Data
echo ========================================
echo.
echo WARNING: This will delete all your data and generate fresh dummy data!
echo.
pause

echo.
echo [1/2] Generating dummy blockchain data...
cd /d "%~dp0"
python scripts\generate_dummy_data.py

echo.
echo ========================================
echo Data has been reset!
echo ========================================
echo.
echo Next steps:
echo 1. Run: start_all.bat
echo 2. Login with test account:
echo    Email: test1@example.com
echo    Password: password
echo.
pause
