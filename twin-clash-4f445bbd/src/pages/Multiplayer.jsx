import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import { ArrowLeft, Plus, Users, Trophy, Gamepad2, Copy, Check } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

const WORLDS = [
  { id: 'animals', name: 'Animales', emoji: '🦁', color: 'from-orange-400 to-red-500' },
  { id: 'fruits', name: 'Frutas', emoji: '🍎', color: 'from-green-400 to-emerald-500' },
  { id: 'sports', name: 'Deportes', emoji: '⚽', color: 'from-blue-400 to-cyan-500' },
  { id: 'vehicles', name: 'Vehículos', emoji: '🚗', color: 'from-purple-400 to-pink-500' },
  { id: 'nature', name: 'Naturaleza', emoji: '🌸', color: 'from-pink-400 to-rose-500' }
];

const LEVELS = [
  { number: 1, name: 'Principiante', pairs: 4 },
  { number: 2, name: 'Fácil', pairs: 6 },
  { number: 3, name: 'Intermedio', pairs: 8 },
  { number: 4, name: 'Avanzado', pairs: 10 },
  { number: 5, name: 'Experto', pairs: 12 }
];

export default function Multiplayer() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [mode, setMode] = useState('menu'); // menu, create, join
  const [selectedWorld, setSelectedWorld] = useState('animals');
  const [selectedLevel, setSelectedLevel] = useState(1);
  const [maxPlayers, setMaxPlayers] = useState(2);
  const [roomCode, setRoomCode] = useState('');
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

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

  const generateRoomCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  };

  const createRoom = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const code = generateRoomCode();
      
      const room = await base44.entities.GameRoom.create({
        room_code: code,
        host_email: user.email,
        world_id: selectedWorld,
        level: selectedLevel,
        status: 'waiting',
        max_players: maxPlayers,
        players: [{
          email: user.email,
          name: user.full_name || user.email,
          score: 0
        }],
        time_left: 120,
        game_state: {}
      });

      navigate(createPageUrl('MultiplayerLobby') + `?room=${room.id}`);
    } catch (err) {
      console.error('Error creating room:', err);
      setMessage({ type: 'error', text: 'Error al crear la sala. Intenta de nuevo.' });
    } finally {
      setLoading(false);
    }
  };

  const joinRoom = async () => {
    if (!user || !roomCode.trim()) {
      setMessage({ type: 'error', text: 'Ingresa un código de sala' });
      return;
    }

    setLoading(true);
    try {
      const rooms = await base44.entities.GameRoom.filter({ 
        room_code: roomCode.toUpperCase(),
        status: 'waiting'
      });

      if (rooms.length === 0) {
        setMessage({ type: 'error', text: 'Sala no encontrada o ya iniciada' });
        setLoading(false);
        return;
      }

      const room = rooms[0];

      if (room.players.length >= room.max_players) {
        setMessage({ type: 'error', text: 'La sala está llena' });
        setLoading(false);
        return;
      }

      if (room.players.some(p => p.email === user.email)) {
        navigate(createPageUrl('MultiplayerLobby') + `?room=${room.id}`);
        return;
      }

      const updatedPlayers = [...room.players, {
        email: user.email,
        name: user.full_name || user.email,
        score: 0
      }];

      await base44.entities.GameRoom.update(room.id, {
        players: updatedPlayers
      });

      navigate(createPageUrl('MultiplayerLobby') + `?room=${room.id}`);
    } catch (err) {
      console.error('Error joining room:', err);
      setMessage({ type: 'error', text: 'Error al unirse a la sala' });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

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
              onClick={() => mode === 'menu' ? navigate(createPageUrl('Home')) : setMode('menu')}
              className="text-white hover:bg-white/20"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Volver
            </Button>
          </div>

          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <Users className="w-16 h-16 md:w-20 md:h-20 mx-auto mb-4 text-white" />
            <h1 className="text-4xl md:text-6xl font-bold text-white drop-shadow-2xl mb-2">
              Multijugador
            </h1>
            <p className="text-white/90 text-lg">Juega con amigos en tiempo real</p>
          </motion.div>

          {message && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6"
            >
              <Alert className={`${
                message.type === 'success' ? 'bg-green-500/90' : 'bg-red-500/90'
              } text-white border-none`}>
                <AlertDescription className="text-center font-semibold">
                  {message.text}
                </AlertDescription>
              </Alert>
            </motion.div>
          )}

          {mode === 'menu' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <Card className="p-8 bg-white/95 backdrop-blur shadow-2xl hover:shadow-3xl transition-all cursor-pointer"
                  onClick={() => setMode('create')}
                >
                  <div className="text-center">
                    <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-br from-purple-400 to-pink-500 rounded-full flex items-center justify-center">
                      <Plus className="w-10 h-10 text-white" />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-800 mb-2">Crear Sala</h3>
                    <p className="text-gray-600">Invita a tus amigos a jugar</p>
                  </div>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <Card className="p-8 bg-white/95 backdrop-blur shadow-2xl hover:shadow-3xl transition-all cursor-pointer"
                  onClick={() => setMode('join')}
                >
                  <div className="text-center">
                    <div className="w-20 h-20 mx-auto mb-4 bg-gradient-to-br from-blue-400 to-cyan-500 rounded-full flex items-center justify-center">
                      <Gamepad2 className="w-10 h-10 text-white" />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-800 mb-2">Unirse a Sala</h3>
                    <p className="text-gray-600">Ingresa el código de una sala</p>
                  </div>
                </Card>
              </motion.div>
            </div>
          )}

          {mode === 'create' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <Card className="p-8 bg-white/95 backdrop-blur shadow-2xl">
                <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">Crear Nueva Sala</h2>

                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-3">Selecciona un Mundo</label>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                      {WORLDS.map(world => (
                        <Card
                          key={world.id}
                          className={`p-4 cursor-pointer transition-all ${
                            selectedWorld === world.id ? 'ring-4 ring-purple-500 shadow-lg' : 'hover:shadow-lg'
                          }`}
                          onClick={() => setSelectedWorld(world.id)}
                        >
                          <div className="text-center">
                            <div className="text-4xl mb-2">{world.emoji}</div>
                            <p className="text-sm font-semibold text-gray-700">{world.name}</p>
                          </div>
                        </Card>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-3">Nivel</label>
                    <div className="grid grid-cols-5 gap-2">
                      {LEVELS.map(level => (
                        <Button
                          key={level.number}
                          variant={selectedLevel === level.number ? 'default' : 'outline'}
                          onClick={() => setSelectedLevel(level.number)}
                          className="h-12"
                        >
                          {level.number}
                        </Button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-3">Jugadores (2-4)</label>
                    <div className="grid grid-cols-3 gap-2">
                      {[2, 3, 4].map(num => (
                        <Button
                          key={num}
                          variant={maxPlayers === num ? 'default' : 'outline'}
                          onClick={() => setMaxPlayers(num)}
                          className="h-12"
                        >
                          {num} jugadores
                        </Button>
                      ))}
                    </div>
                  </div>

                  <Button
                    onClick={createRoom}
                    disabled={loading}
                    className="w-full h-14 text-lg bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90"
                  >
                    {loading ? 'Creando...' : 'Crear Sala'}
                  </Button>
                </div>
              </Card>
            </motion.div>
          )}

          {mode === 'join' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <Card className="p-8 bg-white/95 backdrop-blur shadow-2xl max-w-md mx-auto">
                <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">Unirse a Sala</h2>

                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Código de Sala</label>
                    <Input
                      placeholder="Ej: ABC123"
                      value={roomCode}
                      onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                      maxLength={6}
                      className="text-center text-2xl font-bold tracking-wider h-14"
                    />
                  </div>

                  <Button
                    onClick={joinRoom}
                    disabled={loading || !roomCode.trim()}
                    className="w-full h-14 text-lg bg-gradient-to-r from-blue-500 to-cyan-500 hover:opacity-90"
                  >
                    {loading ? 'Buscando...' : 'Unirse'}
                  </Button>
                </div>
              </Card>
            </motion.div>
          )}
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