'use client';

import { Badge, naira } from '../_ui';
import { ResourcePage } from '../_resource';

const num = (v: string) => (v === '' || v == null ? undefined : Number(v));

export default function ConstructionToolsPage() {
  return (
    <ResourcePage
      title="Tools"
      noun="Tool"
      subtitle="Add and manage tools available for hire. Hire periods end automatically and stock is released."
      path="tools"
      fields={[
        { key: 'name', label: 'Name', required: true },
        { key: 'category', label: 'Category', required: true, placeholder: 'e.g. Power tools' },
        { key: 'description', label: 'Description', type: 'textarea', required: true },
        { key: 'dailyRate', label: 'Daily rate (₦)', type: 'number', required: true },
        { key: 'weeklyRate', label: 'Weekly rate (₦)', type: 'number', required: true },
        { key: 'hourlyRate', label: 'Hourly rate (₦)', type: 'number' },
        { key: 'securityDeposit', label: 'Security deposit (₦)', type: 'number' },
        { key: 'quantity', label: 'Quantity in stock', type: 'number', required: true },
        { key: 'minHireDays', label: 'Minimum hire days', type: 'number' },
        { key: 'maxHireDays', label: 'Maximum hire days', type: 'number' },
        { key: 'condition', label: 'Condition', type: 'select', options: ['New', 'Good', 'Fair'] },
        { key: 'serialNumber', label: 'Serial number' },
        { key: 'imageUrl', label: 'Image URL' },
      ]}
      toBody={(v) => ({
        name: v.name, category: v.category, description: v.description,
        dailyRate: num(v.dailyRate), weeklyRate: num(v.weeklyRate), hourlyRate: num(v.hourlyRate),
        securityDeposit: num(v.securityDeposit), quantity: num(v.quantity),
        minHireDays: num(v.minHireDays), maxHireDays: num(v.maxHireDays),
        condition: v.condition || undefined, serialNumber: v.serialNumber || undefined,
        imageUrl: v.imageUrl || undefined,
      })}
      fromRow={(t) => ({
        name: t.name ?? '', category: t.category ?? '', description: t.description ?? '',
        dailyRate: String(t.dailyRate ?? ''), weeklyRate: String(t.weeklyRate ?? ''),
        hourlyRate: String(t.hourlyRate ?? ''), securityDeposit: String(t.securityDeposit ?? ''),
        quantity: String(t.quantity ?? ''), minHireDays: String(t.minHireDays ?? ''),
        maxHireDays: String(t.maxHireDays ?? ''), condition: t.condition ?? '',
        serialNumber: t.serialNumber ?? '', imageUrl: t.image ?? '',
      })}
      deleteConfirm={(t) => `Delete "${t.name}"? Tools with open rentals cannot be deleted.`}
      columns={[
        { label: 'Tool', render: (t) => (<><p className="font-medium text-slate-900">{t.name}</p><p className="text-xs text-slate-500">{t.category}</p></>) },
        { label: 'Rates', render: (t) => (<span className="text-slate-600">{naira(t.dailyRate)}/day · {naira(t.weeklyRate)}/week</span>) },
        { label: 'Stock', render: (t) => (<span className="text-slate-600">{t.available ?? '—'} of {t.quantity ?? '—'} available</span>) },
        { label: 'Status', render: (t) => <Badge value={t.active === false ? 'INACTIVE' : 'ACTIVE'} /> },
      ]}
    />
  );
}
