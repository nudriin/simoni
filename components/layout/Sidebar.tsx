'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useFarmStore } from '@/lib/store/useFarmStore';

interface SidebarProps {
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpenMobile, onCloseMobile }) => {
  const pathname = usePathname();
  const { alerts, activeRole } = useFarmStore();

  const newAlertsCount = alerts.filter((a) => a.status === 'new').length;

  const getRoleLabel = () => {
    switch (activeRole) {
      case 'super_admin':
        return { name: 'Super Admin', title: 'Sistem Utama Dinas' };
      case 'petugas':
        return { name: 'Budi Santoso, S.TP', title: 'PPL Lapangan Kalteng' };
      case 'pimpinan':
        return { name: 'Dr. Ir. H. Kadis', title: 'Kepala Dinas TPHP' };
      case 'admin_dinas':
      default:
        return { name: 'Operator Dinas', title: 'Admin Dinas TPHP' };
    }
  };

  const roleInfo = getRoleLabel();

  const navItems = [
    {
      category: 'Navigasi Utama',
      items: [
        { href: '/dashboard', label: 'Dashboard Utama', icon: 'fa-solid fa-chart-line' },
        { href: '/map', label: 'Peta Geospasial Lahan', icon: 'fa-solid fa-map-location-dot' },
        { href: '/monitoring', label: 'Monitoring Real-Time', icon: 'fa-solid fa-microchip' },
      ],
    },
    {
      category: 'Operasional & Alert',
      items: [
        {
          href: '/alerts',
          label: 'Alert Center',
          icon: 'fa-solid fa-triangle-exclamation text-amber-400',
          badge: newAlertsCount > 0 ? `${newAlertsCount} New` : undefined,
        },
        {
          href: '/field-action',
          label: 'Tindak Lanjut Lapangan',
          icon: 'fa-solid fa-clipboard-check text-emerald-400',
        },
        {
          href: '/analytics',
          label: 'Dashboard Eksekutif',
          icon: 'fa-solid fa-chart-pie text-sky-400',
        },
      ],
    },
    {
      category: 'Master Data & Referensi',
      items: [
        {
          href: '/master-data',
          label: 'Master Data Terpadu',
          icon: 'fa-solid fa-database text-emerald-400',
        },
        { href: '/programs', label: 'Program Bantuan', icon: 'fa-solid fa-hand-holding-hand' },
      ],
    },
    {
      category: 'Integrasi & Pengaturan',
      items: [
        { href: '/settings', label: 'Pengaturan Sistem', icon: 'fa-solid fa-gears text-indigo-400' },
        { href: '/simulator', label: 'Simulator Ingest API IoT', icon: 'fa-solid fa-terminal text-emerald-400' },
        { href: '/reports', label: 'Laporan Operasional', icon: 'fa-solid fa-file-pdf' },
        { href: '/ota', label: 'Manajemen OTA Firmware', icon: 'fa-solid fa-cloud-arrow-up text-cyan-400' },
      ],
    },
  ];

  const sidebarClass = `
    w-64 bg-slate-900 text-slate-300 flex-shrink-0 flex flex-col justify-between border-r border-slate-800 transition-all duration-300 z-40
    ${isOpenMobile ? 'fixed inset-y-0 left-0 z-[100] flex' : 'hidden lg:flex'}
  `;

  return (
    <>
      {/* Backdrop for Mobile */}
      {isOpenMobile && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-[90] lg:hidden"
        ></div>
      )}

      <aside className={sidebarClass}>
        <div className="p-4 space-y-6 custom-scrollbar overflow-y-auto flex-1">
          {/* Mobile Close Button */}
          <div className="flex items-center justify-between lg:hidden pb-2 border-b border-slate-800">
            <span className="text-xs font-bold text-white uppercase tracking-wider">Menu Navigasi</span>
            <button
              onClick={onCloseMobile}
              className="text-slate-400 hover:text-white p-1 rounded-lg bg-slate-800"
            >
              <i className="fa-solid fa-xmark"></i>
            </button>
          </div>

          {navItems.map((group, gIdx) => (
            <div key={gIdx}>
              <div className="px-3 text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                {group.category}
              </div>
              <nav className="space-y-1">
                {group.items.map((item) => {
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onCloseMobile}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl font-medium text-xs transition ${
                        isActive
                          ? 'text-white bg-emerald-600/90 hover:bg-emerald-600 shadow-md'
                          : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <i className={`${item.icon} text-sm w-5 text-center`}></i>
                        <span>{item.label}</span>
                      </div>
                      {item.badge && (
                        <span className="bg-red-500/20 text-red-400 border border-red-500/30 px-2 py-0.5 rounded-full text-[10px] font-bold">
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </nav>
            </div>
          ))}
        </div>

        {/* Sidebar Footer */}
        <div className="p-4 bg-slate-950 border-t border-slate-800">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-slate-300 font-bold border border-slate-700">
                <i className="fa-solid fa-user-shield text-xs"></i>
              </div>
              <div>
                <div className="text-xs font-bold text-white truncate w-32">{roleInfo.name}</div>
                <div className="text-[10px] text-emerald-400">{roleInfo.title}</div>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
