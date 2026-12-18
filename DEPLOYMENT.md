# Guide de Déploiement & Cloud — R6 Empire

Ce guide vous explique pas à pas comment mettre en ligne votre site **R6 Empire** sur GitHub et Vercel, et comment configurer un stockage cloud gratuit (Supabase) pour vos données et images.

---

## 🚀 Étape 1 : Publier sur GitHub & Déployer sur Vercel

### 1. Pousser le code sur GitHub
Ouvrez votre terminal dans le dossier du projet et exécutez :

```bash
git init
git add .
git commit -m "Déploiement initial de R6 Empire"
```

Ensuite, créez un nouveau dépôt sur [GitHub](https://github.com/new) (nommez-le `r6-empire`), puis liez et poussez votre code :

```bash
git remote add origin https://github.com/votre-nom-utilisateur/r6-empire.git
git branch -M main
git push -u origin main
```

### 2. Déployer sur Vercel (Gratuit)
1. Rendez-vous sur [Vercel.com](https://vercel.com) et connectez-vous avec votre compte GitHub.
2. Cliquez sur **"Add New..." -> "Project"**.
3. Sélectionnez votre dépôt `r6-empire`.
4. Laissez les paramètres par défaut (Framework Preset : Other) et cliquez sur **Deploy**.
5. En moins de 30 secondes, Vercel vous fournira un lien public sécurisé (`https://r6-empire.vercel.app`).

---

## ☁️ Étape 2 : Mettre en place un Stockage Cloud Gratuit (Supabase)

Pour que les commandes, les modifications de tarifs et les images soient partagées entre tous les clients et administrateurs dans le cloud (au lieu du stockage local du navigateur), vous pouvez connecter **Supabase** (gratuit) :

1. Créez un compte gratuit sur [Supabase.com](https://supabase.com).
2. Créez un nouveau projet (ex: `r6-empire-db`).
3. Dans votre projet Supabase :
   - **Database (PostgreSQL)** : Créez une table `orders` pour stocker les demandes clients.
   - **Storage** : Créez un bucket public nommé `r6-uploads` pour stocker les logos, affiches et fichiers joints par les clients.
4. Récupérez vos clés API Supabase (`SUPABASE_URL` et `SUPABASE_ANON_KEY`) dans les paramètres du projet (*Project Settings > API*).
5. Intégrez le SDK Supabase JS dans vos scripts (`script.js`, `admin.html`, `client.html`) pour remplacer le `localStorage` par des appels cloud en temps réel.

---

## 🎨 Étape 3 : Gestion des Images Statiques

Pour les images de présentation, logos et portfolio de l'agence :
- Placez vos images dans un dossier `images/` à la racine de votre dossier `R6 Empire/`.
- Référencez-les dans vos fichiers HTML (ex: `<img src="images/logo.png" alt="Logo">`).
- Vercel les hébergera automatiquement et les servira de manière ultra-rapide via son CDN mondial.
