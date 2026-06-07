// app/user/upload/page.tsx
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyToken } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import UserShell from '../UserShell';
import UploadClient from './UploadClient';

export default async function UploadPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get('auth_token')?.value;
  const payload = token ? verifyToken(token) : null;
  if (!payload || payload.role !== 'USER') redirect('/login');

  const categories = await prisma.category.findMany({ orderBy: { nom: 'asc' } });

  return (
    <UserShell nom={payload.nom} role={payload.role}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Soumettre un document</h1>
          <p className="page-sub">Remplissez le formulaire ci-dessous</p>
        </div>
      </div>
      <UploadClient categories={categories} />
    </UserShell>
  );
}
