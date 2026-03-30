import React from 'react';
import { motion } from 'motion/react';
import { useCartStore } from '../store/useCartStore';
import { Sparkles, Truck } from 'lucide-react';

export default function UpsellProgressBar() {
  const { getTotal } = useCartStore();
  const currentTotal = getTotal(); // In cents
  const threshold = 50000; // $500 USD in cents
  const remaining = threshold - currentTotal;
  const progress = Math.min((currentTotal / threshold) * 100, 100);

  if (currentTotal === 0) return null;

  return (
    <div className="w-full bg-white/5 border border-white/10 p-6 rounded-[2rem] mb-8 backdrop-blur-xl">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-xl ${progress >= 100 ? 'bg-[#D4AF37] text-black' : 'bg-white/10 text-zinc-400'}`}>
            <Truck className="w-4 h-4" />
          </div>
          <p className="text-[11px] font-bold text-zinc-400 uppercase tracking-[0.3em]">
            Global Logistics
          </p>
        </div>
        {progress >= 100 && (
          <motion.div 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="flex items-center gap-2 px-3 py-1 bg-[#D4AF37]/20 border border-[#D4AF37]/30 rounded-full"
          >
            <Sparkles className="w-3 h-3 text-[#D4AF37]" />
            <span className="text-[9px] font-bold text-[#D4AF37] uppercase tracking-widest">Premium Free</span>
          </motion.div>
        )}
      </div>

      <p className="text-sm font-medium text-white mb-4 tracking-tight">
        {remaining > 0 
          ? (
            <>
              Faltan <span className="text-[#D4AF37] font-bold">${(remaining / 100).toFixed(2)} USD</span> para desbloquear <span className="italic">Envío Global de Cortesía</span>
            </>
          )
          : '✨ Protocolo de Envío Gratuito Global Activado'}
      </p>

      <div className="relative w-full bg-white/5 rounded-full h-2 overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          className={`h-full transition-all duration-700 ease-out ${progress >= 100 ? 'bg-gradient-to-r from-[#D4AF37] to-[#B8860B]' : 'bg-zinc-700'}`}
        />
      </div>
      
      <div className="flex justify-between mt-2">
        <span className="text-[9px] font-bold text-zinc-600 uppercase tracking-widest">$0</span>
        <span className="text-[9px] font-bold text-zinc-600 uppercase tracking-widest">$500 USD</span>
      </div>
    </div>
  );
}
