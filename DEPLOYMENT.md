# Déploiement — R6 Empire

## 1. Supabase (base + sécurité)
1. Projet gratuit créé sur [supabase.com](https://supabase.com).
2. **SQL Editor** : collez et exécutez `supabase/schema.sql` (tables, RLS, RPC, bucket privé, données initiales).
3. **Authentication → Users → Add user** : créez le compte administrateur.
4. SQL : `update public.profiles set role = 'admin' where email = 'votre-email-admin';`
5. Vérifiez `config.js` : URL du projet + clé publishable (jamais la clé `service_role`).

Les membres se créent de la même façon (Add user), puis l'admin leur attribue le rôle `membre` dans `admin.html` → « Comptes & Rôles ».

## 2. GitHub
```bash
git add .
git commit -m "R6 Empire avec Supabase"
git push origin main
```
Dépôt : https://github.com/Pengdewende2006/r6-empire

## 3. Vercel
1. [vercel.com](https://vercel.com) → **Add New → Project** → dépôt `r6-empire`.
2. **Deploy** (aucune variable requise : la config publique est dans `config.js`, protégée par la RLS).
3. Votre site : `https://r6-empire.vercel.app`, connexion sur `/login.html`.

Note : l'offre gratuite Supabase met le projet en pause après ~1 semaine d'inactivité — un clic dans le tableau de bord le réveille.
