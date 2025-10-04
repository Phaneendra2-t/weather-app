import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useWeatherStore = create(
  persist(
    (set, get) => ({
      // Weather data
      currentWeather: null,
      forecast: null,
      hourlyForecast: null,
      airQuality: null,
      
      // Location
      location: null,
      locationName: '',
      
      // UI State
      loading: false,
      error: null,
      
      // Settings
      units: 'metric', // 'metric' or 'imperial'
      theme: 'light', // 'light' or 'dark'
      notificationsEnabled: false,
      autoRefresh: true,
      refreshInterval: 30, // minutes
      
      // Previous state for change detection
      previousWeather: null,
      lastFetchTime: null,
      
      // Actions
      setCurrentWeather: (weather) => set({ currentWeather: weather }),
      setForecast: (forecast) => set({ forecast }),
      setHourlyForecast: (hourlyForecast) => set({ hourlyForecast }),
      setAirQuality: (airQuality) => set({ airQuality }),
      setLocation: (location) => set({ location }),
      setLocationName: (locationName) => set({ locationName }),
      setLoading: (loading) => set({ loading }),
      setError: (error) => set({ error }),
      
      // Settings actions
      toggleUnits: () => set((state) => ({
        units: state.units === 'metric' ? 'imperial' : 'metric'
      })),
      toggleTheme: () => set((state) => ({
        theme: state.theme === 'light' ? 'dark' : 'light'
      })),
      setNotificationsEnabled: (enabled) => set({ notificationsEnabled: enabled }),
      setAutoRefresh: (enabled) => set({ autoRefresh: enabled }),
      setRefreshInterval: (interval) => set({ refreshInterval: interval }),
      
      // Weather change tracking
      updatePreviousWeather: () => set((state) => ({
        previousWeather: state.currentWeather
      })),
      setLastFetchTime: (time) => set({ lastFetchTime: time }),
      
      // Check if data needs refresh
      needsRefresh: () => {
        const state = get();
        if (!state.lastFetchTime) return true;
        const now = Date.now();
        const elapsed = (now - state.lastFetchTime) / 1000 / 60; // minutes
        return elapsed >= state.refreshInterval;
      },
      
      // Reset error
      clearError: () => set({ error: null }),
      
      // Clear all data
      clearWeatherData: () => set({
        currentWeather: null,
        forecast: null,
        hourlyForecast: null,
        airQuality: null,
        previousWeather: null,
        lastFetchTime: null,
        error: null,
      }),
    }),
    {
      name: 'weather-storage',
      partialize: (state) => ({
        units: state.units,
        theme: state.theme,
        notificationsEnabled: state.notificationsEnabled,
        autoRefresh: state.autoRefresh,
        refreshInterval: state.refreshInterval,
        location: state.location,
        locationName: state.locationName,
        currentWeather: state.currentWeather,
        forecast: state.forecast,
        lastFetchTime: state.lastFetchTime,
      }),
    }
  )
);

export default useWeatherStore;
