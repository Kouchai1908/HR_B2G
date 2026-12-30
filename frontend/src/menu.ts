import type { Role } from './me'
import type { IconName } from './icons'

export type MenuLink = { page: string; label: string }
export type MenuGroup = { id: string; label: string; page?: string; children?: MenuLink[] }
export type MenuSection = { title: string; groups: MenuGroup[] }


const EMPLOYEE_MENU: MenuSection[] = [
  {
    title: 'General',
    groups: [{ id: 'dash', label: 'Dashboard', page: 'dash' }],
  },
  {
    title: 'My records',
    groups: [
      {
        id: 'profile',
        label: 'My Profile',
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
        children: [
          { page: 'checkin', label: 'Check-in / check-out' },
          { page: 'history', label: 'Attendance history' },
          { page: 'late', label: 'Late & absence records' },
          { page: 'overtime', label: 'Overtime' },
        ],
      },
      {
        id: 'leave',
        label: 'Leave Management',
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
        children: [
          { page: 'training', label: 'Available training' },
          { page: 'trnMy', label: 'My training requests' },
        ],
      },
    ],
  },
  {
    title: 'Pay & documents',
    groups: [
      {
        id: 'docs',
        label: 'Documents',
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
        children: [
          { page: 'salary', label: 'Salary information' },
          { page: 'allow', label: 'Allowances' },
          { page: 'deduct', label: 'Deductions' },
        ],
      },
    ],
  },
  {
    title: 'Information',
    groups: [
      {
        id: 'ann',
        label: 'Announcements',
        children: [
          { page: 'news', label: 'Company announcements' },
          { page: 'policy', label: 'HR policies' },
        ],
      },
    ],
  },
]

// 7d-3: tiap role mendapat menunya sendiri. Sementara semua memakai menu Employee.
const MENUS: Record<Role, MenuSection[]> = {
  employee: EMPLOYEE_MENU,
  chief_service: EMPLOYEE_MENU,
  chief_department: EMPLOYEE_MENU,
  director: EMPLOYEE_MENU,
  hr_admin: EMPLOYEE_MENU,
}

export function menuFor(role: Role): MenuSection[] {
  return MENUS[role]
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