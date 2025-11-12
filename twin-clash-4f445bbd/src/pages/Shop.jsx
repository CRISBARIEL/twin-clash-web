
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { motion } from 'framer-motion';
import { ArrowLeft, Coins, Lock, Check, Sparkles, Gift, Zap, Star, Trophy, ShoppingBag } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import StripeCheckout from '../components/shop/StripeCheckout';

const WORLDS = [
  { id: 'fruits', name: 'Frutas', emoji: '🍎', cost: 100, color: 'from-green-400 to-emerald-500' },
  { id: 'sports', name: 'Deportes', emoji: '⚽', cost: 150, color: 'from-blue-400 to-cyan-500' },
  { id: 'vehicles', name: 'Vehículos', emoji: '🚗', cost: 200, color: 'from-purple-400 to-pink-500' },
  { id: 'nature', name: 'Naturaleza', emoji: '🌸', cost: 250, color: 'from-pink-400 to-rose-500' },
  { id: 'space', name: 'Espacio', emoji: '🚀', cost: 300, color: 'from-indigo-400 to-purple-500' },
  { id: 'ocean', name: 'Océano', emoji: '🐠', cost: 350, color: 'from-cyan-400 to-blue-500' },
  { id: 'food', name: 'Comida', emoji: '🍕', cost: 400, color: 'from-yellow-400 to-orange-500' },
  { id: 'music', name: 'Música', emoji: '🎵', cost: 450, color: 'from-rose-400 to-pink-500' },
  { id: 'scifi', name: 'Ciencia Ficción', emoji: '🤖', cost: 500, color: 'from-slate-400 to-cyan-500' }
];

const POWER_UPS = [
  {
    id: 'hint',
    name: 'Pista',
    emoji: '💡',
    description: 'Revela 2 cartas iguales por 3 segundos',
    cost: 50,
    color: 'from-yellow-400 to-orange-500'
  },
  {
    id: 'time',
    name: '+15 Segundos',
    emoji: '⏰',
    description: 'Añade 15 segundos al tiempo',
    cost: 30,
    color: 'from-blue-400 to-cyan-500'
  },
  {
    id: 'freeze',
    name: 'Congelar Tiempo',
    emoji: '❄️',
    description: 'Detén el tiempo por 10 segundos',
    cost: 75,
    color: 'from-cyan-400 to-blue-500'
  },
  {
    id: 'extra_life',
    name: 'Vida Extra',
    emoji: '❤️',
    description: 'Te da una vida extra en el nivel',
    cost: 100,
    color: 'from-red-400 to-rose-500'
  }
];

const COIN_PACKS = [
  { amount: 100, cost: '$0.99', bonus: 0, emoji: '🪙' },
  { amount: 500, cost: '$3.99', bonus: 50, emoji: '💰', popular: true },
  { amount: 1200, cost: '$7.99', bonus: 200, emoji: '🎁' },
  { amount: 3000, cost: '$14.99', bonus: 700, emoji: '💎', bestValue: true }
];

export default function Shop() {
  const navigate = useNavigate();
  const [coins, setCoins] = useState(0);
  const [unlockedWorlds, setUnlockedWorlds] = useState(['animals']);
  const [message, setMessage] = useState(null);
  const [activeTab, setActiveTab] = useState('worlds');

  useEffect(() => {
    const savedCoins = localStorage.getItem('gameCoins');
    setCoins(savedCoins ? parseInt(savedCoins) : 0);

    const savedUnlocked = localStorage.getItem('unlockedWorlds');
    if (savedUnlocked) {
      setUnlockedWorlds(JSON.parse(savedUnlocked));
    }

    // Verificar si el usuario regresó de un pago exitoso
    const urlParams = new URLSearchParams(window.location.search);
    const paymentStatus = urlParams.get('payment');
    const coinsAmount = urlParams.get('coins');

    if (paymentStatus === 'success' && coinsAmount) {
      const coinsToAdd = parseInt(coinsAmount);
      const currentCoins = parseInt(localStorage.getItem('gameCoins') || '0');
      localStorage.setItem('gameCoins', (currentCoins + coinsToAdd).toString());
      setCoins(currentCoins + coinsToAdd);
      setMessage({ type: 'success', text: `¡Pago exitoso! Has recibido ${coinsToAdd} monedas 🎉` });
      
      // Limpiar los parámetros de la URL
      window.history.replaceState({}, '', window.location.pathname);
    } else if (paymentStatus === 'cancelled') {
      setMessage({ type: 'info', text: 'Pago cancelado. Puedes intentar de nuevo cuando quieras.' });
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  const unlockWorld = (world) => {
    if (unlockedWorlds.includes(world.id)) {
      setMessage({ type: 'info', text: 'Ya tienes este mundo desbloqueado' });
      return;
    }

    if (coins < world.cost) {
      setMessage({ type: 'error', text: '¡No tienes suficientes monedas!' });
      return;
    }

    const newCoins = coins - world.cost;
    const newUnlocked = [...unlockedWorlds, world.id];
    
    setCoins(newCoins);
    setUnlockedWorlds(newUnlocked);
    
    localStorage.setItem('gameCoins', newCoins.toString());
    localStorage.setItem('unlockedWorlds', JSON.stringify(newUnlocked));
    
    setMessage({ type: 'success', text: `¡${world.name} desbloqueado! 🎉` });
    
    setTimeout(() => setMessage(null), 3000);
  };

  const buyPowerUp = (powerUp) => {
    if (coins < powerUp.cost) {
      setMessage({ type: 'error', text: '¡No tienes suficientes monedas!' });
      return;
    }

    const newCoins = coins - powerUp.cost;
    setCoins(newCoins);
    localStorage.setItem('gameCoins', newCoins.toString());

    // Guardar power-up
    const savedPowerUps = JSON.parse(localStorage.getItem('gamePowerUps') || '{}');
    savedPowerUps[powerUp.id] = (savedPowerUps[powerUp.id] || 0) + 1;
    localStorage.setItem('gamePowerUps', JSON.stringify(savedPowerUps));

    setMessage({ type: 'success', text: `¡${powerUp.name} comprado! 🎉` });
    setTimeout(() => setMessage(null), 3000);
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-purple-600 via-indigo-600 to-blue-600">
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-0 left-0 w-96 h-96 bg-yellow-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
      </div>

      <div className="relative z-10 p-4 md:p-6 lg:p-8 min-h-screen">
        <div className="max-w-6xl mx-auto">
          <div className="mb-6">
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
              <ShoppingBag className="w-16 h-16 md:w-20 md:h-20 mx-auto mb-4 text-white" />
              <h1 className="text-4xl md:text-6xl font-bold mb-2 text-white drop-shadow-lg">
                Tienda Twin Clash
              </h1>
              <p className="text-white/90 text-sm md:text-base mb-4">Desbloquea mundos, power-ups y más</p>

              <Card className="px-6 py-3 bg-white/95 backdrop-blur shadow-xl max-w-fit mx-auto">
                <div className="flex items-center gap-3">
                  <Coins className="w-6 h-6 text-yellow-500" />
                  <span className="text-2xl font-bold text-gray-800">{coins}</span>
                </div>
              </Card>
            </motion.div>
          </div>

          {/* Message Alert */}
          {message && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mb-6"
            >
              <Alert className={`${
                message.type === 'success' ? 'bg-green-500/90' : 
                message.type === 'error' ? 'bg-red-500/90' : 'bg-blue-500/90'
              } text-white border-none`}>
                <AlertDescription className="text-center font-semibold">
                  {message.text}
                </AlertDescription>
              </Alert>
            </motion.div>
          )}

          {/* Tabs */}
          <div className="flex gap-4 mb-8 flex-wrap justify-center">
            <Button
              onClick={() => setActiveTab('worlds')}
              className={`${activeTab === 'worlds' ? 'bg-white text-purple-600' : 'bg-white/20 text-white'} hover:bg-white/30`}
            >
              <Sparkles className="w-4 h-4 mr-2" />
              Mundos
            </Button>
            <Button
              onClick={() => setActiveTab('powerups')}
              className={`${activeTab === 'powerups' ? 'bg-white text-purple-600' : 'bg-white/20 text-white'} hover:bg-white/30`}
            >
              <Zap className="w-4 h-4 mr-2" />
              Power-ups
            </Button>
            <Button
              onClick={() => setActiveTab('coins')}
              className={`${activeTab === 'coins' ? 'bg-white text-purple-600' : 'bg-white/20 text-white'} hover:bg-white/30`}
            >
              <Gift className="w-4 h-4 mr-2" />
              Comprar Monedas
            </Button>
          </div>

          {/* Worlds Tab */}
          {activeTab === 'worlds' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {WORLDS.map((world, index) => {
                const isUnlocked = unlockedWorlds.includes(world.id);
                
                return (
                  <motion.div
                    key={world.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card className="overflow-hidden shadow-2xl hover:shadow-3xl transition-all">
                      <div className={`h-40 bg-gradient-to-br ${world.color} flex items-center justify-center relative`}>
                        <div className="text-7xl">{world.emoji}</div>
                        {isUnlocked && (
                          <div className="absolute top-3 right-3 bg-green-500 rounded-full p-2">
                            <Check className="w-5 h-5 text-white" />
                          </div>
                        )}
                      </div>
                      <div className="p-6">
                        <h3 className="text-2xl font-bold mb-2 text-gray-800">{world.name}</h3>
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-2">
                            <Coins className="w-5 h-5 text-yellow-500" />
                            <span className="text-xl font-bold text-gray-700">{world.cost}</span>
                          </div>
                          {isUnlocked && (
                            <Badge className="bg-green-500">Desbloqueado</Badge>
                          )}
                        </div>
                        <Button
                          onClick={() => unlockWorld(world)}
                          disabled={isUnlocked}
                          className={`w-full ${isUnlocked ? 'bg-gray-400' : `bg-gradient-to-r ${world.color}`} hover:opacity-90`}
                        >
                          {isUnlocked ? (
                            <>
                              <Check className="w-4 h-4 mr-2" />
                              Desbloqueado
                            </>
                          ) : (
                            <>
                              <Lock className="w-4 h-4 mr-2" />
                              Desbloquear
                            </>
                          )}
                        </Button>
                      </div>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          )}

          {/* Power-ups Tab */}
          {activeTab === 'powerups' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {POWER_UPS.map((powerUp, index) => (
                <motion.div
                  key={powerUp.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="p-6 shadow-2xl hover:shadow-3xl transition-all bg-white/95 backdrop-blur">
                    <div className="text-center mb-4">
                      <div className="text-6xl mb-3">{powerUp.emoji}</div>
                      <h3 className="text-2xl font-bold text-gray-800 mb-2">{powerUp.name}</h3>
                      <p className="text-gray-600 text-sm mb-4">{powerUp.description}</p>
                      <div className="flex items-center justify-center gap-2 mb-4">
                        <Coins className="w-5 h-5 text-yellow-500" />
                        <span className="text-xl font-bold text-gray-700">{powerUp.cost}</span>
                      </div>
                    </div>
                    <Button
                      onClick={() => buyPowerUp(powerUp)}
                      className={`w-full bg-gradient-to-r ${powerUp.color} hover:opacity-90`}
                    >
                      Comprar
                    </Button>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}

          {/* Coin Packs Tab */}
          {activeTab === 'coins' && (
            <div className="max-w-4xl mx-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {COIN_PACKS.map((pack, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card className={`p-6 shadow-2xl hover:shadow-3xl transition-all bg-white/95 backdrop-blur relative ${
                      pack.popular || pack.bestValue ? 'ring-4 ring-yellow-400' : ''
                    }`}>
                      {pack.popular && (
                        <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-purple-500 to-pink-500">
                          Más Popular
                        </Badge>
                      )}
                      {pack.bestValue && (
                        <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-yellow-400 to-orange-500">
                          Mejor Valor
                        </Badge>
                      )}
                      <div className="text-center">
                        <div className="text-5xl mb-3">{pack.emoji}</div>
                        <div className="flex items-center justify-center gap-2 mb-2">
                          <Coins className="w-6 h-6 text-yellow-500" />
                          <span className="text-3xl font-bold text-gray-800">{pack.amount}</span>
                        </div>
                        {pack.bonus > 0 && (
                          <Badge className="mb-3 bg-green-500">+{pack.bonus} Bonus</Badge>
                        )}
                        <p className="text-2xl font-bold text-purple-600 mb-4">{pack.cost}</p>
                        <StripeCheckout coinAmount={pack.amount + (pack.bonus || 0)}>
                          Comprar
                        </StripeCheckout>
                      </div>
                    </Card>
                  </motion.div>
                ))}
              </div>
              
              <div className="mt-8 p-6 bg-white/90 backdrop-blur rounded-xl shadow-xl">
                <h3 className="text-xl font-bold text-gray-800 mb-3 text-center">
                  💡 ¿Cómo ganar monedas gratis?
                </h3>
                <ul className="space-y-2 text-gray-700">
                  <li className="flex items-center gap-2">
                    <Star className="w-5 h-5 text-yellow-500" />
                    Gana 20 monedas por cada nivel completado
                  </li>
                  <li className="flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-purple-500" />
                    Bonificación de 10 monedas extra por cada estrella
                  </li>
                  <li className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-pink-500" />
                    ¡Completa todos los niveles de un mundo para 100 monedas bonus!
                  </li>
                </ul>
              </div>
            </div>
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
