import type { SupabaseClient } from '@supabase/supabase-js';
import { INITIAL_VILLAGE_DB, REAL_MONGGOL_PADUKUHAN } from '@/src/data/monggolData';
import type {
  AdminUser,
  GalleryPhoto,
  InfographicsData,
  NewsArticle,
  Official,
  PadukuhanSummary,
  PublishStatus,
  TourismSpot,
  UmkmProduct,
  VillageDatabase,
  VillagePotential,
  VillageProfile,
} from '@/src/types/village';
import {
  createSupabaseAuthedClient,
  createSupabaseServiceClient,
  isLocalFallbackAllowed,
  isSupabaseServerConfigured,
} from './authServer';
import {
  readLocalDb,
  sanitizeHttpUrl,
  sanitizeSlug,
  shortId,
  writeLocalDb,
} from './dbStore';

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export type PublishableTable =
  | 'officials'
  | 'potentials'
  | 'tourism_spots'
  | 'news_articles'
  | 'umkm_products'
  | 'gallery_photos';

const SITE_MEDIA_HERO_ID = '__site_media_hero__';
const SITE_MEDIA_AREA_ID = '__site_media_area__';
const SITE_MEDIA_IDS = new Set([SITE_MEDIA_HERO_ID, SITE_MEDIA_AREA_ID]);
const LEGACY_DUMMY_PADUKUHAN_RE = /^Padukuhan Monggol (?:I|II|III|IV|V|VI|VII|VIII|IX|X)$/i;

async function ensureRealMonggolPadukuhanInSupabase(
  supabase: SupabaseClient,
  existingRows: Record<string, unknown>[],
  umkmRows: Record<string, unknown>[]
): Promise<Record<string, unknown>[]> {
  const seedRows = REAL_MONGGOL_PADUKUHAN.map((pad, idx) => ({
    slug: pad.slug || sanitizeSlug(pad.namePlaceholder),
    name: pad.namePlaceholder,
    households_estimate: pad.householdsEstimate,
    population_estimate: pad.populationEstimate,
    main_focus: pad.mainFocus,
    display_order: idx + 1,
    is_active: true,
    is_prototype: false,
  }));

  if (existingRows.length === 0) {
    await supabase
      .from('padukuhan')
      .upsert(seedRows, { onConflict: 'slug', ignoreDuplicates: true });
    const { data: reloaded } = await supabase
      .from('padukuhan')
      .select('*')
      .order('display_order', { ascending: true });
    return (reloaded as Record<string, unknown>[] | null) || existingRows;
  }

  const allLegacyDummy = existingRows.every((r) =>
    LEGACY_DUMMY_PADUKUHAN_RE.test(String(r.name || '').trim())
  );
  if (!allLegacyDummy) {
    return existingRows;
  }

  const legacyIds = new Set(existingRows.map((r) => String(r.id)));
  const hasReferencedUmkm = umkmRows.some(
    (u) => u.padukuhan_id && legacyIds.has(String(u.padukuhan_id))
  );
  if (hasReferencedUmkm) {
    return existingRows;
  }

  const { error: delErr } = await supabase
    .from('padukuhan')
    .delete()
    .in('id', Array.from(legacyIds));
  if (delErr) {
    return existingRows;
  }

  await supabase
    .from('padukuhan')
    .upsert(seedRows, { onConflict: 'slug', ignoreDuplicates: true });
  const { data: reloaded } = await supabase
    .from('padukuhan')
    .select('*')
    .order('display_order', { ascending: true });
  return (reloaded as Record<string, unknown>[] | null) || existingRows;
}

async function resolveSupabasePadukuhanId(
  supabase: SupabaseClient,
  rawPadukuhanId?: string
): Promise<string | null> {
  const clean = rawPadukuhanId?.trim();
  if (!clean) return null;
  if (UUID_REGEX.test(clean)) return clean;

  const matched = REAL_MONGGOL_PADUKUHAN.find(
    (p) => p.id === clean || p.slug === clean
  );
  const targetSlug = matched?.slug || sanitizeSlug(clean);
  if (!targetSlug) return null;

  const { data: existing } = await supabase
    .from('padukuhan')
    .select('id')
    .eq('slug', targetSlug)
    .maybeSingle();
  if (existing?.id) return String(existing.id);

  if (matched) {
    const { data: created } = await supabase
      .from('padukuhan')
      .upsert(
        {
          slug: matched.slug || targetSlug,
          name: matched.namePlaceholder,
          households_estimate: matched.householdsEstimate,
          population_estimate: matched.populationEstimate,
          main_focus: matched.mainFocus,
          display_order: REAL_MONGGOL_PADUKUHAN.indexOf(matched) + 1,
          is_active: true,
          is_prototype: false,
        },
        { onConflict: 'slug' }
      )
      .select('id')
      .maybeSingle();
    if (created?.id) return String(created.id);
  }

  return null;
}

const OPTIONAL_SUPABASE_COLUMNS = new Set([
  'lurah_photo_caption',
  'lurah_cloudinary_public_id',
  'hero_photo_url',
  'hero_photo_alt',
  'hero_cloudinary_public_id',
  'area_photo_url',
  'area_photo_alt',
  'area_photo_caption',
  'area_cloudinary_public_id',
  'cloudinary_public_id',
  'image_caption',
]);

function extractMissingColumnName(error?: { code?: string; message?: string } | null): string | null {
  if (!error) return null;
  const msg = error.message || '';
  const isColumnErr =
    error.code === 'PGRST204' ||
    error.code === '42703' ||
    msg.toLowerCase().includes('schema cache') ||
    msg.toLowerCase().includes('column');
  if (!isColumnErr) return null;

  const pgrstMatch = /Could not find the '([a-zA-Z0-9_]+)' column/i.exec(msg);
  if (pgrstMatch?.[1]) return pgrstMatch[1];

  const pgMatch = /column "([a-zA-Z0-9_]+)"/i.exec(msg);
  if (pgMatch?.[1]) return pgMatch[1];

  for (const col of OPTIONAL_SUPABASE_COLUMNS) {
    if (msg.toLowerCase().includes(col)) return col;
  }
  return null;
}

async function mutateWithOptionalColumnRetry(
  payload: Record<string, unknown>,
  exec: (row: Record<string, unknown>) => PromiseLike<{
    data: unknown;
    error: { code?: string; message?: string } | null;
  }>
): Promise<{
  data: Record<string, unknown> | null;
  error: { code?: string; message?: string } | null;
  strippedColumns: Set<string>;
}> {
  const current: Record<string, unknown> = { ...payload };
  const strippedColumns = new Set<string>();
  for (let attempt = 0; attempt <= OPTIONAL_SUPABASE_COLUMNS.size; attempt++) {
    const res = await exec(current);
    if (!res.error) {
      return {
        data: (res.data as Record<string, unknown> | null) ?? null,
        error: null,
        strippedColumns,
      };
    }
    const missingCol = extractMissingColumnName(res.error);
    if (
      missingCol &&
      OPTIONAL_SUPABASE_COLUMNS.has(missingCol) &&
      Object.prototype.hasOwnProperty.call(current, missingCol)
    ) {
      delete current[missingCol];
      strippedColumns.add(missingCol);
      continue;
    }
    return {
      data: (res.data as Record<string, unknown> | null) ?? null,
      error: res.error,
      strippedColumns,
    };
  }
  return {
    data: null,
    error: { message: 'Gagal menyimpan data setelah menyesuaikan kolom database.' },
    strippedColumns,
  };
}

function buildMinimalUnpublishedProfile(): VillageProfile {
  return {
    id: 'kalurahan-monggol',
    name: 'Kalurahan Monggol',
    kapanewon: 'Kapanewon Saptosari',
    kabupaten: 'Kabupaten Gunungkidul',
    provinsi: 'Daerah Istimewa Yogyakarta',
    tagline: 'Portal Informasi Resmi Kalurahan Monggol',
    shortDescription:
      'Profil resmi Kalurahan Monggol sedang disiapkan oleh pengelola kalurahan melalui dashboard administrasi.',
    geographyOverview: '',
    areaOverview: '',
    historySummary: '',
    historyParagraphs: [],
    vision: '',
    missions: [],
    boundaries: [],
    officeAddressPlaceholder: 'Balai Kalurahan Monggol, Kapanewon Saptosari, Kabupaten Gunungkidul',
    serviceHoursPlaceholder: 'Senin – Kamis: 08.00 – 15.00 WIB · Jumat: 08.00 – 11.30 WIB',
    contactPlaceholder: {
      phone: '',
      email: '',
      website: '',
    },
    lurahWelcome: {
      namePlaceholder: 'Lurah Monggol',
      position: 'Lurah Monggol',
      message: '',
      extendedMessage: [],
      photo: {
        assetKey: 'lurahPortrait',
        alt: 'Potret Lurah Monggol',
      },
    },
    heroPhoto: {
      assetKey: 'heroLandscape',
      alt: 'Pemandangan lanskap perbukitan kapur dan permukiman pedesaan Gunungkidul pada pagi hari',
    },
    areaPhoto: {
      assetKey: 'agricultureTerraces',
      alt: 'Bentang alam lahan pertanian terasering batu kapur di wilayah perbukitan Gunungkidul',
      caption:
        'Fig. 1 — Karakteristik lahan tegalan berteras di kawasan perbukitan kapur selatan Gunungkidul.',
    },
    isPublished: false,
  };
}

function isSupabaseSchemaMissingError(
  err?: { code?: string; message?: string } | null
): boolean {
  if (!err) return false;
  const code = err.code || '';
  const msg = (err.message || '').toLowerCase();
  return (
    code === 'PGRST205' ||
    code === '42P01' ||
    msg.includes('schema cache') ||
    msg.includes('does not exist')
  );
}

function buildEmptyPublicDatabase(): VillageDatabase {
  return {
    profile: buildMinimalUnpublishedProfile(),
    officials: [],
    infographics: {
      summaryStats: [],
      ageDistribution: [],
      livelihoodDistribution: [],
      educationDistribution: [],
      padukuhanList: [],
    },
    potentials: [],
    tourismSpots: [],
    news: [],
    umkmProducts: [],
    galleryPhotos: [],
  };
}

function mapProfileRow(
  p: Record<string, unknown> | null,
  includeInternal: boolean,
  mediaFallbacks?: {
    heroRow?: Record<string, unknown> | null;
    areaRow?: Record<string, unknown> | null;
  }
): VillageProfile {
  if (!p) {
    return buildMinimalUnpublishedProfile();
  }

  const lurahName = String(p.lurah_name || 'Lurah Monggol');
  const lurahPhotoUrl = p.lurah_photo_url ? String(p.lurah_photo_url) : undefined;

  const hasHeroColumn = Object.prototype.hasOwnProperty.call(p, 'hero_photo_url');
  const fallbackHeroUrl = !hasHeroColumn
    ? sanitizeHttpUrl(mediaFallbacks?.heroRow?.value ? String(mediaFallbacks.heroRow.value) : undefined)
    : undefined;
  const heroPhotoUrl =
    (p.hero_photo_url ? sanitizeHttpUrl(String(p.hero_photo_url)) : undefined) || fallbackHeroUrl;
  const heroAlt =
    (p.hero_photo_alt ? String(p.hero_photo_alt) : '') ||
    (!hasHeroColumn && mediaFallbacks?.heroRow?.label
      ? String(mediaFallbacks.heroRow.label)
      : '') ||
    'Pemandangan lanskap perbukitan kapur dan permukiman pedesaan Gunungkidul pada pagi hari';

  const hasAreaColumn = Object.prototype.hasOwnProperty.call(p, 'area_photo_url');
  const fallbackAreaUrl = !hasAreaColumn
    ? sanitizeHttpUrl(mediaFallbacks?.areaRow?.value ? String(mediaFallbacks.areaRow.value) : undefined)
    : undefined;
  const areaPhotoUrl =
    (p.area_photo_url ? sanitizeHttpUrl(String(p.area_photo_url)) : undefined) || fallbackAreaUrl;
  const areaAlt =
    (p.area_photo_alt ? String(p.area_photo_alt) : '') ||
    (!hasAreaColumn && mediaFallbacks?.areaRow?.label
      ? String(mediaFallbacks.areaRow.label)
      : '') ||
    'Bentang alam lahan pertanian terasering batu kapur di wilayah perbukitan Gunungkidul';
  const areaCaption =
    p.area_photo_caption !== undefined
      ? String(p.area_photo_caption || '')
      : !hasAreaColumn && mediaFallbacks?.areaRow?.note !== undefined
        ? String(mediaFallbacks.areaRow.note || '')
        : 'Fig. 1 — Karakteristik lahan tegalan berteras di kawasan perbukitan kapur selatan Gunungkidul.';

  return {
    id: String(p.id || 'kalurahan-monggol'),
    name: String(p.name || 'Kalurahan Monggol'),
    kapanewon: String(p.kapanewon || 'Kapanewon Saptosari'),
    kabupaten: String(p.kabupaten || 'Kabupaten Gunungkidul'),
    provinsi: String(p.provinsi || 'Daerah Istimewa Yogyakarta'),
    tagline: String(p.tagline || ''),
    shortDescription: String(p.short_description || ''),
    geographyOverview: String(p.geography_overview || ''),
    areaOverview: String(p.area_overview || ''),
    historySummary: String(p.history_summary || ''),
    historyParagraphs: Array.isArray(p.history_paragraphs)
      ? (p.history_paragraphs as string[])
      : [],
    vision: String(p.vision || ''),
    missions: Array.isArray(p.missions) ? (p.missions as string[]) : [],
    boundaries: Array.isArray(p.boundaries)
      ? (p.boundaries as { direction: string; neighbor: string }[])
      : [],
    officeAddressPlaceholder: String(p.office_address || ''),
    serviceHoursPlaceholder: String(p.service_hours || ''),
    contactPlaceholder: {
      phone: String(p.contact_phone || ''),
      email: String(p.contact_email || ''),
      website: String(p.contact_website || ''),
    },
    lurahWelcome: {
      namePlaceholder: lurahName,
      position: String(p.lurah_position || 'Lurah Monggol'),
      message: String(p.lurah_message || ''),
      extendedMessage: Array.isArray(p.lurah_extended_message)
        ? (p.lurah_extended_message as string[])
        : [],
      photo: {
        url: lurahPhotoUrl,
        assetKey: lurahPhotoUrl ? undefined : 'lurahPortrait',
        cloudinaryPublicId:
          includeInternal && p.lurah_cloudinary_public_id
            ? String(p.lurah_cloudinary_public_id)
            : undefined,
        caption: p.lurah_photo_caption ? String(p.lurah_photo_caption) : undefined,
        alt: `Foto ${lurahName}`,
      },
    },
    heroPhoto: {
      url: heroPhotoUrl,
      assetKey: heroPhotoUrl ? undefined : 'heroLandscape',
      cloudinaryPublicId:
        includeInternal && p.hero_cloudinary_public_id
          ? String(p.hero_cloudinary_public_id)
          : undefined,
      alt: heroAlt,
    },
    areaPhoto: {
      url: areaPhotoUrl,
      assetKey: areaPhotoUrl ? undefined : 'agricultureTerraces',
      cloudinaryPublicId:
        includeInternal && p.area_cloudinary_public_id
          ? String(p.area_cloudinary_public_id)
          : undefined,
      caption: areaCaption || undefined,
      alt: areaAlt,
    },
    ...(includeInternal
      ? {
          isPublished: Boolean(p.is_published),
          internalNotes: p.internal_notes ? String(p.internal_notes) : '',
        }
      : { isPublished: true }),
  };
}

function mapOfficialRow(o: Record<string, unknown>, includeInternal: boolean): Official {
  const fullName = String(o.full_name || '');
  const photoUrl = o.photo_url ? String(o.photo_url) : undefined;
  return {
    id: String(o.id),
    namePlaceholder: fullName,
    position: String(o.position || ''),
    tier: o.tier as Official['tier'],
    unit: String(o.unit || ''),
    dutiesSummary: String(o.duties_summary || ''),
    initials: String(o.initials || 'PK'),
    displayOrder: typeof o.display_order === 'number' ? o.display_order : 0,
    photo: photoUrl
      ? {
          url: photoUrl,
          cloudinaryPublicId:
            includeInternal && o.cloudinary_public_id
              ? String(o.cloudinary_public_id)
              : undefined,
          alt: fullName || String(o.position || 'Perangkat Kalurahan'),
        }
      : undefined,
    status: includeInternal ? (o.status as PublishStatus) || 'draft' : 'published',
    publishedTimestamp: o.published_timestamp ? String(o.published_timestamp) : undefined,
    isPrototype: includeInternal ? Boolean(o.is_prototype) : false,
  };
}

function mapPotentialRow(pot: Record<string, unknown>, includeInternal: boolean): VillagePotential {
  return {
    id: String(pot.id),
    slug: String(pot.slug),
    category: pot.category as VillagePotential['category'],
    title: String(pot.title || ''),
    shortDescription: String(pot.short_description || ''),
    fullDescription: String(pot.full_description || ''),
    highlights: Array.isArray(pot.highlights) ? (pot.highlights as string[]) : [],
    locationNote: String(pot.location_note || ''),
    image: {
      url: pot.image_url ? String(pot.image_url) : undefined,
      cloudinaryPublicId:
        includeInternal && pot.cloudinary_public_id
          ? String(pot.cloudinary_public_id)
          : undefined,
      alt: String(pot.image_alt || pot.title || ''),
    },
    status: includeInternal ? (pot.status as PublishStatus) || 'draft' : 'published',
    publishedTimestamp: pot.published_timestamp ? String(pot.published_timestamp) : undefined,
    isPrototype: includeInternal ? Boolean(pot.is_prototype) : false,
  };
}

function mapTourismRow(t: Record<string, unknown>, includeInternal: boolean): TourismSpot {
  return {
    id: String(t.id),
    slug: String(t.slug),
    category: t.category as TourismSpot['category'],
    title: String(t.title || ''),
    locationLabel: String(t.location_label || ''),
    mapsUrl: t.maps_url ? String(t.maps_url) : undefined,
    shortDescription: String(t.short_description || ''),
    editorialNarrative: String(t.editorial_narrative || ''),
    highlights: Array.isArray(t.highlights) ? (t.highlights as string[]) : [],
    bestVisitTime: String(t.best_visit_time || ''),
    image: {
      url: t.image_url ? String(t.image_url) : undefined,
      cloudinaryPublicId:
        includeInternal && t.cloudinary_public_id
          ? String(t.cloudinary_public_id)
          : undefined,
      alt: String(t.image_alt || t.title || ''),
    },
    status: includeInternal ? (t.status as PublishStatus) || 'draft' : 'published',
    publishedTimestamp: t.published_timestamp ? String(t.published_timestamp) : undefined,
    isPrototype: includeInternal ? Boolean(t.is_prototype) : false,
  };
}

function mapNewsRow(n: Record<string, unknown>, includeInternal: boolean): NewsArticle {
  return {
    id: String(n.id),
    slug: String(n.slug),
    kind: (n.kind as NewsArticle['kind']) || 'Berita',
    title: String(n.title || ''),
    category: n.category as NewsArticle['category'],
    publishedAt: String(n.published_at || ''),
    publishedTimestamp: n.published_timestamp ? String(n.published_timestamp) : undefined,
    readTime: String(n.read_time || '3 menit baca'),
    authorPlaceholder: String(n.author_name || 'Admin Kalurahan'),
    excerpt: String(n.excerpt || ''),
    content: Array.isArray(n.content) ? (n.content as string[]) : [],
    status: includeInternal ? (n.status as PublishStatus) || 'draft' : 'published',
    featured: Boolean(n.featured),
    image: {
      url: n.image_url ? String(n.image_url) : undefined,
      cloudinaryPublicId:
        includeInternal && n.cloudinary_public_id
          ? String(n.cloudinary_public_id)
          : undefined,
      alt: String(n.image_alt || n.title || ''),
      caption: n.image_caption ? String(n.image_caption) : undefined,
    },
    isPrototype: includeInternal ? Boolean(n.is_prototype) : false,
  };
}

function mapUmkmRow(u: Record<string, unknown>, includeInternal: boolean): UmkmProduct {
  return {
    id: String(u.id),
    slug: u.slug ? String(u.slug) : undefined,
    name: String(u.name || ''),
    businessNamePlaceholder: String(u.business_name || ''),
    category: u.category as UmkmProduct['category'],
    shortDescription: String(u.short_description || ''),
    story: String(u.story || ''),
    availabilityNote: String(u.availability_note || ''),
    contactInfo: u.contact_info ? String(u.contact_info) : undefined,
    locationAddress: u.location_address ? String(u.location_address) : undefined,
    padukuhanId: u.padukuhan_id ? String(u.padukuhan_id) : undefined,
    image: {
      url: u.image_url ? String(u.image_url) : undefined,
      cloudinaryPublicId:
        includeInternal && u.cloudinary_public_id
          ? String(u.cloudinary_public_id)
          : undefined,
      alt: String(u.image_alt || u.name || ''),
    },
    status: includeInternal ? (u.status as PublishStatus) || 'draft' : 'published',
    publishedTimestamp: u.published_timestamp ? String(u.published_timestamp) : undefined,
    isPrototype: includeInternal ? Boolean(u.is_prototype) : false,
  };
}

function mapGalleryRow(g: Record<string, unknown>, includeInternal: boolean): GalleryPhoto {
  return {
    id: String(g.id),
    slug: g.slug ? String(g.slug) : undefined,
    title: String(g.title || ''),
    category: g.category as GalleryPhoto['category'],
    dateLabel: String(g.date_label || ''),
    caption: String(g.caption || ''),
    photographerPlaceholder: String(g.photographer || 'Admin Kalurahan'),
    aspect: (g.aspect as GalleryPhoto['aspect']) || 'wide',
    image: {
      url: g.image_url ? String(g.image_url) : undefined,
      cloudinaryPublicId:
        includeInternal && g.cloudinary_public_id
          ? String(g.cloudinary_public_id)
          : undefined,
      alt: String(g.image_alt || g.title || ''),
    },
    status: includeInternal ? (g.status as PublishStatus) || 'draft' : 'published',
    publishedTimestamp: g.published_timestamp ? String(g.published_timestamp) : undefined,
    isPrototype: includeInternal ? Boolean(g.is_prototype) : false,
  };
}

async function fetchPublicFromSupabase(supabase: SupabaseClient): Promise<VillageDatabase> {
  const [
    profileRes,
    officialsRes,
    statsRes,
    demoRes,
    padukuhanRes,
    potentialsRes,
    tourismRes,
    newsRes,
    umkmRes,
    galleryRes,
  ] = await Promise.all([
    supabase
      .from('public_village_profile')
      .select('*')
      .order('id', { ascending: true })
      .limit(1)
      .maybeSingle(),
    supabase.from('public_officials').select('*').order('display_order', { ascending: true }),
    supabase
      .from('public_infographics_summary')
      .select('*')
      .order('display_order', { ascending: true }),
    supabase.from('public_demographics').select('*').order('display_order', { ascending: true }),
    supabase.from('public_padukuhan').select('*').order('display_order', { ascending: true }),
    supabase
      .from('public_potentials')
      .select('*')
      .order('published_timestamp', { ascending: false }),
    supabase
      .from('public_tourism_spots')
      .select('*')
      .order('published_timestamp', { ascending: false }),
    supabase
      .from('public_news_articles')
      .select('*')
      .order('published_timestamp', { ascending: false }),
    supabase
      .from('public_umkm_products')
      .select('*')
      .order('published_timestamp', { ascending: false }),
    supabase
      .from('public_gallery_photos')
      .select('*')
      .order('published_timestamp', { ascending: false }),
  ]);

  const errors = [
    profileRes.error,
    officialsRes.error,
    statsRes.error,
    demoRes.error,
    padukuhanRes.error,
    potentialsRes.error,
    tourismRes.error,
    newsRes.error,
    umkmRes.error,
    galleryRes.error,
  ].filter(Boolean);

  if (errors.length > 0) {
    if (errors.every((e) => isSupabaseSchemaMissingError(e))) {
      return buildEmptyPublicDatabase();
    }
    console.error('[Supabase Public View Query Error]', errors[0]?.message);
    throw new Error('DB_UNAVAILABLE: Gagal memuat data publik kalurahan dari database.');
  }

  const demos = (demoRes.data || []).map((d) => ({
    category: String(d.category),
    label: String(d.label),
    count: Number(d.count ?? 0),
    percentage: Number(d.percentage ?? 0),
  }));

  const rawStats = (statsRes.data || []) as Record<string, unknown>[];
  const heroMediaRow = rawStats.find((s) => String(s.id) === SITE_MEDIA_HERO_ID) || null;
  const areaMediaRow = rawStats.find((s) => String(s.id) === SITE_MEDIA_AREA_ID) || null;

  return {
    profile: mapProfileRow(
      (profileRes.data as Record<string, unknown> | null) || null,
      false,
      { heroRow: heroMediaRow, areaRow: areaMediaRow }
    ),
    officials: (officialsRes.data || []).map((o) =>
      mapOfficialRow(o as Record<string, unknown>, false)
    ),
    infographics: {
      summaryStats: rawStats
        .filter((s) => !SITE_MEDIA_IDS.has(String(s.id)))
        .map((s) => ({
          id: String(s.id),
          label: String(s.label),
          value: String(s.value),
          unit: String(s.unit || ''),
          note: String(s.note || ''),
        })),
      ageDistribution: demos
        .filter((d) => d.category === 'age')
        .map(({ label, count, percentage }) => ({ label, count, percentage })),
      livelihoodDistribution: demos
        .filter((d) => d.category === 'livelihood')
        .map(({ label, count, percentage }) => ({ label, count, percentage })),
      educationDistribution: demos
        .filter((d) => d.category === 'education')
        .map(({ label, count, percentage }) => ({ label, count, percentage })),
      padukuhanList: (padukuhanRes.data || []).map((pad) => ({
        id: String(pad.id),
        slug: pad.slug ? String(pad.slug) : undefined,
        namePlaceholder: String(pad.name),
        householdsEstimate: Number(pad.households_estimate ?? 0),
        populationEstimate: Number(pad.population_estimate ?? 0),
        mainFocus: String(pad.main_focus || ''),
      })),
    },
    potentials: (potentialsRes.data || []).map((p) =>
      mapPotentialRow(p as Record<string, unknown>, false)
    ),
    tourismSpots: (tourismRes.data || []).map((t) =>
      mapTourismRow(t as Record<string, unknown>, false)
    ),
    news: (newsRes.data || []).map((n) => mapNewsRow(n as Record<string, unknown>, false)),
    umkmProducts: (umkmRes.data || []).map((u) =>
      mapUmkmRow(u as Record<string, unknown>, false)
    ),
    galleryPhotos: (galleryRes.data || []).map((g) =>
      mapGalleryRow(g as Record<string, unknown>, false)
    ),
  };
}

async function fetchAdminFromSupabase(supabase: SupabaseClient): Promise<VillageDatabase> {
  const [
    profileRes,
    officialsRes,
    statsRes,
    demoRes,
    padukuhanRes,
    potentialsRes,
    tourismRes,
    newsRes,
    umkmRes,
    galleryRes,
  ] = await Promise.all([
    supabase
      .from('village_profile')
      .select('*')
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase.from('officials').select('*').order('display_order', { ascending: true }),
    supabase.from('infographics_summary').select('*').order('display_order', { ascending: true }),
    supabase.from('demographics').select('*').order('display_order', { ascending: true }),
    supabase.from('padukuhan').select('*').order('display_order', { ascending: true }),
    supabase.from('potentials').select('*').order('created_at', { ascending: false }),
    supabase.from('tourism_spots').select('*').order('created_at', { ascending: false }),
    supabase.from('news_articles').select('*').order('created_at', { ascending: false }),
    supabase.from('umkm_products').select('*').order('created_at', { ascending: false }),
    supabase.from('gallery_photos').select('*').order('created_at', { ascending: false }),
  ]);

  const errors = [
    profileRes.error,
    officialsRes.error,
    statsRes.error,
    demoRes.error,
    padukuhanRes.error,
    potentialsRes.error,
    tourismRes.error,
    newsRes.error,
    umkmRes.error,
    galleryRes.error,
  ].filter(Boolean);

  if (errors.length > 0) {
    console.error('[Supabase Admin Query Error]', errors[0]?.message);
    throw new Error('DB_UNAVAILABLE: Gagal memuat data CMS dari database Supabase.');
  }

  const demos = (demoRes.data || []).map((d) => ({
    category: String(d.category),
    label: String(d.label),
    count: Number(d.count ?? 0),
    percentage: Number(d.percentage ?? 0),
  }));

  const rawStats = (statsRes.data || []) as Record<string, unknown>[];
  const heroMediaRow = rawStats.find((s) => String(s.id) === SITE_MEDIA_HERO_ID) || null;
  const areaMediaRow = rawStats.find((s) => String(s.id) === SITE_MEDIA_AREA_ID) || null;

  const resolvedPadukuhanRows = await ensureRealMonggolPadukuhanInSupabase(
    supabase,
    (padukuhanRes.data || []) as Record<string, unknown>[],
    (umkmRes.data || []) as Record<string, unknown>[]
  );

  return {
    profile: mapProfileRow(
      (profileRes.data as Record<string, unknown> | null) || null,
      true,
      { heroRow: heroMediaRow, areaRow: areaMediaRow }
    ),
    officials: (officialsRes.data || []).map((o) =>
      mapOfficialRow(o as Record<string, unknown>, true)
    ),
    infographics: {
      summaryStats: rawStats
        .filter((s) => !SITE_MEDIA_IDS.has(String(s.id)))
        .map((s) => ({
          id: String(s.id),
          label: String(s.label),
          value: String(s.value),
          unit: String(s.unit || ''),
          note: String(s.note || ''),
          isActive: Boolean(s.is_active),
          isPrototype: Boolean(s.is_prototype),
        })),
      ageDistribution: demos
        .filter((d) => d.category === 'age')
        .map(({ label, count, percentage }) => ({ label, count, percentage })),
      livelihoodDistribution: demos
        .filter((d) => d.category === 'livelihood')
        .map(({ label, count, percentage }) => ({ label, count, percentage })),
      educationDistribution: demos
        .filter((d) => d.category === 'education')
        .map(({ label, count, percentage }) => ({ label, count, percentage })),
      padukuhanList: resolvedPadukuhanRows.map((pad) => ({
        id: String(pad.id),
        slug: pad.slug ? String(pad.slug) : undefined,
        namePlaceholder: String(pad.name),
        householdsEstimate: Number(pad.households_estimate ?? 0),
        populationEstimate: Number(pad.population_estimate ?? 0),
        mainFocus: String(pad.main_focus || ''),
        isActive: Boolean(pad.is_active),
        isPrototype: Boolean(pad.is_prototype),
      })),
    },
    potentials: (potentialsRes.data || []).map((p) =>
      mapPotentialRow(p as Record<string, unknown>, true)
    ),
    tourismSpots: (tourismRes.data || []).map((t) =>
      mapTourismRow(t as Record<string, unknown>, true)
    ),
    news: (newsRes.data || []).map((n) => mapNewsRow(n as Record<string, unknown>, true)),
    umkmProducts: (umkmRes.data || []).map((u) =>
      mapUmkmRow(u as Record<string, unknown>, true)
    ),
    galleryPhotos: (galleryRes.data || []).map((g) =>
      mapGalleryRow(g as Record<string, unknown>, true)
    ),
  };
}

export async function getPublicVillageDatabase(): Promise<VillageDatabase> {
  if (isSupabaseServerConfigured()) {
    const supabase = createSupabaseAuthedClient();
    if (!supabase) {
      throw new Error('DB_UNAVAILABLE: Client database Supabase tidak dapat diinisialisasi.');
    }
    return fetchPublicFromSupabase(supabase);
  }

  if (!isLocalFallbackAllowed()) {
    throw new Error(
      'DB_UNAVAILABLE: Konfigurasi Supabase diperlukan pada lingkungan produksi.'
    );
  }

  const db = readLocalDb();
  return {
    profile:
      db.profile.isPublished === false ? buildMinimalUnpublishedProfile() : db.profile,
    officials: db.officials.filter(
      (o) => (!o.status || o.status === 'published') && !o.isPrototype
    ),
    infographics: {
      ...db.infographics,
      summaryStats: db.infographics.summaryStats.filter(
        (s) => s.isActive !== false && !s.isPrototype
      ),
      padukuhanList: db.infographics.padukuhanList.filter(
        (p) => p.isActive !== false && !p.isPrototype
      ),
    },
    potentials: db.potentials.filter(
      (p) => (!p.status || p.status === 'published') && !p.isPrototype
    ),
    tourismSpots: db.tourismSpots.filter(
      (t) => (!t.status || t.status === 'published') && !t.isPrototype
    ),
    news: db.news.filter((n) => n.status === 'published' && !n.isPrototype),
    umkmProducts: db.umkmProducts.filter(
      (u) => (!u.status || u.status === 'published') && !u.isPrototype
    ),
    galleryPhotos: db.galleryPhotos.filter(
      (g) => (!g.status || g.status === 'published') && !g.isPrototype
    ),
  };
}

export async function getAdminVillageDatabase(
  mode: 'supabase' | 'local',
  token: string
): Promise<VillageDatabase> {
  if (mode === 'supabase') {
    const supabase = createSupabaseAuthedClient(token);
    if (!supabase) {
      throw new Error('DB_UNAVAILABLE: Konfigurasi Supabase tidak tersedia.');
    }
    return fetchAdminFromSupabase(supabase);
  }

  if (!isLocalFallbackAllowed()) {
    throw new Error('DB_UNAVAILABLE: Penyimpanan lokal tidak diaktifkan pada mode ini.');
  }

  return readLocalDb();
}

function mapSupabaseWriteError(error: { code?: string; message?: string }, fallback: string): Error {
  const msg = error.message || fallback;
  if (msg.includes('FORBIDDEN_ADMIN')) {
    return new Error('FORBIDDEN: Akses admin aktif diperlukan.');
  }
  if (msg.includes('LAST_ACTIVE_ADMIN')) {
    return new Error('Tidak dapat menghapus atau menonaktifkan akun admin aktif terakhir.');
  }
  if (msg.includes('AUTH_USER_NOT_FOUND') || msg.includes('AUTH_EMAIL_MISMATCH')) {
    return new Error('Identitas email tidak cocok dengan akun Supabase Auth yang aktif.');
  }
  if (msg.includes('NOT_FOUND')) {
    return new Error(`NOT_FOUND:${msg.replace(/^NOT_FOUND:\s*/i, '')}`);
  }
  if (error.code === '23505') {
    return new Error('Data duplikat (slug atau nama unik sudah digunakan).');
  }
  return new Error(msg || fallback);
}

export async function updateProfileServer(
  payload: Partial<VillageProfile>,
  mode: 'supabase' | 'local',
  token: string
): Promise<VillageProfile> {
  if (!payload.name?.trim()) {
    throw new Error('Nama kalurahan tidak boleh kosong.');
  }

  const safeLurahPhotoUrl = sanitizeHttpUrl(payload.lurahWelcome?.photo?.url);
  const safeHeroPhotoUrl = sanitizeHttpUrl(payload.heroPhoto?.url);
  const safeAreaPhotoUrl = sanitizeHttpUrl(payload.areaPhoto?.url);

  if (mode === 'supabase') {
    const supabase = createSupabaseAuthedClient(token);
    if (!supabase) {
      throw new Error('DB_UNAVAILABLE: Koneksi Supabase tidak tersedia.');
    }
    const { data: existingProfile } = await supabase
      .from('village_profile')
      .select('id')
      .order('updated_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    const targetProfileId = existingProfile?.id || payload.id || 'kalurahan-monggol';

    const dbPayload: Record<string, unknown> = {
      id: targetProfileId,
      name: payload.name.trim(),
      kapanewon: payload.kapanewon || 'Kapanewon Saptosari',
      kabupaten: payload.kabupaten || 'Kabupaten Gunungkidul',
      provinsi: payload.provinsi || 'Daerah Istimewa Yogyakarta',
      tagline: payload.tagline || '',
      short_description: payload.shortDescription || '',
      geography_overview: payload.geographyOverview || '',
      area_overview: payload.areaOverview || '',
      history_summary: payload.historySummary || '',
      history_paragraphs: payload.historyParagraphs || [],
      vision: payload.vision?.trim() || '',
      missions: payload.missions || [],
      boundaries: payload.boundaries || [],
      office_address: payload.officeAddressPlaceholder || '',
      service_hours: payload.serviceHoursPlaceholder || '',
      contact_phone: payload.contactPlaceholder?.phone || '',
      contact_email: payload.contactPlaceholder?.email || '',
      contact_website: payload.contactPlaceholder?.website || '',
      lurah_name: payload.lurahWelcome?.namePlaceholder || '',
      lurah_position: payload.lurahWelcome?.position || 'Lurah Monggol',
      lurah_message: payload.lurahWelcome?.message || '',
      lurah_extended_message: payload.lurahWelcome?.extendedMessage || [],
      lurah_photo_url: safeLurahPhotoUrl || null,
      lurah_photo_caption: payload.lurahWelcome?.photo?.caption ?? '',
      lurah_cloudinary_public_id: payload.lurahWelcome?.photo?.cloudinaryPublicId || null,
      hero_photo_url: safeHeroPhotoUrl || null,
      hero_photo_alt:
        payload.heroPhoto?.alt?.trim() ||
        'Pemandangan lanskap perbukitan kapur dan permukiman pedesaan Gunungkidul pada pagi hari',
      hero_cloudinary_public_id: payload.heroPhoto?.cloudinaryPublicId || null,
      area_photo_url: safeAreaPhotoUrl || null,
      area_photo_alt:
        payload.areaPhoto?.alt?.trim() ||
        'Bentang alam lahan pertanian terasering batu kapur di wilayah perbukitan Gunungkidul',
      area_photo_caption: payload.areaPhoto?.caption ?? '',
      area_cloudinary_public_id: payload.areaPhoto?.cloudinaryPublicId || null,
      is_published: Boolean(payload.isPublished),
      internal_notes: payload.internalNotes ?? null,
    };

    const { data, error, strippedColumns } = await mutateWithOptionalColumnRetry(
      dbPayload,
      (row) =>
        supabase.from('village_profile').upsert(row, { onConflict: 'id' }).select('*').single()
    );

    if (error) throw mapSupabaseWriteError(error, 'Gagal menyimpan profil kalurahan.');

    let heroFallbackRow: Record<string, unknown> | null = null;
    let areaFallbackRow: Record<string, unknown> | null = null;

    if (strippedColumns.has('hero_photo_url') && payload.heroPhoto !== undefined) {
      if (safeHeroPhotoUrl) {
        const { data: savedHeroRow } = await supabase
          .from('infographics_summary')
          .upsert({
            id: SITE_MEDIA_HERO_ID,
            label:
              payload.heroPhoto.alt?.trim() ||
              'Pemandangan lanskap perbukitan kapur dan permukiman pedesaan Gunungkidul pada pagi hari',
            value: safeHeroPhotoUrl,
            unit: '',
            note: '',
            display_order: -99,
            is_active: true,
            is_prototype: false,
          })
          .select('*')
          .maybeSingle();
        heroFallbackRow = (savedHeroRow as Record<string, unknown> | null) || null;
      } else {
        await supabase.from('infographics_summary').delete().eq('id', SITE_MEDIA_HERO_ID);
      }
    } else if (!strippedColumns.has('hero_photo_url')) {
      await supabase.from('infographics_summary').delete().eq('id', SITE_MEDIA_HERO_ID);
    } else {
      const { data: existingHeroRow } = await supabase
        .from('infographics_summary')
        .select('*')
        .eq('id', SITE_MEDIA_HERO_ID)
        .maybeSingle();
      heroFallbackRow = (existingHeroRow as Record<string, unknown> | null) || null;
    }

    if (strippedColumns.has('area_photo_url') && payload.areaPhoto !== undefined) {
      if (safeAreaPhotoUrl || payload.areaPhoto.caption !== undefined) {
        const { data: savedAreaRow } = await supabase
          .from('infographics_summary')
          .upsert({
            id: SITE_MEDIA_AREA_ID,
            label:
              payload.areaPhoto.alt?.trim() ||
              'Bentang alam lahan pertanian terasering batu kapur di wilayah perbukitan Gunungkidul',
            value: safeAreaPhotoUrl || '',
            unit: '',
            note: payload.areaPhoto.caption ?? '',
            display_order: -98,
            is_active: true,
            is_prototype: false,
          })
          .select('*')
          .maybeSingle();
        areaFallbackRow = (savedAreaRow as Record<string, unknown> | null) || null;
      } else {
        await supabase.from('infographics_summary').delete().eq('id', SITE_MEDIA_AREA_ID);
      }
    } else if (!strippedColumns.has('area_photo_url')) {
      await supabase.from('infographics_summary').delete().eq('id', SITE_MEDIA_AREA_ID);
    } else {
      const { data: existingAreaRow } = await supabase
        .from('infographics_summary')
        .select('*')
        .eq('id', SITE_MEDIA_AREA_ID)
        .maybeSingle();
      areaFallbackRow = (existingAreaRow as Record<string, unknown> | null) || null;
    }

    return mapProfileRow(data as Record<string, unknown>, true, {
      heroRow: heroFallbackRow,
      areaRow: areaFallbackRow,
    });
  }

  if (!isLocalFallbackAllowed()) {
    throw new Error('DB_UNAVAILABLE: Penyimpanan lokal tidak tersedia.');
  }

  const db = readLocalDb();
  db.profile = {
    ...db.profile,
    ...payload,
    lurahWelcome: {
      ...db.profile.lurahWelcome,
      ...payload.lurahWelcome,
      photo: {
        ...db.profile.lurahWelcome.photo,
        ...payload.lurahWelcome?.photo,
        url:
          payload.lurahWelcome?.photo !== undefined
            ? safeLurahPhotoUrl
            : db.profile.lurahWelcome.photo.url,
        assetKey: safeLurahPhotoUrl
          ? undefined
          : payload.lurahWelcome?.photo !== undefined
            ? payload.lurahWelcome.photo.assetKey
            : db.profile.lurahWelcome.photo.assetKey,
      },
    },
    heroPhoto:
      payload.heroPhoto !== undefined
        ? {
            ...db.profile.heroPhoto,
            ...payload.heroPhoto,
            url: safeHeroPhotoUrl,
            assetKey: safeHeroPhotoUrl ? undefined : 'heroLandscape',
          }
        : db.profile.heroPhoto,
    areaPhoto:
      payload.areaPhoto !== undefined
        ? {
            ...db.profile.areaPhoto,
            ...payload.areaPhoto,
            url: safeAreaPhotoUrl,
            assetKey: safeAreaPhotoUrl ? undefined : 'agricultureTerraces',
          }
        : db.profile.areaPhoto,
  };
  writeLocalDb(db);
  return db.profile;
}

export async function createOfficialServer(
  body: Partial<Official>,
  mode: 'supabase' | 'local',
  token: string
): Promise<Official> {
  if (!body.namePlaceholder?.trim() || !body.position?.trim()) {
    throw new Error('Nama dan jabatan perangkat wajib diisi.');
  }

  const safePhoto = body.photo?.url ? sanitizeHttpUrl(body.photo.url) : undefined;

  if (mode === 'supabase') {
    const supabase = createSupabaseAuthedClient(token);
    if (!supabase) throw new Error('DB_UNAVAILABLE: Koneksi Supabase tidak tersedia.');

    const { data, error } = await mutateWithOptionalColumnRetry(
      {
        full_name: body.namePlaceholder.trim(),
        position: body.position.trim(),
        tier: body.tier || 'Pelaksana Teknis',
        unit: body.unit?.trim() || 'Pemerintah Kalurahan',
        duties_summary: body.dutiesSummary?.trim() || '',
        initials: (body.initials?.trim() || body.position.trim().slice(0, 2)).toUpperCase(),
        photo_url: safePhoto || null,
        cloudinary_public_id: body.photo?.cloudinaryPublicId || null,
        display_order: body.displayOrder ?? 1,
        status: body.status === 'published' ? 'published' : 'draft',
        is_prototype: body.isPrototype ?? false,
      },
      (row) => supabase.from('officials').insert(row).select('*').single()
    );
    if (error) throw mapSupabaseWriteError(error, 'Gagal menambahkan perangkat.');
    return mapOfficialRow(data as Record<string, unknown>, true);
  }

  if (!isLocalFallbackAllowed()) {
    throw new Error('DB_UNAVAILABLE: Penyimpanan lokal tidak tersedia.');
  }

  const db = readLocalDb();
  const created: Official = {
    id: shortId('off'),
    namePlaceholder: body.namePlaceholder.trim(),
    position: body.position.trim(),
    tier: body.tier || 'Pelaksana Teknis',
    unit: body.unit?.trim() || 'Pemerintah Kalurahan',
    dutiesSummary: body.dutiesSummary?.trim() || '',
    initials: (body.initials?.trim() || body.position.trim().slice(0, 2)).toUpperCase(),
    photo: safePhoto
      ? {
          url: safePhoto,
          cloudinaryPublicId: body.photo?.cloudinaryPublicId,
          alt: body.photo?.alt || `Foto ${body.position}`,
        }
      : undefined,
    displayOrder: body.displayOrder ?? db.officials.length + 1,
    status: body.status === 'published' ? 'published' : 'draft',
    publishedTimestamp: body.status === 'published' ? new Date().toISOString() : undefined,
    isPrototype: body.isPrototype ?? false,
  };
  db.officials.push(created);
  writeLocalDb(db);
  return created;
}

export async function updateOfficialServer(
  id: string,
  body: Partial<Official>,
  mode: 'supabase' | 'local',
  token: string
): Promise<Official> {
  if (mode === 'supabase') {
    const supabase = createSupabaseAuthedClient(token);
    if (!supabase) throw new Error('DB_UNAVAILABLE: Koneksi Supabase tidak tersedia.');

    const updateRow: Record<string, unknown> = {};
    if (body.namePlaceholder !== undefined) updateRow.full_name = body.namePlaceholder;
    if (body.position !== undefined) updateRow.position = body.position;
    if (body.tier !== undefined) updateRow.tier = body.tier;
    if (body.unit !== undefined) updateRow.unit = body.unit;
    if (body.dutiesSummary !== undefined) updateRow.duties_summary = body.dutiesSummary;
    if (body.initials !== undefined) updateRow.initials = body.initials;
    if (body.displayOrder !== undefined) updateRow.display_order = body.displayOrder;
    if (body.status !== undefined) updateRow.status = body.status;
    if (body.isPrototype !== undefined) updateRow.is_prototype = body.isPrototype;
    if (body.photo !== undefined) {
      updateRow.photo_url = body.photo?.url ? sanitizeHttpUrl(body.photo.url) || null : null;
      updateRow.cloudinary_public_id = body.photo?.cloudinaryPublicId || null;
    }

    const { data, error } = await mutateWithOptionalColumnRetry(updateRow, (row) =>
      supabase.from('officials').update(row).eq('id', id).select('*').maybeSingle()
    );
    if (error) throw mapSupabaseWriteError(error, 'Gagal memperbarui data perangkat.');
    if (!data) throw new Error('NOT_FOUND:Data perangkat tidak ditemukan.');
    return mapOfficialRow(data as Record<string, unknown>, true);
  }

  if (!isLocalFallbackAllowed()) {
    throw new Error('DB_UNAVAILABLE: Penyimpanan lokal tidak tersedia.');
  }

  const db = readLocalDb();
  const idx = db.officials.findIndex((o) => o.id === id);
  if (idx === -1) {
    throw new Error('NOT_FOUND:Data perangkat tidak ditemukan.');
  }
  const nextStatus = body.status ?? db.officials[idx].status;
  db.officials[idx] = {
    ...db.officials[idx],
    ...body,
    publishedTimestamp:
      nextStatus === 'published'
        ? body.publishedTimestamp || db.officials[idx].publishedTimestamp || new Date().toISOString()
        : undefined,
    photo: body.photo?.url
      ? {
          url: sanitizeHttpUrl(body.photo.url),
          cloudinaryPublicId: body.photo.cloudinaryPublicId,
          alt: body.photo.alt || db.officials[idx].position,
        }
      : body.photo === undefined
        ? db.officials[idx].photo
        : undefined,
  };
  writeLocalDb(db);
  return db.officials[idx];
}

export async function deleteOfficialServer(
  id: string,
  mode: 'supabase' | 'local',
  token: string
): Promise<void> {
  if (mode === 'supabase') {
    const supabase = createSupabaseAuthedClient(token);
    if (!supabase) throw new Error('DB_UNAVAILABLE: Koneksi Supabase tidak tersedia.');

    const { data, error } = await supabase
      .from('officials')
      .delete()
      .eq('id', id)
      .select('id');
    if (error) throw mapSupabaseWriteError(error, 'Gagal menghapus data perangkat.');
    if (!data || data.length === 0) {
      throw new Error('NOT_FOUND:Data perangkat tidak ditemukan.');
    }
    return;
  }

  if (!isLocalFallbackAllowed()) {
    throw new Error('DB_UNAVAILABLE: Penyimpanan lokal tidak tersedia.');
  }

  const db = readLocalDb();
  const before = db.officials.length;
  db.officials = db.officials.filter((o) => o.id !== id);
  if (db.officials.length === before) {
    throw new Error('NOT_FOUND:Data perangkat tidak ditemukan.');
  }
  writeLocalDb(db);
}

export async function saveInfographicsServer(
  body: Partial<InfographicsData>,
  mode: 'supabase' | 'local',
  token: string
): Promise<InfographicsData> {
  if (mode === 'supabase') {
    const supabase = createSupabaseAuthedClient(token);
    if (!supabase) throw new Error('DB_UNAVAILABLE: Koneksi Supabase tidak tersedia.');

    if (body.summaryStats) {
      const cleanStats = body.summaryStats.filter((s) => !SITE_MEDIA_IDS.has(s.id));
      const { data: existingStats } = await supabase
        .from('infographics_summary')
        .select('id');
      const incomingIds = new Set(cleanStats.map((s) => s.id));
      const toDeleteStats = (existingStats || [])
        .map((r) => String(r.id))
        .filter((id) => !SITE_MEDIA_IDS.has(id) && !incomingIds.has(id));
      if (toDeleteStats.length > 0) {
        const { error: delStatErr } = await supabase
          .from('infographics_summary')
          .delete()
          .in('id', toDeleteStats);
        if (delStatErr) throw mapSupabaseWriteError(delStatErr, 'Gagal membersihkan statistik lama.');
      }

      if (cleanStats.length > 0) {
        const { error } = await supabase.from('infographics_summary').upsert(
          cleanStats.map((s, i) => ({
            id: s.id,
            label: s.label,
            value: s.value,
            unit: s.unit || '',
            note: s.note || '',
            display_order: i + 1,
            is_active: s.isActive ?? true,
            is_prototype: s.isPrototype ?? false,
          }))
        );
        if (error) throw mapSupabaseWriteError(error, 'Gagal menyimpan ringkasan statistik.');
      }
    }

    if (
      body.ageDistribution !== undefined ||
      body.livelihoodDistribution !== undefined ||
      body.educationDistribution !== undefined
    ) {
      const { data: currentDemos, error: fetchDemoErr } = await supabase
        .from('demographics')
        .select('*')
        .order('display_order', { ascending: true });
      if (fetchDemoErr) throw mapSupabaseWriteError(fetchDemoErr, 'Gagal membaca data demografi.');

      const ageRows =
        body.ageDistribution ??
        (currentDemos || [])
          .filter((d) => d.category === 'age')
          .map((d) => ({
            label: String(d.label),
            count: Number(d.count),
            percentage: Number(d.percentage),
          }));
      const livelihoodRows =
        body.livelihoodDistribution ??
        (currentDemos || [])
          .filter((d) => d.category === 'livelihood')
          .map((d) => ({
            label: String(d.label),
            count: Number(d.count),
            percentage: Number(d.percentage),
          }));
      const educationRows =
        body.educationDistribution ??
        (currentDemos || [])
          .filter((d) => d.category === 'education')
          .map((d) => ({
            label: String(d.label),
            count: Number(d.count),
            percentage: Number(d.percentage),
          }));

      const { error: delDemoErr } = await supabase
        .from('demographics')
        .delete()
        .in('category', ['age', 'livelihood', 'education']);
      if (delDemoErr) throw mapSupabaseWriteError(delDemoErr, 'Gagal memperbarui demografi.');

      const allDemos = [
        ...ageRows.map((d, i) => ({
          category: 'age',
          label: d.label,
          count: Math.max(0, Number(d.count) || 0),
          percentage: Math.min(100, Math.max(0, Number(d.percentage) || 0)),
          display_order: i + 1,
          is_active: true,
          is_prototype: false,
        })),
        ...livelihoodRows.map((d, i) => ({
          category: 'livelihood',
          label: d.label,
          count: Math.max(0, Number(d.count) || 0),
          percentage: Math.min(100, Math.max(0, Number(d.percentage) || 0)),
          display_order: i + 1,
          is_active: true,
          is_prototype: false,
        })),
        ...educationRows.map((d, i) => ({
          category: 'education',
          label: d.label,
          count: Math.max(0, Number(d.count) || 0),
          percentage: Math.min(100, Math.max(0, Number(d.percentage) || 0)),
          display_order: i + 1,
          is_active: true,
          is_prototype: false,
        })),
      ];

      if (allDemos.length > 0) {
        const { error: insDemoErr } = await supabase.from('demographics').insert(allDemos);
        if (insDemoErr) throw mapSupabaseWriteError(insDemoErr, 'Gagal menyimpan demografi.');
      }
    }

    if (body.padukuhanList) {
      const { data: existingPads, error: padFetchErr } = await supabase
        .from('padukuhan')
        .select('id, slug');
      if (padFetchErr) throw mapSupabaseWriteError(padFetchErr, 'Gagal membaca padukuhan.');

      const incomingUuidIds = new Set(
        body.padukuhanList.map((p) => p.id).filter((id) => UUID_REGEX.test(id))
      );
      const removedIds = (existingPads || [])
        .map((p) => String(p.id))
        .filter((id) => !incomingUuidIds.has(id));

      if (removedIds.length > 0) {
        const { error: delPadErr } = await supabase
          .from('padukuhan')
          .delete()
          .in('id', removedIds);
        if (delPadErr) throw mapSupabaseWriteError(delPadErr, 'Gagal menghapus padukuhan.');
      }

      const usedSlugs = new Set<string>();
      const rowsToUpsert: Record<string, unknown>[] = [];
      const rowsToInsert: Record<string, unknown>[] = [];

      body.padukuhanList.forEach((pad: PadukuhanSummary, i: number) => {
        let slug = sanitizeSlug(pad.slug?.trim() || pad.namePlaceholder || `padukuhan-${i + 1}`);
        if (!slug) slug = `padukuhan-${i + 1}`;
        while (usedSlugs.has(slug)) {
          slug = `${slug}-${i + 1}`;
        }
        usedSlugs.add(slug);

        const rowPayload = {
          slug,
          name: pad.namePlaceholder.trim(),
          households_estimate: Math.max(0, Number(pad.householdsEstimate) || 0),
          population_estimate: Math.max(0, Number(pad.populationEstimate) || 0),
          main_focus: pad.mainFocus || '',
          display_order: i + 1,
          is_active: pad.isActive ?? true,
          is_prototype: pad.isPrototype ?? false,
        };

        if (UUID_REGEX.test(pad.id)) {
          rowsToUpsert.push({ id: pad.id, ...rowPayload });
        } else {
          rowsToInsert.push(rowPayload);
        }
      });

      if (rowsToUpsert.length > 0) {
        const { error: upsertPadErr } = await supabase
          .from('padukuhan')
          .upsert(rowsToUpsert, { onConflict: 'id' });
        if (upsertPadErr) throw mapSupabaseWriteError(upsertPadErr, 'Gagal memperbarui padukuhan.');
      }
      if (rowsToInsert.length > 0) {
        const { error: insPadErr } = await supabase.from('padukuhan').insert(rowsToInsert);
        if (insPadErr) throw mapSupabaseWriteError(insPadErr, 'Gagal menambah padukuhan baru.');
      }
    }

    const refreshed = await fetchAdminFromSupabase(supabase);
    return refreshed.infographics;
  }

  if (!isLocalFallbackAllowed()) {
    throw new Error('DB_UNAVAILABLE: Penyimpanan lokal tidak tersedia.');
  }

  const db = readLocalDb();
  db.infographics = {
    summaryStats: body.summaryStats ?? db.infographics.summaryStats,
    ageDistribution: body.ageDistribution ?? db.infographics.ageDistribution,
    livelihoodDistribution: body.livelihoodDistribution ?? db.infographics.livelihoodDistribution,
    educationDistribution: body.educationDistribution ?? db.infographics.educationDistribution,
    padukuhanList: body.padukuhanList ?? db.infographics.padukuhanList,
  };
  writeLocalDb(db);
  return db.infographics;
}

export async function createPotentialServer(
  body: Partial<VillagePotential>,
  mode: 'supabase' | 'local',
  token: string
): Promise<VillagePotential> {
  if (!body.title?.trim() || !body.category) {
    throw new Error('Judul dan kategori potensi wajib diisi.');
  }

  const baseSlug = sanitizeSlug(body.slug?.trim() || body.title);
  const slug = `${baseSlug}-${crypto.randomUUID().slice(0, 4)}`;
  const safeUrl = sanitizeHttpUrl(body.image?.url);

  if (mode === 'supabase') {
    const supabase = createSupabaseAuthedClient(token);
    if (!supabase) throw new Error('DB_UNAVAILABLE: Koneksi Supabase tidak tersedia.');

    const { data, error } = await mutateWithOptionalColumnRetry(
      {
        slug,
        category: body.category,
        title: body.title.trim(),
        short_description: body.shortDescription?.trim() || '',
        full_description: body.fullDescription?.trim() || body.shortDescription?.trim() || '',
        highlights: Array.isArray(body.highlights) ? body.highlights.filter(Boolean) : [],
        location_note: body.locationNote?.trim() || 'Kalurahan Monggol',
        image_url: safeUrl || null,
        cloudinary_public_id: body.image?.cloudinaryPublicId || null,
        image_alt: body.image?.alt || body.title.trim(),
        status: body.status === 'published' ? 'published' : 'draft',
        is_prototype: body.isPrototype ?? false,
      },
      (row) => supabase.from('potentials').insert(row).select('*').single()
    );
    if (error) throw mapSupabaseWriteError(error, 'Gagal menambahkan data potensi.');
    return mapPotentialRow(data as Record<string, unknown>, true);
  }

  if (!isLocalFallbackAllowed()) {
    throw new Error('DB_UNAVAILABLE: Penyimpanan lokal tidak tersedia.');
  }

  const db = readLocalDb();
  const created: VillagePotential = {
    id: shortId('pot'),
    slug,
    category: body.category,
    title: body.title.trim(),
    shortDescription: body.shortDescription?.trim() || '',
    fullDescription: body.fullDescription?.trim() || body.shortDescription?.trim() || '',
    highlights: Array.isArray(body.highlights) ? body.highlights.filter(Boolean) : [],
    locationNote: body.locationNote?.trim() || 'Kalurahan Monggol',
    image: {
      assetKey: body.image?.assetKey,
      url: safeUrl,
      cloudinaryPublicId: body.image?.cloudinaryPublicId,
      artworkTheme: body.image?.artworkTheme || 'environment',
      alt: body.image?.alt || body.title.trim(),
    },
    status: body.status === 'published' ? 'published' : 'draft',
    publishedTimestamp: body.status === 'published' ? new Date().toISOString() : undefined,
    isPrototype: body.isPrototype ?? false,
  };
  db.potentials.unshift(created);
  writeLocalDb(db);
  return created;
}

export async function updatePotentialServer(
  id: string,
  body: Partial<VillagePotential>,
  mode: 'supabase' | 'local',
  token: string
): Promise<VillagePotential> {
  if (mode === 'supabase') {
    const supabase = createSupabaseAuthedClient(token);
    if (!supabase) throw new Error('DB_UNAVAILABLE: Koneksi Supabase tidak tersedia.');

    const row: Record<string, unknown> = {};
    if (body.category !== undefined) row.category = body.category;
    if (body.title !== undefined) row.title = body.title;
    if (body.shortDescription !== undefined) row.short_description = body.shortDescription;
    if (body.fullDescription !== undefined) row.full_description = body.fullDescription;
    if (body.highlights !== undefined) row.highlights = body.highlights;
    if (body.locationNote !== undefined) row.location_note = body.locationNote;
    if (body.status !== undefined) row.status = body.status;
    if (body.isPrototype !== undefined) row.is_prototype = body.isPrototype;
    if (body.image !== undefined) {
      row.image_url = sanitizeHttpUrl(body.image.url) || null;
      row.cloudinary_public_id = body.image.cloudinaryPublicId || null;
      row.image_alt = body.image.alt || '';
    }

    const { data, error } = await mutateWithOptionalColumnRetry(row, (r) =>
      supabase.from('potentials').update(r).eq('id', id).select('*').maybeSingle()
    );
    if (error) throw mapSupabaseWriteError(error, 'Gagal memperbarui data potensi.');
    if (!data) throw new Error('NOT_FOUND:Data potensi tidak ditemukan.');
    return mapPotentialRow(data as Record<string, unknown>, true);
  }

  if (!isLocalFallbackAllowed()) {
    throw new Error('DB_UNAVAILABLE: Penyimpanan lokal tidak tersedia.');
  }

  const db = readLocalDb();
  const idx = db.potentials.findIndex((p) => p.id === id);
  if (idx === -1) {
    throw new Error('NOT_FOUND:Data potensi tidak ditemukan.');
  }
  const nextStatus = body.status ?? db.potentials[idx].status;
  db.potentials[idx] = {
    ...db.potentials[idx],
    ...body,
    publishedTimestamp:
      nextStatus === 'published'
        ? body.publishedTimestamp || db.potentials[idx].publishedTimestamp || new Date().toISOString()
        : undefined,
    image: body.image
      ? {
          ...db.potentials[idx].image,
          ...body.image,
          url: sanitizeHttpUrl(body.image.url),
        }
      : db.potentials[idx].image,
  };
  writeLocalDb(db);
  return db.potentials[idx];
}

export async function deletePotentialServer(
  id: string,
  mode: 'supabase' | 'local',
  token: string
): Promise<void> {
  if (mode === 'supabase') {
    const supabase = createSupabaseAuthedClient(token);
    if (!supabase) throw new Error('DB_UNAVAILABLE: Koneksi Supabase tidak tersedia.');

    const { data, error } = await supabase
      .from('potentials')
      .delete()
      .eq('id', id)
      .select('id');
    if (error) throw mapSupabaseWriteError(error, 'Gagal menghapus potensi.');
    if (!data || data.length === 0) throw new Error('NOT_FOUND:Data potensi tidak ditemukan.');
    return;
  }

  if (!isLocalFallbackAllowed()) {
    throw new Error('DB_UNAVAILABLE: Penyimpanan lokal tidak tersedia.');
  }

  const db = readLocalDb();
  const before = db.potentials.length;
  db.potentials = db.potentials.filter((p) => p.id !== id);
  if (db.potentials.length === before) {
    throw new Error('NOT_FOUND:Data potensi tidak ditemukan.');
  }
  writeLocalDb(db);
}

export async function createTourismServer(
  body: Partial<TourismSpot>,
  mode: 'supabase' | 'local',
  token: string
): Promise<TourismSpot> {
  if (!body.title?.trim() || !body.category) {
    throw new Error('Nama lokasi dan kategori wisata wajib diisi.');
  }

  const safeUrl = sanitizeHttpUrl(body.image?.url);
  const safeMaps = sanitizeHttpUrl(body.mapsUrl);
  const slug = `${sanitizeSlug(body.slug?.trim() || body.title)}-${crypto.randomUUID().slice(0, 4)}`;

  if (mode === 'supabase') {
    const supabase = createSupabaseAuthedClient(token);
    if (!supabase) throw new Error('DB_UNAVAILABLE: Koneksi Supabase tidak tersedia.');

    const { data, error } = await mutateWithOptionalColumnRetry(
      {
        slug,
        category: body.category,
        title: body.title.trim(),
        location_label: body.locationLabel?.trim() || 'Kalurahan Monggol, Saptosari',
        maps_url: safeMaps || null,
        short_description: body.shortDescription?.trim() || '',
        editorial_narrative: body.editorialNarrative?.trim() || body.shortDescription?.trim() || '',
        highlights: Array.isArray(body.highlights) ? body.highlights.filter(Boolean) : [],
        best_visit_time: body.bestVisitTime?.trim() || 'Pagi / Sore hari',
        image_url: safeUrl || null,
        cloudinary_public_id: body.image?.cloudinaryPublicId || null,
        image_alt: body.image?.alt || body.title.trim(),
        status: body.status === 'published' ? 'published' : 'draft',
        is_prototype: body.isPrototype ?? false,
      },
      (row) => supabase.from('tourism_spots').insert(row).select('*').single()
    );
    if (error) throw mapSupabaseWriteError(error, 'Gagal menambahkan destinasi wisata.');
    return mapTourismRow(data as Record<string, unknown>, true);
  }

  if (!isLocalFallbackAllowed()) {
    throw new Error('DB_UNAVAILABLE: Penyimpanan lokal tidak tersedia.');
  }

  const db = readLocalDb();
  const created: TourismSpot = {
    id: shortId('tour'),
    slug,
    category: body.category,
    title: body.title.trim(),
    locationLabel: body.locationLabel?.trim() || 'Kalurahan Monggol, Saptosari',
    mapsUrl: safeMaps,
    shortDescription: body.shortDescription?.trim() || '',
    editorialNarrative: body.editorialNarrative?.trim() || body.shortDescription?.trim() || '',
    highlights: Array.isArray(body.highlights) ? body.highlights.filter(Boolean) : [],
    bestVisitTime: body.bestVisitTime?.trim() || 'Pagi / Sore hari',
    image: {
      assetKey: body.image?.assetKey,
      url: safeUrl,
      cloudinaryPublicId: body.image?.cloudinaryPublicId,
      artworkTheme: body.image?.artworkTheme || 'tourism',
      alt: body.image?.alt || body.title.trim(),
    },
    status: body.status === 'published' ? 'published' : 'draft',
    publishedTimestamp: body.status === 'published' ? new Date().toISOString() : undefined,
    isPrototype: body.isPrototype ?? false,
  };
  db.tourismSpots.unshift(created);
  writeLocalDb(db);
  return created;
}

export async function updateTourismServer(
  id: string,
  body: Partial<TourismSpot>,
  mode: 'supabase' | 'local',
  token: string
): Promise<TourismSpot> {
  if (mode === 'supabase') {
    const supabase = createSupabaseAuthedClient(token);
    if (!supabase) throw new Error('DB_UNAVAILABLE: Koneksi Supabase tidak tersedia.');

    const row: Record<string, unknown> = {};
    if (body.category !== undefined) row.category = body.category;
    if (body.title !== undefined) row.title = body.title;
    if (body.locationLabel !== undefined) row.location_label = body.locationLabel;
    if (body.mapsUrl !== undefined) row.maps_url = sanitizeHttpUrl(body.mapsUrl) || null;
    if (body.shortDescription !== undefined) row.short_description = body.shortDescription;
    if (body.editorialNarrative !== undefined) row.editorial_narrative = body.editorialNarrative;
    if (body.highlights !== undefined) row.highlights = body.highlights;
    if (body.bestVisitTime !== undefined) row.best_visit_time = body.bestVisitTime;
    if (body.status !== undefined) row.status = body.status;
    if (body.isPrototype !== undefined) row.is_prototype = body.isPrototype;
    if (body.image !== undefined) {
      row.image_url = sanitizeHttpUrl(body.image.url) || null;
      row.cloudinary_public_id = body.image.cloudinaryPublicId || null;
      row.image_alt = body.image.alt || '';
    }

    const { data, error } = await mutateWithOptionalColumnRetry(row, (r) =>
      supabase.from('tourism_spots').update(r).eq('id', id).select('*').maybeSingle()
    );
    if (error) throw mapSupabaseWriteError(error, 'Gagal memperbarui wisata.');
    if (!data) throw new Error('NOT_FOUND:Data wisata tidak ditemukan.');
    return mapTourismRow(data as Record<string, unknown>, true);
  }

  if (!isLocalFallbackAllowed()) {
    throw new Error('DB_UNAVAILABLE: Penyimpanan lokal tidak tersedia.');
  }

  const db = readLocalDb();
  const idx = db.tourismSpots.findIndex((t) => t.id === id);
  if (idx === -1) {
    throw new Error('NOT_FOUND:Data wisata tidak ditemukan.');
  }
  const nextStatus = body.status ?? db.tourismSpots[idx].status;
  db.tourismSpots[idx] = {
    ...db.tourismSpots[idx],
    ...body,
    publishedTimestamp:
      nextStatus === 'published'
        ? body.publishedTimestamp ||
          db.tourismSpots[idx].publishedTimestamp ||
          new Date().toISOString()
        : undefined,
    mapsUrl:
      body.mapsUrl !== undefined
        ? sanitizeHttpUrl(body.mapsUrl)
        : db.tourismSpots[idx].mapsUrl,
    image: body.image
      ? {
          ...db.tourismSpots[idx].image,
          ...body.image,
          url: sanitizeHttpUrl(body.image.url),
        }
      : db.tourismSpots[idx].image,
  };
  writeLocalDb(db);
  return db.tourismSpots[idx];
}

export async function deleteTourismServer(
  id: string,
  mode: 'supabase' | 'local',
  token: string
): Promise<void> {
  if (mode === 'supabase') {
    const supabase = createSupabaseAuthedClient(token);
    if (!supabase) throw new Error('DB_UNAVAILABLE: Koneksi Supabase tidak tersedia.');

    const { data, error } = await supabase
      .from('tourism_spots')
      .delete()
      .eq('id', id)
      .select('id');
    if (error) throw mapSupabaseWriteError(error, 'Gagal menghapus data wisata.');
    if (!data || data.length === 0) throw new Error('NOT_FOUND:Data wisata tidak ditemukan.');
    return;
  }

  if (!isLocalFallbackAllowed()) {
    throw new Error('DB_UNAVAILABLE: Penyimpanan lokal tidak tersedia.');
  }

  const db = readLocalDb();
  const before = db.tourismSpots.length;
  db.tourismSpots = db.tourismSpots.filter((t) => t.id !== id);
  if (db.tourismSpots.length === before) {
    throw new Error('NOT_FOUND:Data wisata tidak ditemukan.');
  }
  writeLocalDb(db);
}

export async function createNewsServer(
  body: Partial<NewsArticle>,
  mode: 'supabase' | 'local',
  token: string
): Promise<NewsArticle> {
  if (!body.title?.trim() || !body.category) {
    throw new Error('Judul berita dan kategori wajib diisi.');
  }

  const safeUrl = sanitizeHttpUrl(body.image?.url);
  const baseSlug = sanitizeSlug(body.slug?.trim() || body.title);
  const status: PublishStatus = body.status === 'published' ? 'published' : 'draft';

  if (mode === 'supabase') {
    const supabase = createSupabaseAuthedClient(token);
    if (!supabase) throw new Error('DB_UNAVAILABLE: Koneksi Supabase tidak tersedia.');

    const { data: existingSlug } = await supabase
      .from('news_articles')
      .select('id')
      .eq('slug', baseSlug)
      .maybeSingle();

    const slug = existingSlug ? `${baseSlug}-${crypto.randomUUID().slice(0, 4)}` : baseSlug;

    const { data, error } = await mutateWithOptionalColumnRetry(
      {
        slug,
        kind: body.kind || 'Berita',
        title: body.title.trim(),
        category: body.category,
        published_at: body.publishedAt?.trim() || '',
        published_timestamp: body.publishedTimestamp || null,
        read_time: body.readTime?.trim() || '3 menit baca',
        author_name: body.authorPlaceholder?.trim() || 'Admin Kalurahan',
        excerpt: body.excerpt?.trim() || '',
        content: Array.isArray(body.content) ? body.content.filter(Boolean) : [],
        status,
        featured: Boolean(body.featured),
        image_url: safeUrl || null,
        cloudinary_public_id: body.image?.cloudinaryPublicId || null,
        image_alt: body.image?.alt || body.title.trim(),
        image_caption: body.image?.caption || null,
        is_prototype: body.isPrototype ?? false,
      },
      (row) => supabase.from('news_articles').insert(row).select('*').single()
    );
    if (error) throw mapSupabaseWriteError(error, 'Gagal menerbitkan artikel berita.');
    return mapNewsRow(data as Record<string, unknown>, true);
  }

  if (!isLocalFallbackAllowed()) {
    throw new Error('DB_UNAVAILABLE: Penyimpanan lokal tidak tersedia.');
  }

  const db = readLocalDb();
  let slug = baseSlug;
  if (db.news.some((n) => n.slug === slug)) {
    slug = `${slug}-${crypto.randomUUID().slice(0, 4)}`;
  }

  const nowIso = new Date().toISOString();
  const created: NewsArticle = {
    id: shortId('news'),
    slug,
    kind: body.kind || 'Berita',
    title: body.title.trim(),
    category: body.category,
    publishedAt: body.publishedAt?.trim() || '',
    publishedTimestamp: status === 'published' ? body.publishedTimestamp || nowIso : undefined,
    readTime: body.readTime?.trim() || '3 menit baca',
    authorPlaceholder: body.authorPlaceholder?.trim() || 'Admin Kalurahan',
    excerpt: body.excerpt?.trim() || '',
    content: Array.isArray(body.content) ? body.content.filter(Boolean) : [],
    status,
    featured: Boolean(body.featured),
    image: {
      assetKey: body.image?.assetKey,
      url: safeUrl,
      cloudinaryPublicId: body.image?.cloudinaryPublicId,
      artworkTheme: body.image?.artworkTheme || 'community',
      alt: body.image?.alt || body.title.trim(),
      caption: body.image?.caption,
    },
    isPrototype: body.isPrototype ?? false,
  };
  db.news.unshift(created);
  writeLocalDb(db);
  return created;
}

export async function updateNewsServer(
  id: string,
  body: Partial<NewsArticle>,
  mode: 'supabase' | 'local',
  token: string
): Promise<NewsArticle> {
  if (mode === 'supabase') {
    const supabase = createSupabaseAuthedClient(token);
    if (!supabase) throw new Error('DB_UNAVAILABLE: Koneksi Supabase tidak tersedia.');

    const row: Record<string, unknown> = {};
    if (body.slug !== undefined) {
      const cleanSlug = sanitizeSlug(body.slug);
      if (cleanSlug) row.slug = cleanSlug;
    }
    if (body.kind !== undefined) row.kind = body.kind;
    if (body.title !== undefined) row.title = body.title;
    if (body.category !== undefined) row.category = body.category;
    if (body.publishedAt !== undefined) row.published_at = body.publishedAt;
    if (body.publishedTimestamp !== undefined) row.published_timestamp = body.publishedTimestamp;
    if (body.readTime !== undefined) row.read_time = body.readTime;
    if (body.authorPlaceholder !== undefined) row.author_name = body.authorPlaceholder;
    if (body.excerpt !== undefined) row.excerpt = body.excerpt;
    if (body.content !== undefined) row.content = body.content;
    if (body.status !== undefined) row.status = body.status;
    if (body.featured !== undefined) row.featured = body.featured;
    if (body.isPrototype !== undefined) row.is_prototype = body.isPrototype;
    if (body.image !== undefined) {
      row.image_url = sanitizeHttpUrl(body.image.url) || null;
      row.cloudinary_public_id = body.image.cloudinaryPublicId || null;
      row.image_alt = body.image.alt || '';
      row.image_caption = body.image.caption || null;
    }

    const { data, error } = await mutateWithOptionalColumnRetry(row, (r) =>
      supabase.from('news_articles').update(r).eq('id', id).select('*').maybeSingle()
    );
    if (error) throw mapSupabaseWriteError(error, 'Gagal memperbarui artikel berita.');
    if (!data) throw new Error('NOT_FOUND:Berita tidak ditemukan.');
    return mapNewsRow(data as Record<string, unknown>, true);
  }

  if (!isLocalFallbackAllowed()) {
    throw new Error('DB_UNAVAILABLE: Penyimpanan lokal tidak tersedia.');
  }

  const db = readLocalDb();
  const idx = db.news.findIndex((n) => n.id === id);
  if (idx === -1) {
    throw new Error('NOT_FOUND:Berita tidak ditemukan.');
  }

  let nextSlug = body.slug ? sanitizeSlug(body.slug) : db.news[idx].slug;
  if (db.news.some((n, i) => i !== idx && n.slug === nextSlug)) {
    nextSlug = `${nextSlug}-${crypto.randomUUID().slice(0, 4)}`;
  }

  const nextStatus = body.status ?? db.news[idx].status;
  db.news[idx] = {
    ...db.news[idx],
    ...body,
    slug: nextSlug,
    publishedTimestamp:
      nextStatus === 'published'
        ? body.publishedTimestamp || db.news[idx].publishedTimestamp || new Date().toISOString()
        : undefined,
    image: body.image
      ? {
          ...db.news[idx].image,
          ...body.image,
          url: sanitizeHttpUrl(body.image.url),
        }
      : db.news[idx].image,
  };
  writeLocalDb(db);
  return db.news[idx];
}

export async function deleteNewsServer(
  id: string,
  mode: 'supabase' | 'local',
  token: string
): Promise<void> {
  if (mode === 'supabase') {
    const supabase = createSupabaseAuthedClient(token);
    if (!supabase) throw new Error('DB_UNAVAILABLE: Koneksi Supabase tidak tersedia.');

    const { data, error } = await supabase
      .from('news_articles')
      .delete()
      .eq('id', id)
      .select('id');
    if (error) throw mapSupabaseWriteError(error, 'Gagal menghapus berita.');
    if (!data || data.length === 0) throw new Error('NOT_FOUND:Berita tidak ditemukan.');
    return;
  }

  if (!isLocalFallbackAllowed()) {
    throw new Error('DB_UNAVAILABLE: Penyimpanan lokal tidak tersedia.');
  }

  const db = readLocalDb();
  const before = db.news.length;
  db.news = db.news.filter((n) => n.id !== id);
  if (db.news.length === before) {
    throw new Error('NOT_FOUND:Berita tidak ditemukan.');
  }
  writeLocalDb(db);
}

export async function createUmkmServer(
  body: Partial<UmkmProduct>,
  mode: 'supabase' | 'local',
  token: string
): Promise<UmkmProduct> {
  if (!body.name?.trim() || !body.businessNamePlaceholder?.trim()) {
    throw new Error('Nama produk dan nama usaha UMKM wajib diisi.');
  }

  const safeUrl = sanitizeHttpUrl(body.image?.url);
  const slug = `${sanitizeSlug(body.slug?.trim() || `${body.name}-${body.businessNamePlaceholder}`)}-${crypto.randomUUID().slice(0, 4)}`;

  if (mode === 'supabase') {
    const supabase = createSupabaseAuthedClient(token);
    if (!supabase) throw new Error('DB_UNAVAILABLE: Koneksi Supabase tidak tersedia.');

    const resolvedPadukuhanId = await resolveSupabasePadukuhanId(supabase, body.padukuhanId);

    const { data, error } = await mutateWithOptionalColumnRetry(
      {
        slug,
        name: body.name.trim(),
        business_name: body.businessNamePlaceholder.trim(),
        category: body.category || 'Pangan Olahan',
        short_description: body.shortDescription?.trim() || '',
        story: body.story?.trim() || body.shortDescription?.trim() || '',
        availability_note: body.availabilityNote?.trim() || 'Tersedia di pelaku UMKM setempat',
        contact_info: body.contactInfo?.trim() || null,
        location_address: body.locationAddress?.trim() || null,
        padukuhan_id: resolvedPadukuhanId,
        image_url: safeUrl || null,
        cloudinary_public_id: body.image?.cloudinaryPublicId || null,
        image_alt: body.image?.alt || body.name.trim(),
        status: body.status === 'published' ? 'published' : 'draft',
        is_prototype: body.isPrototype ?? false,
      },
      (row) => supabase.from('umkm_products').insert(row).select('*').single()
    );
    if (error) throw mapSupabaseWriteError(error, 'Gagal menambahkan produk UMKM.');
    return mapUmkmRow(data as Record<string, unknown>, true);
  }

  if (!isLocalFallbackAllowed()) {
    throw new Error('DB_UNAVAILABLE: Penyimpanan lokal tidak tersedia.');
  }

  const db = readLocalDb();
  const created: UmkmProduct = {
    id: shortId('umkm'),
    slug,
    name: body.name.trim(),
    businessNamePlaceholder: body.businessNamePlaceholder.trim(),
    category: body.category || 'Pangan Olahan',
    shortDescription: body.shortDescription?.trim() || '',
    story: body.story?.trim() || body.shortDescription?.trim() || '',
    availabilityNote: body.availabilityNote?.trim() || 'Tersedia di pelaku UMKM setempat',
    contactInfo: body.contactInfo?.trim() || '',
    locationAddress: body.locationAddress?.trim() || 'Kalurahan Monggol, Saptosari',
    padukuhanId: body.padukuhanId,
    image: {
      assetKey: body.image?.assetKey,
      url: safeUrl,
      cloudinaryPublicId: body.image?.cloudinaryPublicId,
      artworkTheme: body.image?.artworkTheme || 'product',
      alt: body.image?.alt || body.name.trim(),
    },
    status: body.status === 'published' ? 'published' : 'draft',
    publishedTimestamp: body.status === 'published' ? new Date().toISOString() : undefined,
    isPrototype: body.isPrototype ?? false,
  };
  db.umkmProducts.unshift(created);
  writeLocalDb(db);
  return created;
}

export async function updateUmkmServer(
  id: string,
  body: Partial<UmkmProduct>,
  mode: 'supabase' | 'local',
  token: string
): Promise<UmkmProduct> {
  if (mode === 'supabase') {
    const supabase = createSupabaseAuthedClient(token);
    if (!supabase) throw new Error('DB_UNAVAILABLE: Koneksi Supabase tidak tersedia.');

    const row: Record<string, unknown> = {};
    if (body.name !== undefined) row.name = body.name;
    if (body.businessNamePlaceholder !== undefined) row.business_name = body.businessNamePlaceholder;
    if (body.category !== undefined) row.category = body.category;
    if (body.shortDescription !== undefined) row.short_description = body.shortDescription;
    if (body.story !== undefined) row.story = body.story;
    if (body.availabilityNote !== undefined) row.availability_note = body.availabilityNote;
    if (body.contactInfo !== undefined) row.contact_info = body.contactInfo || null;
    if (body.locationAddress !== undefined) row.location_address = body.locationAddress || null;
    if (body.padukuhanId !== undefined) {
      row.padukuhan_id = await resolveSupabasePadukuhanId(supabase, body.padukuhanId);
    }
    if (body.status !== undefined) row.status = body.status;
    if (body.isPrototype !== undefined) row.is_prototype = body.isPrototype;
    if (body.image !== undefined) {
      row.image_url = sanitizeHttpUrl(body.image.url) || null;
      row.cloudinary_public_id = body.image.cloudinaryPublicId || null;
      row.image_alt = body.image.alt || '';
    }

    const { data, error } = await mutateWithOptionalColumnRetry(row, (r) =>
      supabase.from('umkm_products').update(r).eq('id', id).select('*').maybeSingle()
    );
    if (error) throw mapSupabaseWriteError(error, 'Gagal memperbarui produk UMKM.');
    if (!data) throw new Error('NOT_FOUND:Data UMKM tidak ditemukan.');
    return mapUmkmRow(data as Record<string, unknown>, true);
  }

  if (!isLocalFallbackAllowed()) {
    throw new Error('DB_UNAVAILABLE: Penyimpanan lokal tidak tersedia.');
  }

  const db = readLocalDb();
  const idx = db.umkmProducts.findIndex((u) => u.id === id);
  if (idx === -1) {
    throw new Error('NOT_FOUND:Data UMKM tidak ditemukan.');
  }
  const nextStatus = body.status ?? db.umkmProducts[idx].status;
  db.umkmProducts[idx] = {
    ...db.umkmProducts[idx],
    ...body,
    publishedTimestamp:
      nextStatus === 'published'
        ? body.publishedTimestamp ||
          db.umkmProducts[idx].publishedTimestamp ||
          new Date().toISOString()
        : undefined,
    image: body.image
      ? {
          ...db.umkmProducts[idx].image,
          ...body.image,
          url: sanitizeHttpUrl(body.image.url),
        }
      : db.umkmProducts[idx].image,
  };
  writeLocalDb(db);
  return db.umkmProducts[idx];
}

export async function deleteUmkmServer(
  id: string,
  mode: 'supabase' | 'local',
  token: string
): Promise<void> {
  if (mode === 'supabase') {
    const supabase = createSupabaseAuthedClient(token);
    if (!supabase) throw new Error('DB_UNAVAILABLE: Koneksi Supabase tidak tersedia.');

    const { data, error } = await supabase
      .from('umkm_products')
      .delete()
      .eq('id', id)
      .select('id');
    if (error) throw mapSupabaseWriteError(error, 'Gagal menghapus produk UMKM.');
    if (!data || data.length === 0) throw new Error('NOT_FOUND:Data UMKM tidak ditemukan.');
    return;
  }

  if (!isLocalFallbackAllowed()) {
    throw new Error('DB_UNAVAILABLE: Penyimpanan lokal tidak tersedia.');
  }

  const db = readLocalDb();
  const before = db.umkmProducts.length;
  db.umkmProducts = db.umkmProducts.filter((u) => u.id !== id);
  if (db.umkmProducts.length === before) {
    throw new Error('NOT_FOUND:Data UMKM tidak ditemukan.');
  }
  writeLocalDb(db);
}

export async function createGalleryServer(
  body: Partial<GalleryPhoto>,
  mode: 'supabase' | 'local',
  token: string
): Promise<GalleryPhoto> {
  const safeUrl = sanitizeHttpUrl(body.image?.url);
  if (!body.title?.trim() || (!safeUrl && !body.image?.assetKey)) {
    throw new Error('Judul foto dan gambar wajib diisi.');
  }

  const slug = `${sanitizeSlug(body.slug?.trim() || body.title)}-${crypto.randomUUID().slice(0, 4)}`;

  if (mode === 'supabase') {
    const supabase = createSupabaseAuthedClient(token);
    if (!supabase) throw new Error('DB_UNAVAILABLE: Koneksi Supabase tidak tersedia.');

    const { data, error } = await mutateWithOptionalColumnRetry(
      {
        slug,
        title: body.title.trim(),
        category: body.category || 'Kegiatan Warga',
        date_label: body.dateLabel?.trim() || 'Dokumentasi Kalurahan',
        caption: body.caption?.trim() || '',
        photographer: body.photographerPlaceholder?.trim() || 'Admin Kalurahan',
        aspect: body.aspect || 'wide',
        image_url: safeUrl || '/images/hero_monggol_landscape_1796051277975.jpg',
        cloudinary_public_id: body.image?.cloudinaryPublicId || null,
        image_alt: body.image?.alt || body.title.trim(),
        status: body.status === 'published' ? 'published' : 'draft',
        is_prototype: body.isPrototype ?? false,
      },
      (row) => supabase.from('gallery_photos').insert(row).select('*').single()
    );
    if (error) throw mapSupabaseWriteError(error, 'Gagal menambahkan foto galeri.');
    return mapGalleryRow(data as Record<string, unknown>, true);
  }

  if (!isLocalFallbackAllowed()) {
    throw new Error('DB_UNAVAILABLE: Penyimpanan lokal tidak tersedia.');
  }

  const db = readLocalDb();
  const created: GalleryPhoto = {
    id: shortId('gal'),
    slug,
    title: body.title.trim(),
    category: body.category || 'Kegiatan Warga',
    dateLabel: body.dateLabel?.trim() || 'Dokumentasi Kalurahan',
    caption: body.caption?.trim() || '',
    photographerPlaceholder: body.photographerPlaceholder?.trim() || 'Admin Kalurahan',
    aspect: body.aspect || 'wide',
    image: {
      assetKey: body.image?.assetKey,
      url: safeUrl,
      cloudinaryPublicId: body.image?.cloudinaryPublicId,
      alt: body.image?.alt || body.title.trim(),
    },
    status: body.status === 'published' ? 'published' : 'draft',
    publishedTimestamp: body.status === 'published' ? new Date().toISOString() : undefined,
    isPrototype: body.isPrototype ?? false,
  };
  db.galleryPhotos.unshift(created);
  writeLocalDb(db);
  return created;
}

export async function updateGalleryServer(
  id: string,
  body: Partial<GalleryPhoto>,
  mode: 'supabase' | 'local',
  token: string
): Promise<GalleryPhoto> {
  if (mode === 'supabase') {
    const supabase = createSupabaseAuthedClient(token);
    if (!supabase) throw new Error('DB_UNAVAILABLE: Koneksi Supabase tidak tersedia.');

    const row: Record<string, unknown> = {};
    if (body.title !== undefined) row.title = body.title;
    if (body.category !== undefined) row.category = body.category;
    if (body.dateLabel !== undefined) row.date_label = body.dateLabel;
    if (body.caption !== undefined) row.caption = body.caption;
    if (body.photographerPlaceholder !== undefined) row.photographer = body.photographerPlaceholder;
    if (body.aspect !== undefined) row.aspect = body.aspect;
    if (body.status !== undefined) row.status = body.status;
    if (body.isPrototype !== undefined) row.is_prototype = body.isPrototype;
    if (body.image !== undefined) {
      if (body.image.url?.trim()) {
        const safeUrl = sanitizeHttpUrl(body.image.url);
        if (!safeUrl) {
          throw new Error('Tautan gambar galeri tidak valid. Gunakan URL https:// atau unggah berkas gambar.');
        }
        row.image_url = safeUrl;
      }
      row.cloudinary_public_id = body.image.cloudinaryPublicId || null;
      row.image_alt = body.image.alt || '';
    }

    const { data, error } = await mutateWithOptionalColumnRetry(row, (r) =>
      supabase.from('gallery_photos').update(r).eq('id', id).select('*').maybeSingle()
    );
    if (error) throw mapSupabaseWriteError(error, 'Gagal memperbarui foto galeri.');
    if (!data) throw new Error('NOT_FOUND:Foto galeri tidak ditemukan.');
    return mapGalleryRow(data as Record<string, unknown>, true);
  }

  if (!isLocalFallbackAllowed()) {
    throw new Error('DB_UNAVAILABLE: Penyimpanan lokal tidak tersedia.');
  }

  const db = readLocalDb();
  const idx = db.galleryPhotos.findIndex((g) => g.id === id);
  if (idx === -1) {
    throw new Error('NOT_FOUND:Foto galeri tidak ditemukan.');
  }
  const nextStatus = body.status ?? db.galleryPhotos[idx].status;
  db.galleryPhotos[idx] = {
    ...db.galleryPhotos[idx],
    ...body,
    publishedTimestamp:
      nextStatus === 'published'
        ? body.publishedTimestamp ||
          db.galleryPhotos[idx].publishedTimestamp ||
          new Date().toISOString()
        : undefined,
    image: body.image
      ? {
          ...db.galleryPhotos[idx].image,
          ...body.image,
          url: sanitizeHttpUrl(body.image.url) ?? db.galleryPhotos[idx].image.url,
        }
      : db.galleryPhotos[idx].image,
  };
  writeLocalDb(db);
  return db.galleryPhotos[idx];
}

export async function deleteGalleryServer(
  id: string,
  mode: 'supabase' | 'local',
  token: string
): Promise<void> {
  if (mode === 'supabase') {
    const supabase = createSupabaseAuthedClient(token);
    if (!supabase) throw new Error('DB_UNAVAILABLE: Koneksi Supabase tidak tersedia.');

    const { data, error } = await supabase
      .from('gallery_photos')
      .delete()
      .eq('id', id)
      .select('id');
    if (error) throw mapSupabaseWriteError(error, 'Gagal menghapus foto galeri.');
    if (!data || data.length === 0) throw new Error('NOT_FOUND:Foto galeri tidak ditemukan.');
    return;
  }

  if (!isLocalFallbackAllowed()) {
    throw new Error('DB_UNAVAILABLE: Penyimpanan lokal tidak tersedia.');
  }

  const db = readLocalDb();
  const before = db.galleryPhotos.length;
  db.galleryPhotos = db.galleryPhotos.filter((g) => g.id !== id);
  if (db.galleryPhotos.length === before) {
    throw new Error('NOT_FOUND:Foto galeri tidak ditemukan.');
  }
  writeLocalDb(db);
}

export async function publishContentServer(
  table: PublishableTable,
  id: string,
  publish: boolean,
  markNonPrototype: boolean,
  mode: 'supabase' | 'local',
  token: string
): Promise<{
  table: PublishableTable;
  id: string;
  status: PublishStatus;
  publishedTimestamp?: string;
}> {
  if (mode === 'supabase') {
    const supabase = createSupabaseAuthedClient(token);
    if (!supabase) throw new Error('DB_UNAVAILABLE: Koneksi Supabase tidak tersedia.');

    const { data, error } = await supabase.rpc('publish_content_item', {
      p_table: table,
      p_id: id,
      p_publish: publish,
      p_mark_non_prototype: markNonPrototype,
    });

    if (error) throw mapSupabaseWriteError(error, 'Gagal mengubah status publikasi konten.');
    const result = (data || {}) as {
      status?: PublishStatus;
      published_timestamp?: string | null;
    };
    return {
      table,
      id,
      status: result.status || (publish ? 'published' : 'draft'),
      publishedTimestamp: result.published_timestamp || undefined,
    };
  }

  if (!isLocalFallbackAllowed()) {
    throw new Error('DB_UNAVAILABLE: Penyimpanan lokal tidak tersedia.');
  }

  const db = readLocalDb();
  const nextStatus: PublishStatus = publish ? 'published' : 'draft';
  const nextTs = publish ? new Date().toISOString() : undefined;

  const updateCollection = <
    T extends { id: string; status?: PublishStatus; publishedTimestamp?: string; isPrototype: boolean },
  >(
    items: T[]
  ): boolean => {
    const idx = items.findIndex((item) => item.id === id);
    if (idx === -1) return false;
    items[idx] = {
      ...items[idx],
      status: nextStatus,
      publishedTimestamp: nextTs,
      isPrototype: markNonPrototype ? false : items[idx].isPrototype,
    };
    return true;
  };

  let found = false;
  if (table === 'officials') found = updateCollection(db.officials);
  if (table === 'potentials') found = updateCollection(db.potentials);
  if (table === 'tourism_spots') found = updateCollection(db.tourismSpots);
  if (table === 'news_articles') found = updateCollection(db.news);
  if (table === 'umkm_products') found = updateCollection(db.umkmProducts);
  if (table === 'gallery_photos') found = updateCollection(db.galleryPhotos);

  if (!found) {
    throw new Error('NOT_FOUND:Konten tidak ditemukan.');
  }

  writeLocalDb(db);
  return { table, id, status: nextStatus, publishedTimestamp: nextTs };
}

export async function listAdminUsersServer(
  mode: 'supabase' | 'local',
  token: string,
  currentUser: AdminUser
): Promise<AdminUser[]> {
  if (mode === 'local') {
    return [currentUser];
  }

  const supabase = createSupabaseAuthedClient(token);
  if (!supabase) throw new Error('DB_UNAVAILABLE: Koneksi Supabase tidak tersedia.');

  const { data, error } = await supabase
    .from('admin_users')
    .select('user_id, email, full_name, role, is_active, created_at')
    .order('created_at', { ascending: true });

  if (error) throw mapSupabaseWriteError(error, 'Gagal memuat daftar akun admin.');

  return (data || []).map((row) => ({
    id: String(row.user_id),
    email: String(row.email),
    name: String(row.full_name),
    role: 'admin',
    isActive: Boolean(row.is_active),
    createdAt: row.created_at ? String(row.created_at) : undefined,
  }));
}

export async function createAdminUserServer(
  payload: { email?: string; fullName?: string; password?: string },
  mode: 'supabase' | 'local',
  token: string
): Promise<AdminUser> {
  if (mode !== 'supabase') {
    throw new Error('Penambahan akun admin hanya tersedia saat Supabase aktif.');
  }

  const email = payload.email?.trim().toLowerCase() || '';
  const fullName = payload.fullName?.trim() || '';
  const password = payload.password || '';

  if (!email || !email.includes('@') || !fullName || password.length < 12) {
    throw new Error(
      'Email valid, nama lengkap, dan kata sandi minimal 12 karakter wajib diisi.'
    );
  }

  const authedClient = createSupabaseAuthedClient(token);
  const serviceClient = createSupabaseServiceClient();
  if (!authedClient || !serviceClient) {
    throw new Error(
      'DB_UNAVAILABLE: Konfigurasi Supabase Service Role Key diperlukan untuk membuat akun admin baru.'
    );
  }

  // Pastikan pemanggil masih terverifikasi sebagai admin aktif sebelum membuat akun Auth
  const { data: callerAuth, error: callerErr } = await authedClient.auth.getUser(token);
  if (callerErr || !callerAuth.user) {
    throw new Error('FORBIDDEN: Sesi admin tidak sah.');
  }
  const { data: callerAdmin } = await authedClient
    .from('admin_users')
    .select('user_id')
    .eq('user_id', callerAuth.user.id)
    .eq('is_active', true)
    .eq('role', 'admin')
    .maybeSingle();

  if (!callerAdmin) {
    throw new Error('FORBIDDEN: Hanya admin aktif yang dapat menambahkan admin baru.');
  }

  const { data: createdAuth, error: createAuthErr } =
    await serviceClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName, name: fullName },
    });

  if (createAuthErr || !createdAuth.user) {
    const rawMsg = createAuthErr?.message || '';
    if (rawMsg.toLowerCase().includes('already') || rawMsg.toLowerCase().includes('exists')) {
      throw new Error('Email tersebut sudah terdaftar pada Supabase Auth.');
    }
    throw new Error('Gagal membuat akun autentikasi untuk admin baru.');
  }

  const newUserId = createdAuth.user.id;
  const { data: insertedRow, error: insertErr } = await authedClient
    .from('admin_users')
    .insert({
      user_id: newUserId,
      email,
      full_name: fullName,
      role: 'admin',
      is_active: true,
    })
    .select('user_id, email, full_name, role, is_active, created_at')
    .single();

  if (insertErr || !insertedRow) {
    const { error: rollbackErr } = await serviceClient.auth.admin.deleteUser(newUserId);
    if (rollbackErr) {
      console.error('[Create Admin Rollback Error]', rollbackErr.message);
    }
    throw mapSupabaseWriteError(
      insertErr || { message: 'Gagal mendaftarkan admin ke tabel admin_users.' },
      'Gagal mendaftarkan admin ke tabel admin_users.'
    );
  }

  return {
    id: String(insertedRow.user_id),
    email: String(insertedRow.email),
    name: String(insertedRow.full_name),
    role: 'admin',
    isActive: Boolean(insertedRow.is_active),
    createdAt: insertedRow.created_at ? String(insertedRow.created_at) : undefined,
  };
}

export async function updateAdminUserServer(
  targetUserId: string,
  payload: { fullName?: string; isActive?: boolean },
  mode: 'supabase' | 'local',
  token: string
): Promise<AdminUser> {
  if (mode !== 'supabase') {
    throw new Error('Pengelolaan status akun admin memerlukan mode Supabase.');
  }

  const authedClient = createSupabaseAuthedClient(token);
  if (!authedClient) throw new Error('DB_UNAVAILABLE: Koneksi Supabase tidak tersedia.');

  const updateRow: Record<string, unknown> = {};
  if (payload.fullName !== undefined) {
    const cleanName = payload.fullName.trim();
    if (!cleanName) throw new Error('Nama lengkap admin tidak boleh kosong.');
    updateRow.full_name = cleanName;
  }
  if (payload.isActive !== undefined) {
    updateRow.is_active = Boolean(payload.isActive);
  }

  if (Object.keys(updateRow).length === 0) {
    throw new Error('Tidak ada perubahan akun admin yang dikirimkan.');
  }

  const { data, error } = await authedClient
    .from('admin_users')
    .update(updateRow)
    .eq('user_id', targetUserId)
    .select('user_id, email, full_name, role, is_active, created_at')
    .maybeSingle();

  if (error) throw mapSupabaseWriteError(error, 'Gagal memperbarui akun admin.');
  if (!data) throw new Error('NOT_FOUND:Akun admin tidak ditemukan.');

  return {
    id: String(data.user_id),
    email: String(data.email),
    name: String(data.full_name),
    role: 'admin',
    isActive: Boolean(data.is_active),
    createdAt: data.created_at ? String(data.created_at) : undefined,
  };
}

export async function deleteAdminUserServer(
  targetUserId: string,
  callerUserId: string,
  mode: 'supabase' | 'local',
  token: string
): Promise<void> {
  if (mode !== 'supabase') {
    throw new Error('Penghapusan akun admin memerlukan mode Supabase.');
  }

  if (targetUserId === callerUserId) {
    throw new Error('Anda tidak dapat menghapus akun admin yang sedang Anda gunakan.');
  }

  const authedClient = createSupabaseAuthedClient(token);
  if (!authedClient) throw new Error('DB_UNAVAILABLE: Koneksi Supabase tidak tersedia.');

  // Hapus dari admin_users dahulu dengan JWT caller agar trigger LAST_ACTIVE_ADMIN & RLS dijalankan
  const { data, error } = await authedClient
    .from('admin_users')
    .delete()
    .eq('user_id', targetUserId)
    .select('user_id');

  if (error) throw mapSupabaseWriteError(error, 'Gagal menghapus akun admin.');
  if (!data || data.length === 0) {
    throw new Error('NOT_FOUND:Akun admin tidak ditemukan.');
  }

  const serviceClient = createSupabaseServiceClient();
  if (serviceClient) {
    const { error: authDelErr } = await serviceClient.auth.admin.deleteUser(targetUserId);
    if (authDelErr) {
      console.error('[Delete Auth User Warning]', authDelErr.message);
    }
  }
}

export { INITIAL_VILLAGE_DB };
