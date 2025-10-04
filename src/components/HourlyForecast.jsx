import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getWeatherIcon, formatTime } from '../utils/weatherUtils';

const HourlyForecast = ({ forecast, isCelsius }) => {
  const scrollRef = useRef(null);

  if (!forecast || !forecast.list || forecast.list.length === 0) return null;

  const scroll = (direction) => {
    if (scrollRef.current) {
      const scrollAmount = 300;
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="w-full max-w-4xl mx-auto mt-6"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-2xl font-bold text-white">Hourly Forecast</h3>
        <div className="flex gap-2">
          <button
            onClick={() => scroll('left')}
            className="p-2 bg-white/20 backdrop-blur-md rounded-xl border border-white/30 hover:bg-white/30 transition-all duration-300"
            aria-label="Scroll left"
          >
            <ChevronLeft className="w-5 h-5 text-white" />
          </button>
          <button
            onClick={() => scroll('right')}
            className="p-2 bg-white/20 backdrop-blur-md rounded-xl border border-white/30 hover:bg-white/30 transition-all duration-300"
            aria-label="Scroll right"
          >
            <ChevronRight className="w-5 h-5 text-white" />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-4 overflow-x-auto scrollbar-hide pb-4 scroll-smooth"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {forecast.list.map((hour, index) => {
          const temp = isCelsius
            ? Math.round(hour.main.temp)
            : Math.round((hour.main.temp * 9/5) + 32);
          
          const weatherIcon = getWeatherIcon(hour.weather[0].main, hour.weather[0].id);
          const time = formatTime(hour.dt);
          const precipitation = hour.pop ? Math.round(hour.pop * 100) : 0;

          return (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ scale: 1.05, y: -5 }}
              className="flex-shrink-0 w-32 bg-white/20 backdrop-blur-md rounded-2xl p-4 border-2 border-white/30 text-center"
            >
              <p className="text-white font-semibold mb-2">{time}</p>
              <div className="text-4xl my-3">{weatherIcon}</div>
              <p className="text-2xl font-bold text-white mb-1">
                {temp}°
              </p>
              <p className="text-white/80 text-sm capitalize mb-2">
                {hour.weather[0].description}
              </p>
              {precipitation > 0 && (
                <div className="flex items-center justify-center gap-1 text-blue-200 text-xs">
                  <span>💧</span>
                  <span>{precipitation}%</span>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      <style jsx>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
      `}</style>
    </motion.div>
  );
};

export default HourlyForecast;
