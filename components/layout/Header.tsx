'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useFarmStore } from '@/lib/store/useFarmStore';
import { UserRole } from '@/types';

interface HeaderProps {
  onToggleSidebar?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onToggleSidebar }) => {
  const router = useRouter();
  const [liveTime, setLiveTime] = useState<string>('');

  const { alerts, activeRole, setActiveRole, mqttConnected } = useFarmStore();

  const newAlertsCount = alerts.filter((a) => a.status === 'new').length;

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setLiveTime(now.toLocaleTimeString('id-ID') + ' WIB');
    };
    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleRoleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const role = e.target.value as UserRole;
    setActiveRole(role);

    if (role === 'petugas') {
      router.push('/field-action');
    } else if (role === 'pimpinan') {
      router.push('/analytics');
    }
  };

  return (
    <header className="bg-slate-900 text-white sticky top-0 z-50 shadow-md border-b border-slate-800">
      <div className="px-4 sm:px-6 py-3 flex items-center justify-between">
        {/* Left: Hamburger & Logo */}
        <div className="flex items-center space-x-3">
          <button
            onClick={onToggleSidebar}
            aria-label="Toggle Navigation"
            className="lg:hidden text-slate-300 hover:text-white p-2 rounded-lg bg-slate-800 focus:outline-none"
          >
            <i className="fa-solid fa-bars text-lg"></i>
          </button>

          <Link href="/dashboard" className="flex items-center space-x-2">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-emerald-900/50">
              <i className="fa-solid fa-seedling"></i>
            </div>
            <div>
              <h1 className="font-extrabold text-base sm:text-lg tracking-tight leading-none text-white">
                SiMONI-TANI <span className="text-amber-400">KALTENG</span>
              </h1>
              <p className="text-[10px] sm:text-xs text-slate-400 font-medium">
                Monitoring IoT Pertanian Dinas TPHP Prov. Kalteng
              </p>
            </div>
          </Link>
        </div>

        {/* Right: MQTT Status, Clock, Role Selector, Alert Bell */}
        <div className="flex items-center space-x-2 sm:space-x-4">
          {/* MQTT Connection Badge */}
          <div className="hidden md:flex items-center px-2.5 py-1 rounded-lg bg-slate-800/80 border border-slate-700 text-xs font-mono">
            <span
              className={`w-2 h-2 rounded-full mr-1.5 ${
                mqttConnected ? 'bg-emerald-400 animate-pulse' : 'bg-red-400'
              }`}
            ></span>
            <span className="text-[11px] text-slate-300">
              MQTT: <strong className={mqttConnected ? 'text-emerald-400' : 'text-red-400'}>{mqttConnected ? 'ONLINE' : 'CONNECTING'}</strong>
            </span>
          </div>

          {/* Live Clock */}
          <div className="hidden sm:flex flex-col text-right">
            <span className="text-xs font-mono font-bold text-amber-300">
              {liveTime || '00:00:00 WIB'}
            </span>
            <span className="text-[10px] text-slate-400">Palangka Raya, Kalteng</span>
          </div>

          {/* Active Role Selector */}
          <div className="relative bg-slate-800/80 border border-slate-700 rounded-lg p-1 flex items-center">
            <i className="fa-solid fa-user-gear text-xs text-amber-400 ml-2 mr-1"></i>
            <select
              value={activeRole}
              onChange={handleRoleChange}
              className="bg-transparent text-xs text-white font-medium pr-3 pl-1 py-1 focus:outline-none cursor-pointer"
            >
              <option value="admin_dinas" className="bg-slate-800 text-white">
                Role: Admin Dinas
              </option>
              <option value="super_admin" className="bg-slate-800 text-white">
                Role: Super Admin
              </option>
              <option value="petugas" className="bg-slate-800 text-white">
                Role: Petugas Lapangan
              </option>
              <option value="pimpinan" className="bg-slate-800 text-white">
                Role: Pimpinan / Kadis
              </option>
            </select>
          </div>

          {/* Notifications Dropdown Trigger */}
          <Link
            href="/alerts"
            className="relative p-2 rounded-lg bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition"
          >
            <i className="fa-solid fa-bell"></i>
            {newAlertsCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center badge-pulse">
                {newAlertsCount}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
};
