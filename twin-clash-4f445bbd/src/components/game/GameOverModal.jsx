import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Star, Trophy, RotateCcw, ArrowRight, Home } from 'lucide-react';

export default function GameOverModal({
  isOpen,
  won,
  stars,
  timeLeft,
  moves,
  worldId,
  levelNumber,
  onRestart,
  onNextLevel,
  onBackToLevels
}) {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/70 backdrop-blur-md flex items-center justify-center z-50 p-4"
      >
        <motion.div
          initial={{ scale: 0.8, y: 50 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.8, y: 50 }}
          className="w-full max-w-md mx-auto"
        >
          <Card className="p-6 md:p-8 bg-white/95 backdrop-blur shadow-2xl overflow-hidden">
            <div className="text-center">
              {/* Icon */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: 'spring' }}
                className="mb-6"
              >
                {won ? (
                  <div className="w-20 h-20 md:w-24 md:h-24 mx-auto bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center shadow-2xl">
                    <Trophy className="w-10 h-10 md:w-12 md:h-12 text-white" />
                  </div>
                ) : (
                  <div className="text-5xl md:text-6xl mb-4">😢</div>
                )}
              </motion.div>

              {/* Title */}
              <h2 className="text-2xl md:text-4xl font-bold mb-4">
                {won ? '¡Felicitaciones!' : '¡Tiempo agotado!'}
              </h2>

              {/* Stars */}
              {won && (
                <div className="flex justify-center gap-2 mb-6">
                  {[1, 2, 3].map((starNum) => (
                    <motion.div
                      key={starNum}
                      initial={{ scale: 0, rotate: -180 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ delay: 0.3 + starNum * 0.1, type: 'spring' }}
                    >
                      <Star
                        className={`w-8 h-8 md:w-12 md:h-12 ${
                          starNum <= stars
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'text-gray-300'
                        }`}
                      />
                    </motion.div>
                  ))}
                </div>
              )}

              {/* Stats */}
              <div className="space-y-3 mb-8 bg-gradient-to-br from-gray-50 to-gray-100 p-4 rounded-xl">
                {won && (
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600 text-sm md:text-base">Tiempo restante:</span>
                    <span className="font-bold text-green-600 text-base md:text-xl">{timeLeft}s</span>
                  </div>
                )}
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 text-sm md:text-base">Movimientos:</span>
                  <span className="font-bold text-purple-600 text-base md:text-xl">{moves}</span>
                </div>
              </div>

              {/* Buttons */}
              <div className="space-y-3">
                <Button
                  onClick={onRestart}
                  variant="outline"
                  className="w-full gap-2 h-11 md:h-12 text-sm md:text-base"
                >
                  <RotateCcw className="w-4 h-4 md:w-5 md:h-5" />
                  Intentar de nuevo
                </Button>

                {won && levelNumber < 5 && (
                  <Button
                    onClick={onNextLevel}
                    className="w-full gap-2 h-11 md:h-12 text-sm md:text-base bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90 shadow-lg"
                  >
                    Siguiente nivel
                    <ArrowRight className="w-4 h-4 md:w-5 md:h-5" />
                  </Button>
                )}

                <Button
                  onClick={onBackToLevels}
                  variant="ghost"
                  className="w-full gap-2 h-11 md:h-12 text-sm md:text-base"
                >
                  <Home className="w-4 h-4" />
                  Volver a niveles
                </Button>
              </div>
            </div>
          </Card>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}