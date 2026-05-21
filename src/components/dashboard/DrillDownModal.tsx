'use client';

import React from 'react';
import { useDashboard, Employee } from '@/context/DashboardContext';
import {
  X,
  User,
  Phone,
  Building2,
  Calendar,
  AlertTriangle,
  FileSpreadsheet,
  Activity,
  ArrowRight
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from 'recharts';

export default function DrillDownModal() {
  const { drillDown, setDrillDown, employees } = useDashboard();

  if (!drillDown) return null;

  const { type, value } = drillDown;

  // Filter employees matching this selection
  let filteredEmployees: Employee[] = [];
  let title = '';
  let subtitle = '';

  if (type === 'shop') {
    filteredEmployees = employees.filter(
      emp => emp.shop.toLowerCase() === value.toLowerCase()
    );
    title = `${value} Detailed View`;
    subtitle = 'Shop-level health monitoring and engineering supervision analytics';
  } else if (type === 'supervisory') {
    filteredEmployees = employees.filter(
      emp => emp.supervisoryType.toLowerCase() === value.toLowerCase()
    );
    title = `${value} Sick Employees`;
    subtitle = 'Analysis of supervisory vs non-supervisory staff under sick status';
  } else if (type === 'kpi') {
    if (value === 'total') {
      filteredEmployees = employees;
      title = 'All Sick Employees';
      subtitle = 'Complete list of active employees under sick status';
    } else if (value === 'critical') {
      // Filter based on "ICU" or "Surgery" in remarks
      filteredEmployees = employees.filter(
        emp => emp.remarks.toLowerCase().includes('icu') || emp.remarks.toLowerCase().includes('surgery')
      );
      title = 'Critical / Admitted Cases';
      subtitle = 'Employees hospitalized or recovering from major medical procedures';
    } else {
      filteredEmployees = employees;
      title = 'Sick Employee Listing';
      subtitle = 'Consolidated health status records';
    }
  }

  // Calculate stats
  const totalCases = filteredEmployees.length;
  const deptBreakdown = filteredEmployees.reduce((acc, curr) => {
    acc[curr.department] = (acc[curr.department] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Dynamic SSE details for shops
  const KNOWN_SHOPS: Record<string, { name: string; designation: string; phone: string; section: string }> = {
    'furnishing shop': {
      name: 'Rajesh Kumar',
      designation: 'Sr. Section Engineer (Furnishing)',
      phone: '9003149201',
      section: 'Carriage Furnishing & Fitting'
    },
    'shell shop': {
      name: 'M. P. Singh',
      designation: 'Sr. Section Engineer (Shell)',
      phone: '9003149114',
      section: 'Bogie Welding & Shell Fabric'
    },
    'bogie assembly': {
      name: 'V. S. Mani',
      designation: 'Sr. Section Engineer (Bogie)',
      phone: '9003149455',
      section: 'Bogie & Underframe Fabrication'
    },
    'paint shop': {
      name: 'K. J. Devassia',
      designation: 'Sr. Section Engineer (Paint)',
      phone: '9003149582',
      section: 'Coach Finishing & Painting'
    },
    'shop 30': {
      name: 'K. S. Pillai',
      designation: 'Sr. Section Engineer (Shop 30)',
      phone: '9003149132',
      section: 'Shop 30 Operations'
    }
  };

  const keyShop = value.toLowerCase().trim();
  let activeSse = KNOWN_SHOPS[keyShop];

  if (!activeSse) {
    // Try to find a supervisor in this shop from the employee roster
    const supervisorEmp = employees.find(
      emp => emp.shop.toLowerCase() === keyShop && emp.supervisoryType.toLowerCase() === 'supervisory'
    );

    const sseNames = [
      'R. K. Murthy', 'S. Ananth', 'P. K. Biswas', 'V. K. Yadav', 'S. S. Rao',
      'G. S. Prasad', 'H. S. Rawat', 'A. Srinivasan', 'M. Karthik', 'T. R. Naik'
    ];
    let hash = 0;
    for (let i = 0; i < value.length; i++) {
      hash = value.charCodeAt(i) + ((hash << 5) - hash);
    }
    const defaultName = sseNames[Math.abs(hash) % sseNames.length];
    const name = supervisorEmp ? supervisorEmp.employeeName : defaultName;
    const phone = '900314' + String(Math.abs(hash) % 9000 + 1000);

    activeSse = {
      name,
      designation: `Sr. Section Engineer (${value})`,
      phone,
      section: `${value} Block Operations`
    };
  }

  // Generate trend data based on reported dates
  // Group by date
  const dateCounts = filteredEmployees.reduce((acc, curr) => {
    const d = curr.reportedDate;
    acc[d] = (acc[d] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const trendData = Object.keys(dateCounts)
    .sort()
    .map(date => ({
      date: date.substring(5), // MM-DD
      cases: dateCounts[date]
    }));

  // Generate weekday distribution data (weekly monitoring analytics)
  const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const weekdayCounts = filteredEmployees.reduce((acc, curr) => {
    const dayIndex = new Date(curr.reportedDate).getDay();
    const dayName = weekdays[dayIndex];
    acc[dayName] = (acc[dayName] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const weekdayData = weekdays.map(day => ({
    day: day.substring(0, 3),
    cases: weekdayCounts[day] || 0
  }));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm animate-fade-in">
      <div className="flex h-[90vh] w-full max-w-6xl flex-col rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-950 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-6 py-4 dark:border-slate-800 dark:bg-slate-900/50">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">{title}</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>
            </div>
          </div>
          <button
            onClick={() => setDrillDown(null)}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-300"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Top Panel: SSE & Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* SSE Details Card */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-5 dark:border-slate-800 dark:bg-slate-900/20">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">
                <User className="h-4 w-4 text-blue-600" />
                <span>Supervising SSE Details</span>
              </div>
              <div className="space-y-3">
                <div>
                  <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">{activeSse.name}</h4>
                  <p className="text-xs font-medium text-blue-600 dark:text-blue-400">{activeSse.designation}</p>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                  <Building2 className="h-3.5 w-3.5" />
                  <span>Section: {activeSse.section}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                  <Phone className="h-3.5 w-3.5" />
                  <span>CUG Mobile: +91 {activeSse.phone}</span>
                </div>
              </div>
            </div>

            {/* Quick Stats Card */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-5 dark:border-slate-800 dark:bg-slate-900/20">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                <Activity className="h-4 w-4 text-blue-600" />
                <span>Shop Status Summary</span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold">Total Active Sick</span>
                  <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">{totalCases}</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold">Risk Index</span>
                  <p className={`text-2xl font-bold ${
                    totalCases > 25 ? 'text-rose-600' : totalCases > 10 ? 'text-amber-500' : 'text-emerald-500'
                  }`}>
                    {totalCases > 25 ? 'CRITICAL' : totalCases > 10 ? 'MEDIUM' : 'LOW'}
                  </p>
                </div>
              </div>
              <div className="mt-3 border-t border-slate-200 pt-3 dark:border-slate-800">
                <span className="text-[10px] text-slate-400 uppercase font-bold">Department Share</span>
                <div className="mt-1 flex flex-wrap gap-1">
                  {Object.entries(deptBreakdown).map(([dept, count]) => (
                    <span
                      key={dept}
                      className="rounded bg-blue-100 px-1.5 py-0.5 text-[9px] font-bold text-blue-800 dark:bg-blue-950/60 dark:text-blue-400"
                    >
                      {dept}: {count}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Alert Flags Card */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-5 dark:border-slate-800 dark:bg-slate-900/20">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                <AlertTriangle className="h-4 w-4 text-rose-500 animate-bounce" />
                <span>Supervision Alerts</span>
              </div>
              <div className="space-y-2">
                <div className="flex gap-2 rounded bg-amber-50 p-2 text-[10px] font-medium text-amber-800 dark:bg-amber-950/20 dark:text-amber-300">
                  <AlertTriangle className="h-4 w-4 flex-shrink-0" />
                  <span>
                    Ensure regular cell phone follow-ups are conducted. Medical verification reports must be submitted weekly.
                  </span>
                </div>
                <div className="flex gap-2 rounded bg-rose-50 p-2 text-[10px] font-medium text-rose-800 dark:bg-rose-950/20 dark:text-rose-300">
                  <Activity className="h-4 w-4 flex-shrink-0" />
                  <span>
                    PCMO authorization required for extensions beyond 30 days of active sick status.
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Middle Panel: Charts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Historical trend graph */}
            <div className="rounded-xl border border-slate-200 p-5 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-sm">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">
                Historical Sick Report Trend
              </h3>
              <div className="h-52 w-full">
                {trendData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trendData}>
                      <defs>
                        <linearGradient id="drillTrend" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#2563eb" stopOpacity={0.4} />
                          <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} className="stroke-slate-200 dark:stroke-slate-800" />
                      <XAxis dataKey="date" className="text-[10px] fill-slate-400" tickLine={false} />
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
                      <Area type="monotone" dataKey="cases" stroke="#2563eb" fillOpacity={1} fill="url(#drillTrend)" strokeWidth={2} name="Cases" />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full items-center justify-center text-xs text-slate-400">
                    No historical trend data available.
                  </div>
                )}
              </div>
            </div>

            {/* Weekly Monitoring Analytics */}
            <div className="rounded-xl border border-slate-200 p-5 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-sm">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">
                Weekday Intake Distribution
              </h3>
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weekdayData}>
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
                    <Bar dataKey="cases" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Cases" maxBarSize={30} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Bottom Panel: Employee Table */}
          <div className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 overflow-hidden shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/50 px-5 py-3 dark:border-slate-800 dark:bg-slate-900/50">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="h-4.5 w-4.5 text-blue-600" />
                <h3 className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                  Active Sick Employees
                </h3>
              </div>
              <span className="rounded-full bg-slate-200 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-slate-600 dark:text-slate-400">
                {filteredEmployees.length} Records
              </span>
            </div>

            <div className="overflow-x-auto max-h-[300px]">
              <table className="w-full text-left border-collapse">
                <thead className="sticky top-0 bg-slate-50 dark:bg-slate-900 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="px-4 py-2.5">Emp ID</th>
                    <th className="px-4 py-2.5">Name</th>
                    <th className="px-4 py-2.5">Designation</th>
                    <th className="px-4 py-2.5">Department</th>
                    <th className="px-4 py-2.5">Shop</th>
                    <th className="px-4 py-2.5">Reported Date</th>
                    <th className="px-4 py-2.5">Remarks</th>
                    <th className="px-4 py-2.5">Reporting Officer</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50 text-xs text-slate-700 dark:text-slate-300">
                  {filteredEmployees.map(emp => (
                    <tr key={emp.employeeId} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/10">
                      <td className="px-4 py-2.5 font-semibold text-blue-600 dark:text-blue-400">{emp.employeeId}</td>
                      <td className="px-4 py-2.5 font-bold">{emp.employeeName}</td>
                      <td className="px-4 py-2.5">{emp.designation}</td>
                      <td className="px-4 py-2.5">{emp.department}</td>
                      <td className="px-4 py-2.5">{emp.shop}</td>
                      <td className="px-4 py-2.5 whitespace-nowrap">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-slate-400" />
                          {emp.reportedDate}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 max-w-[200px] truncate" title={emp.remarks}>{emp.remarks}</td>
                      <td className="px-4 py-2.5">{emp.reportingOfficer}</td>
                    </tr>
                  ))}
                  {filteredEmployees.length === 0 && (
                    <tr>
                      <td colSpan={8} className="px-4 py-8 text-center text-slate-400">
                        No employees found matching the criteria.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 border-t border-slate-200 bg-slate-50 px-6 py-3 dark:border-slate-800 dark:bg-slate-900/50">
          <button
            onClick={() => setDrillDown(null)}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Close Analytics
          </button>
        </div>
      </div>
    </div>
  );
}
