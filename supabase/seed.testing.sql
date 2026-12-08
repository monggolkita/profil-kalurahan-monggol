-- ============================================================================
-- SEED TESTING / STAGING (JANGAN JALANKAN DI PRODUCTION)
-- Digunakan untuk menguji filter public view, status draft/published,
-- flag is_prototype, serta relasi foreign key pada lingkungan uji.
-- ============================================================================

-- 1. Padukuhan Uji
insert into public.padukuhan (
  slug, name, households_estimate, population_estimate, main_focus, display_order, is_active, is_prototype
)
values
  ('padukuhan-uji-aktif', 'Padukuhan Uji Aktif', 100, 350, 'Pengujian Data Wilayah', 1, true, false),
  ('padukuhan-uji-proto', 'Padukuhan Uji Prototype', 50, 150, 'Pengujian Filter Prototype', 2, true, true)
on conflict (slug) do nothing;

-- 2. Berita Uji: Published non-prototype, Draft, dan Published prototype
insert into public.news_articles (
  slug, kind, title, category, published_at, published_timestamp,
  author_name, excerpt, content, status, image_alt, is_prototype
)
values
  (
    'uji-berita-published',
    'Berita',
    'Uji Berita Dipublikasikan',
    'Pemerintahan',
    '4 Desember 2026',
    now(),
    'Tim Pengujian',
    'Baris uji status published dan bukan prototype.',
    '["Konten uji publik."]'::jsonb,
    'published',
    'Ilustrasi uji berita publik',
    false
  ),
  (
    'uji-berita-draft',
    'Berita',
    'Uji Berita Draft',
    'Pemerintahan',
    '',
    null,
    'Tim Pengujian',
    'Baris uji status draft yang wajib tersembunyi dari anon.',
    '["Konten draft rahasia."]'::jsonb,
    'draft',
    'Ilustrasi uji draft',
    false
  ),
  (
    'uji-berita-prototype',
    'Berita',
    'Uji Berita Prototype',
    'Pemerintahan',
    '4 Desember 2026',
    now(),
    'Tim Pengujian',
    'Baris uji prototype yang wajib tersembunyi dari anon meski published.',
    '["Konten prototype."]'::jsonb,
    'published',
    'Ilustrasi uji prototype',
    true
  )
on conflict (slug) do nothing;

-- 3. Produk UMKM Uji dengan FK padukuhan_id
insert into public.umkm_products (
  slug, name, business_name, category, short_description, story, availability_note,
  padukuhan_id, image_alt, status, published_timestamp, is_prototype
)
select
  'uji-produk-umkm',
  'Produk Uji UMKM',
  'Usaha Uji',
  'Pangan Olahan',
  'Produk uji relasi padukuhan_id.',
  'Cerita uji.',
  'Untuk pengujian RLS.',
  p.id,
  'Foto produk uji',
  'published',
  now(),
  false
from public.padukuhan p
where p.slug = 'padukuhan-uji-aktif'
on conflict (slug) do nothing;
