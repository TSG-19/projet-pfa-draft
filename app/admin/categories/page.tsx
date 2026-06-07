// app/admin/categories/page.tsx
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyToken } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import AdminShell from '../AdminShell';
import CategoriesClient from './CategoriesClient';

export default async function AdminCategoriesPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get('auth_token')?.value;
  const payload = token ? verifyToken(token) : null;
  if (!payload || payload.role !== 'ADMIN') redirect('/login');

  const categories = await prisma.category.findMany({
    include: { _count: { select: { documents: true } } },
    orderBy: { nom: 'asc' },
  });

  return (
    <AdminShell nom={payload.nom} role={payload.role}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Catégories</h1>
          <p className="page-sub">Gérer les catégories de documents</p>
        </div>
      </div>
      <CategoriesClient initialCategories={categories} />
    </AdminShell>
  );
}
