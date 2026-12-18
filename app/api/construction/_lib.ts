import { NextRequest, NextResponse } from 'next/server';
import {
  getRequestSession,
  isSuper,
  can,
  forbidden,
  clientMeta,
} from '@/lib/auth-session';
import { permissionForConstruction, stripSensitiveForTask } from '@/lib/tasks';
import type { TaskId } from '@/lib/tasks';
import { logStaffActivity } from '@/lib/staff-activity';

const CONSTRUCTION_API_URL = process.env.CONSTRUCTION_API_URL;
const ADMIN_SERVICE_KEY = process.env.ADMIN_SERVICE_KEY;

export function getConstructionConfig() {
  if (!CONSTRUCTION_API_URL) {
    return {
      error: NextResponse.json(
        { error: 'CONSTRUCTION_API_URL is not configured' },
        { status: 500 }
      ),
      baseUrl: null as string | null,
      headers: null as HeadersInit | null,
    };
  }

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };

  if (ADMIN_SERVICE_KEY) {
    headers['x-admin-service-key'] = ADMIN_SERVICE_KEY;
  }

  return {
    error: null,
    baseUrl: CONSTRUCTION_API_URL.replace(/\/$/, ''),
    headers,
  };
}

export async function proxyRequest(
  request: NextRequest,
  method: string,
  path: string,
  options?: { searchParams?: URLSearchParams; body?: unknown }
) {
  const session = await getRequestSession(request);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (session.mustChangePassword) {
    return NextResponse.json(
      { error: 'Password change required', code: 'MUST_CHANGE_PASSWORD' },
      { status: 403 }
    );
  }

  const need = permissionForConstruction(path, method);
  const { ip, userAgent } = clientMeta(request);

  if (need === 'super') {
    if (!isSuper(session)) {
      await logStaffActivity({
        staffId: session.staffId,
        staffName: session.name,
        staffEmail: session.email,
        action: 'ACCESS_DENIED',
        message: `${method} ${path}`,
        ip,
        userAgent,
        success: false,
      });
      return forbidden();
    }
  } else if (need) {
    if (!can(session, need.task, need.level)) {
      await logStaffActivity({
        staffId: session.staffId,
        staffName: session.name,
        staffEmail: session.email,
        action: 'ACCESS_DENIED',
        task: need.task,
        message: `${method} ${path} needs ${need.task}:${need.level}`,
        ip,
        userAgent,
        success: false,
      });
      return forbidden();
    }
  } else {
    // overview etc.: any logged-in user with any task, or super
    if (!isSuper(session) && Object.keys(session.permissions).length === 0) {
      return forbidden();
    }
  }

  // Payment amount limit for staff ACT (need is object, not "super")
  if (
    need &&
    need !== 'super' &&
    need.task === 'payments' &&
    need.level === 'ACT' &&
    method.toUpperCase() === 'PATCH' &&
    !isSuper(session)
  ) {
    const body = options?.body as { action?: string; amount?: number; id?: string } | undefined;
    const action = String(body?.action || '').toUpperCase();
    if (['APPROVE', 'APPROVED'].includes(action) && session.maxPaymentApprove != null) {
      const amount = Number(body?.amount);
      if (Number.isFinite(amount) && amount > session.maxPaymentApprove) {
        await logStaffActivity({
          staffId: session.staffId,
          staffName: session.name,
          staffEmail: session.email,
          action: 'PAYMENT_ABOVE_LIMIT',
          task: 'payments',
          entityId: body?.id,
          message: `Amount ${amount} exceeds limit ${session.maxPaymentApprove}`,
          ip,
          userAgent,
          success: false,
        });
        return NextResponse.json(
          {
            error: 'Payment amount exceeds your approval limit. Escalated to Super Admin.',
            code: 'ABOVE_LIMIT',
          },
          { status: 403 }
        );
      }
    }
  }

  const { error, baseUrl, headers } = getConstructionConfig();
  if (error || !baseUrl || !headers) return error!;

  const qs = options?.searchParams?.toString();
  const url = `${baseUrl}${path}${qs ? `?${qs}` : ''}`;

  try {
    const res = await fetch(url, {
      method,
      headers,
      cache: 'no-store',
      body:
        options?.body !== undefined && method !== 'GET' && method !== 'HEAD'
          ? JSON.stringify(options.body)
          : undefined,
    });

    const text = await res.text();
    let data: unknown = {};
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      data = { raw: text };
    }

    if (!res.ok) {
      const errMsg =
        typeof data === 'object' && data && 'error' in data
          ? String((data as { error: string }).error)
          : 'Construction API error';
      return NextResponse.json({ error: errMsg, detail: data }, { status: res.status });
    }

    const taskHint = need && need !== 'super' ? (need.task as TaskId) : null;
    const masked = stripSensitiveForTask(data, taskHint, isSuper(session));

    if (method.toUpperCase() !== 'GET') {
      await logStaffActivity({
        staffId: session.staffId,
        staffName: session.name,
        staffEmail: session.email,
        action: `CONSTRUCTION_${method.toUpperCase()}`,
        task: taskHint || undefined,
        message: path,
        after: options?.body,
        ip,
        userAgent,
        success: true,
      });
    }

    return NextResponse.json(masked, { status: res.status });
  } catch (err) {
    console.error('Construction proxy error:', err);
    return NextResponse.json({ error: 'Failed to reach Construction API' }, { status: 502 });
  }
}

export async function proxyGet(
  request: NextRequest,
  path: string,
  searchParams?: URLSearchParams
) {
  return proxyRequest(request, 'GET', path, { searchParams });
}
