'use client';

import React, { useEffect, useState } from 'react';
import { useDashboard, Employee } from '@/context/DashboardContext';
import DashboardLayout from '@/components/layout/dashboard-layout';
import DrillDownModal from '@/components/dashboard/DrillDownModal';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import { CalendarDays, AlertTriangle, Info, ArrowUpRight } from 'lucide-react';

export default function WeeklyMonitoring() {
  const { employees, setDrillDown } = useDashboard();
  const [mounted, setMounted] = useState(false);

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

  // Weekdays definition
  const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const shops = Array.from(new Set(employees.map(emp => emp.shop)))
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b));

  // Map each employee to a shop and weekday based on reportedDate
  const heatmapData: Record<string, Record<string, number>> = {};
  shops.forEach(shop => {
    heatmapData[shop] = {};
    weekdays.forEach(day => {
      heatmapData[shop][day] = 0;
    });
  });

  employees.forEach(emp => {
    const dateObj = new Date(emp.reportedDate);
    const dayName = weekdays[dateObj.getDay()];
    const shopCat = emp.shop;
    
    if (heatmapData[shopCat] && dayName) {
      heatmapData[shopCat][dayName] += 1;
    }
  });

  // Calculate day-of-week totals for trend chart
  const dayTotals = weekdays.map(day => {
    let count = 0;
    shops.forEach(shop => {
      count += heatmapData[shop][day];
    });
    return { day: day.substring(0, 3), cases: count };
  });

  // Heatmap intensity helper (bg opacity)
  const getCellColor = (count: number) => {
    if (count === 0) return 'bg-slate-50 text-slate-300 dark:bg-slate-900 dark:text-slate-800';
    if (count < 3) return 'bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-400 border border-blue-200 dark:border-blue-900/40';
    if (count < 6) return 'bg-blue-300 text-blue-900 dark:bg-blue-800 dark:text-blue-200 font-bold border border-blue-400';
    if (count < 10) return 'bg-blue-500 text-white font-bold border border-blue-600';
    return 'bg-blue-700 text-white font-extrabold border border-blue-800 animate-pulse';
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        
        {/* Title Panel */}
        <div>
          <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100 uppercase tracking-tight">
            Weekly Health Monitoring & Intake Analytics
          </h2>
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Monitoring weekly patterns of reporting sick status. Track shop-floor and weekday admission trends.
          </p>
        </div>

        {/* Top Info Banner */}
        <div className="flex gap-3 rounded-xl border border-blue-200 bg-blue-50/50 p-4 dark:border-blue-900/40 dark:bg-blue-950/20">
          <Info className="h-5 w-5 text-blue-600 flex-shrink-0" />
          <div className="text-xs text-blue-800 dark:text-blue-300">
            <span className="font-bold">Aesthetic Heatmap:</span> Click on any shop name on the heatmap row header to drill down into shop-specific engineering supervision, active sick rosters, and historical trend reports.
          </div>
        </div>

        {/* Heatmap Section */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Shop Floors vs. Weekday Intake Heatmap Matrix
            </h3>
            <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400">
              <span>Low</span>
              <span className="h-3 w-3 bg-blue-100 rounded" />
              <span className="h-3 w-3 bg-blue-300 rounded" />
              <span className="h-3 w-3 bg-blue-500 rounded" />
              <span className="h-3 w-3 bg-blue-700 rounded" />
              <span>High</span>
            </div>
          </div>

          {/* Custom Heatmap Grid */}
          <div className="overflow-x-auto">
            <div className="min-w-[600px] space-y-2">
              {/* Grid Header */}
              <div className="grid grid-cols-8 gap-2 text-center text-[10px] font-bold text-slate-400 uppercase tracking-wider pb-2 border-b border-slate-100 dark:border-slate-800">
                <div className="text-left pl-2">Shop Name</div>
                {weekdays.map(day => (
                  <div key={day}>{day}</div>
                ))}
              </div>

              {/* Grid Rows */}
              {shops.map(shop => (
                <div key={shop} className="grid grid-cols-8 gap-2 items-center">
                  <div
                    onClick={() => setDrillDown({ type: 'shop', value: shop })}
                    className="flex items-center justify-between pl-2 text-xs font-bold text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer transition-colors"
                  >
                    <span>{shop}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-slate-300 group-hover:text-blue-500" />
                  </div>
                  {weekdays.map(day => {
                    const val = heatmapData[shop][day];
                    return (
                      <div
                        key={day}
                        onClick={() => setDrillDown({ type: 'shop', value: shop })}
                        className={`flex h-12 items-center justify-center rounded-lg text-xs font-semibold cursor-pointer transition-all hover:scale-105 ${getCellColor(val)}`}
                        title={`${val} cases reported in ${shop} on ${day}`}
                      >
                        {val}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Intake Distribution Line Chart */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950 shadow-sm md:col-span-2">
            <h3 className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-6">
              Total Weekly Intake Distribution (Day of the Week Trend)
            </h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dayTotals}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} className="stroke-slate-200 dark:stroke-slate-800" />
                  <XAxis dataKey="day" className="text-[10px] fill-slate-400" tickLine={false} />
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
                  <Line type="monotone" dataKey="cases" stroke="#2563eb" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} name="Intake Count" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Quick Supervisor Checklist card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-1.5 mb-3">
                <CalendarDays className="h-4 w-4 text-blue-600" />
                <h3 className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Weekly Safety Checks
                </h3>
              </div>
              <div className="space-y-3 mt-4 text-xs">
                <div className="flex items-start gap-2.5">
                  <input type="checkbox" defaultChecked className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
                  <span className="text-slate-600 dark:text-slate-400">Validate shop-wise attendance records with hospital lists.</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <input type="checkbox" defaultChecked className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
                  <span className="text-slate-600 dark:text-slate-400">Trigger supervisor checks for employees absent &gt; 5 days.</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <input type="checkbox" className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
                  <span className="text-slate-600 dark:text-slate-400">Coordinate with Chief Medical Officer on ICU patient visits.</span>
                </div>
                <div className="flex items-start gap-2.5">
                  <input type="checkbox" className="mt-0.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
                  <span className="text-slate-600 dark:text-slate-400">Generate weekly shop fitness projections.</span>
                </div>
              </div>
            </div>
            
            <div className="rounded bg-rose-50 p-2.5 text-[10px] font-semibold text-rose-800 dark:bg-rose-950/20 dark:text-rose-300 flex items-start gap-2 mt-4">
              <AlertTriangle className="h-4 w-4 flex-shrink-0" />
              <span>
                Caution: Increased sick reports observed on Mondays. Assess workplace ergonomic variables.
              </span>
            </div>
          </div>
        </div>

        {/* Drill Down Modal Portal */}
        <DrillDownModal />

      </div>
    </DashboardLayout>
  );
}
