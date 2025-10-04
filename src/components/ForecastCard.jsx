import React from 'react';
import { motion } from 'framer-motion';
import { getWeatherIcon, formatDate, formatTime } from '../utils/weatherUtils';

const ForecastCard = ({ forecast, isCelsius }) => {
  if (!forecast || !forecast.list) return null;

  // Group forecast by day and take one entry per day (around noon)
  const dailyForecasts = forecast.list.filter((item, index) => index % 8 === 0).slice(0, 5);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="w-full max-w-4xl mx-auto mt-6"
    >
      <h3 className="text-2xl font-bold text-white mb-4 text-center">
        5-Day Forecast
      </h3>
      
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {dailyForecasts.map((day, index) => {
          const temp = isCelsius
            ? Math.round(day.main.temp)
            : Math.round((day.main.temp * 9/5) + 32);
          
          const weatherIcon = getWeatherIcon(day.weather[0].main, day.weather[0].id);

          return (
            <motion.div
              key={index}
              whileHover={{ scale: 1.05, y: -5 }}
              className="bg-white/20 backdrop-blur-md rounded-2xl p-4 border-2 border-white/30 text-center"
            >
              <p className="text-white font-semibold mb-2">
                {formatDate(day.dt)}
              </p>
              <div className="text-5xl my-3">{weatherIcon}</div>
              <p className="text-3xl font-bold text-white mb-1">
                {temp}°
              </p>
              <p className="text-white/80 text-sm capitalize">
                {day.weather[0].description}
              </p>
              <p className="text-white/60 text-xs mt-2">
                {formatTime(day.dt)}
              </p>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
};

export default ForecastCard;
