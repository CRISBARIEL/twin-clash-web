import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Timer, Users, Trophy, Crown, Loader2 } from 'lucide-react';
import GameCard from '../components/game/GameCard';

const WORLDS_DATA = {
  animals: { name: 'Animales', color: 'from-orange-400 to-red-500', bgGradient: 'from-orange-600 via-red-600 to-yellow-600' },
  fruits: { name: 'Frutas', color: 'from-green-400 to-emerald-500', bgGradient: 'from-green-600 via-emerald-600 to-lime-600' },
  sports: { name: 'Deportes', color: 'from-blue-400 to-cyan-500', bgGradient: 'from-blue-600 via-cyan-600 to-sky-600' },
  vehicles: { name: 'Vehículos', color: 'from-purple-400 to-pink-500', bgGradient: 'from-purple-600 via-pink-600 to-fuchsia-600' },
  nature: { name: 'Naturaleza', color: 'from-pink-400 to-rose-500', bgGradient: 'from-pink-600 via-rose-600 to-red-600' }
};

export default function MultiplayerGame() {
  const navigate = useNavigate();
  const urlParams = new URLSearchParams(window.location.search);
  const roomId = urlParams.get('room');

  const [user, setUser] = useState(null);
  const [room, setRoom] = useState(null);
  const [flippedIndices, setFlippedIndices] = useState([]);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const currentUser = await base44.auth.me();
        setUser(currentUser);
      } catch (err) {
        console.error('Error loading user:', err);
      }
    };
    loadUser();
  }, []);

  useEffect(() => {
    if (!roomId) return;

    const loadRoom = async () => {
      try {
        const rooms = await base44.entities.GameRoom.filter({ id: roomId });
        if (rooms.length > 0) {
          const loadedRoom = rooms[0];
          setRoom(loadedRoom);

          if (loadedRoom.status === 'finished') {
            setTimeout(() => {
              navigate(createPageUrl('MultiplayerResults') + `?room=${roomId}`);
            }, 1000);
          }
        }
      } catch (err) {
        console.error('Error loading room:', err);
      }
    };

    loadRoom();
    const interval = setInterval(loadRoom, 1500);
    return () => clearInterval(interval);
  }, [roomId, navigate]);

  useEffect(() => {
    if (!room || room.status !== 'playing') return;

    const checkTime = async () => {
      if (room.time_left > 0) {
        await base44.entities.GameRoom.update(room.id, {
          time_left: room.time_left - 1
        });
      } else if (room.time_left === 0 && room.status === 'playing') {
        await base44.entities.GameRoom.update(room.id, {
          status: 'finished'
        });
      }
    };

    const timer = setTimeout(checkTime, 1000);
    return () => clearTimeout(timer);
  }, [room]);

  const handleCardClick = async (index) => {
    if (!room || !user || processing || room.current_turn !== user.email) return;
    if (flippedIndices.length === 2) return;
    if (flippedIndices.includes(index)) return;
    if (room.game_state.cards[index].matched) return;

    const newFlipped = [...flippedIndices, index];
    setFlippedIndices(newFlipped);

    if (newFlipped.length === 2) {
      setProcessing(true);
      const [first, second] = newFlipped;
      const cards = room.game_state.cards;

      if (cards[first].symbol === cards[second].symbol) {
        const updatedCards = cards.map((card, i) =>
          i === first || i === second ? { ...card, matched: true } : card
        );

        const matchedPairs = room.game_state.matchedPairs || [];
        const newMatchedPairs = [...matchedPairs, cards[first].symbol];

        const updatedPlayers = room.players.map(p =>
          p.email === user.email ? { ...p, score: p.score + 1 } : p
        );

        const pairs = [4, 6, 8, 10, 12][room.level - 1];
        const isGameFinished = newMatchedPairs.length === pairs;

        let winner = null;
        if (isGameFinished) {
          winner = updatedPlayers.reduce((max, p) => p.score > max.score ? p : max, updatedPlayers[0]);
        }

        await base44.entities.GameRoom.update(room.id, {
          game_state: {
            ...room.game_state,
            cards: updatedCards,
            matchedPairs: newMatchedPairs,
            moves: (room.game_state.moves || 0) + 1
          },
          players: updatedPlayers,
          status: isGameFinished ? 'finished' : 'playing',
          winner_email: isGameFinished ? winner.email : null
        });

        setTimeout(() => {
          setFlippedIndices([]);
          setProcessing(false);
        }, 500);
      } else {
        const currentIndex = room.players.findIndex(p => p.email === user.email);
        const nextIndex = (currentIndex + 1) % room.players.length;

        setTimeout(async () => {
          await base44.entities.GameRoom.update(room.id, {
            current_turn: room.players[nextIndex].email,
            game_state: {
              ...room.game_state,
              moves: (room.game_state.moves || 0) + 1
            }
          });
          setFlippedIndices([]);
          setProcessing(false);
        }, 1000);
      }
    }
  };

  if (!room || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-600 to-pink-600">
        <Loader2 className="w-12 h-12 text-white animate-spin" />
      </div>
    );
  }

  const world = WORLDS_DATA[room.world_id];
  const cards = room.game_state.cards || [];
  const isMyTurn = room.current_turn === user.email;
  const pairs = [4, 6, 8, 10, 12][room.level - 1];

  const getGridCols = () => {
    if (pairs <= 6) return 'grid-cols-4';
    if (pairs <= 10) return 'grid-cols-5';
    return 'grid-cols-6';
  };

  return (
    <div className={`min-h-screen relative overflow-hidden bg-gradient-to-br ${world.bgGradient}`}>
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-0 left-0 w-64 h-64 bg-white rounded-full mix-blend-overlay filter blur-3xl opacity-10 animate-blob"></div>
        <div className="absolute bottom-0 right-0 w-64 h-64 bg-white rounded-full mix-blend-overlay filter blur-3xl opacity-10 animate-blob animation-delay-2000"></div>
      </div>

      <div className="relative z-10 p-3 md:p-6 lg:p-8 min-h-screen flex flex-col">
        <div className="max-w-6xl mx-auto w-full flex-1 flex flex-col">
          <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
            <Button
              variant="ghost"
              onClick={() => navigate(createPageUrl('Home'))}
              className="text-white hover:bg-white/20"
              size="sm"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Salir
            </Button>

            <div className="flex gap-2 flex-wrap">
              <Card className="px-3 py-2 bg-white/95 backdrop-blur shadow-xl">
                <div className="flex items-center gap-2">
                  <Timer className={`w-5 h-5 ${room.time_left <= 20 ? 'text-red-500' : 'text-blue-500'}`} />
                  <span className={`text-2xl font-bold ${room.time_left <= 20 ? 'text-red-500' : 'text-gray-800'}`}>
                    {room.time_left}s
                  </span>
                </div>
              </Card>

              <Card className="px-3 py-2 bg-white/95 backdrop-blur shadow-xl">
                <div className="flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-purple-500" />
                  <span className="text-2xl font-bold text-gray-800">
                    {(room.game_state.matchedPairs || []).length}/{pairs}
                  </span>
                </div>
              </Card>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-4"
          >
            <h1 className="text-2xl md:text-3xl font-bold mb-2 text-white drop-shadow-lg">
              {world.name} - Nivel {room.level}
            </h1>
            {isMyTurn ? (
              <Badge className="bg-green-500 text-lg px-4 py-2">
                ¡Tu turno! 🎯
              </Badge>
            ) : (
              <Badge variant="secondary" className="text-lg px-4 py-2">
                Esperando...
              </Badge>
            )}
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-4">
            {room.players.map((player) => (
              <Card key={player.email} className={`p-3 ${
                room.current_turn === player.email ? 'ring-4 ring-green-400' : ''
              } bg-white/95 backdrop-blur`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    {player.email === room.host_email && (
                      <Crown className="w-4 h-4 text-yellow-500 shrink-0" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-sm text-gray-800 truncate">
                        {player.name}
                        {user && player.email === user.email && ' (Tú)'}
                      </p>
                    </div>
                  </div>
                  <Badge className="bg-purple-500 shrink-0">{player.score}</Badge>
                </div>
              </Card>
            ))}
          </div>

          <div className="flex-1 flex items-center justify-center">
            <div className={`grid gap-2 md:gap-3 ${getGridCols()} w-full max-w-4xl`}>
              <AnimatePresence>
                {cards.map((card, index) => (
                  <GameCard
                    key={card.id}
                    card={card}
                    index={index}
                    isFlipped={flippedIndices.includes(index) || card.matched}
                    onClick={() => handleCardClick(index)}
                    delay={0}
                    worldColor={world.color}
                  />
                ))}
              </AnimatePresence>
            </div>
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