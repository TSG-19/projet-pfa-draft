// app/api/users/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyToken } from '@/lib/auth';

function getUser(req: NextRequest) {
  const token = req.cookies.get('auth_token')?.value;
  return token ? verifyToken(token) : null;
}

export async function GET(req: NextRequest) {
  const user = getUser(req);
  if (!user) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
  if (user.role !== 'ADMIN') return NextResponse.json({ error: 'Accès réservé aux admins' }, { status: 403 });

  const users = await prisma.user.findMany({
    select: {
      id: true, nom: true, email: true, role: true,
      _count: { select: { documents: true } },
    },
    orderBy: { id: 'asc' },
  });

  return NextResponse.json({ users });
}
