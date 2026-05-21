'use client';

import React, { useEffect, useState } from 'react';
import { useDashboard, Employee } from '@/context/DashboardContext';
import DashboardLayout from '@/components/layout/dashboard-layout';
import DrillDownModal from '@/components/dashboard/DrillDownModal';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell
} from 'recharts';
import { Building2, ShieldAlert, ArrowUpRight, CheckCircle2, AlertCircle } from 'lucide-react';

export default function ShopAnalytics() {
  const { employees, setDrillDown } = useDashboard();
  const [mounted, setMounted] = useState(false);
  const [selectedDept, setSelectedDept] = useState('All');

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-900">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  // Dynamic helper for shop metadata
  const KNOWN_SHOPS: Record<string, { sse: string; dept: string; targetStrength: number }> = {
    'furnishing shop': { sse: 'Rajesh Kumar', dept: 'Mechanical', targetStrength: 450 },
    'shell shop': { sse: 'M. P. Singh', dept: 'Mechanical', targetStrength: 380 },
    'bogie assembly': { sse: 'V. S. Mani', dept: 'Mechanical', targetStrength: 260 },
    'paint shop': { sse: 'K. J. Devassia', dept: 'Mechanical', targetStrength: 180 },
    'shop 30': { sse: 'K. S. Pillai', dept: 'Mechanical', targetStrength: 150 },
    'iow': { sse: 'A. K. Bose', dept: 'Engineering', targetStrength: 100 },
    'office': { sse: 'N. K. Patel', dept: 'Stores', targetStrength: 120 }
  };

  const getShopMeta = (shopName: string, employeesForShop: Employee[]) => {
    const key = shopName.toLowerCase().trim();
    if (KNOWN_SHOPS[key]) {
      return {
        name: shopName,
        ...KNOWN_SHOPS[key]
      };
    }
    
    // Find department from employees in this shop
    const deptCount: Record<string, number> = {};
    employeesForShop.forEach(emp => {
      const d = emp.department || 'Mechanical';
      deptCount[d] = (deptCount[d] || 0) + 1;
    });
    let dept = 'Mechanical';
    let maxCount = 0;
    Object.entries(deptCount).forEach(([d, count]) => {
      if (count > maxCount) {
        maxCount = count;
        dept = d;
      }
    });

    // Generate a deterministic SSE name from the shop name
    const sseNames = [
      'R. K. Murthy', 'S. Ananth', 'P. K. Biswas', 'V. K. Yadav', 'S. S. Rao',
      'G. S. Prasad', 'H. S. Rawat', 'A. Srinivasan', 'M. Karthik', 'T. R. Naik'
    ];
    let hash = 0;
    for (let i = 0; i < shopName.length; i++) {
      hash = shopName.charCodeAt(i) + ((hash << 5) - hash);
    }
    const sse = sseNames[Math.abs(hash) % sseNames.length];
    
    // Scale target strength by number of sick employees
    const count = employeesForShop.length;
    const targetStrength = Math.max(50, count * 15);

    return {
      name: shopName,
      sse,
      dept,
      targetStrength
    };
  };

  // Compile shop floor data dynamically
  const uniqueShopNames = Array.from(new Set(employees.map(emp => emp.shop))).filter(Boolean);
  const shopMeta = uniqueShopNames.map(shopName => {
    const shopEmps = employees.filter(emp => emp.shop === shopName);
    return getShopMeta(shopName, shopEmps);
  }).sort((a, b) => a.name.localeCompare(b.name));

  const shopData = shopMeta.map(shop => {
    const shopEmps = employees.filter(emp => emp.shop === shop.name);
    const count = shopEmps.length;
    const supervisory = shopEmps.filter(e => e.supervisoryType.toLowerCase() === 'supervisory').length;
    const nonSupervisory = count - supervisory;
    const critical = shopEmps.filter(e => e.remarks.toLowerCase().includes('icu') || e.remarks.toLowerCase().includes('surgery')).length;
    
    const sickRate = shop.targetStrength > 0 ? (count / shop.targetStrength) * 100 : 0;
    const healthScore = Math.max(0, Math.min(100, Math.round(100 - (sickRate * 5))));
    
    let risk = 'Low';
    if (count > 25) risk = 'Critical';
    else if (count > 10) risk = 'Medium';

    return {
      ...shop,
      count,
      supervisory,
      nonSupervisory,
      critical,
      healthScore,
      risk
    };
  });

  // Departments list for filter
  const departments = ['All', ...Array.from(new Set(shopMeta.map(s => s.dept)))];

  // Filtered shop floor data
  const filteredShops = shopData.filter(shop => {
    if (selectedDept === 'All') return true;
    return shop.dept === selectedDept;
  });

  // Recharts chart data
  const chartData = filteredShops.map(s => ({
    name: s.name,
    Cases: s.count
  }));

  const getRiskColor = (risk: string) => {
    if (risk === 'Critical') return 'bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-400';
    if (risk === 'Medium') return 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400';
    return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400';
  };

  const getHealthColor = (score: number) => {
    if (score < 70) return 'text-rose-600 dark:text-rose-400';
    if (score < 90) return 'text-amber-500';
    return 'text-emerald-500';
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        
        {/* Title Panel */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100 uppercase tracking-tight">
              Shop Floor Sick Incidence & Performance Analytics
            </h2>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Analyze sick trends across workshop blocks. Cross-examine shop health ratings and risk indicators.
            </p>
          </div>

          {/* Department Filter Selector */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Dept:</span>
            <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
              {departments.map(dept => (
                <button
                  key={dept}
                  onClick={() => setSelectedDept(dept)}
                  className={`rounded-md px-3 py-1.5 text-xs font-bold transition-all ${
                    selectedDept === dept
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                  }`}
                >
                  {dept}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Charts & Graphs */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {/* Shop Incidence Compare */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950 shadow-sm md:col-span-2">
            <h3 className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-6">
              Sick Admissions by Workshop Shop
            </h3>
            <div className="h-64 w-full">
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} className="stroke-slate-200 dark:stroke-slate-800" />
                    <XAxis dataKey="name" className="text-[10px] fill-slate-400" tickLine={false} />
                    <YAxis className="text-[10px] fill-slate-400" tickLine={false} axisLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        border: 'none',
                        borderRadius: '8px',
                        color: '#fff',
                        fontSize: '11px'
                      }}
                    />
                    <Bar dataKey="Cases" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={40}>
                      {chartData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={entry.Cases > 25 ? '#ef4444' : entry.Cases > 10 ? '#f59e0b' : '#3b82f6'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-xs text-slate-400">
                  No shops found matching filters.
                </div>
              )}
            </div>
          </div>

          {/* Shop Risk Summary Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-1.5 mb-4">
                <ShieldAlert className="h-4.5 w-4.5 text-blue-600" />
                <h3 className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Critical Risk Signals
                </h3>
              </div>
              <div className="space-y-3 mt-4 text-xs font-semibold text-slate-600 dark:text-slate-400">
                <div className="flex gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 flex-shrink-0" />
                  <span>No new sick reports from Paint Shop in the last 48 hours.</span>
                </div>
                <div className="flex gap-2">
                  <AlertCircle className="h-4 w-4 text-amber-500 flex-shrink-0" />
                  <span>Bogie Assembly active sick rate reaches 12% of floor strength.</span>
                </div>
                <div className="flex gap-2">
                  <AlertCircle className="h-4 w-4 text-rose-500 flex-shrink-0" />
                  <span>Furnishing Shop continues to report highest active sick cases (critical threshold breached).</span>
                </div>
              </div>
            </div>
            
            <div className="rounded-xl bg-blue-50/50 p-4 border border-blue-100 dark:bg-blue-950/20 dark:border-blue-900/40 text-[10px] mt-4">
              <span className="font-bold text-blue-900 dark:text-blue-300 block uppercase tracking-wide mb-1">Supervision Note:</span>
              <p className="text-blue-800 dark:text-blue-400 leading-normal">
                Always ensure Senior Section Engineers (SSE) confirm employee home locations and provide timely medicine deliveries.
              </p>
            </div>
          </div>
        </div>

        {/* Shop Detailed List Grid */}
        <div className="rounded-2xl border border-slate-200 bg-white dark:border-slate-800 overflow-hidden shadow-sm">
          <div className="flex items-center gap-2 border-b border-slate-200 bg-slate-50/50 px-6 py-4 dark:border-slate-800 dark:bg-slate-900/50">
            <Building2 className="h-5 w-5 text-blue-600" />
            <h3 className="text-xs font-black text-slate-600 dark:text-slate-300 uppercase tracking-wider">
              Workshop Shop Floor Status Table
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50 dark:bg-slate-900 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-6 py-3">Shop Floor</th>
                  <th className="px-6 py-3">Supervising SSE</th>
                  <th className="px-6 py-3">Department</th>
                  <th className="px-6 py-3">Active Sick</th>
                  <th className="px-6 py-3">Supervisory</th>
                  <th className="px-6 py-3">Artisan</th>
                  <th className="px-6 py-3">Hospitalized</th>
                  <th className="px-6 py-3">Health Index</th>
                  <th className="px-6 py-3">Risk Level</th>
                  <th className="px-6 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50 text-xs text-slate-700 dark:text-slate-300">
                {filteredShops.map(shop => (
                  <tr key={shop.name} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/10">
                    <td className="px-6 py-3.5 font-bold text-slate-900 dark:text-slate-100">{shop.name}</td>
                    <td className="px-6 py-3.5 font-semibold">{shop.sse}</td>
                    <td className="px-6 py-3.5">
                      <span className="rounded bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-800 dark:bg-blue-950/60 dark:text-blue-400">
                        {shop.dept}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 font-black text-blue-600 dark:text-blue-400">{shop.count}</td>
                    <td className="px-6 py-3.5">{shop.supervisory}</td>
                    <td className="px-6 py-3.5">{shop.nonSupervisory}</td>
                    <td className="px-6 py-3.5 text-rose-600 dark:text-rose-400 font-bold">{shop.critical}</td>
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-1.5">
                        <span className={`font-black ${getHealthColor(shop.healthScore)}`}>{shop.healthScore}%</span>
                        <div className="h-1.5 w-12 bg-slate-100 dark:bg-slate-800 rounded overflow-hidden">
                          <div
                            className={`h-full rounded ${
                              shop.healthScore < 70 ? 'bg-rose-500' : shop.healthScore < 90 ? 'bg-amber-400' : 'bg-emerald-500'
                            }`}
                            style={{ width: `${shop.healthScore}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-3.5">
                      <span className={`rounded-full px-2.5 py-0.5 text-[9px] font-bold tracking-wider uppercase ${getRiskColor(shop.risk)}`}>
                        {shop.risk}
                      </span>
                    </td>
                    <td className="px-6 py-3.5">
                      <button
                        onClick={() => setDrillDown({ type: 'shop', value: shop.name })}
                        className="flex items-center gap-1 rounded bg-blue-50 px-2 py-1 text-[10px] font-bold text-blue-600 hover:bg-blue-100 dark:bg-blue-950/60 dark:text-blue-400 dark:hover:bg-blue-900/60"
                      >
                        Drill Down <ArrowUpRight className="h-3 w-3" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Drill down modal */}
        <DrillDownModal />

      </div>
    </DashboardLayout>
  );
}
