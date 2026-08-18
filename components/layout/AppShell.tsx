'use client';

import React, { useState } from 'react';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { BannerInfoBar } from './BannerInfoBar';

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <div className="h-full flex flex-col text-slate-800 bg-slate-100 min-h-screen overflow-x-hidden">
      <Header onToggleSidebar={() => setMobileSidebarOpen((prev) => !prev)} />
      <div className="flex-1 flex overflow-hidden">
        <Sidebar
          isOpenMobile={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
        />
        <main className="flex-1 overflow-y-auto p-3 sm:p-6 bg-slate-100 custom-scrollbar">
          <BannerInfoBar />
          {children}
        </main>
      </div>
    </div>
  );
};
