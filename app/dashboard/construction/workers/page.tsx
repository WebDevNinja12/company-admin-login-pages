'use client';

import { Badge, naira } from '../_ui';
import { ResourcePage } from '../_resource';

export default function ConstructionWorkersPage() {
  return (
    <ResourcePage
      title="Workers"
      noun="Worker"
      subtitle="Worker profiles clients can browse and hire. Deactivate hides a worker; Delete removes them permanently."
      path="workers"
      fields={[
        { key: 'name', label: 'Name', required: true },
        { key: 'specialty', label: 'Skill / specialty', required: true, placeholder: 'e.g. Electrician' },
        { key: 'experience', label: 'Years of experience', type: 'number' },
        { key: 'dailyRate', label: 'Daily rate (₦)', type: 'number', required: true },
        { key: 'location', label: 'Location / address' },
        { key: 'image', label: 'Photo URL' },
        { key: 'bio', label: 'Short bio', type: 'textarea' },
      ]}
      toBody={(v) => ({
        name: v.name, specialty: v.specialty,
        experience: v.experience === '' ? 0 : Number(v.experience),
        dailyRate: Number(v.dailyRate), location: v.location || undefined,
        image: v.image || undefined, bio: v.bio || undefined,
      })}
      fromRow={(w) => ({
        name: w.name ?? '', specialty: w.specialty ?? '', experience: String(w.experience ?? ''),
        dailyRate: String(w.dailyRate ?? ''), location: w.location ?? '', image: w.image ?? '', bio: w.bio ?? '',
      })}
      deleteLabel="Delete"
      deleteExtra="&hard=1"
      deleteConfirm={(w) => `Permanently delete ${w.name}? Open hire requests are cancelled.`}
      columns={[
        { label: 'Worker', render: (w) => (<><p className="font-medium text-slate-900">{w.name}</p><p className="text-xs text-slate-500">{w.specialty}{w.location ? ` · ${w.location}` : ''}</p></>) },
        { label: 'Experience', render: (w) => <span className="text-slate-600">{w.experience ?? 0} yrs</span> },
        { label: 'Rate', render: (w) => <span className="text-slate-600">{naira(w.dailyRate)}/day</span> },
        { label: 'Status', render: (w) => <Badge value={w.active === false ? 'INACTIVE' : 'ACTIVE'} /> },
      ]}
    />
  );
}
