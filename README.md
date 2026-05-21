# HMIS Sick Employee Monitoring Dashboard - Indian Railways

A modern, professional, Power BI-style enterprise dashboard for monitoring railway employees under **SICK STATUS** in the Hospital Monitoring & Integration System (HMIS). This dashboard displays real-time statistics, shop-floor analytics, weekly patterns, and SSE ground supervision checklists.

It is initialized using actual employee records processed from the Excel sheets `CUG.xlsx`, `EMPNO_.xlsx`, and `hosp_sick-26-05-14.xls`.

---

## 🚀 Getting Started

Follow these steps to run the application locally on your computer.

### Prerequisites

Make sure you have [Node.js](https://nodejs.org/) installed (version 18 or above recommended).

### Installation

1. Open the project folder in VS Code.
2. Install the package dependencies by running:
   ```bash
   npm install
   ```

### Running the Development Server

Start the local server by running:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your web browser to view the dashboard.

---

## 🔑 Demo Access Credentials

The application simulates different access levels based on user roles. You can log in using the following credentials or switch roles instantly using the dropdown on the top-right header:

| Role | Username | Password | Access Level & Actions |
| :--- | :--- | :--- | :--- |
| **PCMO** | `pcmo_admin` | `password` | **Principal Chief Medical Officer**: Full read/write access to all shops, editing medical remarks, and discharging rostered employees. |
| **Medical Officer** | `mo_priya` | `password` | **Senior Medical Officer**: Read analytics and edit/update sick employee remarks. |
| **SSE** | `sse_rajesh` | `password` | **Senior Section Engineer**: View shop floor analytics, supervise checklists, and trigger escalations. |
| **Supervisor** | `sup_khan` | `password` | **Shop Supervisor**: Report new sick employees, run ground call checklists, and discharge employees. |

---

## 🛠️ Project Structure

The project has the following file structure:

```text
hims-sick-dashboard/
├── src/
│   ├── app/
│   │   ├── layout.tsx             # Root layout with provider and styling
│   │   ├── page.tsx               # Main Dashboard page (KPIs, Recharts)
│   │   ├── globals.css            # Tailwind V4 global styles
│   │   ├── login/
│   │   │   └── page.tsx           # Authentication page
│   │   ├── weekly/
│   │   │   └── page.tsx           # Weekly monitoring & Heatmap grid
│   │   ├── shop-analytics/
│   │   │   └── page.tsx           # Shop floor comparative analytics
│   │   ├── sse/
│   │   │   └── page.tsx           # SSE Command zones & supervision lists
│   │   ├── settings/
│   │   │   └── page.tsx           # Simulated user config & DB reset
│   │   └── favicon.ico
│   ├── components/
│   │   ├── layout/
│   │   │   └── dashboard-layout.tsx  # Collapsible sidebar & sticky header
│   │   └── dashboard/
│   │       └── DrillDownModal.tsx    # Multi-dimensional drill-down component
│   ├── context/
│   │   └── DashboardContext.tsx   # Global state store (localStorage cache)
│   └── data/
│       └── sick_employees.json    # Consolidated database of 113 sick employees
├── package.json                   # Project packages configuration
├── tsconfig.json                  # TypeScript compiler settings
└── next.config.ts                 # Next.js server configuration
```

---

## 📈 Dashboard Features

1. **KPI Scorecards**: Interactive tiles for Total Sick, Supervisory Sick, Non-Supervisory Sick, Hospitalized Cases, and High-incidence Shop.
2. **Interactive Recharts**:
   - **Area Chart**: Historical sick intake trend.
   - **Pie Chart**: Distribution ratio of supervisory vs artisan categories.
   - **Bar Chart**: Interactive shop comparison. Click a shop bar to launch detailed analytics.
3. **Drill-down Analytics Panel**: Dynamic view for shops/KPIs displaying:
   - Supervising SSE name and contact info.
   - Department share.
   - 15-day shop historical line chart.
   - Weekday intake distribution.
   - Complete filtered list of employees.
4. **Interactive Weekly Heatmap**: Shop floor vs Weekday grid, color-coded by intake counts, with drill-down actions.
5. **TanStack Table Reports**: Detailed search, multi-column sort, pagination, and client-side **Export to CSV** utility.
6. **Ground Verification Tools**: Checkbox trackers for SSE phone calls and supervisor home visits.
7. **Simulated State Store**: Save and load actions dynamically (e.g. reporting new cases, updating remarks, or discharging employees) to browser cache, with a single-click settings button to restore initial Excel records.
