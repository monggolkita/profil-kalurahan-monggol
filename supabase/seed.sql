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

-- 3. Daftar 9 Padukuhan Resmi Kalurahan Monggol
insert into public.padukuhan (
  slug,
  name,
  households_estimate,
  population_estimate,
  main_focus,
  display_order,
  is_active,
  is_prototype
)
values
  ('padukuhan-baros-lor', 'Padukuhan Baros Lor', 160, 520, 'Pertanian Tegalan & Kemasyarakatan', 1, true, false),
  ('padukuhan-baros-kidul', 'Padukuhan Baros Kidul', 155, 505, 'Pertanian Palawija & Peternakan', 2, true, false),
  ('padukuhan-dilatan', 'Padukuhan Dilatan', 145, 480, 'Pertanian & Usaha Mikro Warga', 3, true, false),
  ('padukuhan-mojosari', 'Padukuhan Mojosari', 150, 495, 'Pengolahan Pangan & Perkebunan', 4, true, false),
  ('padukuhan-sawah', 'Padukuhan Sawah', 148, 485, 'Pertanian & Hutan Rakyat', 5, true, false),
  ('padukuhan-ngelo', 'Padukuhan Ngelo', 142, 470, 'Peternakan Rakyat & Kerajinan', 6, true, false),
  ('padukuhan-bulurejo', 'Padukuhan Bulurejo', 158, 515, 'Pertanian Terasering & Ekonomi Lokal', 7, true, false),
  ('padukuhan-monggol', 'Padukuhan Monggol', 180, 585, 'Pusat Pemerintahan Kalurahan & UMKM', 8, true, false),
  ('padukuhan-bacak', 'Padukuhan Bacak', 182, 595, 'Konservasi Karst & Budaya Masyarakat', 9, true, false)
on conflict (slug) do nothing;
