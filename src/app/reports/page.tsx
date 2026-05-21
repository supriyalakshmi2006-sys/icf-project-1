'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { useDashboard, Employee } from '@/context/DashboardContext';
import DashboardLayout from '@/components/layout/dashboard-layout';
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  getFilteredRowModel,
  createColumnHelper,
  flexRender,
  SortingState
} from '@tanstack/react-table';
import {
  Search,
  ArrowUpDown,
  Download,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Filter,
  Activity,
  Edit2,
  CheckCircle,
  FileSpreadsheet,
  X
} from 'lucide-react';

export default function EmployeeReports() {
  const {
    employees,
    currentUser,
    updateRemarks,
    dischargeEmployee
  } = useDashboard();

  const [mounted, setMounted] = useState(false);
  
  // Table filters & states
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState('');
  const [shopFilter, setShopFilter] = useState('All');
  const [deptFilter, setDeptFilter] = useState('All');
  const [supervisoryFilter, setSupervisoryFilter] = useState('All');

  // Modal states for edit remarks
  const [editingEmp, setEditingEmp] = useState<Employee | null>(null);
  const [editRemarksVal, setEditRemarksVal] = useState('');

  useEffect(() => {
    setMounted(true);
  }, []);

  // Filter list of shops and departments for dropdowns
  const uniqueShops = useMemo(() => {
    return ['All', ...Array.from(new Set(employees.map(emp => emp.shop)))].sort();
  }, [employees]);

  const uniqueDepts = useMemo(() => {
    return ['All', ...Array.from(new Set(employees.map(emp => emp.department)))].sort();
  }, [employees]);

  // Filtered employees list based on filters
  const filteredData = useMemo(() => {
    return employees.filter(emp => {
      const matchShop = shopFilter === 'All' || emp.shop.toLowerCase() === shopFilter.toLowerCase();
      const matchDept = deptFilter === 'All' || emp.department.toLowerCase() === deptFilter.toLowerCase();
      const matchSupervisory = supervisoryFilter === 'All' || emp.supervisoryType.toLowerCase() === supervisoryFilter.toLowerCase();
      return matchShop && matchDept && matchSupervisory;
    });
  }, [employees, shopFilter, deptFilter, supervisoryFilter]);

  // Export to CSV Function
  const exportToCSV = () => {
    if (filteredData.length === 0) return;
    
    const headers = [
      'Employee ID', 'Employee Name', 'UMID No', 'Designation', 'Department',
      'Shop', 'Supervisory Type', 'Sick Status', 'Reported Date', 'Remarks', 'Reporting Officer', 'Contact No'
    ];
    
    const csvRows = [headers.join(',')];
    
    filteredData.forEach(emp => {
      const row = [
        `"${emp.employeeId}"`,
        `"${emp.employeeName.replace(/"/g, '""')}"`,
        `"${emp.umid}"`,
        `"${emp.designation.replace(/"/g, '""')}"`,
        `"${emp.department}"`,
        `"${emp.shop.replace(/"/g, '""')}"`,
        `"${emp.supervisoryType}"`,
        `"${emp.sickStatus}"`,
        `"${emp.reportedDate}"`,
        `"${emp.remarks.replace(/"/g, '""')}"`,
        `"${emp.reportingOfficer.replace(/"/g, '""')}"`,
        `"${emp.contactNo}"`
      ];
      csvRows.push(row.join(','));
    });
    
    const csvContent = 'data:text/csv;charset=utf-8,' + csvRows.join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `sick_employees_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // TanStack Table Column Helpers
  const columnHelper = createColumnHelper<Employee>();

  const columns = useMemo(() => [
    columnHelper.accessor('employeeId', {
      header: ({ column }) => (
        <button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="flex items-center gap-1 font-bold text-[10px] text-slate-400 uppercase tracking-wider hover:text-slate-600 dark:hover:text-slate-200"
        >
          Emp ID <ArrowUpDown className="h-3 w-3" />
        </button>
      ),
      cell: info => <span className="font-bold text-blue-600 dark:text-blue-400">{info.getValue()}</span>
    }),
    columnHelper.accessor('employeeName', {
      header: ({ column }) => (
        <button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="flex items-center gap-1 font-bold text-[10px] text-slate-400 uppercase tracking-wider hover:text-slate-600 dark:hover:text-slate-200"
        >
          Name <ArrowUpDown className="h-3 w-3" />
        </button>
      ),
      cell: info => <span className="font-bold text-slate-800 dark:text-slate-100">{info.getValue()}</span>
    }),
    columnHelper.accessor('designation', {
      header: 'Designation',
      cell: info => info.getValue()
    }),
    columnHelper.accessor('department', {
      header: 'Department',
      cell: info => (
        <span className="rounded bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-slate-600 dark:text-slate-400">
          {info.getValue()}
        </span>
      )
    }),
    columnHelper.accessor('shop', {
      header: 'Shop Floor',
      cell: info => info.getValue()
    }),
    columnHelper.accessor('supervisoryType', {
      header: 'Type',
      cell: info => {
        const val = info.getValue();
        return (
          <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${
            val.toLowerCase() === 'supervisory'
              ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-400'
              : 'bg-sky-100 text-sky-800 dark:bg-sky-950/40 dark:text-sky-400'
          }`}>
            {val}
          </span>
        );
      }
    }),
    columnHelper.accessor('sickStatus', {
      header: 'Status',
      cell: info => (
        <span className="flex items-center gap-1 text-[11px] font-bold text-rose-600 dark:text-rose-400">
          <Activity className="h-3.5 w-3.5 animate-pulse" />
          {info.getValue()}
        </span>
      )
    }),
    columnHelper.accessor('reportedDate', {
      header: ({ column }) => (
        <button
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          className="flex items-center gap-1 font-bold text-[10px] text-slate-400 uppercase tracking-wider hover:text-slate-600 dark:hover:text-slate-200"
        >
          Reported Date <ArrowUpDown className="h-3 w-3" />
        </button>
      ),
      cell: info => (
        <span className="flex items-center gap-1 text-[11px]">
          <Calendar className="h-3.5 w-3.5 text-slate-400" />
          {info.getValue()}
        </span>
      )
    }),
    columnHelper.accessor('remarks', {
      header: 'Remarks',
      cell: info => <span className="max-w-[200px] truncate block" title={info.getValue()}>{info.getValue()}</span>
    }),
    columnHelper.accessor('reportingOfficer', {
      header: 'Reporting Officer',
      cell: info => info.getValue()
    }),
    columnHelper.display({
      id: 'actions',
      header: 'Actions',
      cell: props => {
        const emp = props.row.original;
        return (
          <div className="flex items-center gap-1.5">
            {/* Medical Officer or PCMO can edit remarks */}
            {(currentUser?.role === 'PCMO' || currentUser?.role === 'Medical Officer') && (
              <button
                onClick={() => {
                  setEditingEmp(emp);
                  setEditRemarksVal(emp.remarks);
                }}
                className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-blue-600 dark:text-slate-400 dark:hover:bg-slate-800"
                title="Edit Remarks"
              >
                <Edit2 className="h-3.5 w-3.5" />
              </button>
            )}
            
            {/* Supervisor or PCMO can discharge / mark fit */}
            {(currentUser?.role === 'PCMO' || currentUser?.role === 'Supervisor') && (
              <button
                onClick={() => {
                  if (confirm(`Mark employee ${emp.employeeName} fit? This will remove them from the sick roster.`)) {
                    dischargeEmployee(emp.employeeId);
                  }
                }}
                className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-emerald-600 dark:text-slate-400 dark:hover:bg-slate-800"
                title="Discharge / Mark Fit"
              >
                <CheckCircle className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        );
      }
    })
  ], [currentUser, dischargeEmployee]);

  const table = useReactTable({
    data: filteredData,
    columns,
    state: {
      sorting,
      globalFilter
    },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    initialState: {
      pagination: {
        pageSize: 10
      }
    }
  });

  const handleEditRemarksSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEmp) return;
    updateRemarks(editingEmp.employeeId, editRemarksVal, currentUser?.name || 'Authorized Officer');
    setEditingEmp(null);
  };

  if (!mounted || !currentUser) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-900">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        
        {/* Header Panel */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100 uppercase tracking-tight">
              Sick Roster & Employee Reports Repository
            </h2>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Query the complete database of active sick employees. Filter, sort, page, and export records.
            </p>
          </div>

          <button
            onClick={exportToCSV}
            className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-blue-500/20 hover:bg-blue-700 active:scale-98 transition-all"
          >
            <Download className="h-4 w-4" />
            Export CSV / Excel
          </button>
        </div>

        {/* Filter Toolbar Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-950 shadow-sm space-y-4">
          <div className="flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-850 pb-2.5">
            <Filter className="h-4.5 w-4.5 text-blue-600" />
            <h3 className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Search & Filter Controls
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {/* Global search */}
            <div className="relative">
              <Search className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search name, ID, designation..."
                value={globalFilter}
                onChange={e => setGlobalFilter(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-xs outline-none focus:border-blue-500 focus:bg-white dark:border-slate-800 dark:bg-slate-900"
              />
            </div>

            {/* Department dropdown */}
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Dept:</span>
              <select
                value={deptFilter}
                onChange={e => setDeptFilter(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 px-3 text-xs outline-none focus:border-blue-500 dark:border-slate-800 dark:bg-slate-900"
              >
                {uniqueDepts.map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            {/* Shop dropdown */}
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Shop:</span>
              <select
                value={shopFilter}
                onChange={e => setShopFilter(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 px-3 text-xs outline-none focus:border-blue-500 dark:border-slate-800 dark:bg-slate-900"
              >
                {uniqueShops.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            {/* Supervisory dropdown */}
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Type:</span>
              <select
                value={supervisoryFilter}
                onChange={e => setSupervisoryFilter(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 px-3 text-xs outline-none focus:border-blue-500 dark:border-slate-800 dark:bg-slate-900"
              >
                <option value="All">All Staff Types</option>
                <option value="Supervisory">Supervisory</option>
                <option value="Non-Supervisory">Non-Supervisory</option>
              </select>
            </div>
          </div>
        </div>

        {/* Data Table */}
        <div className="rounded-2xl border border-slate-200 bg-white dark:border-slate-800 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50 dark:bg-slate-900 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
                {table.getHeaderGroups().map(headerGroup => (
                  <tr key={headerGroup.id}>
                    {headerGroup.headers.map(header => (
                      <th key={header.id} className="px-5 py-3">
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50 text-xs text-slate-700 dark:text-slate-300">
                {table.getRowModel().rows.map(row => (
                  <tr key={row.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/10">
                    {row.getVisibleCells().map(cell => (
                      <td key={cell.id} className="px-5 py-3.5">
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext()
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
                {table.getRowModel().rows.length === 0 && (
                  <tr>
                    <td colSpan={11} className="px-5 py-8 text-center text-slate-400">
                      No matching records found in database.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Table Pagination Controls */}
          {table.getRowModel().rows.length > 0 && (
            <div className="flex flex-col sm:flex-row items-center justify-between border-t border-slate-200 bg-slate-50 px-6 py-4 dark:border-slate-850 dark:bg-slate-900/50 gap-4">
              <div className="text-xs text-slate-500">
                Showing{' '}
                <span className="font-bold text-slate-700 dark:text-slate-300">
                  {table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1}
                </span>{' '}
                to{' '}
                <span className="font-bold text-slate-700 dark:text-slate-300">
                  {Math.min(
                    (table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize,
                    filteredData.length
                  )}
                </span>{' '}
                of{' '}
                <span className="font-bold text-slate-700 dark:text-slate-300">
                  {filteredData.length}
                </span>{' '}
                active sick employees.
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => table.previousPage()}
                  disabled={!table.getCanPreviousPage()}
                  className="flex items-center justify-center rounded-lg border border-slate-250 p-2 text-slate-500 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed dark:border-slate-850 dark:bg-slate-900"
                >
                  <ChevronLeft className="h-4.5 w-4.5" />
                </button>
                <span className="text-xs font-bold text-slate-600 dark:text-slate-400">
                  Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()}
                </span>
                <button
                  onClick={() => table.nextPage()}
                  disabled={!table.getCanNextPage()}
                  className="flex items-center justify-center rounded-lg border border-slate-250 p-2 text-slate-500 bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed dark:border-slate-850 dark:bg-slate-900"
                >
                  <ChevronRight className="h-4.5 w-4.5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Edit Remarks Modal Overlay */}
        {editingEmp && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
            <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-950">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <FileSpreadsheet className="h-5 w-5 text-blue-600" />
                  <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">Update Sick Remarks</h3>
                </div>
                <button
                  onClick={() => setEditingEmp(null)}
                  className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleEditRemarksSubmit} className="space-y-4 mt-4">
                <div className="text-xs space-y-1">
                  <p><span className="font-bold text-slate-400">Employee ID:</span> {editingEmp.employeeId}</p>
                  <p><span className="font-bold text-slate-400">Employee Name:</span> {editingEmp.employeeName}</p>
                  <p><span className="font-bold text-slate-400">Designation:</span> {editingEmp.designation}</p>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                    Medical Remarks / Observation
                  </label>
                  <textarea
                    required
                    value={editRemarksVal}
                    onChange={e => setEditRemarksVal(e.target.value)}
                    rows={3}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-xs outline-none focus:border-blue-500 focus:bg-white dark:border-slate-800 dark:bg-slate-950"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setEditingEmp(null)}
                    className="rounded-lg border border-slate-250 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-850 dark:bg-slate-950 dark:text-slate-400"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700 shadow-md shadow-blue-500/10"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </DashboardLayout>
  );
}
