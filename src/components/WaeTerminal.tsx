import React, { useEffect, useRef } from 'react';
import { Terminal } from 'xterm';
import { FitAddon } from '@xterm/addon-fit';
import 'xterm/css/xterm.css';

interface WaeTerminalProps {
  logs: string;
  onClearLogs?: () => void;
}

export const WaeTerminal: React.FC<WaeTerminalProps> = ({ logs, onClearLogs }) => {
  const terminalContainerRef = useRef<HTMLDivElement>(null);
  const xtermInstanceRef = useRef<Terminal | null>(null);

  useEffect(() => {
    if (!terminalContainerRef.current) return;

    const terminal = new Terminal({
      theme: {
        background: '#050505',
        foreground: '#E0E0E0',
        cursor: '#00E676',
        selectionBackground: '#333333',
      },
      fontFamily: '"Fira Code", "Menlo", monospace',
      fontSize: 12,
      disableStdin: true,
      convertEol: true,
    });

    const fitAddon = new FitAddon();
    terminal.loadAddon(fitAddon);
    
    let isDisposed = false;
    let rafId: number;
    let isOpened = false;

    const initTerminal = () => {
      if (isDisposed || !terminalContainerRef.current || isOpened) return;
      
      if (terminalContainerRef.current.clientWidth > 0 && terminalContainerRef.current.clientHeight > 0) {
        terminal.open(terminalContainerRef.current);
        isOpened = true;
        xtermInstanceRef.current = terminal;
        
        try {
          fitAddon.fit();
        } catch (e) {
          console.warn('WaeTerminal: initial fit failed', e);
        }
      } else {
        rafId = requestAnimationFrame(initTerminal);
      }
    };

    // Start initialization loop
    rafId = requestAnimationFrame(initTerminal);

    const resizeObserver = new ResizeObserver(() => {
      if (isDisposed || !isOpened) return;
      
      if (rafId) {
        cancelAnimationFrame(rafId);
      }
      
      rafId = requestAnimationFrame(() => {
        if (isDisposed || !isOpened) return;
        try {
          if (terminalContainerRef.current && terminalContainerRef.current.clientWidth > 0) {
            fitAddon.fit();
          }
        } catch (e) {
          // Ignore fit errors
        }
      });
    });
    resizeObserver.observe(terminalContainerRef.current);

    return () => {
      isDisposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      terminal.dispose();
    };
  }, []);

  useEffect(() => {
    if (xtermInstanceRef.current && logs) {
      xtermInstanceRef.current.writeln(logs);
    }
  }, [logs]);

  return (
    <section 
      className="flex flex-col w-full h-full bg-[#050505] border border-[#1F1F1F] rounded-md overflow-hidden shadow-2xl"
      aria-label="Consola de compilación del sistema"
    >
      <header className="flex justify-between items-center px-4 py-2 bg-[#121212] border-b border-[#1F1F1F]">
        <span className="text-[11px] font-mono text-gray-400 uppercase tracking-widest font-semibold flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#00E676] animate-pulse"></span>
          Wae Build Output
        </span>
        
        {onClearLogs && (
          <button 
            onClick={() => {
              xtermInstanceRef.current?.clear();
              onClearLogs();
            }}
            className="text-[11px] font-mono text-gray-500 hover:text-[#00E676] transition-colors focus:outline-none focus:ring-1 focus:ring-[#00E676] rounded px-2 py-1"
            aria-label="Limpiar salida de la terminal"
          >
            Clear
          </button>
        )}
      </header>

      <div 
        ref={terminalContainerRef} 
        className="flex-1 w-full h-full p-2 pl-3 outline-none"
        aria-live="polite"
        aria-atomic="false"
      />
    </section>
  );
};
