import { ImageResponse } from 'next/og';
import { NextRequest } from 'next/server';

export const runtime = 'edge';

/** Public PWA icons (no auth) — Chrome requires 192 & 512 PNG */
export async function GET(request: NextRequest) {
  const sizeParam = request.nextUrl.searchParams.get('size') || '192';
  const size = sizeParam === '512' ? 512 : 192;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 50%, #0f172a 100%)',
          color: '#f8fafc',
          fontSize: size === 512 ? 180 : 72,
          fontWeight: 700,
          letterSpacing: -2,
        }}
      >
        H
      </div>
    ),
    {
      width: size,
      height: size,
    }
  );
}
