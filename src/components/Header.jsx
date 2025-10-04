import React from 'react';
import { motion } from 'framer-motion';
import { Bell, BellOff, RefreshCw } from 'lucide-react';

const Header = ({ 
  notificationsEnabled, 
  onToggleNotifications, 
  isCelsius, 
  onToggleUnit,
  onRefresh,
  isRefreshing 
}) => {
  return (
    <motion.header
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full max-w-4xl mx-auto mb-8"
    >
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-2">
            Weather App
          </h1>
          <p className="text-white/80 text-lg">
            Real-time weather updates at your fingertips
          </p>
        </div>

        <div className="flex gap-3">
          {/* Temperature Unit Toggle */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onToggleUnit}
            className="px-6 py-3 bg-white/20 backdrop-blur-md rounded-xl border-2 border-white/30 text-white font-bold text-lg hover:bg-white/30 transition-all duration-300"
          >
            °{isCelsius ? 'C' : 'F'}
          </motion.button>

          {/* Refresh Button */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onRefresh}
            disabled={isRefreshing}
            className="p-3 bg-white/20 backdrop-blur-md rounded-xl border-2 border-white/30 text-white hover:bg-white/30 transition-all duration-300 disabled:opacity-50"
            title="Refresh weather data"
          >
            <motion.div
              animate={isRefreshing ? { rotate: 360 } : {}}
              transition={isRefreshing ? { duration: 1, repeat: Infinity, ease: "linear" } : {}}
            >
              <RefreshCw className="w-6 h-6" />
            </motion.div>
          </motion.button>

          {/* Notification Toggle */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onToggleNotifications}
            className={`p-3 backdrop-blur-md rounded-xl border-2 transition-all duration-300 ${
              notificationsEnabled
                ? 'bg-green-500/30 border-green-400/50 hover:bg-green-500/40'
                : 'bg-white/20 border-white/30 hover:bg-white/30'
            }`}
            title={notificationsEnabled ? 'Notifications enabled' : 'Notifications disabled'}
          >
            {notificationsEnabled ? (
              <Bell className="w-6 h-6 text-white" />
            ) : (
              <BellOff className="w-6 h-6 text-white" />
            )}
          </motion.button>
        </div>
      </div>
    </motion.header>
  );
};

export default Header;
