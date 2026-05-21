# NexShop — Jakarta EE REST API + Next.js Frontend

## Architecture
```
nexshop/
├── backend/   → Jakarta EE REST API (Tomcat 10, JDK 17, MySQL)
└── frontend/  → Next.js 14 App Router (TypeScript, Tailwind CSS)
```

---

## Backend — nexshop-backend

### Stack
| Composant     | Version   |
|---------------|-----------|
| JDK           | 17        |
| Tomcat        | 10.x      |
| Jakarta EE    | 9.1       |
| MySQL         | 8.x       |
| Jackson JSON  | 2.16      |
| iText PDF     | 5.5.13    |
| Lombok        | 1.18.30   |

### Démarrage
1. Exécuter `backend/src/main/resources/init.sql` dans MySQL Workbench
2. Adapter `backend/src/main/resources/database.properties` si besoin
3. IntelliJ → Smart Tomcat :
   - Context Path : `/nexshop-backend`
   - Classes Directory : `target/classes`
   - Web App Dir : `src/main/webapp`
4. Lancer ▶

### API REST — Base URL : `http://localhost:8080/nexshop-backend/api`

| Méthode | Endpoint                            | Description                  |
|---------|-------------------------------------|------------------------------|
| POST    | /auth/login-client                  | Connexion client             |
| POST    | /auth/login-admin                   | Connexion admin              |
| POST    | /auth/register                      | Inscription client           |
| GET     | /produits                           | Liste produits (front)       |
| GET     | /produits?mode=all                  | Tous produits (admin)        |
| GET     | /produits?q=&cat=&pMin=&pMax=       | Recherche multicritère       |
| GET     | /produits/{id}                      | Détail produit               |
| POST    | /produits                           | Créer produit (admin)        |
| PUT     | /produits/{id}                      | Modifier produit (admin)     |
| DELETE  | /produits/{id}                      | Désactiver produit (admin)   |
| GET     | /categories                         | Liste catégories             |
| GET     | /commandes/panier (X-Client-Id)     | Panier du client             |
| POST    | /commandes/panier/ajouter           | Ajouter au panier            |
| PUT     | /commandes/lignes/{id}              | Modifier quantité ligne      |
| DELETE  | /commandes/lignes/{id}              | Supprimer ligne panier       |
| POST    | /commandes/passer                   | Passer la commande           |
| GET     | /commandes/client (X-Client-Id)     | Mes commandes                |
| GET     | /commandes/admin                    | Toutes commandes (admin)     |
| GET     | /commandes/stats                    | Stats dashboard              |
| GET     | /commandes/{id}                     | Détail commande              |
| GET     | /commandes/{id}/facture             | ⬇️ Télécharger PDF facture   |
| PUT     | /commandes/{id}/statut              | Changer statut (admin)       |
| PUT     | /commandes/{id}/note-admin          | Note interne admin           |
| GET     | /clients                            | Liste clients (admin)        |

### Headers d'authentification
```
X-Client-Id: {clientId}   ← pour les endpoints client
X-Admin-Id:  {adminId}    ← pour les endpoints admin
```

---

## Frontend — Next.js

### Stack
| Composant    | Version |
|--------------|---------|
| Next.js      | 14.2    |
| React        | 18      |
| TypeScript   | 5       |
| Tailwind CSS | 3.4     |
| Axios        | 1.6     |
| Lucide React | 0.383   |

### Installation et démarrage
```bash
cd frontend
npm install
npm run dev
# → http://localhost:3000
```

### Pages disponibles

#### Front-office (client)
| URL                          | Description                 |
|------------------------------|-----------------------------|
| /                            | Redirect → catalogue        |
| /shop/catalogue              | Catalogue + filtres         |
| /shop/catalogue/[id]         | Fiche produit détaillée     |
| /shop/panier                 | Panier + passage commande   |
| /shop/commandes              | Mes commandes + PDF         |
| /shop/commandes/[id]         | Suivi commande en temps réel|
| /auth/login-client           | Connexion client            |
| /auth/register               | Inscription                 |

#### Back-office (admin)
| URL                          | Description                 |
|------------------------------|-----------------------------|
| /auth/login-admin            | Connexion admin             |
| /admin/dashboard             | Tableau de bord + stats     |
| /admin/commandes             | Toutes commandes + filtres  |
| /admin/commandes/[id]        | Détail + changer statut     |
| /admin/produits              | CRUD produits               |
| /admin/clients               | Liste clients               |

---

## Comptes de test

### Admins
| Email                  | Mot de passe  |
|------------------------|---------------|
| admin@nexshop.ma       | admin123      |
| youssef@nexshop.ma     | youssef123    |

### Clients
| Email              | Mot de passe |
|--------------------|--------------|
| ahmed@email.com    | ahmed123     |
| fatima@email.com   | fatima123    |
| omar@email.com     | omar123      |

---

## Fonctionnalités clés

- **Deux sessions indépendantes** : client (localStorage clientId) / admin (localStorage adminId)
- **CORS configuré** : le backend accepte les requêtes de Next.js localhost:3000
- **PDF Facture réelle** : générée avec iText, téléchargement immédiat
- **Suivi commande live** : barre de progression + historique timestampé
- **Recherche multicritère** : nom, catégorie, prix min/max
- **Gestion stock** : alertes stock bas/rupture en dashboard admin
- **Flux livraison** : EN_ATTENTE → CONFIRMEE → EN_PREPARATION → EXPEDIEE → LIVREE

## Flux de livraison
```
Client passe commande
    ↓
EN_ATTENTE  ──Admin confirme──→  CONFIRMEE
    ↓                                ↓
ANNULEE                      EN_PREPARATION
                                     ↓
                               EXPEDIEE
                                     ↓
                                LIVREE ✅
```
