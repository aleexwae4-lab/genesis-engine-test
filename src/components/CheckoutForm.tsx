import React, { useState } from 'react';
import { useCartStore } from '../store/useCartStore';
import { motion } from 'motion/react';
import { ShoppingCart, Send, Lock, AlertCircle, Ticket, Truck, Zap, Radar } from 'lucide-react';
import UpsellProgressBar from './UpsellProgressBar';

interface CheckoutFormProps {
  onSuccess: (orderId: string) => void;
}

export const CheckoutForm: React.FC<CheckoutFormProps> = ({ onSuccess }) => {
  const { items, getTotal, getShippingCost, getFinalTotal, referralCode, referralDiscount, setReferralCode, surgeDiscount, setSurgeDiscount, clearCart } = useCartStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tempReferral, setTempReferral] = useState('');

  React.useEffect(() => {
    // Simulate a "Surge Discount" after 15 seconds to create urgency
    const timer = setTimeout(() => {
      if (items.length > 0 && surgeDiscount === 0) {
        setSurgeDiscount(0.05); // 5% Surge Discount
      }
    }, 15000);
    return () => clearTimeout(timer);
  }, [items.length, surgeDiscount, setSurgeDiscount]);

  const handleApplyReferral = () => {
    if (tempReferral.length < 4) return;
    // En una app real, aquí validaríamos contra el servidor antes de aplicar localmente
    // Por ahora lo aplicamos y el servidor lo validará finalmente al hacer el submit
    setReferralCode(tempReferral, 5000);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);
    const payload = {
      customerName: formData.get('name'),
      customerPhone: formData.get('phone'),
      deliveryAddress: formData.get('address'),
      referralCode: referralCode,
      surgeDiscount: surgeDiscount,
      items: items.map(i => ({ id: i.id, quantity: i.quantity }))
    };

    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      clearCart();
      onSuccess(data.orderId);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="text-center py-12 premium-blur rounded-[2rem] border border-dashed border-white/10">
        <Radar className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
        <p className="text-[10px] text-zinc-600 uppercase tracking-[0.4em]">DEPLOYMENT QUEUE IS EMPTY</p>
      </div>
    );
  }

  return (
    <motion.form 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      onSubmit={handleSubmit} 
      className="flex flex-col gap-6 premium-blur p-8 md:p-10 rounded-[3rem] border border-white/5 shadow-2xl"
    >
      <div className="flex items-center gap-4 mb-2">
        <div className="p-3 rounded-2xl bg-[#10B981]/10 border border-[#10B981]/20">
          <ShoppingCart className="w-5 h-5 text-[#10B981]" />
        </div>
        <h2 className="text-[11px] font-bold tracking-[0.4em] text-white uppercase">Finalizar Pedido</h2>
      </div>

      <UpsellProgressBar />
      
      <div className="space-y-4">
        <div className="relative">
          <input 
            name="name" 
            type="text" 
            required 
            placeholder="Tu Nombre Completo" 
            className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl text-white placeholder:text-zinc-600 focus:ring-2 focus:ring-[#10B981] outline-none transition-all" 
          />
        </div>
        
        <div className="relative">
          <input 
            name="phone" 
            type="tel" 
            required 
            placeholder="Teléfono (WhatsApp)" 
            className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl text-white placeholder:text-zinc-600 focus:ring-2 focus:ring-[#10B981] outline-none transition-all" 
          />
        </div>
        
        <div className="relative">
          <textarea 
            name="address" 
            required 
            placeholder="Dirección completa de entrega (Global)" 
            rows={3}
            className="w-full p-4 bg-white/5 border border-white/10 rounded-2xl text-white placeholder:text-zinc-600 focus:ring-2 focus:ring-[#10B981] outline-none transition-all resize-none" 
          />
        </div>

        {/* Referral Code Field */}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Ticket className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600" />
            <input 
              value={tempReferral}
              onChange={(e) => setTempReferral(e.target.value.toUpperCase())}
              placeholder="REFERRAL CODE" 
              className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/10 rounded-2xl text-white placeholder:text-zinc-600 focus:ring-2 focus:ring-[#D4AF37] outline-none transition-all font-mono text-xs tracking-widest" 
            />
          </div>
          <button 
            type="button"
            onClick={handleApplyReferral}
            className="px-6 rounded-2xl bg-white/5 border border-white/10 text-[10px] font-bold text-zinc-400 uppercase tracking-widest hover:bg-white/10 transition-all"
          >
            APPLY
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-3 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="space-y-3 py-6 border-t border-white/5">
        <div className="flex justify-between text-[10px] font-bold text-zinc-600 uppercase tracking-widest">
          <span>Subtotal (USD)</span>
          <span>${(getTotal() / 100).toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-[10px] font-bold text-zinc-600 uppercase tracking-widest">
          <div className="flex items-center gap-2">
            <Truck className="w-3 h-3" />
            <span>Envío</span>
          </div>
          <span className={getShippingCost() === 0 ? 'text-[#10B981]' : ''}>
            {getShippingCost() === 0 ? 'GRATIS' : `$${(getShippingCost() / 100).toFixed(2)}`}
          </span>
        </div>
        {referralDiscount > 0 && (
          <div className="flex justify-between text-[10px] font-bold text-[#D4AF37] uppercase tracking-widest">
            <div className="flex items-center gap-2">
              <Ticket className="w-3 h-3" />
              <span>Descuento Referido</span>
            </div>
            <span>-${(referralDiscount / 100).toFixed(2)}</span>
          </div>
        )}
        {surgeDiscount > 0 && (
          <div className="flex justify-between text-[10px] font-bold text-[#10B981] uppercase tracking-widest animate-pulse">
            <div className="flex items-center gap-2">
              <Zap className="w-3 h-3" />
              <span>Descuento Alta Demanda (5%)</span>
            </div>
            <span>-${(Math.floor(getTotal() * surgeDiscount) / 100).toFixed(2)}</span>
          </div>
        )}
        <div className="flex justify-between items-center pt-4 border-t border-white/5">
          <div className="flex flex-col">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Total Final (USD)</span>
            <span className="text-3xl font-serif italic text-white tracking-tight">${(getFinalTotal() / 100).toFixed(2)}</span>
          </div>
          <div className="flex items-center gap-2 text-[9px] font-bold text-[#10B981] uppercase tracking-widest">
            <Lock className="w-3 h-3" />
            <span>SECURE TRANSACTION</span>
          </div>
        </div>
      </div>

      <button 
        disabled={loading} 
        type="submit" 
        className="group relative w-full bg-[#10B981] text-black font-bold py-5 rounded-2xl hover:scale-[1.02] active:scale-95 transition-all shadow-2xl glow-emerald disabled:opacity-50 disabled:scale-100 overflow-hidden"
      >
        <div className="relative z-10 flex items-center justify-center gap-3 uppercase tracking-[0.2em] text-[11px]">
          {loading ? (
            <>
              <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
              <span>PROCESSING DEPLOYMENT...</span>
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              <span>CONFIRM DEPLOYMENT</span>
            </>
          )}
        </div>
      </button>
      
      <p className="text-center text-[9px] text-zinc-500 uppercase tracking-widest">
        Global Deployment. High Priority International Delivery.
      </p>
    </motion.form>
  );
};
