import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  GitCompare,
  PlusCircle,
  BarChart3,
  FileSpreadsheet,
  UserCheck,
  ShieldCheck,
  Cpu,
  Sparkles,
} from 'lucide-react';

export const Sidebar = ({ isOpen, onClose }) => {
  const navItems = [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { label: 'AI Creators', path: '/recommendations', icon: Users, badge: 'AI' },
    { label: 'Compare Creators', path: '/compare', icon: GitCompare },
    { label: 'Create Campaign', path: '/campaigns/new', icon: PlusCircle },
    { label: 'AI Processing', path: '/ai-processing', icon: Cpu },
    { label: 'Campaign Report', path: '/reports/cmp_101', icon: FileSpreadsheet },
    { label: 'Platform Analytics', path: '/analytics', icon: BarChart3 },
    { label: 'Brand Profile', path: '/profile', icon: UserCheck },
    { label: 'Admin Console', path: '/admin', icon: ShieldCheck },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-surface-container-lowest/80 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-16 bottom-0 left-0 z-40 w-64 bg-surface-container/70 border-r border-outline/20 backdrop-blur-xl transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } flex flex-col justify-between p-4`}
      >
        <div className="space-y-6">
          {/* Section Label */}
          <div>
            <span className="px-3 text-[10px] font-mono font-medium uppercase tracking-widest text-on-surface-variant">
              Main Menu
            </span>
            <nav className="mt-2 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all group ${
                        isActive
                          ? 'bg-primary/15 text-primary border border-primary/30 font-semibold shadow-sm'
                          : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
                      }`
                    }
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="w-4 h-4 shrink-0 transition-transform group-hover:scale-110" />
                      <span>{item.label}</span>
                    </div>
                    {item.badge && (
                      <span className="px-1.5 py-0.5 text-[9px] font-mono font-bold bg-secondary/20 text-secondary rounded-full border border-secondary/30">
                        {item.badge}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Bottom AI Hub Card */}
        <div className="p-4 rounded-xl bg-surface-container-high/80 border border-outline/20 text-xs">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="w-4 h-4 text-secondary animate-pulse" />
            <span className="font-semibold text-on-surface font-sans">Lumina Engine v2.4</span>
          </div>
          <p className="text-[11px] text-on-surface-variant leading-relaxed">
            Neural creator matching & ROI forecasting active.
          </p>
          <div className="mt-3 flex items-center justify-between text-[10px] font-mono text-tertiary">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-tertiary animate-ping" />
              API Connected
            </span>
            <span>99.9% Up</span>
          </div>
        </div>
      </aside>
    </>
  );
};
