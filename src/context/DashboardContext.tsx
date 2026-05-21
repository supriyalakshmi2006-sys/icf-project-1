'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import initialSickEmployees from '@/data/sick_employees.json';

export interface Employee {
  employeeId: string;
  umid: string;
  employeeName: string;
  designation: string;
  department: string;
  shop: string;
  supervisoryType: string; // 'Supervisory' | 'Non-Supervisory'
  sickStatus: string; // 'Sick'
  reportedDate: string;
  remarks: string;
  reportingOfficer: string;
  contactNo: string;
}

export type UserRole = 'PCMO' | 'Medical Officer' | 'SSE' | 'Supervisor';

export interface User {
  username: string;
  role: UserRole;
  name: string;
  designation: string;
  department: string;
  shop?: string; // SSE or Supervisor may belong to a shop
}

interface DrillDownSelection {
  type: 'shop' | 'kpi' | 'employee' | 'supervisory' | 'weekly';
  value: string;
}

interface DashboardContextType {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  currentUser: User | null;
  login: (username: string, role: UserRole) => boolean;
  logout: () => void;
  employees: Employee[];
  addEmployee: (employee: Omit<Employee, 'sickStatus'>) => void;
  updateRemarks: (employeeId: string, remarks: string, officerName: string) => void;
  dischargeEmployee: (employeeId: string) => void;
  drillDown: DrillDownSelection | null;
  setDrillDown: (selection: DrillDownSelection | null) => void;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
}

const DashboardContext = createContext<DashboardContextType | undefined>(undefined);

export const DashboardProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [drillDown, setDrillDown] = useState<DrillDownSelection | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Load initial state
  useEffect(() => {
    // Load theme from localStorage
    const savedTheme = localStorage.getItem('theme') as 'light' | 'dark';
    if (savedTheme) {
      setTheme(savedTheme);
      document.documentElement.classList.toggle('dark', savedTheme === 'dark');
    } else {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      setTheme(prefersDark ? 'dark' : 'light');
      document.documentElement.classList.toggle('dark', prefersDark);
    }

    // Load active session if any
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
    } else {
      // Default auto-login for development convenience, can be overridden by login page
      const defaultUser: User = {
        username: 'pcmo_admin',
        role: 'PCMO',
        name: 'Dr. S. K. Awasthi',
        designation: 'Principal Chief Medical Officer',
        department: 'Medical'
      };
      setCurrentUser(defaultUser);
      localStorage.setItem('currentUser', JSON.stringify(defaultUser));
    }

    // Load employees from the fresh static JSON file to ensure CUG updates are reflected immediately,
    // and sync to localStorage for session persistence of new edits.
    setEmployees(initialSickEmployees as Employee[]);
    localStorage.setItem('sick_employees', JSON.stringify(initialSickEmployees));
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    localStorage.setItem('theme', nextTheme);
    document.documentElement.classList.toggle('dark', nextTheme === 'dark');
  };

  const login = (username: string, role: UserRole): boolean => {
    let userObj: User;
    if (role === 'PCMO') {
      userObj = {
        username,
        role,
        name: 'Dr. S. K. Awasthi',
        designation: 'Principal Chief Medical Officer',
        department: 'Medical'
      };
    } else if (role === 'Medical Officer') {
      userObj = {
        username,
        role,
        name: 'Dr. Priya Sen',
        designation: 'Senior Medical Officer',
        department: 'Medical'
      };
    } else if (role === 'SSE') {
      userObj = {
        username,
        role,
        name: 'Rajesh Kumar',
        designation: 'Senior Section Engineer',
        department: 'Mechanical',
        shop: 'Furnishing Shop'
      };
    } else {
      userObj = {
        username,
        role,
        name: 'M. A. Khan',
        designation: 'Shop Supervisor',
        department: 'Mechanical',
        shop: 'Shell Shop'
      };
    }

    setCurrentUser(userObj);
    localStorage.setItem('currentUser', JSON.stringify(userObj));
    return true;
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('currentUser');
  };

  const addEmployee = (emp: Omit<Employee, 'sickStatus'>) => {
    const newEmp: Employee = {
      ...emp,
      sickStatus: 'Sick'
    };
    const updated = [newEmp, ...employees];
    setEmployees(updated);
    localStorage.setItem('sick_employees', JSON.stringify(updated));
  };

  const updateRemarks = (employeeId: string, remarks: string, officerName: string) => {
    const updated = employees.map(emp => {
      if (emp.employeeId === employeeId) {
        return {
          ...emp,
          remarks,
          reportingOfficer: officerName
        };
      }
      return emp;
    });
    setEmployees(updated);
    localStorage.setItem('sick_employees', JSON.stringify(updated));
  };

  const dischargeEmployee = (employeeId: string) => {
    const updated = employees.filter(emp => emp.employeeId !== employeeId);
    setEmployees(updated);
    localStorage.setItem('sick_employees', JSON.stringify(updated));
  };

  return (
    <DashboardContext.Provider
      value={{
        theme,
        toggleTheme,
        currentUser,
        login,
        logout,
        employees,
        addEmployee,
        updateRemarks,
        dischargeEmployee,
        drillDown,
        setDrillDown,
        sidebarOpen,
        setSidebarOpen,
        searchTerm,
        setSearchTerm
      }}
    >
      {children}
    </DashboardContext.Provider>
  );
};

export const useDashboard = () => {
  const context = useContext(DashboardContext);
  if (!context) {
    throw new Error('useDashboard must be used within a DashboardProvider');
  }
  return context;
};
