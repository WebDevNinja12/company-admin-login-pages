'use client';

import SsoLoading from '@/components/SsoLoading';

export default function FinanceEntryPage() {
  return (
    <SsoLoading
      title="Opening Finance…"
      subtitle="Signing you into the full Hama Finance admin panel."
      href="/api/finance/sso"
      accent="emerald"
    />
  );
}
