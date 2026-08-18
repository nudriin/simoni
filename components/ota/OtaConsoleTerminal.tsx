'use client';

import React, { useRef, useEffect } from 'react';
import { useFarmStore } from '@/lib/store/useFarmStore';
import { ConsoleLogEntry } from '@/types';

export const OtaConsoleTerminal: React.FC = () => {
  const { consoleLogs, clearConsoleLogs } = useFarmStore();
  const terminalEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [consoleLogs]);

  const getTagColor = (tag: ConsoleLogEntry['tag']) => {
    switch (tag) {
      case 'SUCCESS':
        return 'text-emerald-400 font-bold';
      case 'ERROR':
        return 'text-red-400 font-bold';
      case 'MQTT':
        return 'text-cyan-400 font-semibold';
      case 'UPLOAD':
        return 'text-amber-400 font-semibold';
      case 'WARN':
        return 'text-amber-400';
      case 'STATUS':
        return 'text-indigo-300';
      case 'FILE':
        return 'text-teal-400';
      case 'INFO':
      default:
        return 'text-slate-400';
    }
  };

  return (
    <div className="mt-3">
      <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
        <span>
          <i className="fa-solid fa-terminal text-cyan-400 mr-1.5"></i> Live Dark Console Log:
        </span>
        <button
          onClick={clearConsoleLogs}
          className="text-[10px] text-slate-400 hover:text-slate-200 transition"
        >
          Bersihkan Log
        </button>
      </div>

      <div className="bg-slate-950 font-mono text-xs text-slate-300 p-3 rounded-xl border border-slate-800 h-44 overflow-y-auto custom-scrollbar space-y-1">
        {consoleLogs.map((log) => (
          <div key={log.id} className="leading-relaxed">
            <span className="text-slate-500 font-normal">[{log.time}]</span>{' '}
            <span className={getTagColor(log.tag)}>[{log.tag}]</span> {log.message}
          </div>
        ))}
        <div ref={terminalEndRef} />
      </div>
    </div>
  );
};
