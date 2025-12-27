import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Truck } from 'lucide-react';

interface SplashScreenProps {
  onComplete: () => void;
  minDuration?: number;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete, minDuration = 2000 }) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(onComplete, 500); // Wait for exit animation
    }, minDuration);

    return () => clearTimeout(timer);
  }, [minDuration, onComplete]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-gradient-to-br from-primary via-primary to-primary/90"
        >
          {/* Background texture - subtle checker plate pattern */}
          <div 
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
            }}
          />

          {/* Headlight beams animation */}
          <motion.div
            initial={{ opacity: 0, x: -100 }}
            animate={{ opacity: [0, 0.3, 0], x: 200 }}
            transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 0.5 }}
            className="absolute top-1/3 left-0 w-96 h-32 bg-gradient-to-r from-transparent via-white to-transparent blur-xl"
            style={{ transform: 'rotate(-10deg)' }}
          />
          <motion.div
            initial={{ opacity: 0, x: -100 }}
            animate={{ opacity: [0, 0.3, 0], x: 200 }}
            transition={{ duration: 1.5, delay: 0.2, repeat: Infinity, repeatDelay: 0.5 }}
            className="absolute top-1/2 left-0 w-96 h-32 bg-gradient-to-r from-transparent via-white to-transparent blur-xl"
            style={{ transform: 'rotate(10deg)' }}
          />

          {/* Logo Container */}
          <div className="relative">
            {/* Glow effect */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 0.2 }}
              transition={{ duration: 0.8 }}
              className="absolute inset-0 -m-8 bg-warning rounded-full blur-3xl"
            />

            {/* Icon */}
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ 
                type: 'spring', 
                stiffness: 200, 
                damping: 15,
                delay: 0.2 
              }}
              className="relative h-24 w-24 rounded-2xl bg-primary-foreground/10 backdrop-blur-xl flex items-center justify-center border border-primary-foreground/20"
            >
              <Truck className="h-14 w-14 text-primary-foreground" />
              
              {/* Pin indicator */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.6, type: 'spring' }}
                className="absolute -top-1 -right-1 h-6 w-6 rounded-full bg-warning flex items-center justify-center"
              >
                <div className="h-2 w-2 rounded-full bg-warning-foreground" />
              </motion.div>
            </motion.div>
          </div>

          {/* Brand Name */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mt-8 text-center"
          >
            <h1 className="text-4xl font-black text-primary-foreground tracking-tight">
              ROTA <span className="text-warning">GIGANTE</span>
            </h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="mt-2 text-primary-foreground/70 text-sm"
            >
              Navegação inteligente para caminhoneiros
            </motion.p>
          </motion.div>

          {/* Loading indicator */}
          <motion.div
            initial={{ opacity: 0, width: 0 }}
            animate={{ opacity: 1, width: 120 }}
            transition={{ delay: 1 }}
            className="mt-12"
          >
            <div className="h-1 bg-primary-foreground/20 rounded-full overflow-hidden">
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '100%' }}
                transition={{ 
                  duration: 1, 
                  repeat: Infinity, 
                  ease: 'linear' 
                }}
                className="h-full w-1/2 bg-warning rounded-full"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default SplashScreen;
