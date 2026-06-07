'use client';
// components/LogoutButton.tsx
import { useRouter } from 'next/navigation';

export default function LogoutButton() {
  const router = useRouter();

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  };

  return (
    <button className="btn-logout" onClick={handleLogout}>
      Déconnexion
    </button>
  );
}
