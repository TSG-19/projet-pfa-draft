'use client';
import { useState } from 'react';

interface Document {
  id: number; titre: string; fileUrl: string; statut: string;
  dateDeCreation: string;
  user: { id: number; nom: string; email: string };
  categorie: { id: number; nom: string };
  commentaires: { id: number; content: string; createdAt: string; user: { nom: string } }[];
}

export default function PendingClient({ initialDocuments }: { initialDocuments: Document[] }) {
  const [docs, setDocs] = useState(initialDocuments);
  const [comments, setComments] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState<Record<number, string>>({});
  const [expanded, setExpanded] = useState<number | null>(null);

  const handleDecision = async (id: number, statut: 'ACCEPTED' | 'REJECTED') => {
    const comment = comments[id]?.trim();
    setLoading(prev => ({ ...prev, [id]: statut }));
    try {
      await fetch(`/api/documents/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ statut }),
      });
      if (comment) {
        await fetch(`/api/documents/${id}/comments`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ content: comment }),
        });
      }
      setDocs(prev => prev.filter(d => d.id !== id));
    } catch (e) { console.error(e); }
    finally { setLoading(prev => ({ ...prev, [id]: '' })); }
  };

  if (docs.length === 0) {
    return (
      <div className="table-card">
        <div className="empty-state"><div className="empty-icon">✅</div><p>Tous les documents ont été traités. Bravo !</p></div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {docs.map(doc => {
        const isOpen = expanded === doc.id;
        const isLoading = (s: string) => loading[doc.id] === s;
        return (
          <div key={doc.id} className="card" style={{ marginBottom: 0 }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 6 }}>{doc.titre}</div>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', fontSize: 13, color: 'var(--muted)' }}>
                  <span>👤 {doc.user.nom}</span>
                  <span>📁 {doc.categorie.nom}</span>
                  <span>📅 {new Date(doc.dateDeCreation).toLocaleDateString('fr-FR')}</span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm">
                  👁 Voir PDF
                </a>
                <button className="btn btn-outline btn-sm" onClick={() => setExpanded(isOpen ? null : doc.id)}>
                  {isOpen ? 'Masquer' : 'Décision ▾'}
                </button>
              </div>
            </div>

            {/* Decision panel */}
            {isOpen && (
              <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
                <div className="form-field">
                  <label className="form-label">Commentaire au doctorant (optionnel)</label>
                  <textarea
                    className="form-input"
                    placeholder="Votre retour sur ce document…"
                    value={comments[doc.id] ?? ''}
                    onChange={e => setComments(prev => ({ ...prev, [doc.id]: e.target.value }))}
                    style={{ minHeight: 80 }}
                  />
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button
                    className="btn btn-success"
                    style={{ flex: 1, justifyContent: 'center' }}
                    disabled={!!loading[doc.id]}
                    onClick={() => handleDecision(doc.id, 'ACCEPTED')}
                  >
                    {isLoading('ACCEPTED') ? <><div className="spinner" /> Validation…</> : '✓ Accepter'}
                  </button>
                  <button
                    className="btn btn-danger"
                    style={{ flex: 1, justifyContent: 'center' }}
                    disabled={!!loading[doc.id]}
                    onClick={() => handleDecision(doc.id, 'REJECTED')}
                  >
                    {isLoading('REJECTED') ? <><div className="spinner" /> Rejet…</> : '✕ Rejeter'}
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
