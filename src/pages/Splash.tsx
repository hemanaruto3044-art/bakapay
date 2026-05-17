import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';

export default function Splash() {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate('/login');
    }, 3000);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f0f9f4] to-[#dcfce7] flex flex-col items-center justify-center p-6 text-center">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="w-40 h-40 bg-white rounded-full shadow-xl flex items-center justify-center mb-8"
        id="splash_logo_container"
      >
        <img 
          src="https://i.ibb.co/LX63Kydz/file-00000000089071fab5d14781f8b43673.png" 
          alt="bakapay logo" 
          className="w-full h-full object-contain p-4"
        />
      </motion.div>
      
      <motion.p
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.5, duration: 0.8 }}
        className="font-bold text-xs tracking-[0.2em] uppercase leading-relaxed max-w-[280px]"
        id="splash_tagline"
      >
        <span className="text-gray-600">Give Convenience and</span> 
        <span className="text-[#2ecc71] block mt-1">Value to all its customers</span>
      </motion.p>
    </div>
  );
}
