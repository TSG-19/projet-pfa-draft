'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';

interface NavItem { label: string; href: string; icon: React.ReactNode; }
interface Props { nom: string; role: string; navItems: NavItem[]; children: React.ReactNode; }

const LogoSVG = () => (
  <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
  </svg>
);

export default function DashboardShell({ nom, role, navItems, children }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const [search, setSearch] = useState('');

  const initials = nom.split(' ').map((w: string) => w[0]).join('').toUpperCase().slice(0, 2);
  const roleLabel: Record<string, string> = { ADMIN: 'Administrateur', REVIEWER: 'Reviewer', USER: 'Doctorant' };
  const today = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  };

  return (
    <div className="shell">
      {/* ── SIDEBAR ── */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-icon"><LogoSVG /></div>
          <div className="logo-name">Sci<span>Pub</span></div>
        </div>

        <div className="sidebar-section">
          <div className="sidebar-section-label">Navigation</div>
          {navItems.map(item => (
            <Link
              key={item.href}
              href={item.href}
              className={`nav-item ${pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href + '/')) ? 'active' : ''}`}
            >
              {item.icon}
              {item.label}
            </Link>
          ))}
        </div>

        <div className="sidebar-spacer" />

        <div className="sidebar-user">
          <div className="user-avatar-sm">{initials}</div>
          <div className="user-info">
            <div className="uname">{nom}</div>
            <div className="urole">{roleLabel[role] ?? role}</div>
          </div>
          <button className="logout-btn" title="Se déconnecter" onClick={handleLogout}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
          </button>
        </div>
      </aside>

      {/* ── MAIN ── */}
      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <div className="greeting">Bonjour, {nom.split(' ')[0]} 👋</div>
            <div className="tdate">{today}</div>
          </div>
          <div className="topbar-right">
            <div className="search-bar">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
              <input
                type="text"
                placeholder="Rechercher une publication…"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
            <button className="notif-btn" title="Notifications">
              <div className="notif-dot" />
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
              </svg>
            </button>
            <div className="profile-btn" title={nom}>{initials}</div>
          </div>
        </header>

        <div className="dash-body">{children}</div>
      </div>
    </div>
  );
}
