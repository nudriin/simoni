import React from 'react';

interface BatteryIndicatorProps {
  percentage: number;
  voltage?: number | null;
  signalDbm?: number;
  compact?: boolean;
  isOffline?: boolean;
}

export const BatteryIndicator: React.FC<BatteryIndicatorProps> = ({
  percentage,
  voltage,
  signalDbm,
  compact = false,
  isOffline = false,
}) => {
  if (isOffline || (percentage === 0 && (voltage === undefined || voltage === null || voltage === 0))) {
    if (compact) {
      return (
        <span className="inline-flex items-center gap-1 text-xs text-slate-400 font-mono">
          <i className="fa-solid fa-power-off text-slate-400"></i>
          <span>Offline</span>
        </span>
      );
    }

    return (
      <div className="flex flex-col items-center justify-center text-center">
        <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-400">
          <i className="fa-solid fa-power-off text-sm text-slate-400"></i>
          <span className="font-mono">Offline</span>
        </span>
        <span className="text-[10px] text-slate-400 mt-0.5 font-mono">
          <i className="fa-solid fa-signal text-[9px] mr-0.5 text-slate-300"></i> - dBm
        </span>
      </div>
    );
  }

  const pct = Math.max(0, Math.min(100, Math.round(percentage)));

  let icon = 'fa-battery-full';
  let textColor = 'text-emerald-600';
  let isPulse = false;

  if (pct <= 15) {
    icon = 'fa-battery-empty';
    textColor = 'text-red-600 font-bold';
    isPulse = true;
  } else if (pct <= 30) {
    icon = 'fa-battery-quarter';
    textColor = 'text-red-500 font-bold';
  } else if (pct <= 60) {
    icon = 'fa-battery-half';
    textColor = 'text-amber-500';
  } else if (pct <= 85) {
    icon = 'fa-battery-three-quarters';
    textColor = 'text-emerald-600';
  }

  const computedVoltage = voltage ?? parseFloat((6.4 + (pct / 100.0) * 2.0).toFixed(2));

  if (compact) {
    return (
      <span className={`inline-flex items-center gap-1 text-xs ${textColor} ${isPulse ? 'animate-pulse' : ''}`}>
        <i className={`fa-solid ${icon}`}></i>
        <span>{pct}%</span>
        {voltage !== undefined && voltage !== null && (
          <span className="text-[10px] text-slate-400 font-mono">({computedVoltage}V)</span>
        )}
      </span>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center text-center">
      <span className={`flex items-center gap-1.5 text-xs font-semibold ${textColor} ${isPulse ? 'animate-pulse' : ''}`}>
        <i className={`fa-solid ${icon} text-sm`}></i>
        <span>{pct}%</span>
        <span className="text-[10px] text-slate-500 font-mono font-normal">({computedVoltage}V)</span>
      </span>
      {signalDbm !== undefined && (
        <span className="text-[10px] text-slate-400 mt-0.5 font-mono">
          <i className="fa-solid fa-signal text-[9px] mr-0.5"></i> {signalDbm} dBm
        </span>
      )}
    </div>
  );
};
