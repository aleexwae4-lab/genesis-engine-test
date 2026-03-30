import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Globe, Zap, Users, TrendingUp, ShieldCheck } from 'lucide-react';

const GLOBAL_CITIES = [
  "New York, USA",
  "London, UK",
  "Tokyo, Japan",
  "Berlin, Germany",
  "Singapore",
  "Dubai, UAE",
  "Seoul, South Korea",
  "San Francisco, USA"
];

const RECENT_ACTIONS = [
  "desplegó un microservicio",
  "aseguró un nodo de datos",
  "activó el protocolo Génesis",
  "minimizó latencia en 15ms",
  "ahorró $500 USD en API costs"
];

export default function GlobalPulse() {
  const [pulse, setPulse] = useState<{ name: string, city: string, action: string } | null>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      const names = ["Alpha", "Beta", "Gamma", "Delta", "Epsilon", "Zeta", "Sigma", "Omega"];
      const randomPulse = {
        name: `Agent-${names[Math.floor(Math.random() * names.length)]}`,
        city: GLOBAL_CITIES[Math.floor(Math.random() * GLOBAL_CITIES.length)],
        action: RECENT_ACTIONS[Math.floor(Math.random() * RECENT_ACTIONS.length)]
      };
      setPulse(randomPulse);
      setTimeout(() => setPulse(null), 4000);
    }, 8000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed bottom-24 left-8 z-[150] hidden md:block">
      <AnimatePresence>
        {pulse && (
          <motion.div
            initial={{ opacity: 0, x: -50, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -20, scale: 0.9 }}
            className="premium-blur p-5 rounded-[2rem] border border-[#D4AF37]/30 shadow-[0_0_40px_rgba(212,175,55,0.15)] flex items-center gap-4 min-w-[320px]"
          >
            <div className="relative">
              <div className="w-12 h-12 rounded-2xl bg-[#D4AF37]/10 flex items-center justify-center border border-[#D4AF37]/20">
                <Globe className="w-6 h-6 text-[#D4AF37]" />
              </div>
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-[#10B981] rounded-full border-2 border-black animate-pulse" />
            </div>
            
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-0.5">
                <span className="text-[10px] font-black text-white uppercase tracking-widest">{pulse.name}</span>
                <span className="text-[8px] text-zinc-500 uppercase font-bold tracking-tighter">en {pulse.city}</span>
              </div>
              <p className="text-[11px] text-zinc-400 font-medium italic">
                {pulse.action}
              </p>
            </div>

            <div className="flex flex-col items-end gap-1">
              <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#10B981]/10 border border-[#10B981]/20">
                <TrendingUp className="w-3 h-3 text-[#10B981]" />
                <span className="text-[8px] font-bold text-[#10B981]">LIVE</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Surge Indicator */}
      <motion.div 
        animate={{ scale: [1, 1.02, 1] }}
        transition={{ duration: 4, repeat: Infinity }}
        className="mt-4 p-4 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-3 backdrop-blur-md"
      >
        <div className="p-2 rounded-lg bg-[#D4AF37]/20">
          <Zap className="w-4 h-4 text-[#D4AF37]" />
        </div>
        <div>
          <p className="text-[9px] font-bold text-white uppercase tracking-widest">Alta Demanda Global</p>
          <p className="text-[8px] text-zinc-500 uppercase tracking-tighter">142 agentes operando ahora</p>
        </div>
      </motion.div>
    </div>
  );
}
