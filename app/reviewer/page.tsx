import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { verifyToken } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import ReviewerShell from './ReviewerShell';

export default async function ReviewerDashboard() {
  const cookieStore = cookies();
  const token = cookieStore.get('auth_token')?.value;

  const payload = token ? verifyToken(token) : null;

  if (!payload || payload.role !== 'REVIEWER') {
    redirect('/login');
  }

  const [pending, accepted, rejected, recentPending] = await Promise.all([
    prisma.document.count({ where: { statut: 'PENDING' } }),
    prisma.document.count({ where: { statut: 'ACCEPTED' } }),
    prisma.document.count({ where: { statut: 'REJECTED' } }),
    prisma.document.findMany({
      where: { statut: 'PENDING' },
      include: {
        user: { select: { nom: true } },
        categorie: true,
      },
      orderBy: { dateDeCreation: 'asc' },
      take: 6,
    }),
  ]);

  return (
    <ReviewerShell nom={payload.nom} role={payload.role}>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">En attente</div>
          <div className="stat-value">{pending}</div>
          <div className="stat-change">À traiter</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Acceptés</div>
          <div className="stat-value">{accepted}</div>
          <div className="stat-change">Total plateforme</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Rejetés</div>
          <div className="stat-value">{rejected}</div>
          <div className="stat-change">Total plateforme</div>
        </div>
      </div>

      <div className="table-card">
        <div className="table-card-header">
          <h3>Documents en attente de review</h3>
          <a href="/reviewer/pending" className="btn-sm">
            Voir tout ({pending})
          </a>
        </div>

        {recentPending.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">✅</div>
            <p>Aucun document en attente !</p>
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Titre</th>
                <th>Auteur</th>
                <th>Catégorie</th>
                <th>Date soumission</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {recentPending.map((doc) => (
                <tr key={doc.id}>
                  <td>{doc.titre}</td>
                  <td>{doc.user.nom}</td>
                  <td>{doc.categorie.nom}</td>
                  <td>
                    {doc.dateDeCreation.toLocaleDateString('fr-FR', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </td>
                  <td>
                    <a href="/reviewer/pending" className="btn-sm">
                      Reviewer
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </ReviewerShell>
  );
}