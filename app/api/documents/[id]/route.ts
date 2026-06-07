// app/api/documents/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyToken } from '@/lib/auth';
import { z } from 'zod';

function getUser(req: NextRequest) {
  const token = req.cookies.get('auth_token')?.value;
  return token ? verifyToken(token) : null;
}

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const user = getUser(req);
  if (!user) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });

  const document = await prisma.document.findUnique({
    where: { id: parseInt(params.id) },
    include: {
      user: { select: { id: true, nom: true, email: true, role: true } },
      categorie: true,
      commentaires: {
        include: { user: { select: { id: true, nom: true, role: true } } },
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  if (!document) return NextResponse.json({ error: 'Document introuvable' }, { status: 404 });
  if (user.role === 'USER' && document.userId !== user.userId)
    return NextResponse.json({ error: 'Accès interdit' }, { status: 403 });

  return NextResponse.json({ document });
}

const updateSchema = z.object({
  titre: z.string().min(3).optional(),
  statut: z.enum(['PENDING', 'UNDER_REVIEW', 'ACCEPTED', 'REJECTED', 'PUBLISHED']).optional(),
  fileUrl: z.string().optional(),
  categorieId: z.number().int().positive().optional(),
});

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const user = getUser(req);
  if (!user) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });

  const document = await prisma.document.findUnique({ where: { id: parseInt(params.id) } });
  if (!document) return NextResponse.json({ error: 'Document introuvable' }, { status: 404 });

  // USER can only edit own docs if still PENDING
  if (user.role === 'USER') {
    if (document.userId !== user.userId) return NextResponse.json({ error: 'Accès interdit' }, { status: 403 });
    if (document.statut !== 'PENDING') return NextResponse.json({ error: 'Impossible de modifier un document soumis' }, { status: 403 });
  }

  const body = await req.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });

  // Only REVIEWER/ADMIN can change statut
  if (parsed.data.statut && user.role === 'USER') {
    return NextResponse.json({ error: 'Non autorisé à changer le statut' }, { status: 403 });
  }

  const updated = await prisma.document.update({
    where: { id: parseInt(params.id) },
    data: parsed.data,
    include: { user: { select: { id: true, nom: true } }, categorie: true },
  });

  return NextResponse.json({ document: updated });
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const user = getUser(req);
  if (!user) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });

  const document = await prisma.document.findUnique({ where: { id: parseInt(params.id) } });
  if (!document) return NextResponse.json({ error: 'Document introuvable' }, { status: 404 });

  if (user.role === 'USER' && document.userId !== user.userId)
    return NextResponse.json({ error: 'Accès interdit' }, { status: 403 });
  if (user.role === 'REVIEWER')
    return NextResponse.json({ error: 'Reviewers ne peuvent pas supprimer' }, { status: 403 });

  // Delete comments first
  await prisma.comment.deleteMany({ where: { documentId: document.id } });
  await prisma.document.delete({ where: { id: document.id } });

  return NextResponse.json({ message: 'Document supprimé' });
}
