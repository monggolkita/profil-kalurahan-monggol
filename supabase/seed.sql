-- ============================================================================
-- SEED PRODUCTION (MINIMAL & IDEMPOTEN)
-- Jalankan pada database production setelah /supabase/schema.sql.
-- Tidak memuat konten demo, berita contoh, atau angka statistik fiktif.
-- ============================================================================

-- 1. Status Bootstrap Admin Pertama
insert into public.system_bootstrap (id, admin_bootstrapped)
values (true, false)
on conflict (id) do nothing;

-- 2. Baris Profil Awal Kalurahan Monggol (belum dipublikasikan sampai dilengkapi Admin)
insert into public.village_profile (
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
  is_published,
  internal_notes
)
values (
  'kalurahan-monggol',
  'Kalurahan Monggol',
  'Saptosari',
  'Gunungkidul',
  'Daerah Istimewa Yogyakarta',
  'Portal Informasi Resmi Kalurahan Monggol',
  '',
  '',
  '',
  '',
  '[]'::jsonb,
  '',
  '[]'::jsonb,
  '[]'::jsonb,
  '',
  '',
  '',
  '',
  '',
  '',
  'Lurah Monggol',
  '',
  '[]'::jsonb,
  false,
  'Profil awal hasil seed production. Lengkapi seluruh data resmi melalui CMS Admin sebelum mengubah status publikasi menjadi terbit.'
)
on conflict (id) do nothing;
