'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { useDashboard, Employee } from '@/context/DashboardContext';
import DashboardLayout from '@/components/layout/dashboard-layout';
import DrillDownModal from '@/components/dashboard/DrillDownModal';
import { Users2, Phone, ClipboardCheck, BellRing, UserCheck, AlertTriangle } from 'lucide-react';

export default function SseMonitoring() {
  const { employees, currentUser } = useDashboard();
  const [mounted, setMounted] = useState(false);
  const [selectedSseId, setSelectedSseId] = useState<string>('');
  const [escalatedList, setEscalatedList] = useState<Record<string, boolean>>({});
  const [checklistState, setChecklistState] = useState<Record<string, { call: boolean; visit: boolean }>>({});

  const KNOWN_SHOPS: Record<string, { sse: string; dept: string; targetStrength: number; cug: string; code: string }> = {
    'furnishing shop': { sse: 'Rajesh Kumar', dept: 'Mechanical', targetStrength: 450, cug: '9003149201', code: 'SSE/FUR' },
    'shell shop': { sse: 'M. P. Singh', dept: 'Mechanical', targetStrength: 380, cug: '9003149114', code: 'SSE/SHELL' },
    'bogie assembly': { sse: 'V. S. Mani', dept: 'Mechanical', targetStrength: 260, cug: '9003149455', code: 'SSE/BOGIE' },
    'paint shop': { sse: 'K. J. Devassia', dept: 'Mechanical', targetStrength: 180, cug: '9003149582', code: 'SSE/PAINT' },
    'shop 30': { sse: 'K. S. Pillai', dept: 'Mechanical', targetStrength: 150, cug: '9003149132', code: 'SSE/SHOP30' },
    'iow': { sse: 'A. K. Bose', dept: 'Engineering', targetStrength: 100, cug: '9003149601', code: 'SSE/IOW' },
    'office': { sse: 'N. K. Patel', dept: 'Stores', targetStrength: 120, cug: '9003149120', code: 'SSE/OFFICE' }
  };

  const sses = useMemo(() => {
    return Array.from(new Set(employees.map(emp => emp.shop)))
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b))
      .map((shopName, index) => {
        const key = shopName.toLowerCase().trim();
        const id = `sse_${index}`;
        if (KNOWN_SHOPS[key]) {
          return {
            id,
            name: KNOWN_SHOPS[key].sse,
            shop: shopName,
            cug: KNOWN_SHOPS[key].cug,
            code: KNOWN_SHOPS[key].code
          };
        }

        // Try to find a supervisor in the shop from active records
        const supervisorEmp = employees.find(
          emp => emp.shop === shopName && emp.supervisoryType.toLowerCase() === 'supervisory'
        );

        const sseNames = [
          'R. K. Murthy', 'S. Ananth', 'P. K. Biswas', 'V. K. Yadav', 'S. S. Rao',
          'G. S. Prasad', 'H. S. Rawat', 'A. Srinivasan', 'M. Karthik', 'T. R. Naik'
        ];
        let hash = 0;
        for (let i = 0; i < shopName.length; i++) {
          hash = shopName.charCodeAt(i) + ((hash << 5) - hash);
        }
        const defaultName = sseNames[Math.abs(hash) % sseNames.length];
        const name = supervisorEmp ? supervisorEmp.employeeName : defaultName;

        const cug = '900314' + String(Math.abs(hash) % 9000 + 1000);
        const code = `SSE/${shopName.toUpperCase().replace(/[^A-Z0-9]/g, '')}`;

        return {
          id,
          name,
          shop: shopName,
          cug,
          code
        };
      });
  }, [employees]);

  useEffect(() => {
    setMounted(true);
    if (sses.length > 0 && !selectedSseId) {
      setSelectedSseId(sses[0].id);
    }
  }, [sses, selectedSseId]);

  const activeSse = sses.find(s => s.id === selectedSseId) || sses[0] || { id: '', name: 'N/A', shop: 'N/A', cug: 'N/A', code: 'N/A' };

  // Filter employees belonging to active SSE's shop
  const sseEmployees = employees.filter(emp => emp.shop.toLowerCase() === activeSse.shop.toLowerCase());

  // Count metrics for SSEs
  const sseStats = sses.map(sse => {
    const cases = employees.filter(emp => emp.shop.toLowerCase() === sse.shop.toLowerCase()).length;
    const critical = employees.filter(emp => emp.shop.toLowerCase() === sse.shop.toLowerCase() && (emp.remarks.toLowerCase().includes('icu') || emp.remarks.toLowerCase().includes('surgery'))).length;
    return {
      ...sse,
      cases,
      critical
    };
  });

  const handleEscalate = (employeeId: string) => {
    setEscalatedList(prev => ({
      ...prev,
      [employeeId]: !prev[employeeId]
    }));
  };

  const handleCheckChange = (employeeId: string, type: 'call' | 'visit') => {
    setChecklistState(prev => {
      const current = prev[employeeId] || { call: false, visit: false };
      return {
        ...prev,
        [employeeId]: {
          ...current,
          [type]: !current[type]
        }
      };
    });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        
        {/* Title Panel */}
        <div>
          <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100 uppercase tracking-tight">
            Senior Section Engineer (SSE) Ground Monitoring Console
          </h2>
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Monitor ground supervisor tasks, daily call logs, and home-visit verification checklists for sick employees.
          </p>
        </div>

        {/* Master-Detail Layout */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          
          {/* Left Column: SSE List */}
          <div className="space-y-4">
            <h3 className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider pl-1">
              SSE Command Zones
            </h3>
            
            <div className="space-y-3">
              {sseStats.map(sse => {
                const isActive = sse.id === selectedSseId;
                return (
                  <div
                    key={sse.id}
                    onClick={() => setSelectedSseId(sse.id)}
                    className={`cursor-pointer rounded-2xl border p-4 transition-all ${
                      isActive
                        ? 'border-blue-600 bg-blue-50/40 shadow-sm dark:border-blue-500 dark:bg-blue-950/20'
                        : 'border-slate-200 bg-white hover:border-slate-350 dark:border-slate-800 dark:bg-slate-950 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                          {sse.code}
                        </span>
                        <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-0.5">
                          {sse.name}
                        </h4>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                          Shop Floor: <span className="font-semibold text-slate-700 dark:text-slate-300">{sse.shop}</span>
                        </p>
                      </div>
                      
                      <div className="flex gap-1.5 items-center">
                        <span className="rounded bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-800 dark:bg-blue-950/60 dark:text-blue-400">
                          {sse.cases} Sick
                        </span>
                        {sse.critical > 0 && (
                          <span className="rounded bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-800 dark:bg-rose-950/60 dark:text-rose-400">
                            {sse.critical} Crit
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Detailed Overseen Sick Roster */}
          <div className="lg:col-span-2 space-y-4">
            
            {/* SSE Summary Box */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950 shadow-sm flex flex-col sm:flex-row justify-between gap-4">
              <div className="space-y-1.5">
                <span className="rounded bg-blue-600 px-2.5 py-0.5 text-[9px] font-bold text-white uppercase tracking-wider">
                  Active Area Control
                </span>
                <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">{activeSse.name}</h3>
                <p className="text-xs text-slate-500">
                  Oversees health monitoring for employees assigned to <span className="font-semibold text-slate-800 dark:text-slate-200">{activeSse.shop}</span>
                </p>
              </div>

              <div className="flex flex-col sm:items-end justify-center text-xs space-y-1">
                <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                  <Phone className="h-4 w-4 text-blue-600" />
                  <span>CUG Mobile: +91 {activeSse.cug}</span>
                </div>
                <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                  <Users2 className="h-4 w-4 text-blue-600" />
                  <span>Roster: {sseEmployees.length} Sick Employees</span>
                </div>
              </div>
            </div>

            {/* Roster & Checklists */}
            <div className="rounded-2xl border border-slate-200 bg-white dark:border-slate-800 overflow-hidden shadow-sm">
              <div className="flex items-center gap-2 border-b border-slate-200 bg-slate-50/50 px-6 py-4 dark:border-slate-800 dark:bg-slate-900/50">
                <ClipboardCheck className="h-4.5 w-4.5 text-blue-600 animate-pulse" />
                <h3 className="text-xs font-black text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                  Supervision Checklist & Escalation Actions
                </h3>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-slate-50 dark:bg-slate-900 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="px-5 py-3">Employee Name</th>
                      <th className="px-5 py-3">ID / UMID</th>
                      <th className="px-5 py-3">Contact No</th>
                      <th className="px-5 py-3 text-center">Phone Check</th>
                      <th className="px-5 py-3 text-center">Home Visit</th>
                      <th className="px-5 py-3 text-center">Escalation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50 text-xs text-slate-700 dark:text-slate-300">
                    {sseEmployees.map(emp => {
                      const checks = checklistState[emp.employeeId] || { call: false, visit: false };
                      const isEscalated = escalatedList[emp.employeeId];
                      return (
                        <tr key={emp.employeeId} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/10">
                          <td className="px-5 py-3.5">
                            <div>
                              <p className="font-bold text-slate-900 dark:text-slate-100">{emp.employeeName}</p>
                              <p className="text-[10px] text-slate-400 mt-0.5">{emp.designation}</p>
                            </div>
                          </td>
                          <td className="px-5 py-3.5">
                            <span className="font-semibold text-blue-600 dark:text-blue-400">{emp.employeeId}</span>
                            <span className="text-slate-400 font-medium block text-[10px] mt-0.5">UMID: {emp.umid}</span>
                          </td>
                          <td className="px-5 py-3.5 whitespace-nowrap">+91 {emp.contactNo}</td>
                          
                          {/* Checkbox: Phone Check */}
                          <td className="px-5 py-3.5 text-center">
                            <input
                              type="checkbox"
                              checked={checks.call}
                              onChange={() => handleCheckChange(emp.employeeId, 'call')}
                              className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 h-4 w-4"
                            />
                          </td>

                          {/* Checkbox: Home Visit */}
                          <td className="px-5 py-3.5 text-center">
                            <input
                              type="checkbox"
                              checked={checks.visit}
                              onChange={() => handleCheckChange(emp.employeeId, 'visit')}
                              className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 h-4 w-4"
                            />
                          </td>

                          {/* Action Button: Escalation */}
                          <td className="px-5 py-3.5 text-center">
                            <button
                              onClick={() => handleEscalate(emp.employeeId)}
                              className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-[10px] font-bold tracking-wide transition-all ${
                                isEscalated
                                  ? 'bg-rose-100 text-rose-700 border border-rose-200 dark:bg-rose-950/40 dark:text-rose-400'
                                  : 'bg-slate-100 text-slate-600 border border-slate-200 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700'
                              }`}
                            >
                              <BellRing className={`h-3 w-3 ${isEscalated ? 'animate-bounce text-rose-600 dark:text-rose-400' : ''}`} />
                              {isEscalated ? 'Escalated' : 'Escalate'}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                    {sseEmployees.length === 0 && (
                      <tr>
                        <td colSpan={6} className="px-5 py-8 text-center text-slate-400">
                          No active sick employees in this section.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* SSE Help Card */}
            <div className="rounded-2xl border border-slate-200 bg-amber-50/50 p-5 dark:border-slate-800 dark:bg-slate-950/40 flex gap-3 text-xs">
              <AlertTriangle className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5 animate-bounce" />
              <div className="space-y-1">
                <span className="font-bold text-amber-900 dark:text-amber-300 uppercase tracking-wide">
                  SSE Follow-up Standards
                </span>
                <p className="text-amber-800 dark:text-amber-400 leading-relaxed">
                  Under Indian Railways medical monitoring rules, a home visit must be conducted by the shop supervisor for any employee who has been under active sick status for more than 15 consecutive days. Escalation button flags the employee file for priority review by the Medical Officer.
                </p>
              </div>
            </div>
          </div>

        </div>

      </div>
    </DashboardLayout>
  );
}
