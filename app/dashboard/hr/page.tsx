'use client';

import SsoLoading from '@/components/SsoLoading';

export default function HrEntryPage() {
  return (
    <SsoLoading
      title="Opening HR…"
      subtitle="Signing you into the Hama HR management system."
      href="/api/hr/sso"
      accent="indigo"
    />
  );
}
