'use client';

import React, { useEffect, useState } from 'react';
import { useDashboard, Employee, UserRole } from '@/context/DashboardContext';
import DashboardLayout from '@/components/layout/dashboard-layout';
import DrillDownModal from '@/components/dashboard/DrillDownModal';
import { useRouter } from 'next/navigation';
import {
  Activity,
  Users,
  ShieldCheck,
  AlertOctagon,
  Building,
  ArrowUpRight,
  TrendingUp,
  FileText,
  Clock,
  Plus
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';

export default function DashboardHome() {
  const {
    employees,
    currentUser,
    setDrillDown,
    addEmployee,
    searchTerm
  } = useDashboard();

  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);

  // Form states for new sick employee reporting
  const [newEmpId, setNewEmpId] = useState('');
  const [newUmid, setNewUmid] = useState('');
  const [newName, setNewName] = useState('');
  const [newDesig, setNewDesig] = useState('');
  const [newDept, setNewDept] = useState('Mechanical');
  const [newShop, setNewShop] = useState('');
  const [newSupervisory, setNewSupervisory] = useState('Non-Supervisory');
  const [newRemarks, setNewRemarks] = useState('');
  const [newPhone, setNewPhone] = useState('');

  useEffect(() => {
    setMounted(true);
    // Redirect to login if user is not authenticated
    const savedUser = localStorage.getItem('currentUser');
    if (!savedUser) {
      router.push('/login');
    }
  }, [router]);

  useEffect(() => {
    if (employees.length > 0) {
      const uniqueShops = Array.from(new Set(employees.map(e => e.shop)))
        .filter(Boolean)
        .sort((a, b) => a.localeCompare(b));
      if (uniqueShops.length > 0 && (!newShop || !uniqueShops.includes(newShop))) {
        setNewShop(uniqueShops[0]);
      }
    }
  }, [employees, newShop]);

  if (!mounted || !currentUser) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-900">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  // Filter employees by header search term
  const displayedEmployees = employees.filter(emp => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      emp.employeeName.toLowerCase().includes(term) ||
      emp.employeeId.toLowerCase().includes(term) ||
      emp.umid.toLowerCase().includes(term) ||
      emp.designation.toLowerCase().includes(term) ||
      emp.shop.toLowerCase().includes(term)
    );
  });

  // Calculate KPI values
  const totalActiveSick = displayedEmployees.length;
  
  const supervisorySick = displayedEmployees.filter(
    emp => emp.supervisoryType.toLowerCase() === 'supervisory'
  ).length;
  
  const nonSupervisorySick = totalActiveSick - supervisorySick;
  
  const criticalCases = displayedEmployees.filter(
    emp => emp.remarks.toLowerCase().includes('icu') || emp.remarks.toLowerCase().includes('surgery')
  ).length;

  // Group by Shop to find shop with highest count
  const shopCounts = displayedEmployees.reduce((acc, curr) => {
    acc[curr.shop] = (acc[curr.shop] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  let highestShopName = 'N/A';
  let highestShopCount = 0;
  Object.entries(shopCounts).forEach(([shop, count]) => {
    if (count > highestShopCount) {
      highestShopCount = count;
      highestShopName = shop;
    }
  });

  // Recharts: Shop-wise data
  const shopChartData = Object.entries(shopCounts)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  // Recharts: Supervisory vs Non-supervisory breakdown
  const pieData = [
    { name: 'Supervisory', value: supervisorySick },
    { name: 'Non-Supervisory', value: nonSupervisorySick }
  ];
  const COLORS = ['#2563eb', '#38bdf8'];

  // Recharts: Historical reporting trend (by date)
  const dateCounts = displayedEmployees.reduce((acc, curr) => {
    const d = curr.reportedDate;
    acc[d] = (acc[d] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const trendData = Object.keys(dateCounts)
    .sort()
    .slice(-15) // Keep last 15 active dates
    .map(date => ({
      date: date.substring(5), // MM-DD
      cases: dateCounts[date]
    }));

  const handleShopBarClick = (data: any) => {
    if (data && data.activePayload && data.activePayload.length > 0) {
      const clickedShop = data.activePayload[0].payload.name;
      setDrillDown({ type: 'shop', value: clickedShop });
    }
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmpId || !newName || !newDesig) return;

    addEmployee({
      employeeId: newEmpId,
      umid: newUmid || `513009${Math.floor(100 + Math.random() * 900)}`,
      employeeName: newName,
      designation: newDesig,
      department: newDept,
      shop: newShop,
      supervisoryType: newSupervisory,
      reportedDate: new Date().toISOString().split('T')[0],
      remarks: newRemarks || 'Reported under sick status. Under observation.',
      reportingOfficer: currentUser.name,
      contactNo: newPhone || '900314' + Math.floor(1000 + Math.random() * 9000)
    });

    // Reset Form
    setNewEmpId('');
    setNewUmid('');
    setNewName('');
    setNewDesig('');
    setNewRemarks('');
    setNewPhone('');
    setShowAddForm(false);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        
        {/* Top Header Panel - Title, Date & Quick action */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100 uppercase tracking-tight">
              Hospital Monitoring & Integration System (HMIS)
            </h2>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Railway Workshop Sick Employee Analytics Console | Live Status Dashboard
            </p>
          </div>
          
          {/* Action buttons based on Role */}
          <div className="flex items-center gap-2">
            {(currentUser.role === 'Supervisor' || currentUser.role === 'PCMO') && (
              <button
                onClick={() => setShowAddForm(!showAddForm)}
                className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-blue-500/20 hover:bg-blue-700 active:scale-98 transition-all"
              >
                <Plus className="h-4 w-4" />
                Report Sick Employee
              </button>
            )}
            <button
              onClick={() => router.push('/reports')}
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-900"
            >
              <FileText className="h-4 w-4" />
              Detailed Reports
            </button>
          </div>
        </div>

        {/* Add Employee Form Overlay / Box */}
        {showAddForm && (
          <div className="rounded-2xl border border-blue-200 bg-blue-50/50 p-6 dark:border-blue-900/40 dark:bg-blue-950/10 shadow-inner animate-slide-in">
            <h3 className="text-sm font-bold text-blue-900 dark:text-blue-300 uppercase tracking-wider mb-4">
              Report New Sick Employee Form
            </h3>
            <form onSubmit={handleAddSubmit} className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
              <div>
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Employee ID</label>
                <input
                  type="text"
                  required
                  value={newEmpId}
                  onChange={e => setNewEmpId(e.target.value)}
                  placeholder="e.g. 689995"
                  className="w-full mt-1 rounded-lg border border-slate-200 bg-white p-2 text-xs outline-none dark:border-slate-800 dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">UMID Card No</label>
                <input
                  type="text"
                  value={newUmid}
                  onChange={e => setNewUmid(e.target.value)}
                  placeholder="e.g. 51300870794"
                  className="w-full mt-1 rounded-lg border border-slate-200 bg-white p-2 text-xs outline-none dark:border-slate-800 dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Employee Name</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  placeholder="e.g. Sarathkumar G"
                  className="w-full mt-1 rounded-lg border border-slate-200 bg-white p-2 text-xs outline-none dark:border-slate-800 dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Designation</label>
                <input
                  type="text"
                  required
                  value={newDesig}
                  onChange={e => setNewDesig(e.target.value)}
                  placeholder="e.g. Sr. Technician"
                  className="w-full mt-1 rounded-lg border border-slate-200 bg-white p-2 text-xs outline-none dark:border-slate-800 dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Department</label>
                <select
                  value={newDept}
                  onChange={e => setNewDept(e.target.value)}
                  className="w-full mt-1 rounded-lg border border-slate-200 bg-white p-2 text-xs outline-none dark:border-slate-800 dark:bg-slate-950"
                >
                  <option value="Mechanical">Mechanical</option>
                  <option value="Electrical">Electrical</option>
                  <option value="Stores">Stores</option>
                  <option value="Engineering">Engineering</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Place of Posting (Shop)</label>
                <select
                  value={newShop}
                  onChange={e => setNewShop(e.target.value)}
                  className="w-full mt-1 rounded-lg border border-slate-200 bg-white p-2 text-xs outline-none dark:border-slate-800 dark:bg-slate-950"
                >
                  {Array.from(new Set(employees.map(e => e.shop)))
                    .filter(Boolean)
                    .sort((a, b) => a.localeCompare(b))
                    .map(shopName => (
                      <option key={shopName} value={shopName}>{shopName}</option>
                    ))
                  }
                </select>
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Supervisory Type</label>
                <select
                  value={newSupervisory}
                  onChange={e => setNewSupervisory(e.target.value)}
                  className="w-full mt-1 rounded-lg border border-slate-200 bg-white p-2 text-xs outline-none dark:border-slate-800 dark:bg-slate-950"
                >
                  <option value="Non-Supervisory">Non-Supervisory</option>
                  <option value="Supervisory">Supervisory</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Contact Number</label>
                <input
                  type="text"
                  value={newPhone}
                  onChange={e => setNewPhone(e.target.value)}
                  placeholder="e.g. 9003149201"
                  className="w-full mt-1 rounded-lg border border-slate-200 bg-white p-2 text-xs outline-none dark:border-slate-800 dark:bg-slate-950"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Initial Remarks</label>
                <input
                  type="text"
                  value={newRemarks}
                  onChange={e => setNewRemarks(e.target.value)}
                  placeholder="Viral fever / Admitted"
                  className="w-full mt-1 rounded-lg border border-slate-200 bg-white p-2 text-xs outline-none dark:border-slate-800 dark:bg-slate-950"
                />
              </div>
              <div className="col-span-full flex justify-end gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
                >
                  Submit Report
                </button>
              </div>
            </form>
          </div>
        )}

        {/* KPI Grid */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {/* Card 1: Total Active Sick */}
          <div
            onClick={() => setDrillDown({ type: 'kpi', value: 'total' })}
            className="group cursor-pointer rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md hover:border-blue-300 dark:border-slate-800 dark:bg-slate-950 dark:hover:border-blue-900 transition-all duration-200"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                Total Active Sick
              </span>
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400">
                <Activity className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3">
              <h3 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100">{totalActiveSick}</h3>
              <p className="text-[10px] font-semibold text-slate-400 mt-1 flex items-center gap-1 group-hover:text-blue-500 dark:group-hover:text-blue-400 transition-colors">
                View Full Roster <ArrowUpRight className="h-3 w-3" />
              </p>
            </div>
          </div>

          {/* Card 2: Supervisory Sick */}
          <div
            onClick={() => setDrillDown({ type: 'supervisory', value: 'supervisory' })}
            className="group cursor-pointer rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md hover:border-blue-300 dark:border-slate-800 dark:bg-slate-950 dark:hover:border-blue-900 transition-all duration-200"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                Supervisory Sick
              </span>
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400">
                <ShieldCheck className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3">
              <h3 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100">{supervisorySick}</h3>
              <p className="text-[10px] font-semibold text-slate-400 mt-1 flex items-center gap-1 group-hover:text-blue-500 dark:group-hover:text-blue-400 transition-colors">
                View Supervisor List <ArrowUpRight className="h-3 w-3" />
              </p>
            </div>
          </div>

          {/* Card 3: Non-Supervisory Sick */}
          <div
            onClick={() => setDrillDown({ type: 'supervisory', value: 'non-supervisory' })}
            className="group cursor-pointer rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md hover:border-blue-300 dark:border-slate-800 dark:bg-slate-950 dark:hover:border-blue-900 transition-all duration-200"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                Non-Supervisory
              </span>
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400">
                <Users className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3">
              <h3 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100">{nonSupervisorySick}</h3>
              <p className="text-[10px] font-semibold text-slate-400 mt-1 flex items-center gap-1 group-hover:text-blue-500 dark:group-hover:text-blue-400 transition-colors">
                View Artisan List <ArrowUpRight className="h-3 w-3" />
              </p>
            </div>
          </div>

          {/* Card 4: Critical Cases */}
          <div
            onClick={() => setDrillDown({ type: 'kpi', value: 'critical' })}
            className="group cursor-pointer rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md hover:border-blue-300 dark:border-slate-800 dark:bg-slate-950 dark:hover:border-blue-900 transition-all duration-200"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                Hospital Admitted
              </span>
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400">
                <AlertOctagon className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3">
              <h3 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100">{criticalCases}</h3>
              <p className="text-[10px] font-semibold text-slate-400 mt-1 flex items-center gap-1 group-hover:text-rose-500 dark:group-hover:text-rose-400 transition-colors">
                Critical Observations <ArrowUpRight className="h-3 w-3" />
              </p>
            </div>
          </div>

          {/* Card 5: Highest Shop */}
          <div
            onClick={() => setDrillDown({ type: 'shop', value: highestShopName })}
            className="group cursor-pointer rounded-2xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md hover:border-blue-300 dark:border-slate-800 dark:bg-slate-950 dark:hover:border-blue-900 transition-all duration-200"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                Highest Incidence Shop
              </span>
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400">
                <Building className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3">
              <h3 className="text-sm font-black truncate text-slate-800 dark:text-slate-100" title={highestShopName}>
                {highestShopName}
              </h3>
              <p className="text-lg font-extrabold text-blue-600 dark:text-blue-400">{highestShopCount} Sick</p>
            </div>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          
          {/* Area Chart: Historical Trend */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950 shadow-sm lg:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-1.5">
                <TrendingUp className="h-4 w-4 text-blue-600" />
                <h3 className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Active Sick Employee Trend Line (Last 15 Reporting Days)
                </h3>
              </div>
              <span className="rounded bg-blue-50 px-2 py-0.5 text-[9px] font-bold text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
                Daily Intake
              </span>
            </div>
            <div className="h-64 w-full">
              {trendData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={trendData}>
                    <defs>
                      <linearGradient id="colorTrend" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#2563eb" stopOpacity={0.3} />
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
                    <Area type="monotone" dataKey="cases" stroke="#2563eb" fillOpacity={1} fill="url(#colorTrend)" strokeWidth={2} name="Sick Intake" />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-xs text-slate-400">
                  No records to display trend.
                </div>
              )}
            </div>
          </div>

          {/* Pie Chart: Supervisory vs Non-supervisory Ratio */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950 shadow-sm">
            <h3 className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-6">
              Supervisory vs Non-Supervisory Breakdown
            </h3>
            <div className="h-64 w-full flex flex-col justify-center items-center">
              {totalActiveSick > 0 ? (
                <>
                  <div className="h-44 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pieData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {pieData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#0f172a',
                            border: 'none',
                            borderRadius: '8px',
                            color: '#fff',
                            fontSize: '11px'
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="mt-2 flex gap-4 text-xs font-semibold">
                    <div className="flex items-center gap-1">
                      <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />
                      <span className="text-slate-600 dark:text-slate-400">Supervisory ({supervisorySick})</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="h-2.5 w-2.5 rounded-full bg-sky-400" />
                      <span className="text-slate-600 dark:text-slate-400">Artisan ({nonSupervisorySick})</span>
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-xs text-slate-400">No records available.</div>
              )}
            </div>
          </div>
        </div>

        {/* Lower Row: Bar Chart & Recent Alerts Panel */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Shop-wise distribution Bar Chart */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950 shadow-sm lg:col-span-2">
            <h3 className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-6">
              Shop Floor Sick Incidence Breakdown (Click Bar to Drill Down)
            </h3>
            <div className="h-64 w-full">
              {shopChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={shopChartData} onClick={handleShopBarClick}>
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
                    <Bar dataKey="value" fill="#2563eb" radius={[4, 4, 0, 0]} name="Sick Employees">
                      {shopChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} className="cursor-pointer hover:opacity-80 transition-opacity" />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-xs text-slate-400">
                  No records to display bar chart.
                </div>
              )}
            </div>
          </div>

          {/* Quick Alert Panel */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950 shadow-sm flex flex-col">
            <div className="flex items-center gap-1.5 mb-4">
              <Clock className="h-4 w-4 text-blue-600" />
              <h3 className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Recent Sick Admissions
              </h3>
            </div>
            
            <div className="flex-1 space-y-3 overflow-y-auto max-h-[260px]">
              {displayedEmployees.slice(0, 5).map(emp => (
                <div
                  key={emp.employeeId}
                  onClick={() => setDrillDown({ type: 'shop', value: emp.shop })}
                  className="group cursor-pointer rounded-xl border border-slate-100 p-3 hover:bg-blue-50/20 dark:border-slate-800 dark:hover:bg-blue-950/10 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {emp.employeeName}
                      </h4>
                      <p className="text-[10px] text-slate-500 mt-0.5">
                        {emp.designation} | <span className="font-semibold text-slate-700 dark:text-slate-300">{emp.shop}</span>
                      </p>
                    </div>
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[9px] font-bold text-slate-500 dark:bg-slate-800 dark:text-slate-400 whitespace-nowrap">
                      {emp.reportedDate.substring(5)}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 mt-2 truncate max-w-[220px]" title={emp.remarks}>
                    Remarks: {emp.remarks}
                  </p>
                </div>
              ))}
              {displayedEmployees.length === 0 && (
                <div className="flex h-full items-center justify-center text-xs text-slate-400 py-8">
                  No active sick cases found.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Drill down Modal Portal */}
        <DrillDownModal />

      </div>
    </DashboardLayout>
  );
}
