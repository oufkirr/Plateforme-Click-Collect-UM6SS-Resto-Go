# UM6SS Resto & Go — Click & Collect Restaurant Universitaire

Plateforme web complète d'optimisation des flux et d'élimination des files d'attente pour restaurant universitaire (modélisation SI, base de données PostgreSQL/Supabase, interface étudiante, Kitchen Display System et scanner QR Code).

---

## 1. Contexte & Problématique (UM6SS)

Dans un campus hospitalo-universitaire tel que l'**UM6SS**, les étudiants (médecine, pharmacie, dentaire, sciences infirmières, ingénierie, internes/externes) disposent d'une pause méridienne courte (~60 minutes) entre la fin des enseignements ou stages cliniques (Hôpital Cheikh Khalifa / CHU) et la reprise à **13h30**.

Le fonctionnement physique traditionnel entraîne :
- **Files d'attente de 35 à 45 minutes** au pic de fréquentation (12h15 – 13h15).
- **Goulot d'étranglement en caisse** lié au choix sur place et au paiement physique.
- **Retards aux cours et stages de 13h30** ou repas sautés par manque de temps.
- **Absence de prévisibilité en cuisine**, générant ruptures de stock et gaspillage alimentaire.

---

## 2. Solution & Fonctionnalités

Le système découple le choix/paiement de la commande (en amont sur smartphone/PC) du retrait physique au guichet :

### Espace Étudiant
- **Menu du jour en direct :** Filtrage par catégorie (`plat`, `entree`, `dessert`, `boisson`), recherche et affichage des stocks.
- **Portefeuille virtuel (Wallet) :** Solde affiché en permanence, rechargement rapide (+5 €, +10 €, +20 €) et débit atomique.
- **Panier & Créneaux horaires régulés :** Choix d'un créneau horaire avec jauge d'occupation et verrouillage automatique si `current_bookings >= max_capacity`.
- **Pass Retrait QR Code :** Génération d'un QR Code unique (`qrcode.react`) et suivi du statut en temps réel (`pending` → `ready` → `completed`).

### Espace Cuisine & Admin
- **Kitchen Display System (KDS) :** Affichage en temps réel des commandes triées par créneau horaire avec transitions d'état rapides.
- **Scanner QR Code Caméra :** Lecture par caméra web (`html5-qrcode`) ou saisie manuelle pour valider la remise unique du plateau (`completed`).
- **Gestion de la carte (CRUD) :** Ajout/édition/suppression de plats, ajustement des stocks (`+`/`-`) et activation/désactivation ON/OFF.

---

## 3. Livrables du Module de Modélisation SI

- **Cahier des Charges & Modélisation complète (UML, MCD, MLD 3FN) :** [`docs/CAHIER_DES_CHARGES_MODELISATION_SI.md`](docs/CAHIER_DES_CHARGES_MODELISATION_SI.md)
- **Diagrammes UML & MCD (PNG) :** [`docs/diagrams/`](docs/diagrams/)
  - `01_use_case.png` — Diagramme de cas d'utilisation
  - `02_class_diagram.png` — Diagramme de classes UML
  - `03_sequence_order.png` — Séquence : précommande et transaction atomique
  - `04_sequence_kds.png` — Séquence : KDS et scan QR Code
  - `05_state_diagram.png` — Diagramme d'états-transitions d'une commande
  - `06_mcd_erd.png` — Modèle Conceptuel de Données (MCD / ERD)
- **Script SQL PostgreSQL / Supabase (MPD) :** [`supabase/schema.sql`](supabase/schema.sql) (6 tables normalisées, `CHECK`, `RLS`, triggers, procédures atomiques `place_order`, `validate_qr_scan`, `recharge_wallet`, vues KDS et seed).
- **Présentation PowerPoint UM6SS :** [`UM6SS_Resto_Click_and_Collect.pptx`](UM6SS_Resto_Click_and_Collect.pptx)

---

## 4. Stack Technique

- **Frontend :** Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS
- **État client (mode démo autonome) :** Zustand avec persistance locale
- **QR Code :** `qrcode.react` (génération SVG) & `html5-qrcode` (scan caméra)
- **Base de données & Auth cible :** Supabase (PostgreSQL, Auth, Row Level Security, RPC, Realtime)

---

## 5. Lancer le Projet en Local

```bash
npm install
npm run dev
```

Puis ouvrir `http://localhost:3000`.
