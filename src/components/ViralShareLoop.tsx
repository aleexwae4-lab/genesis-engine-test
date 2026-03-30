import React from 'react';
import { motion } from 'motion/react';
import { Share2, Gift, MessageCircle } from 'lucide-react';

export default function ViralShareLoop({ orderId }: { orderId: string }) {
  // Se genera un código corto único derivado de la transacción
  const discountCode = orderId.split('-')[0].toUpperCase(); 
  
  const shareMessage = encodeURIComponent(
    `¡Global Agent! Acabo de desplegar mi nodo en Venture Architect. 🚀 Usa mi código *${discountCode}* y obtén $50 USD de crédito en tu primer despliegue. Entra aquí: ${window.location.origin}`
  );

  return (
    <motion.div 
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.5 }}
      className="mt-12 p-8 bg-gradient-to-br from-[#D4AF37]/10 to-transparent rounded-[3rem] border border-[#D4AF37]/20 relative overflow-hidden group"
    >
      {/* Background Glow */}
      <div className="absolute -top-12 -right-12 w-48 h-48 bg-[#D4AF37]/10 rounded-full blur-[80px] group-hover:bg-[#D4AF37]/20 transition-all duration-1000" />
      
      <div className="relative z-10">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-12 h-12 bg-[#D4AF37] rounded-2xl flex items-center justify-center shadow-2xl glow-gold">
            <Gift className="w-6 h-6 text-black" />
          </div>
          <div>
            <h3 className="text-xl font-serif italic font-bold text-white tracking-tight">
              Gana $50 USD para tu próximo despliegue
            </h3>
            <p className="text-[10px] font-bold text-[#D4AF37] uppercase tracking-[0.4em]">
              Global Viral Loop
            </p>
          </div>
        </div>

        <p className="text-sm text-zinc-400 mb-8 leading-relaxed max-w-md">
          Comparte este enlace con tu red global. Si activan un nodo, ambos reciben <span className="text-white font-bold">$50 USD de crédito</span>.
        </p>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 bg-black/40 border border-white/10 rounded-2xl px-6 py-4 flex items-center justify-between">
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Tu Código</span>
            <span className="text-lg font-mono font-bold text-[#D4AF37] tracking-widest">{discountCode}</span>
          </div>
          
          <a 
            href={`https://wa.me/?text=${shareMessage}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center px-8 py-4 bg-[#25D366] text-white font-bold rounded-2xl hover:scale-105 transition-all active:scale-95 shadow-2xl shadow-[#25D366]/20 group"
          >
            <MessageCircle className="w-5 h-5 mr-3 group-hover:rotate-12 transition-transform" />
            <span className="text-xs uppercase tracking-widest">Compartir en WhatsApp</span>
          </a>
        </div>
      </div>
    </motion.div>
  );
}
