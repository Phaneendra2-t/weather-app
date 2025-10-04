import React from 'react';
import { motion } from 'framer-motion';
import { Cloud, CloudRain, Sun } from 'lucide-react';

const LoadingSpinner = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px]">
      <motion.div
        animate={{
          rotate: 360,
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: "linear"
        }}
        className="relative w-24 h-24 mb-6"
      >
        <Cloud className="w-24 h-24 text-white absolute" />
        <Sun className="w-12 h-12 text-yellow-300 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
      </motion.div>
      
      <motion.p
        animate={{
          opacity: [0.5, 1, 0.5],
        }}
        transition={{
          duration: 1.5,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        className="text-white text-xl font-semibold"
      >
        Loading weather data...
      </motion.p>
    </div>
  );
};

export default LoadingSpinner;
