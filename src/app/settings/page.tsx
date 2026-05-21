'use client';

import React, { useEffect, useState } from 'react';
import { useDashboard } from '@/context/DashboardContext';
import DashboardLayout from '@/components/layout/dashboard-layout';
import initialSickEmployees from '@/data/sick_employees.json';
import {
  User,
  Bell,
  Settings as SettingsIcon,
  Database,
  Check,
  ShieldCheck,
  Building,
  RefreshCw,
  Sliders
} from 'lucide-react';

export default function SettingsPage() {
  const {
    currentUser,
    theme,
    toggleTheme,
    employees
  } = useDashboard();

  const [mounted, setMounted] = useState(false);
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [smsAlerts, setSmsAlerts] = useState(true);
  const [weeklyDigest, setWeeklyDigest] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || !currentUser) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-900">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  const handleResetDatabase = () => {
    if (confirm('Reset database? This will revert all modified remarks and discharged employees back to the initial 113 Excel records.')) {
      localStorage.setItem('sick_employees', JSON.stringify(initialSickEmployees));
      setResetSuccess(true);
      setTimeout(() => {
        setResetSuccess(false);
        window.location.reload();
      }, 1500);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        
        {/* Title Panel */}
        <div>
          <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100 uppercase tracking-tight">
            System & Profile Configuration Settings
          </h2>
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Configure system configurations, profile details, simulated alerts, and system database backups.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          
          {/* Column 1: User Profile details */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950 shadow-sm space-y-4">
            <div className="flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-855 pb-3">
              <User className="h-4.5 w-4.5 text-blue-600" />
              <h3 className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Simulated User Identity
              </h3>
            </div>

            <div className="flex flex-col items-center py-4 border-b border-slate-50 dark:border-slate-900/50">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-600 text-2xl font-bold text-white shadow-md">
                {currentUser.name.charAt(4) || currentUser.name.charAt(0)}
              </div>
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 mt-3">{currentUser.name}</h4>
              <p className="text-[10px] font-semibold text-blue-600 dark:text-blue-400 mt-0.5">{currentUser.designation}</p>
            </div>

            <div className="space-y-3 pt-2 text-xs">
              <div className="flex justify-between">
                <span className="font-bold text-slate-400">User Account ID</span>
                <span className="font-semibold text-slate-700 dark:text-slate-300">{currentUser.username}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-bold text-slate-400">Department</span>
                <span className="font-semibold text-slate-700 dark:text-slate-300">{currentUser.department}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-bold text-slate-400">System Role Scope</span>
                <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                  <ShieldCheck className="h-3.5 w-3.5 text-blue-600" />
                  {currentUser.role}
                </span>
              </div>
              {currentUser.shop && (
                <div className="flex justify-between">
                  <span className="font-bold text-slate-400">Overseen Shop floor</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">{currentUser.shop}</span>
                </div>
              )}
            </div>
          </div>

          {/* Column 2: App & Alert Configs */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950 shadow-sm space-y-4">
            <div className="flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-855 pb-3">
              <Bell className="h-4.5 w-4.5 text-blue-600" />
              <h3 className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                System Alerts & Settings
              </h3>
            </div>

            {/* Config controls */}
            <div className="space-y-4 pt-2">
              {/* Theme selection toggle */}
              <div className="flex items-center justify-between text-xs border-b border-slate-50 pb-3 dark:border-slate-900/50">
                <div>
                  <h4 className="font-bold text-slate-700 dark:text-slate-300">Interface Dark Mode</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">Toggle overall interface dark color palette.</p>
                </div>
                <button
                  onClick={toggleTheme}
                  className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    theme === 'dark' ? 'bg-blue-600' : 'bg-slate-200'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      theme === 'dark' ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Toggle: Email notifications */}
              <div className="flex items-center justify-between text-xs border-b border-slate-50 pb-3 dark:border-slate-900/50">
                <div>
                  <h4 className="font-bold text-slate-700 dark:text-slate-300">Email Health Alerts</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">Receive priority emails when critical cases report.</p>
                </div>
                <button
                  onClick={() => setEmailAlerts(!emailAlerts)}
                  className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    emailAlerts ? 'bg-blue-600' : 'bg-slate-200'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      emailAlerts ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Toggle: SMS alerts */}
              <div className="flex items-center justify-between text-xs border-b border-slate-50 pb-3 dark:border-slate-900/50">
                <div>
                  <h4 className="font-bold text-slate-700 dark:text-slate-300">CUG SMS Alerts</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">Send supervisor alerts via mobile networks.</p>
                </div>
                <button
                  onClick={() => setSmsAlerts(!smsAlerts)}
                  className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    smsAlerts ? 'bg-blue-600' : 'bg-slate-200'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      smsAlerts ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Toggle: Weekly Digest */}
              <div className="flex items-center justify-between text-xs pb-1">
                <div>
                  <h4 className="font-bold text-slate-700 dark:text-slate-300">Weekly System Digest</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">Mail summary shop statistics report on Sundays.</p>
                </div>
                <button
                  onClick={() => setWeeklyDigest(!weeklyDigest)}
                  className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    weeklyDigest ? 'bg-blue-600' : 'bg-slate-200'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      weeklyDigest ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          {/* Column 3: Database & Reset tools */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950 shadow-sm space-y-4">
            <div className="flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-855 pb-3">
              <Database className="h-4.5 w-4.5 text-blue-600" />
              <h3 className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Database Integration & State
              </h3>
            </div>

            <div className="space-y-4 pt-2 text-xs">
              <div className="flex justify-between items-center border-b border-slate-50 pb-3 dark:border-slate-900/50">
                <div>
                  <h4 className="font-bold text-slate-700 dark:text-slate-300">Active DB Type</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">Unified browser localStorage cache.</p>
                </div>
                <span className="rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400">
                  SQLite Hybrid
                </span>
              </div>

              <div className="flex justify-between items-center border-b border-slate-50 pb-3 dark:border-slate-900/50">
                <div>
                  <h4 className="font-bold text-slate-700 dark:text-slate-300">Active Roster Size</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">Total monitored sick employees.</p>
                </div>
                <span className="font-black text-blue-600 dark:text-blue-400 text-sm">{employees.length} Records</span>
              </div>

              <div className="pt-2">
                <button
                  onClick={handleResetDatabase}
                  disabled={resetSuccess}
                  className={`flex w-full items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-bold text-white shadow-md transition-all ${
                    resetSuccess
                      ? 'bg-emerald-600 shadow-emerald-500/10'
                      : 'bg-rose-600 hover:bg-rose-700 shadow-rose-500/10 active:scale-98'
                  }`}
                >
                  {resetSuccess ? (
                    <>
                      <Check className="h-4 w-4" />
                      Database Restored!
                    </>
                  ) : (
                    <>
                      <RefreshCw className="h-4 w-4" />
                      Restore Initial Excel DB
                    </>
                  )}
                </button>
                <p className="text-[10px] text-slate-400 mt-2 leading-relaxed text-center">
                  Reverts all simulated additions, edits, and discharges back to the 113 original sheets records.
                </p>
              </div>
            </div>
          </div>

        </div>

      </div>
    </DashboardLayout>
  );
}
