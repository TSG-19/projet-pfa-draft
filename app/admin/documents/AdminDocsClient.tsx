'use client';
import { useState } from 'react';

interface Category { id: number; nom: string; }
interface Document {
  id: number; titre: string; fileUrl: string; statut: string; dateDeCreation: string;
  user: { nom: string; email: string }; categorie: Category;
}

const statusMap: Record<string, { cls: string; label: string }> = {
  PENDING:      { cls: 'badge-pending',  label: 'En attente' },
  UNDER_REVIEW: { cls: 'badge-review',   label: 'En révision' },
  ACCEPTED:     { cls: 'badge-accepted', label: 'Accepté' },
  REJECTED:     { cls: 'badge-rejected', label: 'Rejeté' },
  PUBLISHED:    { cls: 'badge-published', label: 'Publié' },
};

export default function AdminDocsClient({ initialDocuments, categories }: { initialDocuments: Document[]; categories: Category[] }) {
  const [docs, setDocs] = useState(initialDocuments);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterCat, setFilterCat] = useState('');
  const [loading, setLoading] = useState<Record<number, boolean>>({});

  const filtered = docs.filter(d => {
    const matchSearch = d.titre.toLowerCase().includes(search.toLowerCase()) || d.user.nom.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus ? d.statut === filterStatus : true;
    const matchCat = filterCat ? String(d.categorie.id) === filterCat : true;
    return matchSearch && matchStatus && matchCat;
  });

  const handleStatusChange = async (id: number, statut: string) => {
    setLoading(prev => ({ ...prev, [id]: true }));
    const res = await fetch(`/api/documents/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ statut }) });
    if (res.ok) setDocs(prev => prev.map(d => d.id === id ? { ...d, statut } : d));
    setLoading(prev => ({ ...prev, [id]: false }));
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Supprimer ce document ?')) return;
    setLoading(prev => ({ ...prev, [id]: true }));
    const res = await fetch(`/api/documents/${id}`, { method: 'DELETE' });
    if (res.ok) setDocs(prev => prev.filter(d => d.id !== id));
    setLoading(prev => ({ ...prev, [id]: false }));
  };

  return (
    <>
      <div className="card" style={{ padding: '14px 18px', marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <div className="search-bar" style={{ width: 260 }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input placeholder="Titre ou auteur…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select className="form-input" style={{ width: 160 }} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
            <option value="">Tous les statuts</option>
            {Object.entries(statusMap).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
          <select className="form-input" style={{ width: 160 }} value={filterCat} onChange={e => setFilterCat(e.target.value)}>
            <option value="">Toutes catégories</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.nom}</option>)}
          </select>
        </div>
      </div>

      <div className="table-card">
        <div className="table-header"><h3>Documents ({filtered.length})</h3></div>
        {filtered.length === 0 ? (
          <div className="empty-state"><div className="empty-icon">📄</div><p>Aucun document trouvé.</p></div>
        ) : (
          <table>
            <thead>
              <tr><th>Titre</th><th>Auteur</th><th>Catégorie</th><th>Date</th><th>Statut</th><th>Changer statut</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {filtered.map(doc => {
                const s = statusMap[doc.statut] ?? { cls: 'badge-pending', label: doc.statut };
                return (
                  <tr key={doc.id}>
                    <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontWeight: 500 }}>{doc.titre}</td>
                    <td style={{ fontSize: 13 }}>{doc.user.nom}</td>
                    <td style={{ fontSize: 13 }}>{doc.categorie.nom}</td>
                    <td style={{ fontSize: 13 }}>{new Date(doc.dateDeCreation).toLocaleDateString('fr-FR')}</td>
                    <td><span className={`badge ${s.cls}`}>{s.label}</span></td>
                    <td>
                      <select
                        className="form-input"
                        style={{ width: 140, padding: '5px 10px', fontSize: 12 }}
                        value={doc.statut}
                        onChange={e => handleStatusChange(doc.id, e.target.value)}
                        disabled={loading[doc.id]}
                      >
                        {Object.entries(statusMap).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                      </select>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer" className="btn-icon" title="Voir">
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                        </a>
                        <button className="btn-icon danger" title="Supprimer" onClick={() => handleDelete(doc.id)} disabled={loading[doc.id]}>
                          {loading[doc.id] ? <div className="spinner spinner-dark" style={{ width: 12, height: 12 }} /> : (
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
