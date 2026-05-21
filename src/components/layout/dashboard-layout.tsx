'use client';

import React, { useState } from 'react';
import { useDashboard, UserRole } from '@/context/DashboardContext';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  LayoutDashboard,
  CalendarDays,
  BarChart3,
  FileSpreadsheet,
  Users2,
  Settings as SettingsIcon,
  Sun,
  Moon,
  Search,
  Menu,
  X,
  ShieldCheck,
  LogOut,
  ChevronDown,
  Activity
} from 'lucide-react';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  const {
    theme,
    toggleTheme,
    currentUser,
    login,
    logout,
    sidebarOpen,
    setSidebarOpen,
    searchTerm,
    setSearchTerm
  } = useDashboard();

  const pathname = usePathname();
  const router = useRouter();
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const navigationItems = [
    { name: 'Main Dashboard', href: '/', icon: LayoutDashboard },
    { name: 'Weekly Monitoring', href: '/weekly', icon: CalendarDays },
    { name: 'Shop Analytics', href: '/shop-analytics', icon: BarChart3 },
    { name: 'Employee Reports', href: '/reports', icon: FileSpreadsheet },
    { name: 'SSE Monitoring', href: '/sse', icon: Users2 },
    { name: 'Settings', href: '/settings', icon: SettingsIcon },
  ];

  const handleRoleChange = (role: UserRole) => {
    login('demo_user', role);
    setRoleDropdownOpen(false);
    router.refresh();
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const activePageName = navigationItems.find(item => item.href === pathname)?.name || 'Dashboard';

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-slate-900 transition-colors duration-200">
      {/* Sidebar - Desktop */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950 transition-all duration-300 ${
          sidebarOpen ? 'w-64' : 'w-20'
        } max-lg:hidden`}
      >
        {/* Sidebar Header */}
        <div className="flex h-16 items-center gap-2 border-b border-slate-200 px-6 dark:border-slate-800">
          <Activity className="h-6 w-6 text-blue-600 dark:text-blue-500 flex-shrink-0 animate-pulse" />
          {sidebarOpen && (
            <div className="flex flex-col">
              <span className="font-bold text-sm tracking-wide text-slate-800 dark:text-slate-200 uppercase">
                IR-HMIS
              </span>
              <span className="text-[10px] font-semibold text-blue-600 dark:text-blue-400">
                SICK MONITORING
              </span>
            </div>
          )}
        </div>

        {/* Sidebar Links */}
        <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
          {navigationItems.map(item => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400 shadow-sm border-l-4 border-blue-600'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-slate-100'
                }`}
              >
                <Icon className={`h-5 w-5 flex-shrink-0 ${isActive ? 'text-blue-600 dark:text-blue-400' : ''}`} />
                {sidebarOpen && <span>{item.name}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="border-t border-slate-200 p-4 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20">
          <div className="flex items-center justify-between">
            {sidebarOpen && (
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-400 font-bold uppercase">Database State</span>
                <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">Connected (113 records)</span>
              </div>
            )}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {sidebarOpen ? (
                <span className="text-xs font-semibold px-2 py-0.5 border border-slate-300 dark:border-slate-700 rounded bg-white dark:bg-slate-800">Collapse</span>
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>
      </aside>

      {/* Sidebar - Mobile Menu */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950 transition-transform duration-300 lg:hidden ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-6 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Activity className="h-6 w-6 text-blue-600 dark:text-blue-500" />
            <span className="font-bold text-sm tracking-wide text-slate-800 dark:text-slate-200">IR-HMIS</span>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <nav className="flex-1 space-y-1 px-3 py-4">
          {navigationItems.map(item => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-slate-100'
                }`}
              >
                <Icon className="h-5 w-5 flex-shrink-0" />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main Content Area */}
      <div className={`flex flex-1 flex-col overflow-hidden transition-all duration-300 ${sidebarOpen ? 'lg:pl-64' : 'lg:pl-20'}`}>
        {/* Sticky Header */}
        <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200 bg-white/80 dark:border-slate-800 dark:bg-slate-950/80 px-6 backdrop-blur-md">
          {/* Left Side: Toggle Mobile Menu & Title */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100 max-sm:hidden">
              {activePageName}
            </h1>
          </div>

          {/* Search bar */}
          <div className="flex max-w-md flex-1 items-center px-4 max-md:hidden">
            <div className="relative w-full">
              <Search className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search sick employee, designation, UMID..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full rounded-full border border-slate-200 bg-slate-50 py-2 pl-10 pr-4 text-xs outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100 dark:border-slate-800 dark:bg-slate-900 dark:focus:border-blue-500 dark:focus:bg-slate-950 dark:focus:ring-blue-950/50"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute top-2.5 right-3 text-xs text-slate-400 hover:text-slate-600"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          {/* Right Side Controls */}
          <div className="flex items-center gap-4">
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="rounded-full p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              title="Toggle theme"
            >
              {theme === 'light' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
            </button>

            {/* Simulated Role Switcher */}
            <div className="relative">
              <button
                onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
                className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
              >
                <ShieldCheck className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                <span className="max-sm:hidden">Role: {currentUser?.role}</span>
                <ChevronDown className="h-3 w-3" />
              </button>

              {roleDropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 rounded-xl border border-slate-200 bg-white py-1 shadow-lg dark:border-slate-800 dark:bg-slate-950">
                  <div className="px-3 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 dark:border-slate-800">
                    Switch Simulation Role
                  </div>
                  {(['PCMO', 'Medical Officer', 'SSE', 'Supervisor'] as UserRole[]).map(role => (
                    <button
                      key={role}
                      onClick={() => handleRoleChange(role)}
                      className={`flex w-full items-center px-4 py-2 text-left text-xs font-medium transition-colors ${
                        currentUser?.role === role
                          ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400'
                          : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      {role}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            {currentUser && (
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 text-left focus:outline-none"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 font-bold text-white shadow-sm hover:bg-blue-700 transition-colors">
                    {currentUser.name.charAt(4) || currentUser.name.charAt(0)}
                  </div>
                  <div className="flex flex-col max-md:hidden">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      {currentUser.name}
                    </span>
                    <span className="text-[10px] font-medium text-slate-400">
                      {currentUser.designation}
                    </span>
                  </div>
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 bg-white py-1 shadow-lg dark:border-slate-800 dark:bg-slate-950">
                    <div className="border-b border-slate-100 p-3 dark:border-slate-800">
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{currentUser.name}</p>
                      <p className="text-[10px] font-semibold text-blue-600 dark:text-blue-400">{currentUser.role}</p>
                      <p className="text-[10px] text-slate-400">{currentUser.department} Department</p>
                      {currentUser.shop && (
                        <p className="text-[10px] text-slate-400">Shop: {currentUser.shop}</p>
                      )}
                    </div>
                    <button
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-xs font-bold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/20"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </header>

        {/* Content Body */}
        <main className="flex-1 overflow-y-auto p-6 focus:outline-none">
          {children}
        </main>
      </div>
    </div>
  );
}
