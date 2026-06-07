'use client';
import { useState } from 'react';

interface Category { id: number; nom: string; }
interface Comment { id: number; content: string; createdAt: string; user: { nom: string; role: string }; }
interface Document {
  id: number; titre: string; fileUrl: string; statut: string;
  dateDeCreation: string; categorie: Category; commentaires: Comment[];
}

const statusMap: Record<string, { cls: string; label: string }> = {
  PENDING:      { cls: 'badge-pending',  label: 'En attente' },
  UNDER_REVIEW: { cls: 'badge-review',   label: 'En révision' },
  ACCEPTED:     { cls: 'badge-accepted', label: 'Accepté' },
  REJECTED:     { cls: 'badge-rejected', label: 'Rejeté' },
  PUBLISHED:    { cls: 'badge-published', label: 'Publié' },
};

export default function DocumentsClient({ initialDocuments, categories }: { initialDocuments: Document[]; categories: Category[] }) {
  const [docs, setDocs] = useState(initialDocuments);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterCat, setFilterCat] = useState('');
  const [expanded, setExpanded] = useState<number | null>(null);
  const [deleting, setDeleting] = useState<number | null>(null);

  const filtered = docs.filter(d => {
    const matchSearch = d.titre.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus ? d.statut === filterStatus : true;
    const matchCat = filterCat ? String(d.categorie.id) === filterCat : true;
    return matchSearch && matchStatus && matchCat;
  });

  const handleDelete = async (id: number) => {
    if (!confirm('Supprimer ce document ?')) return;
    setDeleting(id);
    const res = await fetch(`/api/documents/${id}`, { method: 'DELETE' });
    if (res.ok) setDocs(prev => prev.filter(d => d.id !== id));
    setDeleting(null);
  };

  return (
    <>
      {/* Filters */}
      <div className="card" style={{ marginBottom: 16, padding: '14px 18px' }}>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <div className="search-bar" style={{ width: 240, flex: '0 0 auto' }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input placeholder="Rechercher un titre…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select className="form-input" style={{ width: 160 }} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
            <option value="">Tous les statuts</option>
            {Object.entries(statusMap).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
          <select className="form-input" style={{ width: 160 }} value={filterCat} onChange={e => setFilterCat(e.target.value)}>
            <option value="">Toutes catégories</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.nom}</option>)}
          </select>
          {(search || filterStatus || filterCat) && (
            <button className="btn btn-outline btn-sm" onClick={() => { setSearch(''); setFilterStatus(''); setFilterCat(''); }}>Réinitialiser</button>
          )}
        </div>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="table-card"><div className="empty-state"><div className="empty-icon">📄</div><p>Aucun document trouvé.</p></div></div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {filtered.map(doc => {
            const s = statusMap[doc.statut] ?? { cls: 'badge-pending', label: doc.statut };
            const isOpen = expanded === doc.id;
            return (
              <div key={doc.id} className="card" style={{ marginBottom: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{doc.titre}</div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                      <span className={`badge ${s.cls}`}>{s.label}</span>
                      <span style={{ fontSize: 12, color: 'var(--muted)' }}>{doc.categorie.nom}</span>
                      <span style={{ fontSize: 12, color: 'var(--muted)' }}>{new Date(doc.dateDeCreation).toLocaleDateString('fr-FR')}</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                    {doc.commentaires.length > 0 && (
                      <button className="btn btn-outline btn-sm" onClick={() => setExpanded(isOpen ? null : doc.id)}>
                        💬 {doc.commentaires.length} avis
                      </button>
                    )}
                    <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer" className="btn-icon" title="Voir le fichier">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                    </a>
                    {doc.statut === 'PENDING' && (
                      <button className="btn-icon danger" title="Supprimer" onClick={() => handleDelete(doc.id)} disabled={deleting === doc.id}>
                        {deleting === doc.id ? <div className="spinner spinner-dark" /> : (
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>
                        )}
                      </button>
                    )}
                  </div>
                </div>
                {isOpen && doc.commentaires.length > 0 && (
                  <div style={{ marginTop: 14, paddingTop: 14, borderTop: '1px solid var(--border)' }}>
                    <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.5px', color: 'var(--muted)', marginBottom: 8 }}>Commentaires des reviewers</div>
                    {doc.commentaires.map(c => (
                      <div key={c.id} style={{ background: 'var(--bg)', borderRadius: 8, padding: '10px 14px', marginBottom: 8 }}>
                        <div style={{ fontSize: 13 }}>{c.content}</div>
                        <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 4 }}>{c.user.nom} · {new Date(c.createdAt).toLocaleDateString('fr-FR')}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
