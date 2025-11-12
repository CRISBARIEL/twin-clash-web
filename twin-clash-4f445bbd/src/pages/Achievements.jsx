
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import { ArrowLeft, Trophy, Lock, Star, Zap, Target, Award, Crown, Flame, Coins } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

const ACHIEVEMENTS = [
  {
    id: 'first_steps',
    name: 'Primeros Pasos',
    description: 'Completa tu primer nivel',
    icon: '🎯',
    color: 'from-blue-400 to-cyan-500',
    requirement: { type: 'levels_completed', count: 1 },
    reward: 10
  },
  {
    id: 'speed_master',
    name: 'Maestro de la Velocidad',
    description: 'Completa un nivel sin perder ni un segundo',
    icon: '⚡',
    color: 'from-yellow-400 to-orange-500',
    requirement: { type: 'perfect_time', count: 1 },
    reward: 50
  },
  {
    id: 'brain_power',
    name: 'Cerebrito',
    description: 'Completa 10 niveles con 3 estrellas',
    icon: '🧠',
    color: 'from-purple-400 to-pink-500',
    requirement: { type: 'three_stars', count: 10 },
    reward: 100
  },
  {
    id: 'animals_collector',
    name: 'Coleccionista de Animales',
    description: 'Completa todos los niveles del mundo Animales',
    icon: '🦁',
    color: 'from-orange-400 to-red-500',
    requirement: { type: 'world_complete', world: 'animals' },
    reward: 50
  },
  {
    id: 'fruits_collector',
    name: 'Coleccionista de Frutas',
    description: 'Completa todos los niveles del mundo Frutas',
    icon: '🍎',
    color: 'from-green-400 to-emerald-500',
    requirement: { type: 'world_complete', world: 'fruits' },
    reward: 50
  },
  {
    id: 'sports_veteran',
    name: 'Veterano Deportivo',
    description: 'Completa todos los niveles del mundo Deportes',
    icon: '⚽',
    color: 'from-blue-400 to-cyan-500',
    requirement: { type: 'world_complete', world: 'sports' },
    reward: 50
  },
  {
    id: 'vehicles_master',
    name: 'Maestro de Vehículos',
    description: 'Completa todos los niveles del mundo Vehículos',
    icon: '🚗',
    color: 'from-purple-400 to-pink-500',
    requirement: { type: 'world_complete', world: 'vehicles' },
    reward: 50
  },
  {
    id: 'nature_lover',
    name: 'Amante de la Naturaleza',
    description: 'Completa todos los niveles del mundo Naturaleza',
    icon: '🌸',
    color: 'from-pink-400 to-rose-500',
    requirement: { type: 'world_complete', world: 'nature' },
    reward: 50
  },
  {
    id: 'space_veteran',
    name: 'Veterano del Espacio',
    description: 'Completa todos los niveles del mundo Espacio',
    icon: '🚀',
    color: 'from-indigo-400 to-purple-500',
    requirement: { type: 'world_complete', world: 'space' },
    reward: 75
  },
  {
    id: 'ocean_explorer',
    name: 'Explorador Oceánico',
    description: 'Completa todos los niveles del mundo Océano',
    icon: '🐠',
    color: 'from-cyan-400 to-blue-500',
    requirement: { type: 'world_complete', world: 'ocean' },
    reward: 75
  },
  {
    id: 'food_critic',
    name: 'Crítico Gastronómico',
    description: 'Completa todos los niveles del mundo Comida',
    icon: '🍕',
    color: 'from-yellow-400 to-orange-500',
    requirement: { type: 'world_complete', world: 'food' },
    reward: 75
  },
  {
    id: 'music_maestro',
    name: 'Maestro Musical',
    description: 'Completa todos los niveles del mundo Música',
    icon: '🎵',
    color: 'from-rose-400 to-pink-500',
    requirement: { type: 'world_complete', world: 'music' },
    reward: 75
  },
  {
    id: 'scifi_pioneer',
    name: 'Pionero Sci-Fi',
    description: 'Completa todos los niveles del mundo Ciencia Ficción',
    icon: '🤖',
    color: 'from-slate-400 to-cyan-500',
    requirement: { type: 'world_complete', world: 'scifi' },
    reward: 100
  },
  {
    id: 'veteran',
    name: 'Veterano',
    description: 'Completa 25 niveles',
    icon: '🎖️',
    color: 'from-amber-400 to-orange-500',
    requirement: { type: 'levels_completed', count: 25 },
    reward: 150
  },
  {
    id: 'perfectionist',
    name: 'Perfeccionista',
    description: 'Obtén 3 estrellas en 20 niveles',
    icon: '⭐',
    color: 'from-yellow-400 to-amber-500',
    requirement: { type: 'three_stars', count: 20 },
    reward: 200
  },
  {
    id: 'legend',
    name: 'Leyenda',
    description: 'Completa todos los mundos disponibles',
    icon: '👑',
    color: 'from-purple-500 to-pink-500',
    requirement: { type: 'all_worlds_complete' },
    reward: 500
  },
  {
    id: 'speed_demon',
    name: 'Demonio de la Velocidad',
    description: 'Completa 5 niveles sin perder ni un segundo',
    icon: '🔥',
    color: 'from-red-400 to-orange-500',
    requirement: { type: 'perfect_time', count: 5 },
    reward: 250
  },
  {
    id: 'star_collector',
    name: 'Coleccionista de Estrellas',
    description: 'Obtén un total de 100 estrellas',
    icon: '✨',
    color: 'from-indigo-400 to-purple-500',
    requirement: { type: 'total_stars', count: 100 },
    reward: 300
  }
];

export default function Achievements() {
  const navigate = useNavigate();
  const [unlockedAchievements, setUnlockedAchievements] = useState([]);
  const [progress, setProgress] = useState({});

  useEffect(() => {
    const savedAchievements = localStorage.getItem('gameAchievements');
    if (savedAchievements) {
      setUnlockedAchievements(JSON.parse(savedAchievements));
    }

    const savedProgress = localStorage.getItem('memoryGameProgress');
    if (savedProgress) {
      setProgress(JSON.parse(savedProgress));
    }
  }, []);

  const calculateProgress = (achievement) => {
    const req = achievement.requirement;
    
    if (req.type === 'levels_completed') {
      const completed = Object.values(progress).reduce((total, world) => {
        return total + Object.values(world).filter(level => level.completed).length;
      }, 0);
      return { current: completed, max: req.count };
    }
    
    if (req.type === 'three_stars') {
      const threeStars = Object.values(progress).reduce((total, world) => {
        return total + Object.values(world).filter(level => level.stars === 3).length;
      }, 0);
      return { current: threeStars, max: req.count };
    }
    
    if (req.type === 'perfect_time') {
      const perfect = Object.values(progress).reduce((total, world) => {
        return total + Object.values(world).filter(level => level.bestTime === 0).length;
      }, 0);
      return { current: perfect, max: req.count };
    }
    
    if (req.type === 'world_complete') {
      const worldProgress = progress[req.world] || {};
      const completed = Object.values(worldProgress).filter(level => level.completed).length;
      return { current: completed, max: 5 };
    }
    
    if (req.type === 'all_worlds_complete') {
      const worlds = ['animals', 'fruits', 'sports', 'vehicles', 'nature', 'space', 'ocean', 'food', 'music', 'scifi'];
      const completedWorlds = worlds.filter(world => {
        const worldProgress = progress[world] || {};
        return Object.values(worldProgress).filter(level => level.completed).length === 5;
      }).length;
      return { current: completedWorlds, max: worlds.length };
    }
    
    if (req.type === 'total_stars') {
      const totalStars = Object.values(progress).reduce((total, world) => {
        return total + Object.values(world).reduce((sum, level) => sum + (level.stars || 0), 0);
      }, 0);
      return { current: totalStars, max: req.count };
    }
    
    return { current: 0, max: 1 };
  };

  const isUnlocked = (achievementId) => {
    return unlockedAchievements.includes(achievementId);
  };

  const completionPercentage = (unlockedAchievements.length / ACHIEVEMENTS.length) * 100;
  const totalRewards = ACHIEVEMENTS.reduce((sum, ach) => isUnlocked(ach.id) ? sum + ach.reward : sum, 0);

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-0 left-0 w-96 h-96 bg-yellow-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
      </div>

      <div className="relative z-10 p-4 md:p-6 lg:p-8">
        <div className="max-w-6xl mx-auto">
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
              <Award className="w-16 h-16 md:w-20 md:h-20 mx-auto mb-4 text-white" />
              <h1 className="text-4xl md:text-6xl font-bold mb-2 text-white drop-shadow-lg">
                Logros Twin Clash
              </h1>
              <p className="text-white/90 text-sm md:text-base">Completa desafíos y gana recompensas</p>
            </motion.div>
          </div>
            
            {/* Stats */}
            <div className="flex flex-wrap justify-center gap-4 mb-6">
              <Card className="px-6 py-4 bg-white/95 backdrop-blur shadow-xl">
                <div className="flex items-center gap-3">
                  <Award className="w-6 h-6 text-purple-500" />
                  <div>
                    <p className="text-2xl font-bold text-gray-800">{unlockedAchievements.length}/{ACHIEVEMENTS.length}</p>
                    <p className="text-sm text-gray-500">Desbloqueados</p>
                  </div>
                </div>
              </Card>
              <Card className="px-6 py-4 bg-white/95 backdrop-blur shadow-xl">
                <div className="flex items-center gap-3">
                  <Coins className="w-6 h-6 text-yellow-500" />
                  <div>
                    <p className="text-2xl font-bold text-gray-800">{totalRewards}</p>
                    <p className="text-sm text-gray-500">Monedas Ganadas</p>
                  </div>
                </div>
              </Card>
            </div>

            {/* Progress Bar */}
            <Card className="p-6 bg-white/95 backdrop-blur shadow-xl max-w-2xl mx-auto mb-8">
              <div className="flex justify-between items-center mb-3">
                <span className="text-sm font-semibold text-gray-700">Progreso Total</span>
                <span className="text-sm font-bold text-purple-600">{completionPercentage.toFixed(0)}%</span>
              </div>
              <Progress value={completionPercentage} className="h-3" />
            </Card>

          {/* Achievements Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {ACHIEVEMENTS.map((achievement, index) => {
              const unlocked = isUnlocked(achievement.id);
              const prog = calculateProgress(achievement);
              const progressPercent = (prog.current / prog.max) * 100;

              return (
                <motion.div
                  key={achievement.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card className={`p-6 shadow-2xl transition-all ${
                    unlocked 
                      ? 'bg-white/95 hover:shadow-3xl border-2 border-yellow-400' 
                      : 'bg-white/70 opacity-80'
                  } backdrop-blur relative overflow-hidden`}>
                    {unlocked && (
                      <div className="absolute top-3 right-3 bg-yellow-400 rounded-full p-2">
                        <Trophy className="w-4 h-4 text-white" />
                      </div>
                    )}
                    
                    <div className="text-center mb-4">
                      <div className={`w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br ${achievement.color} flex items-center justify-center text-4xl ${
                        !unlocked ? 'grayscale' : ''
                      }`}>
                        {unlocked ? achievement.icon : '🔒'}
                      </div>
                      <h3 className="text-xl font-bold text-gray-800 mb-2">{achievement.name}</h3>
                      <p className="text-sm text-gray-600 mb-4">{achievement.description}</p>
                      
                      {!unlocked && (
                        <div className="mb-4">
                          <div className="flex justify-between text-xs text-gray-500 mb-2">
                            <span>Progreso</span>
                            <span>{prog.current}/{prog.max}</span>
                          </div>
                          <Progress value={progressPercent} className="h-2" />
                        </div>
                      )}
                      
                      <Badge className={`${unlocked ? 'bg-yellow-400' : 'bg-gray-400'} text-white`}>
                        <Coins className="w-3 h-3 mr-1" />
                        +{achievement.reward} monedas
                      </Badge>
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
