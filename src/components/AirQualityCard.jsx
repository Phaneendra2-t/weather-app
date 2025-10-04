import React from 'react';
import { motion } from 'framer-motion';
import { Wind } from 'lucide-react';
import { getAirQualityLevel } from '../utils/weatherUtils';

const AirQualityCard = ({ airQuality }) => {
  if (!airQuality || !airQuality.list || !airQuality.list[0]) return null;

  const aqi = airQuality.list[0].main.aqi;
  const { level, color, bgColor } = getAirQualityLevel(aqi);
  const components = airQuality.list[0].components;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      className="w-full max-w-4xl mx-auto mt-6"
    >
      <div className="bg-white/20 backdrop-blur-md rounded-3xl p-6 border-2 border-white/30">
        <div className="flex items-center gap-3 mb-4">
          <Wind className="w-8 h-8 text-white" />
          <h3 className="text-2xl font-bold text-white">Air Quality</h3>
        </div>

        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-white/80 mb-2">Air Quality Index</p>
            <div className={`inline-block px-6 py-3 rounded-xl ${bgColor}`}>
              <span className={`text-2xl font-bold ${color}`}>{level}</span>
            </div>
          </div>
          <div className="text-6xl font-bold text-white/30">{aqi}</div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <PollutantCard label="CO" value={components.co.toFixed(2)} unit="μg/m³" />
          <PollutantCard label="NO₂" value={components.no2.toFixed(2)} unit="μg/m³" />
          <PollutantCard label="O₃" value={components.o3.toFixed(2)} unit="μg/m³" />
          <PollutantCard label="PM2.5" value={components.pm2_5.toFixed(2)} unit="μg/m³" />
        </div>
      </div>
    </motion.div>
  );
};

const PollutantCard = ({ label, value, unit }) => (
  <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/20">
    <p className="text-white/70 text-sm mb-1">{label}</p>
    <p className="text-white font-bold text-lg">{value}</p>
    <p className="text-white/60 text-xs">{unit}</p>
  </div>
);

export default AirQualityCard;
