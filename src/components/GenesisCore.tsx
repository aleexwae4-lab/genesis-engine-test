import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Shield, Activity, Server, Database, Lock, Terminal, Zap, Globe, Users, DollarSign, Cpu } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

const mockData = [
  { time: '00:00', requests: 120, latency: 45 },
  { time: '04:00', requests: 80, latency: 42 },
  { time: '08:00', requests: 450, latency: 55 },
  { time: '12:00', requests: 890, latency: 65 },
  { time: '16:00', requests: 1200, latency: 85 },
  { time: '20:00', requests: 600, latency: 50 },
  { time: '24:00', requests: 150, latency: 44 },
];

export default function GenesisCore() {
  const [isBooting, setIsBooting] = useState(true);
  const [idea, setIdea] = useState('');
  const [projectId, setProjectId] = useState<string | null>(null);
  const [projectStatus, setProjectStatus] = useState<any>(null);

  const handleOrchestrate = async () => {
    if (!idea) return;
    try {
      const response = await fetch('/api/orchestrate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idea }),
      });
      const data = await response.json();
      setProjectId(data.projectId);
    } catch (error) {
      console.error('Orchestration failed:', error);
    }
  };

  useEffect(() => {
    if (!projectId) return;
    const interval = setInterval(async () => {
      const response = await fetch(`/api/status/${projectId}`);
      const data = await response.json();
      setProjectStatus(data);
      if (data.state === 'COMPLETED' || data.state === 'FAILED') clearInterval(interval);
    }, 2000);
    return () => clearInterval(interval);
  }, [projectId]);

  useEffect(() => {
    const timer = setTimeout(() => setIsBooting(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  if (isBooting) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center text-[#00E676] font-mono">
        <Shield className="w-16 h-16 animate-pulse mb-8" />
        <div className="text-2xl tracking-[0.5em] uppercase font-bold">Autenticando Comandante...</div>
        <div className="mt-4 text-xs text-zinc-500">Verificando Zero-Trust Middleware</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-200 font-mono selection:bg-[#00E676] selection:text-black">
      {/* Top Navigation */}
      <nav className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 bg-zinc-900 rounded-none border border-zinc-700 flex items-center justify-center">
              <Shield className="w-4 h-4 text-[#00E676]" />
            </div>
            <span className="text-sm tracking-[0.2em] font-bold text-white">GÉNESIS_CORE_OS</span>
            <span className="px-2 py-0.5 bg-[#00E676]/10 text-[#00E676] text-[10px] uppercase tracking-widest border border-[#00E676]/20">
              Nivel_Comandante
            </span>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 text-xs text-zinc-500">
              <div className="w-2 h-2 bg-[#00E676] animate-pulse" />
              SISTEMAS_EN_LÍNEA
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-12 space-y-8">
        {/* Header */}
        <div className="border-l-4 border-[#00E676] pl-6">
          <h1 className="text-3xl font-bold mb-2 text-white tracking-tight">CENTRO_DE_COMANDO</h1>
          <p className="text-zinc-500 text-sm">Monitoreo industrial de despliegues y capital en tiempo real.</p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
          {[
            { label: 'MRR_ACTIVO', value: '$124,500', icon: DollarSign, color: 'text-[#00E676]' },
            { label: 'DESPLIEGUES', value: '1,284', icon: Server, color: 'text-white' },
            { label: 'USUARIOS', value: '45.2k', icon: Users, color: 'text-white' },
            { label: 'LATENCIA', value: '42ms', icon: Activity, color: 'text-white' },
          ].map((stat, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="p-6 border border-zinc-800 bg-zinc-900/30"
            >
              <div className="flex items-center justify-between mb-4">
                <span className="text-[10px] text-zinc-500 uppercase tracking-widest">{stat.label}</span>
                <stat.icon className={`w-4 h-4 ${stat.color}`} />
              </div>
              <div className="text-2xl font-bold text-white">{stat.value}</div>
            </motion.div>
          ))}
        </div>

        {/* Infrastructure Control Panel */}
        {projectId && (
          <div className="p-8 border border-zinc-800 bg-zinc-900/30">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-sm uppercase tracking-widest text-zinc-400">CONTROL_INFRAESTRUCTURA_ALTO_MANDO</h3>
              <Globe className="w-4 h-4 text-[#00E676]" />
            </div>
            <div className="flex gap-4">
              <button onClick={() => fetch('/api/infra/deploy-vercel', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ projectId }) })} className="px-6 py-3 bg-zinc-800 text-white border border-zinc-700 hover:bg-zinc-700 transition text-xs font-bold">DEPLOY_VERCEL</button>
              <button onClick={() => fetch('/api/infra/deploy-cloudrun', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ projectId }) })} className="px-6 py-3 bg-zinc-800 text-white border border-zinc-700 hover:bg-zinc-700 transition text-xs font-bold">DEPLOY_CLOUD_RUN</button>
              <button onClick={() => fetch('/api/infra/push-github', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ projectId }) })} className="px-6 py-3 bg-zinc-800 text-white border border-zinc-700 hover:bg-zinc-700 transition text-xs font-bold">PUSH_GITHUB</button>
            </div>
          </div>
        )}

        {/* Agent Orchestrator */}
        <div className="p-8 border border-zinc-800 bg-zinc-900/30">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-sm uppercase tracking-widest text-zinc-400">MOTOR_AGENTES_IA</h3>
            <Zap className="w-4 h-4 text-[#00E676]" />
          </div>
          <div className="flex gap-4">
            <input 
              type="text" 
              placeholder="Idea de Startup..." 
              className="flex-1 bg-zinc-950 border border-zinc-800 px-4 py-3 text-sm focus:outline-none focus:border-[#00E676]"
              onChange={(e) => setIdea(e.target.value)}
            />
            <button 
              onClick={handleOrchestrate}
              className="px-6 py-3 bg-[#00E676] text-black font-bold hover:bg-[#00E676]/90 transition text-sm"
            >
              EJECUTAR_PROCESO
            </button>
          </div>
          {projectStatus && (
            <div className="mt-6 p-4 bg-zinc-950 border border-zinc-800 text-xs text-zinc-400 whitespace-pre-wrap">
              <div className="font-bold text-[#00E676] mb-2">ESTADO: {projectStatus.state}</div>
              <div className="text-zinc-600">LOGS:</div>
              {projectStatus.agentLogs.map((log: string, i: number) => <div key={i}>{log}</div>)}
            </div>
          )}
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-2">
          <div className="lg:col-span-2 p-8 border border-zinc-800 bg-zinc-900/30">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-sm uppercase tracking-widest text-zinc-400">TRÁFICO_GLOBAL_24H</h3>
              <Globe className="w-4 h-4 text-zinc-500" />
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={mockData}>
                  <defs>
                    <linearGradient id="colorRequests" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00E676" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#00E676" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#222" vertical={false} />
                  <XAxis dataKey="time" stroke="#444" tick={{fill: '#444', fontSize: 10}} tickLine={false} axisLine={false} />
                  <YAxis stroke="#444" tick={{fill: '#444', fontSize: 10}} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#000', borderColor: '#333', borderRadius: '0px' }}
                    itemStyle={{ color: '#00E676', fontSize: '12px' }}
                  />
                  <Area type="monotone" dataKey="requests" stroke="#00E676" strokeWidth={1} fillOpacity={1} fill="url(#colorRequests)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="p-8 border border-zinc-800 bg-zinc-900/30 flex flex-col">
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-sm uppercase tracking-widest text-zinc-400">ESTADO_SISTEMA</h3>
              <Terminal className="w-4 h-4 text-zinc-500" />
            </div>
            <div className="flex-1 space-y-2">
              {[
                { name: 'MOTOR_TRANSACCIONAL', status: 'OPERATIVO', icon: Zap },
                { name: 'BÓVEDA_POSTGRES', status: 'SINCRONIZADA', icon: Database },
                { name: 'ZERO_TRUST_PROXY', status: 'ACTIVO', icon: Lock },
                { name: 'GEMINI_3.1_PRO', status: 'CONECTADO', icon: Cpu },
              ].map((sys, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-zinc-950 border border-zinc-800">
                  <div className="flex items-center gap-3">
                    <sys.icon className="w-3 h-3 text-zinc-600" />
                    <span className="text-xs text-zinc-400">{sys.name}</span>
                  </div>
                  <span className="text-[10px] uppercase tracking-widest text-[#00E676]">{sys.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
