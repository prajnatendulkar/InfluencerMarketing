import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sun,
  Moon,
  Bell,
  Search,
  LogOut,
  User,
  Settings,
  Sparkles,
  ChevronDown,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { Avatar } from '../common/Avatar';

export const Navbar = ({ onToggleSidebar, hideSidebarToggle = false }) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-surface-container/80 backdrop-blur-xl border-b border-outline/20 transition-colors duration-300">
      <div className="flex items-center justify-between px-4 lg:px-8 h-16">
        {/* Left Side: Brand Logo & Optional Mobile Toggle */}
        <div className="flex items-center gap-4">
          {onToggleSidebar && !hideSidebarToggle && (
            <button
              onClick={onToggleSidebar}
              className="lg:hidden p-2 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high"
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          )}

          <Link to={user ? "/dashboard" : "/"} className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-primary-gradient p-0.5 shadow-glow-primary flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-surface-container-lowest animate-pulse" />
            </div>
            <div className="flex flex-col">
              <span className="font-sans font-bold text-lg text-on-surface tracking-tight group-hover:text-primary transition-colors">
                Influx<span className="text-secondary">AI</span>
              </span>
              <span className="text-[10px] font-mono text-on-surface-variant uppercase tracking-widest -mt-1">
                Analytics Platform
              </span>
            </div>
          </Link>
        </div>

        {/* Center: Search Command Bar */}
        <div className="hidden md:flex items-center max-w-md w-full mx-4">
          <div className="relative w-full">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant" />
            <input
              type="text"
              placeholder="Search creators, campaigns, ROI metrics..."
              className="w-full pl-10 pr-12 py-2 text-xs font-sans rounded-full input-etched focus:ring-1 focus:ring-primary"
            />
            <kbd className="absolute right-3 top-1/2 -translate-y-1/2 px-1.5 py-0.5 text-[10px] font-mono text-on-surface-variant bg-surface-container-high rounded border border-outline/30">
              ⌘K
            </kbd>
          </div>
        </div>

        {/* Right Side Actions */}
        <div className="flex items-center gap-3">
          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-xl text-on-surface-variant hover:text-primary hover:bg-surface-container-high border border-transparent hover:border-outline/20 transition-all"
            title="Toggle Light / Dark Mode"
          >
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>

          {/* Notifications Dropdown (Shown when logged in) */}
          {user && (
            <div className="relative">
              <button
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="p-2 rounded-xl text-on-surface-variant hover:text-secondary hover:bg-surface-container-high border border-transparent hover:border-outline/20 transition-all relative"
              >
                <Bell className="w-5 h-5" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-secondary shadow-glow-secondary animate-ping" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-secondary" />
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-3 w-80 bg-surface-container border border-outline/30 rounded-2xl shadow-glass p-4 z-50 animate-in fade-in zoom-in-95">
                  <div className="flex items-center justify-between border-b border-outline/20 pb-3 mb-3">
                    <h4 className="text-xs font-mono uppercase font-semibold text-on-surface">Notifications</h4>
                    <span className="text-[10px] font-mono bg-primary/20 text-primary px-2 py-0.5 rounded-full">2 New</span>
                  </div>
                  <div className="space-y-3">
                    <div className="p-2.5 rounded-lg bg-surface-container-high/60 border border-outline/10 text-xs">
                      <p className="font-medium text-on-surface">AI Match Engine Completed</p>
                      <p className="text-on-surface-variant text-[11px] mt-0.5">Matched top creators for active campaign</p>
                    </div>
                    <div className="p-2.5 rounded-lg bg-surface-container-high/60 border border-outline/10 text-xs">
                      <p className="font-medium text-on-surface">Campaign Report Ready</p>
                      <p className="text-on-surface-variant text-[11px] mt-0.5">PDF download available</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* User Profile Menu or Sign In Button */}
          {user ? (
            <div className="relative">
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-xl hover:bg-surface-container-high border border-transparent hover:border-outline/20 transition-all"
              >
                <Avatar src={user.avatar} name={user.name} size="sm" verified />
                <div className="hidden sm:flex flex-col text-left">
                  <span className="text-xs font-semibold text-on-surface">{user.name}</span>
                  <span className="text-[10px] font-mono text-on-surface-variant uppercase">{user.brandName}</span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-on-surface-variant" />
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-3 w-56 bg-surface-container border border-outline/30 rounded-2xl shadow-glass p-2 z-50 animate-in fade-in zoom-in-95">
                  <div className="px-3 py-2 border-b border-outline/20 mb-1">
                    <p className="text-xs font-semibold text-on-surface">{user.name}</p>
                    <p className="text-[11px] text-on-surface-variant font-mono">{user.email}</p>
                  </div>
                  <Link
                    to="/profile"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 text-xs text-on-surface rounded-lg hover:bg-surface-container-high transition-colors"
                  >
                    <User className="w-4 h-4 text-primary" />
                    <span>Brand Settings</span>
                  </Link>
                  <Link
                    to="/admin"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 text-xs text-on-surface rounded-lg hover:bg-surface-container-high transition-colors"
                  >
                    <Settings className="w-4 h-4 text-secondary" />
                    <span>Admin Console</span>
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs text-error rounded-lg hover:bg-error/10 transition-colors mt-1 border-t border-outline/10"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Log Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-primary text-primary-on hover:bg-primary/90 transition-all shadow-glow-primary"
            >
              Sign In
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};
