'use client';

import SsoLoading from '@/components/SsoLoading';

export default function DocumentsEntryPage() {
  return (
    <SsoLoading
      title="Opening Document System…"
      subtitle="Signing you into quotes, invoices and receipts."
      href="/api/documents/sso"
      accent="violet"
    />
  );
}
