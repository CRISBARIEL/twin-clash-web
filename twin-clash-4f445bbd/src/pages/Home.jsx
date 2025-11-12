
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import { Play, Trophy, Star, Lock, Volume2, VolumeX, Coins, ShoppingBag, Award, Users } from 'lucide-react';

const WORLDS = [
  {
    id: 'animals',
    name: 'Animales',
    emoji: '🦁',
    color: 'from-orange-400 to-red-500',
    bgColor: 'bg-orange-100',
    bgGradient: 'from-orange-100 via-red-50 to-yellow-100',
    description: 'Descubre animales salvajes',
    music: 'https://cdn.pixabay.com/audio/2022/03/10/audio_4a82ddc36e.mp3',
    cost: 0,
    free: true
  },
  {
    id: 'fruits',
    name: 'Frutas',
    emoji: '🍎',
    color: 'from-green-400 to-emerald-500',
    bgColor: 'bg-green-100',
    bgGradient: 'from-green-100 via-emerald-50 to-lime-100',
    description: 'Encuentra frutas deliciosas',
    music: 'https://cdn.pixabay.com/audio/2022/03/15/audio_3b2f8b96db.mp3',
    cost: 100,
    free: false
  },
  {
    id: 'sports',
    name: 'Deportes',
    emoji: '⚽',
    color: 'from-blue-400 to-cyan-500',
    bgColor: 'bg-blue-100',
    bgGradient: 'from-blue-100 via-cyan-50 to-sky-100',
    description: 'Juega con deportes',
    music: 'https://cdn.pixabay.com/audio/2022/05/27/audio_1808fbf07a.mp3',
    cost: 150,
    free: false
  },
  {
    id: 'vehicles',
    name: 'Vehículos',
    emoji: '🚗',
    color: 'from-purple-400 to-pink-500',
    bgColor: 'bg-purple-100',
    bgGradient: 'from-purple-100 via-pink-50 to-fuchsia-100',
    description: 'Encuentra los vehículos',
    music: 'https://cdn.pixabay.com/audio/2021/08/04/audio_0625c1539c.mp3',
    cost: 200,
    free: false
  },
  {
    id: 'nature',
    name: 'Naturaleza',
    emoji: '🌸',
    color: 'from-pink-400 to-rose-500',
    bgColor: 'bg-pink-100',
    bgGradient: 'from-pink-100 via-rose-50 to-red-100',
    description: 'Explora la naturaleza',
    music: 'https://cdn.pixabay.com/audio/2022/03/24/audio_c9ebf2c6c3.mp3',
    cost: 250,
    free: false
  },
  {
    id: 'space',
    name: 'Espacio',
    emoji: '🚀',
    color: 'from-indigo-400 to-purple-500',
    bgColor: 'bg-indigo-100',
    bgGradient: 'from-indigo-100 via-purple-50 to-violet-100',
    description: 'Viaja por el espacio',
    music: 'https://cdn.pixabay.com/audio/2022/10/10/audio_3d6a9e3b58.mp3',
    cost: 300,
    free: false
  },
  {
    id: 'ocean',
    name: 'Océano',
    emoji: '🐠',
    color: 'from-cyan-400 to-blue-500',
    bgColor: 'bg-cyan-100',
    bgGradient: 'from-cyan-100 via-blue-50 to-teal-100',
    description: 'Explora el mundo marino',
    music: 'https://cdn.pixabay.com/audio/2022/08/02/audio_9e8d6f1d16.mp3',
    cost: 350,
    free: false
  },
  {
    id: 'food',
    name: 'Comida',
    emoji: '🍕',
    color: 'from-yellow-400 to-orange-500',
    bgColor: 'bg-yellow-100',
    bgGradient: 'from-yellow-100 via-orange-50 to-amber-100',
    description: 'Descubre comidas deliciosas',
    music: 'https://cdn.pixabay.com/audio/2022/11/18/audio_e2a6c94170.mp3',
    cost: 400,
    free: false
  },
  {
    id: 'music',
    name: 'Música',
    emoji: '🎵',
    color: 'from-rose-400 to-pink-500',
    bgColor: 'bg-rose-100',
    bgGradient: 'from-rose-100 via-pink-50 to-fuchsia-100',
    description: 'Encuentra instrumentos',
    music: 'https://cdn.pixabay.com/audio/2023/02/28/audio_c2f6c5b9f4.mp3',
    cost: 450,
    free: false
  },
  {
    id: 'scifi',
    name: 'Ciencia Ficción',
    emoji: '🤖',
    color: 'from-slate-400 to-cyan-500',
    bgColor: 'bg-slate-100',
    bgGradient: 'from-slate-100 via-cyan-50 to-blue-100',
    description: 'Tecnología del futuro',
    music: 'https://cdn.pixabay.com/audio/2023/06/13/audio_7b3a6c0e1e.mp3',
    cost: 500,
    free: false
  }
];

export default function Home() {
  const navigate = useNavigate();
  const [progress, setProgress] = useState({});
  const [stats, setStats] = useState({ totalStars: 0, completedLevels: 0 });
  const [musicEnabled, setMusicEnabled] = useState(false);
  const [coins, setCoins] = useState(0);
  const [unlockedWorlds, setUnlockedWorlds] = useState(['animals']);

  useEffect(() => {
    const savedProgress = localStorage.getItem('memoryGameProgress');
    if (savedProgress) {
      const parsed = JSON.parse(savedProgress);
      setProgress(parsed);
      
      let stars = 0;
      let completed = 0;
      Object.values(parsed).forEach(world => {
        Object.values(world).forEach(level => {
          if (level.completed) {
            completed++;
            stars += level.stars || 0;
          }
        });
      });
      setStats({ totalStars: stars, completedLevels: completed });
    }

    const savedMusicPref = localStorage.getItem('musicEnabled');
    if (savedMusicPref !== null) {
      setMusicEnabled(savedMusicPref === 'true');
    }

    const savedCoins = localStorage.getItem('gameCoins');
    setCoins(savedCoins ? parseInt(savedCoins) : 0);

    const savedUnlocked = localStorage.getItem('unlockedWorlds');
    if (savedUnlocked) {
      setUnlockedWorlds(JSON.parse(savedUnlocked));
    }
  }, []);

  const toggleMusic = () => {
    const newState = !musicEnabled;
    setMusicEnabled(newState);
    localStorage.setItem('musicEnabled', newState.toString());
  };

  const getWorldProgress = (worldId) => {
    const worldProgress = progress[worldId] || {};
    const completed = Object.values(worldProgress).filter(level => level.completed).length;
    return { completed, total: 5 };
  };

  const isWorldUnlocked = (worldId) => {
    return unlockedWorlds.includes(worldId);
  };

  const canAccessWorld = (index, worldId) => {
    // El primer mundo siempre es accesible
    if (index === 0) return true;
    
    // Si ya está desbloqueado con monedas, es accesible
    if (isWorldUnlocked(worldId)) return true;
    
    // Si es gratis, solo necesita completar niveles del anterior
    const world = WORLDS[index];
    if (world.free) {
      const prevWorld = WORLDS[index - 1];
      const prevProgress = getWorldProgress(prevWorld.id);
      return prevProgress.completed >= 3;
    }
    
    return false;
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-0 left-0 w-96 h-96 bg-yellow-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-0 left-1/2 w-96 h-96 bg-blue-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      <div className="relative z-10 min-h-screen p-4 md:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8 md:mb-12"
          >
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-4 text-white drop-shadow-2xl">
              🎮 Twin Clash
            </h1>
            <p className="text-lg md:text-xl text-white/90 mb-6">
              ¡Encuentra las parejas antes de que se acabe el tiempo!
            </p>
            
            <div className="flex flex-wrap justify-center gap-3 md:gap-6 mb-6">
              <Card className="px-4 md:px-6 py-3 md:py-4 bg-white/95 backdrop-blur shadow-xl">
                <div className="flex items-center gap-2 md:gap-3">
                  <Coins className="w-5 h-5 md:w-6 md:h-6 text-yellow-500" />
                  <div>
                    <p className="text-xl md:text-2xl font-bold text-gray-800">{coins}</p>
                    <p className="text-xs md:text-sm text-gray-500">Monedas</p>
                  </div>
                </div>
              </Card>
              <Card className="px-4 md:px-6 py-3 md:py-4 bg-white/95 backdrop-blur shadow-xl">
                <div className="flex items-center gap-2 md:gap-3">
                  <Trophy className="w-5 h-5 md:w-6 md:h-6 text-yellow-500" />
                  <div>
                    <p className="text-xl md:text-2xl font-bold text-gray-800">{stats.totalStars}</p>
                    <p className="text-xs md:text-sm text-gray-500">Estrellas</p>
                  </div>
                </div>
              </Card>
              <Card className="px-4 md:px-6 py-3 md:py-4 bg-white/95 backdrop-blur shadow-xl">
                <div className="flex items-center gap-2 md:gap-3">
                  <Star className="w-5 h-5 md:w-6 md:h-6 text-purple-500" />
                  <div>
                    <p className="text-xl md:text-2xl font-bold text-gray-800">{stats.completedLevels}</p>
                    <p className="text-xs md:text-sm text-gray-500">Completados</p>
                  </div>
                </div>
              </Card>
              <Button
                onClick={toggleMusic}
                variant="outline"
                size="icon"
                className="bg-white/95 backdrop-blur shadow-xl h-14 w-14 md:h-16 md:w-16"
              >
                {musicEnabled ? (
                  <Volume2 className="w-5 h-5 md:w-6 md:h-6 text-purple-600" />
                ) : (
                  <VolumeX className="w-5 h-5 md:w-6 md:h-6 text-gray-400" />
                )}
              </Button>
              <Button
                onClick={() => navigate(createPageUrl('Multiplayer'))}
                className="bg-gradient-to-r from-blue-400 to-cyan-500 hover:opacity-90 shadow-xl h-14 md:h-16 px-6"
              >
                <Users className="w-5 h-5 md:w-6 md:h-6 mr-2" />
                <span className="font-bold">Multijugador</span>
              </Button>
              <Button
                onClick={() => navigate(createPageUrl('Achievements'))}
                className="bg-gradient-to-r from-purple-400 to-pink-500 hover:opacity-90 shadow-xl h-14 md:h-16 px-6"
              >
                <Award className="w-5 h-5 md:w-6 md:h-6 mr-2" />
                <span className="font-bold">Logros</span>
              </Button>
              <Button
                onClick={() => navigate(createPageUrl('Shop'))}
                className="bg-gradient-to-r from-yellow-400 to-orange-500 hover:opacity-90 shadow-xl h-14 md:h-16 px-6"
              >
                <ShoppingBag className="w-5 h-5 md:w-6 md:h-6 mr-2" />
                <span className="font-bold">Tienda</span>
              </Button>
            </div>
          </motion.div>

          {/* Worlds Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 md:gap-6">
            {WORLDS.map((world, index) => {
              const worldProgress = getWorldProgress(world.id);
              const unlocked = isWorldUnlocked(world.id);
              const canAccess = canAccessWorld(index, world.id);

              return (
                <motion.div
                  key={world.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                  className="w-full"
                >
                  <Card className={`overflow-hidden shadow-2xl transition-all duration-300 ${
                    canAccess ? 'cursor-pointer transform hover:scale-105 hover:shadow-3xl' : 'opacity-60'
                  }`}>
                    <div className={`h-32 md:h-48 bg-gradient-to-br ${world.color} flex items-center justify-center relative overflow-hidden`}>
                      <div className="absolute inset-0 bg-black/10"></div>
                      <motion.div
                        animate={{ rotate: [0, 10, -10, 0] }}
                        transition={{ duration: 3, repeat: Infinity }}
                        className="text-6xl md:text-9xl relative z-10"
                      >
                        {world.emoji}
                      </motion.div>
                      {!canAccess && (
                        <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center backdrop-blur-sm">
                          <Lock className="w-12 h-12 md:w-16 md:h-16 text-white mb-2" />
                          {!unlocked && !world.free && (
                            <div className="flex items-center gap-1 bg-black/50 px-3 py-1 rounded-full">
                              <Coins className="w-4 h-4 text-yellow-400" />
                              <span className="text-white font-bold">{world.cost}</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="p-4 md:p-6">
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex-1">
                          <h3 className="text-lg md:text-2xl font-bold text-gray-800 mb-1">{world.name}</h3>
                          <p className="text-xs md:text-sm text-gray-500 line-clamp-2">{world.description}</p>
                        </div>
                        {canAccess && (
                          <Badge variant="secondary" className={`${world.bgColor} ml-2`}>
                            {worldProgress.completed}/5
                          </Badge>
                        )}
                      </div>
                      
                      {canAccess ? (
                        <>
                          <div className="flex gap-1 mb-4">
                            {[1, 2, 3, 4, 5].map(level => {
                              const levelData = progress[world.id]?.[level];
                              return (
                                <div key={level} className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                                  <div
                                    className={`h-full transition-all ${levelData?.completed ? 'bg-gradient-to-r ' + world.color : ''}`}
                                  ></div>
                                </div>
                              );
                            })}
                          </div>
                          <Button
                            className={`w-full bg-gradient-to-r ${world.color} hover:opacity-90 text-sm md:text-base`}
                            onClick={() => navigate(createPageUrl('WorldLevels') + `?world=${world.id}`)}
                          >
                            <Play className="w-4 h-4 mr-2" />
                            Jugar
                          </Button>
                        </>
                      ) : (
                        <div className="text-center py-2">
                          {!unlocked && !world.free ? (
                            <Button
                              className="w-full bg-gradient-to-r from-yellow-400 to-orange-500 hover:opacity-90"
                              onClick={() => navigate(createPageUrl('Shop'))}
                            >
                              <Coins className="w-4 h-4 mr-2" />
                              Desbloquear
                            </Button>
                          ) : (
                            <p className="text-xs md:text-sm text-gray-500">
                              Completa 3 niveles del mundo anterior
                            </p>
                          )}
                        </div>
                      )}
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
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  );
}
