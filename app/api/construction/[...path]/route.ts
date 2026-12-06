import type { NextRequest } from 'next/server';
import { proxyConstruction } from '../_lib';

export const dynamic = 'force-dynamic';

type Ctx = { params: { path: string[] } };

export const GET = (req: NextRequest, { params }: Ctx) => proxyConstruction(req, params.path);
export const POST = (req: NextRequest, { params }: Ctx) => proxyConstruction(req, params.path);
export const PATCH = (req: NextRequest, { params }: Ctx) => proxyConstruction(req, params.path);
export const DELETE = (req: NextRequest, { params }: Ctx) => proxyConstruction(req, params.path);
