import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Trophy, X, Coins } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AchievementNotification({ achievement, onClose }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 5000);
    return () => clearTimeout(timer);
  }, [onClose]);

  if (!achievement) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -100, scale: 0.8 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -100, scale: 0.8 }}
        className="fixed top-4 left-4 right-4 mx-auto z-50 max-w-md"
      >
        <Card className="p-4 md:p-6 bg-gradient-to-br from-yellow-400 to-orange-500 shadow-2xl border-4 border-yellow-300">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <motion.div
                animate={{ 
                  rotate: [0, -10, 10, -10, 10, 0],
                  scale: [1, 1.2, 1]
                }}
                transition={{ duration: 0.6 }}
                className="text-4xl md:text-5xl shrink-0"
              >
                {achievement.icon}
              </motion.div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <Trophy className="w-4 h-4 md:w-5 md:h-5 text-white shrink-0" />
                  <h3 className="text-sm md:text-lg font-bold text-white">¡Logro Desbloqueado!</h3>
                </div>
                <p className="font-bold text-white text-base md:text-xl mb-1 truncate">{achievement.name}</p>
                <p className="text-white/90 text-xs md:text-sm mb-2 line-clamp-2">{achievement.description}</p>
                <div className="flex items-center gap-1 bg-white/20 rounded-full px-3 py-1 w-fit">
                  <Coins className="w-3 h-3 md:w-4 md:h-4 text-white" />
                  <span className="text-white font-bold text-xs md:text-sm">+{achievement.reward}</span>
                </div>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="text-white hover:bg-white/20 shrink-0 h-8 w-8"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </Card>
      </motion.div>
    </AnimatePresence>
  );
}