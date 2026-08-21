'use client';

import React from 'react';
import { useFarmStore } from '@/lib/store/useFarmStore';
import { AlertDetailItem } from '@/types';

export const AlertModal: React.FC = () => {
  const { alertModalData, closeAlertModal } = useFarmStore();

  if (!alertModalData) return null;

  const {
    type = 'info',
    title,
    subtitle,
    message,
    badge,
    details = [],
    primaryAction,
    secondaryAction,
  } = alertModalData;

  // Icon, color scheme and glows tailored to Smart Agriculture Theme
  let headerBg = 'from-emerald-900/90 via-slate-900 to-slate-950 border-emerald-500/30';
  let iconBg = 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400';
  let iconClass = 'fa-solid fa-circle-check';
  let badgeColor = 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
  let primaryBtnClass = 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-900/30';
  let glowColor = 'bg-emerald-500/10';

  if (type === 'error') {
    headerBg = 'from-rose-950/90 via-slate-900 to-slate-950 border-rose-500/30';
    iconBg = 'bg-rose-500/20 border-rose-500/40 text-rose-400';
    iconClass = 'fa-solid fa-circle-exclamation';
    badgeColor = 'bg-rose-500/20 text-rose-300 border-rose-500/30';
    primaryBtnClass = 'bg-rose-600 hover:bg-rose-500 text-white shadow-rose-900/30';
    glowColor = 'bg-rose-500/10';
  } else if (type === 'warning') {
    headerBg = 'from-amber-950/90 via-slate-900 to-slate-950 border-amber-500/30';
    iconBg = 'bg-amber-500/20 border-amber-500/40 text-amber-400';
    iconClass = 'fa-solid fa-triangle-exclamation';
    badgeColor = 'bg-amber-500/20 text-amber-300 border-amber-500/30';
    primaryBtnClass = 'bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold shadow-amber-900/30';
    glowColor = 'bg-amber-500/10';
  } else if (type === 'info') {
    headerBg = 'from-cyan-950/90 via-slate-900 to-slate-950 border-cyan-500/30';
    iconBg = 'bg-cyan-500/20 border-cyan-500/40 text-cyan-400';
    iconClass = 'fa-solid fa-circle-info';
    badgeColor = 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30';
    primaryBtnClass = 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-cyan-900/30';
    glowColor = 'bg-cyan-500/10';
  }

  const handlePrimary = () => {
    if (primaryAction?.onClick) {
      primaryAction.onClick();
    }
    closeAlertModal();
  };

  const handleSecondary = () => {
    if (secondaryAction?.onClick) {
      secondaryAction.onClick();
    }
    closeAlertModal();
  };

  const getDetailChipColor = (item: AlertDetailItem) => {
    if (item.color === 'emerald') return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    if (item.color === 'red') return 'bg-rose-50 text-rose-800 border-rose-200 font-bold';
    if (item.color === 'amber') return 'bg-amber-50 text-amber-800 border-amber-200';
    if (item.color === 'cyan') return 'bg-cyan-50 text-cyan-800 border-cyan-200';
    if (item.highlight) return 'bg-rose-50 text-rose-800 border-rose-300 font-bold animate-pulse';
    return 'bg-slate-50 text-slate-800 border-slate-200';
  };

  return (
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md transition-all duration-200 animate-in fade-in"
      onClick={closeAlertModal}
    >
      {/* Background Ambient Glow */}
      <div className={`absolute w-96 h-96 rounded-full blur-3xl pointer-events-none ${glowColor}`}></div>

      <div
        className="bg-white rounded-3xl max-w-lg w-full border border-slate-200/80 shadow-2xl overflow-hidden relative transform transition-all animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header with Dark Executive Smart-Agri Theme */}
        <div className={`bg-gradient-to-r ${headerBg} p-5 text-white border-b relative overflow-hidden`}>
          <div className="flex items-start justify-between gap-3 relative z-10">
            <div className="flex items-center space-x-3.5">
              <div className={`w-11 h-11 rounded-2xl flex items-center justify-center text-xl border shadow-inner ${iconBg}`}>
                <i className={iconClass}></i>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-base text-white tracking-wide">{title}</h3>
                  {badge && (
                    <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border font-bold ${badgeColor}`}>
                      {badge}
                    </span>
                  )}
                </div>
                {subtitle && <p className="text-xs text-slate-300 mt-0.5 font-medium">{subtitle}</p>}
              </div>
            </div>

            <button
              onClick={closeAlertModal}
              className="w-8 h-8 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center text-sm transition border border-slate-700/60"
            >
              <i className="fa-solid fa-xmark"></i>
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-4">
          {/* Main message text if provided */}
          {message && (
            <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              {message}
            </p>
          )}

          {/* Structured Telemetry / Diagnostics Chips Grid */}
          {details.length > 0 && (
            <div className="space-y-2">
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                Parameter & Telemetri Terkait:
              </span>
              <div className="grid grid-cols-2 gap-2">
                {details.map((item, idx) => (
                  <div
                    key={idx}
                    className={`p-2.5 rounded-xl border flex flex-col justify-between ${getDetailChipColor(item)}`}
                  >
                    <span className="text-[10px] text-slate-500 font-medium">{item.label}</span>
                    <span className="text-xs font-mono font-bold mt-0.5 truncate">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Live Sync Confirmation Footer Note */}
          <div className="flex items-center space-x-2 text-[11px] text-emerald-700 bg-emerald-50/90 border border-emerald-200/80 p-2.5 rounded-xl">
            <i className="fa-solid fa-tower-broadcast text-xs text-emerald-600 animate-pulse"></i>
            <span className="font-medium">
              Dashboard, tabel monitoring & basis data telah tersinkronisasi secara real-time.
            </span>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-50/90 border-t border-slate-100 flex items-center justify-end space-x-2.5">
          {secondaryAction && (
            <button
              onClick={handleSecondary}
              className="px-4 py-2.5 bg-white hover:bg-slate-100 text-slate-700 font-semibold text-xs rounded-xl border border-slate-200 shadow-sm transition"
            >
              {secondaryAction.label}
            </button>
          )}

          <button
            onClick={handlePrimary}
            className={`px-5 py-2.5 font-bold text-xs rounded-xl shadow-lg transition flex items-center gap-1.5 ${primaryBtnClass}`}
          >
            <i className="fa-solid fa-check text-[11px]"></i>
            <span>{primaryAction?.label || 'Mengerti & Tutup'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
