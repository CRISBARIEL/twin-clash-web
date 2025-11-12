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

export const checkAchievements = (worldId, levelNumber, stars, timeLeft) => {
  const progress = JSON.parse(localStorage.getItem('memoryGameProgress') || '{}');
  const unlockedAchievements = JSON.parse(localStorage.getItem('gameAchievements') || '[]');
  const newlyUnlocked = [];

  ACHIEVEMENTS.forEach(achievement => {
    if (unlockedAchievements.includes(achievement.id)) return;

    let unlocked = false;
    const req = achievement.requirement;

    if (req.type === 'levels_completed') {
      const completed = Object.values(progress).reduce((total, world) => {
        return total + Object.values(world).filter(level => level.completed).length;
      }, 0);
      unlocked = completed >= req.count;
    }

    if (req.type === 'three_stars') {
      const threeStars = Object.values(progress).reduce((total, world) => {
        return total + Object.values(world).filter(level => level.stars === 3).length;
      }, 0);
      unlocked = threeStars >= req.count;
    }

    if (req.type === 'perfect_time') {
      const perfect = Object.values(progress).reduce((total, world) => {
        return total + Object.values(world).filter(level => level.bestTime === 0).length;
      }, 0);
      unlocked = perfect >= req.count;
    }

    if (req.type === 'world_complete') {
      const worldProgress = progress[req.world] || {};
      const completed = Object.values(worldProgress).filter(level => level.completed).length;
      unlocked = completed === 5;
    }

    if (req.type === 'all_worlds_complete') {
      const worlds = ['animals', 'fruits', 'sports', 'vehicles', 'nature', 'space', 'ocean', 'food', 'music', 'scifi'];
      unlocked = worlds.every(world => {
        const worldProgress = progress[world] || {};
        return Object.values(worldProgress).filter(level => level.completed).length === 5;
      });
    }

    if (req.type === 'total_stars') {
      const totalStars = Object.values(progress).reduce((total, world) => {
        return total + Object.values(world).reduce((sum, level) => sum + (level.stars || 0), 0);
      }, 0);
      unlocked = totalStars >= req.count;
    }

    if (unlocked) {
      newlyUnlocked.push(achievement);
      unlockedAchievements.push(achievement.id);
      
      // Award coins
      const currentCoins = parseInt(localStorage.getItem('gameCoins') || '0');
      localStorage.setItem('gameCoins', (currentCoins + achievement.reward).toString());
    }
  });

  if (newlyUnlocked.length > 0) {
    localStorage.setItem('gameAchievements', JSON.stringify(unlockedAchievements));
  }

  return newlyUnlocked;
};