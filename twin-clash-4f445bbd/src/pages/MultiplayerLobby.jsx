import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import { ArrowLeft, Copy, Check, Users, Crown, Play, Loader2 } from 'lucide-react';

const WORLDS = {
  animals: { name: 'Animales', emoji: '🦁', color: 'from-orange-400 to-red-500' },
  fruits: { name: 'Frutas', emoji: '🍎', color: 'from-green-400 to-emerald-500' },
  sports: { name: 'Deportes', emoji: '⚽', color: 'from-blue-400 to-cyan-500' },
  vehicles: { name: 'Vehículos', emoji: '🚗', color: 'from-purple-400 to-pink-500' },
  nature: { name: 'Naturaleza', emoji: '🌸', color: 'from-pink-400 to-rose-500' }
};

export default function MultiplayerLobby() {
  const navigate = useNavigate();
  const urlParams = new URLSearchParams(window.location.search);
  const roomId = urlParams.get('room');

  const [user, setUser] = useState(null);
  const [room, setRoom] = useState(null);
  const [copied, setCopied] = useState(false);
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
    const interval = setInterval(loadRoom, 2000);
    return () => clearInterval(interval);
  }, [roomId]);

  useEffect(() => {
    if (room && room.status === 'playing') {
      navigate(createPageUrl('MultiplayerGame') + `?room=${room.id}`);
    }
  }, [room, navigate]);

  const copyCode = () => {
    if (room) {
      navigator.clipboard.writeText(room.room_code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const startGame = async () => {
    if (!room || !user || room.host_email !== user.email) return;

    if (room.players.length < 2) {
      alert('Necesitas al menos 2 jugadores para comenzar');
      return;
    }

    try {
      const GAME_DATA = {
        animals: ['🦁', '🐯', '🐻', '🐼', '🐨', '🐵', '🐸', '🐷', '🐮', '🐔', '🦊', '🦝'],
        fruits: ['🍎', '🍊', '🍋', '🍌', '🍉', '🍇', '🍓', '🍒', '🍑', '🥝', '🍍', '🥭'],
        sports: ['⚽', '🏀', '🏈', '⚾', '🎾', '🏐', '🏓', '🏸', '🥊', '🏏', '🏒', '⛳'],
        vehicles: ['🚗', '🚕', '🚙', '🚌', '🚎', '🏎️', '🚓', '🚑', '🚒', '🚐', '🚚', '🚛'],
        nature: ['🌸', '🌺', '🌻', '🌹', '🌷', '🌼', '🌿', '🍀', '🌲', '🌳', '🌴', '🌵']
      };

      const pairs = [4, 6, 8, 10, 12][room.level - 1];
      const symbols = GAME_DATA[room.world_id].slice(0, pairs);
      const cards = [...symbols, ...symbols]
        .sort(() => Math.random() - 0.5)
        .map((symbol, index) => ({ id: index, symbol, matched: false }));

      await base44.entities.GameRoom.update(room.id, {
        status: 'playing',
        current_turn: room.players[0].email,
        game_state: {
          cards,
          matchedPairs: [],
          moves: 0
        }
      });
    } catch (err) {
      console.error('Error starting game:', err);
    }
  };

  const leaveRoom = async () => {
    if (!room || !user) return;

    try {
      if (room.host_email === user.email) {
        await base44.entities.GameRoom.delete(room.id);
      } else {
        const updatedPlayers = room.players.filter(p => p.email !== user.email);
        await base44.entities.GameRoom.update(room.id, {
          players: updatedPlayers
        });
      }
      navigate(createPageUrl('Multiplayer'));
    } catch (err) {
      console.error('Error leaving room:', err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-600 to-pink-600">
        <Loader2 className="w-12 h-12 text-white animate-spin" />
      </div>
    );
  }

  if (!room) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-600 to-pink-600">
        <Card className="p-8 bg-white/95 backdrop-blur shadow-2xl text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Sala no encontrada</h2>
          <Button onClick={() => navigate(createPageUrl('Multiplayer'))}>
            Volver
          </Button>
        </Card>
      </div>
    );
  }

  const world = WORLDS[room.world_id];
  const isHost = user && room.host_email === user.email;

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-purple-600 via-pink-600 to-orange-500">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-0 left-0 w-96 h-96 bg-yellow-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
      </div>

      <div className="relative z-10 p-4 md:p-6 lg:p-8 min-h-screen">
        <div className="max-w-4xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <Button
              variant="ghost"
              onClick={leaveRoom}
              className="text-white hover:bg-white/20"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Salir
            </Button>
          </div>

          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <div className="text-7xl mb-4">{world.emoji}</div>
            <h1 className="text-4xl md:text-5xl font-bold text-white drop-shadow-2xl mb-2">
              {world.name} - Nivel {room.level}
            </h1>
          </motion.div>

          <Card className="p-8 bg-white/95 backdrop-blur shadow-2xl mb-6">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Código de Sala</h2>
              <div className="flex items-center justify-center gap-3">
                <div className="text-5xl font-bold text-purple-600 tracking-widest">
                  {room.room_code}
                </div>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={copyCode}
                  className="h-14 w-14"
                >
                  {copied ? (
                    <Check className="w-6 h-6 text-green-500" />
                  ) : (
                    <Copy className="w-6 h-6" />
                  )}
                </Button>
              </div>
              <p className="text-gray-600 text-sm mt-2">Comparte este código con tus amigos</p>
            </div>

            <div className="space-y-3 mb-6">
              <div className="flex items-center justify-between text-gray-700">
                <span className="font-semibold">Jugadores:</span>
                <Badge variant="secondary">{room.players.length}/{room.max_players}</Badge>
              </div>
            </div>

            <div className="space-y-3 mb-6">
              {room.players.map((player, index) => (
                <motion.div
                  key={player.email}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="p-4 bg-gradient-to-r from-gray-50 to-gray-100">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {player.email === room.host_email && (
                          <Crown className="w-5 h-5 text-yellow-500" />
                        )}
                        <div>
                          <p className="font-bold text-gray-800">{player.name}</p>
                          <p className="text-xs text-gray-500">{player.email}</p>
                        </div>
                      </div>
                      {user && player.email === user.email && (
                        <Badge className="bg-purple-500">Tú</Badge>
                      )}
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>

            {isHost ? (
              <Button
                onClick={startGame}
                disabled={room.players.length < 2}
                className="w-full h-14 text-lg bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90"
              >
                <Play className="w-6 h-6 mr-2" />
                {room.players.length < 2 ? 'Esperando jugadores...' : 'Iniciar Partida'}
              </Button>
            ) : (
              <div className="text-center">
                <Loader2 className="w-8 h-8 text-purple-500 animate-spin mx-auto mb-2" />
                <p className="text-gray-600">Esperando a que el anfitrión inicie la partida...</p>
              </div>
            )}
          </Card>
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