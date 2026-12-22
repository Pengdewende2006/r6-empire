-- ============================================================
-- R6 Empire — Schéma Supabase (à coller dans SQL Editor)
-- Étapes : 1) Exécuter ce script. 2) Authentication > Users >
-- "Add user" pour créer le compte admin. 3) Exécuter le SQL
-- de promotion admin fourni en bas de ce fichier.
-- ============================================================

-- ---------- Tables ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  role text not null default 'client' check (role in ('admin','membre','client')),
  created_at timestamptz not null default now()
);

create table if not exists public.commandes (
  id uuid primary key default gen_random_uuid(),
  reference text unique not null,
  client_name text not null,
  client_contact text not null,
  client_email text,
  service text not null,
  details text,
  file_name text,
  file_path text,
  statut text not null default 'En attente'
    check (statut in ('En attente','En production','En révision','Livré','Devis demandé')),
  created_at timestamptz not null default now()
);

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  icon text default '⚡',
  titre text unique not null,
  description text,
  prix text,
  ordre int not null default 0,
  actif boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.portfolio (
  id uuid primary key default gen_random_uuid(),
  titre text unique not null,
  categorie text not null default 'logo',
  description text,
  visuel text default 'Réalisation Pro',
  image_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.actualites (
  id uuid primary key default gen_random_uuid(),
  badge text default 'Promo',
  titre text unique not null,
  description text,
  created_at timestamptz not null default now()
);

create table if not exists public.avis (
  id uuid primary key default gen_random_uuid(),
  nom text not null,
  note int not null check (note between 1 and 5),
  commentaire text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.parametres (
  id int primary key check (id = 1),
  logo_text text default 'R6 Empire',
  primary_color text default '#f59e0b',
  prix_starter text default '25 000 FCFA',
  prix_brand text default '75 000 FCFA',
  prix_empire text default 'Sur Devis',
  whatsapp text default '+221 77 000 00 00',
  contact_email text default 'contact@r6empire.com'
);

-- ---------- Fonctions de rôle ----------
create or replace function public.current_role()
returns text language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid()
$$;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(public.current_role() = 'admin', false)
$$;

create or replace function public.is_membre_or_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(public.current_role() in ('admin','membre'), false)
$$;

-- Profil automatique à l'inscription (rôle client par défaut)
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (new.id, new.email,
          coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
          'client')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Backfill : profils des comptes créés AVANT l'installation du déclencheur
insert into public.profiles (id, email, full_name, role)
select id, email,
       coalesce(raw_user_meta_data->>'full_name', split_part(email, '@', 1)),
       'client'
from auth.users
on conflict (id) do nothing;

-- Interdire l'auto-promotion en admin/membre via le site.
-- auth.uid() est nul uniquement pour les exécutions directes
-- (SQL Editor / dashboard Supabase) : elles restent autorisées.
create or replace function public.prevent_role_escalation()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.role is distinct from old.role
     and auth.uid() is not null
     and not public.is_admin() then
    raise exception 'Seul un administrateur peut changer les rôles';
  end if;
  return new;
end;
$$;

drop trigger if exists prevent_role_escalation_t on public.profiles;
create trigger prevent_role_escalation_t
  before update on public.profiles
  for each row execute function public.prevent_role_escalation();

-- ---------- Droits (privileges) ----------
grant select, insert, update, delete on public.services, public.portfolio, public.actualites to anon, authenticated;
grant select on public.avis to anon, authenticated;
grant insert, update, delete on public.avis to authenticated;
grant select, update on public.parametres to anon, authenticated;
grant select, update on public.profiles to authenticated;
grant insert (reference, client_name, client_contact, client_email, service, details, file_name, file_path, statut) on public.commandes to anon, authenticated;
grant select, delete on public.commandes to authenticated;
grant update (statut) on public.commandes to authenticated;

-- ---------- Row Level Security ----------
alter table public.profiles   enable row level security;
alter table public.commandes  enable row level security;
alter table public.services   enable row level security;
alter table public.portfolio  enable row level security;
alter table public.actualites enable row level security;
alter table public.avis       enable row level security;
alter table public.parametres enable row level security;

-- profiles : soi-même ou admin
drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_admin());
drop policy if exists profiles_update on public.profiles;
create policy profiles_update on public.profiles for update to authenticated
  using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

-- commandes : admin/membre tout ; client ses propres commandes (par email)
drop policy if exists commandes_select on public.commandes;
create policy commandes_select on public.commandes for select to authenticated
  using (
    public.is_membre_or_admin()
    or lower(coalesce(client_email,'')) = lower(coalesce(auth.jwt()->>'email',''))
  );
drop policy if exists commandes_insert on public.commandes;
create policy commandes_insert on public.commandes for insert to anon, authenticated
  with check (statut in ('En attente','Devis demandé'));
drop policy if exists commandes_update on public.commandes;
create policy commandes_update on public.commandes for update to authenticated
  using (public.is_membre_or_admin())
  with check (public.is_membre_or_admin());
drop policy if exists commandes_delete on public.commandes;
create policy commandes_delete on public.commandes for delete to authenticated
  using (public.is_admin());

-- contenus publics : lecture libre, écriture admin uniquement
drop policy if exists services_select on public.services;
create policy services_select on public.services for select to anon, authenticated
  using (actif or public.is_admin());
drop policy if exists services_write on public.services;
create policy services_write on public.services for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists portfolio_select on public.portfolio;
create policy portfolio_select on public.portfolio for select to anon, authenticated
  using (true);
drop policy if exists portfolio_write on public.portfolio;
create policy portfolio_write on public.portfolio for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists actualites_select on public.actualites;
create policy actualites_select on public.actualites for select to anon, authenticated
  using (true);
drop policy if exists actualites_write on public.actualites;
create policy actualites_write on public.actualites for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists avis_select on public.avis;
create policy avis_select on public.avis for select to anon, authenticated
  using (true);
drop policy if exists avis_write on public.avis;
create policy avis_write on public.avis for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists parametres_select on public.parametres;
create policy parametres_select on public.parametres for select to anon, authenticated
  using (true);
drop policy if exists parametres_update on public.parametres;
create policy parametres_update on public.parametres for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ---------- Vue publique : projets en production (sans données sensibles) ----------
create or replace view public.production_public with (security_invoker = false) as
  select reference, client_name, service, statut, created_at
  from public.commandes
  where statut in ('En production','En révision','Devis demandé')
  order by created_at desc;

grant select on public.production_public to anon, authenticated;

-- ---------- RPC : suivi de commande (référence + contact requis) ----------
create or replace function public.suivre_commande(p_reference text, p_contact text)
returns table(reference text, client_name text, client_contact text, service text,
              details text, file_name text, file_path text, statut text, created_at timestamptz)
language sql stable security definer set search_path = public as $$
  select c.reference, c.client_name, c.client_contact, c.service, c.details,
         c.file_name, c.file_path, c.statut, c.created_at
  from public.commandes c
  where lower(c.reference) = lower(trim(p_reference))
    and lower(c.client_contact) = lower(trim(p_contact))
$$;
grant execute on function public.suivre_commande(text, text) to anon, authenticated;

-- ---------- RPC : avis client (uniquement si commande livrée) ----------
create or replace function public.laisser_avis(p_reference text, p_contact text, p_note int, p_commentaire text)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_nom text;
begin
  select client_name into v_nom
  from public.commandes
  where lower(reference) = lower(trim(p_reference))
    and lower(client_contact) = lower(trim(p_contact))
    and statut = 'Livré';

  if v_nom is null then
    raise exception 'Commande introuvable ou non livrée';
  end if;

  insert into public.avis (nom, note, commentaire)
  values (v_nom, greatest(1, least(5, p_note)), trim(p_commentaire));
end;
$$;
grant execute on function public.laisser_avis(text, text, int, text) to anon, authenticated;

-- ---------- Stockage privé des fichiers clients ----------
insert into storage.buckets (id, name, public)
values ('r6-uploads', 'r6-uploads', false)
on conflict (id) do nothing;

drop policy if exists r6_uploads_insert on storage.objects;
create policy r6_uploads_insert on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'r6-uploads');
drop policy if exists r6_uploads_select on storage.objects;
create policy r6_uploads_select on storage.objects for select to authenticated
  using (bucket_id = 'r6-uploads' and public.is_membre_or_admin());
drop policy if exists r6_uploads_delete on storage.objects;
create policy r6_uploads_delete on storage.objects for delete to authenticated
  using (bucket_id = 'r6-uploads' and public.is_admin());

-- ---------- Données initiales (contenu éditable dans l'admin) ----------
insert into public.parametres (id) values (1) on conflict (id) do nothing;

insert into public.services (icon, titre, description, ordre) values
  ('palette','Création de Logos','Identité visuelle percutante, charte graphique complète et logos sur-mesure pour marquer les esprits.',1),
  ('image','Affiches & Flyers','Supports publicitaires attractifs et modernes pour vos événements, promotions et lancements de produits.',2),
  ('credit-card','Cartes de Visite','Cartes professionnelles élégantes, finitions premium (vernis sélectif, mat/brillant) pour un réseau marquant.',3),
  ('megaphone','Publicité & Campagnes','Stratégie de communication digitale et visuels publicitaires haute conversion pour réseaux sociaux et affichage.',4),
  ('clapperboard','Motion Design & Vidéo','Animations publicitaires, intros dynamiques et clips promotionnels pour captiver votre audience.',5),
  ('globe','Solutions Web & Digital','Création de sites web vitrines et e-commerce modernes, optimisés et ultra-rapides.',6)
on conflict (titre) do nothing;

insert into public.portfolio (titre, categorie, description, visuel, image_url) values
  ('TechStartup Brand','logo','Identité visuelle moderne et minimaliste.','Logo TechStartup','https://images.pexels.com/photos/5428673/pexels-photo-5428673.jpeg?auto=compress&cs=tinysrgb&w=900'),
  ('Concert Live VIP','affiche','Affiche promotionnelle grand format.','Affiche Concert VIP','https://images.pexels.com/photos/6620994/pexels-photo-6620994.jpeg?auto=compress&cs=tinysrgb&w=900'),
  ('Collection Été','pub','Visuels publicitaires pour réseaux sociaux.','Campagne Mode Luxe','https://images.pexels.com/photos/9414330/pexels-photo-9414330.jpeg?auto=compress&cs=tinysrgb&w=900')
on conflict (titre) do nothing;

-- Migration icônes Lucide : convertit les anciens emojis des lignes existantes
update public.services set icon = 'palette'       where titre = 'Création de Logos';
update public.services set icon = 'image'         where titre = 'Affiches & Flyers';
update public.services set icon = 'credit-card'   where titre = 'Cartes de Visite';
update public.services set icon = 'megaphone'     where titre = 'Publicité & Campagnes';
update public.services set icon = 'clapperboard'  where titre = 'Motion Design & Vidéo';
update public.services set icon = 'globe'         where titre = 'Solutions Web & Digital';
update public.portfolio set visuel = 'Logo TechStartup'   where titre = 'TechStartup Brand';
update public.portfolio set visuel = 'Affiche Concert VIP' where titre = 'Concert Live VIP';
update public.portfolio set visuel = 'Campagne Mode Luxe'  where titre = 'Collection Été';
update public.portfolio set image_url = 'https://images.pexels.com/photos/5428673/pexels-photo-5428673.jpeg?auto=compress&cs=tinysrgb&w=900' where titre = 'TechStartup Brand';
update public.portfolio set image_url = 'https://images.pexels.com/photos/6620994/pexels-photo-6620994.jpeg?auto=compress&cs=tinysrgb&w=900' where titre = 'Concert Live VIP';
update public.portfolio set image_url = 'https://images.pexels.com/photos/9414330/pexels-photo-9414330.jpeg?auto=compress&cs=tinysrgb&w=900' where titre = 'Collection Été';

insert into public.actualites (badge, titre, description) values
  ('Promo Spéciale','-20% sur tous les packs logos','Profitez de notre offre estivale pour donner une nouvelle dimension à votre marque à prix réduit.'),
  ('Nouveauté','Lancement du service Motion Design','Donnez vie à vos publicités avec nos nouvelles animations vidéo 2D et 3D ultra-dynamiques.')
on conflict (titre) do nothing;

insert into public.avis (nom, note, commentaire) values
  ('Aminata Diallo, DG TechAfrik',5,'Un professionnalisme exceptionnel. Le logo créé par R6 Empire a transformé l''image de notre entreprise.'),
  ('Marc Kouassi, Entrepreneur',5,'Délais respectés, écoute attentive et designs d''une qualité remarquable. Je recommande vivement !'),
  ('Sarah Ndiaye, Consultante',5,'La meilleure agence graphique avec qui j''ai collaboré. Le suivi sur leur espace client est top.')
on conflict do nothing;

-- ============================================================
-- APRÈS CRÉATION DU COMPTE ADMIN (Authentication > Users >
-- Add user, avec confirmation email) — exécuter UNE ligne :
-- update public.profiles set role = 'admin'
--   where email = 'votre-email-admin@exemple.com';
-- Pour un membre : même chose avec role = 'membre'.
-- ============================================================
