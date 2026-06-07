// app/api/users/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyToken } from '@/lib/auth';
import { z } from 'zod';

function getUser(req: NextRequest) {
  const token = req.cookies.get('auth_token')?.value;
  return token ? verifyToken(token) : null;
}

const updateSchema = z.object({
  role: z.enum(['USER', 'REVIEWER', 'ADMIN']).optional(),
  nom: z.string().min(2).optional(),
});

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const user = getUser(req);
  if (!user) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
  if (user.role !== 'ADMIN') return NextResponse.json({ error: 'Accès réservé aux admins' }, { status: 403 });

  const body = await req.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });

  const updated = await prisma.user.update({
    where: { id: parseInt(params.id) },
    data: parsed.data,
    select: { id: true, nom: true, email: true, role: true },
  });

  return NextResponse.json({ user: updated });
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const user = getUser(req);
  if (!user) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
  if (user.role !== 'ADMIN') return NextResponse.json({ error: 'Accès réservé aux admins' }, { status: 403 });

  const targetId = parseInt(params.id);
  if (targetId === user.userId) return NextResponse.json({ error: 'Impossible de se supprimer soi-même' }, { status: 400 });

  // Delete user's comments and documents first
  await prisma.comment.deleteMany({ where: { userId: targetId } });
  const docs = await prisma.document.findMany({ where: { userId: targetId }, select: { id: true } });
  for (const doc of docs) {
    await prisma.comment.deleteMany({ where: { documentId: doc.id } });
  }
  await prisma.document.deleteMany({ where: { userId: targetId } });
  await prisma.user.delete({ where: { id: targetId } });

  return NextResponse.json({ message: 'Utilisateur supprimé' });
}
