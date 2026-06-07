// app/api/documents/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyToken } from '@/lib/auth';
import { z } from 'zod';

const createSchema = z.object({
  titre: z.string().min(3, 'Titre trop court'),
  fileUrl: z.string().min(1, 'URL du fichier requise'),
  categorieId: z.number().int().positive(),
});

function getUser(req: NextRequest) {
  const token = req.cookies.get('auth_token')?.value;
  return token ? verifyToken(token) : null;
}

export async function GET(req: NextRequest) {
  const user = getUser(req);
  if (!user) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const statut = searchParams.get('statut');
  const categorieId = searchParams.get('categorieId');
  const search = searchParams.get('search');

  const where: Record<string, unknown> = {};

  // USER voit seulement ses propres documents
  if (user.role === 'USER') where.userId = user.userId;

  if (statut) where.statut = statut;
  if (categorieId) where.categorieId = parseInt(categorieId);
  if (search) where.titre = { contains: search, mode: 'insensitive' };

  const documents = await prisma.document.findMany({
    where,
    include: {
      user: { select: { id: true, nom: true, email: true, role: true } },
      categorie: true,
      commentaires: {
        include: { user: { select: { id: true, nom: true } } },
        orderBy: { createdAt: 'desc' },
      },
    },
    orderBy: { dateDeCreation: 'desc' },
  });

  return NextResponse.json({ documents });
}

export async function POST(req: NextRequest) {
  const user = getUser(req);
  if (!user) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });

  const body = await req.json();
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });
  }

  const { titre, fileUrl, categorieId } = parsed.data;

  const document = await prisma.document.create({
    data: { titre, fileUrl, categorieId, userId: user.userId, statut: 'PENDING' },
    include: {
      user: { select: { id: true, nom: true, email: true } },
      categorie: true,
    },
  });

  return NextResponse.json({ document }, { status: 201 });
}
