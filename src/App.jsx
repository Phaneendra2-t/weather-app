import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Header from './components/Header';
import SearchBar from './components/SearchBar';
import WeatherCard from './components/WeatherCard';
import ForecastCard from './components/ForecastCard';
import AirQualityCard from './components/AirQualityCard';
import LoadingSpinner from './components/LoadingSpinner';
import ErrorMessage from './components/ErrorMessage';
import weatherService from './services/weatherService';
import notificationService from './services/notificationService';
import { useGeolocation } from './hooks/useGeolocation';
import { getBackgroundClass } from './utils/weatherUtils';

function App() {
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState(null);
  const [airQuality, setAirQuality] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isCelsius, setIsCelsius] = useState(true);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  const { location, error: locationError, loading: locationLoading, refreshLocation } = useGeolocation();

  // Fetch weather data
  const fetchWeatherData = useCallback(async (lat, lon) => {
    try {
      setLoading(true);
      setError(null);

      const [weatherData, forecastData, airQualityData] = await Promise.all([
        weatherService.getCurrentWeather(lat, lon),
        weatherService.getForecast(lat, lon),
        weatherService.getAirQuality(lat, lon).catch(() => null) // Air quality might not be available
      ]);

      setWeather(weatherData);
      setForecast(forecastData);
      setAirQuality(airQualityData);

      // Check for weather changes and send notifications
      if (notificationsEnabled) {
        notificationService.checkWeatherChange(weatherData);
      }

      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch weather data. Please try again.');
      setLoading(false);
    }
  }, [notificationsEnabled]);

  // Fetch weather by city name
  const fetchWeatherByCity = async (city) => {
    try {
      setLoading(true);
      setError(null);

      const weatherData = await weatherService.getWeatherByCity(city);
      const { lat, lon } = weatherData.coord;

      const [forecastData, airQualityData] = await Promise.all([
        weatherService.getForecast(lat, lon),
        weatherService.getAirQuality(lat, lon).catch(() => null)
      ]);

      setWeather(weatherData);
      setForecast(forecastData);
      setAirQuality(airQualityData);

      if (notificationsEnabled) {
        notificationService.sendLocationChangeNotification(weatherData.name);
        notificationService.checkWeatherChange(weatherData);
      }

      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || `City "${city}" not found. Please try another city.`);
      setLoading(false);
    }
  };

  // Handle current location
  const handleUseCurrentLocation = () => {
    refreshLocation();
  };

  // Handle notification toggle
  const handleToggleNotifications = async () => {
    if (!notificationsEnabled) {
      const granted = await notificationService.requestPermission();
      if (granted) {
        setNotificationsEnabled(true);
        notificationService.sendNotification('Notifications Enabled', {
          body: 'You will now receive weather change alerts!',
          tag: 'notification-enabled'
        });
      }
    } else {
      setNotificationsEnabled(false);
    }
  };

  // Handle refresh
  const handleRefresh = async () => {
    setIsRefreshing(true);
    if (location) {
      await fetchWeatherData(location.lat, location.lon);
    } else if (weather) {
      await fetchWeatherData(weather.coord.lat, weather.coord.lon);
    }
    setIsRefreshing(false);
  };

  // Initial load with geolocation
  useEffect(() => {
    if (location && !locationError) {
      fetchWeatherData(location.lat, location.lon);
    } else if (locationError) {
      // Default to a major city if location is denied
      fetchWeatherByCity('London');
    }
  }, [location, locationError, fetchWeatherData]);

  // Auto-refresh weather every 10 minutes
  useEffect(() => {
    if (!weather) return;

    const interval = setInterval(() => {
      if (weather.coord) {
        fetchWeatherData(weather.coord.lat, weather.coord.lon);
      }
    }, 600000); // 10 minutes

    return () => clearInterval(interval);
  }, [weather, fetchWeatherData]);

  const backgroundClass = weather ? getBackgroundClass(weather.weather[0].main) : 'gradient-blue';

  return (
    <div className={`min-h-screen ${backgroundClass} transition-all duration-1000 py-8 px-4`}>
      <div className="container mx-auto">
        <Header
          notificationsEnabled={notificationsEnabled}
          onToggleNotifications={handleToggleNotifications}
          isCelsius={isCelsius}
          onToggleUnit={() => setIsCelsius(!isCelsius)}
          onRefresh={handleRefresh}
          isRefreshing={isRefreshing}
        />

        <SearchBar
          onSearch={fetchWeatherByCity}
          onUseCurrentLocation={handleUseCurrentLocation}
          loading={loading}
        />

        <AnimatePresence mode="wait">
          {loading && !weather ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <LoadingSpinner />
            </motion.div>
          ) : error ? (
            <motion.div
              key="error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <ErrorMessage message={error} onRetry={handleRefresh} />
            </motion.div>
          ) : weather ? (
            <motion.div
              key="content"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <WeatherCard weather={weather} isCelsius={isCelsius} />
              {forecast && <ForecastCard forecast={forecast} isCelsius={isCelsius} />}
              {airQuality && <AirQualityCard airQuality={airQuality} />}
            </motion.div>
          ) : null}
        </AnimatePresence>

        {/* Footer */}
        <motion.footer
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="text-center mt-12 text-white/60"
        >
          <p className="text-sm">
            Powered by OpenWeatherMap API | Made with ❤️ using React
          </p>
        </motion.footer>
      </div>
    </div>
  );
}

export default App;
