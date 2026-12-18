'use client';

import SsoLoading from '@/components/SsoLoading';

export default function GpsEntryPage() {
  return (
    <SsoLoading
      title="Opening GPS…"
      subtitle="Signing you into Hama Nav device tracking."
      href="/api/gps/sso"
      accent="rose"
    />
  );
}
