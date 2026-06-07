'use client';
import { useState } from 'react';

interface User { id: number; nom: string; email: string; role: string; _count: { documents: number }; }

const roleMap: Record<string, { cls: string; label: string }> = {
  ADMIN:    { cls: 'badge-admin',    label: 'Admin' },
  REVIEWER: { cls: 'badge-reviewer', label: 'Reviewer' },
  USER:     { cls: 'badge-user',     label: 'Doctorant' },
};

export default function UsersClient({ initialUsers, currentUserId }: { initialUsers: User[]; currentUserId: number }) {
  const [users, setUsers] = useState(initialUsers);
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [loading, setLoading] = useState<Record<number, boolean>>({});

  const filtered = users.filter(u => {
    const matchSearch = u.nom.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase());
    const matchRole = filterRole ? u.role === filterRole : true;
    return matchSearch && matchRole;
  });

  const handleRoleChange = async (id: number, role: string) => {
    setLoading(prev => ({ ...prev, [id]: true }));
    const res = await fetch(`/api/users/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role }) });
    if (res.ok) {
      const data = await res.json();
      setUsers(prev => prev.map(u => u.id === id ? { ...u, role: data.user.role } : u));
    }
    setLoading(prev => ({ ...prev, [id]: false }));
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Supprimer cet utilisateur et tous ses documents ?')) return;
    setLoading(prev => ({ ...prev, [id]: true }));
    const res = await fetch(`/api/users/${id}`, { method: 'DELETE' });
    if (res.ok) setUsers(prev => prev.filter(u => u.id !== id));
    setLoading(prev => ({ ...prev, [id]: false }));
  };

  return (
    <>
      <div className="card" style={{ padding: '14px 18px', marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <div className="search-bar" style={{ width: 260 }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input placeholder="Nom ou email…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select className="form-input" style={{ width: 160 }} value={filterRole} onChange={e => setFilterRole(e.target.value)}>
            <option value="">Tous les rôles</option>
            <option value="USER">Doctorant</option>
            <option value="REVIEWER">Reviewer</option>
            <option value="ADMIN">Admin</option>
          </select>
        </div>
      </div>

      <div className="table-card">
        <div className="table-header">
          <h3>Utilisateurs ({filtered.length})</h3>
        </div>
        {filtered.length === 0 ? (
          <div className="empty-state"><div className="empty-icon">👥</div><p>Aucun utilisateur trouvé.</p></div>
        ) : (
          <table>
            <thead>
              <tr><th>Nom</th><th>Email</th><th>Rôle</th><th>Documents</th><th>Changer rôle</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {filtered.map(user => {
                const r = roleMap[user.role] ?? { cls: 'badge-user', label: user.role };
                const isSelf = user.id === currentUserId;
                return (
                  <tr key={user.id}>
                    <td style={{ fontWeight: 600 }}>{user.nom} {isSelf && <span style={{ fontSize: 11, color: 'var(--muted)' }}>(vous)</span>}</td>
                    <td style={{ color: 'var(--muted)', fontSize: 13 }}>{user.email}</td>
                    <td><span className={`badge ${r.cls}`}>{r.label}</span></td>
                    <td style={{ textAlign: 'center' }}>{user._count.documents}</td>
                    <td>
                      {!isSelf && (
                        <select
                          className="form-input"
                          style={{ width: 130, padding: '5px 10px', fontSize: 12 }}
                          value={user.role}
                          onChange={e => handleRoleChange(user.id, e.target.value)}
                          disabled={loading[user.id]}
                        >
                          <option value="USER">Doctorant</option>
                          <option value="REVIEWER">Reviewer</option>
                          <option value="ADMIN">Admin</option>
                        </select>
                      )}
                    </td>
                    <td>
                      {!isSelf && (
                        <button className="btn-icon danger" title="Supprimer" onClick={() => handleDelete(user.id)} disabled={loading[user.id]}>
                          {loading[user.id] ? <div className="spinner spinner-dark" style={{ width: 12, height: 12 }} /> : (
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>
                          )}
                        </button>
                      )}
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
