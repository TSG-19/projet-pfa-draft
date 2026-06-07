# 🎓 ENSIAS — Plateforme de Publications Scientifiques

Plateforme de gestion et de suivi des publications scientifiques (S2 / 1A)  
**Stack :** Next.js 14 · TypeScript · Prisma · PostgreSQL · JWT

---

## 📦 Logiciels à installer

| Outil | Version | Lien |
|-------|---------|------|
| Node.js | ≥ 18.x | https://nodejs.org |
| npm | ≥ 9.x | (inclus avec Node.js) |
| PostgreSQL | ≥ 15 | https://www.postgresql.org/download/ |
| Git | Récent | https://git-scm.com |
| Docker (optionnel) | Récent | https://www.docker.com |

---

## 🚀 Installation rapide (sans Docker)

### 1. Cloner et installer les dépendances

```bash
git clone <votre-repo>
cd ensias-publications
npm install
```

### 2. Configurer PostgreSQL

**Option A — PostgreSQL installé localement :**
```bash
# Se connecter à PostgreSQL
psql -U postgres

# Dans le shell psql, créer la base :
CREATE DATABASE ensias_publications;
\q
```

**Option B — Via Docker (juste la base de données) :**
```bash
docker run -d \
  --name ensias_db \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres123 \
  -e POSTGRES_DB=ensias_publications \
  -p 5432:5432 \
  postgres:16-alpine
```

### 3. Configurer les variables d'environnement

```bash
cp .env.example .env
```

Éditer `.env` :
```env
DATABASE_URL="postgresql://postgres:VOTRE_MOT_DE_PASSE@localhost:5432/ensias_publications"
JWT_SECRET="votre_secret_jwt_tres_long_ici"
```

> 💡 Générer un JWT_SECRET fort :
> ```bash
> node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
> ```

### 4. Initialiser la base de données

```bash
# Pousser le schéma Prisma vers la base
npm run db:push

# Générer le client Prisma
npm run db:generate

# (Optionnel) Remplir avec des données de démonstration
npm run db:seed
```

### 5. Lancer le serveur de développement

```bash
npm run dev
```

Ouvrir **http://localhost:3000**

---

## 🐳 Installation avec Docker Compose (tout-en-un)

```bash
# Copier les variables d'environnement
cp .env.example .env
# (éditer .env si nécessaire)

# Lancer tout
docker compose up -d

# Attendre que la DB soit prête, puis initialiser :
docker compose exec app npx prisma db push
docker compose exec app npm run db:seed
```

---

## 👤 Compte de démonstration

Après le seed (`npm run db:seed`) :

| Email | Mot de passe | Rôle |
|-------|-------------|------|
| admin@ensias.ma | admin123 | ADMIN |

---

## 📁 Structure du projet

```
ensias-publications/
├── app/
│   ├── api/
│   │   └── auth/
│   │       ├── login/route.ts      ← POST /api/auth/login
│   │       ├── register/route.ts   ← POST /api/auth/register
│   │       ├── logout/route.ts     ← POST /api/auth/logout
│   │       └── me/route.ts         ← GET  /api/auth/me
│   ├── login/page.tsx              ← Page de connexion
│   ├── register/page.tsx           ← Page d'inscription
│   ├── dashboard/page.tsx          ← Dashboard (protégé)
│   ├── layout.tsx                  ← Layout racine
│   └── globals.css                 ← Styles globaux
├── components/
│   └── LogoutButton.tsx            ← Bouton déconnexion
├── lib/
│   ├── auth.ts                     ← JWT + bcrypt utils
│   └── prisma.ts                   ← Client Prisma singleton
├── prisma/
│   ├── schema.prisma               ← Schéma BDD
│   └── seed.js                     ← Données de démo
├── middleware.ts                   ← Protection des routes
├── .env.example                    ← Variables à configurer
├── docker-compose.yml
└── Dockerfile
```

---

## 🔐 Fonctionnalités implémentées

- ✅ **Inscription** avec validation (nom, email, mot de passe)
- ✅ **Connexion** avec email/mot de passe
- ✅ **JWT HttpOnly** cookies (sécurisé, non accessible JS)
- ✅ **Middleware** de protection des routes
- ✅ **Déconnexion** avec suppression du cookie
- ✅ **Rôles** : USER / ADMIN / ENCADRANT
- ✅ **Dashboard** adapté au rôle de l'utilisateur

---

## 🛠️ Commandes utiles

```bash
npm run dev          # Démarrer en développement
npm run build        # Build de production
npm run db:push      # Appliquer le schéma à la BDD
npm run db:generate  # Régénérer le client Prisma
npm run db:studio    # Interface graphique Prisma Studio
npm run db:seed      # Remplir la BDD avec des données
```

---

## 🗺️ Prochaines étapes (extensions S2)

- [ ] CRUD complet des publications
- [ ] Workflow de statuts (Draft → Published)
- [ ] Gestion des reviewers
- [ ] Notifications email
- [ ] Export CSV/BibTeX
- [ ] Intégration ORCID/DOI
