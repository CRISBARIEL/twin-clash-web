import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';

// Price IDs de Stripe configurados
const STRIPE_CONFIG = {
  publishableKey: 'pk_live_51SPB76Flmbu17jtkPR6wqWzLMKVh0P6LBgJpgqHljW8Ju9BCsuAQ3hD8QXiRkjzyKwaRQRsocbDWydrrvb4Ig3bn00KiZZBJwd',
  priceIds: {
    100: 'price_1SSJpnFlmbu17jtkOHkMqJsl',    // $0.99
    550: 'price_1SSJpLFlmbu17jtk9SBPFKzQ',    // $3.99
    1400: 'price_1SSJnKFlmbu17jtkFMuO3PAH',   // $7.99
    3700: 'price_1SSJiiFlmbu17jtkwGhCxAeB'    // $14.99
  }
};

export default function StripeCheckout({ coinAmount, children }) {
  const [loading, setLoading] = useState(false);

  const handleCheckout = async () => {
    setLoading(true);
    
    try {
      const stripeKey = STRIPE_CONFIG.publishableKey;
      const priceId = STRIPE_CONFIG.priceIds[coinAmount];

      if (!priceId) {
        alert('⚠️ Paquete no disponible');
        setLoading(false);
        return;
      }

      // Cargar Stripe.js dinámicamente
      if (!window.Stripe) {
        const script = document.createElement('script');
        script.src = 'https://js.stripe.com/v3/';
        script.async = true;
        document.body.appendChild(script);
        
        await new Promise((resolve) => {
          script.onload = resolve;
        });
      }

      const stripe = window.Stripe(stripeKey);

      // URL de retorno después del pago
      const currentUrl = window.location.origin + window.location.pathname;
      const successUrl = `${currentUrl}?payment=success&coins=${coinAmount}`;
      const cancelUrl = `${currentUrl}?payment=cancelled`;

      // Redirigir a Stripe Checkout
      const { error } = await stripe.redirectToCheckout({
        lineItems: [{ price: priceId, quantity: 1 }],
        mode: 'payment',
        successUrl: successUrl,
        cancelUrl: cancelUrl,
      });

      if (error) {
        console.error('Error en Stripe:', error);
        alert('Error al iniciar el pago. Por favor intenta de nuevo');
      }
    } catch (err) {
      console.error('Error:', err);
      alert('Error al procesar el pago. Verifica tu configuración de Stripe');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      onClick={handleCheckout}
      disabled={loading}
      className="w-full bg-gradient-to-r from-green-400 to-emerald-500 hover:opacity-90 text-white font-bold h-12"
    >
      {loading ? (
        <>
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          Procesando...
        </>
      ) : (
        children || 'Comprar'
      )}
    </Button>
  );
}