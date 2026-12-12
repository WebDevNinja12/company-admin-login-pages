'use client';

import SsoLoading from '@/components/SsoLoading';

export default function SupportEntryPage() {
  return (
    <SsoLoading
      title="Opening Support…"
      subtitle="Signing you into the live chat staff dashboard."
      href="/api/support/sso"
      accent="teal"
    />
  );
}
