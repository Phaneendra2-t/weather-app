import React from 'react';
import { motion } from 'framer-motion';
import { 
  Droplets, 
  Wind, 
  Eye, 
  Gauge, 
  Sunrise, 
  Sunset,
  CloudRain,
  Thermometer
} from 'lucide-react';
import { getWeatherIcon, formatTime, getWindDirection } from '../utils/weatherUtils';

const WeatherCard = ({ weather, isCelsius }) => {
  if (!weather) return null;

  const temp = isCelsius 
    ? Math.round(weather.main.temp)
    : Math.round((weather.main.temp * 9/5) + 32);
  
  const feelsLike = isCelsius
    ? Math.round(weather.main.feels_like)
    : Math.round((weather.main.feels_like * 9/5) + 32);

  const weatherIcon = getWeatherIcon(weather.weather[0].main, weather.weather[0].id);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className="w-full max-w-4xl mx-auto"
    >
      {/* Main Weather Display */}
      <div className="bg-white/20 backdrop-blur-md rounded-3xl p-8 mb-6 border-2 border-white/30 shadow-2xl">
        <div className="text-center mb-6">
          <h2 className="text-4xl font-bold text-white mb-2">
            {weather.name}, {weather.sys.country}
          </h2>
          <p className="text-white/80 text-lg capitalize">
            {weather.weather[0].description}
          </p>
        </div>

        <div className="flex items-center justify-center mb-8">
          <div className="text-9xl mr-8">{weatherIcon}</div>
          <div>
            <div className="text-8xl font-bold text-white">
              {temp}°{isCelsius ? 'C' : 'F'}
            </div>
            <div className="text-2xl text-white/80 mt-2">
              Feels like {feelsLike}°{isCelsius ? 'C' : 'F'}
            </div>
          </div>
        </div>

        {/* Weather Details Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <WeatherDetail
            icon={<Droplets className="w-6 h-6" />}
            label="Humidity"
            value={`${weather.main.humidity}%`}
          />
          <WeatherDetail
            icon={<Wind className="w-6 h-6" />}
            label="Wind Speed"
            value={`${weather.wind.speed} m/s ${getWindDirection(weather.wind.deg)}`}
          />
          <WeatherDetail
            icon={<Eye className="w-6 h-6" />}
            label="Visibility"
            value={`${(weather.visibility / 1000).toFixed(1)} km`}
          />
          <WeatherDetail
            icon={<Gauge className="w-6 h-6" />}
            label="Pressure"
            value={`${weather.main.pressure} hPa`}
          />
        </div>
      </div>

      {/* Additional Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <InfoCard
          icon={<Sunrise className="w-8 h-8" />}
          title="Sunrise"
          value={formatTime(weather.sys.sunrise)}
        />
        <InfoCard
          icon={<Sunset className="w-8 h-8" />}
          title="Sunset"
          value={formatTime(weather.sys.sunset)}
        />
        <InfoCard
          icon={<Thermometer className="w-8 h-8" />}
          title="Min / Max"
          value={`${Math.round(weather.main.temp_min)}° / ${Math.round(weather.main.temp_max)}°`}
        />
      </div>
    </motion.div>
  );
};

const WeatherDetail = ({ icon, label, value }) => (
  <motion.div
    whileHover={{ scale: 1.05 }}
    className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 border border-white/20"
  >
    <div className="flex items-center gap-3 text-white">
      {icon}
      <div>
        <p className="text-sm text-white/70">{label}</p>
        <p className="text-lg font-semibold">{value}</p>
      </div>
    </div>
  </motion.div>
);

const InfoCard = ({ icon, title, value }) => (
  <motion.div
    whileHover={{ scale: 1.05 }}
    className="bg-white/20 backdrop-blur-md rounded-2xl p-6 border-2 border-white/30 text-center"
  >
    <div className="flex justify-center mb-3 text-white">
      {icon}
    </div>
    <p className="text-white/80 text-sm mb-1">{title}</p>
    <p className="text-white text-2xl font-bold">{value}</p>
  </motion.div>
);

export default WeatherCard;
