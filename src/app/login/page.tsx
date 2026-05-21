'use client';

import React, { useState } from 'react';
import { useDashboard, UserRole } from '@/context/DashboardContext';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Lock, User as UserIcon, Activity } from 'lucide-react';

export default function LoginPage() {
  const { login } = useDashboard();
  const router = useRouter();
  const [username, setUsername] = useState('pcmo_admin');
  const [password, setPassword] = useState('password');
  const [role, setRole] = useState<UserRole>('PCMO');
  const [error, setError] = useState('');

  const demoCredentials: Record<UserRole, { user: string; label: string }> = {
    PCMO: { user: 'pcmo_admin', label: 'Principal Chief Medical Officer' },
    'Medical Officer': { user: 'mo_priya', label: 'Senior Medical Officer' },
    SSE: { user: 'sse_rajesh', label: 'Sr. Section Engineer (Furnishing)' },
    Supervisor: { user: 'sup_khan', label: 'Shop Floor Supervisor' }
  };

  const handleDemoClick = (selectedRole: UserRole) => {
    setRole(selectedRole);
    setUsername(demoCredentials[selectedRole].user);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      setError('Please fill in all fields');
      return;
    }
    
    // Simple demo validation
    login(username, role);
    router.push('/');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-tr from-slate-100 via-blue-50/50 to-slate-100 px-4 dark:from-slate-950 dark:via-blue-950/20 dark:to-slate-950">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white/80 shadow-xl backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/80">
        
        {/* Top Header Panel */}
        <div className="bg-gradient-to-r from-blue-700 to-indigo-800 px-8 py-8 text-center text-white">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white/10 backdrop-blur-sm border border-white/20 mb-3">
            <Activity className="h-6 w-6 text-white animate-pulse" />
          </div>
          <h2 className="text-xl font-bold tracking-tight uppercase">IR-HMIS Enterprise</h2>
          <p className="text-xs font-semibold text-blue-200 mt-1">
            Sick Employee Monitoring Dashboard
          </p>
        </div>

        {/* Login Form Panel */}
        <div className="p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="rounded-lg bg-rose-50 p-3 text-xs font-semibold text-rose-600 dark:bg-rose-950/30 dark:text-rose-400">
                {error}
              </div>
            )}

            {/* Role Select Pills */}
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                Select Your Role
              </label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {(Object.keys(demoCredentials) as UserRole[]).map(r => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => handleDemoClick(r)}
                    className={`rounded-lg py-2 text-center text-[10px] font-bold transition-all border ${
                      role === r
                        ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700 dark:hover:bg-slate-700/50'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            {/* Username Input */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                Username
              </label>
              <div className="relative">
                <UserIcon className="absolute top-3 left-3 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="Enter employee ID or email"
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-xs font-semibold outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100 dark:border-slate-800 dark:bg-slate-950 dark:focus:border-blue-500 dark:focus:bg-slate-900"
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute top-3 left-3 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-xs font-semibold outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100 dark:border-slate-800 dark:bg-slate-950 dark:focus:border-blue-500 dark:focus:bg-slate-900"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 py-3 text-xs font-bold text-white shadow-lg shadow-blue-500/20 hover:bg-blue-700 active:scale-98 transition-all"
            >
              <ShieldCheck className="h-4.5 w-4.5" />
              Authenticate & Enter
            </button>
          </form>

          {/* Quick Helper Credentials Card */}
          <div className="mt-8 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/40">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
              Demo Credentials Help
            </h4>
            <div className="space-y-2 text-[11px] text-slate-600 dark:text-slate-400">
              <div className="flex justify-between border-b border-slate-100 pb-1.5 dark:border-slate-800/60">
                <span className="font-bold text-slate-700 dark:text-slate-300">PCMO (Admin):</span>
                <span>User: <code className="bg-white dark:bg-slate-900 px-1 py-0.5 rounded font-mono font-bold text-blue-600">pcmo_admin</code> / Pass: <code className="bg-white dark:bg-slate-900 px-1 py-0.5 rounded font-mono text-slate-400">password</code></span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-1.5 dark:border-slate-800/60">
                <span className="font-bold text-slate-700 dark:text-slate-300">Medical Officer:</span>
                <span>User: <code className="bg-white dark:bg-slate-900 px-1 py-0.5 rounded font-mono font-bold text-blue-600">mo_priya</code> / Pass: <code className="bg-white dark:bg-slate-900 px-1 py-0.5 rounded font-mono text-slate-400">password</code></span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-1.5 dark:border-slate-800/60">
                <span className="font-bold text-slate-700 dark:text-slate-300">SSE:</span>
                <span>User: <code className="bg-white dark:bg-slate-900 px-1 py-0.5 rounded font-mono font-bold text-blue-600">sse_rajesh</code> / Pass: <code className="bg-white dark:bg-slate-900 px-1 py-0.5 rounded font-mono text-slate-400">password</code></span>
              </div>
              <div className="flex justify-between">
                <span className="font-bold text-slate-700 dark:text-slate-300">Supervisor:</span>
                <span>User: <code className="bg-white dark:bg-slate-900 px-1 py-0.5 rounded font-mono font-bold text-blue-600">sup_khan</code> / Pass: <code className="bg-white dark:bg-slate-900 px-1 py-0.5 rounded font-mono text-slate-400">password</code></span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
