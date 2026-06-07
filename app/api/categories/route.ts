// app/api/categories/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyToken } from '@/lib/auth';
import { z } from 'zod';

function getUser(req: NextRequest) {
  const token = req.cookies.get('auth_token')?.value;
  return token ? verifyToken(token) : null;
}

export async function GET(req: NextRequest) {
  const user = getUser(req);
  if (!user) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });

  const categories = await prisma.category.findMany({
    include: { _count: { select: { documents: true } } },
    orderBy: { nom: 'asc' },
  });

  return NextResponse.json({ categories });
}

const createSchema = z.object({ nom: z.string().min(2) });

export async function POST(req: NextRequest) {
  const user = getUser(req);
  if (!user) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
  if (user.role !== 'ADMIN') return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });

  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });

  const category = await prisma.category.create({ data: { nom: parsed.data.nom } });
  return NextResponse.json({ category }, { status: 201 });
}
