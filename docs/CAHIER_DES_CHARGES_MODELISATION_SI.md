# Dossier de Modélisation SI & Cahier des Charges
## Plateforme « UM6SS Resto & Go » (Click & Collect — Restaurant Universitaire)

---

## 1. Fiche Signalétique du Projet

| Élément | Description |
| :--- | :--- |
| **Intitulé du projet** | **UM6SS Resto & Go** *(implémenté sous l'interface prototype « CROUS & Go »)* |
| **Module académique** | Modélisation des Systèmes d'Information (SI) |
| **Contexte cible** | Restaurant Universitaire de l'Université Mohammed VI des Sciences de la Santé (UM6SS) |
| **Nature du système** | Application Web Full-Stack de précommande **Click & Collect**, paiement par **Wallet virtuel**, régulation par **créneaux horaires**, affichage cuisine **KDS** et retrait par **QR Code** |
| **Stack technique** | Next.js 14 (App Router), TypeScript, Tailwind CSS, Zustand, `qrcode.react`, `html5-qrcode`, PostgreSQL / Supabase (Auth, RLS, RPC, Realtime) |

---

## 2. Contexte et Analyse Détaillée de la Problématique

### 2.1 Contexte général
Dans un campus hospitalo-universitaire tel que l'UM6SS, les étudiants (médecine, pharmacie, médecine dentaire, sciences infirmières, ingénierie biomédicale, santé publique) et les internes/externes disposent d'une fenêtre méridienne très contrainte — généralement **60 minutes** entre la fin des enseignements ou des stages hospitaliers (Hôpital Cheikh Khalifa / CHU) et la reprise des cours ou travaux pratiques à 13h30.

### 2.2 Constat et dysfonctionnements de l'existant
L'organisation traditionnelle du restaurant universitaire repose sur un parcours séquentiel entièrement physique au moment du pic d'affluence (**12h15 – 13h15**) :

1. **Engorgement aux points de vente :** Tous les usagers convergent au même instant, générant des files d'attente de **35 à 45 minutes**.
2. **Ralentissement en caisse :** Le choix du menu devant le présentoir, le paiement en espèces (rendu de monnaie) et les transactions par terminal de paiement électronique (TPE) créent un goulot d'étranglement (~40 secondes par passage).
3. **Retards et désorganisation académique :** Une part importante des étudiants arrive en retard en cours ou en stage clinique à 13h30, ou renonce purement à déjeuner.
4. **Absence de visibilité pour la brigade de cuisine :** L'équipe de restauration subit la vague d'affluence sans prévision exacte des quantités commandées par tranche horaire, entraînant ruptures de plats populaires et gaspillage alimentaire sur les invendus.

### 2.3 Synthèse Causes → Impacts

| Axe d'analyse | Dysfonctionnement identifié | Impact sur le Système d'Information & le Campus |
| :--- | :--- | :--- |
| **Flux physique** | Arrivée simultanée non régulée | Saturation du hall et file d'attente de 35–45 min |
| **Encaissement** | Paiement physique au comptoir | Blocage de la chaîne de distribution |
| **Planification** | Aucune donnée de précommande | Ruptures imprévues et gaspillage alimentaire |
| **Traçabilité** | Tickets papier ou paiement manuel | Impossibilité de piloter les pics de charge en temps réel |

---

## 3. Objectifs du Projet

### 3.1 Objectif général
Concevoir, modéliser et développer un **Système d'Information de Click & Collect** permettant de **découpler** le moment du choix/paiement du moment du retrait physique du plateau repas, afin de supprimer les files d'attente et d'éliminer les retards académiques et cliniques.

### 3.2 Objectifs spécifiques et mesurables
* **Fluidifier le retrait (`-90%` d'attente) :** Ramener le temps de passage au guichet à environ **15 secondes** grâce au scan d'un QR Code unique.
* **Lisser l'affluence par créneaux :** Limiter automatiquement le nombre de réservations par tranche horaire (`max_capacity`) pour éviter tout attroupement.
* **Dématérialiser le paiement :** Utiliser un portefeuille virtuel (**Wallet**) pré-alimenté avec transaction atomique et solde garanti non négatif.
* **Outiller la cuisine en temps réel (KDS) :** Fournir à la cuisine un tableau de bord classant les commandes par créneau horaire et par statut (`pending` → `ready` → `completed`).
* **Garantir l'intégrité des données :** Empêcher la surréservation des créneaux, les ventes à stock négatif, la double dépense Wallet et la réutilisation frauduleuse d'un QR Code.

---

## 4. Cahier des Charges Fonctionnel et Technique

### 4.1 Acteurs du Système

| Acteur | Rôle dans le SI | Responsabilités principales |
| :--- | :--- | :--- |
| **Étudiant** (`student`) | Utilisateur consommateur | Consulter le menu et les stocks, gérer son panier, recharger son Wallet, réserver un créneau disponible, payer sa commande, consulter le statut temps réel et présenter son QR Code. |
| **Personnel Cuisine / Admin** (`admin`) | Exploitant et gestionnaire | Piloter la préparation via le KDS par créneau, changer le statut des commandes (`pending` → `ready` → `completed`), scanner le QR Code étudiant au guichet, gérer le catalogue des plats (CRUD, disponibilité ON/OFF, stocks). |
| **Système Auth & BDD** *(Acteur secondaire)* | Infrastructure Supabase / PostgreSQL | Authentifier les sessions, appliquer les politiques de sécurité (RLS), exécuter les transactions atomiques (RPC) et diffuser les mises à jour temps réel. |

### 4.2 Besoins Fonctionnels (BF)

#### Module A — Espace Étudiant (`/`, `/checkout`, `/orders`, `/orders/[id]`)
* **BF-01 (Authentification & Profil) :** Connexion/inscription sécurisée et identification du rôle (`student` ou `admin`) ; affichage du solde Wallet courant.
* **BF-02 (Consultation du Menu du Jour) :** Affichage des plats regroupés ou filtrables par catégorie (`plat`, `entree`, `dessert`, `boisson`), recherche textuelle et affichage en direct du stock restant et de la disponibilité.
* **BF-03 (Gestion du Panier) :** Ajout/retrait d'articles et ajustement des quantités dans un tiroir latéral (`CartDrawer`), avec blocage au-delà du stock disponible (`stock_count`).
* **BF-04 (Sélection de Créneau Régulé) :** Choix obligatoire d'un créneau horaire (`time_slots`) avec jauge d'occupation (`current_bookings / max_capacity`) et verrouillage automatique des créneaux complets.
* **BF-05 (Paiement Wallet & Transaction Atomique) :** Rechargement du Wallet et validation du paiement uniquement si le solde couvre le total, que le créneau dispose de places et que les stocks suffisent.
* **BF-06 (Pass QR Code & Suivi Temps Réel) :** Génération d'un hash unique (`qr_code_hash`) rendu en QR Code SVG et suivi du cycle de vie (`pending` → `ready` → `completed`).

#### Module B — Espace Cuisine / Administrateur (`/admin/kds`, `/admin/scan`, `/admin/menu`)
* **BF-07 (Contrôle d'Accès RBAC) :** Isolation stricte des fonctionnalités d'administration aux utilisateurs possédant le rôle `admin`.
* **BF-08 (Kitchen Display System - KDS) :** Tableau de bord temps réel triant les commandes par créneau horaire avec compteurs KPI (*À préparer*, *Prêts au comptoir*, *Récupérés*) et boutons de changement d'état.
* **BF-09 (Validation de Retrait par Scan QR Code) :** Activation de la caméra (`html5-qrcode`) ou saisie manuelle du code pour vérifier la validité du ticket et passer la commande à `completed`.
* **BF-10 (Gestion du Catalogue & des Stocks) :** Création, modification et suppression de plats (CRUD), ajustement rapide des stocks (`+1` / `-1`) et bascule instantanée de la disponibilité (`is_available`).

### 4.3 Besoins Non-Fonctionnels (BNF)
* **BNF-01 (Atomicité & Concurrence - ACID) :** Lors de commandes simultanées sur la dernière place d'un créneau ou le dernier plat en stock, la base de données doit verrouiller les lignes (`SELECT ... FOR UPDATE`) pour éviter toute incohérence.
* **BNF-02 (Sécurité & Isolation des Données) :** Application de politiques *Row Level Security* (RLS) : un étudiant ne consulte que ses propres commandes et transactions, jamais celles d'autrui.
* **BNF-03 (Temps Réel & Réactivité) :** Propagation immédiate des nouvelles commandes vers le KDS et des passages au statut `ready` vers l'étudiant (via Zustand en mode local et Supabase Realtime en production).
* **BNF-04 (Ergonomie Mobile-First) :** Interface responsive adaptée aux smartphones des étudiants pour la commande et l'affichage lumineux du QR Code.
* **BNF-05 (Intégrité Référentielle & Financière) :** Interdiction de supprimer un plat ou un utilisateur référencé dans une commande existante (`ON DELETE RESTRICT`) et contraintes `CHECK` empêchant tout solde, stock ou prix négatif.

### 4.4 Règles de Gestion (RG)
* **RG-01 :** Tout utilisateur possède un rôle unique (`student` ou `admin`) et un portefeuille virtuel dont le solde est toujours supérieur ou égal à `0,00`.
* **RG-02 :** Un utilisateur peut passer zéro ou plusieurs commandes (`0..*`) ; chaque commande appartient à un et un seul utilisateur (`1..1`).
* **RG-03 :** Une commande est obligatoirement rattachée à un et un seul créneau horaire (`1..1`) ; un créneau peut accueillir de `0` à `max_capacity` réservations (`current_bookings <= max_capacity`).
* **RG-04 :** Un créneau horaire possède une heure de début strictement inférieure à son heure de fin (`start_time < end_time`).
* **RG-05 :** Une commande contient au moins une ligne de commande (`1..*`) ; chaque ligne référence exactement un plat avec une quantité strictement positive (`quantity > 0`) et fige son prix unitaire au moment de l'achat (`unit_price`).
* **RG-06 :** Un plat ne peut être commandé que si `is_available = true` et `stock_count >= quantity`. Lorsque `stock_count` atteint `0`, `is_available` passe automatiquement à `false`.
* **RG-07 :** La validation d'une commande débite immédiatement le Wallet de l'utilisateur, incrémente `current_bookings` du créneau de `+1`, décrémente `stock_count` de chaque plat et génère un `qr_code_hash` unique.
* **RG-08 :** Une commande suit le cycle d'états : `pending` → `ready` → `completed` (ou `cancelled` avant retrait).
* **RG-09 :** Un QR Code ne peut être validé au scan qu'une seule fois : toute commande déjà à l'état `completed` ou `cancelled` est refusée au guichet.
* **RG-10 :** Chaque mouvement financier sur le Wallet (crédit, débit de commande, remboursement) est tracé dans la table d'audit `wallet_transactions`.

### 4.5 Architecture Logicielle et État d'Implémentation
* **Application implémentée (`C:\Users\mouha\.gemini\antigravity\scratch\crous-click-collect`) :**
  * **Frontend :** Next.js 14.2 (`App Router`), React 18, TypeScript strict, Tailwind CSS.
  * **État client & simulation locale :** Store Zustand persisté (`useAppStore` dans `src/lib/store/use-app-store.ts` et `useCartStore` dans `src/lib/store/use-cart-store.ts`) permettant la démonstration immédiate sans dépendance réseau.
  * **QR Code :** Génération SVG via `qrcode.react` (`OrderQRCode`) et lecture caméra via `html5-qrcode` (`QRScanner`).
* **Architecture cible Base de Données & Backend (fournie dans `supabase/schema.sql`) :**
  * Client navigateur configuré dans `src/lib/supabase/client.ts` (`@supabase/ssr`).
  * Schéma PostgreSQL complet avec `ENUM`, `CHECK`, `RLS`, triggers, procédures stockées ACID (`place_order`, `validate_qr_scan`, `recharge_wallet`), vues KDS et publication Supabase Realtime.

---

## 5. Modélisation UML Complète

### 5.1 Diagramme de Cas d'Utilisation (Use Case Diagram)

```mermaid
flowchart LR
    Etudiant(["Étudiant UM6SS"])
    Admin(["Personnel Cuisine / Admin"])

    subgraph Systeme["Système d'Information — UM6SS Resto & Go"]
        UC1(["S'authentifier et gérer le rôle"])
        UC2(["Consulter le menu et les stocks"])
        UC3(["Composer le panier"])
        UC4(["Choisir un créneau horaire"])
        UC5(["Payer par Wallet et générer QR Code"])
        UC6(["Recharger le Wallet"])
        UC7(["Suivre la commande en direct"])
        UC8(["Piloter le KDS par créneau"])
        UC9(["Mettre à jour le statut de commande"])
        UC10(["Scanner le QR Code de retrait"])
        UC11(["Gérer les plats et les stocks"])
    end

    Etudiant --> UC1
    Etudiant --> UC2
    Etudiant --> UC3
    Etudiant --> UC4
    Etudiant --> UC5
    Etudiant --> UC6
    Etudiant --> UC7

    UC3 -.->|"«include»"| UC2
    UC5 -.->|"«include»"| UC4
    UC6 -.->|"«extend» Si solde insuffisant"| UC5

    Admin --> UC1
    Admin --> UC8
    Admin --> UC9
    Admin --> UC10
    Admin --> UC11

    UC10 -.->|"«include» Validation completed"| UC9
```

#### Fiche Descriptive du Cas d'Utilisation Critique : `UC5 — Payer par Wallet et générer QR Code`
* **Acteur principal :** Étudiant (`student`)
* **Préconditions :** Panier non vide, créneau sélectionné non complet (`current_bookings < max_capacity`), solde Wallet suffisant.
* **Scénario nominal :**
  1. L'étudiant clique sur *Payer et obtenir mon QR Code*.
  2. Le système verrouille le solde utilisateur, le créneau et les stocks des plats demandés.
  3. Le système vérifie les disponibilités et calcule le `total_price` côté serveur.
  4. Le système débite le `wallet_balance`, incrémente `current_bookings`, décrémente `stock_count`, crée la commande (`status = 'pending'`) avec un `qr_code_hash` unique et enregistre les `order_items` ainsi que la `wallet_transaction`.
  5. Le système affiche la page `/orders/[id]` contenant le QR Code SVG.
* **Scénarios d'exception :**
  * *E1 (Créneau complet) :* Annulation de la transaction et message d'erreur invitant à choisir un autre créneau.
  * *E2 (Solde insuffisant) :* Annulation et proposition de rechargement instantané (`UC6`).
  * *E3 (Rupture de stock concurrente) :* Annulation et notification du plat épuisé.

---

### 5.2 Diagramme de Classes UML (Class Diagram)

```mermaid
classDiagram
    class UserRole {
        <<enumeration>>
        student
        admin
    }

    class MealCategory {
        <<enumeration>>
        plat
        entree
        dessert
        boisson
    }

    class OrderStatus {
        <<enumeration>>
        pending
        ready
        completed
        cancelled
    }

    class WalletTxType {
        <<enumeration>>
        credit
        debit
        refund
    }

    class User {
        +UUID id
        +String email
        +String full_name
        +UserRole role
        +Decimal wallet_balance
        +DateTime created_at
        +rechargeWallet(amount Decimal) void
        +placeOrder(slotId UUID, items List) Order
    }

    class Meal {
        +UUID id
        +String name
        +String description
        +MealCategory category
        +Decimal price
        +String image_url
        +Boolean is_available
        +Integer stock_count
        +toggleAvailability() void
        +decrementStock(qty Integer) void
    }

    class TimeSlot {
        +UUID id
        +Time start_time
        +Time end_time
        +Integer max_capacity
        +Integer current_bookings
        +Boolean is_active
        +isFull() Boolean
        +incrementBookings() void
    }

    class Order {
        +UUID id
        +Decimal total_price
        +OrderStatus status
        +String qr_code_hash
        +DateTime ready_at
        +DateTime completed_at
        +DateTime created_at
        +updateStatus(status OrderStatus) void
        +validateQR(hash String) Boolean
    }

    class OrderItem {
        +UUID id
        +Integer quantity
        +Decimal unit_price
        +getSubtotal() Decimal
    }

    class WalletTransaction {
        +UUID id
        +WalletTxType tx_type
        +Decimal amount
        +Decimal balance_after
        +String description
        +DateTime created_at
    }

    User "1" --> "0..*" Order : passe
    TimeSlot "1" --> "0..*" Order : planifie
    Order "1" *-- "1..*" OrderItem : contient
    Meal "1" --> "0..*" OrderItem : compose
    User "1" --> "0..*" WalletTransaction : historise
    Order "0..1" --> "0..*" WalletTransaction : génère
```

---

### 5.3 Diagrammes de Séquence UML (Sequence Diagrams)

#### Séquence 1 : Commande, Paiement Atomique & Génération du QR Code
```mermaid
sequenceDiagram
    actor Etudiant as Étudiant
    participant UI as Interface Next.js
    participant Logic as Store / RPC place_order
    participant DB as PostgreSQL (Supabase)

    Etudiant->>UI: Sélectionne plats + créneau horaire
    Etudiant->>UI: Confirme le paiement Wallet
    UI->>Logic: Appel transactionnel(timeSlotId, items)
    Logic->>DB: BEGIN + SELECT FOR UPDATE (user, time_slot, meals)

    alt Créneau complet ou inactif
        DB-->>Logic: current_bookings >= max_capacity
        Logic-->>UI: ROLLBACK + Erreur créneau complet
        UI-->>Etudiant: Affiche alerte créneau saturé
    else Stock insuffisant
        DB-->>Logic: stock_count < quantity
        Logic-->>UI: ROLLBACK + Erreur stock insuffisant
        UI-->>Etudiant: Affiche plat en rupture
    else Solde Wallet insuffisant
        DB-->>Logic: wallet_balance < total_price
        Logic-->>UI: ROLLBACK + Erreur solde insuffisant
        UI-->>Etudiant: Propose rechargement Wallet
    else Conditions validées (Nominal)
        DB->>DB: Débit wallet_balance & +1 current_bookings
        DB->>DB: Décrémente stock_count des plats
        DB->>DB: INSERT orders (status='pending', qr_code_hash)
        DB->>DB: INSERT order_items & wallet_transactions
        DB-->>Logic: COMMIT + retourne order_id & qr_code_hash
        Logic-->>UI: Succès commande
        UI-->>Etudiant: Redirection /orders/[id] + QR Code SVG
    end
```

#### Séquence 2 : Préparation KDS & Validation par Scan QR Code
```mermaid
sequenceDiagram
    actor Cuisine as Personnel Cuisine (Admin)
    participant KDS as KDS / Scanner (html5-qrcode)
    participant DB as Base de Données
    actor Etudiant as Étudiant

    Cuisine->>KDS: Consulte commandes triées par créneau
    KDS->>DB: SELECT v_kds_orders
    DB-->>KDS: Liste des commandes pending/ready
    Cuisine->>KDS: Clique sur "Prêt pour Retrait"
    KDS->>DB: UPDATE orders SET status='ready', ready_at=now()
    DB-->>Etudiant: Notification temps réel "Prêt au comptoir"

    Etudiant->>Cuisine: Présente son smartphone avec QR Code
    Cuisine->>KDS: Scanne le QR Code via caméra
    KDS->>DB: validate_qr_scan(qr_code_hash)

    alt QR inconnu ou déjà utilisé (completed/cancelled)
        DB-->>KDS: Rejet + message d'alerte
        KDS-->>Cuisine: Alerte visuelle rouge
    else QR valide (pending ou ready)
        DB->>DB: UPDATE orders SET status='completed', completed_at=now()
        DB-->>KDS: Succès validation
        KDS-->>Cuisine: Confirmation visuelle verte + détails plateau
    end
```

---

### 5.4 Diagramme d'États-Transitions (Cycle de vie d'une Commande)

```mermaid
stateDiagram-v2
    [*] --> pending : Paiement Wallet validé
    pending --> ready : Préparation terminée (Action KDS)
    pending --> cancelled : Annulation avant préparation
    ready --> completed : QR Code scanné au guichet (ou validation manuelle)
    ready --> cancelled : Commande annulée / non retirée
    completed --> [*]
    cancelled --> [*]
```

---

## 6. Modélisation des Données (MCD, Dictionnaire & MLD)

### 6.1 Modèle Conceptuel / Entité-Association (MCD)

```mermaid
erDiagram
    USERS {
        uuid id PK
        string email UK
        string full_name
        enum role
        decimal wallet_balance
        timestamp created_at
    }

    MEALS {
        uuid id PK
        string name
        string description
        enum category
        decimal price
        string image_url
        boolean is_available
        integer stock_count
    }

    TIME_SLOTS {
        uuid id PK
        time start_time
        time end_time
        integer max_capacity
        integer current_bookings
        boolean is_active
    }

    ORDERS {
        uuid id PK
        uuid user_id FK
        uuid time_slot_id FK
        decimal total_price
        enum status
        string qr_code_hash UK
        timestamp created_at
    }

    ORDER_ITEMS {
        uuid id PK
        uuid order_id FK
        uuid meal_id FK
        integer quantity
        decimal unit_price
    }

    WALLET_TRANSACTIONS {
        uuid id PK
        uuid user_id FK
        uuid order_id FK
        enum tx_type
        decimal amount
        decimal balance_after
        string description
        timestamp created_at
    }

    USERS ||--o{ ORDERS : "passe (0,N)"
    TIME_SLOTS ||--o{ ORDERS : "regule (0,N)"
    ORDERS ||--|{ ORDER_ITEMS : "contient (1,N)"
    MEALS ||--o{ ORDER_ITEMS : "est_commande_dans (0,N)"
    USERS ||--o{ WALLET_TRANSACTIONS : "effectue (0,N)"
    ORDERS |o--o{ WALLET_TRANSACTIONS : "associe (0,N)"
```

---

### 6.2 Dictionnaire des Données

| Entité | Attribut | Type | Contraintes & Règles |
| :--- | :--- | :--- | :--- |
| **USERS** | `id` | `UUID` | Clé primaire (référence `auth.users`) |
| **USERS** | `email` | `TEXT` | Obligatoire, unique |
| **USERS** | `full_name` | `TEXT` | Nom complet de l'étudiant ou agent |
| **USERS** | `role` | `ENUM` | `'student'` ou `'admin'`, défaut `'student'` |
| **USERS** | `wallet_balance` | `NUMERIC(10,2)` | Obligatoire, `>= 0` |
| **MEALS** | `id` | `UUID` | Clé primaire générée automatiquement |
| **MEALS** | `name` | `TEXT` | Libellé du plat, obligatoire |
| **MEALS** | `description` | `TEXT` | Composition, allergènes |
| **MEALS** | `category` | `ENUM` | `'plat'`, `'entree'`, `'dessert'`, `'boisson'` |
| **MEALS** | `price` | `NUMERIC(10,2)` | Tarif unitaire, `>= 0` |
| **MEALS** | `image_url` | `TEXT` | URL de la photo du plat |
| **MEALS** | `is_available` | `BOOLEAN` | Disponibilité à la vente (`true`/`false`) |
| **MEALS** | `stock_count` | `INTEGER` | Stock restant, `>= 0` |
| **TIME_SLOTS** | `id` | `UUID` | Clé primaire |
| **TIME_SLOTS** | `start_time` | `TIME` | Heure de début du créneau |
| **TIME_SLOTS** | `end_time` | `TIME` | Heure de fin (`start_time < end_time`) |
| **TIME_SLOTS** | `max_capacity` | `INTEGER` | Capacité max (`> 0`) |
| **TIME_SLOTS** | `current_bookings` | `INTEGER` | Réservations actuelles (`0 <= current_bookings <= max_capacity`) |
| **TIME_SLOTS** | `is_active` | `BOOLEAN` | Créneau ouvert ou suspendu |
| **ORDERS** | `id` | `UUID` | Clé primaire |
| **ORDERS** | `user_id` | `UUID` | Clé étrangère vers `USERS(id)` (`ON DELETE RESTRICT`) |
| **ORDERS** | `time_slot_id` | `UUID` | Clé étrangère vers `TIME_SLOTS(id)` (`ON DELETE RESTRICT`) |
| **ORDERS** | `total_price` | `NUMERIC(10,2)` | Montant total figé (`>= 0`) |
| **ORDERS** | `status` | `ENUM` | `'pending'`, `'ready'`, `'completed'`, `'cancelled'` |
| **ORDERS** | `qr_code_hash` | `TEXT` | Jeton cryptographique unique pour le QR Code |
| **ORDERS** | `created_at` | `TIMESTAMPTZ` | Horodatage de création |
| **ORDER_ITEMS** | `id` | `UUID` | Clé primaire |
| **ORDER_ITEMS** | `order_id` | `UUID` | Clé étrangère vers `ORDERS(id)` (`ON DELETE CASCADE`) |
| **ORDER_ITEMS** | `meal_id` | `UUID` | Clé étrangère vers `MEALS(id)` (`ON DELETE RESTRICT`) |
| **ORDER_ITEMS** | `quantity` | `INTEGER` | Quantité commandée (`> 0`) |
| **ORDER_ITEMS** | `unit_price` | `NUMERIC(10,2)` | Prix historique figé à l'instant de la commande (`>= 0`) |
| **WALLET_TX** | `id` | `UUID` | Clé primaire |
| **WALLET_TX** | `user_id` | `UUID` | Clé étrangère vers `USERS(id)` |
| **WALLET_TX** | `order_id` | `UUID` | Clé étrangère optionnelle vers `ORDERS(id)` |
| **WALLET_TX** | `tx_type` | `ENUM` | `'credit'`, `'debit'`, `'refund'` |
| **WALLET_TX** | `amount` | `NUMERIC(10,2)` | Montant de l'opération (`> 0`) |
| **WALLET_TX** | `balance_after` | `NUMERIC(10,2)` | Solde résultant après opération (`>= 0`) |

---

### 6.3 Modèle Logique de Données (MLD Relationnel en 3FN)

Conformément aux règles de passage du MCD au MLD :
* **USERS** (**<u>id</u>**, email, full_name, role, wallet_balance, created_at, updated_at)
* **MEALS** (**<u>id</u>**, name, description, category, price, image_url, is_available, stock_count, created_at, updated_at)
* **TIME_SLOTS** (**<u>id</u>**, start_time, end_time, max_capacity, current_bookings, is_active, created_at)
* **ORDERS** (**<u>id</u>**, #user_id, #time_slot_id, total_price, status, qr_code_hash, ready_at, completed_at, created_at, updated_at)
* **ORDER_ITEMS** (**<u>id</u>**, #order_id, #meal_id, quantity, unit_price)
* **WALLET_TRANSACTIONS** (**<u>id</u>**, #user_id, #order_id, tx_type, amount, balance_after, description, created_at)

> **Vérification 3FN (Troisième Forme Normale) :**
> * **1FN :** Tous les attributs sont atomiques et chaque table possède une clé primaire unique (`id`).
> * **2FN :** Aucun attribut non-clé ne dépend d'une partie seulement d'une clé primaire.
> * **3FN :** Aucun attribut non-clé ne dépend transitivement d'un autre attribut non-clé (le champ `unit_price` dans `ORDER_ITEMS` constitue une **historisation comptable volontaire** afin que les modifications ultérieures du prix d'un plat dans `MEALS` ne falsifient pas les commandes passées).

---

## 7. Modèle Physique de Données (MPD - SQL PostgreSQL / Supabase)

Le script SQL complet (création des tables, contraintes d'intégrité, index, triggers, politiques RLS, procédures stockées ACID `place_order`, `validate_qr_scan`, `recharge_wallet`, vues décisionnelles KDS et données de démonstration) est disponible dans le fichier :

* [`supabase/schema.sql`](file:///C:/Users/mouha/.gemini/antigravity/scratch/crous-click-collect/supabase/schema.sql)
