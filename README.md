# R6 Empire - Site Web & Application de Gestion

Bienvenue dans le dossier **R6 Empire**, une solution web complète conçue pour l'agence de design graphique, publicité et multimédia **R6 Empire**.

## 📁 Structure du Dossier

| Fichier | Rôle / Description |
|---|---|
| `index.html` | Page d'accueil principale (Accueil, Services modifiables, Tarifs dynamiques, Portfolio, Marketplace, Actualités, Contact). |
| `client.html` | Espace Client sécurisé : Dépôt de demandes, pièces jointes et suivi en temps réel via numéro de commande. |
| `admin.html` | Espace Administrateur (Sécurisé par mot de passe `r6admin`) : Gestion totale des services, tarifs, portfolio, actualités, équipe et commandes. |
| `membre.html` | Espace Membres / Application pour l'équipe (Sécurisé par code `r6membre`) : Permet aux graphistes et collaborateurs de consulter les briefs clients et de mettre à jour l'avancement des commandes. |
| `style.css` | Feuille de style CSS moderne, sombre et élégante aux couleurs de R6 Empire. |
| `script.js` | Logique JavaScript : synchronisation dynamique avec le `localStorage`. |

---

## 🔒 Sécurité & Accès

- **Site public** : Entièrement accessible via `index.html` (sans lien vers l'admin).
- **Espace Administrateur** : Accessible via `admin.html` (Mot de passe : `r6admin`).
- **Espace Membres** : Accessible via `membre.html` (Code : `r6membre`).
- **Espace Client** : Accessible via `client.html`.
