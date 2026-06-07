'use client';
import { useState } from 'react';

interface Category { id: number; nom: string; _count: { documents: number }; }

export default function CategoriesClient({ initialCategories }: { initialCategories: Category[] }) {
  const [cats, setCats] = useState(initialCategories);
  const [newName, setNewName] = useState('');
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) { setError('Nom requis'); return; }
    setCreating(true); setError('');
    const res = await fetch('/api/categories', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nom: newName.trim() }) });
    const data = await res.json();
    if (res.ok) { setCats(prev => [...prev, { ...data.category, _count: { documents: 0 } }]); setNewName(''); }
    else setError(data.error);
    setCreating(false);
  };

  return (
    <div style={{ maxWidth: 600 }}>
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-title">Ajouter une catégorie</div>
        {error && <div className="alert alert-error" style={{ marginBottom: 12 }}>⚠ {error}</div>}
        <form onSubmit={handleCreate} style={{ display: 'flex', gap: 10 }}>
          <input className="form-input" placeholder="Ex: Intelligence Artificielle" value={newName} onChange={e => setNewName(e.target.value)} style={{ flex: 1 }} />
          <button type="submit" className="btn btn-dark" disabled={creating}>
            {creating ? <><div className="spinner" /> Création…</> : '+ Ajouter'}
          </button>
        </form>
      </div>

      <div className="table-card">
        <div className="table-header"><h3>Catégories ({cats.length})</h3></div>
        {cats.length === 0 ? (
          <div className="empty-state"><div className="empty-icon">📁</div><p>Aucune catégorie créée.</p></div>
        ) : (
          <table>
            <thead><tr><th>#</th><th>Nom</th><th>Documents</th></tr></thead>
            <tbody>
              {cats.map(c => (
                <tr key={c.id}>
                  <td style={{ color: 'var(--muted)', fontSize: 13 }}>{c.id}</td>
                  <td style={{ fontWeight: 600 }}>📁 {c.nom}</td>
                  <td>{c._count.documents} document{c._count.documents !== 1 ? 's' : ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
