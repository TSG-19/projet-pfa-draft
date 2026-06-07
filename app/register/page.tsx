'use client';
import { useState, ChangeEvent, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface FormState { nom: string; email: string; motDePasse: string; confirm: string; role: string; }

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState<FormState>({ nom: '', email: '', motDePasse: '', confirm: '', role: 'USER' });
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (field: keyof FormState) => (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm(prev => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    if (form.motDePasse.length < 8) { setError('Le mot de passe doit contenir au moins 8 caractères.'); return; }
    if (form.motDePasse !== form.confirm) { setError('Les mots de passe ne correspondent pas.'); return; }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nom: form.nom, email: form.email, motDePasse: form.motDePasse, role: form.role }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || 'Erreur lors de la création du compte.'); return; }
      window.location.href = '/user';
    } catch { setError('Erreur réseau.'); }
    finally { setLoading(false); }
  };

  const EyeIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
    </svg>
  );
  const EyeOffIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
      <line x1="1" y1="1" x2="23" y2="23"/>
    </svg>
  );

  const roleLabels: Record<string, string> = { USER: 'Doctorant / Étudiant', REVIEWER: 'Encadrant / Reviewer', ADMIN: 'Administrateur' };

  return (
    <div className="auth-root">
      <div className="auth-card">
        <div className="logo">
          <div className="logo-icon">
            <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
            </svg>
          </div>
          <div className="logo-name">Sci<span>Pub</span></div>
        </div>

        <h1 className="auth-title">Créer un compte</h1>
        <p className="auth-subtitle">Rejoignez la plateforme de publications scientifiques</p>

        {error && <div className="alert alert-error">⚠ {error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Nom complet</label>
            <div className="input-wrap">
              <input type="text" placeholder="Mohammed Alami" value={form.nom} onChange={set('nom')} required autoComplete="name" />
            </div>
          </div>

          <div className="form-group">
            <label>Email</label>
            <div className="input-wrap">
              <input type="email" placeholder="votre@email.com" value={form.email} onChange={set('email')} required autoComplete="email" />
            </div>
          </div>

          <div className="form-group">
            <label>Rôle</label>
            <div className="input-wrap">
              <select title="Sélectionnez votre rôle" value={form.role} onChange={set('role')}>
                {Object.entries(roleLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Mot de passe</label>
            <div className="input-wrap">
              <input type={showPwd ? 'text' : 'password'} placeholder="Min. 8 caractères" value={form.motDePasse} onChange={set('motDePasse')} required autoComplete="new-password" style={{ paddingRight: 44 }} />
              <button type="button" className="pwd-toggle" onClick={() => setShowPwd(!showPwd)}>
                {showPwd ? <EyeOffIcon /> : <EyeIcon />}
              </button>
            </div>
          </div>

          <div className="form-group">
            <label>Confirmer le mot de passe</label>
            <div className="input-wrap">
              <input type={showConfirm ? 'text' : 'password'} placeholder="••••••••" value={form.confirm} onChange={set('confirm')} required autoComplete="new-password" style={{ paddingRight: 44 }} />
              <button type="button" className="pwd-toggle" onClick={() => setShowConfirm(!showConfirm)}>
                {showConfirm ? <EyeOffIcon /> : <EyeIcon />}
              </button>
            </div>
          </div>

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? <><span className="spinner" /> Création…</> : "S'inscrire"}
          </button>
        </form>

        <div className="auth-links">
          Déjà un compte ? <Link href="/login">Se connecter</Link>
        </div>
      </div>
    </div>
  );
}
