// app/admin/documents/page.tsx
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyToken } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import AdminShell from '../AdminShell';
import AdminDocsClient from './AdminDocsClient';

export default async function AdminDocumentsPage() {
  const cookieStore = cookies();
  const token = cookieStore.get('auth_token')?.value;

  const payload = token ? verifyToken(token) : null;

  if (!payload || payload.role !== 'ADMIN') {
    redirect('/login');
  }

  const [documents, categories] = await Promise.all([
    prisma.document.findMany({
      include: {
        user: {
          select: {
            nom: true,
            email: true,
          },
        },
        categorie: true,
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
  }));

  return (
    <AdminShell nom={payload.nom} role={payload.role}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Tous les documents</h1>
          <p className="page-sub">
            {documents.length} document{documents.length !== 1 ? 's' : ''} sur la plateforme
          </p>
        </div>
      </div>

      <AdminDocsClient
        initialDocuments={formattedDocuments}
        categories={categories}
      />
    </AdminShell>
  );
}