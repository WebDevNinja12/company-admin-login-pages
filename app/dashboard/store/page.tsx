'use client';

import SsoLoading from '@/components/SsoLoading';

export default function StoreEntryPage() {
  return (
    <SsoLoading
      title="Opening Store…"
      subtitle="Signing you into the full Hama Enterprise Store admin."
      href="/api/store/sso"
      accent="sky"
    />
  );
}
