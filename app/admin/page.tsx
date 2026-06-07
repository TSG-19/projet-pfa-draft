import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyToken } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import AdminShell from './AdminShell';

export default async function AdminDashboard() {
  const cookieStore = await cookies();
  const token = cookieStore.get('auth_token')?.value;
  const payload = token ? verifyToken(token) : null;
  if (!payload || payload.role !== 'ADMIN') redirect('/login');

  const [totalUsers, totalDocs, pendingDocs, recentDocs] = await Promise.all([
    prisma.user.count(),
    prisma.document.count(),
    prisma.document.count({ where: { statut: 'PENDING' } }),
    prisma.document.findMany({
      include: { user: { select: { nom: true } }, categorie: true },
      orderBy: { dateDeCreation: 'desc' },
      take: 6,
    }),
  ]);

  const statusMap: Record<string, { cls: string; label: string }> = {
    PENDING:      { cls: 'badge-pending',   label: 'En attente' },
    UNDER_REVIEW: { cls: 'badge-review',    label: 'En révision' },
    ACCEPTED:     { cls: 'badge-accepted',  label: 'Accepté' },
    REJECTED:     { cls: 'badge-rejected',  label: 'Rejeté' },
    PUBLISHED:    { cls: 'badge-published', label: 'Publié' },
  };

  return (
    <AdminShell nom={payload.nom} role={payload.role}>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Utilisateurs</div>
          <div className="stat-value">{totalUsers}</div>
          <div className="stat-change">Inscrits</div>
          <div className="stat-icon" style={{ background: '#e8f0f7' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
            </svg>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Documents</div>
          <div className="stat-value">{totalDocs}</div>
          <div className="stat-change">Total plateforme</div>
          <div className="stat-icon" style={{ background: '#d1e7dd' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0a3622" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>
            </svg>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">En attente</div>
          <div className="stat-value">{pendingDocs}</div>
          <div className="stat-change" style={{ color: 'var(--warning)' }}>Reviews pending</div>
          <div className="stat-icon" style={{ background: '#cfe2ff' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#084298" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
          </div>
        </div>
      </div>

      <div className="table-card">
        <div className="table-card-header">
          <h3>Documents récents</h3>
          <a href="/admin/documents" className="btn-sm">Voir tout</a>
        </div>
        <table>
          <thead>
            <tr><th>Titre</th><th>Auteur</th><th>Catégorie</th><th>Date</th><th>Statut</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {recentDocs.map(doc => {
              const s = statusMap[doc.statut] ?? { cls: 'badge-pending', label: doc.statut };
              return (
                <tr key={doc.id}>
                  <td style={{ maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{doc.titre}</td>
                  <td>{doc.user.nom}</td>
                  <td>{doc.categorie.nom}</td>
                  <td>{new Date(doc.dateDeCreation).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                  <td><span className={`badge ${s.cls}`}>{s.label}</span></td>
                  <td>
                    <div className="action-icons">
                      <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer" className="action-icon" title="Voir">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
                        </svg>
                      </a>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
