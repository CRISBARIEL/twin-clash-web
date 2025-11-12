
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import { ArrowLeft, Play, Star, Lock, Trophy } from 'lucide-react';

const WORLDS_DATA = {
  animals: {
    name: 'Animales',
    emoji: '🦁',
    color: 'from-orange-400 to-red-500',
    bgColor: 'bg-orange-100',
    bgGradient: 'from-orange-600 via-red-600 to-yellow-600'
  },
  fruits: {
    name: 'Frutas',
    emoji: '🍎',
    color: 'from-green-400 to-emerald-500',
    bgColor: 'bg-green-100',
    bgGradient: 'from-green-600 via-emerald-600 to-lime-600'
  },
  sports: {
    name: 'Deportes',
    emoji: '⚽',
    color: 'from-blue-400 to-cyan-500',
    bgColor: 'bg-blue-100',
    bgGradient: 'from-blue-600 via-cyan-600 to-sky-600'
  },
  vehicles: {
    name: 'Vehículos',
    emoji: '🚗',
    color: 'from-purple-400 to-pink-500',
    bgColor: 'bg-purple-100',
    bgGradient: 'from-purple-600 via-pink-600 to-fuchsia-600'
  },
  nature: {
    name: 'Naturaleza',
    emoji: '🌸',
    color: 'from-pink-400 to-rose-500',
    bgColor: 'bg-pink-100',
    bgGradient: 'from-pink-600 via-rose-600 to-red-600'
  },
  space: {
    name: 'Espacio',
    emoji: '🚀',
    color: 'from-indigo-400 to-purple-500',
    bgColor: 'bg-indigo-100',
    bgGradient: 'from-indigo-600 via-purple-600 to-violet-600'
  },
  ocean: {
    name: 'Océano',
    emoji: '🐠',
    color: 'from-cyan-400 to-blue-500',
    bgColor: 'bg-cyan-100',
    bgGradient: 'from-cyan-600 via-blue-600 to-teal-600'
  },
  food: {
    name: 'Comida',
    emoji: '🍕',
    color: 'from-yellow-400 to-orange-500',
    bgColor: 'bg-yellow-100',
    bgGradient: 'from-yellow-600 via-orange-600 to-amber-600'
  },
  music: {
    name: 'Música',
    emoji: '🎵',
    color: 'from-rose-400 to-pink-500',
    bgColor: 'bg-rose-100',
    bgGradient: 'from-rose-600 via-pink-600 to-fuchsia-600'
  },
  scifi: {
    name: 'Ciencia Ficción',
    emoji: '🤖',
    color: 'from-slate-400 to-cyan-500',
    bgColor: 'bg-slate-100',
    bgGradient: 'from-slate-600 via-cyan-600 to-blue-600'
  }
};

const LEVELS = [
  { number: 1, pairs: 4, name: 'Principiante', cards: 8 },
  { number: 2, pairs: 6, name: 'Fácil', cards: 12 },
  { number: 3, pairs: 8, name: 'Intermedio', cards: 16 },
  { number: 4, pairs: 10, name: 'Avanzado', cards: 20 },
  { number: 5, pairs: 12, name: 'Experto', cards: 24 }
];

export default function WorldLevels() {
  const navigate = useNavigate();
  const urlParams = new URLSearchParams(window.location.search);
  const worldId = urlParams.get('world') || 'animals';
  const world = WORLDS_DATA[worldId];
  
  const [progress, setProgress] = useState({});

  useEffect(() => {
    const savedProgress = localStorage.getItem('memoryGameProgress');
    if (savedProgress) {
      const parsed = JSON.parse(savedProgress);
      setProgress(parsed[worldId] || {});
    }
  }, [worldId]);

  const isLevelUnlocked = (levelNumber) => {
    if (levelNumber === 1) return true;
    return progress[levelNumber - 1]?.completed;
  };

  const getLevelStars = (levelNumber) => {
    return progress[levelNumber]?.stars || 0;
  };

  return (
    <div className={`min-h-screen relative overflow-hidden bg-gradient-to-br ${world.bgGradient}`}>
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-0 left-0 w-72 h-72 bg-white rounded-full mix-blend-overlay filter blur-3xl opacity-10 animate-blob"></div>
        <div className="absolute bottom-0 right-0 w-72 h-72 bg-white rounded-full mix-blend-overlay filter blur-3xl opacity-10 animate-blob animation-delay-2000"></div>
      </div>

      <div className="relative z-10 p-4 md:p-6 lg:p-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-6 md:mb-8">
            <Button
              variant="ghost"
              onClick={() => navigate(createPageUrl('Home'))}
              className="mb-4 text-white hover:bg-white/20"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Volver
            </Button>
            
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center"
            >
              <div className="text-6xl md:text-8xl mb-4">{world.emoji}</div>
              <h1 className="text-4xl md:text-5xl font-bold mb-2 text-white drop-shadow-lg">
                {world.name}
              </h1>
              <p className="text-white/90 text-sm md:text-base">Elige un nivel para comenzar</p>
            </motion.div>
          </div>

          {/* Levels */}
          <div className="space-y-3 md:space-y-4">
            {LEVELS.map((level, index) => {
              const unlocked = isLevelUnlocked(level.number);
              const stars = getLevelStars(level.number);
              const completed = progress[level.number]?.completed;

              return (
                <motion.div
                  key={level.number}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className={`p-4 md:p-6 ${unlocked ? 'hover:shadow-2xl cursor-pointer bg-white/95' : 'opacity-60 bg-white/70'} backdrop-blur transition-all`}>
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                      <div className="flex items-center gap-3 md:gap-6 flex-1">
                        <div className={`w-12 h-12 md:w-16 md:h-16 rounded-full bg-gradient-to-br ${world.color} flex items-center justify-center text-white text-lg md:text-2xl font-bold relative shrink-0`}>
                          {unlocked ? level.number : <Lock className="w-5 h-5 md:w-6 md:h-6" />}
                          {completed && (
                            <div className="absolute -top-2 -right-2 bg-yellow-400 rounded-full p-1">
                              <Trophy className="w-3 h-3 md:w-4 md:h-4 text-white" />
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-lg md:text-2xl font-bold text-gray-800 mb-1">
                            Nivel {level.number} - {level.name}
                          </h3>
                          <p className="text-xs md:text-sm text-gray-500">{level.cards} cartas • 50 segundos</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3 md:gap-4 w-full sm:w-auto justify-between sm:justify-end">
                        {unlocked && (
                          <>
                            <div className="flex gap-1">
                              {[1, 2, 3].map(starNum => (
                                <Star
                                  key={starNum}
                                  className={`w-5 h-5 md:w-6 md:h-6 ${
                                    starNum <= stars
                                      ? 'fill-yellow-400 text-yellow-400'
                                      : 'text-gray-300'
                                  }`}
                                />
                              ))}
                            </div>
                            <Button
                              className={`bg-gradient-to-r ${world.color} hover:opacity-90 text-sm md:text-base`}
                              onClick={() => navigate(createPageUrl('Game') + `?world=${worldId}&level=${level.number}`)}
                            >
                              <Play className="w-4 h-4 mr-2" />
                              Jugar
                            </Button>
                          </>
                        )}
                        {!unlocked && (
                          <Badge variant="secondary" className="text-gray-500">
                            Bloqueado
                          </Badge>
                        )}
                      </div>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes blob {
          0%, 100% { transform: translate(0, 0) scale(1); }
          25% { transform: translate(20px, -20px) scale(1.1); }
          50% { transform: translate(-20px, 20px) scale(0.9); }
          75% { transform: translate(20px, 20px) scale(1.05); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
      `}</style>
    </div>
  );
}
