/** Upstream systems company-admin reads staff from (not the portal DB as source of truth). */
export type SectorSourceId =
  | 'hr'
  | 'logistics'
  | 'construction'
  | 'finance'
  | 'store'
  | 'documents'
  | 'support'
  | 'gps';

export const SECTOR_SOURCES: {
  id: SectorSourceId;
  label: string;
  envUrl: string;
  listPath?: string;
  revokePath?: string;
}[] = [
  {
    id: 'hr',
    label: 'HR',
    envUrl: 'HR_API_URL',
    listPath: '/api/enterprise/users',
    revokePath: '/api/enterprise/users',
  },
  {
    id: 'logistics',
    label: 'Logistics',
    envUrl: 'LOGISTICS_API_URL',
    listPath: '/api/admin/enterprise/users',
    revokePath: '/api/admin/enterprise/revoke',
  },
  {
    id: 'construction',
    label: 'Construction',
    envUrl: 'CONSTRUCTION_API_URL',
    listPath: '/api/admin/enterprise/users',
    revokePath: '/api/admin/enterprise/revoke',
  },
  {
    id: 'finance',
    label: 'Finance',
    envUrl: 'FINANCE_API_URL',
    listPath: '/api/admin/enterprise/users',
    revokePath: '/api/admin/enterprise/revoke',
  },
  {
    id: 'store',
    label: 'Store',
    envUrl: 'STORE_API_URL',
    listPath: '/api/admin/enterprise/users',
    revokePath: '/api/admin/enterprise/revoke',
  },
  {
    id: 'documents',
    label: 'Documents',
    envUrl: 'DOCUMENTS_API_URL',
    listPath: '/api/admin/enterprise/users',
    revokePath: '/api/admin/enterprise/revoke',
  },
  {
    id: 'support',
    // Express API — mounted under /api/auth style paths; use dedicated enterprise list
    label: 'Support',
    envUrl: 'SUPPORT_API_URL',
    listPath: '/api/enterprise/users',
    revokePath: '/api/enterprise/users',
  },
  {
    id: 'gps',
    label: 'GPS',
    envUrl: 'GPS_API_URL',
    listPath: '/api/admin/enterprise/users',
    revokePath: '/api/admin/enterprise/revoke',
  },
];

export function sourceBaseUrl(envKey: string): string {
  return (process.env[envKey] || '').replace(/\/$/, '');
}
