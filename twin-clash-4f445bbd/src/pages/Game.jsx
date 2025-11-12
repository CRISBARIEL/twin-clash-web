
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Timer, Star, Trophy, RotateCcw, Volume2, VolumeX, Eye } from 'lucide-react';
import GameCard from '../components/game/GameCard';
import GameOverModal from '../components/game/GameOverModal';
import AchievementNotification from '../components/game/AchievementNotification';
import { checkAchievements } from '../components/game/achievementUtils';

const GAME_DATA = {
  animals: ['🦁', '🐯', '🐻', '🐼', '🐨', '🐵', '🐸', '🐷', '🐮', '🐔', '🦊', '🦝'],
  fruits: ['🍎', '🍊', '🍋', '🍌', '🍉', '🍇', '🍓', '🍒', '🍑', '🥝', '🍍', '🥭'],
  sports: ['⚽', '🏀', '🏈', '⚾', '🎾', '🏐', '🏓', '🏸', '🥊', '🏏', '🏒', '⛳'],
  vehicles: ['🚗', '🚕', '🚙', '🚌', '🚎', '🏎️', '🚓', '🚑', '🚒', '🚐', '🚚', '🚛'],
  nature: ['🌸', '🌺', '🌻', '🌹', '🌷', '🌼', '🌿', '🍀', '🌲', '🌳', '🌴', '🌵'],
  space: ['🚀', '🛸', '🌙', '⭐', '🪐', '☄️', '🌟', '💫', '🌠', '🛰️', '👽', '🌌'],
  ocean: ['🐠', '🐟', '🐡', '🦈', '🐙', '🦑', '🐚', '🦀', '🦞', '🐬', '🐳', '🦭'],
  food: ['🍕', '🍔', '🌭', '🍟', '🍿', '🥨', '🥐', '🍩', '🍪', '🎂', '🧁', '🍰'],
  music: ['🎵', '🎶', '🎸', '🎹', '🥁', '🎺', '🎷', '🎻', '🪕', '🎤', '🎧', '🎼'],
  scifi: ['🤖', '👾', '🦾', '📡', '💻', '⌚', '📱', '🔬', '🧬', '⚡', '🔋', '🎮']
};

const WORLDS_DATA = {
  animals: { 
    name: 'Animales', 
    color: 'from-orange-400 to-red-500',
    bgGradient: 'from-orange-600 via-red-600 to-yellow-600',
    music: 'https://cdn.pixabay.com/audio/2022/03/10/audio_4a82ddc36e.mp3'
  },
  fruits: { 
    name: 'Frutas', 
    color: 'from-green-400 to-emerald-500',
    bgGradient: 'from-green-600 via-emerald-600 to-lime-600',
    music: 'https://cdn.pixabay.com/audio/2022/03/15/audio_3b2f8b96db.mp3'
  },
  sports: { 
    name: 'Deportes', 
    color: 'from-blue-400 to-cyan-500',
    bgGradient: 'from-blue-600 via-cyan-600 to-sky-600',
    music: 'https://cdn.pixabay.com/audio/2022/05/27/audio_1808fbf07a.mp3'
  },
  vehicles: { 
    name: 'Vehículos', 
    color: 'from-purple-400 to-pink-500',
    bgGradient: 'from-purple-600 via-pink-600 to-fuchsia-600',
    music: 'https://cdn.pixabay.com/audio/2021/08/04/audio_0625c1539c.mp3'
  },
  nature: { 
    name: 'Naturaleza', 
    color: 'from-pink-400 to-rose-500',
    bgGradient: 'from-pink-600 via-rose-600 to-red-600',
    music: 'https://cdn.pixabay.com/audio/2022/03/24/audio_c9ebf2c6c3.mp3'
  },
  space: {
    name: 'Espacio',
    color: 'from-indigo-400 to-purple-500',
    bgGradient: 'from-indigo-600 via-purple-600 to-violet-600',
    music: 'https://cdn.pixabay.com/audio/2022/10/10/audio_3d6a9e3b58.mp3'
  },
  ocean: {
    name: 'Océano',
    color: 'from-cyan-400 to-blue-500',
    bgGradient: 'from-cyan-600 via-blue-600 to-teal-600',
    music: 'https://cdn.pixabay.com/audio/2022/08/02/audio_9e8d6f1d16.mp3'
  },
  food: {
    name: 'Comida',
    color: 'from-yellow-400 to-orange-500',
    bgGradient: 'from-yellow-600 via-orange-600 to-amber-600',
    music: 'https://cdn.pixabay.com/audio/2022/11/18/audio_e2a6c94170.mp3'
  },
  music: {
    name: 'Música',
    color: 'from-rose-400 to-pink-500',
    bgGradient: 'from-rose-600 via-pink-600 to-fuchsia-600',
    music: 'https://cdn.pixabay.com/audio/2023/02/28/audio_c2f6c5b9f4.mp3'
  },
  scifi: {
    name: 'Ciencia Ficción',
    color: 'from-slate-400 to-cyan-500',
    bgGradient: 'from-slate-600 via-cyan-600 to-blue-600',
    music: 'https://cdn.pixabay.com/audio/2023/06/13/audio_7b3a6c0e1e.mp3'
  }
};

const VICTORY_MUSIC = 'https://cdn.pixabay.com/audio/2022/03/24/audio_4248ab3aa8.mp3';
const DEFEAT_MUSIC = 'https://cdn.pixabay.com/audio/2021/11/23/audio_64a81c0990.mp3';
const MEMORIZE_TIME = [10, 8, 7, 6, 5];

export default function Game() {
  const navigate = useNavigate();
  const urlParams = new URLSearchParams(window.location.search);
  const worldId = urlParams.get('world') || 'animals';
  const levelNumber = parseInt(urlParams.get('level')) || 1;
  
  const world = WORLDS_DATA[worldId];
  const pairs = [4, 6, 8, 10, 12][levelNumber - 1];
  const memorizeTime = MEMORIZE_TIME[levelNumber - 1];
  
  const [cards, setCards] = useState([]);
  const [flippedIndices, setFlippedIndices] = useState([]);
  const [matchedPairs, setMatchedPairs] = useState([]);
  const [timeLeft, setTimeLeft] = useState(50);
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);
  const [moves, setMoves] = useState(0);
  const [musicEnabled, setMusicEnabled] = useState(false);
  const [isMemorizing, setIsMemorizing] = useState(true);
  const [memorizeTimeLeft, setMemorizeTimeLeft] = useState(memorizeTime);
  const [newAchievements, setNewAchievements] = useState([]);
  const [currentAchievementIndex, setCurrentAchievementIndex] = useState(0);
  
  const audioRef = useRef(null);
  const victoryAudioRef = useRef(null);
  const defeatAudioRef = useRef(null);

  useEffect(() => {
    const savedMusicPref = localStorage.getItem('musicEnabled');
    if (savedMusicPref !== null) {
      setMusicEnabled(savedMusicPref === 'true');
    }
  }, []);

  useEffect(() => {
    if (musicEnabled && audioRef.current) {
      audioRef.current.volume = 0.3;
      audioRef.current.play().catch(e => console.log('Audio play failed:', e));
    } else if (audioRef.current) {
      audioRef.current.pause();
    }
  }, [musicEnabled, worldId]);

  const toggleMusic = () => {
    const newState = !musicEnabled;
    setMusicEnabled(newState);
    localStorage.setItem('musicEnabled', newState.toString());
    
    if (newState && audioRef.current) {
      audioRef.current.volume = 0.3;
      audioRef.current.play().catch(e => console.log('Audio play failed on toggle:', e));
    }
  };

  const initializeGame = useCallback(() => {
    const symbols = GAME_DATA[worldId].slice(0, pairs);
    const gameCards = [...symbols, ...symbols]
      .sort(() => Math.random() - 0.5)
      .map((symbol, index) => ({ id: index, symbol, matched: false }));
    
    setCards(gameCards);
    setFlippedIndices([]);
    setMatchedPairs([]);
    setTimeLeft(50);
    setGameOver(false);
    setWon(false);
    setMoves(0);
    setIsMemorizing(true);
    setMemorizeTimeLeft(memorizeTime);
    setNewAchievements([]);
    setCurrentAchievementIndex(0);

    if (musicEnabled && audioRef.current) {
      audioRef.current.volume = 0.3;
      audioRef.current.play().catch(e => console.log('Audio play failed on restart:', e));
    }
    if (victoryAudioRef.current) victoryAudioRef.current.pause();
    if (defeatAudioRef.current) defeatAudioRef.current.pause();

  }, [worldId, pairs, memorizeTime, musicEnabled]);

  useEffect(() => {
    initializeGame();
  }, [initializeGame]);

  useEffect(() => {
    if (isMemorizing && memorizeTimeLeft > 0) {
      const timer = setTimeout(() => {
        setMemorizeTimeLeft(memorizeTimeLeft - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (isMemorizing && memorizeTimeLeft === 0) {
      setIsMemorizing(false);
    }
  }, [isMemorizing, memorizeTimeLeft]);

  useEffect(() => {
    if (!isMemorizing && timeLeft > 0 && !gameOver && matchedPairs.length < pairs) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (!isMemorizing && timeLeft === 0 && !gameOver) {
      setGameOver(true);
      setWon(false);
      
      if (audioRef.current) {
        audioRef.current.pause();
      }
      if (musicEnabled && defeatAudioRef.current) {
        defeatAudioRef.current.volume = 0.3;
        defeatAudioRef.current.play().catch(e => console.log('Defeat audio failed:', e));
      }
    }
  }, [isMemorizing, timeLeft, gameOver, matchedPairs.length, pairs, musicEnabled]);

  const saveProgress = useCallback(() => {
    const savedProgress = JSON.parse(localStorage.getItem('memoryGameProgress') || '{}');
    
    if (!savedProgress[worldId]) {
      savedProgress[worldId] = {};
    }
    
    let stars = getStars();
    
    const currentLevelProgress = savedProgress[worldId][levelNumber] || {};
    
    let coinsEarned = 0;

    if (!currentLevelProgress.completed || stars > currentLevelProgress.stars || (stars === currentLevelProgress.stars && (50 - timeLeft) < (currentLevelProgress.bestTime || Infinity))) {
      if (!currentLevelProgress.completed) {
        coinsEarned += 20;
      }
      if (stars > currentLevelProgress.stars) {
        coinsEarned += (stars - (currentLevelProgress.stars || 0)) * 10;
      } else if (!currentLevelProgress.stars && stars > 0) {
         coinsEarned += stars * 10;
      }

      savedProgress[worldId][levelNumber] = {
        completed: true,
        stars: Math.max(currentLevelProgress.stars || 0, stars),
        bestTime: Math.min(currentLevelProgress.bestTime || Infinity, (50 - timeLeft)),
        moves: Math.min(currentLevelProgress.moves || Infinity, moves)
      };
    }

    localStorage.setItem('memoryGameProgress', JSON.stringify(savedProgress));

    if (coinsEarned > 0) {
      const currentCoins = parseInt(localStorage.getItem('gameCoins') || '0');
      localStorage.setItem('gameCoins', (currentCoins + coinsEarned).toString());
    }

    const worldLevels = savedProgress[worldId];
    const allCompleted = [1, 2, 3, 4, 5].every(level => worldLevels[level]?.completed);
    if (allCompleted && !worldLevels.worldBonus) {
      const bonusCoins = 100;
      const currentCoins = parseInt(localStorage.getItem('gameCoins') || '0');
      localStorage.setItem('gameCoins', (currentCoins + bonusCoins).toString());
      worldLevels.worldBonus = true;
      localStorage.setItem('memoryGameProgress', JSON.stringify(savedProgress));
    }

    const unlockedAchievements = checkAchievements(worldId, levelNumber, stars, timeLeft);
    if (unlockedAchievements.length > 0) {
      setNewAchievements(unlockedAchievements);
      setCurrentAchievementIndex(0);
    }
  }, [worldId, levelNumber, timeLeft, moves]);

  useEffect(() => {
    if (matchedPairs.length === pairs && !gameOver) {
      setGameOver(true);
      setWon(true);
      saveProgress();
      
      if (audioRef.current) {
        audioRef.current.pause();
      }
      if (musicEnabled && victoryAudioRef.current) {
        victoryAudioRef.current.volume = 0.3;
        victoryAudioRef.current.play().catch(e => console.log('Victory audio failed:', e));
      }
    }
  }, [matchedPairs.length, pairs, gameOver, musicEnabled, saveProgress]);

  const handleCardClick = (index) => {
    if (
      isMemorizing ||
      flippedIndices.length === 2 ||
      flippedIndices.includes(index) ||
      cards[index].matched ||
      gameOver
    ) {
      return;
    }

    const newFlipped = [...flippedIndices, index];
    setFlippedIndices(newFlipped);

    if (newFlipped.length === 2) {
      setMoves(moves + 1);
      const [first, second] = newFlipped;
      
      if (cards[first].symbol === cards[second].symbol) {
        setMatchedPairs([...matchedPairs, cards[first].symbol]);
        setCards(cards.map((card, i) => 
          i === first || i === second ? { ...card, matched: true } : card
        ));
        setFlippedIndices([]);
      } else {
        setTimeout(() => setFlippedIndices([]), 800);
      }
    }
  };

  const getStars = () => {
    if (timeLeft >= 30) return 3;
    if (timeLeft >= 15) return 2;
    return 1;
  };

  const getGridCols = () => {
    if (pairs <= 6) return 'grid-cols-4';
    if (pairs <= 10) return 'grid-cols-5';
    return 'grid-cols-6';
  };

  const handleAchievementClose = () => {
    if (currentAchievementIndex < newAchievements.length - 1) {
      setCurrentAchievementIndex(currentAchievementIndex + 1);
    } else {
      setNewAchievements([]);
      setCurrentAchievementIndex(0);
    }
  };

  return (
    <div className={`min-h-screen relative overflow-hidden bg-gradient-to-br ${world.bgGradient}`}>
      <audio ref={audioRef} loop preload="auto">
        <source src={world.music} type="audio/mpeg" />
      </audio>

      <audio ref={victoryAudioRef} preload="auto">
        <source src={VICTORY_MUSIC} type="audio/mpeg" />
      </audio>

      <audio ref={defeatAudioRef} preload="auto">
        <source src={DEFEAT_MUSIC} type="audio/mpeg" />
      </audio>

      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-0 left-0 w-64 h-64 bg-white rounded-full mix-blend-overlay filter blur-3xl opacity-10 animate-blob"></div>
        <div className="absolute bottom-0 right-0 w-64 h-64 bg-white rounded-full mix-blend-overlay filter blur-3xl opacity-10 animate-blob animation-delay-2000"></div>
      </div>

      <AnimatePresence>
        {isMemorizing && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50"
          >
            <motion.div
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
              className="bg-gradient-to-r from-purple-600 to-pink-600 backdrop-blur-lg rounded-2xl px-8 py-4 shadow-2xl border-4 border-white/30"
            >
              <div className="flex items-center gap-3">
                <Eye className="w-6 h-6 text-white animate-pulse" />
                <div className="text-center">
                  <p className="text-white/90 text-sm font-semibold mb-1">¡Memoriza las cartas!</p>
                  <div className="flex items-center gap-2">
                    <motion.div
                      className="text-4xl font-bold text-white"
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 1, repeat: Infinity }}
                    >
                      {memorizeTimeLeft}
                    </motion.div>
                    <span className="text-white/80 text-lg">segundos</span>
                  </div>
                </div>
              </div>
              <div className="mt-2">
                <div className="w-full bg-white/30 rounded-full h-2 overflow-hidden">
                  <motion.div
                    className="h-full bg-white"
                    initial={{ width: '100%' }}
                    animate={{ width: '0%' }}
                    transition={{ duration: memorizeTime, ease: 'linear' }}
                  />
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {newAchievements.length > 0 && (
        <AchievementNotification
          achievement={newAchievements[currentAchievementIndex]}
          onClose={handleAchievementClose}
        />
      )}

      <div className="relative z-10 p-3 md:p-6 lg:p-8 min-h-screen flex flex-col">
        <div className="max-w-6xl mx-auto w-full flex-1 flex flex-col">
          <div className="flex flex-wrap justify-between items-center gap-3 mb-4 md:mb-6">
            <Button
              variant="ghost"
              onClick={() => navigate(createPageUrl('WorldLevels') + `?world=${worldId}`)}
              className="text-white hover:bg-white/20"
              size="sm"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Volver
            </Button>

            <div className="flex gap-2 md:gap-3 flex-wrap">
              <Card className="px-3 md:px-4 py-2 bg-white/95 backdrop-blur shadow-xl">
                <div className="flex items-center gap-2">
                  <Timer className={`w-4 h-4 md:w-5 md:h-5 ${timeLeft <= 10 ? 'text-red-500' : 'text-blue-500'}`} />
                  <span className={`text-lg md:text-2xl font-bold ${timeLeft <= 10 ? 'text-red-500' : 'text-gray-800'}`}>
                    {timeLeft}s
                  </span>
                </div>
              </Card>
              
              <Card className="px-3 md:px-4 py-2 bg-white/95 backdrop-blur shadow-xl">
                <div className="flex items-center gap-2">
                  <Trophy className="w-4 h-4 md:w-5 md:h-5 text-purple-500" />
                  <span className="text-lg md:text-2xl font-bold text-gray-800">
                    {matchedPairs.length}/{pairs}
                  </span>
                </div>
              </Card>

              <Button
                variant="outline"
                onClick={toggleMusic}
                size="icon"
                className="bg-white/95 backdrop-blur shadow-xl h-10 w-10 md:h-12 md:w-12"
              >
                {musicEnabled ? (
                  <Volume2 className="w-4 h-4 md:w-5 md:h-5 text-purple-600" />
                ) : (
                  <VolumeX className="w-4 h-4 md:w-5 md:h-5 text-gray-400" />
                )}
              </Button>

              <Button
                variant="outline"
                onClick={initializeGame}
                className="gap-2 bg-white/95 backdrop-blur shadow-xl text-sm md:text-base h-10 md:h-12"
              >
                <RotateCcw className="w-4 h-4" />
                <span className="hidden sm:inline">Reiniciar</span>
              </Button>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-4 md:mb-6"
          >
            <h1 className="text-2xl md:text-4xl font-bold mb-2 text-white drop-shadow-lg">
              {world.name} - Nivel {levelNumber}
            </h1>
            <div className="flex justify-center gap-1">
              {[1, 2, 3].map(starNum => (
                <Star
                  key={starNum}
                  className={`w-5 h-5 md:w-6 md:h-6 ${
                    starNum <= getStars()
                      ? 'fill-yellow-400 text-yellow-400'
                      : 'text-white/40'
                  }`}
                />
              ))}
            </div>
          </motion.div>

          <div className="flex-1 flex items-center justify-center">
            <div className={`grid gap-2 md:gap-3 ${getGridCols()} w-full max-w-4xl`}>
              <AnimatePresence>
                {cards.map((card, index) => (
                  <GameCard
                    key={card.id}
                    card={card}
                    index={index}
                    isFlipped={isMemorizing || flippedIndices.includes(index) || card.matched}
                    onClick={() => handleCardClick(index)}
                    delay={index * 0.03}
                    worldColor={world.color}
                  />
                ))}
              </AnimatePresence>
            </div>
          </div>

          <GameOverModal
            isOpen={gameOver}
            won={won}
            stars={won ? getStars() : 0}
            timeLeft={timeLeft}
            moves={moves}
            worldId={worldId}
            levelNumber={levelNumber}
            onRestart={initializeGame}
            onNextLevel={() => {
              if (victoryAudioRef.current) victoryAudioRef.current.pause();
              if (defeatAudioRef.current) defeatAudioRef.current.pause();

              if (levelNumber < 5) {
                navigate(createPageUrl('Game') + `?world=${worldId}&level=${levelNumber + 1}`);
              } else {
                navigate(createPageUrl('WorldLevels') + `?world=${worldId}`);
              }
            }}
            onBackToLevels={() => {
              if (victoryAudioRef.current) victoryAudioRef.current.pause();
              if (defeatAudioRef.current) defeatAudioRef.current.pause();
              navigate(createPageUrl('WorldLevels') + `?world=${worldId}`);
            }}
          />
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
