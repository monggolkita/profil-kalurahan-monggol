-- ============================================================================
-- VERIFIKASI KEAMANAN RLS, GRANT/REVOKE, DAN PUBLIC VIEWS
-- Jalankan dalam transaksi (BEGIN ... ROLLBACK) di SQL Editor / psql
-- setelah /supabase/schema.sql dan /supabase/seed.testing.sql dijalankan.
-- ============================================================================

begin;

-- 1. Verifikasi struktur & kepemilikan public views
do $$
declare
  v_count int;
begin
  select count(*) into v_count
  from pg_views
  where schemaname = 'public'
    and viewname in (
      'public_village_profile',
      'public_officials',
      'public_infographics_summary',
      'public_demographics',
      'public_padukuhan',
      'public_potentials',
      'public_tourism_spots',
      'public_news_articles',
      'public_umkm_products',
      'public_gallery_photos'
    )
    and viewowner = 'postgres';

  if v_count <> 10 then
    raise exception 'TEST_FAILED: Tidak semua 10 public view dimiliki oleh postgres (ditemukan %).', v_count;
  end if;
end $$;

-- 2. Verifikasi kolom sensitif tidak ada di public_village_profile
do $$
begin
  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'public_village_profile'
      and column_name in ('internal_notes', 'lurah_cloudinary_public_id', 'updated_by', 'is_published')
  ) then
    raise exception 'TEST_FAILED: Kolom internal masih terekspos pada public_village_profile.';
  end if;
end $$;

-- 3. Verifikasi anon TIDAK punya SELECT pada tabel induk & TIDAK punya CREATE pada schema public
do $$
begin
  if has_schema_privilege('anon', 'public', 'CREATE') then
    raise exception 'TEST_FAILED: anon masih memiliki CREATE di schema public.';
  end if;
  if has_schema_privilege('authenticated', 'public', 'CREATE') then
    raise exception 'TEST_FAILED: authenticated masih memiliki CREATE di schema public.';
  end if;
  if has_table_privilege('anon', 'public.village_profile', 'SELECT')
     or has_table_privilege('anon', 'public.news_articles', 'SELECT')
     or has_table_privilege('anon', 'public.admin_users', 'SELECT')
     or has_table_privilege('anon', 'public.system_bootstrap', 'SELECT') then
    raise exception 'TEST_FAILED: anon masih memiliki akses langsung ke tabel induk.';
  end if;
  if has_function_privilege('anon', 'public.is_kalurahan_admin()', 'EXECUTE')
     or has_function_privilege('anon', 'public.bootstrap_first_admin(uuid,text,text)', 'EXECUTE')
     or has_function_privilege('anon', 'public.publish_content_item(text,uuid,boolean,boolean)', 'EXECUTE') then
    raise exception 'TEST_FAILED: anon masih dapat mengeksekusi fungsi internal.';
  end if;
  if has_function_privilege('authenticated', 'public.bootstrap_first_admin(uuid,text,text)', 'EXECUTE') then
    raise exception 'TEST_FAILED: authenticated dapat mengeksekusi bootstrap_first_admin.';
  end if;
end $$;

-- 4. Uji pembacaan anon melalui public_news_articles (hanya published & non-prototype)
set local role anon;
do $$
declare
  v_pub_cnt int;
  v_hidden_cnt int;
begin
  select count(*) into v_pub_cnt
  from public.public_news_articles
  where slug = 'uji-berita-published';

  select count(*) into v_hidden_cnt
  from public.public_news_articles
  where slug in ('uji-berita-draft', 'uji-berita-prototype');

  if v_pub_cnt <> 1 or v_hidden_cnt <> 0 then
    raise exception 'TEST_FAILED: Filter anon pada public_news_articles salah (pub=%, hidden=%).', v_pub_cnt, v_hidden_cnt;
  end if;
end $$;
reset role;

-- 5. Uji user authenticated non-admin tidak dapat membaca tabel internal
set local role authenticated;
select set_config('request.jwt.claims', json_build_object('sub', gen_random_uuid()::text, 'role', 'authenticated')::text, true);
do $$
declare
  v_cnt int;
begin
  select count(*) into v_cnt from public.news_articles;
  if v_cnt <> 0 then
    raise exception 'TEST_FAILED: User non-admin masih dapat membaca news_articles.';
  end if;
end $$;
reset role;

rollback;
