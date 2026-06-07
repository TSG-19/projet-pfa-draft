import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyToken } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import UserShell from '../UserShell';
import DocumentsClient from './DocumentsClient';

type AuthPayload = {
  id: number | string;
  nom: string;
  role: string;
};

export default async function UserDocumentsPage() {
  const cookieStore = cookies();
  const token = cookieStore.get('auth_token')?.value;

  const payload = token ? (verifyToken(token) as AuthPayload | null) : null;

  if (!payload || payload.role !== 'USER') {
    redirect('/login');
  }

  const userId = Number(payload.id);

  const [documents, categories] = await Promise.all([
    prisma.document.findMany({
      where: {
        userId: userId,
      },
      include: {
        categorie: true,
        commentaires: {
          include: {
            user: {
              select: {
                nom: true,
                role: true,
              },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
      orderBy: {
        dateDeCreation: 'desc',
      },
    }),

    prisma.category.findMany({
      orderBy: {
        nom: 'asc',
      },
    }),
  ]);

  const formattedDocuments = documents.map((doc) => ({
    ...doc,
    dateDeCreation: doc.dateDeCreation.toISOString(),
    commentaires: doc.commentaires.map((commentaire) => ({
      ...commentaire,
      createdAt: commentaire.createdAt.toISOString(),
    })),
  }));

  return (
    <UserShell nom={payload.nom} role={payload.role}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Mes documents</h1>
          <p className="page-sub">Gérez vos publications scientifiques</p>
        </div>

        <a href="/user/upload" className="btn btn-dark">
          + Nouveau document
        </a>
      </div>

      <DocumentsClient
        initialDocuments={formattedDocuments}
        categories={categories}
      />
    </UserShell>
  );
}