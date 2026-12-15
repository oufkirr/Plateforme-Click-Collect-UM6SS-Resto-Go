# Proposition de Sujet — Modélisation SI : Plateforme Click & Collect « UM6SS Resto & Go »

## 1. Intitulé du Projet
**UM6SS Resto & Go** — Conception et modélisation d’un Système d’Information **Click & Collect** pour l’optimisation des flux et l’élimination des files d’attente dans un restaurant universitaire.

---

## 2. Contexte & Problématique
Dans un campus hospitalo-universitaire tel que l’**UM6SS**, les étudiants (médecine, pharmacie, dentaire, sciences infirmières, ingénierie, internes et externes) disposent d’une pause méridienne très contrainte (**~60 minutes**) entre la fin des enseignements ou des stages cliniques (Hôpital Cheikh Khalifa / CHU) et la reprise des cours ou travaux pratiques à **13h30**.

Le fonctionnement physique traditionnel du restaurant universitaire engendre plusieurs blocages critiques :
- **Files d’attente de 35 à 45 minutes** au pic de fréquentation (12h15 – 13h15).
- **Goulot d’étranglement en caisse** dû au choix des plats sur place et aux paiements physiques (espèces / TPE).
- **Retards académiques et cliniques à 13h30**, ou repas sautés par manque de temps.
- **Absence de prévisibilité pour la cuisine**, provoquant des ruptures de stock imprévues et du gaspillage alimentaire sur les invendus.

---

## 3. Objectif & Solution Proposée
L’objectif est de modéliser et concevoir une plateforme web **Click & Collect** permettant de **découpler** le moment du choix/paiement du moment du retrait physique du plateau repas :

- **Précommande en ligne :** consultation du menu du jour et des disponibilités avant le passage au restaurant.
- **Régulation par créneaux horaires :** réservation d’une tranche horaire à capacité maximale bornée (`max_capacity`), avec blocage automatique dès saturation pour lisser l’affluence.
- **Paiement dématérialisé via Wallet virtuel :** portefeuille étudiant pré-alimenté avec débit instantané et contrôle strict du solde (zéro transaction au comptoir).
- **Retrait express par QR Code :** génération d’un QR Code unique scanné au guichet dédié en **~15 secondes**.
- **Tableau de bord Cuisine (KDS — Kitchen Display System) :** suivi en temps réel des commandes triées par créneau horaire pour préparer les plateaux à l’avance.

---

## 4. Acteurs & Périmètre Fonctionnel

### Espace Étudiant (`student`)
- Authentification et gestion du portefeuille virtuel (**Wallet** : consultation du solde et rechargement).
- Consultation du menu du jour par catégorie (`plat`, `entree`, `dessert`, `boisson`) et gestion du panier selon les stocks disponibles.
- Sélection obligatoire d’un créneau horaire disponible.
- Paiement atomique avec génération du **QR Code** de retrait et suivi de l’état de la commande en temps réel (`pending` → `ready` → `completed`).

### Espace Cuisine / Administrateur (`admin`)
- **Kitchen Display System (KDS) :** visualisation des commandes du jour triées par créneau horaire et mise à jour du statut de préparation.
- **Scanner QR Code :** lecture au guichet pour valider la remise unique de la commande et la passer à l’état `completed`.
- **Gestion du menu et des stocks :** ajout, modification, suppression de plats et activation/désactivation instantanée de la disponibilité.

---

## 5. Modélisation du Système d’Information (SI)
- **Modélisation UML :**
  - Diagramme de cas d’utilisation (acteurs `Étudiant` et `Personnel Cuisine / Admin`).
  - Diagramme de classes métier (`User`, `Meal`, `TimeSlot`, `Order`, `OrderItem`, `WalletTransaction` et énumérations associées).
  - Diagrammes de séquence des processus critiques (passage de commande avec verrouillage transactionnel, suivi KDS et validation QR Code).
  - Diagramme d’états-transitions du cycle de vie d’une commande.
- **Modélisation des Données (Merise / Relationnel 3FN) :**
  - Dictionnaire des données, Modèle Conceptuel de Données (MCD) et Modèle Logique de Données (MLD) normalisé en 3e Forme Normale.
  - Modèle Physique de Données (PostgreSQL / Supabase) intégrant contraintes d’intégrité (`CHECK`), politiques de sécurité (`RLS`) et atomicité transactionnelle (`SELECT ... FOR UPDATE`).

---

## 6. Stack Technique Envisagée
- **Frontend :** Next.js (App Router), TypeScript, Tailwind CSS
- **Gestion d’état & QR Code :** Zustand, `qrcode.react`, `html5-qrcode`
- **Backend & Base de données :** PostgreSQL / Supabase (Auth, RLS, RPC, Realtime)
