'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface Category { id: number; nom: string; }

export default function UploadClient({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const [form, setForm] = useState({ titre: '', categorieId: '', fileUrl: '' });
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      setFile(f);
      // Simulate file URL (in production, upload to S3/Cloudinary first)
      setForm(prev => ({ ...prev, fileUrl: `/uploads/${f.name}` }));
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const f = e.dataTransfer.files[0];
    if (f && f.type === 'application/pdf') {
      setFile(f);
      setForm(prev => ({ ...prev, fileUrl: `/uploads/${f.name}` }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setSuccess('');
    if (!form.titre.trim()) { setError('Le titre est requis'); return; }
    if (!form.categorieId) { setError('Veuillez sélectionner une catégorie'); return; }
    if (!file) { setError('Veuillez sélectionner un fichier PDF'); return; }

    setLoading(true);
    try {
      const res = await fetch('/api/documents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ titre: form.titre, fileUrl: form.fileUrl, categorieId: parseInt(form.categorieId) }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }
      setSuccess('Document soumis avec succès !');
      setTimeout(() => router.push('/user/documents'), 1500);
    } catch { setError('Erreur réseau'); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ maxWidth: 580 }}>
      <div className="card">
        {error && <div className="alert alert-error" style={{ marginBottom: 16 }}>⚠ {error}</div>}
        {success && <div className="alert alert-success" style={{ marginBottom: 16 }}>✓ {success}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-field">
            <label className="form-label">Titre du document *</label>
            <input className="form-input" placeholder="Ex: Deep Learning for Medical Imaging" value={form.titre} onChange={e => setForm(p => ({ ...p, titre: e.target.value }))} />
          </div>

          <div className="form-field">
            <label className="form-label">Catégorie *</label>
            <select className="form-input" value={form.categorieId} onChange={e => setForm(p => ({ ...p, categorieId: e.target.value }))}>
              <option value="">Sélectionner une catégorie…</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.nom}</option>)}
            </select>
          </div>

          <div className="form-field">
            <label className="form-label">Fichier PDF *</label>
            <div
              className="file-upload"
              onDragOver={e => e.preventDefault()}
              onDrop={handleDrop}
              onClick={() => document.getElementById('file-input')?.click()}
            >
              <input id="file-input" type="file" accept=".pdf" onChange={handleFile} style={{ display: 'none' }} />
              <div className="file-upload-icon">{file ? '✅' : '📄'}</div>
              {file ? (
                <div className="file-upload-text">
                  <strong style={{ color: 'var(--text)' }}>{file.name}</strong>
                  <div style={{ fontSize: 12, marginTop: 4, color: 'var(--muted)' }}>{(file.size / 1024 / 1024).toFixed(2)} MB</div>
                </div>
              ) : (
                <div className="file-upload-text">
                  <strong>Cliquez pour choisir</strong> ou glissez-déposez votre PDF ici
                </div>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            <button type="submit" className="btn btn-dark" style={{ flex: 1, padding: '13px', fontSize: 15, justifyContent: 'center' }} disabled={loading}>
              {loading ? <><div className="spinner" /> Envoi en cours…</> : 'Soumettre le document'}
            </button>
            <a href="/user/documents" className="btn btn-outline" style={{ padding: '13px 20px' }}>Annuler</a>
          </div>
        </form>
      </div>
    </div>
  );
}
