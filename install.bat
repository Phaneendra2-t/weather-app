@echo off
echo ========================================
echo  Weather App - Installation Script
echo ========================================
echo.

echo [1/3] Installing dependencies...
call npm install

echo.
echo [2/3] Checking for .env file...
if exist .env (
    echo .env file found!
) else (
    echo Creating .env file from template...
    copy .env.example .env
    echo.
    echo ========================================
    echo  IMPORTANT: Setup Required!
    echo ========================================
    echo.
    echo Please edit the .env file and add your OpenWeatherMap API key:
    echo 1. Get a free API key from: https://openweathermap.org/api
    echo 2. Open .env file in this folder
    echo 3. Replace 'your_openweathermap_api_key_here' with your actual key
    echo 4. Note: Use VITE_WEATHER_API_KEY (not REACT_APP_WEATHER_API_KEY)
    echo.
)

echo.
echo [3/3] Installation complete!
echo.
echo ========================================
echo  Next Steps:
echo ========================================
echo 1. Make sure you have added your API key to the .env file
echo 2. Run: npm start
echo 3. Open http://localhost:3000 in your browser
echo.
echo For detailed instructions, see QUICK_START.md
echo.
pause
