# UM6SS Resto & Go

Plateforme web **Click & Collect** pour optimiser la pause déjeuner au restaurant universitaire de l'**UM6SS Rabat** (*Université Mohammed VI des Sciences et de la Santé - École Supérieure Mohammed VI d'Ingénieurs en Sciences de la Santé, ESM6ISS*).

> Ce projet ne se limite pas au module de modélisation des SI. Il s'agit avant tout d'un projet concret visant à renforcer nos compétences en conception de systèmes d'information, bases de données, cybersécurité, développement web, serveurs et hébergement.

## Problématique et solution

Aux heures de pointe (12h15 - 13h15), le choix du plateau, le paiement et la remise se font tous au même moment au comptoir, ce qui génère de longues files d'attente et des retards à la reprise de 13h30.

**UM6SS Resto & Go** sépare ces étapes :
- **Côté étudiant** : consultation du menu et des stocks, panier, réservation d'un créneau horaire, paiement à l'avance via un portefeuille virtuel (Wallet), QR code unique et suivi en direct.
- **Côté cuisine / administration** : écran cuisine temps réel (KDS) trié par créneau, validation rapide au comptoir par scan caméra du QR code (+ saisie manuelle de secours), gestion des plats et des stocks.

## Organisation du projet (8 chapitres)

1. Cadrage, enquête terrain et Cahier des Charges
2. Modélisation SI (UML & Merise : cas d'utilisation, classes, séquences, états, MCD, dictionnaire des données, MLD en 3FN)
3. Base de données et logique transactionnelle (`place_order`, `validate_qr_scan`, journal Wallet)
4. Sécurité, authentification et Backend API
5. Espace Étudiant (Click & Collect)
6. Espace Cuisine et Administration (KDS, scanner QR, menu et stocks)
7. Serveurs, hébergement, sauvegardes et tests (concurrence, sécurité, responsive)
8. Bilan, évolutions v2 et soutenance

## Sécurité, serveurs et hébergement

- **Architecture envisagée** : serveur web/API (Vercel ou VPS Linux derrière Nginx en HTTPS/TLS), base PostgreSQL managée (Supabase), authentification et temps réel (WebSocket), stockage séparé pour les images, environnements séparés (`développement / test / production`).
- **Mesures de sécurité** : HTTPS/TLS obligatoire, cookies de session sécurisés (`HttpOnly`, `Secure`, `SameSite`), contrôle d'accès serveur (middleware RBAC), isolation des données par ligne (RLS), protection anti-SQLi / XSS / clickjacking, CORS strict, rate limiting, recalcul des totaux côté serveur, verrouillage transactionnel (`SELECT FOR UPDATE`), jeton QR aléatoire (>= 16 octets) à usage unique et secrets (`service_role`) stockés uniquement côté serveur.
- **Continuité** : sauvegardes automatiques avec test de restauration, suivi simple uptime/erreurs et retour arrière possible en cas d'incident.

## Choix techniques envisagés

- **Architecture retenue pour le Cahier des Charges v1.0 et les diagrammes** : Next.js 14+ (App Router), TypeScript, Tailwind CSS, React Context, `qrcode.react`, `html5-qrcode`, Supabase (PostgreSQL, Auth, RLS, Realtime, Storage).
- **Alternative évoquée en réunion (18/12)** : Python / Django + MySQL / MariaDB (choix définitif à confirmer en équipe).

## Équipe et encadrement

Projet réalisé en groupe par **8 étudiants** de l'UM6SS Rabat (ESM6ISS), sous la supervision d'**un encadrant académique** :

- Oufkir
- Doha
- Yasmen
- Sabrine
- Safae
- Insaf
- Kaouthar
- Arij

## État actuel

- Cahier des Charges v1.0 rédigé (avec 6 diagrammes UML/MCD en annexe).
- En cours : validation du cadrage, dictionnaire des données, MLD 3FN, durcissement SQL/sécurité et mise en place des modules.
