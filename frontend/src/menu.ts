import type { IconName } from './icons'
import type { Role } from './me'

// Modul yang bisa dimatikan per instansi (Client settings → feature flag).
export type Feature = 'overtime' | 'training' | 'recruitment' | 'kpi'

export type MenuLink = { page: string; label: string; feature?: Feature }
export type MenuGroup = {
  id: string
  label: string
  icon: IconName
  page?: string
  feature?: Feature
  children?: MenuLink[]
}
export type MenuSection = { title: string; groups: MenuGroup[] }

// ---------- Bagian yang sama untuk semua role ----------

const GENERAL: MenuSection = {
  title: 'General',
  groups: [{ id: 'dash', label: 'Dashboard', icon: 'dash', page: 'dash' }],
}

const MY_RECORDS: MenuSection = {
  title: 'My records',
  groups: [
    {
      id: 'profile',
      label: 'My Profile',
      icon: 'user',
      children: [
        { page: 'personal', label: 'Personal information' },
        { page: 'contact', label: 'Contact details' },
        { page: 'position', label: 'Position & department' },
        { page: 'employment', label: 'Employment information' },
      ],
    },
    {
      id: 'att',
      label: 'Attendance',
      icon: 'clock',
      children: [
        { page: 'checkin', label: 'Check-in / check-out' },
        { page: 'history', label: 'Attendance history' },
        { page: 'late', label: 'Late & absence records' },
        { page: 'overtime', label: 'Overtime', feature: 'overtime' },
      ],
    },
    {
      id: 'leave',
      label: 'Leave Management',
      icon: 'leave',
      children: [
        { page: 'leaveNew', label: 'Submit leave request' },
        { page: 'balance', label: 'Leave balance' },
        { page: 'status', label: 'Request status' },
        { page: 'cancel', label: 'Cancel pending request' },
      ],
    },
    {
      id: 'trnG',
      label: 'Training',
      icon: 'award',
      feature: 'training',
      children: [
        { page: 'training', label: 'Available training' },
        { page: 'trnMy', label: 'My training requests' },
      ],
    },
  ],
}

const PAY_DOCS: MenuSection = {
  title: 'Pay & documents',
  groups: [
    {
      id: 'docs',
      label: 'Documents',
      icon: 'doc',
      children: [
        { page: 'contract', label: 'Employment contract' },
        { page: 'slip', label: 'Salary slip' },
        { page: 'hrdocs', label: 'HR documents' },
        { page: 'certs', label: 'Certificates' },
      ],
    },
    {
      id: 'pay',
      label: 'Payroll',
      icon: 'wallet',
      children: [
        { page: 'salary', label: 'Salary information' },
        { page: 'allow', label: 'Allowances' },
        { page: 'deduct', label: 'Deductions' },
      ],
    },
  ],
}

const INFORMATION: MenuSection = {
  title: 'Information',
  groups: [
    {
      id: 'ann',
      label: 'Announcements',
      icon: 'mega',
      children: [
        { page: 'news', label: 'Company announcements' },
        { page: 'policy', label: 'HR policies' },
      ],
    },
  ],
}

// ---------- Bagian khusus per role ----------

const TEAM_MANAGEMENT: MenuSection = {
  title: 'Team management',
  groups: [
    {
      id: 'teamG',
      label: 'My Team',
      icon: 'users',
      children: [
        { page: 'team', label: 'Team members' },
        { page: 'attMon', label: 'Attendance monitor' },
      ],
    },
    {
      id: 'apG',
      label: 'Approvals',
      icon: 'approve',
      children: [
        { page: 'apPend', label: 'Pending approvals' },
        { page: 'apLeave', label: 'Leave requests' },
        { page: 'apOt', label: 'Overtime requests', feature: 'overtime' },
        { page: 'apTrn', label: 'Training requests', feature: 'training' },
      ],
    },
    {
      id: 'perfG',
      label: 'Performance',
      icon: 'chart',
      children: [
        { page: 'perfTeam', label: 'Team performance' },
        { page: 'perf', label: 'Performance reviews' },
        { page: 'kpi', label: 'Tasks & KPIs', feature: 'kpi' },
      ],
    },
    {
      id: 'hrG',
      label: 'HR Requests',
      icon: 'send',
      children: [
        { page: 'recruit', label: 'Recruitment', feature: 'recruitment' },
        { page: 'promo', label: 'Promotion & discipline' },
        { page: 'cStaff', label: 'Staff changes' },
      ],
    },
  ],
}

const DEPARTMENT_MANAGEMENT: MenuSection = {
  title: 'Department management',
  groups: [
    {
      id: 'deptG',
      label: 'Department',
      icon: 'users',
      children: [
        { page: 'dEmp', label: 'Employees' },
        { page: 'dChiefs', label: 'Chiefs of Service' },
        { page: 'dPerf', label: 'Department performance' },
        { page: 'dBudget', label: 'Manpower & budget' },
      ],
    },
    {
      id: 'dApG',
      label: 'Approvals',
      icon: 'approve',
      children: [
        { page: 'dApLeave', label: 'Leave approvals' },
        { page: 'dTrnReq', label: 'Training requests', feature: 'training' },
        { page: 'dStaff', label: 'Staff changes' },
        { page: 'dRecruit', label: 'Recruitment needs', feature: 'recruitment' },
        { page: 'dTrain', label: 'Training plans', feature: 'training' },
        { page: 'dPromo', label: 'Promotion proposals' },
        { page: 'dHist', label: 'Decision log' },
      ],
    },
    { id: 'dRep', label: 'HR Reports', icon: 'doc', page: 'dRep' },
  ],
}

const EXECUTIVE: MenuSection = {
  title: 'Executive',
  groups: [
    {
      id: 'xOrgG',
      label: 'Organisation',
      icon: 'chart',
      children: [
        { page: 'xHr', label: 'Company HR dashboard' },
        { page: 'xPerf', label: 'Directorate performance' },
        { page: 'xEmpPerf', label: 'Employee performance' },
        { page: 'xBudget', label: 'Manpower & payroll' },
        { page: 'xOrg', label: 'Organisation structure' },
      ],
    },
    {
      id: 'xApG',
      label: 'Strategic approvals',
      icon: 'approve',
      children: [
        { page: 'xStrat', label: 'Strategic HR requests' },
        { page: 'xRecruit', label: 'Recruitment approvals', feature: 'recruitment' },
        { page: 'xPromo', label: 'Promotion approvals' },
        { page: 'xOrgCh', label: 'Organisational changes' },
        { page: 'xTrain', label: 'Training programmes', feature: 'training' },
        { page: 'xHist', label: 'Director decisions' },
        { page: 'xTrnReq', label: 'Training requests', feature: 'training' },
        { page: 'xStaff', label: 'Staff changes' },
      ],
    },
    { id: 'xRep', label: 'HR Reports', icon: 'doc', page: 'xRep' },
  ],
}

const HR_ADMINISTRATION: MenuSection = {
  title: 'HR administration',
  groups: [
    {
      id: 'hEmpG',
      label: 'Employee Management',
      icon: 'users',
      children: [
        { page: 'hEmp', label: 'Employee records' },
        { page: 'hStaff', label: 'Staff change requests' },
        { page: 'hMove', label: 'Transfers & promotions' },
        { page: 'hPosHist', label: 'Position history' },
        { page: 'hExit', label: 'Terminations & resignations' },
        { page: 'hHist', label: 'Employee history' },
      ],
    },
    {
      id: 'hOrgG',
      label: 'Organization',
      icon: 'dash',
      children: [
        { page: 'hOrg', label: 'Organisation units' },
        { page: 'hPos', label: 'Positions' },
      ],
    },
    {
      id: 'hAttG',
      label: 'Attendance',
      icon: 'clock',
      children: [
        { page: 'hAttCfg', label: 'Attendance configuration' },
        { page: 'hShift', label: 'Shift management' },
        { page: 'hHol', label: 'Holidays' },
        { page: 'hAttRec', label: 'Attendance records' },
        { page: 'hCorr', label: 'Attendance corrections' },
      ],
    },
    {
      id: 'hLvG',
      label: 'Leave',
      icon: 'leave',
      children: [
        { page: 'hLvType', label: 'Leave types' },
        { page: 'hLvEnt', label: 'Leave entitlement' },
        { page: 'hLvPol', label: 'Leave policies' },
        { page: 'hLvFlow', label: 'Approval workflow' },
      ],
    },
    {
      id: 'hPayG',
      label: 'Payroll',
      icon: 'wallet',
      children: [
        { page: 'hSal', label: 'Salary structure' },
        { page: 'hAllow', label: 'Allowance rules' },
        { page: 'hDed', label: 'Deduction rules' },
        { page: 'hTax', label: 'Tax' },
        { page: 'hSlip', label: 'Payroll & payslips' },
      ],
    },
    {
      id: 'hRecG',
      label: 'Recruitment',
      icon: 'send',
      feature: 'recruitment',
      children: [
        { page: 'hVac', label: 'Vacancies' },
        { page: 'hJob', label: 'Job positions' },
        { page: 'hApp', label: 'Applicants' },
        { page: 'hInt', label: 'Interviews' },
        { page: 'hRecAp', label: 'Recruitment approval' },
      ],
    },
    {
      id: 'hTrnG',
      label: 'Training',
      icon: 'award',
      feature: 'training',
      children: [
        { page: 'hTrn', label: 'Training requests' },
        { page: 'hTrnCat', label: 'Training courses' },
      ],
    },
  ],
}

// ---------- Menu lengkap per role ----------

const COMMON = [MY_RECORDS, PAY_DOCS, INFORMATION]

const MENUS: Record<Role, MenuSection[]> = {
  employee: [GENERAL, ...COMMON],
  chief_service: [GENERAL, TEAM_MANAGEMENT, ...COMMON],
  chief_department: [GENERAL, DEPARTMENT_MANAGEMENT, ...COMMON],
  director: [GENERAL, EXECUTIVE, ...COMMON],
  hr_admin: [GENERAL, HR_ADMINISTRATION, ...COMMON],
}

// Buang menu yang modulnya dimatikan. Grup yang anaknya habis ikut dibuang.
export function menuFor(role: Role, features: Record<string, boolean>): MenuSection[] {
  const on = (f?: Feature) => !f || features[f] !== false
  return MENUS[role]
    .map((s) => ({
      ...s,
      groups: s.groups
        .filter((g) => on(g.feature))
        .map((g) => (g.children ? { ...g, children: g.children.filter((c) => on(c.feature)) } : g))
        .filter((g) => g.page || (g.children && g.children.length > 0)),
    }))
    .filter((s) => s.groups.length > 0)
}

export function pageLabel(sections: MenuSection[], page: string): string {
  for (const s of sections) {
    for (const g of s.groups) {
      if (g.page === page) return g.label
      const child = g.children?.find((c) => c.page === page)
      if (child) return child.label
    }
  }
  return ''
}