'use client';

import { Badge, btnGhost, btnOk, callApi, naira } from '../_ui';
import { ResourcePage } from '../_resource';

const TYPES = ['HOUSE', 'BUILDING', 'COMMERCIAL', 'APARTMENT', 'LAND', 'HOTEL', 'OTHER'];

export default function ConstructionServicesPage() {
  return (
    <ResourcePage
      title="Services"
      noun="Service"
      subtitle="Houses, buildings, commercial, apartments, land, hotels and other services. Tools and Workers have their own pages."
      path="assets"
      listQuery="?all=1"
      canEdit={false}
      fields={[
        { key: 'title', label: 'Title', required: true },
        { key: 'type', label: 'Category', type: 'select', options: TYPES, required: true },
        { key: 'price', label: 'Price (₦)', type: 'number', required: true },
        { key: 'location', label: 'Location' },
        { key: 'bedrooms', label: 'Bedrooms', type: 'number' },
        { key: 'bathrooms', label: 'Bathrooms', type: 'number' },
        { key: 'area', label: 'Area (sqm)', type: 'number' },
        { key: 'reservationFee', label: 'Reservation fee (₦, blank = category default)', type: 'number' },
        { key: 'imageUrl', label: 'Image URL' },
        { key: 'description', label: 'Description', type: 'textarea', required: true },
      ]}
      toBody={(v) => ({
        title: v.title, type: v.type, price: Number(v.price), description: v.description,
        location: v.location || undefined,
        bedrooms: v.bedrooms === '' || v.bedrooms == null ? undefined : Number(v.bedrooms),
        bathrooms: v.bathrooms === '' || v.bathrooms == null ? undefined : Number(v.bathrooms),
        area: v.area === '' || v.area == null ? undefined : Number(v.area),
        reservationFee: v.reservationFee === '' || v.reservationFee == null ? undefined : Number(v.reservationFee),
        imageUrl: v.imageUrl || undefined,
      })}
      deleteConfirm={(a) => `Delete "${a.title}"? Services with reservations may be refused.`}
      columns={[
        { label: 'Service', render: (a) => (<><p className="font-medium text-slate-900">{a.title}</p><p className="text-xs text-slate-500">{a.type}{a.location ? ` · ${a.location}` : ''}</p></>) },
        { label: 'Price', render: (a) => <span className="text-slate-600">{naira(a.price)}</span> },
        { label: 'Reservation fee', render: (a) => <span className="text-slate-600">{a.reservationFee != null ? naira(a.reservationFee) : '—'}</span> },
        { label: 'Status', render: (a) => <Badge value={a.status} /> },
      ]}
      extraActions={(a, { reload, setError, setNotice }) =>
        String(a.status).toUpperCase() === 'SOLD' ? (
          <>
            <button
              className={btnGhost}
              onClick={async () => {
                if (!window.confirm(`Archive sold service "${a.title}"?`)) return;
                const r = await callApi('assets/lifecycle', 'POST', { action: 'ARCHIVE', assetId: a.id });
                if (!r.ok) return setError(r.error);
                setError('');
                setNotice('Service archived.');
                reload();
              }}
            >
              Archive
            </button>
            <button
              className={btnOk}
              onClick={async () => {
                const price = window.prompt('Relist for sale. New price (₦), leave blank to keep:', String(a.price ?? ''));
                if (price === null) return;
                const r = await callApi('assets/lifecycle', 'POST', {
                  action: 'REOPEN',
                  assetId: a.id,
                  price: price.trim() ? Number(price) : undefined,
                });
                if (!r.ok) return setError(r.error);
                setError('');
                setNotice('Service reopened for sale.');
                reload();
              }}
            >
              Reopen for sale
            </button>
          </>
        ) : null
      }
    />
  );
}
