import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Toaster, toast } from 'react-hot-toast';
import { Settings } from 'lucide-react';

// Components
import Header from './components/Header';
import SearchBar from './components/SearchBar';
import WeatherCard from './components/WeatherCard';
import HourlyForecast from './components/HourlyForecast';
import ForecastCard from './components/ForecastCard';
import AirQualityCard from './components/AirQualityCard';
import LoadingSpinner from './components/LoadingSpinner';
import ErrorMessage from './components/ErrorMessage';
import SettingsPanel from './components/SettingsPanel';

// Services & Hooks
import weatherService from './services/weatherService';
import notificationService from './services/notificationService';
import { useGeolocation } from './hooks/useGeolocation';
import useWeatherStore from './store/weatherStore';
import { getBackgroundClass } from './utils/weatherUtils';

function App() {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  
  // Zustand store
  const {
    currentWeather,
    forecast,
    hourlyForecast,
    airQuality,
    location,
    locationName,
    loading,
    error,
    units,
    theme,
    notificationsEnabled,
    autoRefresh,
    refreshInterval,
    setCurrentWeather,
    setForecast,
    setHourlyForecast,
    setAirQuality,
    setLocation,
    setLocationName,
    setLoading,
    setError,
    clearError,
    setLastFetchTime,
    needsRefresh,
  } = useWeatherStore();

  const { location: geoLocation, error: locationError, loading: locationLoading, refreshLocation } = useGeolocation();

  // Apply theme
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  // Fetch weather data
  const fetchWeatherData = useCallback(async (lat, lon, cityName = '') => {
    try {
      setLoading(true);
      clearError();

      const unitType = units;

      // Fetch all data in parallel
      const [weatherData, forecastData, hourlyData, airQualityData, locationData] = await Promise.all([
        weatherService.getCurrentWeather(lat, lon, unitType),
        weatherService.getForecast(lat, lon, unitType),
        weatherService.getHourlyForecast(lat, lon, unitType),
        weatherService.getAirQuality(lat, lon),
        cityName ? Promise.resolve({ displayName: cityName }) : weatherService.reverseGeocode(lat, lon)
      ]);

      setCurrentWeather(weatherData);
      setForecast(forecastData);
      setHourlyForecast(hourlyData);
      setAirQuality(airQualityData);
      setLocation({ lat, lon });
      setLocationName(locationData?.displayName || weatherData.name);
      setLastFetchTime(Date.now());

      // Check for weather changes and send notifications
      if (notificationsEnabled) {
        const changes = notificationService.checkWeatherChange(weatherData, locationData?.displayName || weatherData.name);
        notificationService.checkLocationChange({ lat, lon }, weatherData);
        
        // Show toast for significant changes
        if (changes.hasChanges) {
          const highSeverityChanges = changes.changes.filter(c => c.severity === 'high');
          if (highSeverityChanges.length > 0) {
            toast.error(highSeverityChanges[0].message, {
              icon: '⚠️',
              duration: 5000,
            });
          }
        }
      }

      setLoading(false);
      toast.success('Weather data updated!', { duration: 2000 });
    } catch (err) {
      const errorMessage = err.message || 'Failed to fetch weather data. Please try again.';
      setError(errorMessage);
      setLoading(false);
      toast.error(errorMessage);
    }
  }, [units, notificationsEnabled, setLoading, clearError, setCurrentWeather, setForecast, setHourlyForecast, setAirQuality, setLocation, setLocationName, setLastFetchTime, setError]);

  // Fetch weather by city search
  const handleCitySearch = async (latOrCity, lon, cityName) => {
    // If lat and lon are provided (from autocomplete)
    if (typeof latOrCity === 'number' && typeof lon === 'number') {
      await fetchWeatherData(latOrCity, lon, cityName);
    } else {
      // Search by city name
      try {
        setLoading(true);
        const weatherData = await weatherService.getWeatherByCity(latOrCity, units);
        const { lat, lon } = weatherData.coord;
        await fetchWeatherData(lat, lon);
      } catch (err) {
        const errorMessage = err.message || `City "${latOrCity}" not found.`;
        setError(errorMessage);
        setLoading(false);
        toast.error(errorMessage);
      }
    }
  };

  // Handle current location
  const handleUseCurrentLocation = () => {
    refreshLocation();
    toast.loading('Getting your location...', { duration: 1000 });
  };

  // Handle refresh
  const handleRefresh = async () => {
    if (!location) return;
    
    setIsRefreshing(true);
    await fetchWeatherData(location.lat, location.lon);
    setIsRefreshing(false);
  };

  // Initial load with geolocation
  useEffect(() => {
    if (geoLocation && !locationError) {
      fetchWeatherData(geoLocation.lat, geoLocation.lon);
    } else if (locationError && !currentWeather) {
      // Default to a major city if location is denied and no cached data
      toast.error('Location access denied. Showing default location.');
      handleCitySearch('London');
    }
  }, [geoLocation, locationError]); // eslint-disable-line react-hooks/exhaustive-deps

  // Auto-refresh weather
  useEffect(() => {
    if (!autoRefresh || !location) return;

    const interval = setInterval(() => {
      if (needsRefresh()) {
        fetchWeatherData(location.lat, location.lon);
      }
    }, refreshInterval * 60 * 1000);

    return () => clearInterval(interval);
  }, [autoRefresh, location, refreshInterval, needsRefresh, fetchWeatherData]);

  // Start notification monitoring
  useEffect(() => {
    if (notificationsEnabled && location) {
      notificationService.startMonitoring(
        () => fetchWeatherData(location.lat, location.lon),
        refreshInterval
      );
    } else {
      notificationService.stopMonitoring();
    }

    return () => notificationService.stopMonitoring();
  }, [notificationsEnabled, location, refreshInterval, fetchWeatherData]);

  // Request notification permission on first enable
  useEffect(() => {
    if (notificationsEnabled) {
      notificationService.requestPermission().then(granted => {
        if (granted) {
          notificationService.sendWelcomeNotification();
        }
      });
    }
  }, [notificationsEnabled]);

  // Memoize background class
  const backgroundClass = useMemo(() => {
    return currentWeather ? getBackgroundClass(currentWeather.weather[0].main) : 'gradient-blue';
  }, [currentWeather]);

  // Memoize temperature unit
  const isCelsius = units === 'metric';

  return (
    <div className={`min-h-screen ${backgroundClass} transition-all duration-1000 py-8 px-4`}>
      <Toaster
        position="top-right"
        toastOptions={{
          className: 'dark:bg-gray-800 dark:text-white',
          style: {
            background: theme === 'dark' ? '#1f2937' : '#fff',
            color: theme === 'dark' ? '#fff' : '#000',
          },
        }}
      />

      <div className="container mx-auto">
        <Header
          notificationsEnabled={notificationsEnabled}
          onToggleNotifications={() => {}}
          isCelsius={isCelsius}
          onToggleUnit={() => {}}
          onRefresh={handleRefresh}
          isRefreshing={isRefreshing}
        />

        {/* Settings Button */}
        <div className="fixed top-6 right-6 z-30">
          <motion.button
            whileHover={{ scale: 1.05, rotate: 90 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowSettings(true)}
            className="p-4 bg-white/20 backdrop-blur-md rounded-full border-2 border-white/30 hover:bg-white/30 transition-all duration-300 shadow-lg"
            aria-label="Open settings"
          >
            <Settings className="w-6 h-6 text-white" />
          </motion.button>
        </div>

        <SearchBar
          onSearch={handleCitySearch}
          onUseCurrentLocation={handleUseCurrentLocation}
          loading={loading}
        />

        <AnimatePresence mode="wait">
          {loading && !currentWeather ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <LoadingSpinner />
            </motion.div>
          ) : error && !currentWeather ? (
            <motion.div
              key="error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <ErrorMessage message={error} onRetry={handleRefresh} />
            </motion.div>
          ) : currentWeather ? (
            <motion.div
              key="content"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <WeatherCard weather={currentWeather} isCelsius={isCelsius} />
              {hourlyForecast && <HourlyForecast forecast={hourlyForecast} isCelsius={isCelsius} />}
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
          {locationName && (
            <p className="text-xs mt-2">
              Showing weather for: {locationName}
            </p>
          )}
        </motion.footer>
      </div>

      {/* Settings Panel */}
      <SettingsPanel isOpen={showSettings} onClose={() => setShowSettings(false)} />
    </div>
  );
}

export default App;
