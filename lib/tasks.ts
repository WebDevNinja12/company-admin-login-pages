/** Portal staff task permissions */

export const TASK_IDS = [
  'payments',
  'documents',
  'clients',
  'reservations',
  'services',
  'tools',
  'workers',
  'refunds',
  'qr',
  'reports',
  'activity',
] as const;

export type TaskId = (typeof TASK_IDS)[number];
export type TaskLevel = 'VIEW' | 'ACT';

export type TaskDef = {
  id: TaskId;
  label: string;
  description: string;
  /** ACT requires 2FA when true */
  require2faForAct?: boolean;
};

export const TASKS: TaskDef[] = [
  {
    id: 'payments',
    label: 'Payments',
    description: 'View payments; approve or reject (reason required)',
    require2faForAct: true,
  },
  {
    id: 'documents',
    label: 'Documents',
    description: 'View uploads; approve or reject each document (remark required)',
  },
  {
    id: 'clients',
    label: 'Clients',
    description: 'View clients; verify, un-verify, request re-upload (no remove/archive)',
  },
  {
    id: 'reservations',
    label: 'Reservations',
    description: 'View, accept, cancel reservations',
  },
  {
    id: 'services',
    label: 'Services',
    description: 'Add and edit assets and services',
  },
  {
    id: 'tools',
    label: 'Tools',
    description: 'Add and edit tools; handle returns',
  },
  {
    id: 'workers',
    label: 'Workers',
    description: 'Add and edit worker profiles',
  },
  {
    id: 'refunds',
    label: 'Refunds & cancellations',
    description: 'Prepare refund calculation (Super Admin approves)',
    require2faForAct: true,
  },
  {
    id: 'qr',
    label: 'QR scanning',
    description: 'Verify contracts and receipts',
  },
  {
    id: 'reports',
    label: 'Reports',
    description: 'View reports only',
  },
  {
    id: 'activity',
    label: 'Activity log',
    description: 'View activity log only',
  },
];

export type QuickRole = {
  id: string;
  label: string;
  tasks: { task: TaskId; level: TaskLevel }[];
};

export const QUICK_ROLES: QuickRole[] = [
  {
    id: 'payments_officer',
    label: 'Payments Officer',
    tasks: [{ task: 'payments', level: 'ACT' }],
  },
  {
    id: 'document_officer',
    label: 'Document Officer',
    tasks: [{ task: 'documents', level: 'ACT' }],
  },
  {
    id: 'client_officer',
    label: 'Client Officer',
    tasks: [{ task: 'clients', level: 'ACT' }],
  },
  {
    id: 'reservations_officer',
    label: 'Reservations Officer',
    tasks: [{ task: 'reservations', level: 'ACT' }],
  },
  {
    id: 'tools_workers_officer',
    label: 'Tools and Workers Officer',
    tasks: [
      { task: 'tools', level: 'ACT' },
      { task: 'workers', level: 'ACT' },
    ],
  },
  {
    id: 'report_viewer',
    label: 'Report Viewer',
    tasks: [
      { task: 'reports', level: 'VIEW' },
      { task: 'activity', level: 'VIEW' },
    ],
  },
];

/** Super-Admin-only capabilities never granted to staff */
export const SUPER_ONLY = [
  'staff_manage',
  'settings',
  'delete_clients',
  'export_all',
  'refund_final',
  'purge',
  'change_other_passwords',
] as const;

export type PermissionMap = Partial<Record<TaskId, TaskLevel>>;

export function hasTask(
  perms: PermissionMap,
  task: TaskId,
  need: TaskLevel = 'VIEW'
): boolean {
  const level = perms[task];
  if (!level) return false;
  if (need === 'VIEW') return level === 'VIEW' || level === 'ACT';
  return level === 'ACT';
}

/** Map construction API path + method → required task + level */
export function permissionForConstruction(
  path: string,
  method: string
): { task: TaskId; level: TaskLevel } | 'super' | null {
  const m = method.toUpperCase();
  const p = path.replace(/\?.*$/, '');

  if (p.includes('/api/admin/users') || p.includes('/api/admin/clients')) {
    if (m === 'DELETE') return 'super';
    if (m === 'GET') return { task: 'clients', level: 'VIEW' };
    return { task: 'clients', level: 'ACT' };
  }
  if (p.includes('/api/admin/payments')) {
    if (m === 'GET') return { task: 'payments', level: 'VIEW' };
    return { task: 'payments', level: 'ACT' };
  }
  if (p.includes('/api/admin/reservations')) {
    if (m === 'GET') return { task: 'reservations', level: 'VIEW' };
    return { task: 'reservations', level: 'ACT' };
  }
  if (p.includes('/api/admin/tools')) {
    if (m === 'GET') return { task: 'tools', level: 'VIEW' };
    return { task: 'tools', level: 'ACT' };
  }
  if (p.includes('/api/admin/workers')) {
    if (m === 'GET') return { task: 'workers', level: 'VIEW' };
    return { task: 'workers', level: 'ACT' };
  }
  if (p.includes('/api/admin/activity')) {
    return { task: 'activity', level: 'VIEW' };
  }
  if (p.includes('/api/admin/reports') || p.includes('/api/admin/export')) {
    if (p.includes('/export') || m === 'DELETE') return 'super';
    return { task: 'reports', level: 'VIEW' };
  }
  if (p.includes('/api/admin/overview')) {
    // overview: any authenticated staff with at least one task
    return null;
  }
  if (p.includes('/api/admin/assets') || p.includes('/api/admin/services')) {
    if (m === 'GET') return { task: 'services', level: 'VIEW' };
    return { task: 'services', level: 'ACT' };
  }
  if (p.includes('/document')) {
    if (m === 'GET') return { task: 'documents', level: 'VIEW' };
    return { task: 'documents', level: 'ACT' };
  }
  // default: super only for unknown admin paths
  return 'super';
}

export function maskNin(value: string | null | undefined): string | null {
  if (!value) return null;
  const s = String(value).replace(/\s/g, '');
  if (s.length <= 4) return '********';
  return '********' + s.slice(-4);
}

export function stripSensitiveForTask(
  data: unknown,
  task: TaskId | null,
  isSuper: boolean
): unknown {
  if (isSuper || data == null) return data;
  if (Array.isArray(data)) {
    return data.map((row) => stripSensitiveForTask(row, task, isSuper));
  }
  if (typeof data !== 'object') return data;
  const obj = { ...(data as Record<string, unknown>) };

  const hideIdentity = task === 'payments' || task === 'reports' || task === 'activity';
  const hideMoney = task === 'documents';

  if (hideIdentity) {
    if ('nin' in obj) obj.nin = maskNin(obj.nin as string);
    if ('bvn' in obj) obj.bvn = maskNin(obj.bvn as string);
    if ('registrationDocuments' in obj) delete obj.registrationDocuments;
    if ('installmentDocuments' in obj) delete obj.installmentDocuments;
  }
  if (hideMoney) {
    if ('amount' in obj) obj.amount = null;
    if ('totalAmount' in obj) obj.totalAmount = null;
    if ('revenue' in obj) obj.revenue = null;
  }
  if (task === 'payments') {
    // keep name, service, amount, proof — strip docs
    delete obj.documents;
    delete obj.userDocument;
  }
  return obj;
}
