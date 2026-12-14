-- ==============================================================================
-- PROJET : UM6SS RESTO & GO (Click & Collect Restaurant Universitaire)
-- MODULE : Modélisation des Systèmes d'Information (MPD - PostgreSQL / Supabase)
-- ==============================================================================

-- ==============================================================================
-- 1. EXTENSIONS & TYPES ÉNUMÉRÉS (ENUMS)
-- ==============================================================================
create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

create type public.user_role as enum ('student', 'admin');
create type public.meal_category as enum ('plat', 'entree', 'dessert', 'boisson');
create type public.order_status as enum ('pending', 'ready', 'completed', 'cancelled');
create type public.wallet_tx_type as enum ('credit', 'debit', 'refund');

-- ==============================================================================
-- 2. MODÈLE PHYSIQUE DES TABLES (3e Forme Normale - 3NF)
-- ==============================================================================

-- Table 1 : Utilisateurs (Étudiants & Personnel Cuisine/Admin)
create table public.users (
  id uuid references auth.users(id) on delete cascade primary key,
  email text not null unique,
  full_name text,
  role public.user_role not null default 'student',
  wallet_balance numeric(10, 2) not null default 0.00
    constraint chk_users_wallet_non_negative check (wallet_balance >= 0),
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now()
);

-- Table 2 : Plats & Articles du Menu
create table public.meals (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  category public.meal_category not null default 'plat',
  price numeric(10, 2) not null
    constraint chk_meals_price_non_negative check (price >= 0),
  image_url text,
  is_available boolean not null default true,
  stock_count integer not null default 0
    constraint chk_meals_stock_non_negative check (stock_count >= 0),
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now()
);

-- Table 3 : Créneaux Horaires de Retrait
create table public.time_slots (
  id uuid primary key default gen_random_uuid(),
  start_time time not null,
  end_time time not null,
  max_capacity integer not null default 35
    constraint chk_slots_capacity_positive check (max_capacity > 0),
  current_bookings integer not null default 0
    constraint chk_slots_bookings_range check (current_bookings >= 0 and current_bookings <= max_capacity),
  is_active boolean not null default true,
  created_at timestamp with time zone not null default now(),
  constraint chk_slots_time_order check (start_time < end_time),
  constraint uq_slots_interval unique (start_time, end_time)
);

-- Table 4 : Commandes (Entête de commande & QR Code)
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete restrict,
  time_slot_id uuid not null references public.time_slots(id) on delete restrict,
  total_price numeric(10, 2) not null
    constraint chk_orders_total_non_negative check (total_price >= 0),
  status public.order_status not null default 'pending',
  qr_code_hash text not null unique,
  ready_at timestamp with time zone,
  completed_at timestamp with time zone,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now()
);

-- Table 5 : Lignes de Commande (Entité associative Order <-> Meal)
create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  meal_id uuid not null references public.meals(id) on delete restrict,
  quantity integer not null
    constraint chk_order_items_qty_positive check (quantity > 0),
  unit_price numeric(10, 2) not null
    constraint chk_order_items_price_non_negative check (unit_price >= 0),
  constraint uq_order_meal unique (order_id, meal_id)
);

-- Table 6 (Audit Financier) : Historique des Transactions Wallet
create table public.wallet_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete restrict,
  order_id uuid references public.orders(id) on delete set null,
  tx_type public.wallet_tx_type not null,
  amount numeric(10, 2) not null
    constraint chk_wallet_tx_amount_positive check (amount > 0),
  balance_after numeric(10, 2) not null
    constraint chk_wallet_tx_balance_non_negative check (balance_after >= 0),
  description text,
  created_at timestamp with time zone not null default now()
);

-- ==============================================================================
-- 3. INDEXES D'OPTIMISATION DES REQUÊTES
-- ==============================================================================
create index idx_meals_category_available on public.meals(category, is_available);
create index idx_orders_user_created on public.orders(user_id, created_at desc);
create index idx_orders_status_slot on public.orders(status, time_slot_id);
create index idx_orders_qr_hash on public.orders(qr_code_hash);
create index idx_order_items_order_id on public.order_items(order_id);
create index idx_order_items_meal_id on public.order_items(meal_id);
create index idx_wallet_tx_user_created on public.wallet_transactions(user_id, created_at desc);

-- ==============================================================================
-- 4. TRIGGERS MÉTIER & SYNCHRONISATION
-- ==============================================================================

-- 4.1 Mise à jour automatique du champ updated_at
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger trg_users_updated_at
  before update on public.users
  for each row execute function public.set_updated_at();

create trigger trg_meals_updated_at
  before update on public.meals
  for each row execute function public.set_updated_at();

create trigger trg_orders_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

-- 4.2 Désactivation automatique d'un plat si stock_count = 0
create or replace function public.sync_meal_availability()
returns trigger
language plpgsql
as $$
begin
  if new.stock_count = 0 then
    new.is_available := false;
  end if;
  return new;
end;
$$;

create trigger trg_meals_stock_sync
  before insert or update of stock_count on public.meals
  for each row execute function public.sync_meal_availability();

-- 4.3 Synchronisation lors de l'inscription Supabase Auth -> public.users
create or replace function public.handle_new_user()
returns trigger
security definer set search_path = public
language plpgsql
as $$
declare
  v_initial_balance numeric(10, 2);
begin
  v_initial_balance := coalesce((new.raw_user_meta_data->>'initial_balance')::numeric, 25.00);

  insert into public.users (id, email, full_name, role, wallet_balance)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    coalesce((new.raw_user_meta_data->>'role')::public.user_role, 'student'),
    v_initial_balance
  );

  if v_initial_balance > 0 then
    insert into public.wallet_transactions (user_id, tx_type, amount, balance_after, description)
    values (new.id, 'credit', v_initial_balance, v_initial_balance, 'Crédit initial d''ouverture Wallet');
  end if;

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ==============================================================================
-- 5. SÉCURITÉ : FONCTION ADMIN & ROW LEVEL SECURITY (RLS)
-- ==============================================================================

create or replace function public.is_admin()
returns boolean
security definer set search_path = public
language plpgsql
as $$
begin
  return exists (
    select 1 from public.users
    where id = auth.uid() and role = 'admin'
  );
end;
$$;

alter table public.users enable row level security;
alter table public.meals enable row level security;
alter table public.time_slots enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.wallet_transactions enable row level security;

-- Policies sur users
create policy "users_select_own_or_admin" on public.users
  for select using (auth.uid() = id or public.is_admin());

create policy "users_update_admin_only" on public.users
  for update using (public.is_admin());

-- Policies sur meals
create policy "meals_select_authenticated" on public.meals
  for select to authenticated using (true);

create policy "meals_manage_admin_only" on public.meals
  for all using (public.is_admin());

-- Policies sur time_slots
create policy "time_slots_select_authenticated" on public.time_slots
  for select to authenticated using (true);

create policy "time_slots_manage_admin_only" on public.time_slots
  for all using (public.is_admin());

-- Policies sur orders
create policy "orders_select_own_or_admin" on public.orders
  for select using (auth.uid() = user_id or public.is_admin());

create policy "orders_update_admin_only" on public.orders
  for update using (public.is_admin());

-- Policies sur order_items
create policy "order_items_select_own_or_admin" on public.order_items
  for select using (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id
      and (o.user_id = auth.uid() or public.is_admin())
    )
  );

-- Policies sur wallet_transactions
create policy "wallet_tx_select_own_or_admin" on public.wallet_transactions
  for select using (auth.uid() = user_id or public.is_admin());

-- ==============================================================================
-- 6. PROCÉDURES STOCKÉES TRANSACTIONNELLES (ACID & CONCURRENCE)
-- ==============================================================================

-- 6.1 Passer une commande (vérification atomique Wallet + Stock + Créneau)
create or replace function public.place_order(
  p_time_slot_id uuid,
  p_items jsonb -- Format attendu : [{"meal_id": "uuid", "quantity": 1}]
)
returns jsonb
security definer set search_path = public
language plpgsql
as $$
declare
  v_user_id uuid := auth.uid();
  v_user_balance numeric(10, 2);
  v_new_balance numeric(10, 2);
  v_total_price numeric(10, 2) := 0;
  v_slot_capacity integer;
  v_slot_bookings integer;
  v_slot_active boolean;
  v_order_id uuid;
  v_item record;
  v_meal_price numeric(10, 2);
  v_meal_stock integer;
  v_meal_name text;
  v_qr_hash text;
begin
  if v_user_id is null then
    raise exception 'Utilisateur non authentifié.';
  end if;

  if p_items is null or jsonb_array_length(p_items) = 0 then
    raise exception 'Le panier est vide.';
  end if;

  -- 1. Verrouillage pessimiste sur le compte étudiant
  select wallet_balance into v_user_balance
  from public.users
  where id = v_user_id
  for update;

  if not found then
    raise exception 'Profil utilisateur introuvable.';
  end if;

  -- 2. Verrouillage pessimiste sur le créneau horaire
  select max_capacity, current_bookings, is_active
  into v_slot_capacity, v_slot_bookings, v_slot_active
  from public.time_slots
  where id = p_time_slot_id
  for update;

  if not found or not v_slot_active then
    raise exception 'Créneau horaire introuvable ou inactif.';
  end if;

  if v_slot_bookings >= v_slot_capacity then
    raise exception 'Ce créneau horaire est complet.';
  end if;

  -- 3. Vérification et verrouillage des plats demandés (triés pour éviter les deadlocks)
  for v_item in
    select meal_id, sum(quantity)::integer as quantity
    from jsonb_to_recordset(p_items) as x(meal_id uuid, quantity integer)
    group by meal_id
    order by meal_id
  loop
    if v_item.quantity is null or v_item.quantity <= 0 then
      raise exception 'Quantité invalide dans le panier.';
    end if;

    select name, price, stock_count
    into v_meal_name, v_meal_price, v_meal_stock
    from public.meals
    where id = v_item.meal_id and is_available = true
    for update;

    if not found then
      raise exception 'Un des plats sélectionnés n''est plus disponible.';
    end if;

    if v_meal_stock < v_item.quantity then
      raise exception 'Stock insuffisant pour : %', v_meal_name;
    end if;

    v_total_price := v_total_price + (v_meal_price * v_item.quantity);
  end loop;

  -- 4. Contrôle de solvabilité Wallet
  if v_user_balance < v_total_price then
    raise exception 'Solde Wallet insuffisant (Requis : %, Disponible : %).', v_total_price, v_user_balance;
  end if;

  v_new_balance := v_user_balance - v_total_price;

  -- 5. Débit du Wallet
  update public.users
  set wallet_balance = v_new_balance
  where id = v_user_id;

  -- 6. Incrémentation de l'occupation du créneau
  update public.time_slots
  set current_bookings = current_bookings + 1
  where id = p_time_slot_id;

  -- 7. Création de l'entête de commande avec hash QR unique
  v_qr_hash := 'UM6SS-' || upper(substring(encode(gen_random_bytes(8), 'hex') from 1 for 12));

  insert into public.orders (user_id, time_slot_id, total_price, status, qr_code_hash)
  values (v_user_id, p_time_slot_id, v_total_price, 'pending', v_qr_hash)
  returning id into v_order_id;

  -- 8. Décrémentation des stocks et insertion des lignes de commande
  for v_item in
    select meal_id, sum(quantity)::integer as quantity
    from jsonb_to_recordset(p_items) as x(meal_id uuid, quantity integer)
    group by meal_id
  loop
    select price into v_meal_price from public.meals where id = v_item.meal_id;

    update public.meals
    set stock_count = stock_count - v_item.quantity
    where id = v_item.meal_id;

    insert into public.order_items (order_id, meal_id, quantity, unit_price)
    values (v_order_id, v_item.meal_id, v_item.quantity, v_meal_price);
  end loop;

  -- 9. Journalisation financière dans wallet_transactions
  insert into public.wallet_transactions (user_id, order_id, tx_type, amount, balance_after, description)
  values (v_user_id, v_order_id, 'debit', v_total_price, v_new_balance, 'Paiement commande Click & Collect');

  return jsonb_build_object(
    'success', true,
    'order_id', v_order_id,
    'total_price', v_total_price,
    'qr_code_hash', v_qr_hash,
    'wallet_balance', v_new_balance
  );
end;
$$;

-- 6.2 Validation d'un QR Code au guichet par l'Admin / Cuisine
create or replace function public.validate_qr_scan(p_qr_hash text)
returns jsonb
security definer set search_path = public
language plpgsql
as $$
declare
  v_order public.orders%rowtype;
begin
  if not public.is_admin() then
    raise exception 'Accès refusé : rôle administrateur/cuisine requis.';
  end if;

  select * into v_order
  from public.orders
  where qr_code_hash = trim(p_qr_hash)
  for update;

  if not found then
    return jsonb_build_object('success', false, 'error', 'QR Code inconnu.');
  end if;

  if v_order.status = 'completed' then
    return jsonb_build_object('success', false, 'error', 'Commande déjà retirée.');
  end if;

  if v_order.status = 'cancelled' then
    return jsonb_build_object('success', false, 'error', 'Commande annulée.');
  end if;

  update public.orders
  set status = 'completed',
      completed_at = now()
  where id = v_order.id;

  return jsonb_build_object(
    'success', true,
    'order_id', v_order.id,
    'total_price', v_order.total_price
  );
end;
$$;

-- 6.3 Rechargement du Wallet étudiant
create or replace function public.recharge_wallet(p_amount numeric)
returns jsonb
security definer set search_path = public
language plpgsql
as $$
declare
  v_user_id uuid := auth.uid();
  v_new_balance numeric(10, 2);
begin
  if v_user_id is null then
    raise exception 'Utilisateur non authentifié.';
  end if;

  if p_amount is null or p_amount <= 0 then
    raise exception 'Le montant de rechargement doit être strictement positif.';
  end if;

  update public.users
  set wallet_balance = wallet_balance + p_amount
  where id = v_user_id
  returning wallet_balance into v_new_balance;

  insert into public.wallet_transactions (user_id, tx_type, amount, balance_after, description)
  values (v_user_id, 'credit', p_amount, v_new_balance, 'Rechargement Wallet Étudiant');

  return jsonb_build_object('success', true, 'wallet_balance', v_new_balance);
end;
$$;

-- ==============================================================================
-- 7. VUES DÉCISIONNELLES & EXPLOITATION CUISINE (KDS)
-- ==============================================================================

create or replace view public.v_kds_orders as
select
  o.id as order_id,
  o.status,
  o.total_price,
  o.qr_code_hash,
  o.created_at,
  u.email as student_email,
  u.full_name as student_name,
  ts.start_time,
  ts.end_time,
  coalesce(
    jsonb_agg(
      jsonb_build_object(
        'meal_name', m.name,
        'category', m.category,
        'quantity', oi.quantity,
        'unit_price', oi.unit_price
      )
    ) filter (where oi.id is not null),
    '[]'::jsonb
  ) as items
from public.orders o
join public.users u on u.id = o.user_id
join public.time_slots ts on ts.id = o.time_slot_id
left join public.order_items oi on oi.order_id = o.id
left join public.meals m on m.id = oi.meal_id
group by o.id, u.email, u.full_name, ts.start_time, ts.end_time
order by ts.start_time asc, o.created_at asc;

create or replace view public.v_time_slot_occupancy as
select
  id,
  start_time,
  end_time,
  current_bookings,
  max_capacity,
  round((current_bookings::numeric / max_capacity::numeric) * 100, 1) as occupancy_rate_pct,
  (max_capacity - current_bookings) as remaining_places
from public.time_slots
order by start_time asc;

-- ==============================================================================
-- 8. JEU DE DONNÉES INITIAL (SEED DE DÉMONSTRATION)
-- ==============================================================================

insert into public.meals (name, description, category, price, image_url, is_available, stock_count) values
  ('Lasagnes Italiennes Maison & Salade Verte', 'Pâtes fraîches, bœuf haché mijoté à la bolognaise, béchamel onctueuse gratinée à l''emmental.', 'plat', 3.30, 'https://images.unsplash.com/photo-1574894709920-11b28e7367e3?auto=format&fit=crop&w=600&q=80', true, 24),
  ('Poke Bowl Saumon & Avocat Frais', 'Riz vinaigré, pavé de saumon mariné soja-sésame, avocat crémeux, edamame et chou rouge croquant.', 'plat', 4.50, 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80', true, 15),
  ('Burger Universitaire & Frites Rustiques', 'Steak pur bœuf, cheddar affiné, oignons caramélisés et sauce maison.', 'plat', 4.00, 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80', true, 32),
  ('Curry Thaï Végétarien & Riz Jasmin', 'Légumes de saison au lait de coco, pois chiches, coriandre fraîche et curry jaune doux.', 'plat', 3.30, 'https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?auto=format&fit=crop&w=600&q=80', true, 18),
  ('Salade César Croquante & Poulet Croustillant', 'Poulet mariné pané, copeaux de parmesan AOP, croûtons dorés à l''ail et sauce césar onctueuse.', 'entree', 2.50, 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=600&q=80', true, 20),
  ('Tiramisu Classique au Café & Cacao', 'Biscuits imbibés au café expresso, crème mascarpone aérée et voile de chocolat noir amer.', 'dessert', 1.50, 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=600&q=80', true, 40),
  ('Fondant Cœur Coulant Chocolat Valrhona', 'Gâteau moelleux au chocolat noir intense, cœur fondant servi tiède.', 'dessert', 1.80, 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80', true, 12),
  ('Limonade Artisanale Bio Citron-Menthe', 'Pressée le matin même, menthe fraîche et sucre de canne roux équitable.', 'boisson', 1.20, 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80', true, 50);

insert into public.time_slots (start_time, end_time, max_capacity, current_bookings) values
  ('11:30', '12:00', 35, 14),
  ('12:00', '12:30', 40, 38),
  ('12:30', '13:00', 40, 22),
  ('13:00', '13:30', 30, 8),
  ('13:30', '14:00', 25, 4);

-- ==============================================================================
-- 9. ACTIVATION DU TEMPS RÉEL (SUPABASE REALTIME)
-- ==============================================================================
alter publication supabase_realtime add table public.orders;
alter publication supabase_realtime add table public.time_slots;
alter publication supabase_realtime add table public.meals;
