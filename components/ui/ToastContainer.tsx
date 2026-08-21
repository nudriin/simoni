'use client';

import React, { useEffect } from 'react';
import { useFarmStore } from '@/lib/store/useFarmStore';
import { ToastItem } from '@/types';

const ToastCard: React.FC<{ toast: ToastItem; onDismiss: () => void }> = ({ toast, onDismiss }) => {
  useEffect(() => {
    const duration = toast.duration || 4000;
    const timer = setTimeout(() => {
      onDismiss();
    }, duration);
    return () => clearTimeout(timer);
  }, [toast, onDismiss]);

  let icon = 'fa-solid fa-circle-check text-emerald-400';
  let border = 'border-emerald-500/30';
  let bg = 'from-slate-900 via-slate-900 to-emerald-950/80';

  if (toast.type === 'error') {
    icon = 'fa-solid fa-circle-exclamation text-rose-400';
    border = 'border-rose-500/30';
    bg = 'from-slate-900 via-slate-900 to-rose-950/80';
  } else if (toast.type === 'warning') {
    icon = 'fa-solid fa-triangle-exclamation text-amber-400';
    border = 'border-amber-500/30';
    bg = 'from-slate-900 via-slate-900 to-amber-950/80';
  } else if (toast.type === 'info') {
    icon = 'fa-solid fa-circle-info text-cyan-400';
    border = 'border-cyan-500/30';
    bg = 'from-slate-900 via-slate-900 to-cyan-950/80';
  }

  return (
    <div
      className={`bg-gradient-to-r ${bg} text-white p-3.5 rounded-2xl border ${border} shadow-2xl backdrop-blur-md flex items-start space-x-3 w-80 sm:w-96 transform transition-all duration-300 animate-in slide-in-from-top-4 fade-in`}
    >
      <i className={`${icon} text-lg mt-0.5`}></i>
      <div className="flex-1 min-w-0">
        <h4 className="font-bold text-xs text-white leading-tight">{toast.title}</h4>
        {toast.message && <p className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">{toast.message}</p>}
      </div>
      <button
        onClick={onDismiss}
        className="text-slate-400 hover:text-white transition text-xs p-1"
      >
        <i className="fa-solid fa-xmark"></i>
      </button>
    </div>
  );
};

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useFarmStore();

  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="fixed top-5 right-5 z-[10001] flex flex-col space-y-2 pointer-events-auto">
      {toasts.map((toast) => (
        <ToastCard key={toast.id} toast={toast} onDismiss={() => removeToast(toast.id)} />
      ))}
    </div>
  );
};
