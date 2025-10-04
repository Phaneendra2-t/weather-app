import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sun, Moon, Bell, BellOff, RefreshCw, Thermometer } from 'lucide-react';
import useWeatherStore from '../store/weatherStore';

const SettingsPanel = ({ isOpen, onClose }) => {
  const {
    theme,
    units,
    notificationsEnabled,
    autoRefresh,
    refreshInterval,
    toggleTheme,
    toggleUnits,
    setNotificationsEnabled,
    setAutoRefresh,
    setRefreshInterval,
  } = useWeatherStore();

  const handleNotificationToggle = async () => {
    if (!notificationsEnabled) {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        setNotificationsEnabled(true);
      }
    } else {
      setNotificationsEnabled(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
          />

          {/* Settings Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-white dark:bg-gray-900 shadow-2xl z-50 overflow-y-auto"
          >
            <div className="p-6">
              {/* Header */}
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                  Settings
                </h2>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors"
                  aria-label="Close settings"
                >
                  <X className="w-6 h-6 text-gray-600 dark:text-gray-300" />
                </button>
              </div>

              {/* Settings Sections */}
              <div className="space-y-6">
                {/* Theme */}
                <SettingSection
                  title="Appearance"
                  icon={theme === 'light' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                >
                  <ToggleButton
                    label="Dark Mode"
                    checked={theme === 'dark'}
                    onChange={toggleTheme}
                    leftLabel="Light"
                    rightLabel="Dark"
                  />
                </SettingSection>

                {/* Temperature Units */}
                <SettingSection
                  title="Temperature Units"
                  icon={<Thermometer className="w-5 h-5" />}
                >
                  <ToggleButton
                    label="Temperature Unit"
                    checked={units === 'imperial'}
                    onChange={toggleUnits}
                    leftLabel="°C"
                    rightLabel="°F"
                  />
                </SettingSection>

                {/* Notifications */}
                <SettingSection
                  title="Notifications"
                  icon={notificationsEnabled ? <Bell className="w-5 h-5" /> : <BellOff className="w-5 h-5" />}
                >
                  <ToggleButton
                    label="Weather Alerts"
                    checked={notificationsEnabled}
                    onChange={handleNotificationToggle}
                    description="Get notified about significant weather changes"
                  />
                </SettingSection>

                {/* Auto Refresh */}
                <SettingSection
                  title="Auto Refresh"
                  icon={<RefreshCw className="w-5 h-5" />}
                >
                  <ToggleButton
                    label="Auto Refresh"
                    checked={autoRefresh}
                    onChange={() => setAutoRefresh(!autoRefresh)}
                    description="Automatically update weather data"
                  />

                  {autoRefresh && (
                    <div className="mt-4">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Refresh Interval: {refreshInterval} minutes
                      </label>
                      <input
                        type="range"
                        min="10"
                        max="60"
                        step="10"
                        value={refreshInterval}
                        onChange={(e) => setRefreshInterval(Number(e.target.value))}
                        className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                      />
                      <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
                        <span>10 min</span>
                        <span>60 min</span>
                      </div>
                    </div>
                  )}
                </SettingSection>

                {/* About */}
                <div className="pt-6 border-t border-gray-200 dark:border-gray-700">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    About
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                    Professional Weather App v2.0
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-500">
                    Powered by OpenWeatherMap API
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

// Setting Section Component
const SettingSection = ({ title, icon, children }) => (
  <div className="bg-gray-50 dark:bg-gray-800 rounded-2xl p-4">
    <div className="flex items-center gap-3 mb-4">
      <div className="text-gray-700 dark:text-gray-300">{icon}</div>
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
        {title}
      </h3>
    </div>
    {children}
  </div>
);

// Toggle Button Component
const ToggleButton = ({ label, checked, onChange, leftLabel, rightLabel, description }) => (
  <div>
    <div className="flex items-center justify-between">
      <div className="flex-1">
        {!leftLabel && (
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {label}
          </span>
        )}
        {description && (
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            {description}
          </p>
        )}
      </div>
      
      {leftLabel && rightLabel ? (
        <div className="flex items-center gap-3">
          <span className={`text-sm font-medium ${!checked ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500'}`}>
            {leftLabel}
          </span>
          <button
            onClick={onChange}
            className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors ${
              checked ? 'bg-blue-600' : 'bg-gray-300 dark:bg-gray-600'
            }`}
            role="switch"
            aria-checked={checked}
          >
            <span
              className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform ${
                checked ? 'translate-x-7' : 'translate-x-1'
              }`}
            />
          </button>
          <span className={`text-sm font-medium ${checked ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500'}`}>
            {rightLabel}
          </span>
        </div>
      ) : (
        <button
          onClick={onChange}
          className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors ${
            checked ? 'bg-blue-600' : 'bg-gray-300 dark:bg-gray-600'
          }`}
          role="switch"
          aria-checked={checked}
        >
          <span
            className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform ${
              checked ? 'translate-x-7' : 'translate-x-1'
            }`}
          />
        </button>
      )}
    </div>
  </div>
);

export default SettingsPanel;
