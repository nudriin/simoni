'use client';

import React from 'react';
import { useFarmStore } from '@/lib/store/useFarmStore';
import { OtaPipelineStatus } from '@/types';

export const OtaPipelineTracker: React.FC = () => {
  const { otaStatus } = useFarmStore();

  const progress = Math.max(0, Math.min(100, otaStatus.progress || 0));
  const status = (otaStatus.status || 'IDLE').toUpperCase() as OtaPipelineStatus;

  // Determine stage states
  const getStepState = (stepNum: number) => {
    if (status === 'IDLE') return 'idle';

    if (stepNum === 1) {
      if (status === 'UPLOADING') return 'active';
      return 'done';
    }
    if (stepNum === 2) {
      if (status === 'COMMAND_SENT') return 'active';
      if (['DOWNLOADING', 'FLASHING', 'SUCCESS'].includes(status)) return 'done';
      if (status === 'FAILED') return 'error';
      return 'idle';
    }
    if (stepNum === 3) {
      if (status === 'DOWNLOADING') return 'active';
      if (['FLASHING', 'SUCCESS'].includes(status)) return 'done';
      if (status === 'FAILED') return 'error';
      return 'idle';
    }
    if (stepNum === 4) {
      if (status === 'FLASHING') return progress >= 90 ? 'done' : 'active';
      if (status === 'SUCCESS') return 'done';
      if (status === 'FAILED') return 'error';
      return 'idle';
    }
    if (stepNum === 5) {
      if (status === 'SUCCESS') return 'done';
      if (status === 'FLASHING' && progress >= 95) return 'active';
      return 'idle';
    }
    return 'idle';
  };

  const getStepClass = (state: string) => {
    switch (state) {
      case 'active':
        return 'p-2 rounded-xl bg-cyan-950 border border-cyan-500 text-cyan-300 animate-pulse shadow-md';
      case 'done':
        return 'p-2 rounded-xl bg-emerald-950 border border-emerald-500 text-emerald-300 shadow-sm';
      case 'error':
        return 'p-2 rounded-xl bg-red-950 border border-red-500 text-red-300';
      case 'idle':
      default:
        return 'p-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-400';
    }
  };

  return (
    <div className="space-y-3">
      {/* Header Status */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-2">
        <div>
          <h4 className="font-bold text-sm text-cyan-400 flex items-center gap-2">
            <i className="fa-solid fa-microchip"></i>
            <span>Live OTA Pipeline & Execution Tracker</span>
          </h4>
          <p className="text-xs text-slate-400 mt-0.5">
            Pemantauan progres unduhan dan penulisan memori flash secara real-time
          </p>
        </div>
        <span
          className={`px-2.5 py-1 rounded-lg text-[10px] font-mono border ${
            status === 'SUCCESS'
              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
              : status === 'FAILED'
              ? 'bg-red-500/20 text-red-300 border-red-500/40'
              : status !== 'IDLE'
              ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
              : 'bg-slate-800 text-slate-400 border-slate-700'
          }`}
        >
          {status}
        </span>
      </div>

      {/* Progress Bar */}
      <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
        <div className="flex justify-between text-xs font-bold">
          <span className="text-slate-300">{otaStatus.message || 'Menunggu proses...'}</span>
          <span className="text-cyan-400 font-mono text-sm">{progress}%</span>
        </div>
        <div className="w-full bg-slate-800 h-3.5 rounded-full overflow-hidden p-0.5 border border-slate-700">
          <div
            className="bg-gradient-to-r from-cyan-500 via-emerald-400 to-emerald-500 h-full rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>

      {/* 5-Step Pipeline Stages */}
      <div className="grid grid-cols-5 gap-1.5 text-center mt-3 text-[10px]">
        <div className={getStepClass(getStepState(1))}>
          <div className="font-bold">1. Upload</div>
          <div className="text-[9px] opacity-75">File ke Server</div>
        </div>
        <div className={getStepClass(getStepState(2))}>
          <div className="font-bold">2. Sinyal</div>
          <div className="text-[9px] opacity-75">MQTT Command</div>
        </div>
        <div className={getStepClass(getStepState(3))}>
          <div className="font-bold">3. Stream</div>
          <div className="text-[9px] opacity-75">HTTP Download</div>
        </div>
        <div className={getStepClass(getStepState(4))}>
          <div className="font-bold">4. Flash</div>
          <div className="text-[9px] opacity-75">Writing Flash</div>
        </div>
        <div className={getStepClass(getStepState(5))}>
          <div className="font-bold">5. Reboot</div>
          <div className="text-[9px] opacity-75">Online Baru</div>
        </div>
      </div>
    </div>
  );
};
