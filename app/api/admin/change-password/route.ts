import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';
import bcrypt from 'bcryptjs';
import {
  PASSWORD_COOKIE,
  readPasswordOverride,
  signPasswordOverride,
} from '@/lib/portal-config';

const secretKey = new TextEncoder().encode(process.env.JWT_SECRET);

export async function POST(request: NextRequest) {
  const session = request.cookies.get('admin_session')?.value;
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const { payload } = await jwtVerify(session, secretKey);
    if (payload.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
  } catch {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body: { currentPassword?: string; newPassword?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const currentPassword = String(body.currentPassword || '');
  const newPassword = String(body.newPassword || '');

  if (!currentPassword || !newPassword) {
    return NextResponse.json({ error: 'Current and new password are required' }, { status: 400 });
  }
  if (newPassword.length < 10) {
    return NextResponse.json({ error: 'New password must be at least 10 characters' }, { status: 400 });
  }

  const envHash = process.env.ADMIN_PASSWORD_HASH || '';
  const overrideHash = await readPasswordOverride(
    request.cookies.get(PASSWORD_COOKIE)?.value
  );
  const activeHash = overrideHash || envHash;

  if (!activeHash) {
    return NextResponse.json({ error: 'Server has no password hash configured' }, { status: 500 });
  }

  const ok = await bcrypt.compare(currentPassword, activeHash);
  if (!ok) {
    return NextResponse.json({ error: 'Current password is incorrect' }, { status: 401 });
  }

  const newHash = await bcrypt.hash(newPassword, 12);
  const token = await signPasswordOverride(newHash);

  const res = NextResponse.json({
    success: true,
    message:
      'Password updated on this browser. For all devices, set ADMIN_PASSWORD_HASH in Vercel to the hash below and redeploy.',
    adminPasswordHash: newHash,
  });

  res.cookies.set(PASSWORD_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 400,
  });

  return res;
}
