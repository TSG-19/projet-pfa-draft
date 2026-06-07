// app/api/documents/[id]/comments/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyToken } from '@/lib/auth';
import { z } from 'zod';

function getUser(req: NextRequest) {
  const token = req.cookies.get('auth_token')?.value;
  return token ? verifyToken(token) : null;
}

const commentSchema = z.object({
  content: z.string().min(1, 'Commentaire vide').max(1000),
});

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const user = getUser(req);
  if (!user) return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
  if (user.role === 'USER') return NextResponse.json({ error: 'Seuls les reviewers peuvent commenter' }, { status: 403 });

  const body = await req.json();
  const parsed = commentSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.errors[0].message }, { status: 400 });

  const comment = await prisma.comment.create({
    data: { content: parsed.data.content, userId: user.userId, documentId: parseInt(params.id) },
    include: { user: { select: { id: true, nom: true, role: true } } },
  });

  return NextResponse.json({ comment }, { status: 201 });
}
