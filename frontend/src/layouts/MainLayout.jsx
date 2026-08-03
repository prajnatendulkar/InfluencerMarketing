import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from '../components/layout/Navbar';
import { Sidebar } from '../components/layout/Sidebar';
import { Footer } from '../components/layout/Footer';

export const MainLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <Navbar onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
      <div className="flex-1 flex">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <main className="flex-1 lg:ml-64 p-4 md:p-6 lg:p-8 overflow-x-hidden min-h-[calc(100vh-4rem)] flex flex-col justify-between">
          <div className="max-w-7xl mx-auto w-full space-y-6">
            <Outlet />
          </div>
          <div className="mt-12">
            <Footer />
          </div>
        </main>
      </div>
    </div>
  );
};
