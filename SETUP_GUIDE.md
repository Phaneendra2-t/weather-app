# Weather App - Complete Setup Guide

## 📋 Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- A modern web browser (Chrome, Firefox, Safari, or Edge)

## 🚀 Quick Start

### 1. Install Dependencies

Open your terminal in the project directory and run:

```bash
npm install
```

This will install all required packages:
- React 18
- Axios (for API calls)
- Lucide React (for icons)
- Framer Motion (for animations)
- TailwindCSS (for styling)

### 2. Get Your API Key

1. Visit [OpenWeatherMap](https://openweathermap.org/api)
2. Sign up for a free account
3. Navigate to "API Keys" section
4. Copy your API key

### 3. Configure Environment Variables

1. Create a `.env` file in the root directory:
   ```bash
   copy .env.example .env
   ```

2. Open the `.env` file and add your API key:
   ```
   REACT_APP_WEATHER_API_KEY=your_actual_api_key_here
   ```

### 4. Start the Development Server

```bash
npm start
```

The app will open automatically at `http://localhost:3000`

## 🎯 Features Overview

### 1. **Automatic Location Detection**
- On first load, the app requests your location
- Automatically fetches weather for your current location
- Falls back to London if location is denied

### 2. **City Search**
- Search for any city worldwide
- Real-time weather updates
- Instant results

### 3. **Weather Notifications**
- Click the bell icon to enable notifications
- Get alerts when:
  - Temperature changes by 3°C or more
  - Weather conditions change (sunny to rainy, etc.)
  - Severe weather is detected
  - Rain starts

### 4. **Interactive UI**
- Beautiful gradient backgrounds that change based on weather
- Smooth animations and transitions
- Glass morphism design
- Responsive layout for all devices

### 5. **Detailed Weather Information**
- Current temperature and "feels like" temperature
- Humidity, wind speed, and direction
- Visibility and atmospheric pressure
- Sunrise and sunset times
- 5-day forecast
- Air quality index (when available)

### 6. **Temperature Units**
- Toggle between Celsius and Fahrenheit
- Click the °C/°F button in the header

### 7. **Auto-Refresh**
- Weather data refreshes automatically every 10 minutes
- Manual refresh button available

## 🔧 Troubleshooting

### Issue: "API key is invalid"
**Solution:** Make sure you've:
1. Created a `.env` file (not `.env.example`)
2. Added your actual API key from OpenWeatherMap
3. Restarted the development server after adding the key

### Issue: "Location access denied"
**Solution:** 
1. The app will default to showing London's weather
2. Use the search bar to find your city
3. Or click the location button and allow location access when prompted

### Issue: "Notifications not working"
**Solution:**
1. Click the bell icon to enable notifications
2. Allow notifications when your browser prompts you
3. Check your browser's notification settings
4. Some browsers block notifications in incognito/private mode

### Issue: "Weather data not loading"
**Solution:**
1. Check your internet connection
2. Verify your API key is correct
3. OpenWeatherMap free tier has a limit of 60 calls/minute
4. Wait a few minutes if you've exceeded the limit

## 📱 Browser Compatibility

The app works best on:
- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+

## 🎨 Customization

### Change Default City
Edit `src/App.jsx`, line ~112:
```javascript
fetchWeatherByCity('London'); // Change 'London' to your preferred city
```

### Adjust Auto-Refresh Interval
Edit `src/App.jsx`, line ~118:
```javascript
}, 600000); // Change 600000 (10 minutes) to your preferred interval in milliseconds
```

### Modify Temperature Change Threshold for Notifications
Edit `src/services/notificationService.js`, line ~26:
```javascript
if (tempDiff >= 3) { // Change 3 to your preferred threshold
```

## 📦 Building for Production

To create an optimized production build:

```bash
npm run build
```

The build folder will contain your production-ready app.

## 🌐 Deployment

You can deploy this app to:
- **Vercel**: `vercel deploy`
- **Netlify**: Drag and drop the `build` folder
- **GitHub Pages**: Use `gh-pages` package
- **Any static hosting service**

Remember to add your environment variables to your hosting platform!

## 📄 Project Structure

```
weather-app/
├── public/
│   ├── index.html
│   └── manifest.json
├── src/
│   ├── components/
│   │   ├── AirQualityCard.jsx
│   │   ├── ErrorMessage.jsx
│   │   ├── ForecastCard.jsx
│   │   ├── Header.jsx
│   │   ├── LoadingSpinner.jsx
│   │   ├── SearchBar.jsx
│   │   └── WeatherCard.jsx
│   ├── hooks/
│   │   └── useGeolocation.js
│   ├── services/
│   │   ├── notificationService.js
│   │   └── weatherService.js
│   ├── utils/
│   │   └── weatherUtils.js
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── index.js
├── .env
├── .env.example
├── .gitignore
├── package.json
├── postcss.config.js
├── tailwind.config.js
└── README.md
```

## 🤝 Support

If you encounter any issues:
1. Check this guide first
2. Verify all setup steps were completed
3. Check the browser console for error messages
4. Ensure your API key is valid and active

## 📝 License

MIT License - Free to use for personal and commercial projects

---

**Enjoy your professional weather app! 🌤️**
