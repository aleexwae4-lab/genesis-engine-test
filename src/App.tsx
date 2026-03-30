import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import TacticalLanding from './generated/TacticalLanding/App';
import GenesisCore from './components/GenesisCore';
import { globalMutex } from './core/VFSMutex';
import { globalCollaboration } from './core/Collaboration';
import { WebContainerManager } from './core/WebContainerManager';
import { globalBuilder } from './core/GeminiBuilder';
import { CodeEditor } from './components/CodeEditor';
import { 
  Activity, Cpu, Database, Lock, ShieldAlert, Zap, Server, Play, 
  DollarSign, Network, Globe, ShieldCheck, MessageSquare, Send, 
  TerminalSquare, Download, CloudLightning, Github, Settings, Eye, X,
  Terminal, Package, ArrowUpRight, Shield, Sparkles, Target, Paperclip, FileText, Trash2, ShoppingCart, BarChart3,
  TrendingDown, TrendingUp, Clock, CreditCard, Truck, Radar
} from 'lucide-react';
import { useCartStore } from './store/useCartStore';
import { CheckoutForm } from './components/CheckoutForm';
import { SuccessPage } from './components/SuccessPage';
import { SEO } from './components/SEO';
import GlobalPulse from './components/GlobalPulse';
import { HelmetProvider } from 'react-helmet-async';

import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, AreaChart, Area 
} from 'recharts';

const NoiseOverlay = () => (
  <div className="noise-overlay" />
);

const ArchitecturalLine = () => (
  <div className="architectural-line my-12" />
);

export default function App() {
  const [logs, setLogs] = useState<string>('');
  const [command, setCommand] = useState<string>('');
  const [activeLocks, setActiveLocks] = useState<{path: string, agent: string}[]>([]);
  const [isStressTesting, setIsStressTesting] = useState(false);
  const [hasProject, setHasProject] = useState(false);
  const [showEditor, setShowEditor] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [startupData, setStartupData] = useState<any>(null);
  const [debateFeed, setDebateFeed] = useState<any[]>([]);
  const [isBriefingPlaying, setIsBriefingPlaying] = useState(false);
  const [isGhostMode, setIsGhostMode] = useState(false);
  const [showPitchDeck, setShowPitchDeck] = useState(false);
  const [viralLoop, setViralLoop] = useState<string | null>(null);
  const [marketSimulation, setMarketSimulation] = useState<any>(null);
  const [ventureScore, setVentureScore] = useState<string>('A+');
  const [isAutopilotActive, setIsAutopilotActive] = useState(false);
  const [autopilotMessage, setAutopilotMessage] = useState<string | null>(null);
  const [infraStatus, setInfraStatus] = useState<any>(null);
  const [inventory, setInventory] = useState<any[]>([]);
  const [orderSuccessId, setOrderSuccessId] = useState<string | null>(null);
  const { items, addItem, removeItem, getTotal } = useCartStore();
  const [healthMetrics, setHealthMetrics] = useState({
    uptime: '99.99%',
    latency: '24ms',
    securityScore: '98/100',
    activeUsers: 0
  });
  const [vercelToken, setVercelToken] = useState('');
  const [githubToken, setGithubToken] = useState('');
  const [attachments, setAttachments] = useState<{name: string, data: string, mimeType: string}[]>([]);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  
  const [metrics, setMetrics] = useState({
    cacheHits: 0,
    tokensSaved: 0,
    activeAgents: 4,
    uptime: 0,
    microservicesGenerated: 0,
    apiCost: 0.00
  });

  // Simple routing for Genesis Core
  const [currentPath, setCurrentPath] = useState(window.location.pathname);

  useEffect(() => {
    const handleLocationChange = () => setCurrentPath(window.location.pathname);
    window.addEventListener('popstate', handleLocationChange);
    return () => window.removeEventListener('popstate', handleLocationChange);
  }, []);

  if (currentPath === '/genesis-core' || currentPath === '/simulator') {
    return <GenesisCore />;
  }

  // Analytics Funnel Tracker
  const trackEvent = (eventName: string, data?: any) => {
    console.log(`[ANALYTICS] Event: ${eventName}`, data);
    // In a real app, this would send data to PostHog/GA4
  };

  useEffect(() => {
    if (hasProject) trackEvent('view_store');
  }, [hasProject]);

  // Uptime timer & Init
  useEffect(() => {
    // Fase 4: Zero-Trust Boot
    WebContainerManager.bootZeroTrustEnvironment({ SUPABASE_URL: '***', STRIPE_KEY: '***' })
      .then(() => setLogs(">>> [Fase 4] Zero-Trust Memory Vault Initialized. COOP/COEP Headers Active. <<<\n>>> WAITING FOR COMMAND... <<<"));

    const uptimeInterval = setInterval(() => {
      setMetrics(prev => ({ ...prev, uptime: prev.uptime + 1 }));
    }, 1000);

    // Fetch Infra Status (Middleware Test)
    const fetchInfra = async () => {
      await new Promise(resolve => setTimeout(resolve, 1000));
      try {
        const res = await fetch('/api/health');
        if (!res.ok) throw new Error(`Infra check failed with status: ${res.status}`);
        const data = await res.json();
        setInfraStatus(data);
      } catch (e) {
        console.error("Infra check failed", e);
        setInfraStatus({ status: 'error', error: e instanceof Error ? e.message : 'Unknown error' });
      }
    };

    // Fetch Inventory (Postgres Test)
    const fetchInventory = async () => {
      try {
        const res = await fetch('/api/inventory');
        const data = await res.json();
        setInventory(data);
      } catch (e) {
        console.error("Inventory fetch failed", e);
      }
    };

    fetchInfra();
    fetchInventory();
    const infraInterval = setInterval(fetchInfra, 5000);

    return () => {
      clearInterval(uptimeInterval);
      clearInterval(infraInterval);
    };
  }, []);

  // Sync tokens with builder
  useEffect(() => {
    globalBuilder.setTokens({
      vercelToken: vercelToken || undefined,
      githubToken: githubToken || undefined
    });
  }, [vercelToken, githubToken]);

  const generateReport = () => {
    const report = `
[EXECUTIVE STRATEGIC DOSSIER - LEVEL: TOP SECRET]
--------------------------------------------------
IDENTIFIER: VENTURE-GENESIS-2026-X
DATE: ${new Date().toISOString()}
STATUS: OPERATIONAL (ELITE ARCHITECT MODE)
UPTIME: ${formatUptime(metrics.uptime)}
ACCUMULATED CAPITAL: $${metrics.apiCost.toFixed(3)}
VENTURE ASSETS IN VAULT: ${metrics.microservicesGenerated}
--------------------------------------------------

[STRATEGIC AGENT STATUS - ELITE UNIT]
- ARCHITECT ALPHA: ACTIVE - Orchestrating dynamic AST.
- CODER BETA: ACTIVE - Injecting core business logic.
- DEVOPS GAMMA: ACTIVE - Synchronizing Vercel/GitHub Private.
- SECURITY DELTA: ACTIVE - Monitoring Zero-Trust Vault.

[CORE ARCHITECTURE & SECURITY]
- LLM CORE: Gemini 3.1 Pro (Strategic-Ready) - STATUS: OPTIMIZED
- VFS MUTEX: Real-time concurrency control - STATUS: ACTIVE
- ZERO-TRUST: Isolated Environment (COOP/COEP) - STATUS: SECURED
- SHA-256 CORE: 8f3e2a1b9c0d... (VERIFIED)
- ENCRYPTION: AES-256-GCM (End-to-End) - STATUS: ARMED

[TACTICAL INFRASTRUCTURE]
- VERCEL ENTERPRISE: API v13 Integration - STATUS: ${vercelToken ? 'CONNECTED' : 'WAITING_FOR_TOKEN'}
- GITHUB PRIVATE: Secure Repo Creation - STATUS: ${githubToken ? 'CONNECTED' : 'WAITING_FOR_TOKEN'}
- ARCHITECT EXPLORER: Monaco Editor v0.34.1 - STATUS: READY
- VIRTUAL FS: WebContainer Node.js Engine - STATUS: RUNNING

[TECHNICAL MISSION ACHIEVEMENTS]
1. Generation of functional MVPs in < 60s with 0% syntax error.
2. Modular architecture based on Micro-Frontends and Atomic Design.
3. Automated injection of payment gateways (Stripe) and Auth (Firebase).
4. Distributed state synchronization via WebRTC and Yjs.

[STRATEGIC PROJECTION / VC INSIGHTS]
- ESTIMATED ROI: 15x in 12 months (Base Scenario).
- MARKET DOMINANCE: High-frequency Vertical SaaS.
- SCALABILITY: Elastic infrastructure without human intervention.
- COMPETITIVE ADVANTAGE: Time-to-Market reduced by 99.4%.

>>> [END OF DOSSIER - CONFIDENTIAL] <<<
--------------------------------------------------
`;
    setLogs(prev => prev + report);
    setShowReport(true);
  };

  const executeCommand = async (cmd: string) => {
    if (!cmd.trim() || isStressTesting) return;
    setIsStressTesting(true);
    setCommand('');
    
    setLogs(prev => prev + `\n\n> USER_PROMPT: "${cmd}"\n${attachments.length > 0 ? `> ATTACHMENTS: ${attachments.map(a => a.name).join(', ')}\n` : ''}`);
    
    const projectName = cmd.split(' ').slice(0, 2).join('_').replace(/[^a-zA-Z0-9_]/g, '') || 'Custom_SaaS';
    const file = `/vpc/startups/${projectName}/infrastructure.ts`;
    
    const release = await globalMutex.acquire(file, 'Meta-Orchestrator');
    setActiveLocks(globalMutex.getActiveLocks());
    
    try {
      const blueprint = await globalBuilder.buildProject(cmd, (msg) => {
        setLogs(prev => prev + `${msg}\n`);
      }, attachments);
      
      setLogs(prev => prev + `>>> GÉNESIS COMPLETADA: Ecosistema ${blueprint.name} listo para operar. <<<\n`);
      setHasProject(true);
      setStartupData(blueprint);
      if (blueprint.debate) {
        setDebateFeed(blueprint.debate);
      }
      
      // Generate Viral Loop in background
      globalBuilder.generateViralLoop(cmd).then(setViralLoop);
      globalBuilder.generateMarketSimulation(cmd).then(setMarketSimulation);
      
      // Randomly assign a high grade for the "Surprise" factor
      const grades = ['S+', 'S', 'A++', 'A+'];
      setVentureScore(grades[Math.floor(Math.random() * grades.length)]);

      setAttachments([]); // Clear attachments after success
      
      setMetrics(prev => ({
        ...prev,
        microservicesGenerated: prev.microservicesGenerated + blueprint.files.length,
        apiCost: prev.apiCost + 0.15, // Simulated cost for the LLM call
        tokensSaved: prev.tokensSaved + 1500
      }));
    } catch (error: any) {
      setLogs(prev => prev + `[ERROR CRÍTICO] ${error.message}\n`);
    }

    release();
    setActiveLocks(globalMutex.getActiveLocks());
    setIsStressTesting(false);
  };

  useEffect(() => {
    if (hasProject) {
      const interval = setInterval(() => {
        setHealthMetrics(prev => ({
          ...prev,
          activeUsers: Math.floor(Math.random() * 50) + 10,
          latency: `${Math.floor(Math.random() * 10) + 20}ms`
        }));
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [hasProject]);

  useEffect(() => {
    if (isAutopilotActive && hasProject) {
      const interval = setInterval(async () => {
        const suggestion = await globalBuilder.generateAutopilotSuggestion(startupData?.name || 'SaaS');
        setAutopilotMessage(suggestion);
        setTimeout(() => setAutopilotMessage(null), 5000);
      }, 15000);
      return () => clearInterval(interval);
    }
  }, [isAutopilotActive, hasProject, startupData]);

  const handleOpenReport = async () => {
    setShowReport(true);
    if (startupData?.blueprint?.veredicto && !isBriefingPlaying) {
      setIsBriefingPlaying(true);
      const audioUrl = await globalBuilder.generateVoiceBriefing(startupData.blueprint.veredicto);
      if (audioUrl) {
        const audio = new Audio(audioUrl);
        audio.onended = () => setIsBriefingPlaying(false);
        audio.play();
      } else {
        setIsBriefingPlaying(false);
      }
    }
  };

  const handleDownloadZip = async () => {
    setIsStressTesting(true);
    try {
      await globalBuilder.downloadZip((msg) => {
        setLogs(prev => prev + `${msg}\n`);
      });
    } catch (error: any) {
      setLogs(prev => prev + `[ERROR] ${error.message}\n`);
    }
    setIsStressTesting(false);
  };

  const handleDeployVercel = async () => {
    setIsStressTesting(true);
    try {
      await globalBuilder.deployToVercel((msg) => {
        setLogs(prev => prev + `${msg}\n`);
      });
    } catch (error: any) {
      setLogs(prev => prev + `[ERROR] ${error.message}\n`);
    }
    setIsStressTesting(false);
  };

  const handlePushToGithub = async () => {
    setIsStressTesting(true);
    try {
      await globalBuilder.pushToGitHub((msg) => {
        setLogs(prev => prev + `${msg}\n`);
      });
    } catch (error: any) {
      setLogs(prev => prev + `[ERROR] ${error.message}\n`);
    }
    setIsStressTesting(false);
  };

  const handleFileChange = useCallback((path: string, content: string) => {
    globalBuilder.updateFile(path, content);
  }, []);

  const runStressTest = async () => {
    if (isStressTesting) return;
    setIsStressTesting(true);
    setLogs(">>> INICIANDO GÉNESIS: FÁBRICA DE SAAS VERTICALES <<<");
    setLogs(">>> OBJETIVO: CREAR 5 STARTUPS COMPLETAS EN 5 SEGUNDOS <<<");

    const startups = ['Fintech_Core', 'HealthTech_EMR', 'PropTech_CRM', 'EdTech_LMS', 'LegalTech_AI'];
    
    for (let i = 0; i < startups.length; i++) {
      const startup = startups[i];
      const file = `/vpc/startups/${startup}/infrastructure.ts`;
      
      const release = await globalMutex.acquire(file, 'Meta-Orchestrator');
      setActiveLocks(globalMutex.getActiveLocks());
      
      const isCacheHit = Math.random() > 0.2; 
      const cost = isCacheHit ? 0.00 : 0.15; 
      
      setLogs(`[Edge Gateway] Routing request for ${startup}...`);
      setLogs(`[WebRTC] Syncing CRDT state with ${globalCollaboration.getConnectedNodes()} nodes...`);
      setLogs(`[Architect-Alpha] Injecting Zero-Trust credentials into ${startup}`);
      
      if (isCacheHit) {
        setLogs(`[Coder-Beta] CACHE HIT. Deploying pre-audited vertical SaaS. Cost: $0.00`);
      } else {
        setLogs(`[Coder-Beta] CACHE MISS. Compiling custom business logic via Wasm. Cost: $0.15`);
      }
      setLogs(`[QA-Gamma] ${startup} DEPLOYED SUCCESSFULLY.`);
      
      setMetrics(prev => ({
        ...prev,
        microservicesGenerated: prev.microservicesGenerated + 20, // 20 microservices per startup
        apiCost: prev.apiCost + cost,
        cacheHits: prev.cacheHits + (isCacheHit ? 1 : 0),
        tokensSaved: prev.tokensSaved + (isCacheHit ? 15000 : 0)
      }));

      release();
      setActiveLocks(globalMutex.getActiveLocks());
      
      await new Promise(r => setTimeout(r, 800));
    }
    
    setLogs(">>> GÉNESIS COMPLETADA <<<");
    setLogs(`>>> RESULTADO: 5 Ecosistemas SaaS desplegados. <<<`);
    setIsStressTesting(false);
  };

  const formatUptime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file: File) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = (event.target?.result as string).split(',')[1];
        setAttachments(prev => [...prev, {
          name: file.name,
          data: base64,
          mimeType: file.type
        }]);
      };
      reader.readAsDataURL(file);
    });
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  if (showPreview) {
    return (
      <div className="relative">
        <TacticalLanding />
        <button 
          onClick={() => setShowPreview(false)}
          className="fixed bottom-8 right-8 z-[200] bg-[#00E676] text-black px-6 py-3 rounded-full font-bold shadow-2xl hover:scale-105 transition-transform flex items-center gap-2"
        >
          <TerminalSquare className="w-5 h-5" />
          VOLVER A FÁBRICA
        </button>
      </div>
    );
  }

  return (
    <HelmetProvider>
      {/* God-Level Marketing Banner */}
      <div className="fixed top-0 left-0 right-0 z-[1000] bg-gradient-to-r from-red-600 via-black to-red-600 text-white py-2 overflow-hidden border-b border-white/10">
        <motion.div 
          animate={{ x: [0, -1000] }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="whitespace-nowrap flex gap-12 text-[10px] font-black uppercase tracking-[0.3em]"
        >
          <span>🚨 GLOBAL SURGE DETECTED: 1,240 NODES DEPLOYED IN LAST 60 MINUTES</span>
          <span>🔥 LIMITED EDITION ASSETS RE-STOCKED: FINTECH CORE & AI NEURAL NODES</span>
          <span>⚡️ SYSTEM LATENCY: 12MS | GLOBAL UPTIME: 99.999%</span>
          <span>💎 VIP ACCESS GRANTED TO ELITE ARCHITECTS ONLY</span>
          <span>🚨 GLOBAL SURGE DETECTED: 1,240 NODES DEPLOYED IN LAST 60 MINUTES</span>
        </motion.div>
      </div>

      <div className={`min-h-screen bg-[#020203] text-zinc-400 font-sans selection:bg-white/10 selection:text-white overflow-x-hidden transition-all duration-1000 pt-10 ${isGhostMode ? 'brightness-[0.7] contrast-[1.2] sepia-[0.2]' : ''}`}>
        <SEO />
        <NoiseOverlay />
      
      {isGhostMode && (
        <div className="fixed inset-0 z-[500] pointer-events-none border-[20px] border-red-900/20 animate-pulse" />
      )}

      {/* Background Orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-20%] left-[-10%] w-[70vw] aspect-square bg-[#D4AF37]/5 rounded-full blur-[160px] animate-pulse-soft" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[60vw] aspect-square bg-white/5 rounded-full blur-[160px] animate-pulse-soft [animation-delay:4s]" />
      </div>

      <div className="relative z-10 max-w-[1700px] mx-auto px-6 md:px-12 py-10 md:py-16">
        {/* Header */}
        <header className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-12 lg:gap-0 mb-16 md:mb-24">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-8 md:gap-10">
            <motion.div 
              whileHover={{ scale: 1.05, rotate: 2 }}
              className="relative group cursor-pointer"
            >
              <div className="absolute -inset-3 bg-gradient-to-r from-[#D4AF37]/30 to-transparent rounded-full blur opacity-25 group-hover:opacity-60 transition duration-1000"></div>
              <div className="relative w-16 h-16 md:w-20 md:h-20 bg-gradient-to-br from-[#D4AF37] to-[#B8860B] rounded-full flex items-center justify-center shadow-2xl glow-gold">
                <Sparkles className="w-8 h-8 md:w-10 md:h-10 text-black" />
              </div>
            </motion.div>
            <div>
              <h1 className="text-4xl md:text-5xl font-serif italic text-gradient-gold tracking-tighter mb-3">Génesis Engine</h1>
              <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6">
                <span className="text-[10px] md:text-[11px] font-bold tracking-[0.5em] text-zinc-600 uppercase">Venture Architect Elite v5.0</span>
                <div className="hidden sm:block h-1 w-1 rounded-full bg-zinc-800" />
                <div className="flex items-center gap-3 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 w-fit">
                  <div className="w-2 h-2 rounded-full bg-[#D4AF37] animate-pulse shadow-[0_0_12px_#D4AF37]" />
                  <span className="text-[9px] md:text-[10px] font-bold text-white tracking-[0.2em] uppercase">Executive Systems Active</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 md:gap-8 w-full lg:w-auto">
            <button 
              onClick={() => setShowPreview(!showPreview)}
              className="flex-1 lg:flex-none px-8 md:px-12 py-4 md:py-5 rounded-full bg-white text-black text-[10px] md:text-[11px] font-bold tracking-[0.3em] uppercase hover:scale-105 active:scale-95 transition-all shadow-2xl glow-white"
            >
              Strategic Preview
            </button>
            <div className="hidden lg:block h-12 w-[1px] bg-white/10 mx-2" />
            <div className="flex items-center gap-3 md:gap-4">
              <button 
                onClick={() => setIsAutopilotActive(!isAutopilotActive)}
                className={`p-5 rounded-full border transition-all shadow-xl flex items-center gap-3 ${isAutopilotActive ? 'bg-[#D4AF37]/20 border-[#D4AF37] text-[#D4AF37]' : 'bg-white/5 border-white/10 text-white'}`}
                title="Venture Autopilot (Autonomous Optimization)"
              >
                <Cpu className={`w-6 h-6 ${isAutopilotActive ? 'animate-spin-slow' : ''}`} />
                {isAutopilotActive && <span className="text-[9px] font-bold uppercase tracking-widest">Autopilot ON</span>}
              </button>
              <button 
                onClick={() => setIsGhostMode(!isGhostMode)}
                className={`p-5 rounded-full border transition-all shadow-xl ${isGhostMode ? 'bg-red-500/20 border-red-500 text-red-500' : 'bg-white/5 border-white/10 text-white'}`}
                title="Ghost Mode (Stealth Operations)"
              >
                <Eye className="w-6 h-6" />
              </button>
              <button 
                onClick={() => setShowSettings(true)}
                className="p-5 rounded-full bg-white/5 border border-white/10 text-white hover:bg-white/10 transition-all shadow-xl"
              >
                <Settings className="w-6 h-6" />
              </button>
              <button 
                onClick={handleOpenReport}
                className="p-5 rounded-full bg-white/5 border border-white/10 text-white hover:bg-white/10 transition-all shadow-xl"
              >
                <Activity className="w-6 h-6" />
              </button>
            </div>
          </div>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          <GlobalPulse />
          {/* Left Column: Strategic Insights */}
          <div className="lg:col-span-3 space-y-8 lg:space-y-12 order-2 lg:order-1">
            <section className="premium-blur p-8 md:p-12 rounded-[3rem] md:rounded-[4rem] border border-white/5 shadow-2xl glow-white">
              <div className="flex items-center justify-between mb-8 md:mb-12">
                <h3 className="text-[11px] md:text-[12px] font-bold tracking-[0.4em] text-white uppercase">Strategic Insights</h3>
                <div className="px-4 py-1.5 rounded-full bg-[#D4AF37]/10 text-[#D4AF37] text-[9px] font-bold uppercase tracking-widest border border-[#D4AF37]/20">Live</div>
              </div>
              
              <div className="space-y-8 md:space-y-10">
                {[
                  { label: 'Market Viability', value: '98.4%', icon: Target, color: 'text-[#D4AF37]' },
                  { label: 'Venture Score', value: 'A+', icon: Globe, color: 'text-white' },
                  { label: 'Projected ROI', value: '15.4x', icon: DollarSign, color: 'text-[#D4AF37]' },
                ].map((stat, i) => (
                  <div key={i} className="flex items-center justify-between group cursor-default">
                    <div className="flex items-center gap-6">
                      <div className="p-4 rounded-full bg-white/5 border border-white/10 group-hover:bg-white/10 transition-all shadow-lg">
                        <stat.icon className="w-5 h-5 text-zinc-400" />
                      </div>
                      <span className="text-sm font-medium text-zinc-500 tracking-wide">{stat.label}</span>
                    </div>
                    <span className={`text-lg font-serif italic tracking-tight ${stat.color}`}>{stat.value}</span>
                  </div>
                ))}
              </div>

              <div className="mt-16 pt-12 border-t border-white/5">
                <div className="flex items-center justify-between mb-6">
                  <span className="text-[10px] font-bold tracking-[0.3em] text-zinc-600 uppercase">Venture Completion</span>
                  <span className="text-[10px] font-bold text-white tracking-widest">84%</span>
                </div>
                <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: '84%' }}
                    transition={{ duration: 2, ease: "easeOut" }}
                    className="h-full bg-gradient-to-r from-[#D4AF37] to-[#B8860B] shadow-[0_0_15px_rgba(212,175,55,0.4)]"
                  />
                </div>
              </div>
            </section>

            <section className="premium-blur p-8 md:p-10 rounded-[2.5rem] md:rounded-[3rem] border border-white/5 shadow-2xl">
              <div className="flex items-center justify-between mb-8 md:mb-10">
                <h3 className="text-[10px] md:text-[11px] font-bold tracking-[0.3em] text-white uppercase flex items-center gap-3">
                  <Zap className="w-4 h-4 text-[#D4AF37]" />
                  War Room Feed
                </h3>
                <div className="flex gap-1">
                  <div className="w-1 h-1 rounded-full bg-[#D4AF37] animate-pulse" />
                  <div className="w-1 h-1 rounded-full bg-[#D4AF37] animate-pulse delay-75" />
                </div>
              </div>
              
              <div className="space-y-4 max-h-[300px] md:max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
                {debateFeed.length > 0 ? debateFeed.map((msg, i) => (
                  <motion.div 
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-[#D4AF37]/20 transition-all group"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <span className={`text-[8px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                        msg.type === 'vc' ? 'bg-purple-500/20 text-purple-400' :
                        msg.type === 'tech' ? 'bg-blue-500/20 text-blue-400' :
                        'bg-emerald-500/20 text-emerald-400'
                      }`}>
                        {msg.persona}
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-400 leading-relaxed italic group-hover:text-zinc-200 transition-colors">
                      "{msg.insight}"
                    </p>
                  </motion.div>
                )) : (
                  <div className="text-center py-10 border border-dashed border-white/10 rounded-3xl">
                    <p className="text-[9px] text-zinc-600 uppercase tracking-[0.3em]">Awaiting Strategic Debate...</p>
                  </div>
                )}
              </div>
            </section>

            <section className="premium-blur p-10 rounded-[3rem] border border-white/5 shadow-2xl">
              <h3 className="text-[11px] font-bold tracking-[0.3em] text-white uppercase mb-10">Nodos de Seguridad</h3>
              <div className="grid grid-cols-2 gap-5">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="p-6 rounded-3xl bg-white/5 border border-white/10 flex flex-col items-center gap-4 group hover:border-white/20 transition-all cursor-pointer shadow-lg">
                    <div className="relative">
                      <ShieldCheck className="w-7 h-7 text-[#00E676]" />
                      <div className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-[#00E676] rounded-full animate-ping opacity-75" />
                    </div>
                    <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-[0.2em]">Node-0{n}</span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Center Column: Strategic Briefing */}
          <div className="lg:col-span-6 space-y-8 lg:space-y-10 order-1 lg:order-2">
            <section className="premium-blur p-1 rounded-[2.5rem] md:rounded-[3.5rem] border border-white/5 shadow-2xl glow-gold">
              <div className="bg-black/40 rounded-[2.4rem] md:rounded-[3.4rem] p-8 md:p-12">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 md:gap-0 mb-8 md:mb-12">
                  <div className="flex items-center gap-6">
                    <div className="w-10 h-10 md:w-12 md:h-12 rounded-2xl bg-gradient-to-br from-[#D4AF37] to-[#B8860B] flex items-center justify-center shadow-2xl">
                      <Target className="w-5 h-5 md:w-6 md:h-6 text-black" />
                    </div>
                    <div>
                      <h2 className="text-lg md:text-xl font-serif italic text-white tracking-tight">Strategic Briefing</h2>
                      <p className="text-[9px] md:text-[10px] text-zinc-500 uppercase tracking-[0.3em] font-bold">Venture Architect v5.0_Elite</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <div className="w-2.5 h-2.5 rounded-full bg-zinc-800" />
                    <div className="w-2.5 h-2.5 rounded-full bg-zinc-800" />
                    <div className="w-2.5 h-2.5 rounded-full bg-zinc-800" />
                  </div>
                </div>

                <div className="relative mb-8 md:mb-10">
                  <textarea 
                    value={command}
                    onChange={(e) => setCommand(e.target.value)}
                    placeholder="Defina la visión de su próximo imperio tecnológico..."
                    className="w-full h-40 md:h-48 bg-transparent text-white font-serif italic text-xl md:text-2xl placeholder:text-zinc-800 resize-none focus:outline-none leading-relaxed"
                  />
                  
                  {/* Attachments List */}
                  {attachments.length > 0 && (
                    <div className="flex flex-wrap gap-3 mb-6">
                      {attachments.map((att, i) => (
                        <div key={i} className="flex items-center gap-3 px-4 py-2 bg-white/5 border border-white/10 rounded-xl group hover:border-white/20 transition-all">
                          {att.mimeType.includes('image') ? (
                            <div className="w-8 h-8 rounded-lg overflow-hidden border border-white/10">
                              <img 
                                src={`data:${att.mimeType};base64,${att.data}`} 
                                alt={att.name} 
                                className="w-full h-full object-cover"
                                referrerPolicy="no-referrer"
                              />
                            </div>
                          ) : att.mimeType.includes('pdf') ? (
                            <FileText className="w-4 h-4 text-red-400" />
                          ) : (
                            <Eye className="w-4 h-4 text-blue-400" />
                          )}
                          <span className="text-[10px] font-bold text-zinc-400 max-w-[100px] truncate">{att.name}</span>
                          <button 
                            onClick={() => removeAttachment(i)}
                            className="p-1 hover:bg-white/10 rounded-full transition-colors"
                          >
                            <Trash2 className="w-3 h-3 text-zinc-600 group-hover:text-red-500" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="absolute bottom-0 right-0 flex items-center gap-6">
                    <input 
                      type="file" 
                      ref={fileInputRef}
                      onChange={handleFileUpload}
                      multiple
                      accept="image/*,application/pdf"
                      className="hidden"
                    />
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      className="p-4 rounded-full bg-white/5 border border-white/10 text-zinc-500 hover:text-white hover:bg-white/10 transition-all shadow-xl"
                      title="Adjuntar imágenes o PDFs"
                    >
                      <Paperclip className="w-5 h-5" />
                    </button>
                    <div className="flex items-center gap-3">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#00E676] animate-pulse" />
                      <span className="text-[9px] font-bold text-zinc-600 uppercase tracking-[0.3em]">Escuchando...</span>
                    </div>
                    <button 
                      onClick={() => executeCommand(command)}
                      disabled={isStressTesting || !command.trim()}
                      className="group relative"
                    >
                      <div className="absolute -inset-4 bg-[#D4AF37]/20 rounded-full blur opacity-0 group-hover:opacity-100 transition duration-500"></div>
                      <div className="relative bg-gradient-to-br from-[#D4AF37] to-[#B8860B] text-black p-8 rounded-full shadow-2xl hover:scale-110 active:scale-95 transition-all glow-gold">
                        <Play className="w-8 h-8 fill-current" />
                      </div>
                    </button>
                  </div>
                </div>

                <div className="h-[280px] bg-black/60 rounded-[2.5rem] border border-white/5 p-10 font-mono text-[11px] overflow-hidden custom-scrollbar shadow-inner">
                  <div className="flex items-center gap-4 mb-8 text-zinc-600">
                    <div className="w-2.5 h-2.5 rounded-full bg-[#D4AF37]/40" />
                    <span className="uppercase tracking-[0.4em] text-[10px] font-bold">Intelligence Stream_v5.0</span>
                  </div>
                  <div className="space-y-4">
                    {logs.split('\n').map((line, i) => (
                      <div key={i} className={`flex gap-6 ${line.startsWith('>>>') ? 'text-[#D4AF37] font-bold' : line.startsWith('[ERROR]') ? 'text-red-400' : 'text-zinc-500'}`}>
                        <span className="text-zinc-800 shrink-0 font-bold">[{new Date().toLocaleTimeString()}]</span>
                        <span className="leading-relaxed">{line}</span>
                      </div>
                    ))}
                    {isStressTesting && (
                      <div className="flex gap-6 animate-pulse">
                        <span className="text-zinc-800 shrink-0 font-bold">[{new Date().toLocaleTimeString()}]</span>
                        <span className="text-[#D4AF37] font-bold tracking-[0.2em]">ORCHESTRATING VENTURE ARCHITECTURE...</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </section>

            {/* GOD MODE INFRASTRUCTURE & COMMERCE */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10">
              {/* Edge Middleware Monitor */}
              <div className="premium-blur p-8 md:p-10 rounded-[3rem] border border-white/5 shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-6">
                  <Network className="w-6 h-6 text-[#D4AF37] opacity-20 group-hover:opacity-100 transition-opacity" />
                </div>
                <h3 className="text-[11px] font-bold tracking-[0.4em] text-white uppercase mb-8 flex items-center gap-3">
                  <Shield className="w-4 h-4 text-[#D4AF37]" />
                  Edge Middleware Monitor
                </h3>
                
                <div className="space-y-6">
                  <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/10">
                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Region</span>
                    <span className="text-xs font-mono text-[#D4AF37]">{infraStatus?.region || 'Detecting...'}</span>
                  </div>
                  <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/10">
                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Vercel Auth</span>
                    <span className={`text-xs font-mono ${infraStatus?.vercelAuthStatus === 'VALID' ? 'text-emerald-400' : infraStatus?.vercelAuthStatus === 'INVALID_TOKEN' ? 'text-red-400' : 'text-zinc-400'}`}>
                      {infraStatus?.vercelAuthStatus || 'PENDING...'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/10">
                    <div className="flex items-center gap-3">
                      <div className="h-1.5 w-24 bg-white/5 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500 w-[12%]" />
                      </div>
                      <span className="text-[10px] font-mono text-emerald-400">Safe</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-center">
                      <p className="text-[8px] font-bold text-zinc-600 uppercase mb-1">HSTS</p>
                      <p className="text-[10px] font-bold text-emerald-500">Active</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-center">
                      <p className="text-[8px] font-bold text-zinc-600 uppercase mb-1">XSS Prot</p>
                      <p className="text-[10px] font-bold text-emerald-500">Block</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Global Asset Deployment */}
              <div className="premium-blur p-8 md:p-10 rounded-[3rem] border border-white/5 shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-6">
                  <Terminal className="w-6 h-6 text-[#D4AF37] opacity-20 group-hover:opacity-100 transition-opacity" />
                </div>
                <h3 className="text-[11px] font-bold tracking-[0.4em] text-white uppercase mb-8 flex items-center gap-3">
                  <Package className="w-4 h-4 text-[#D4AF37]" />
                  Global Asset Deployment
                </h3>
                
                <div className="space-y-4 max-h-[450px] overflow-y-auto custom-scrollbar pr-2">
                  {inventory.length > 0 ? inventory.map((product) => (
                    <div key={product.id} className="flex flex-col p-6 rounded-[2.5rem] bg-white/5 border border-white/10 hover:border-[#D4AF37]/30 transition-all group/item relative overflow-hidden shadow-xl">
                      {/* Badge (CRO) */}
                      {product.narrative?.badge && (
                        <div className="absolute top-4 right-4 px-3 py-1 bg-[#D4AF37] text-black text-[8px] font-black uppercase tracking-widest rounded-full shadow-lg z-10">
                          {product.narrative.badge}
                        </div>
                      )}

                      <div className="flex items-center gap-6 mb-4">
                        <div className="w-20 h-20 rounded-3xl overflow-hidden border border-white/10 group-hover/item:scale-105 transition-transform">
                          <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="text-sm font-bold text-white tracking-tight">{product.name}</h4>
                          </div>
                          {/* Scarcity Trigger */}
                          {product.narrative?.scarcity && (
                            <div className="mb-2 px-2 py-0.5 bg-red-500/10 border border-red-500/20 rounded text-[8px] font-bold text-red-400 uppercase tracking-widest animate-pulse">
                              {product.narrative.scarcity}
                            </div>
                          )}

                          <p className="text-[10px] text-zinc-500 uppercase tracking-widest mb-2">${(product.price_cents / 100).toFixed(2)} USD</p>
                          
                          {/* Benefit (Narrative) */}
                          <div className="flex items-center gap-1.5 mb-2">
                            <Sparkles className="w-3 h-3 text-[#D4AF37]" />
                            <span className="text-[9px] font-medium text-zinc-400">{product.narrative?.benefit}</span>
                          </div>

                          {/* Social Proof (CRO) */}
                          <div className="flex items-center gap-1.5">
                            <div className="flex -space-x-1.5">
                              {[1, 2].map(i => (
                                <div key={i} className="w-4 h-4 rounded-full border border-black bg-zinc-800 overflow-hidden">
                                  <img src={`https://picsum.photos/seed/u${i}${product.id}/20/20`} alt="U" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                                </div>
                              ))}
                            </div>
                            <span className="text-[8px] text-zinc-600 font-bold uppercase tracking-tighter">{product.narrative?.socialProof}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t border-white/5">
                        <div className="flex flex-col">
                          <div className="flex items-center gap-1.5">
                            <div className={`w-1.5 h-1.5 rounded-full ${product.stock < 15 ? 'bg-red-500 animate-pulse' : 'bg-emerald-500'}`} />
                            <span className={`text-[9px] font-bold uppercase tracking-widest ${product.stock < 15 ? 'text-red-400' : 'text-emerald-400'}`}>
                              {product.narrative?.urgency}
                            </span>
                          </div>
                        </div>
                        <button 
                          onClick={() => {
                            addItem({ id: product.id, name: product.name, priceCents: product.price_cents });
                            trackEvent('add_to_cart', { productId: product.id, name: product.name });
                          }}
                          className="px-6 py-3 rounded-2xl bg-white/5 border border-white/10 text-[10px] font-bold text-white uppercase tracking-widest hover:bg-[#D4AF37] hover:text-black hover:border-[#D4AF37] transition-all flex items-center gap-2 shadow-lg"
                        >
                          <Cpu className="w-3.5 h-3.5" />
                          DEPLOY ASSET
                        </button>
                      </div>
                    </div>
                  )) : (
                    <div className="text-center py-10">
                      <p className="text-[10px] text-zinc-600 uppercase tracking-widest">Loading Global Assets...</p>
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* Zustand Cart Persistence */}
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10">
              <section className="premium-blur p-8 md:p-12 rounded-[3.5rem] border border-white/5 shadow-2xl relative overflow-hidden">
                <div className="flex items-center justify-between mb-10">
                  <div className="flex items-center gap-6">
                    <div className="p-4 rounded-2xl bg-[#D4AF37]/10 border border-[#D4AF37]/20">
                      <Terminal className="w-6 h-6 text-[#D4AF37]" />
                    </div>
                    <div>
                      <h3 className="text-[11px] font-bold tracking-[0.4em] text-white uppercase">Zustand Persistence Engine</h3>
                      <p className="text-[9px] text-zinc-500 uppercase tracking-[0.2em] mt-1">State-driven Global Deployment</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest mb-1">Total Assets</p>
                    <p className="text-2xl font-serif italic text-[#D4AF37] tracking-tight">${(getTotal() / 100).toFixed(2)}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-6">
                  {items.length > 0 ? items.map((item) => (
                    <div key={item.id} className="p-6 rounded-[2rem] bg-white/5 border border-white/10 flex items-center justify-between group">
                      <div>
                        <p className="text-[11px] font-bold text-white mb-1">{item.name}</p>
                        <p className="text-[9px] text-zinc-500 uppercase tracking-widest">Qty: {item.quantity}</p>
                      </div>
                      <button 
                        onClick={() => removeItem(item.id)}
                        className="p-3 rounded-xl bg-red-500/10 text-red-500 opacity-0 group-hover:opacity-100 transition-all hover:bg-red-500 hover:text-white"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )) : (
                    <div className="py-12 text-center border border-dashed border-white/10 rounded-[2rem]">
                      <Radar className="w-12 h-12 text-zinc-800 mx-auto mb-6" />
                      <p className="text-[10px] text-zinc-600 uppercase tracking-[0.3em]">DEPLOYMENT QUEUE IS EMPTY</p>
                    </div>
                  )}
                </div>

                {/* Trust Micro-copy (CRO) */}
                {items.length > 0 && (
                  <div className="mt-10 grid grid-cols-3 gap-4">
                    <div className="flex flex-col items-center text-center gap-2">
                      <Shield className="w-4 h-4 text-emerald-400" />
                      <span className="text-[8px] font-bold text-zinc-500 uppercase tracking-tighter">Pago Seguro</span>
                    </div>
                    <div className="flex flex-col items-center text-center gap-2">
                      <Truck className="w-4 h-4 text-[#D4AF37]" />
                      <span className="text-[8px] font-bold text-zinc-500 uppercase tracking-tighter">Entrega Hoy</span>
                    </div>
                    <div className="flex flex-col items-center text-center gap-2">
                      <CreditCard className="w-4 h-4 text-blue-400" />
                      <span className="text-[8px] font-bold text-zinc-500 uppercase tracking-tighter">Efectivo/COD</span>
                    </div>
                  </div>
                )}
              </section>

              {/* Isolated Checkout Form (CRO) */}
              <section className="premium-blur p-8 md:p-12 rounded-[3.5rem] border border-white/5 shadow-2xl relative overflow-hidden">
                <div className="flex items-center gap-6 mb-10">
                  <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                    <CreditCard className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-[11px] font-bold tracking-[0.4em] text-white uppercase">Checkout Protocol</h3>
                    <p className="text-[9px] text-zinc-500 uppercase tracking-[0.2em] mt-1">Zero-Friction Transaction</p>
                  </div>
                </div>
                
                <CheckoutForm 
                  onSuccess={(orderId) => {
                    setOrderSuccessId(orderId);
                    trackEvent('purchase', { orderId, total: getTotal() });
                  }} 
                />
              </section>
            </section>

            <AnimatePresence>
              {orderSuccessId && (
                <SuccessPage 
                  orderId={orderSuccessId} 
                  onClose={() => setOrderSuccessId(null)} 
                />
              )}
            </AnimatePresence>

            <div className="grid grid-cols-2 gap-10">
              <section className="premium-blur p-10 rounded-[3rem]">
                <div className="flex items-center gap-5 mb-8">
                  <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
                    <Globe className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="text-[12px] font-bold tracking-[0.3em] text-white uppercase">Active Strategists</h3>
                </div>
                <div className="space-y-5">
                  {['Alpha-Architect', 'Beta-Coder', 'Gamma-DevOps'].map((agent, i) => (
                    <div key={i} className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5">
                      <span className="text-[11px] font-medium text-zinc-400">{agent}</span>
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full bg-[#D4AF37]" />
                        <span className="text-[10px] font-bold text-white uppercase">Ready</span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="premium-blur p-10 rounded-[3rem]">
                <div className="flex items-center gap-5 mb-8">
                  <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
                    <Lock className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="text-[12px] font-bold tracking-[0.3em] text-white uppercase">Venture Vault</h3>
                </div>
                <div className="space-y-5">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-2.5 w-full bg-white/5 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-[#D4AF37]/40 to-[#D4AF37]/10 w-1/3" />
                    </div>
                  ))}
                  <p className="text-[10px] text-zinc-600 text-center uppercase tracking-widest mt-6">Encrypted Synchronization</p>
                </div>
              </section>
            </div>
          </div>

          {/* Right Column: Deployment & Assets */}
          <div className="lg:col-span-3 space-y-8 lg:space-y-12 order-3">
            <section className="premium-blur p-8 md:p-12 rounded-[3rem] md:rounded-[4rem] border border-white/5 shadow-2xl glow-white">
              <div className="flex items-center justify-between mb-8 md:mb-12">
                <h3 className="text-[11px] md:text-[12px] font-bold tracking-[0.4em] text-white uppercase">Venture Health</h3>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-[#00E676] animate-ping" />
                  <span className="text-[9px] font-bold text-[#00E676] uppercase tracking-widest">Real-Time</span>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4 md:gap-6">
                {[
                  { label: 'Uptime', value: healthMetrics.uptime, icon: Server },
                  { label: 'Latency', value: healthMetrics.latency, icon: Activity },
                  { label: 'Security', value: healthMetrics.securityScore, icon: ShieldCheck },
                  { label: 'Live Users', value: healthMetrics.activeUsers, icon: Globe },
                ].map((m, i) => (
                  <div key={i} className="p-4 md:p-6 rounded-2xl md:rounded-3xl bg-white/5 border border-white/5 space-y-2">
                    <div className="flex items-center gap-3 text-zinc-500">
                      <m.icon className="w-3 h-3 md:w-3.5 md:h-3.5" />
                      <span className="text-[8px] md:text-[9px] font-bold uppercase tracking-widest">{m.label}</span>
                    </div>
                    <p className="text-lg md:text-xl font-serif italic text-white">{m.value}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="premium-blur p-8 md:p-12 rounded-[3rem] md:rounded-[4rem] border border-white/5 shadow-2xl glow-white">
              <h3 className="text-[11px] md:text-[12px] font-bold tracking-[0.4em] text-white uppercase mb-8 md:mb-12">Deployment Suite</h3>
              <div className="space-y-4 md:space-y-6">
                {[
                  { label: 'Vercel Enterprise', icon: CloudLightning, color: 'bg-white text-black shadow-[0_0_30px_rgba(255,255,255,0.2)]', action: handleDeployVercel },
                  { label: 'GitHub Private', icon: Github, color: 'bg-zinc-900 text-white border border-white/10 hover:bg-zinc-800', action: handlePushToGithub },
                  {label: 'Export Venture', icon: Download, color: 'bg-zinc-900 text-white border border-white/10 hover:bg-zinc-800', action: handleDownloadZip},
                  {label: 'Generate Pitch Deck', icon: Sparkles, color: 'bg-gradient-to-br from-purple-600 to-blue-600 text-white shadow-xl', action: () => setShowPitchDeck(true)},
                ].map((action, i) => (
                  <button 
                    key={i}
                    onClick={action.action}
                    disabled={!hasProject || isStressTesting}
                    className={`w-full flex items-center justify-between p-6 rounded-3xl transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-30 ${action.color}`}
                  >
                    <div className="flex items-center gap-6">
                      <action.icon className="w-6 h-6" />
                      <span className="text-[11px] font-bold uppercase tracking-[0.3em]">{action.label}</span>
                    </div>
                    <ArrowUpRight className="w-5 h-5 opacity-50" />
                  </button>
                ))}
              </div>
            </section>

            <section className="premium-blur p-10 rounded-[3rem]">
              <h3 className="text-[12px] font-bold tracking-[0.3em] text-white uppercase mb-10">Venture Assets</h3>
              <div className="space-y-4">
                {[
                  { name: 'Executive-Summary.pdf', type: 'Strategy' },
                  { name: 'Market-Analysis.json', type: 'Data' },
                  { name: 'Core-Infrastructure.ts', type: 'Code' },
                  { name: 'Global-Deployment.yml', type: 'DevOps' },
                ].map((asset, i) => (
                  <div key={i} className="flex items-center justify-between p-5 rounded-2xl bg-white/5 border border-white/5 group hover:bg-white/10 transition-all cursor-pointer">
                    <div className="flex items-center gap-4">
                      <Package className="w-5 h-5 text-zinc-500" />
                      <span className="text-sm text-zinc-300 font-medium">{asset.name}</span>
                    </div>
                    <span className="text-[9px] font-bold text-zinc-600 uppercase">{asset.type}</span>
                  </div>
                ))}
              </div>
              <button 
                onClick={() => setShowEditor(true)}
                disabled={!hasProject}
                className="w-full mt-10 py-5 rounded-3xl bg-[#D4AF37] text-black text-[11px] font-bold uppercase tracking-[0.3em] hover:scale-105 transition-all shadow-2xl glow-gold"
              >
                Inspect Architecture
              </button>
            </section>
          </div>
        </main>
      </div>

      {/* Genesis Strategic Report Modal */}
      <AnimatePresence>
        {autopilotMessage && (
          <motion.div 
            initial={{ opacity: 0, y: 50, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 50, x: '-50%' }}
            className="fixed bottom-12 left-1/2 z-[200] px-8 py-4 premium-blur border border-[#D4AF37]/30 rounded-full flex items-center gap-4 shadow-2xl glow-gold"
          >
            <div className="w-8 h-8 rounded-full bg-[#D4AF37]/20 flex items-center justify-center">
              <Cpu className="w-4 h-4 text-[#D4AF37] animate-spin-slow" />
            </div>
            <p className="text-[10px] font-bold text-white uppercase tracking-widest">
              <span className="text-[#D4AF37]">Autopilot:</span> {autopilotMessage}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showReport && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] flex items-center justify-center p-4 md:p-8 bg-black/95 backdrop-blur-3xl"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="w-full max-w-6xl h-full md:h-[85vh] premium-blur rounded-[2rem] md:rounded-[4rem] border border-white/10 overflow-hidden flex flex-col relative glow-gold"
            >
              {/* Architectural Lines */}
              <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-10">
                <div className="absolute top-0 left-1/4 w-px h-full bg-gradient-to-b from-transparent via-[#D4AF37] to-transparent" />
                <div className="absolute top-0 left-3/4 w-px h-full bg-gradient-to-b from-transparent via-[#D4AF37] to-transparent" />
              </div>

              {/* Header */}
              <div className="px-6 md:px-16 py-6 md:py-12 border-b border-white/5 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 md:gap-0 relative z-10 bg-black/20">
                <div className="flex items-center gap-4 md:gap-8">
                  <div className="w-10 h-10 md:w-16 md:h-16 bg-gradient-to-br from-[#D4AF37] to-[#B8860B] rounded-xl md:rounded-2xl flex items-center justify-center shadow-2xl">
                    <Shield className="w-6 h-6 md:w-10 md:h-10 text-black" />
                  </div>
                  <div>
                    <h2 className="text-xl md:text-4xl font-serif italic font-bold tracking-tight text-white uppercase">GENESIS STRATEGIC REPORT</h2>
                    <p className="text-[8px] md:text-[11px] font-bold text-[#D4AF37] uppercase tracking-[0.3em] md:tracking-[0.5em] mt-1 md:mt-2">Classification: TOP SECRET // EXECUTIVE ONLY</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowReport(false)}
                  className="p-3 md:p-5 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition-all group self-end md:self-auto"
                >
                  <X className="w-5 h-5 md:w-8 md:h-8 text-zinc-500 group-hover:text-white" />
                </button>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto p-6 md:p-16 space-y-12 md:space-y-24 custom-scrollbar relative z-10">
                {/* Executive Summary */}
                <div className="grid lg:grid-cols-3 gap-12 md:gap-16">
                  <div className="lg:col-span-2 space-y-10 md:space-y-12">
                    <div className="space-y-6 md:space-y-8">
                      <h3 className="text-[11px] md:text-[12px] font-bold text-zinc-500 uppercase tracking-[0.4em]">Executive Summary</h3>
                      <p className="text-2xl md:text-3xl font-light leading-relaxed text-zinc-300 font-serif italic">
                        {startupData?.description || 'The system has synthesized the strategic vision and architected a high-fidelity SaaS blueprint with disruptive market potential. The technical infrastructure is optimized for global scalability and elite cost efficiency.'}
                      </p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-10">
                      <div className="p-6 md:p-10 rounded-[2rem] md:rounded-[3rem] bg-white/5 border border-white/10 relative overflow-hidden group">
                        <div className="absolute inset-0 bg-gradient-to-br from-[#D4AF37]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        <p className="text-[8px] md:text-[10px] font-bold text-zinc-500 uppercase tracking-[0.4em] mb-2 md:mb-4 relative z-10">Venture Grade</p>
                        <p className="text-4xl md:text-6xl font-serif italic text-[#D4AF37] relative z-10">{ventureScore}</p>
                      </div>
                      <div className="p-6 md:p-10 rounded-[2rem] md:rounded-[3rem] bg-white/5 border border-white/10 relative overflow-hidden group">
                        <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        <p className="text-[8px] md:text-[10px] font-bold text-zinc-500 uppercase tracking-[0.4em] mb-2 md:mb-4 relative z-10">Est. Venture Value</p>
                        <p className="text-3xl md:text-5xl font-serif italic text-white relative z-10">$4.2M USD</p>
                      </div>
                    </div>
                  </div>
                  <div className="p-8 md:p-10 rounded-[3rem] md:rounded-[4rem] bg-[#D4AF37]/5 border border-[#D4AF37]/20 flex flex-col justify-center items-center text-center space-y-6 md:space-y-8">
                    <div className="w-16 h-16 md:w-20 md:h-20 rounded-full bg-[#D4AF37]/10 flex items-center justify-center">
                      <Sparkles className="w-8 h-8 md:w-10 md:h-10 text-[#D4AF37]" />
                    </div>
                    <h4 className="text-xl md:text-2xl font-bold tracking-tight text-white">Strategic Verdict</h4>
                    <p className="text-sm md:text-base text-zinc-400 leading-relaxed font-light italic">
                      "{startupData?.blueprint?.veredicto || 'Market opportunity detected in the high-demand, low-competition quadrant. Immediate orchestration recommended.'}"
                    </p>
                  </div>
                </div>

                {/* Detailed Sections */}
                <div className="grid md:grid-cols-2 gap-8 md:gap-16">
                  {[
                    { 
                      title: 'Economic Problem', 
                      icon: Target, 
                      items: startupData?.blueprint ? [
                        startupData.blueprint.problema.descripcion,
                        `Urgency: ${startupData.blueprint.problema.urgencia}`,
                        `Cost of Inaction: ${startupData.blueprint.problema.costo_inaccion}`
                      ] : ['Critical pain point identified', 'Solution Urgency: High', 'Cost of Inaction: Severe'] 
                    },
                    { 
                      title: 'Paying Customer', 
                      icon: Globe, 
                      items: startupData?.blueprint ? [
                        startupData.blueprint.cliente.perfil,
                        `Channel: ${startupData.blueprint.cliente.canal}`,
                        'Estimated LTV: 24 Months'
                      ] : ['High-value B2B segment', 'Projected CAC: Low', 'Estimated LTV: 24 Months'] 
                    },
                    { 
                      title: 'Financial Projections', 
                      icon: DollarSign, 
                      items: startupData?.blueprint ? [
                        `Price: ${startupData.blueprint.finanzas.precio}`,
                        `Break-even: ${startupData.blueprint.finanzas.usuarios_break_even} users`,
                        `Projected MRR (12m): ${startupData.blueprint.finanzas.mrr_12m}`
                      ] : ['Revenue Model: SaaS Subscription', 'Projected ROI: 15.4x', 'Market Cap: High'] 
                    },
                    { 
                      title: 'Strategic Roadmap', 
                      icon: Zap, 
                      items: startupData?.blueprint?.roadmap || ['Channel: SEO + Outbound', 'Competitive Edge: AI Core', 'Time-to-Market: 2 Weeks'] 
                    },
                  ].map((section, i) => (
                    <div key={i} className="space-y-6 md:space-y-8 p-8 md:p-10 rounded-[2.5rem] md:rounded-[3rem] bg-white/5 border border-white/5 hover:border-[#D4AF37]/20 transition-all">
                      <div className="flex items-center gap-4 md:gap-5">
                        <div className="w-10 h-10 md:w-12 md:h-12 rounded-2xl bg-[#D4AF37]/10 flex items-center justify-center border border-[#D4AF37]/20">
                          <section.icon className="w-5 h-5 md:w-6 md:h-6 text-[#D4AF37]" />
                        </div>
                        <h4 className="text-lg md:text-xl font-serif italic text-white">{section.title}</h4>
                      </div>
                      <div className="space-y-3 md:space-y-4">
                        {section.items.map((item, j) => (
                          <div key={j} className="flex items-start gap-3 md:gap-4 text-xs md:text-sm text-zinc-400 leading-relaxed">
                            <div className="w-1.5 h-1.5 bg-[#D4AF37] rounded-full shrink-0 mt-1.5" />
                            {item}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Market Simulation Chart */}
                {marketSimulation && (
                  <div className="space-y-8">
                    <h3 className="text-[11px] md:text-[12px] font-bold text-zinc-500 uppercase tracking-[0.4em]">12-Month Revenue Projection</h3>
                    <div className="p-6 md:p-10 rounded-[2.5rem] md:rounded-[4rem] bg-white/5 border border-white/10 h-[300px] md:h-[400px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={marketSimulation.projection}>
                          <defs>
                            <linearGradient id="reportRevenue" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.3}/>
                              <stop offset="95%" stopColor="#D4AF37" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                          <XAxis dataKey="month" stroke="#ffffff20" fontSize={10} tickLine={false} axisLine={false} />
                          <YAxis stroke="#ffffff20" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v}`} />
                          <Tooltip 
                            contentStyle={{ backgroundColor: '#0a0a0a', border: '1px solid #ffffff10', borderRadius: '12px' }}
                            itemStyle={{ color: '#D4AF37' }}
                          />
                          <Area type="monotone" dataKey="revenue" stroke="#D4AF37" fillOpacity={1} fill="url(#reportRevenue)" strokeWidth={3} />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}

                {/* Monetization & Viral Loop */}
                <div className="grid lg:grid-cols-2 gap-10 md:gap-16">
                  <div className="space-y-8">
                    <h3 className="text-[11px] md:text-[12px] font-bold text-zinc-500 uppercase tracking-[0.4em]">Monetization Strategy</h3>
                    <div className="p-8 md:p-10 rounded-[2.5rem] md:rounded-[3rem] bg-white/5 border border-white/10 space-y-6">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                          <DollarSign className="w-5 h-5 text-emerald-400" />
                        </div>
                        <span className="text-[10px] md:text-sm font-bold text-white uppercase tracking-widest">Revenue Model</span>
                      </div>
                      <p className="text-xs md:text-sm text-zinc-400 leading-relaxed italic">
                        {startupData?.blueprint?.monetization_strategy || 'SaaS Subscription model with tiered access (Basic, Pro, Enterprise). Integrates AI-as-a-Service (AIaaS) with per-token or per-seat billing.'}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-8">
                    <h3 className="text-[11px] md:text-[12px] font-bold text-zinc-500 uppercase tracking-[0.4em]">Viral Loop Design</h3>
                    <div className="p-8 md:p-10 rounded-[2.5rem] md:rounded-[3rem] bg-white/5 border border-white/10 space-y-6">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center">
                          <Zap className="w-5 h-5 text-purple-400" />
                        </div>
                        <span className="text-[10px] md:text-sm font-bold text-white uppercase tracking-widest">Growth Engine</span>
                      </div>
                      <div className="text-xs md:text-sm text-zinc-400 leading-relaxed whitespace-pre-line">
                        {viralLoop || 'Calculating viral coefficients...'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Global Revenue Stream Simulation */}
                <div className="space-y-8">
                  <h3 className="text-[11px] md:text-[12px] font-bold text-zinc-500 uppercase tracking-[0.4em]">Global Revenue Stream (Live Simulation)</h3>
                  <div className="p-8 md:p-10 rounded-[2.5rem] md:rounded-[4rem] bg-white/5 border border-white/10 grid md:grid-cols-3 gap-8 md:gap-10">
                    {[
                      { region: 'North America', share: '45%', status: 'High Demand' },
                      { region: 'Europe', share: '30%', status: 'Emerging' },
                      { region: 'Asia Pacific', share: '25%', status: 'Scaling' }
                    ].map((r, i) => (
                      <div key={i} className="space-y-4">
                        <div className="flex justify-between items-center">
                          <span className="text-xs md:text-sm font-bold text-white uppercase tracking-widest">{r.region}</span>
                          <span className="text-[10px] md:text-xs text-[#D4AF37]">{r.share}</span>
                        </div>
                        <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            whileInView={{ width: r.share }}
                            transition={{ duration: 1.5, delay: i * 0.2 }}
                            className="h-full bg-[#D4AF37]"
                          />
                        </div>
                        <p className="text-[9px] md:text-[10px] text-zinc-500 uppercase tracking-widest">{r.status}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Real-World Infrastructure (The "Real" Report) */}
                <div className="space-y-8">
                  <h3 className="text-[11px] md:text-[12px] font-bold text-zinc-500 uppercase tracking-[0.4em]">Real-World Infrastructure Assets</h3>
                  <div className="p-8 md:p-10 rounded-[2.5rem] md:rounded-[4rem] bg-[#D4AF37]/5 border border-[#D4AF37]/20 space-y-8">
                    <div className="grid md:grid-cols-2 gap-8 md:gap-10">
                      <div className="space-y-4">
                        <p className="text-[9px] md:text-[10px] font-bold text-[#D4AF37] uppercase tracking-widest">Core Engine</p>
                        <ul className="space-y-3">
                          {['Next.js 14 (App Router)', 'Tailwind CSS v4', 'Framer Motion Engine', 'Lucide Icon Library'].map((item, i) => (
                            <li key={i} className="flex items-center gap-3 text-xs md:text-sm text-white">
                              <ShieldCheck className="w-4 h-4 text-[#D4AF37]" /> {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="space-y-4">
                        <p className="text-[9px] md:text-[10px] font-bold text-[#D4AF37] uppercase tracking-widest">Intelligence Layer</p>
                        <ul className="space-y-3">
                          {['Gemini 3.1 Pro (Reasoning)', 'TTS Synthesis (Briefing)', 'Market Simulation Engine', 'Neural War Room Feed'].map((item, i) => (
                            <li key={i} className="flex items-center gap-3 text-xs md:text-sm text-white">
                              <Cpu className="w-4 h-4 text-[#D4AF37]" /> {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                    <div className="pt-6 md:pt-8 border-t border-[#D4AF37]/10">
                      <p className="text-[10px] md:text-xs text-zinc-400 leading-relaxed">
                        <span className="text-white font-bold">Nota de Arquitectura:</span> Aunque las proyecciones de mercado son modelos predictivos (simulaciones), el código generado es <span className="text-[#D4AF37]">100% real, funcional y listo para producción</span>. Cada línea ha sido orquestada para escalabilidad masiva.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Confidential Watermark */}
                <div className="absolute bottom-10 right-10 md:bottom-20 md:right-20 opacity-[0.03] pointer-events-none rotate-[-15deg] select-none">
                  <p className="text-[6rem] md:text-[12rem] font-bold uppercase tracking-[0.3em] md:tracking-[0.6em] text-white">CONFIDENTIAL</p>
                </div>
              </div>

              {/* Footer */}
              <div className="px-16 py-10 border-t border-white/5 bg-black/40 flex items-center justify-between relative z-10">
                <div className="flex items-center gap-5 text-[11px] font-bold text-zinc-600 uppercase tracking-[0.4em]">
                  <div className="w-2.5 h-2.5 bg-[#D4AF37] rounded-full animate-pulse" />
                  Genesis Intelligence Protocol v5.0_Elite
                </div>
                <div className="flex gap-6">
                  <button className="px-10 py-4 rounded-full border border-white/10 text-[11px] font-bold uppercase tracking-widest text-zinc-400 hover:text-white hover:bg-white/5 transition-all">
                    Export Dossier
                  </button>
                  <button className="px-10 py-4 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#B8860B] text-black text-[11px] font-bold uppercase tracking-widest hover:scale-105 transition-all shadow-2xl glow-gold">
                    Authorize Venture
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Executive Settings Modal */}
      <AnimatePresence>
        {showSettings && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[250] flex items-center justify-center p-8 bg-black/95 backdrop-blur-3xl"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="w-full max-w-md premium-blur rounded-[4rem] border border-white/10 overflow-hidden shadow-2xl glow-gold"
            >
              <div className="px-12 py-10 border-b border-white/5 flex justify-between items-center bg-white/5">
                <div className="flex items-center gap-5">
                  <Settings className="w-6 h-6 text-[#D4AF37]" />
                  <h3 className="text-sm font-bold text-white uppercase tracking-[0.3em]">Executive Configuration</h3>
                </div>
                <button 
                  onClick={() => setShowSettings(false)}
                  className="p-3 hover:bg-white/5 rounded-full transition-colors"
                >
                  <X className="w-6 h-6 text-zinc-500" />
                </button>
              </div>
              <div className="p-12 space-y-12">
                <div className="space-y-5">
                  <label className="text-[11px] font-bold text-zinc-500 uppercase tracking-[0.4em]">Vercel Access Token</label>
                  <input 
                    type="password" 
                    value={vercelToken}
                    onChange={(e) => setVercelToken(e.target.value)}
                    placeholder="vercel_..."
                    className="w-full bg-white/5 border border-white/10 rounded-3xl px-8 py-5 text-sm text-white font-mono focus:outline-none focus:border-[#D4AF37]/40 transition-all"
                  />
                  <p className="text-[10px] text-zinc-600 italic">Required for secure enterprise-grade cloud deployment.</p>
                </div>
                <div className="space-y-5">
                  <label className="text-[11px] font-bold text-zinc-500 uppercase tracking-[0.4em]">GitHub Access Token</label>
                  <input 
                    type="password" 
                    value={githubToken}
                    onChange={(e) => setGithubToken(e.target.value)}
                    placeholder="ghp_..."
                    className="w-full bg-white/5 border border-white/10 rounded-3xl px-8 py-5 text-sm text-white font-mono focus:outline-none focus:border-[#D4AF37]/40 transition-all"
                  />
                  <p className="text-[10px] text-zinc-600 italic">Required for real-time asset synchronization and versioning.</p>
                </div>
                <button 
                  onClick={() => setShowSettings(false)}
                  className="w-full py-6 rounded-3xl bg-gradient-to-r from-[#D4AF37] to-[#B8860B] text-black font-bold text-xs uppercase tracking-[0.3em] hover:scale-105 transition-all shadow-2xl glow-gold"
                >
                  Save Configuration
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Code Editor Modal */}
      {showEditor && globalBuilder.getProject() && (
        <CodeEditor 
          files={globalBuilder.getProject()!.files} 
          onClose={() => setShowEditor(false)}
          onFileChange={handleFileChange}
        />
      )}
      {/* Pitch Deck Modal */}
      <AnimatePresence>
        {showPitchDeck && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[300] flex items-center justify-center p-12 bg-black/98 backdrop-blur-3xl"
          >
            <div className="w-full max-w-5xl aspect-video bg-white rounded-[3rem] overflow-hidden flex flex-col shadow-[0_0_100px_rgba(255,255,255,0.1)]">
              <div className="flex-1 p-24 flex flex-col justify-center relative">
                <div className="absolute top-12 left-12 flex items-center gap-3">
                  <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
                    <Shield className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-[10px] font-bold text-black uppercase tracking-[0.4em]">Génesis Deck v1.0</span>
                </div>
                
                <motion.div 
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="space-y-8"
                >
                  <h2 className="text-8xl font-serif italic font-bold text-black tracking-tighter leading-[0.9]">
                    {startupData?.name || 'Project_Unnamed'}
                  </h2>
                  <p className="text-2xl text-zinc-500 font-light max-w-2xl leading-relaxed">
                    {startupData?.description || 'Architecting the future of vertical SaaS through autonomous intelligence.'}
                  </p>
                  <div className="pt-12 flex gap-12">
                    <div>
                      <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-2">Market Potential</p>
                      <p className="text-3xl font-serif italic text-black">$4.2M ARR</p>
                    </div>
                    <div className="w-px h-12 bg-zinc-200" />
                    <div>
                      <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-2">Risk Factor</p>
                      <p className="text-3xl font-serif italic text-black">Low / Alpha</p>
                    </div>
                  </div>
                </motion.div>
              </div>
              <div className="p-12 bg-zinc-50 border-t border-zinc-100 flex items-center justify-between">
                <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Confidential Strategic Asset</p>
                <button 
                  onClick={() => setShowPitchDeck(false)}
                  className="px-10 py-4 bg-black text-white font-bold rounded-full hover:scale-105 transition-all text-xs uppercase tracking-widest"
                >
                  Close Preview
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      </div>
    </HelmetProvider>
  );
}
