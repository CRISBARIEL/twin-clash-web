import React from 'react';
import { motion } from 'framer-motion';
import { Card } from '@/components/ui/card';

export default function GameCard({ card, index, isFlipped, onClick, delay, worldColor }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay }}
      whileHover={{ scale: isFlipped ? 1 : 1.05 }}
      whileTap={{ scale: 0.95 }}
      className="w-full"
    >
      <Card
        className={`aspect-square cursor-pointer relative transition-all duration-300 ${
          card.matched ? 'opacity-40' : ''
        } overflow-hidden shadow-lg hover:shadow-2xl`}
        onClick={onClick}
      >
        <div className="absolute inset-0 flex items-center justify-center p-1">
          <motion.div
            initial={false}
            animate={{ rotateY: isFlipped ? 180 : 0 }}
            transition={{ duration: 0.4 }}
            style={{ transformStyle: 'preserve-3d' }}
            className="w-full h-full"
          >
            {/* Front (Hidden) */}
            <div
              className={`absolute inset-0 flex items-center justify-center bg-gradient-to-br ${worldColor} rounded-lg shadow-inner`}
              style={{
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden'
              }}
            >
              <div className="text-white text-2xl md:text-4xl lg:text-5xl font-bold drop-shadow-lg">?</div>
            </div>

            {/* Back (Card Symbol) */}
            <div
              className="absolute inset-0 flex items-center justify-center bg-white rounded-lg shadow-2xl border-2 border-gray-100"
              style={{
                backfaceVisibility: 'hidden',
                WebkitBackfaceVisibility: 'hidden',
                transform: 'rotateY(180deg)'
              }}
            >
              <div className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl">{card.symbol}</div>
            </div>
          </motion.div>
        </div>
      </Card>
    </motion.div>
  );
}