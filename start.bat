@echo off
echo ========================================
echo  Starting Weather App...
echo ========================================
echo.

if not exist .env (
    echo ERROR: .env file not found!
    echo.
    echo Please run install.bat first and setup your API key.
    echo.
    pause
    exit /b 1
)

echo Starting development server...
echo The app will open in your browser at http://localhost:3000
echo.
echo Press Ctrl+C to stop the server
echo.

call npm run dev
