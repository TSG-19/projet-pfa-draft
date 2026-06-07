import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';

export default async function Home() {
  const cookieStore = await cookies();
  const token = cookieStore.get('auth_token')?.value;
  const payload = token ? verifyToken(token) : null;

  if (!payload) redirect('/login');

  if (payload.role === 'ADMIN') redirect('/admin');
  if (payload.role === 'REVIEWER') redirect('/reviewer');
  redirect('/user');
}
