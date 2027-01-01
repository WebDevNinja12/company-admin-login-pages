export type ModuleId =
  | 'website'
  | 'logistics'
  | 'construction'
  | 'finance'
  | 'store'
  | 'documents'
  | 'support'
  | 'hr'
  | 'gps'
  | 'infotech'
  | 'staff';

export const MODULES: {
  id: ModuleId;
  title: string;
  description: string;
  href: string;
  apiPrefix: string;
  /** External public site — no SSO */
  external?: boolean;
}[] = [
  {
    id: 'website',
    title: 'Main Website',
    description: 'Public company site — home, services, gallery, contact.',
    href: '/dashboard/website',
    apiPrefix: '/api/website',
    external: true,
  },
  {
    id: 'logistics',
    title: 'Logistics',
    description: 'Shipments, vehicles, rentals, rides and payments.',
    href: '/dashboard/logistics',
    apiPrefix: '/api/logistics',
  },
  {
    id: 'construction',
    title: 'Construction',
    description: 'Clients, payments, tools, workers and site QR.',
    href: '/dashboard/construction',
    apiPrefix: '/api/construction',
  },
  {
    id: 'finance',
    title: 'Finance',
    description: 'Company value, transactions, products and sectors.',
    href: '/dashboard/finance',
    apiPrefix: '/api/finance',
  },
  {
    id: 'store',
    title: 'Enterprise Store',
    description: 'Products, orders, gallery and store settings.',
    href: '/dashboard/store',
    apiPrefix: '/api/store',
  },
  {
    id: 'documents',
    title: 'Document System',
    description: 'Quotes, invoices, receipts, customers and reports.',
    href: '/dashboard/documents',
    apiPrefix: '/api/documents',
  },
  {
    id: 'support',
    title: 'Support Chat',
    description: 'Live chat staff dashboard — chats, bot, call-backs.',
    href: '/dashboard/support',
    apiPrefix: '/api/support',
  },
  {
    id: 'hr',
    title: 'HR',
    description: 'Employees, payroll, leave, attendance and recruitment.',
    href: '/dashboard/hr',
    apiPrefix: '/api/hr',
  },
  {
    id: 'gps',
    title: 'GPS / Nav',
    description: 'Live device tracking, geofences, trips and alerts.',
    href: '/dashboard/gps',
    apiPrefix: '/api/gps',
  },
  {
    id: 'infotech',
    title: 'Info Tech',
    description: 'Public IT division site — websites, apps, support requests.',
    href: '/dashboard/info-tech',
    apiPrefix: '/api/info-tech',
    external: true,
  },
  {
    id: 'staff',
    title: 'Staff Users',
    description: 'Manage company staff access (not clients/customers).',
    href: '/dashboard/staff',
    apiPrefix: '/api/staff',
  },
];

export function moduleFromPath(pathname: string): ModuleId | null {
  for (const m of MODULES) {
    if (pathname === m.href || pathname.startsWith(m.href + '/') || pathname.startsWith(m.apiPrefix)) {
      return m.id;
    }
  }
  return null;
}
