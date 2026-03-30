import React, { useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface SimulationData {
  market_viability_score: number;
  critical_success_factor: string;
  months: { month: number; mrr_usd: number; active_users: number }[];
}

export default function FinancialSimulator() {
  const [idea, setIdea] = useState('');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<SimulationData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSimulate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!idea) return;
    
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ saasIdea: idea }),
      });

      if (!res.ok) throw new Error('Fallo en el enlace con el Núcleo IA.');
      
      const result = await res.json();
      setData(result);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#0A0A0A] border border-gray-800 p-6 rounded-2xl shadow-2xl max-w-4xl mx-auto w-full font-sans text-gray-200">
      <h2 className="text-2xl font-bold text-white mb-1 tracking-tight">Simulador de Mercado v1.0</h2>
      <p className="text-xs text-gray-500 mb-6 uppercase tracking-widest">Proyección de Crecimiento Algorítmica</p>

      <form onSubmit={handleSimulate} className="flex gap-3 mb-8">
        <input
          type="text"
          value={idea}
          onChange={(e) => setIdea(e.target.value)}
          placeholder="Describe tu idea de SaaS (Ej. CRM para dentistas en Zapopan)..."
          className="flex-1 bg-[#121212] border border-gray-700 text-white rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[#10B981] transition-all"
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-[#10B981] text-black font-bold px-6 py-3 rounded-xl hover:bg-[#059669] hover:text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          {loading ? (
            <span className="animate-pulse">Calculando...</span>
          ) : (
            <>
              PROYECTAR
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
            </>
          )}
        </button>
      </form>

      {error && <div className="text-red-400 bg-red-900/20 p-4 rounded-xl mb-6 text-sm border border-red-900/50">{error}</div>}

      {data && (
        <div className="animate-fade-in-up">
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-[#121212] border border-gray-800 p-4 rounded-xl">
              <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Viabilidad de Mercado</p>
              <p className={`text-3xl font-extrabold ${data.market_viability_score > 70 ? 'text-[#10B981]' : 'text-yellow-500'}`}>
                {data.market_viability_score}%
              </p>
            </div>
            <div className="bg-[#121212] border border-gray-800 p-4 rounded-xl">
              <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Factor Crítico (Alpha)</p>
              <p className="text-sm text-gray-300 leading-tight">{data.critical_success_factor}</p>
            </div>
          </div>

          <div className="h-72 w-full mt-8">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.months} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorMrr" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" vertical={false} />
                <XAxis dataKey="month" stroke="#4B5563" tick={{fill: '#9CA3AF', fontSize: 12}} tickLine={false} axisLine={false} tickFormatter={(val) => `Mes ${val}`}/>
                <YAxis stroke="#4B5563" tick={{fill: '#9CA3AF', fontSize: 12}} tickLine={false} axisLine={false} tickFormatter={(val) => `$${val/1000}k`}/>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', borderRadius: '8px', color: '#F3F4F6' }}
                  itemStyle={{ color: '#10B981', fontWeight: 'bold' }}
                  formatter={(value: number) => [`$${value.toLocaleString()} USD`, 'MRR Proyectado']}
                  labelFormatter={(label) => `Mes ${label}`}
                />
                <Area type="monotone" dataKey="mrr_usd" stroke="#10B981" strokeWidth={3} fillOpacity={1} fill="url(#colorMrr)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
