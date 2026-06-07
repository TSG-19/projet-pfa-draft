import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyToken } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import ReviewerShell from '../ReviewerShell';
import PendingClient from './PendingClient';

export default async function PendingReviewsPage() {
  const cookieStore = cookies();
  const token = cookieStore.get('auth_token')?.value;

  const payload = token ? verifyToken(token) : null;

  if (!payload || payload.role !== 'REVIEWER') {
    redirect('/login');
  }

  const documents = await prisma.document.findMany({
    where: {
      statut: 'PENDING',
    },
    include: {
      user: {
        select: {
          id: true,
          nom: true,
          email: true,
        },
      },
      categorie: true,
      commentaires: {
        include: {
          user: {
            select: {
              nom: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      },
    },
    orderBy: {
      dateDeCreation: 'asc',
    },
  });

  const formattedDocuments = documents.map((doc) => ({
    ...doc,
    dateDeCreation: doc.dateDeCreation.toISOString(),
    commentaires: doc.commentaires.map((commentaire) => ({
      ...commentaire,
      createdAt: commentaire.createdAt.toISOString(),
    })),
  }));

  return (
    <ReviewerShell nom={payload.nom} role={payload.role}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Pending Reviews</h1>
          <p className="page-sub">
            {documents.length} document{documents.length !== 1 ? 's' : ''} en attente
          </p>
        </div>
      </div>

      <PendingClient initialDocuments={formattedDocuments} />
    </ReviewerShell>
  );
}