import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyToken } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import UserShell from './UserShell';

export default async function UserDashboard() {
  const cookieStore = await cookies();
  const token = cookieStore.get('auth_token')?.value;
  const payload = token ? verifyToken(token) : null;
  if (!payload || payload.role !== 'USER') redirect('/login');

  const [total, pending, accepted, rejected, recentDocs] = await Promise.all([
    prisma.document.count({ where: { userId: payload.userId } }),
    prisma.document.count({ where: { userId: payload.userId, statut: 'PENDING' } }),
    prisma.document.count({ where: { userId: payload.userId, statut: 'ACCEPTED' } }),
    prisma.document.count({ where: { userId: payload.userId, statut: 'REJECTED' } }),
    prisma.document.findMany({
      where: { userId: payload.userId },
      include: { categorie: true },
      orderBy: { dateDeCreation: 'desc' },
      take: 5,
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
    <UserShell nom={payload.nom} role={payload.role}>
      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Soumissions</div>
          <div className="stat-value">{total}</div>
          <div className="stat-change">Total</div>
          <div className="stat-icon" style={{ background: '#e8f0f7' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
            </svg>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">En attente</div>
          <div className="stat-value">{pending}</div>
          <div className="stat-change" style={{ color: 'var(--warning)' }}>En cours</div>
          <div className="stat-icon" style={{ background: '#cfe2ff' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#084298" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Acceptés</div>
          <div className="stat-value">{accepted}</div>
          <div className="stat-change">Documents validés</div>
          <div className="stat-icon" style={{ background: '#d1e7dd' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0a3622" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Rejetés</div>
          <div className="stat-value">{rejected}</div>
          <div className="stat-change" style={{ color: 'var(--danger)' }}>Voir détails</div>
          <div className="stat-icon" style={{ background: '#f8d7da' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#842029" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </div>
        </div>
      </div>

      {/* Recent documents table */}
      <div className="table-card">
        <div className="table-card-header">
          <h3>Mes publications récentes</h3>
          <a href="/user/upload" className="btn-sm">+ Nouvelle soumission</a>
        </div>
        {recentDocs.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📄</div>
            <p>Aucun document soumis pour le moment.</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Titre</th>
                <th>Catégorie</th>
                <th>Date soumission</th>
                <th>Statut</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {recentDocs.map(doc => {
                const s = statusMap[doc.statut] ?? { cls: 'badge-pending', label: doc.statut };
                return (
                  <tr key={doc.id}>
                    <td style={{ maxWidth: 280, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {doc.titre}
                    </td>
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
                        <a href="/user/documents" className="action-icon" title="Mes documents">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>
                          </svg>
                        </a>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </UserShell>
  );
}
