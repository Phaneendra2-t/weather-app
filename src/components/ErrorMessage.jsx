import React from 'react';
import { motion } from 'framer-motion';
import { AlertCircle } from 'lucide-react';

const ErrorMessage = ({ message, onRetry }) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col items-center justify-center min-h-[400px] text-center px-4"
    >
      <motion.div
        animate={{
          scale: [1, 1.1, 1],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      >
        <AlertCircle className="w-20 h-20 text-red-300 mb-4" />
      </motion.div>
      
      <h3 className="text-2xl font-bold text-white mb-2">Oops!</h3>
      <p className="text-white/80 text-lg mb-6 max-w-md">
        {message || 'Something went wrong while fetching weather data.'}
      </p>
      
      {onRetry && (
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onRetry}
          className="px-8 py-3 bg-white/20 backdrop-blur-md rounded-xl border-2 border-white/30 text-white font-semibold hover:bg-white/30 transition-all duration-300"
        >
          Try Again
        </motion.button>
      )}
    </motion.div>
  );
};

export default ErrorMessage;
