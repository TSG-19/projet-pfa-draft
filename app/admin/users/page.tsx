// app/admin/users/page.tsx
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyToken } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import AdminShell from '../AdminShell';
import UsersClient from './UsersClient';

export default async function AdminUsersPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get('auth_token')?.value;
  const payload = token ? verifyToken(token) : null;
  if (!payload || payload.role !== 'ADMIN') redirect('/login');

  const users = await prisma.user.findMany({
    select: { id: true, nom: true, email: true, role: true, _count: { select: { documents: true } } },
    orderBy: { id: 'asc' },
  });

  return (
    <AdminShell nom={payload.nom} role={payload.role}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Gestion des utilisateurs</h1>
          <p className="page-sub">{users.length} utilisateur{users.length !== 1 ? 's' : ''} inscrits</p>
        </div>
      </div>
      <UsersClient initialUsers={users} currentUserId={payload.userId} />
    </AdminShell>
  );
}
