'use client';

import SsoLoading from '@/components/SsoLoading';

export default function LogisticsEntryPage() {
  return (
    <SsoLoading
      title="Opening Logistics…"
      subtitle="Signing you into the full Hama Logistics admin panel."
      href="/api/logistics/sso"
      accent="orange"
    />
  );
}
