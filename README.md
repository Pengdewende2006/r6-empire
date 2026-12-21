# R6 Empire - Site Web & Application de Gestion

Solution web complète pour l'agence de design graphique **R6 Empire**, avec backend **Supabase** (authentification réelle, base de données et stockage privé des fichiers).

## 📁 Structure

| Fichier | Rôle |
|---|---|
| `index.html` + `script.js` | Site public : accueil, services, tarifs dynamiques, portfolio, marketplace, production (vraies commandes), actualités, avis clients, à propos, contact/WhatsApp. |
| `login.html` | Connexion sécurisée Supabase Auth (email + mot de passe haché côté serveur). Aucun mot de passe dans le code. Redirection selon le rôle : admin → `admin.html`, membre → `membre.html`, client → `client.html`. |
| `client.html` | Espace client : dépôt de demande avec fichier joint (stockage privé Supabase `r6-uploads`), suivi par référence + contact (RPC sécurisée), avis après livraison. |
| `admin.html` | Administration (rôle `admin` requis) : commandes, logo/couleurs, services, tarifs, portfolio, actualités, rôles des comptes, statistiques/CA, facture PDF. |
| `membre.html` | Espace membres (rôle `membre` ou `admin`) : briefs des commandes et mise à jour des statuts uniquement. |
| `config.js` | Configuration publique Supabase (URL + clé publishable/anon, protégée par les règles RLS). |
| `supabase/schema.sql` | À exécuter une fois dans le SQL Editor de Supabase : tables, RLS, RPC, bucket privé et données initiales éditables. |
| `style.css` | Design system sombre premium (glassmorphism), modes clair/sombre, animations au scroll. |

## 🔒 Sécurité

- **Aucun mot de passe en dur** : comptes créés dans Supabase (Authentication → Users), mots de passe hachés par Supabase, réinitialisation par email.
- **Rôles** : `profiles.role` = `admin` / `membre` / `client`. L'admin attribue les rôles dans `admin.html` (onglet Comptes & Rôles). Un membre ne peut pas ouvrir l'admin ni modifier tarifs/services ; un client ne voit que ses commandes.
- **RLS activée sur toutes les tables** : même avec la clé publique, l'API refuse les accès non autorisés. La clé `service_role` ne doit jamais être dans ce code.
- **Fichiers clients** : bucket privé `r6-uploads`, liens signés temporaires (1 h) réservés admin/membres.

## 🚀 Mise en route

1. Créez le projet sur [supabase.com](https://supabase.com) (plan gratuit).
2. Collez `supabase/schema.sql` dans **SQL Editor** et exécutez.
3. **Authentication → Users → Add user** : créez votre compte admin (email + mot de passe, confirmation activée).
4. Exécutez : `update public.profiles set role = 'admin' where email = 'votre-email';`
5. Mettez l'URL et la clé publishable dans `config.js` (déjà fait pour ce projet).
6. En local : `npx serve .` puis `http://localhost:3000`. En ligne : importez le dépôt GitHub dans Vercel.

## 💻 Utilisation

- Site public : `index.html`
- Connexion : `login.html` (URL directe, volontairement non liée depuis le site public)
- Espace client : `client.html`
- Admin : `admin.html` · Membres : `membre.html`
