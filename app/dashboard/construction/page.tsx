'use client';

import SsoLoading from '@/components/SsoLoading';

export default function ConstructionEntryPage() {
  return (
    <SsoLoading
      title="Opening Construction…"
      subtitle="Signing you into the full Hama Construction admin panel."
      href="/api/construction/sso"
      accent="amber"
    />
  );
}
