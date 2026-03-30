import React from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, Package, ArrowRight, Home, Share2, ShieldCheck, Truck } from 'lucide-react';
import ViralShareLoop from './ViralShareLoop';

interface SuccessPageProps {
  orderId: string;
  onClose: () => void;
}

export const SuccessPage: React.FC<SuccessPageProps> = ({ orderId, onClose }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="min-h-screen bg-black/90 backdrop-blur-xl flex items-center justify-center p-6 z-[100] fixed inset-0"
    >
      <div className="bg-white/5 border border-white/10 p-10 md:p-16 rounded-[4rem] shadow-2xl w-full max-w-2xl text-center relative overflow-hidden group">
        {/* Background Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-[#10B981]/20 rounded-full blur-[100px] opacity-50" />
        
        {/* Animated Checkmark */}
        <motion.div 
          initial={{ scale: 0, rotate: -45 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", damping: 12, stiffness: 200, delay: 0.2 }}
          className="mx-auto flex items-center justify-center h-28 w-28 rounded-full bg-gradient-to-br from-[#10B981] to-[#059669] shadow-[0_0_40px_rgba(16,185,129,0.3)] mb-12 relative"
        >
          <CheckCircle2 className="h-14 w-14 text-black" />
          <motion.div 
            animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.5, 0.2] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="absolute inset-0 rounded-full border-4 border-[#10B981]" 
          />
        </motion.div>

        <h1 className="text-5xl md:text-6xl font-serif italic text-white tracking-tighter mb-6">¡Venture Genesis!</h1>
        <p className="text-zinc-400 text-base md:text-lg leading-relaxed mb-14 max-w-lg mx-auto font-medium">
          Tu pedido ha sido procesado por el <span className="text-white font-bold">Génesis Engine</span>. 
          La logística <span className="text-[#10B981] font-bold">Global</span> ha sido notificada.
        </p>
        
        <div className="bg-black/40 backdrop-blur-md border border-white/10 rounded-[3rem] p-10 mb-14 text-left relative overflow-hidden shadow-inner">
          <div className="absolute top-0 right-0 p-8 opacity-10">
            <Package className="w-16 h-16 text-white" />
          </div>
          
          <div className="flex items-center gap-4 mb-8">
            <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
              <ShieldCheck className="w-5 h-5 text-[#10B981]" />
            </div>
            <div>
              <p className="text-[11px] text-zinc-500 uppercase font-bold tracking-[0.4em]">Protocolo de Transacción</p>
              <p className="text-[9px] text-zinc-600 uppercase tracking-widest mt-1">Verificado por Vercel Postgres</p>
            </div>
          </div>
          
          <div className="p-6 rounded-2xl bg-white/5 border border-white/5 font-mono text-sm text-[#10B981] break-all shadow-2xl flex items-center justify-between group">
            <span className="truncate mr-4">{orderId}</span>
            <button className="p-2 hover:bg-white/10 rounded-lg transition-colors shrink-0">
              <Share2 className="w-4 h-4 text-zinc-400" />
            </button>
          </div>
          
          <div className="mt-8 flex items-center justify-between">
            <div className="flex -space-x-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="w-8 h-8 rounded-full border-2 border-black bg-zinc-800 flex items-center justify-center overflow-hidden">
                  <img src={`https://picsum.photos/seed/user${i}/40/40`} alt="User" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </div>
              ))}
            </div>
            <p className="text-[9px] text-zinc-600 uppercase tracking-[0.2em]">Logística Global Activa</p>
          </div>
        </div>

        <ViralShareLoop orderId={orderId} />

        <div className="flex flex-col sm:flex-row items-center gap-4 mt-12">
          <button 
            onClick={onClose}
            className="w-full bg-white text-black font-bold py-5 rounded-2xl hover:scale-105 active:scale-95 transition-all shadow-2xl flex items-center justify-center gap-3 uppercase tracking-widest text-[11px]"
          >
            <Home className="w-4 h-4" />
            <span>RETURN TO COMMAND CENTER</span>
          </button>
          
          <button className="w-full bg-white/5 border border-white/10 text-white font-bold py-5 rounded-2xl hover:bg-white/10 transition-all flex items-center justify-center gap-3 uppercase tracking-widest text-[11px]">
            <span>TRACK DEPLOYMENT</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        
        <p className="text-[10px] text-zinc-600 mt-10 uppercase tracking-[0.4em]">Venture Architect - Global Deployment</p>
      </div>
    </motion.div>
  );
};
