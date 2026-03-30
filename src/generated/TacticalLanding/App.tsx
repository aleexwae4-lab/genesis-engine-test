import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";
import { 
  Shield, Zap, Target, Cpu, MessageSquare, Send, 
  Terminal, Radio, Map, Activity, Lock, ChevronRight,
  Menu, X, Globe, Crosshair, Radar, Sparkles, ArrowUpRight, ShieldCheck,
  TrendingUp, BarChart3, AlertTriangle, Briefcase
} from 'lucide-react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, AreaChart, Area 
} from 'recharts';
import FinancialSimulator from '../../components/FinancialSimulator';

import { globalBuilder } from '../../core/GeminiBuilder';

const Scanline = () => (
  <div className="fixed inset-0 pointer-events-none z-50 opacity-[0.03] bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%]" />
);

const CRTOverlay = () => (
  <div className="fixed inset-0 pointer-events-none z-[49] bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.2)_100%)]" />
);

const RadarDisplay = () => (
  <div className="relative w-48 h-48 sm:w-64 sm:h-64 border border-[#00E676]/20 rounded-full flex items-center justify-center overflow-hidden bg-black/40 backdrop-blur-xl glow-white">
    <div className="absolute inset-0 border border-[#00E676]/5 rounded-full scale-[0.75]" />
    <div className="absolute inset-0 border border-[#00E676]/5 rounded-full scale-[0.5]" />
    <div className="absolute inset-0 border border-[#00E676]/5 rounded-full scale-[0.25]" />
    <div className="absolute top-1/2 left-0 right-0 h-[1px] bg-[#00E676]/5" />
    <div className="absolute left-1/2 top-0 bottom-0 w-[1px] bg-[#00E676]/5" />
    
    {/* Sweeper */}
    <motion.div 
      animate={{ rotate: 360 }}
      transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
      className="absolute inset-0 origin-center bg-[conic-gradient(from_0deg,transparent_0deg,#00E676_20deg,transparent_40deg)] opacity-20"
    />
    
    {/* Blips */}
    <motion.div 
      animate={{ opacity: [0, 1, 0] }}
      transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
      className="absolute top-1/4 left-1/3 w-2 h-2 bg-[#00E676] rounded-full shadow-[0_0_12px_#00E676]"
    />
    <motion.div 
      animate={{ opacity: [0, 1, 0] }}
      transition={{ duration: 2, repeat: Infinity, delay: 1.2 }}
      className="absolute bottom-1/3 right-1/4 w-2 h-2 bg-[#00E676] rounded-full shadow-[0_0_12px_#00E676]"
    />
    
    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-[9px] font-mono text-[#00E676]/40 tracking-[0.3em] font-bold">
      SCANNING_CORE
    </div>
  </div>
);

const TacticalChat = () => {
  const [messages, setMessages] = useState([
    { role: 'system', content: 'SISTEMA OPERATIVO GÉNESIS INICIALIZADO. NÚCLEO IA EN LÍNEA.' },
    { role: 'ai', content: 'Comandante, los sistemas tácticos están al 100%. ¿Cuál es el siguiente objetivo de la misión?' }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;
    const userMsg = input;
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setInput('');
    setIsTyping(true);
    
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMsg })
      });
      const data = await response.json();
      const aiResponse = data.response || "ERROR EN LA COMUNICACIÓN TÁCTICA. REINTENTAR.";
      setMessages(prev => [...prev, { role: 'ai', content: aiResponse }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'ai', content: "INTERFERENCIA DETECTADA. CONEXIÓN CON EL NÚCLEO PERDIDA." }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="flex flex-col h-[500px] md:h-[600px] premium-blur rounded-[2rem] md:rounded-[3rem] overflow-hidden shadow-2xl border border-white/5 glow-white">
      <div className="px-6 md:px-8 py-4 md:py-6 bg-white/5 border-b border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-3 md:gap-4">
          <div className="w-2 h-2 md:w-2.5 md:h-2.5 bg-[#00E676] rounded-full animate-pulse shadow-[0_0_12px_#00E676]" />
          <span className="text-[9px] md:text-[10px] font-bold text-white uppercase tracking-[0.3em]">Centro de Comando IA</span>
        </div>
        <div className="flex gap-1.5 md:gap-2">
          <div className="w-1 md:w-1.5 h-4 md:h-5 bg-white/10 rounded-full" />
          <div className="w-1 md:w-1.5 h-4 md:h-5 bg-white/5 rounded-full" />
        </div>
      </div>
      
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6 md:space-y-8 font-sans text-xs md:text-sm custom-scrollbar">
        {messages.map((msg, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-[90%] md:max-w-[85%] p-4 md:p-5 rounded-2xl md:rounded-3xl ${
              msg.role === 'system' ? 'bg-white/5 text-zinc-500 italic text-[9px] md:text-[10px] text-center w-full tracking-widest' :
              msg.role === 'user' ? 'bg-white text-black font-semibold' :
              'bg-zinc-900/50 text-zinc-300 border border-white/5 backdrop-blur-md'
            }`}>
              {msg.role !== 'system' && (
                <div className="text-[8px] md:text-[9px] uppercase font-bold tracking-[0.2em] opacity-40 mb-2 md:mb-3">
                  {msg.role === 'user' ? 'COMMANDER' : 'GENESIS_AI'}
                </div>
              )}
              {msg.content}
            </div>
          </motion.div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-zinc-900/50 p-4 md:p-5 rounded-2xl md:rounded-3xl border border-white/5 flex gap-1.5">
              <div className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce" />
              <div className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce [animation-delay:0.2s]" />
              <div className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce [animation-delay:0.4s]" />
            </div>
          </div>
        )}
      </div>
      
      <div className="p-6 md:p-8 border-t border-white/5 bg-black/40 backdrop-blur-xl">
        <div className="relative flex items-center">
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="INGRESAR COMANDO..."
            disabled={isTyping}
            className="w-full bg-white/5 border border-white/10 rounded-xl md:rounded-2xl px-6 md:px-8 py-4 md:py-5 text-white font-sans text-xs md:text-sm focus:outline-none focus:border-white/20 transition-all placeholder:text-zinc-700 pr-16 md:pr-20"
          />
          <button 
            onClick={handleSend}
            disabled={isTyping || !input.trim()}
            className="absolute right-2 bg-white text-black p-3 md:p-3.5 rounded-lg md:rounded-xl hover:bg-zinc-200 transition-all disabled:opacity-30 shadow-xl"
          >
            <Send className="w-4 h-4 md:w-5 md:h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

const VentureSimulator = () => {
  const [idea, setIdea] = useState('');
  const [simulation, setSimulation] = useState<any>(null);
  const [isSimulating, setIsSimulating] = useState(false);

  const runSimulation = async () => {
    if (!idea.trim() || isSimulating) return;
    setIsSimulating(true);
    setSimulation(null);

    try {
      const response = await fetch('/api/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ saasIdea: idea })
      });
      const data = await response.json();
      setSimulation(data);
    } catch (error) {
      console.error("Simulation Error:", error);
    } finally {
      setIsSimulating(false);
    }
  };

  return (
    <div className="premium-blur p-8 md:p-12 rounded-[2.5rem] md:rounded-[4rem] border border-white/5 shadow-2xl glow-white">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 md:gap-0 mb-10 md:mb-12">
        <div className="flex items-center gap-4 md:gap-6">
          <div className="w-12 h-12 md:w-14 md:h-14 rounded-2xl bg-gradient-to-br from-[#00E676] to-[#00C853] flex items-center justify-center shadow-2xl">
            <TrendingUp className="w-6 h-6 md:w-8 md:h-8 text-black" />
          </div>
          <div>
            <h3 className="text-xl md:text-2xl font-serif italic font-bold text-white tracking-tight">Simulador de Mercado v1.0</h3>
            <p className="text-[9px] md:text-[10px] text-zinc-500 uppercase tracking-[0.3em] font-bold">Proyección de Crecimiento Algorítmica</p>
          </div>
        </div>
      </div>

      <div className="space-y-8 md:space-y-10">
        <div className="relative flex flex-col md:block">
          <input 
            type="text" 
            value={idea}
            onChange={(e) => setIdea(e.target.value)}
            placeholder="Describe tu idea de SaaS..."
            className="w-full bg-white/5 border border-white/10 rounded-2xl md:rounded-3xl px-6 md:px-10 py-5 md:py-6 text-white font-sans text-xs md:text-sm focus:outline-none focus:border-[#00E676]/40 transition-all placeholder:text-zinc-700"
          />
          <button 
            onClick={runSimulation}
            disabled={isSimulating || !idea.trim()}
            className="mt-4 md:mt-0 md:absolute md:right-3 md:top-3 md:bottom-3 px-8 md:px-10 py-4 md:py-0 bg-white text-black font-bold rounded-xl md:rounded-2xl hover:bg-zinc-200 transition-all disabled:opacity-30 flex items-center justify-center gap-3 text-[10px] md:text-xs uppercase tracking-widest"
          >
            {isSimulating ? 'SIMULANDO...' : 'PROYECTAR'}
            <Zap className="w-4 h-4" />
          </button>
        </div>

        <AnimatePresence>
          {simulation && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid lg:grid-cols-3 gap-8 md:gap-10"
            >
              <div className="lg:col-span-2 p-6 md:p-10 rounded-[2rem] md:rounded-[3rem] bg-black/40 border border-white/5 h-[300px] md:h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={simulation.projection}>
                    <defs>
                      <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#00E676" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#00E676" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                    <XAxis dataKey="month" stroke="#ffffff20" fontSize={10} tickLine={false} axisLine={false} />
                    <YAxis stroke="#ffffff20" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v}`} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0a0a0a', border: '1px solid #ffffff10', borderRadius: '12px' }}
                      itemStyle={{ color: '#00E676' }}
                    />
                    <Area type="monotone" dataKey="revenue" stroke="#00E676" fillOpacity={1} fill="url(#colorRevenue)" strokeWidth={3} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-1 gap-6">
                <div className="p-6 md:p-8 rounded-2xl md:rounded-3xl bg-white/5 border border-white/5">
                  <div className="flex items-center gap-3 mb-4">
                    <AlertTriangle className={`w-4 h-4 ${simulation.riskLevel === 'Low' ? 'text-emerald-400' : simulation.riskLevel === 'Medium' ? 'text-yellow-400' : 'text-red-400'}`} />
                    <span className="text-[9px] md:text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Nivel de Riesgo</span>
                  </div>
                  <p className="text-xl md:text-2xl font-serif italic text-white">{simulation.riskLevel}</p>
                </div>

                <div className="p-6 md:p-8 rounded-2xl md:rounded-3xl bg-white/5 border border-white/5">
                  <div className="flex items-center gap-3 mb-4">
                    <Briefcase className="w-4 h-4 text-[#00E676]" />
                    <span className="text-[9px] md:text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Potencial de Exit</span>
                  </div>
                  <p className="text-xl md:text-2xl font-serif italic text-white">{simulation.potentialExit}</p>
                </div>

                <div className="md:col-span-2 lg:col-span-1 space-y-4">
                  <span className="text-[9px] font-bold text-zinc-600 uppercase tracking-[0.3em]">Hitos Estratégicos</span>
                  {simulation.insights.map((insight: string, i: number) => (
                    <div key={i} className="flex gap-4 items-start">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#00E676] mt-1.5 shrink-0" />
                      <p className="text-[11px] md:text-xs text-zinc-400 leading-relaxed font-light">{insight}</p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

const MarketHeatmap = () => {
  const regions = [
    { name: 'Silicon Valley', activity: 98, trend: '+12%' },
    { name: 'London Tech', activity: 85, trend: '+5%' },
    { name: 'Singapore Hub', activity: 92, trend: '+8%' },
    { name: 'Berlin Creative', activity: 78, trend: '+3%' },
  ];

  return (
    <div className="premium-blur p-6 md:p-10 rounded-[2rem] md:rounded-[3rem] border border-white/5">
      <div className="flex items-center justify-between mb-8 md:mb-10">
        <h3 className="text-[9px] md:text-[10px] font-bold text-zinc-500 uppercase tracking-[0.4em]">Global Market Heatmap</h3>
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-red-500 rounded-full animate-ping" />
          <span className="text-[8px] md:text-[9px] font-bold text-red-500 uppercase tracking-widest">Live Feed</span>
        </div>
      </div>
      <div className="space-y-4 md:space-y-6">
        {regions.map((region, i) => (
          <div key={i} className="space-y-2">
            <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest">
              <span className="text-zinc-400">{region.name}</span>
              <span className="text-[#00E676]">{region.trend}</span>
            </div>
            <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                whileInView={{ width: `${region.activity}%` }}
                transition={{ duration: 1.5, delay: i * 0.2 }}
                className="h-full bg-gradient-to-r from-[#00E676] to-[#00C853]"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default function TacticalLanding() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-white/20 overflow-x-hidden">
      <Scanline />
      <CRTOverlay />

      {/* Background Orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-[#00E676]/5 rounded-full blur-[120px] animate-pulse-soft" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-white/5 rounded-full blur-[120px] animate-pulse-soft [animation-delay:2s]" />
      </div>

      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-[100] px-4 md:px-8 py-4 md:py-6">
        <div className="max-w-7xl mx-auto premium-blur px-6 md:px-8 py-3 md:py-4 rounded-full border border-white/5 flex items-center justify-between glow-white">
          <div className="flex items-center gap-3 md:gap-4 group cursor-pointer">
            <div className="w-8 h-8 md:w-10 md:h-10 bg-white rounded-lg md:rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-500 shadow-2xl">
              <Shield className="w-5 h-5 md:w-6 md:h-6 text-black" />
            </div>
            <span className="font-serif italic font-bold text-lg md:text-2xl tracking-tight">GÉNESIS <span className="text-zinc-500 hidden sm:inline">TÁCTICO</span></span>
          </div>

          <div className="hidden md:flex items-center gap-8 lg:gap-12 text-[9px] lg:text-[10px] font-bold uppercase tracking-[0.3em] text-zinc-500">
            {['Visión', 'Arsenal', 'Inteligencia', 'Legal'].map((item) => (
              <a key={item} href={`#${item.toLowerCase()}`} className="hover:text-white transition-colors relative group">
                {item}
                <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-[#00E676] transition-all group-hover:w-full" />
              </a>
            ))}
            <button 
              onClick={() => document.getElementById('vision')?.scrollIntoView({ behavior: 'smooth' })}
              className="bg-white text-black px-6 lg:px-8 py-2 md:py-2.5 rounded-full font-bold hover:scale-105 transition-all shadow-2xl"
            >
              DESPLEGAR
            </button>
          </div>

          <button className="md:hidden text-white p-2" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="md:hidden mt-4 mx-4 premium-blur rounded-[2rem] border border-white/10 p-8 space-y-8 glow-white"
            >
              {['Visión', 'Arsenal', 'Inteligencia', 'Legal'].map((item) => (
                <a 
                  key={item} 
                  href={`#${item.toLowerCase()}`} 
                  onClick={() => setIsMenuOpen(false)}
                  className="block text-[10px] font-bold uppercase tracking-[0.4em] text-zinc-400 hover:text-[#00E676] transition-colors"
                >
                  {item}
                </a>
              ))}
              <button 
                onClick={() => {
                  setIsMenuOpen(false);
                  document.getElementById('vision')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="w-full bg-white text-black py-4 rounded-2xl font-bold text-[10px] uppercase tracking-widest"
              >
                DESPLEGAR AHORA
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Hero Section */}
      <section id="vision" className="relative pt-32 md:pt-48 pb-20 md:pb-32 px-6 md:px-8 overflow-hidden">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 md:gap-24 items-center">
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="inline-flex items-center gap-3 px-4 md:px-5 py-2 rounded-full bg-white/5 border border-white/10 text-white text-[9px] md:text-[10px] font-bold uppercase tracking-[0.4em] mb-8 md:mb-12">
              <div className="w-2 h-2 bg-[#00E676] rounded-full animate-pulse shadow-[0_0_12px_#00E676]" />
              Protocolo: Dominio Digital v3.1
            </div>
            <h1 className="text-4xl sm:text-6xl md:text-8xl lg:text-9xl font-serif italic font-bold leading-[0.9] mb-6 md:mb-12 tracking-tighter text-white">
              Construye <br />
              <span className="text-zinc-500">Imperios</span> <br />
              Digitales.
            </h1>
            <p className="text-zinc-400 text-base md:text-xl mb-8 md:mb-14 max-w-lg leading-relaxed font-light">
              La primera Venture Builder AI de grado militar. Validamos, diseñamos y desplegamos tu próximo SaaS multimillonario en segundos.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 md:gap-8">
              <button 
                onClick={() => document.getElementById('arsenal')?.scrollIntoView({ behavior: 'smooth' })}
                className="px-8 md:px-12 py-5 md:py-6 bg-white text-black font-bold rounded-full hover:scale-105 transition-all flex items-center justify-center gap-4 group shadow-2xl text-[10px] md:text-xs uppercase tracking-widest"
              >
                INICIAR OPERACIÓN <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              <button 
                onClick={() => document.getElementById('intelligence')?.scrollIntoView({ behavior: 'smooth' })}
                className="px-8 md:px-12 py-5 md:py-6 border border-white/10 text-white font-bold rounded-full hover:bg-white/5 transition-all text-[10px] md:text-xs uppercase tracking-widest"
              >
                VER PROTOCOLOS
              </button>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex justify-center items-center"
          >
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,230,118,0.15)_0%,transparent_70%)] animate-pulse-soft" />
            <div className="scale-90 sm:scale-100">
              <RadarDisplay />
            </div>
            
            {/* Floating Data Cards */}
            <motion.div 
              animate={{ y: [0, -15, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -top-4 md:-top-12 -right-4 md:-right-12 p-3 md:p-6 premium-blur border border-white/10 rounded-xl md:rounded-3xl shadow-2xl glow-white"
            >
              <div className="text-[7px] md:text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-1 md:mb-2">STATUS_CORE</div>
              <div className="text-[#00E676] font-mono font-bold text-[10px] md:text-sm tracking-widest">ENCRIPTADO_AES256</div>
            </motion.div>
            
            <motion.div 
              animate={{ y: [0, 15, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 1 }}
              className="absolute -bottom-4 md:-bottom-12 -left-4 md:-left-12 p-3 md:p-6 premium-blur border border-white/10 rounded-xl md:rounded-3xl shadow-2xl glow-white"
            >
              <div className="text-[7px] md:text-[9px] font-bold text-zinc-500 uppercase tracking-widest mb-1 md:mb-2">THREAT_LEVEL</div>
              <div className="text-red-500 font-mono font-bold text-[10px] md:text-sm tracking-widest">CRITICAL_ALERT</div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="arsenal" className="py-32 md:py-48 px-6 md:px-8 relative">
        <div className="max-w-7xl mx-auto">
          <div className="mb-16 md:mb-24 text-center">
            <h2 className="text-[10px] md:text-[11px] font-bold text-[#00E676] uppercase tracking-[0.5em] mb-4 md:mb-6">Arsenal de Élite</h2>
            <p className="text-4xl md:text-6xl font-serif italic text-white tracking-tight">Ingeniería para la Soberanía Digital</p>
          </div>

          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-8 md:gap-10">
            {[
              { icon: Shield, title: "Blindaje Zero-Trust", desc: "Arquitectura de seguridad impenetrable que verifica cada acceso de forma granular." },
              { icon: Zap, title: "Respuesta Instantánea", desc: "Latencia de milisegundos para operaciones críticas globales en el Edge." },
              { icon: Cpu, title: "Núcleo IA Avanzado", desc: "Motor de razonamiento táctico para toma de decisiones autónoma y estratégica." },
              { icon: Globe, title: "Red Global Mesh", desc: "Conectividad distribuida sin puntos únicos de fallo, resiliente a ataques." },
              { icon: Lock, title: "Cifrado Quantum-Ready", desc: "Protección de datos preparada para la era de la computación post-cuántica." },
              { icon: Crosshair, title: "Precisión Quirúrgica", desc: "Despliegue de microservicios con exactitud absoluta y escalabilidad infinita." }
            ].map((feature, i) => (
              <motion.div 
                key={i}
                whileHover={{ y: -15, scale: 1.02 }}
                className="p-8 md:p-12 premium-blur rounded-[2.5rem] md:rounded-[3rem] border border-white/5 transition-all group glow-white"
              >
                <div className="w-14 h-14 md:w-16 md:h-16 bg-white/5 rounded-2xl flex items-center justify-center mb-8 md:mb-10 group-hover:bg-white/10 transition-colors border border-white/10 shadow-xl">
                  <feature.icon className="w-6 h-6 md:w-8 md:h-8 text-white" />
                </div>
                <h3 className="text-xl md:text-2xl font-bold mb-4 md:mb-6 text-white tracking-tight">{feature.title}</h3>
                <p className="text-zinc-500 text-xs md:text-sm leading-relaxed font-light">{feature.desc}</p>
              </motion.div>
            ))}
          </div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            className="grid lg:grid-cols-2 gap-8 md:gap-10 mt-24 md:mt-32"
          >
            <MarketHeatmap />
            <div className="premium-blur p-8 md:p-10 rounded-[2.5rem] md:rounded-[3rem] border border-white/5 flex flex-col justify-center items-center text-center space-y-6">
              <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                <Radar className="w-8 h-8 md:w-10 md:h-10 text-[#00E676] animate-pulse" />
              </div>
              <h4 className="text-xl md:text-2xl font-serif italic text-white">Oportunidades Detectadas</h4>
              <p className="text-xs md:text-sm text-zinc-500 max-w-xs leading-relaxed">
                Nuestros algoritmos han identificado 14 brechas de mercado en el sector B2B Enterprise.
              </p>
              <button 
                onClick={() => document.getElementById('intelligence')?.scrollIntoView({ behavior: 'smooth' })}
                className="text-[9px] md:text-[10px] font-bold text-[#00E676] uppercase tracking-[0.4em] hover:text-white transition-colors"
              >
                Ver Reporte de Brechas →
              </button>
            </div>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="mt-24 md:mt-32"
          >
            <FinancialSimulator />
          </motion.div>
        </div>
      </section>

      {/* Venture Simulator Section */}
      <section className="py-32 px-8 relative">
        <div className="max-w-7xl mx-auto">
          <VentureSimulator />
        </div>
      </section>

      {/* AI Intelligence Section */}
      <section id="intelligence" className="py-24 md:py-48 px-6 md:px-8 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_50%,rgba(0,230,118,0.05)_0%,transparent_50%)]" />
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 md:gap-32 items-center">
          <div className="space-y-8 md:space-y-12">
            <div className="space-y-6">
              <h2 className="text-3xl md:text-6xl font-serif italic font-bold tracking-tight leading-[1.1]">
                Inteligencia <span className="text-zinc-500">Centralizada</span>. <br />
                Comando <span className="text-[#00E676]">Descentralizado</span>.
              </h2>
              <p className="text-zinc-400 text-sm md:text-lg leading-relaxed font-light max-w-xl">
                Nuestra IA no solo monitorea, sino que predice y neutraliza amenazas antes de que se materialicen. El Centro de Comando Génesis es el cerebro de su infraestructura digital.
              </p>
            </div>
            
            <div className="grid gap-3 md:gap-6">
              {[
                "Monitoreo de red en tiempo real 24/7",
                "Detección de anomalías mediante Deep Learning",
                "Auto-reparación de microservicios críticos",
                "Protocolos de evacuación de datos automáticos"
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 md:gap-5 group">
                  <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-[#00E676] rounded-full group-hover:scale-150 transition-transform shadow-[0_0_8px_#00E676]" />
                  <span className="text-[10px] md:text-sm font-bold text-zinc-300 uppercase tracking-widest">{item}</span>
                </div>
              ))}
            </div>
          </div>
          
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative"
          >
            <div className="absolute -inset-10 bg-[#00E676]/5 blur-[100px] rounded-full opacity-30 animate-pulse-soft" />
            <TacticalChat />
          </motion.div>
        </div>
      </section>

      {/* Legal Protection Section */}
      <section id="legal" className="py-24 md:py-32 px-6 md:px-8 relative border-t border-white/5">
        <div className="max-w-4xl mx-auto space-y-12">
          <div className="text-center space-y-4">
            <ShieldCheck className="w-12 h-12 text-[#00E676] mx-auto mb-6" />
            <h2 className="text-3xl md:text-5xl font-serif italic font-bold text-white tracking-tight">Protección Legal y Ética</h2>
            <p className="text-[10px] md:text-[11px] font-bold text-zinc-500 uppercase tracking-[0.5em]">Protocolos de Seguridad Jurídica</p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="p-8 premium-blur rounded-3xl border border-white/5 space-y-4">
              <h4 className="text-lg font-bold text-white uppercase tracking-widest flex items-center gap-3">
                <Lock className="w-4 h-4 text-[#00E676]" />
                Privacidad de Datos
              </h4>
              <p className="text-xs text-zinc-400 leading-relaxed font-light">
                Cumplimiento estricto de GDPR y CCPA. Sus datos y modelos de negocio están cifrados bajo protocolos AES-256 de grado militar. No compartimos información con terceros sin autorización explícita.
              </p>
            </div>
            <div className="p-8 premium-blur rounded-3xl border border-white/5 space-y-4">
              <h4 className="text-lg font-bold text-white uppercase tracking-widest flex items-center gap-3">
                <Shield className="w-4 h-4 text-[#00E676]" />
                Propiedad Intelectual
              </h4>
              <p className="text-xs text-zinc-400 leading-relaxed font-light">
                Todo el código, diseño y estrategia generada por GÉNESIS AI pertenece al 100% al usuario final. Actuamos como un motor de co-creación, no como propietarios de su visión.
              </p>
            </div>
            <div className="p-8 premium-blur rounded-3xl border border-white/5 space-y-4">
              <h4 className="text-lg font-bold text-white uppercase tracking-widest flex items-center gap-3">
                <Cpu className="w-4 h-4 text-[#00E676]" />
                Ética de IA
              </h4>
              <p className="text-xs text-zinc-400 leading-relaxed font-light">
                Nuestros modelos están entrenados para evitar sesgos y promover la transparencia. Cada decisión algorítmica es auditable y sigue los estándares internacionales de IA responsable.
              </p>
            </div>
            <div className="p-8 premium-blur rounded-3xl border border-white/5 space-y-4">
              <h4 className="text-lg font-bold text-white uppercase tracking-widest flex items-center gap-3">
                <AlertTriangle className="w-4 h-4 text-[#00E676]" />
                Descargo de Responsabilidad
              </h4>
              <p className="text-xs text-zinc-400 leading-relaxed font-light">
                GÉNESIS AI es una herramienta de asistencia estratégica. Los resultados de mercado son proyecciones basadas en datos históricos y no garantizan retornos financieros específicos.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-16 md:py-24 px-6 md:px-8 border-t border-white/5 bg-black/40 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-12 md:gap-16">
          <div className="flex items-center gap-4 group cursor-pointer">
            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shadow-2xl">
              <Shield className="w-5 h-5 text-black" />
            </div>
            <span className="font-serif italic font-bold text-xl tracking-tight">GÉNESIS <span className="text-zinc-500">TÁCTICO</span></span>
          </div>
          
          <div className="flex flex-wrap justify-center gap-8 md:gap-12 text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] text-zinc-500">
            {['Privacidad', 'Términos', 'Soporte'].map((item) => (
              <a key={item} href="#legal" className="hover:text-white transition-colors">{item}</a>
            ))}
          </div>

          <div className="text-[9px] md:text-[10px] font-bold text-zinc-700 uppercase tracking-[0.3em] text-center md:text-right">
            © 2026 OPERACIÓN GÉNESIS. TODOS LOS DERECHOS RESERVADOS.
          </div>
        </div>
      </footer>
    </div>
  );
}
