import React from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';

export const PublicLayout = () => {
  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface">
      <Navbar hideSidebarToggle={true} />
      <main className="flex-1 p-4 md:p-6 lg:p-8 overflow-x-hidden min-h-[calc(100vh-4rem)] flex flex-col justify-between">
        <div className="max-w-7xl mx-auto w-full space-y-6">
          <Outlet />
        </div>
        <div className="mt-12">
          <Footer />
        </div>
      </main>
    </div>
  );
};
