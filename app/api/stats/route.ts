// app/api/stats/route.ts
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

  if (user.role === 'USER') {
    const [total, pending, accepted, rejected] = await Promise.all([
      prisma.document.count({ where: { userId: user.userId } }),
      prisma.document.count({ where: { userId: user.userId, statut: 'PENDING' } }),
      prisma.document.count({ where: { userId: user.userId, statut: 'ACCEPTED' } }),
      prisma.document.count({ where: { userId: user.userId, statut: 'REJECTED' } }),
    ]);
    return NextResponse.json({ total, pending, accepted, rejected });
  }

  if (user.role === 'REVIEWER') {
    const [pending, reviewedToday, accepted, rejected] = await Promise.all([
      prisma.document.count({ where: { statut: 'PENDING' } }),
      prisma.document.count({ where: { statut: { in: ['ACCEPTED', 'REJECTED'] }, dateDeCreation: { gte: new Date(new Date().setHours(0,0,0,0)) } } }),
      prisma.document.count({ where: { statut: 'ACCEPTED' } }),
      prisma.document.count({ where: { statut: 'REJECTED' } }),
    ]);
    return NextResponse.json({ pending, reviewedToday, accepted, rejected });
  }

  if (user.role === 'ADMIN') {
    const [totalUsers, totalDocs, pendingDocs, totalCategories] = await Promise.all([
      prisma.user.count(),
      prisma.document.count(),
      prisma.document.count({ where: { statut: 'PENDING' } }),
      prisma.category.count(),
    ]);
    const usersByRole = await prisma.user.groupBy({ by: ['role'], _count: { role: true } });
    const docsByStatus = await prisma.document.groupBy({ by: ['statut'], _count: { statut: true } });
    return NextResponse.json({ totalUsers, totalDocs, pendingDocs, totalCategories, usersByRole, docsByStatus });
  }

  return NextResponse.json({});
}
