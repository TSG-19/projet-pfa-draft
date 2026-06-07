// app/dashboard/page.tsx
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyToken } from '@/lib/auth';
import LogoutButton from '@/components/LogoutButton';

export default function DashboardPage() {
  const cookieStore = cookies();
  const token = cookieStore.get('auth_token')?.value;
  const payload = token ? verifyToken(token) : null;

  if (!payload) redirect('/login');

  const initials = payload.nom
    .split(' ')
    .map((w: string) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const cards = [
    { icon: '📄', title: 'Publications', desc: 'Gérer et suivre vos articles soumis, en review, acceptés ou publiés.' },
    { icon: '🔄', title: 'Workflow', desc: 'Visualiser les transitions de statut : Draft → Submitted → Published.' },
    { icon: '📊', title: 'Tableau de bord', desc: 'KPIs, deadlines, retards et statistiques par type et statut.' },
    { icon: '🔍', title: 'Recherche', desc: 'Filtrer par statut, type, année, venue ou auteur.' },
    { icon: '📤', title: 'Export', desc: 'Exporter en CSV/Excel ou générer un audit log des changements.' },
    { icon: '👥', title: 'Utilisateurs', desc: 'Gérer auteurs, encadrants et administrateurs de la plateforme.', adminOnly: true },
  ];

  const visibleCards = cards.filter(c => !c.adminOnly || payload.role === 'ADMIN');

  return (
    <div className="dashboard-root">
      <header className="topbar">
        <div className="topbar-logo">
          <div className="logo-mark" style={{ width: 32, height: 32, fontSize: '0.8rem' }}>E</div>
          ENSIAS Publications
        </div>
        <div className="topbar-right">
          <div className="user-pill">
            <div className="avatar">{initials}</div>
            <span className="user-name">{payload.nom}</span>
            <span className={`role-badge role-${payload.role}`}>{payload.role}</span>
          </div>
          <LogoutButton />
        </div>
      </header>

      <main className="dashboard-body">
        <div className="welcome-section">
          <h1 className="welcome-title">
            Bonjour, <span>{payload.nom.split(' ')[0]}</span> 👋
          </h1>
          <p className="welcome-sub">
            Connecté en tant que <strong>{payload.email}</strong> — Rôle : {payload.role}
          </p>
        </div>

        <div className="cards-grid">
          {visibleCards.map(card => (
            <div key={card.title} className="dash-card">
              <div className="dash-card-icon">{card.icon}</div>
              <div className="dash-card-title">{card.title}</div>
              <p className="dash-card-desc">{card.desc}</p>
            </div>
          ))}
        </div>

        <div style={{ marginTop: '3rem', padding: '1.5rem', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)' }}>
          <p style={{ fontSize: '0.8rem', color: 'var(--text2)', lineHeight: 1.7 }}>
            🚀 <strong style={{ color: 'var(--text)' }}>Phase suivante :</strong> Ce dashboard sera connecté aux modules de gestion de publications, workflow de review, et génération de rapports définis dans la fiche projet S2.
          </p>
        </div>
      </main>
    </div>
  );
}
