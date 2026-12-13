-- ============================================================================
-- MIGRASI FINAL POSTGRESQL / SUPABASE
-- Website Profil & CMS Kalurahan Monggol, Saptosari, Gunungkidul
-- Model Otorisasi: Role Tunggal ('admin') + 10 Public Views untuk Pengunjung
-- ============================================================================
-- Petunjuk Eksekusi:
-- 1. Jalankan skrip ini di Supabase SQL Editor (sebagai role postgres).
-- 2. Setelah selesai, jalankan /supabase/seed.sql untuk data awal produksi.
-- 3. Aktivasi admin pertama dilakukan melalui endpoint server-side
--    POST /api/auth/bootstrap menggunakan header x-bootstrap-token.
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 0. PENGUATAN PRIVILEGE SCHEMA PUBLIC
-- ----------------------------------------------------------------------------
revoke create on schema public from public, anon, authenticated;
grant usage on schema public to anon, authenticated, service_role;

-- ----------------------------------------------------------------------------
-- 1. STATUS BOOTSTRAP & DAFTAR ADMIN TERVERIFIKASI
-- ----------------------------------------------------------------------------
create table if not exists public.system_bootstrap (
  id boolean primary key default true check (id = true),
  admin_bootstrapped boolean not null default false,
  bootstrapped_user_id uuid references auth.users(id) on delete set null,
  bootstrapped_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null,
  role text not null default 'admin' check (role = 'admin'),
  is_active boolean not null default true,
  created_by uuid references auth.users(id) on delete set null,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_admin_users_active_role
  on public.admin_users (is_active, role);

-- ----------------------------------------------------------------------------
-- 2. PROFIL KALURAHAN (SINGLE-ROW)
-- ----------------------------------------------------------------------------
create table if not exists public.village_profile (
  id text primary key default 'kalurahan-monggol',
  name text not null,
  kapanewon text not null,
  kabupaten text not null,
  provinsi text not null,
  tagline text not null default '',
  short_description text not null default '',
  geography_overview text not null default '',
  area_overview text not null default '',
  history_summary text not null default '',
  history_paragraphs jsonb not null default '[]'::jsonb,
  vision text not null default '',
  missions jsonb not null default '[]'::jsonb,
  boundaries jsonb not null default '[]'::jsonb,
  office_address text not null default '',
  service_hours text not null default '',
  contact_phone text not null default '',
  contact_email text not null default '',
  contact_website text not null default '',
  lurah_name text not null default '',
  lurah_position text not null default 'Lurah Monggol',
  lurah_message text not null default '',
  lurah_extended_message jsonb not null default '[]'::jsonb,
  lurah_photo_url text,
  lurah_photo_caption text not null default '',
  lurah_cloudinary_public_id text,
  hero_photo_url text,
  hero_photo_alt text not null default '',
  hero_cloudinary_public_id text,
  area_photo_url text,
  area_photo_alt text not null default '',
  area_photo_caption text not null default '',
  area_cloudinary_public_id text,
  is_published boolean not null default false,
  internal_notes text,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 3. PEMERINTAHAN & PERANGKAT KALURAHAN (SOTK)
-- ----------------------------------------------------------------------------
create table if not exists public.officials (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  position text not null,
  tier text not null check (tier in ('Lurah', 'Sekretariat', 'Pelaksana Teknis', 'Kewilayahan')),
  unit text not null,
  duties_summary text not null default '',
  initials text not null,
  photo_url text,
  cloudinary_public_id text,
  display_order integer not null default 0,
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_timestamp timestamptz,
  is_prototype boolean not null default false,
  created_by uuid references auth.users(id) on delete set null,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_officials_public_order
  on public.officials (status, is_prototype, display_order);

-- ----------------------------------------------------------------------------
-- 4. INFOGRAFIS & STATISTIK WILAYAH
-- ----------------------------------------------------------------------------
create table if not exists public.infographics_summary (
  id text primary key,
  label text not null,
  value text not null,
  unit text not null default '',
  note text not null default '',
  display_order integer not null default 0,
  is_active boolean not null default true,
  is_prototype boolean not null default false,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.demographics (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('age', 'livelihood', 'education')),
  label text not null,
  count integer not null default 0 check (count >= 0),
  percentage numeric(5,2) not null default 0 check (percentage >= 0 and percentage <= 100),
  display_order integer not null default 0,
  is_active boolean not null default true,
  is_prototype boolean not null default false,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_demographics_public_cat
  on public.demographics (is_active, is_prototype, category, display_order);

create table if not exists public.padukuhan (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null unique,
  households_estimate integer not null default 0 check (households_estimate >= 0),
  population_estimate integer not null default 0 check (population_estimate >= 0),
  main_focus text not null default '',
  display_order integer not null default 0,
  is_active boolean not null default true,
  is_prototype boolean not null default false,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_padukuhan_public_order
  on public.padukuhan (is_active, is_prototype, display_order);

-- ----------------------------------------------------------------------------
-- 5. POTENSI KALURAHAN
-- ----------------------------------------------------------------------------
create table if not exists public.potentials (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  category text not null check (category in ('Pertanian', 'Peternakan', 'UMKM', 'Ekonomi Kreatif', 'Lingkungan', 'Potensi Masyarakat')),
  title text not null,
  short_description text not null default '',
  full_description text not null default '',
  highlights jsonb not null default '[]'::jsonb,
  location_note text not null default '',
  image_url text,
  cloudinary_public_id text,
  image_alt text not null default '',
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_timestamp timestamptz,
  is_prototype boolean not null default false,
  created_by uuid references auth.users(id) on delete set null,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_potentials_public_published
  on public.potentials (status, is_prototype, published_timestamp desc);

-- ----------------------------------------------------------------------------
-- 6. WISATA & BUDAYA
-- ----------------------------------------------------------------------------
create table if not exists public.tourism_spots (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  category text not null check (category in ('Wisata Alam', 'Budaya & Tradisi', 'Ruang Komunitas')),
  title text not null,
  location_label text not null default '',
  maps_url text,
  short_description text not null default '',
  editorial_narrative text not null default '',
  highlights jsonb not null default '[]'::jsonb,
  best_visit_time text not null default '',
  image_url text,
  cloudinary_public_id text,
  image_alt text not null default '',
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_timestamp timestamptz,
  is_prototype boolean not null default false,
  created_by uuid references auth.users(id) on delete set null,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_tourism_public_published
  on public.tourism_spots (status, is_prototype, published_timestamp desc);

-- ----------------------------------------------------------------------------
-- 7. BERITA & PENGUMUMAN
-- ----------------------------------------------------------------------------
create table if not exists public.news_articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  kind text not null default 'Berita' check (kind in ('Berita', 'Pengumuman')),
  title text not null,
  category text not null check (category in ('Pemerintahan', 'Kemasyarakatan', 'Pertanian', 'Budaya', 'Pelayanan Publik')),
  published_at text not null default '',
  published_timestamp timestamptz,
  read_time text not null default '3 menit baca',
  author_name text not null default 'Admin Kalurahan',
  author_id uuid references auth.users(id) on delete set null,
  excerpt text not null default '',
  content jsonb not null default '[]'::jsonb,
  status text not null default 'draft' check (status in ('draft', 'published')),
  featured boolean not null default false,
  image_url text,
  cloudinary_public_id text,
  image_alt text not null default '',
  image_caption text,
  is_prototype boolean not null default false,
  created_by uuid references auth.users(id) on delete set null,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_news_public_published
  on public.news_articles (status, is_prototype, published_timestamp desc);

-- ----------------------------------------------------------------------------
-- 8. UMKM & PRODUK LOKAL
-- ----------------------------------------------------------------------------
create table if not exists public.umkm_products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  business_name text not null,
  category text not null check (category in ('Pangan Olahan', 'Kerajinan', 'Wastra & Batik', 'Hasil Bumi')),
  short_description text not null default '',
  story text not null default '',
  availability_note text not null default '',
  contact_info text,
  location_address text,
  padukuhan_id uuid references public.padukuhan(id) on delete set null,
  image_url text,
  cloudinary_public_id text,
  image_alt text not null default '',
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_timestamp timestamptz,
  is_prototype boolean not null default false,
  created_by uuid references auth.users(id) on delete set null,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_umkm_public_published
  on public.umkm_products (status, is_prototype, published_timestamp desc);

-- ----------------------------------------------------------------------------
-- 9. GALERI DOKUMENTASI & MEDIA CLOUDINARY
-- ----------------------------------------------------------------------------
create table if not exists public.gallery_photos (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  category text not null check (category in ('Kegiatan Warga', 'Lanskap', 'Budaya', 'Karya Lokal')),
  date_label text not null default '',
  caption text not null default '',
  photographer text not null default 'Admin Kalurahan',
  aspect text not null default 'wide' check (aspect in ('wide', 'portrait', 'square')),
  image_url text not null,
  cloudinary_public_id text,
  image_alt text not null default '',
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_timestamp timestamptz,
  is_prototype boolean not null default false,
  created_by uuid references auth.users(id) on delete set null,
  updated_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_gallery_public_published
  on public.gallery_photos (status, is_prototype, published_timestamp desc);

-- ----------------------------------------------------------------------------
-- 9B. MIGRASI KOLOM TAMBAHAN UNTUK DATABASE YANG SUDAH ADA (IDEMPOTEN)
-- ----------------------------------------------------------------------------
alter table public.village_profile
  add column if not exists tagline text not null default '',
  add column if not exists short_description text not null default '',
  add column if not exists geography_overview text not null default '',
  add column if not exists area_overview text not null default '',
  add column if not exists history_summary text not null default '',
  add column if not exists history_paragraphs jsonb not null default '[]'::jsonb,
  add column if not exists vision text not null default '',
  add column if not exists missions jsonb not null default '[]'::jsonb,
  add column if not exists boundaries jsonb not null default '[]'::jsonb,
  add column if not exists office_address text not null default '',
  add column if not exists service_hours text not null default '',
  add column if not exists contact_phone text not null default '',
  add column if not exists contact_email text not null default '',
  add column if not exists contact_website text not null default '',
  add column if not exists lurah_name text not null default '',
  add column if not exists lurah_position text not null default 'Lurah Monggol',
  add column if not exists lurah_message text not null default '',
  add column if not exists lurah_extended_message jsonb not null default '[]'::jsonb,
  add column if not exists lurah_photo_url text,
  add column if not exists lurah_photo_caption text not null default '',
  add column if not exists lurah_cloudinary_public_id text,
  add column if not exists hero_photo_url text,
  add column if not exists hero_photo_alt text not null default '',
  add column if not exists hero_cloudinary_public_id text,
  add column if not exists area_photo_url text,
  add column if not exists area_photo_alt text not null default '',
  add column if not exists area_photo_caption text not null default '',
  add column if not exists area_cloudinary_public_id text,
  add column if not exists is_published boolean not null default false,
  add column if not exists internal_notes text,
  add column if not exists updated_by uuid references auth.users(id) on delete set null,
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

alter table public.officials
  add column if not exists duties_summary text not null default '',
  add column if not exists photo_url text,
  add column if not exists cloudinary_public_id text,
  add column if not exists display_order integer not null default 0,
  add column if not exists status text not null default 'draft',
  add column if not exists published_timestamp timestamptz,
  add column if not exists is_prototype boolean not null default false,
  add column if not exists created_by uuid references auth.users(id) on delete set null,
  add column if not exists updated_by uuid references auth.users(id) on delete set null,
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

alter table public.potentials
  add column if not exists short_description text not null default '',
  add column if not exists full_description text not null default '',
  add column if not exists highlights jsonb not null default '[]'::jsonb,
  add column if not exists location_note text not null default '',
  add column if not exists image_url text,
  add column if not exists cloudinary_public_id text,
  add column if not exists image_alt text not null default '',
  add column if not exists status text not null default 'draft',
  add column if not exists published_timestamp timestamptz,
  add column if not exists is_prototype boolean not null default false,
  add column if not exists created_by uuid references auth.users(id) on delete set null,
  add column if not exists updated_by uuid references auth.users(id) on delete set null,
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

alter table public.tourism_spots
  add column if not exists location_label text not null default '',
  add column if not exists maps_url text,
  add column if not exists short_description text not null default '',
  add column if not exists editorial_narrative text not null default '',
  add column if not exists highlights jsonb not null default '[]'::jsonb,
  add column if not exists best_visit_time text not null default '',
  add column if not exists image_url text,
  add column if not exists cloudinary_public_id text,
  add column if not exists image_alt text not null default '',
  add column if not exists status text not null default 'draft',
  add column if not exists published_timestamp timestamptz,
  add column if not exists is_prototype boolean not null default false,
  add column if not exists created_by uuid references auth.users(id) on delete set null,
  add column if not exists updated_by uuid references auth.users(id) on delete set null,
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

alter table public.news_articles
  add column if not exists kind text not null default 'Berita',
  add column if not exists published_at text not null default '',
  add column if not exists published_timestamp timestamptz,
  add column if not exists read_time text not null default '3 menit baca',
  add column if not exists author_name text not null default 'Admin Kalurahan',
  add column if not exists author_id uuid references auth.users(id) on delete set null,
  add column if not exists excerpt text not null default '',
  add column if not exists content jsonb not null default '[]'::jsonb,
  add column if not exists status text not null default 'draft',
  add column if not exists featured boolean not null default false,
  add column if not exists image_url text,
  add column if not exists cloudinary_public_id text,
  add column if not exists image_alt text not null default '',
  add column if not exists image_caption text,
  add column if not exists is_prototype boolean not null default false,
  add column if not exists created_by uuid references auth.users(id) on delete set null,
  add column if not exists updated_by uuid references auth.users(id) on delete set null,
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

alter table public.umkm_products
  add column if not exists short_description text not null default '',
  add column if not exists story text not null default '',
  add column if not exists availability_note text not null default '',
  add column if not exists contact_info text,
  add column if not exists location_address text,
  add column if not exists padukuhan_id uuid references public.padukuhan(id) on delete set null,
  add column if not exists image_url text,
  add column if not exists cloudinary_public_id text,
  add column if not exists image_alt text not null default '',
  add column if not exists status text not null default 'draft',
  add column if not exists published_timestamp timestamptz,
  add column if not exists is_prototype boolean not null default false,
  add column if not exists created_by uuid references auth.users(id) on delete set null,
  add column if not exists updated_by uuid references auth.users(id) on delete set null,
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

alter table public.gallery_photos
  add column if not exists date_label text not null default '',
  add column if not exists caption text not null default '',
  add column if not exists photographer text not null default 'Admin Kalurahan',
  add column if not exists aspect text not null default 'wide',
  add column if not exists cloudinary_public_id text,
  add column if not exists image_alt text not null default '',
  add column if not exists status text not null default 'draft',
  add column if not exists published_timestamp timestamptz,
  add column if not exists is_prototype boolean not null default false,
  add column if not exists created_by uuid references auth.users(id) on delete set null,
  add column if not exists updated_by uuid references auth.users(id) on delete set null,
  add column if not exists created_at timestamptz not null default now(),
  add column if not exists updated_at timestamptz not null default now();

-- ----------------------------------------------------------------------------
-- 10. FUNGSI HELPER OTORISASI & UTILITAS
-- ----------------------------------------------------------------------------
create or replace function public.is_kalurahan_admin()
returns boolean
language sql
stable
security definer
set search_path = pg_catalog, public, pg_temp
as $$
  select exists (
    select 1
    from public.admin_users a
    where a.user_id = auth.uid()
      and a.is_active = true
      and a.role = 'admin'
  );
$$;

create or replace function public.format_id_date(p_ts timestamptz)
returns text
language sql
stable
set search_path = pg_catalog, public, pg_temp
as $$
  select case
    when p_ts is null then ''
    else
      extract(day from (p_ts at time zone 'Asia/Jakarta'))::int::text
      || ' ' ||
      case extract(month from (p_ts at time zone 'Asia/Jakarta'))::int
        when 1 then 'Januari'
        when 2 then 'Februari'
        when 3 then 'Maret'
        when 4 then 'April'
        when 5 then 'Mei'
        when 6 then 'Juni'
        when 7 then 'Juli'
        when 8 then 'Agustus'
        when 9 then 'September'
        when 10 then 'Oktober'
        when 11 then 'November'
        when 12 then 'Desember'
      end
      || ' ' ||
      extract(year from (p_ts at time zone 'Asia/Jakarta'))::int::text
  end;
$$;

revoke all on function public.is_kalurahan_admin() from public, anon;
grant execute on function public.is_kalurahan_admin() to authenticated, service_role;

revoke all on function public.format_id_date(timestamptz) from public, anon;
grant execute on function public.format_id_date(timestamptz) to authenticated, service_role;

-- ----------------------------------------------------------------------------
-- 11. FUNGSI BOOTSTRAP ADMIN PERTAMA (SERVICE_ROLE ONLY)
-- ----------------------------------------------------------------------------
create or replace function public.bootstrap_first_admin(
  p_user_id uuid,
  p_email text,
  p_full_name text
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_boot public.system_bootstrap%rowtype;
  v_auth_email text;
  v_clean_email text;
  v_clean_name text;
  v_now timestamptz := pg_catalog.now();
begin
  if auth.role() <> 'service_role' then
    raise exception 'FORBIDDEN_BOOTSTRAP_ROLE: Bootstrap hanya dapat dijalankan oleh server.';
  end if;

  if p_user_id is null then
    raise exception 'INVALID_INPUT: Identitas user Auth wajib diisi.';
  end if;

  v_clean_email := pg_catalog.lower(pg_catalog.btrim(coalesce(p_email, '')));
  v_clean_name := pg_catalog.btrim(coalesce(p_full_name, ''));

  if v_clean_email = '' or pg_catalog.strpos(v_clean_email, '@') = 0 then
    raise exception 'INVALID_EMAIL: Email admin tidak valid.';
  end if;

  if v_clean_name = '' then
    raise exception 'INVALID_NAME: Nama lengkap admin wajib diisi.';
  end if;

  -- Validasi keberadaan & kecocokan email langsung pada auth.users
  select pg_catalog.lower(pg_catalog.btrim(u.email))
  into v_auth_email
  from auth.users u
  where u.id = p_user_id
    and u.deleted_at is null;

  if v_auth_email is null then
    raise exception 'AUTH_USER_NOT_FOUND: User Auth tidak ditemukan atau sudah dihapus.';
  end if;

  if v_auth_email <> v_clean_email then
    raise exception 'AUTH_EMAIL_MISMATCH: Email tidak cocok dengan akun Supabase Auth.';
  end if;

  -- Kunci atomik baris tunggal system_bootstrap untuk mencegah race condition
  insert into public.system_bootstrap (id, admin_bootstrapped)
  values (true, false)
  on conflict (id) do nothing;

  select *
  into v_boot
  from public.system_bootstrap sb
  where sb.id = true
  for update;

  if v_boot.admin_bootstrapped then
    raise exception 'BOOTSTRAP_ALREADY_COMPLETED: Akun admin awal sudah pernah diaktivasi.';
  end if;

  if exists (select 1 from public.admin_users) then
    raise exception 'ADMIN_ALREADY_EXISTS: Tabel admin_users sudah memiliki akun admin.';
  end if;

  insert into public.admin_users (
    user_id,
    email,
    full_name,
    role,
    is_active,
    created_by,
    updated_by
  )
  values (
    p_user_id,
    v_clean_email,
    v_clean_name,
    'admin',
    true,
    p_user_id,
    p_user_id
  );

  update public.system_bootstrap
  set
    admin_bootstrapped = true,
    bootstrapped_user_id = p_user_id,
    bootstrapped_at = v_now,
    updated_at = v_now
  where id = true;

  return pg_catalog.jsonb_build_object(
    'user_id', p_user_id,
    'email', v_clean_email,
    'full_name', v_clean_name,
    'role', 'admin',
    'bootstrapped_at', v_now
  );
end;
$$;

revoke all on function public.bootstrap_first_admin(uuid, text, text) from public, anon, authenticated;
grant execute on function public.bootstrap_first_admin(uuid, text, text) to service_role;

-- ----------------------------------------------------------------------------
-- 12. TRIGGER AUDIT TRAIL & INTEGRITAS PUBLIKASI
-- ----------------------------------------------------------------------------
create or replace function public.enforce_ops_updated_by()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
begin
  if tg_op = 'UPDATE' then
    new.created_at := old.created_at;
  end if;
  new.updated_at := pg_catalog.now();

  if v_uid is not null then
    if not public.is_kalurahan_admin() then
      raise exception 'FORBIDDEN_ADMIN: Akses admin aktif diperlukan.';
    end if;
    new.updated_by := v_uid;
  end if;

  return new;
end;
$$;

create or replace function public.enforce_content_publish_and_audit()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
begin
  new.updated_at := pg_catalog.now();

  if v_uid is not null then
    if not public.is_kalurahan_admin() then
      raise exception 'FORBIDDEN_ADMIN: Pengguna tidak terdaftar sebagai admin aktif.';
    end if;

    if tg_op = 'INSERT' then
      new.created_by := v_uid;
      new.updated_by := v_uid;
    elsif tg_op = 'UPDATE' then
      new.created_at := old.created_at;
      new.created_by := old.created_by;
      new.updated_by := v_uid;
    end if;
  else
    -- Jalur SQL Editor / service_role tanpa JWT user
    if tg_op = 'UPDATE' then
      new.created_at := old.created_at;
      new.created_by := old.created_by;
    end if;
  end if;

  -- Sinkronisasi published_timestamp secara konsisten
  if tg_op = 'INSERT' then
    if new.status = 'published' then
      new.published_timestamp := coalesce(new.published_timestamp, pg_catalog.now());
    else
      new.published_timestamp := null;
    end if;
  elsif tg_op = 'UPDATE' then
    if old.status <> 'published' and new.status = 'published' then
      new.published_timestamp := coalesce(new.published_timestamp, pg_catalog.now());
    elsif new.status = 'draft' then
      new.published_timestamp := null;
    else
      new.published_timestamp := coalesce(new.published_timestamp, old.published_timestamp);
    end if;
  end if;

  return new;
end;
$$;

create or replace function public.enforce_news_article_fields()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
begin
  if tg_op = 'INSERT' then
    if v_uid is not null then
      new.author_id := v_uid;
    end if;
  elsif tg_op = 'UPDATE' then
    if v_uid is not null then
      new.author_id := coalesce(old.author_id, v_uid);
    end if;
  end if;

  -- Sinkronkan published_at (text) dari published_timestamp (sumber waktu utama)
  if new.status = 'published' and new.published_timestamp is not null then
    if pg_catalog.btrim(coalesce(new.published_at, '')) = ''
       or (tg_op = 'UPDATE' and old.status is distinct from 'published') then
      new.published_at := public.format_id_date(new.published_timestamp);
    end if;
  end if;

  return new;
end;
$$;

create or replace function public.enforce_admin_users_guard()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_uid uuid := auth.uid();
  v_auth_email text;
  v_remaining_active integer;
begin
  if v_uid is not null and not public.is_kalurahan_admin() then
    raise exception 'FORBIDDEN_ADMIN: Pengelolaan admin_users memerlukan akun admin aktif.';
  end if;

  if tg_op in ('INSERT', 'UPDATE') then
    new.email := pg_catalog.lower(pg_catalog.btrim(new.email));
    new.full_name := pg_catalog.btrim(new.full_name);
    new.role := 'admin';
    new.updated_at := pg_catalog.now();

    -- Validasi identitas & kecocokan email terhadap auth.users
    select pg_catalog.lower(pg_catalog.btrim(u.email))
    into v_auth_email
    from auth.users u
    where u.id = new.user_id
      and u.deleted_at is null;

    if v_auth_email is null then
      raise exception 'AUTH_USER_NOT_FOUND: user_id tidak valid atau akun Auth tidak aktif.';
    end if;

    if v_auth_email <> new.email then
      raise exception 'AUTH_EMAIL_MISMATCH: Email harus sesuai dengan akun Supabase Auth.';
    end if;
  end if;

  if tg_op = 'INSERT' then
    if v_uid is not null then
      new.created_by := v_uid;
      new.updated_by := v_uid;
    end if;
    return new;
  elsif tg_op = 'UPDATE' then
    -- Lindungi user_id dan metadata pembuatan agar tidak diubah sembarangan
    new.user_id := old.user_id;
    new.created_at := old.created_at;
    new.created_by := old.created_by;
    if v_uid is not null then
      new.updated_by := v_uid;
    end if;

    if old.is_active = true and new.is_active = false then
      -- Kunci baris admin aktif secara atomik terhadap kondisi concurrency
      perform 1
      from public.admin_users a
      where a.is_active = true
        and a.role = 'admin'
      for update;

      select count(*)
      into v_remaining_active
      from public.admin_users a
      where a.is_active = true
        and a.role = 'admin'
        and a.user_id <> old.user_id;

      if v_remaining_active = 0 then
        raise exception 'LAST_ACTIVE_ADMIN: Tidak boleh menonaktifkan admin aktif terakhir.';
      end if;
    end if;
    return new;
  elsif tg_op = 'DELETE' then
    if old.is_active = true then
      perform 1
      from public.admin_users a
      where a.is_active = true
        and a.role = 'admin'
      for update;

      select count(*)
      into v_remaining_active
      from public.admin_users a
      where a.is_active = true
        and a.role = 'admin'
        and a.user_id <> old.user_id;

      if v_remaining_active = 0 then
        raise exception 'LAST_ACTIVE_ADMIN: Tidak boleh menghapus admin aktif terakhir.';
      end if;
    end if;
    return old;
  end if;

  return null;
end;
$$;

revoke all on function public.enforce_ops_updated_by() from public, anon, authenticated;
revoke all on function public.enforce_content_publish_and_audit() from public, anon, authenticated;
revoke all on function public.enforce_news_article_fields() from public, anon, authenticated;
revoke all on function public.enforce_admin_users_guard() from public, anon, authenticated;

-- Pemasangan trigger (trg_01 / trg_02 menjamin urutan alfabetis)
drop trigger if exists trg_01_admin_users_guard on public.admin_users;
create trigger trg_01_admin_users_guard
  before insert or update or delete on public.admin_users
  for each row execute function public.enforce_admin_users_guard();

drop trigger if exists trg_01_village_profile_audit on public.village_profile;
create trigger trg_01_village_profile_audit
  before insert or update on public.village_profile
  for each row execute function public.enforce_ops_updated_by();

drop trigger if exists trg_01_infographics_audit on public.infographics_summary;
create trigger trg_01_infographics_audit
  before insert or update on public.infographics_summary
  for each row execute function public.enforce_ops_updated_by();

drop trigger if exists trg_01_demographics_audit on public.demographics;
create trigger trg_01_demographics_audit
  before insert or update on public.demographics
  for each row execute function public.enforce_ops_updated_by();

drop trigger if exists trg_01_padukuhan_audit on public.padukuhan;
create trigger trg_01_padukuhan_audit
  before insert or update on public.padukuhan
  for each row execute function public.enforce_ops_updated_by();

drop trigger if exists trg_01_officials_audit on public.officials;
create trigger trg_01_officials_audit
  before insert or update on public.officials
  for each row execute function public.enforce_content_publish_and_audit();

drop trigger if exists trg_01_potentials_audit on public.potentials;
create trigger trg_01_potentials_audit
  before insert or update on public.potentials
  for each row execute function public.enforce_content_publish_and_audit();

drop trigger if exists trg_01_tourism_audit on public.tourism_spots;
create trigger trg_01_tourism_audit
  before insert or update on public.tourism_spots
  for each row execute function public.enforce_content_publish_and_audit();

drop trigger if exists trg_01_news_audit on public.news_articles;
create trigger trg_01_news_audit
  before insert or update on public.news_articles
  for each row execute function public.enforce_content_publish_and_audit();

drop trigger if exists trg_02_news_fields on public.news_articles;
create trigger trg_02_news_fields
  before insert or update on public.news_articles
  for each row execute function public.enforce_news_article_fields();

drop trigger if exists trg_01_umkm_audit on public.umkm_products;
create trigger trg_01_umkm_audit
  before insert or update on public.umkm_products
  for each row execute function public.enforce_content_publish_and_audit();

drop trigger if exists trg_01_gallery_audit on public.gallery_photos;
create trigger trg_01_gallery_audit
  before insert or update on public.gallery_photos
  for each row execute function public.enforce_content_publish_and_audit();

-- ----------------------------------------------------------------------------
-- 13. RPC PUBLIKASI KONTEN (ADMIN TERVERIFIKASI / SERVICE_ROLE)
-- ----------------------------------------------------------------------------
create or replace function public.publish_content_item(
  p_table text,
  p_id uuid,
  p_publish boolean default true,
  p_mark_non_prototype boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_status text := case when p_publish then 'published' else 'draft' end;
  v_updated_id uuid;
  v_pub_ts timestamptz;
begin
  if auth.role() <> 'service_role' and not public.is_kalurahan_admin() then
    raise exception 'FORBIDDEN_ADMIN: Hanya admin aktif yang dapat memublikasikan atau menarik publikasi konten.';
  end if;

  if p_table not in (
    'officials',
    'potentials',
    'tourism_spots',
    'news_articles',
    'umkm_products',
    'gallery_photos'
  ) then
    raise exception 'INVALID_TABLE: Tabel % tidak didukung.', p_table;
  end if;

  execute pg_catalog.format(
    'update public.%I
     set status = $1,
         published_timestamp = case when $1 = ''published'' then coalesce(published_timestamp, pg_catalog.now()) else null end,
         is_prototype = case when $2 then false else is_prototype end,
         updated_by = coalesce(auth.uid(), updated_by),
         updated_at = pg_catalog.now()
     where id = $3
     returning id, published_timestamp',
    p_table
  )
  into v_updated_id, v_pub_ts
  using v_status, p_mark_non_prototype, p_id;

  if v_updated_id is null then
    raise exception 'NOT_FOUND: Item % pada tabel % tidak ditemukan.', p_id, p_table;
  end if;

  return pg_catalog.jsonb_build_object(
    'table', p_table,
    'id', v_updated_id,
    'status', v_status,
    'published_timestamp', v_pub_ts
  );
end;
$$;

revoke all on function public.publish_content_item(text, uuid, boolean, boolean) from public, anon;
grant execute on function public.publish_content_item(text, uuid, boolean, boolean) to authenticated, service_role;

-- ----------------------------------------------------------------------------
-- 14. AKTIVASI RLS & KEBIJAKAN PER-TABEL
-- ----------------------------------------------------------------------------
alter table public.system_bootstrap enable row level security;
alter table public.admin_users enable row level security;
alter table public.village_profile enable row level security;
alter table public.officials enable row level security;
alter table public.infographics_summary enable row level security;
alter table public.demographics enable row level security;
alter table public.padukuhan enable row level security;
alter table public.potentials enable row level security;
alter table public.tourism_spots enable row level security;
alter table public.news_articles enable row level security;
alter table public.umkm_products enable row level security;
alter table public.gallery_photos enable row level security;

-- Cabut seluruh akses langsung anon pada semua 12 tabel induk
revoke all on public.system_bootstrap from public, anon, authenticated;
grant all on public.system_bootstrap to service_role;

revoke all on public.admin_users from public, anon;
revoke all on public.village_profile from public, anon;
revoke all on public.officials from public, anon;
revoke all on public.infographics_summary from public, anon;
revoke all on public.demographics from public, anon;
revoke all on public.padukuhan from public, anon;
revoke all on public.potentials from public, anon;
revoke all on public.tourism_spots from public, anon;
revoke all on public.news_articles from public, anon;
revoke all on public.umkm_products from public, anon;
revoke all on public.gallery_photos from public, anon;

grant select, insert, update, delete on public.admin_users to authenticated, service_role;
grant select, insert, update, delete on public.village_profile to authenticated, service_role;
grant select, insert, update, delete on public.officials to authenticated, service_role;
grant select, insert, update, delete on public.infographics_summary to authenticated, service_role;
grant select, insert, update, delete on public.demographics to authenticated, service_role;
grant select, insert, update, delete on public.padukuhan to authenticated, service_role;
grant select, insert, update, delete on public.potentials to authenticated, service_role;
grant select, insert, update, delete on public.tourism_spots to authenticated, service_role;
grant select, insert, update, delete on public.news_articles to authenticated, service_role;
grant select, insert, update, delete on public.umkm_products to authenticated, service_role;
grant select, insert, update, delete on public.gallery_photos to authenticated, service_role;

-- Bersihkan policy lama yang berpotensi membuka akses publik
drop policy if exists "admin_users_select_self" on public.admin_users;
drop policy if exists "admin_users_admin_all" on public.admin_users;
drop policy if exists "public_read_village_profile" on public.village_profile;
drop policy if exists "admin_manage_village_profile" on public.village_profile;
drop policy if exists "village_profile_admin_all" on public.village_profile;
drop policy if exists "public_read_officials" on public.officials;
drop policy if exists "admin_manage_officials" on public.officials;
drop policy if exists "officials_admin_all" on public.officials;
drop policy if exists "public_read_infographics_summary" on public.infographics_summary;
drop policy if exists "admin_manage_infographics_summary" on public.infographics_summary;
drop policy if exists "infographics_summary_admin_all" on public.infographics_summary;
drop policy if exists "public_read_demographics" on public.demographics;
drop policy if exists "admin_manage_demographics" on public.demographics;
drop policy if exists "demographics_admin_all" on public.demographics;
drop policy if exists "public_read_padukuhan" on public.padukuhan;
drop policy if exists "admin_manage_padukuhan" on public.padukuhan;
drop policy if exists "padukuhan_admin_all" on public.padukuhan;
drop policy if exists "public_read_potentials" on public.potentials;
drop policy if exists "admin_manage_potentials" on public.potentials;
drop policy if exists "potentials_admin_all" on public.potentials;
drop policy if exists "public_read_tourism_spots" on public.tourism_spots;
drop policy if exists "admin_manage_tourism_spots" on public.tourism_spots;
drop policy if exists "tourism_spots_admin_all" on public.tourism_spots;
drop policy if exists "public_read_published_news" on public.news_articles;
drop policy if exists "admin_manage_news_articles" on public.news_articles;
drop policy if exists "news_articles_admin_all" on public.news_articles;
drop policy if exists "public_read_umkm_products" on public.umkm_products;
drop policy if exists "admin_manage_umkm_products" on public.umkm_products;
drop policy if exists "umkm_products_admin_all" on public.umkm_products;
drop policy if exists "public_read_gallery_photos" on public.gallery_photos;
drop policy if exists "admin_manage_gallery_photos" on public.gallery_photos;
drop policy if exists "gallery_photos_admin_all" on public.gallery_photos;

-- Kebijakan RLS seragam untuk 11 tabel CMS: hanya admin aktif (role='admin' & is_active=true)
create policy "admin_users_admin_all"
  on public.admin_users for all
  to authenticated
  using (public.is_kalurahan_admin())
  with check (public.is_kalurahan_admin());

create policy "village_profile_admin_all"
  on public.village_profile for all
  to authenticated
  using (public.is_kalurahan_admin())
  with check (public.is_kalurahan_admin());

create policy "officials_admin_all"
  on public.officials for all
  to authenticated
  using (public.is_kalurahan_admin())
  with check (public.is_kalurahan_admin());

create policy "infographics_summary_admin_all"
  on public.infographics_summary for all
  to authenticated
  using (public.is_kalurahan_admin())
  with check (public.is_kalurahan_admin());

create policy "demographics_admin_all"
  on public.demographics for all
  to authenticated
  using (public.is_kalurahan_admin())
  with check (public.is_kalurahan_admin());

create policy "padukuhan_admin_all"
  on public.padukuhan for all
  to authenticated
  using (public.is_kalurahan_admin())
  with check (public.is_kalurahan_admin());

create policy "potentials_admin_all"
  on public.potentials for all
  to authenticated
  using (public.is_kalurahan_admin())
  with check (public.is_kalurahan_admin());

create policy "tourism_spots_admin_all"
  on public.tourism_spots for all
  to authenticated
  using (public.is_kalurahan_admin())
  with check (public.is_kalurahan_admin());

create policy "news_articles_admin_all"
  on public.news_articles for all
  to authenticated
  using (public.is_kalurahan_admin())
  with check (public.is_kalurahan_admin());

create policy "umkm_products_admin_all"
  on public.umkm_products for all
  to authenticated
  using (public.is_kalurahan_admin())
  with check (public.is_kalurahan_admin());

create policy "gallery_photos_admin_all"
  on public.gallery_photos for all
  to authenticated
  using (public.is_kalurahan_admin())
  with check (public.is_kalurahan_admin());

-- ----------------------------------------------------------------------------
-- 15. 10 PUBLIC VIEWS (KOLOM EKSPLISIT — TANPA KOLOM INTERNAL/AUDIT)
-- ----------------------------------------------------------------------------
drop view if exists public.public_village_profile;
create view public.public_village_profile
with (security_invoker = false, security_barrier = true) as
select
  id,
  name,
  kapanewon,
  kabupaten,
  provinsi,
  tagline,
  short_description,
  geography_overview,
  area_overview,
  history_summary,
  history_paragraphs,
  vision,
  missions,
  boundaries,
  office_address,
  service_hours,
  contact_phone,
  contact_email,
  contact_website,
  lurah_name,
  lurah_position,
  lurah_message,
  lurah_extended_message,
  lurah_photo_url,
  lurah_photo_caption,
  hero_photo_url,
  hero_photo_alt,
  area_photo_url,
  area_photo_alt,
  area_photo_caption
from public.village_profile
where is_published = true;

drop view if exists public.public_officials;
create view public.public_officials
with (security_invoker = false, security_barrier = true) as
select
  id,
  full_name,
  position,
  tier,
  unit,
  duties_summary,
  initials,
  photo_url,
  display_order
from public.officials
where status = 'published'
  and is_prototype = false;

drop view if exists public.public_infographics_summary;
create view public.public_infographics_summary
with (security_invoker = false, security_barrier = true) as
select
  id,
  label,
  value,
  unit,
  note,
  display_order
from public.infographics_summary
where is_active = true
  and is_prototype = false;

drop view if exists public.public_demographics;
create view public.public_demographics
with (security_invoker = false, security_barrier = true) as
select
  id,
  category,
  label,
  count,
  percentage,
  display_order
from public.demographics
where is_active = true
  and is_prototype = false;

drop view if exists public.public_padukuhan;
create view public.public_padukuhan
with (security_invoker = false, security_barrier = true) as
select
  id,
  slug,
  name,
  households_estimate,
  population_estimate,
  main_focus,
  display_order
from public.padukuhan
where is_active = true
  and is_prototype = false;

drop view if exists public.public_potentials;
create view public.public_potentials
with (security_invoker = false, security_barrier = true) as
select
  id,
  slug,
  category,
  title,
  short_description,
  full_description,
  highlights,
  location_note,
  image_url,
  image_alt,
  published_timestamp
from public.potentials
where status = 'published'
  and is_prototype = false;

drop view if exists public.public_tourism_spots;
create view public.public_tourism_spots
with (security_invoker = false, security_barrier = true) as
select
  id,
  slug,
  category,
  title,
  location_label,
  maps_url,
  short_description,
  editorial_narrative,
  highlights,
  best_visit_time,
  image_url,
  image_alt,
  published_timestamp
from public.tourism_spots
where status = 'published'
  and is_prototype = false;

drop view if exists public.public_news_articles;
create view public.public_news_articles
with (security_invoker = false, security_barrier = true) as
select
  id,
  slug,
  kind,
  title,
  category,
  published_at,
  published_timestamp,
  read_time,
  author_name,
  excerpt,
  content,
  featured,
  image_url,
  image_alt,
  image_caption
from public.news_articles
where status = 'published'
  and is_prototype = false;

drop view if exists public.public_umkm_products;
create view public.public_umkm_products
with (security_invoker = false, security_barrier = true) as
select
  id,
  slug,
  name,
  business_name,
  category,
  short_description,
  story,
  availability_note,
  contact_info,
  location_address,
  padukuhan_id,
  image_url,
  image_alt,
  published_timestamp
from public.umkm_products
where status = 'published'
  and is_prototype = false;

drop view if exists public.public_gallery_photos;
create view public.public_gallery_photos
with (security_invoker = false, security_barrier = true) as
select
  id,
  slug,
  title,
  category,
  date_label,
  caption,
  photographer,
  aspect,
  image_url,
  image_alt,
  published_timestamp
from public.gallery_photos
where status = 'published'
  and is_prototype = false;

-- Pastikan view hanya dimiliki oleh postgres agar konsisten terhadap RLS & hak tabel sumber
alter view public.public_village_profile owner to postgres;
alter view public.public_officials owner to postgres;
alter view public.public_infographics_summary owner to postgres;
alter view public.public_demographics owner to postgres;
alter view public.public_padukuhan owner to postgres;
alter view public.public_potentials owner to postgres;
alter view public.public_tourism_spots owner to postgres;
alter view public.public_news_articles owner to postgres;
alter view public.public_umkm_products owner to postgres;
alter view public.public_gallery_photos owner to postgres;

revoke all on public.public_village_profile from public, anon, authenticated;
revoke all on public.public_officials from public, anon, authenticated;
revoke all on public.public_infographics_summary from public, anon, authenticated;
revoke all on public.public_demographics from public, anon, authenticated;
revoke all on public.public_padukuhan from public, anon, authenticated;
revoke all on public.public_potentials from public, anon, authenticated;
revoke all on public.public_tourism_spots from public, anon, authenticated;
revoke all on public.public_news_articles from public, anon, authenticated;
revoke all on public.public_umkm_products from public, anon, authenticated;
revoke all on public.public_gallery_photos from public, anon, authenticated;

grant select on public.public_village_profile to anon, authenticated, service_role;
grant select on public.public_officials to anon, authenticated, service_role;
grant select on public.public_infographics_summary to anon, authenticated, service_role;
grant select on public.public_demographics to anon, authenticated, service_role;
grant select on public.public_padukuhan to anon, authenticated, service_role;
grant select on public.public_potentials to anon, authenticated, service_role;
grant select on public.public_tourism_spots to anon, authenticated, service_role;
grant select on public.public_news_articles to anon, authenticated, service_role;
grant select on public.public_umkm_products to anon, authenticated, service_role;
grant select on public.public_gallery_photos to anon, authenticated, service_role;

notify pgrst, 'reload schema';
