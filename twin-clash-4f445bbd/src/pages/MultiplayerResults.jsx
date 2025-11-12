import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import { Trophy, Star, Home, Crown, Loader2 } from 'lucide-react';

const WORLDS_DATA = {
  animals: { name: 'Animales', emoji: '🦁', color: 'from-orange-400 to-red-500' },
  fruits: { name: 'Frutas', emoji: '🍎', color: 'from-green-400 to-emerald-500' },
  sports: { name: 'Deportes', emoji: '⚽', color: 'from-blue-400 to-cyan-500' },
  vehicles: { name: 'Vehículos', emoji: '🚗', color: 'from-purple-400 to-pink-500' },
  nature: { name: 'Naturaleza', emoji: '🌸', color: 'from-pink-400 to-rose-500' }
};

export default function MultiplayerResults() {
  const navigate = useNavigate();
  const urlParams = new URLSearchParams(window.location.search);
  const roomId = urlParams.get('room');

  const [user, setUser] = useState(null);
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);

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
          setRoom(rooms[0]);
        }
        setLoading(false);
      } catch (err) {
        console.error('Error loading room:', err);
        setLoading(false);
      }
    };

    loadRoom();
  }, [roomId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-600 to-pink-600">
        <Loader2 className="w-12 h-12 text-white animate-spin" />
      </div>
    );
  }

  if (!room || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-600 to-pink-600">
        <Card className="p-8 bg-white/95 backdrop-blur shadow-2xl text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Sala no encontrada</h2>
          <Button onClick={() => navigate(createPageUrl('Home'))}>
            Volver al inicio
          </Button>
        </Card>
      </div>
    );
  }

  const world = WORLDS_DATA[room.world_id];
  const sortedPlayers = [...room.players].sort((a, b) => b.score - a.score);
  const winner = sortedPlayers[0];
  const isWinner = user && winner.email === user.email;

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-purple-600 via-pink-600 to-orange-500">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-0 left-0 w-96 h-96 bg-yellow-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
      </div>

      <div className="relative z-10 p-4 md:p-6 lg:p-8 min-h-screen flex items-center justify-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-full max-w-2xl"
        >
          <Card className="p-8 bg-white/95 backdrop-blur shadow-2xl">
            <div className="text-center mb-8">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: 'spring' }}
                className="text-7xl mb-4"
              >
                {world.emoji}
              </motion.div>

              {isWinner ? (
                <>
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.3, type: 'spring' }}
                    className="mb-4"
                  >
                    <div className="w-24 h-24 mx-auto bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center shadow-2xl">
                      <Trophy className="w-12 h-12 text-white" />
                    </div>
                  </motion.div>
                  <h2 className="text-4xl font-bold text-gray-800 mb-2">¡Ganaste! 🎉</h2>
                  <p className="text-gray-600 text-lg">¡Eres el campeón!</p>
                </>
              ) : (
                <>
                  <h2 className="text-4xl font-bold text-gray-800 mb-2">¡Partida Finalizada!</h2>
                  <p className="text-gray-600 text-lg">Ganador: {winner.name}</p>
                </>
              )}
            </div>

            <div className="space-y-3 mb-8">
              {sortedPlayers.map((player, index) => (
                <motion.div
                  key={player.email}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + index * 0.1 }}
                >
                  <Card className={`p-4 ${
                    index === 0 ? 'bg-gradient-to-r from-yellow-100 to-orange-100 ring-2 ring-yellow-400' : 'bg-gray-50'
                  }`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="text-2xl font-bold text-gray-400">
                          {index === 0 && '🥇'}
                          {index === 1 && '🥈'}
                          {index === 2 && '🥉'}
                          {index > 2 && `#${index + 1}`}
                        </div>
                        <div>
                          <p className="font-bold text-gray-800">
                            {player.name}
                            {user && player.email === user.email && ' (Tú)'}
                          </p>
                          <p className="text-sm text-gray-500">{player.email}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {index === 0 && <Crown className="w-5 h-5 text-yellow-500" />}
                        <Badge className={`text-lg px-3 py-1 ${
                          index === 0 ? 'bg-yellow-500' : 'bg-purple-500'
                        }`}>
                          {player.score} pts
                        </Badge>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>

            <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-4 rounded-xl mb-6">
              <div className="grid grid-cols-2 gap-4 text-center">
                <div>
                  <p className="text-gray-600 text-sm">Movimientos</p>
                  <p className="text-2xl font-bold text-purple-600">{room.game_state.moves || 0}</p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm">Tiempo usado</p>
                  <p className="text-2xl font-bold text-blue-600">{120 - room.time_left}s</p>
                </div>
              </div>
            </div>

            <Button
              onClick={() => navigate(createPageUrl('Home'))}
              className="w-full h-14 text-lg bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90"
            >
              <Home className="w-5 h-5 mr-2" />
              Volver al inicio
            </Button>
          </Card>
        </motion.div>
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