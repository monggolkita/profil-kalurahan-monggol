import type {
  DemographicGroup,
  GalleryPhoto,
  NewsArticle,
  Official,
  PadukuhanSummary,
  StatisticItem,
  TourismSpot,
  UmkmProduct,
  VillageDatabase,
  VillagePotential,
  VillageProfile,
} from '../types/village.ts';

/**
 * DATA PROFIL & KONTEN — KALURAHAN MONGGOL
 * Data awal untuk tampilan beranda dan modul CMS Pemerintah Kalurahan Monggol,
 * Kapanewon Saptosari, Kabupaten Gunungkidul.
 */

export const VILLAGE_PROFILE: VillageProfile = {
  id: 'kalurahan-monggol',
  name: 'Kalurahan Monggol',
  kapanewon: 'Kapanewon Saptosari',
  kabupaten: 'Kabupaten Gunungkidul',
  provinsi: 'Daerah Istimewa Yogyakarta',
  tagline: 'Mengenal potensi, kehidupan, dan kebersamaan masyarakat Monggol.',
  shortDescription:
    'Kalurahan Monggol merupakan bagian dari wilayah Kapanewon Saptosari, Kabupaten Gunungkidul, yang tumbuh di atas bentang perbukitan karst selatan Yogyakarta dengan karakter agraris, tradisi gotong royong, dan semangat kemandirian warga.',
  geographyOverview:
    'Secara topografis, wilayah Monggol memiliki kontur perbukitan kapur yang landai hingga berteras, diselingi cekungan tanah subur (ledok) yang dimanfaatkan masyarakat sebagai lahan pertanian tadah hujan, pekarangan produktif, serta hutan rakyat.',
  areaOverview:
    'Permukiman warga tersebar dalam beberapa padukuhan yang terhubung oleh jaringan jalan kalurahan, membentuk kesatuan ruang sosial yang menjaga keseimbangan antara lahan budidaya, kawasan hijau, dan fasilitas pelayanan publik.',
  historySummary:
    'Penamaan dan tumbuh kembang Kalurahan Monggol berakar dari sejarah pembukaan permukiman di kawasan selatan Gunungkidul, di mana nilai kebersamaan (sambatan), pelestarian sumber daya alam, dan tata pemerintahan kalurahan terus diwariskan lintas generasi.',
  historyParagraphs: [
    'Sejarah perkembangan Kalurahan Monggol tidak terlepas dari dinamika masyarakat agraris di kawasan Pegunungan Sewu bagian selatan. Sejak masa awal berdirinya padukuhan-padukuhan perintis, warga membangun tata kehidupan yang bertumpu pada solidaritas sosial dan pengelolaan lahan berbatu menjadi tegalan produktif.',
    'Dalam perjalanannya, penataan administratif pemerintahan kalurahan di lingkungan Kapanewon Saptosari memperkuat peran lembaga kemasyarakatan, karang taruna, kelompok tani, serta pelaku usaha rumahan dalam menjaga ketahanan ekonomi keluarga.',
    'Semangat gotong royong dan pelestarian nilai budaya lokal terus menjadi landasan masyarakat Monggol dalam membangun kemandirian wilayah.',
  ],
  vision:
    'Mewujudkan Kalurahan Monggol yang mandiri, berdaya saing berbasis potensi lokal, berbudaya, dan melayani masyarakat secara terbuka serta berkelanjutan.',
  missions: [
    'Menyelenggarakan tata kelola pemerintahan kalurahan yang tertib, responsif, dan transparan bagi seluruh warga.',
    'Menguatkan produktivitas sektor pertanian lahan kering, peternakan rakyat, dan ketahanan pangan keluarga.',
    'Mendorong pengembangan UMKM, kerajinan, dan ekonomi kreatif warga melalui pendampingan serta promosi digital.',
    'Melestarikan nilai budaya lokal, tradisi gotong royong, dan kelestarian lingkungan kawasan karst Saptosari.',
  ],
  boundaries: [
    { direction: 'Sebelah Utara', neighbor: 'Wilayah kalurahan di Kapanewon Saptosari' },
    { direction: 'Sebelah Timur', neighbor: 'Wilayah kalurahan di Kabupaten Gunungkidul' },
    { direction: 'Sebelah Selatan', neighbor: 'Kawasan perbukitan selatan Saptosari' },
    { direction: 'Sebelah Barat', neighbor: 'Wilayah kalurahan di Kapanewon Saptosari' },
  ],
  officeAddressPlaceholder:
    'Balai Kalurahan Monggol, Kapanewon Saptosari, Kabupaten Gunungkidul, Daerah Istimewa Yogyakarta',
  serviceHoursPlaceholder: 'Senin – Kamis: 08.00 – 15.00 WIB · Jumat: 08.00 – 11.30 WIB',
  contactPlaceholder: {
    phone: '',
    email: '',
    website: 'monggol-saptosari.gunungkidulkab.go.id',
  },
  lurahWelcome: {
    namePlaceholder: 'Lurah Monggol',
    position: 'Lurah Monggol',
    message:
      'Selamat datang di website resmi Kalurahan Monggol. Website ini hadir sebagai media informasi, komunikasi, dan pengenalan potensi kalurahan kepada masyarakat. Kami berharap platform ini dapat menjadi jembatan informasi serta mendukung keterbukaan dan kemajuan Kalurahan Monggol.',
    extendedMessage: [
      'Di tengah perkembangan teknologi informasi saat ini, keterbukaan akses terhadap profil wilayah, agenda kegiatan, layanan pemerintahan, serta produk karya warga menjadi kebutuhan bersama. Kehadiran portal ini dirancang untuk memudahkan masyarakat mengakses informasi Kalurahan Monggol.',
      'Kami mengajak seluruh pamong kalurahan, dukuh, lembaga kemasyarakatan, pemuda, dan pelaku usaha lokal untuk berkolaborasi menjaga informasi yang akurat dan bermanfaat bagi masyarakat luas.',
    ],
    photo: {
      assetKey: 'lurahPortrait',
      alt: 'Potret Lurah Monggol mengenakan busana lurik Jawa di pendopo kalurahan',
      caption: 'Pimpinan Pemerintah Kalurahan Monggol, Kapanewon Saptosari.',
    },
  },
  heroPhoto: {
    assetKey: 'heroLandscape',
    alt: 'Pemandangan lanskap perbukitan kapur dan permukiman pedesaan Gunungkidul pada pagi hari',
  },
  areaPhoto: {
    assetKey: 'agricultureTerraces',
    alt: 'Bentang alam lahan pertanian terasering batu kapur di wilayah perbukitan Gunungkidul',
    caption: 'Fig. 1 — Karakteristik lahan tegalan berteras di kawasan perbukitan kapur selatan Gunungkidul.',
  },
};

export const VILLAGE_OFFICIALS: Official[] = [
  {
    id: 'off-1',
    namePlaceholder: 'Lurah Monggol',
    position: 'Lurah Monggol',
    tier: 'Lurah',
    unit: 'Pimpinan Kalurahan',
    dutiesSummary:
      'Memimpin penyelenggaraan pemerintahan kalurahan, pelaksanaan pembangunan, pembinaan kemasyarakatan, dan pemberdayaan masyarakat.',
    initials: 'LR',
    displayOrder: 1,
    isPrototype: false,
  },
  {
    id: 'off-2',
    namePlaceholder: 'Carik Monggol',
    position: 'Carik',
    tier: 'Sekretariat',
    unit: 'Sekretariat Kalurahan',
    dutiesSummary:
      'Membantu Lurah dalam bidang administrasi pemerintahan, penyusunan rencana program kerja, dan koordinasi pelayanan kesekretariatan.',
    initials: 'CR',
    displayOrder: 2,
    isPrototype: false,
  },
  {
    id: 'off-3',
    namePlaceholder: 'Kaur Tata Laksana',
    position: 'Kepala Urusan Tata Laksana',
    tier: 'Sekretariat',
    unit: 'Urusan Tata Laksana',
    dutiesSummary:
      'Mengelola urusan ketatausahaan, tata naskah dinas, kearsipan, perlengkapan kantor, dan administrasi umum kalurahan.',
    initials: 'TL',
    displayOrder: 3,
    isPrototype: false,
  },
  {
    id: 'off-4',
    namePlaceholder: 'Kaur Pangripta',
    position: 'Kepala Urusan Pangripta',
    tier: 'Sekretariat',
    unit: 'Urusan Pangripta',
    dutiesSummary:
      'Menyiapkan bahan perencanaan pembangunan kalurahan, inventarisasi data, serta penyusunan laporan program kerja.',
    initials: 'PG',
    displayOrder: 4,
    isPrototype: false,
  },
  {
    id: 'off-5',
    namePlaceholder: 'Kaur Danarta',
    position: 'Kepala Urusan Danarta',
    tier: 'Sekretariat',
    unit: 'Urusan Danarta',
    dutiesSummary:
      'Mengelola administrasi keuangan kalurahan, penatausahaan anggaran pendapatan dan belanja, serta pelaporan keuangan.',
    initials: 'DN',
    displayOrder: 5,
    isPrototype: false,
  },
  {
    id: 'off-6',
    namePlaceholder: 'Kasi Jagabaya',
    position: 'Kepala Seksi Jagabaya',
    tier: 'Pelaksana Teknis',
    unit: 'Seksi Pemerintahan & Keamanan',
    dutiesSummary:
      'Melaksanakan pelayanan administrasi kependudukan, pertanahan, ketenteraman, serta ketertiban lingkungan masyarakat.',
    initials: 'JB',
    displayOrder: 6,
    isPrototype: false,
  },
  {
    id: 'off-7',
    namePlaceholder: 'Kasi Ulu-Ulu',
    position: 'Kepala Seksi Ulu-Ulu',
    tier: 'Pelaksana Teknis',
    unit: 'Seksi Kesejahteraan & Pembangunan',
    dutiesSummary:
      'Mengkoordinasikan pembangunan prasarana wilayah, pemberdayaan ekonomi warga, pertanian, dan pengelolaan lingkungan.',
    initials: 'UU',
    displayOrder: 7,
    isPrototype: false,
  },
  {
    id: 'off-8',
    namePlaceholder: 'Kasi Kamituwa',
    position: 'Kepala Seksi Kamituwa',
    tier: 'Pelaksana Teknis',
    unit: 'Seksi Kemasyarakatan & Budaya',
    dutiesSummary:
      'Menangani pembinaan sosial, pendidikan, kesehatan masyarakat, kepemudaan, serta pelestarian seni budaya tradisi.',
    initials: 'KM',
    displayOrder: 8,
    isPrototype: false,
  },
  {
    id: 'off-9',
    namePlaceholder: 'Dukuh Baros Lor',
    position: 'Dukuh Baros Lor',
    tier: 'Kewilayahan',
    unit: 'Padukuhan Baros Lor',
    dutiesSummary:
      'Menjalankan tugas kewilayahan sebagai kepanjangan tangan Lurah dalam pelayanan warga dan penggerak gotong royong padukuhan.',
    initials: 'BL',
    displayOrder: 9,
    isPrototype: false,
  },
  {
    id: 'off-10',
    namePlaceholder: 'Dukuh Baros Kidul',
    position: 'Dukuh Baros Kidul',
    tier: 'Kewilayahan',
    unit: 'Padukuhan Baros Kidul',
    dutiesSummary:
      'Memfasilitasi musyawarah warga, pendataan kependudukan tingkat padukuhan, serta pengawasan ketertiban lingkungan.',
    initials: 'BK',
    displayOrder: 10,
    isPrototype: false,
  },
  {
    id: 'off-11',
    namePlaceholder: 'Dukuh Monggol',
    position: 'Dukuh Monggol',
    tier: 'Kewilayahan',
    unit: 'Padukuhan Monggol',
    dutiesSummary:
      'Mengawal program pemberdayaan masyarakat, posyandu, dan kegiatan pembangunan infrastruktur lingkungan padukuhan.',
    initials: 'MG',
    displayOrder: 11,
    isPrototype: false,
  },
  {
    id: 'off-12',
    namePlaceholder: 'Dukuh Bacak',
    position: 'Dukuh Bacak',
    tier: 'Kewilayahan',
    unit: 'Padukuhan Bacak',
    dutiesSummary:
      'Membina lembaga kemasyarakatan padukuhan, kelompok tani, serta komunikasi warga dengan pemerintah kalurahan.',
    initials: 'BC',
    displayOrder: 12,
    isPrototype: false,
  },
];

export const HERO_STATISTICS: StatisticItem[] = [
  {
    id: 'stat-population',
    label: 'Jumlah Penduduk',
    value: '4.850',
    unit: 'Jiwa',
    note: 'Data kependudukan kalurahan',
  },
  {
    id: 'stat-households',
    label: 'Jumlah Kepala Keluarga',
    value: '1.420',
    unit: 'KK',
    note: 'Kepala keluarga tercatat',
  },
  {
    id: 'stat-padukuhan',
    label: 'Jumlah Padukuhan',
    value: '9',
    unit: 'Padukuhan',
    note: 'Pembagian wilayah administrasi',
  },
  {
    id: 'stat-area',
    label: 'Luas Wilayah',
    value: '9,45',
    unit: 'km²',
    note: 'Luas wilayah Kalurahan Monggol',
  },
];

export const AGE_DISTRIBUTION: DemographicGroup[] = [
  { label: 'Usia Anak (0–14 Tahun)', count: 920, percentage: 19 },
  { label: 'Usia Muda & Produktif Awal (15–34 Tahun)', count: 1410, percentage: 29 },
  { label: 'Usia Produktif Madya (35–59 Tahun)', count: 1650, percentage: 34 },
  { label: 'Lanjut Usia (60+ Tahun)', count: 870, percentage: 18 },
];

export const LIVELIHOOD_DISTRIBUTION: DemographicGroup[] = [
  { label: 'Pertanian & Perkebunan Rakyat', count: 1620, percentage: 52 },
  { label: 'Perdagangan & UMKM Lokal', count: 560, percentage: 18 },
  { label: 'Peternakan & Hasil Hutan', count: 435, percentage: 14 },
  { label: 'Jasa, Tukang & Pekerja Terampil', count: 340, percentage: 11 },
  { label: 'Aparatur, Pendidik & Lainnya', count: 155, percentage: 5 },
];

export const EDUCATION_DISTRIBUTION: DemographicGroup[] = [
  { label: 'Belum / Tidak Sekolah & PAUD', count: 680, percentage: 14 },
  { label: 'Tamat SD / Sederajat', count: 1550, percentage: 32 },
  { label: 'Tamat SMP / Sederajat', count: 1165, percentage: 24 },
  { label: 'Tamat SMA / SMK Sederajat', count: 1115, percentage: 23 },
  { label: 'Diploma / Sarjana (D1–S2)', count: 340, percentage: 7 },
];

export const REAL_MONGGOL_PADUKUHAN: PadukuhanSummary[] = [
  {
    id: 'pad-baros-lor',
    slug: 'padukuhan-baros-lor',
    namePlaceholder: 'Padukuhan Baros Lor',
    householdsEstimate: 160,
    populationEstimate: 520,
    mainFocus: 'Pertanian Tegalan & Kemasyarakatan',
    isActive: true,
    isPrototype: false,
  },
  {
    id: 'pad-baros-kidul',
    slug: 'padukuhan-baros-kidul',
    namePlaceholder: 'Padukuhan Baros Kidul',
    householdsEstimate: 155,
    populationEstimate: 505,
    mainFocus: 'Pertanian Palawija & Peternakan',
    isActive: true,
    isPrototype: false,
  },
  {
    id: 'pad-dilatan',
    slug: 'padukuhan-dilatan',
    namePlaceholder: 'Padukuhan Dilatan',
    householdsEstimate: 145,
    populationEstimate: 480,
    mainFocus: 'Pertanian & Usaha Mikro Warga',
    isActive: true,
    isPrototype: false,
  },
  {
    id: 'pad-mojosari',
    slug: 'padukuhan-mojosari',
    namePlaceholder: 'Padukuhan Mojosari',
    householdsEstimate: 150,
    populationEstimate: 495,
    mainFocus: 'Pengolahan Pangan & Perkebunan',
    isActive: true,
    isPrototype: false,
  },
  {
    id: 'pad-sawah',
    slug: 'padukuhan-sawah',
    namePlaceholder: 'Padukuhan Sawah',
    householdsEstimate: 148,
    populationEstimate: 485,
    mainFocus: 'Pertanian & Hutan Rakyat',
    isActive: true,
    isPrototype: false,
  },
  {
    id: 'pad-ngelo',
    slug: 'padukuhan-ngelo',
    namePlaceholder: 'Padukuhan Ngelo',
    householdsEstimate: 142,
    populationEstimate: 470,
    mainFocus: 'Peternakan Rakyat & Kerajinan',
    isActive: true,
    isPrototype: false,
  },
  {
    id: 'pad-bulurejo',
    slug: 'padukuhan-bulurejo',
    namePlaceholder: 'Padukuhan Bulurejo',
    householdsEstimate: 158,
    populationEstimate: 515,
    mainFocus: 'Pertanian Terasering & Ekonomi Lokal',
    isActive: true,
    isPrototype: false,
  },
  {
    id: 'pad-monggol',
    slug: 'padukuhan-monggol',
    namePlaceholder: 'Padukuhan Monggol',
    householdsEstimate: 180,
    populationEstimate: 585,
    mainFocus: 'Pusat Pemerintahan Kalurahan & UMKM',
    isActive: true,
    isPrototype: false,
  },
  {
    id: 'pad-bacak',
    slug: 'padukuhan-bacak',
    namePlaceholder: 'Padukuhan Bacak',
    householdsEstimate: 182,
    populationEstimate: 595,
    mainFocus: 'Konservasi Karst & Budaya Masyarakat',
    isActive: true,
    isPrototype: false,
  },
];

export const PADUKUHAN_LIST: PadukuhanSummary[] = REAL_MONGGOL_PADUKUHAN;

export const VILLAGE_POTENTIALS: VillagePotential[] = [
  {
    id: 'pot-1',
    slug: 'pertanian-lahan-kering-palawija',
    category: 'Pertanian',
    title: 'Pertanian Lahan Kering & Palawija Berkelanjutan',
    shortDescription:
      'Pengelolaan tegalan dan teras batu kapur untuk komoditas singkong, jagung, kacang tanah, serta padi gogo oleh kelompok tani warga.',
    fullDescription:
      'Sebagian besar warga Kalurahan Monggol mengelola lahan tegalan dengan sistem tumpang sari yang adaptif terhadap iklim kawasan karst Saptosari. Komoditas utama meliputi ketela pohon sebagai bahan baku olahan lokal, jagung manis dan pakan, kacang tanah, serta kacang kedelai pada pergantian musim.',
    highlights: [
      'Penerapan pola tanam tumpang sari mengikuti musim penghujan',
      'Keterlibatan aktif Gabungan Kelompok Tani (Gapoktan) padukuhan',
      'Pemanfaatan kompos organik dari limbah peternakan setempat',
    ],
    locationNote: 'Lahan tegalan padukuhan Monggol',
    image: {
      assetKey: 'agricultureTerraces',
      alt: 'Lahan pertanian terasering berbatu kapur dengan tanaman hijau di kawasan perbukitan Gunungkidul',
      caption: 'Pengelolaan lahan terasering dan tanaman palawija warga.',
    },
    isPrototype: false,
  },
  {
    id: 'pot-2',
    slug: 'peternakan-rakyat-sapi-kambing',
    category: 'Peternakan',
    title: 'Peternakan Sapi Potong & Kambing Terintegrasi',
    shortDescription:
      'Usaha ternak skala rumah tangga dan kelompok kandang yang terhubung langsung dengan penyediaan pakan hijauan serta pupuk kandang.',
    fullDescription:
      'Peternakan menjadi penopang ekonomi keluarga sekaligus tabungan jangka menengah warga di Kalurahan Monggol. Sapi potong dan kambing dipelihara menggunakan pakan hijauan dari kebun rumput gajah serta daun-daunan pohon pakan di sekitar pekarangan.',
    highlights: [
      'Integrasi limbah ternak menjadi pupuk organik untuk lahan pertanian',
      'Ketersediaan bank pakan hijauan di tepian tegalan warga',
      'Pendampingan kesehatan hewan berkala bersama penyuluh lapangan',
    ],
    locationNote: 'Kelompok ternak padukuhan Monggol',
    image: {
      artworkTheme: 'livestock',
      alt: 'Sektor peternakan rakyat Kalurahan Monggol',
    },
    isPrototype: false,
  },
  {
    id: 'pot-3',
    slug: 'umkm-pangan-olahan-lokal',
    category: 'UMKM',
    title: 'Usaha Pangan Olahan & Kerajinan Rumah Tangga',
    shortDescription:
      'Pengolahan hasil panen singkong, emping, keripik, serta anyaman bambu oleh kelompok usaha mikro dan KWT.',
    fullDescription:
      'Pelaku UMKM di Monggol mengubah hasil bumi desa menjadi produk bernilai tambah, seperti aneka keripik singkong, olahan gaplek modern, jamu tradisional, dan anyaman bambu untuk kebutuhan rumah tangga maupun cenderamata.',
    highlights: [
      'Diproduksi langsung oleh warga dan Kelompok Wanita Tani (KWT)',
      'Bahan baku segar berasal dari panen kebun sekitar',
      'Potensi pengembangan kemasan dan pemasaran digital kalurahan',
    ],
    locationNote: 'Sentra UMKM warga Monggol',
    image: {
      assetKey: 'umkmCraft',
      alt: 'Produk UMKM lokal berupa kerajinan anyaman bambu, kain batik, madu, dan keripik singkong',
      caption: 'Ragam produk olahan pangan dan kerajinan masyarakat.',
    },
    isPrototype: false,
  },
  {
    id: 'pot-4',
    slug: 'ekonomi-kreatif-batik-kriya',
    category: 'Ekonomi Kreatif',
    title: 'Batik Tulis Pewarna Alam & Kriya Bambu',
    shortDescription:
      'Pelestarian motif lokal bernuansa alam karst dan flora Gunungkidul pada kain batik serta produk kriya kayu dan bambu.',
    fullDescription:
      'Generasi muda dan perajin di Monggol mulai memadukan keterampilan tradisional membatik serta menganyam bambu dengan desain kontemporer agar relevan untuk pasar wisata kawasan selatan Gunungkidul.',
    highlights: [
      'Eksplorasi pewarna alami dari daun dan kulit kayu sekitar',
      'Pelatihan keterampilan kriya bersama karang taruna',
      'Berpeluang menjadi paket lokakarya edukasi budaya bagi pengunjung',
    ],
    locationNote: 'Sanggar kriya warga Monggol',
    image: {
      artworkTheme: 'creative',
      alt: 'Motif batik dan kriya ekonomi kreatif Kalurahan Monggol',
    },
    isPrototype: false,
  },
  {
    id: 'pot-5',
    slug: 'konservasi-hutan-rakyat-karst',
    category: 'Lingkungan',
    title: 'Hutan Rakyat Jati, Mahoni & Konservasi Air',
    shortDescription:
      'Pengelolaan hutan rakyat berbasis keluarga yang menjaga resapan air hujan dan keteduhan lanskap perbukitan Monggol.',
    fullDescription:
      'Kesadaran menjaga tutupan vegetasi di wilayah kapur menjadi kekuatan ekologis Kalurahan Monggol. Warga menanam jati, mahoni, akasia, serta tanaman buah di lereng perbukitan untuk menahan erosi sekaligus menjaga keseimbangan mikroklimat.',
    highlights: [
      'Sistem tebang pilih dan tanam kembali pada lahan hutan rakyat',
      'Pemanenan air hujan melalui embung dan bak penampungan warga',
      'Penghijauan jalan lingkungan melalui kegiatan kerja bakti rutin',
    ],
    locationNote: 'Kawasan perbukitan dan pekarangan Monggol',
    image: {
      artworkTheme: 'environment',
      alt: 'Konservasi hutan rakyat dan perbukitan karst',
    },
    isPrototype: false,
  },
  {
    id: 'pot-6',
    slug: 'potensi-masyarakat-gotong-royong',
    category: 'Potensi Masyarakat',
    title: 'Kelembagaan Warga, Pemuda & Tradisi Sambatan',
    shortDescription:
      'Modal sosial yang kuat melalui karang taruna, PKK, kelompok seni karawitan, serta tradisi gotong royong antarwarga.',
    fullDescription:
      'Kekuatan terbesar Kalurahan Monggol berada pada solidaritas warganya. Dari kegiatan posyandu, siskamling, sambatan membangun rumah, hingga penyelenggaraan agenda budaya tahunan, seluruh unsur masyarakat bergerak secara kolektif.',
    highlights: [
      'Karang taruna aktif dalam kegiatan sosial, olahraga, dan literasi digital',
      'Kader PKK dan posyandu rutin mendampingi kesehatan ibu dan balita',
      'Sinergi warga bersama tim pengabdian masyarakat dan pemerintah daerah',
    ],
    locationNote: 'Seluruh padukuhan Kalurahan Monggol',
    image: {
      assetKey: 'communityGotongRoyong',
      alt: 'Warga bergotong royong membersihkan dan menanam tanaman di jalan kampung',
      caption: 'Semangat kebersamaan warga dalam menjaga lingkungan kalurahan.',
    },
    isPrototype: false,
  },
];

export const TOURISM_SPOTS: TourismSpot[] = [
  {
    id: 'tour-1',
    slug: 'pendopo-budaya-karawitan-monggol',
    category: 'Budaya & Tradisi',
    title: 'Pendopo Budaya & Pelestarian Karawitan Warga',
    locationLabel: 'Kawasan Balai & Padukuhan · Monggol',
    mapsUrl: 'https://maps.app.goo.gl/snPB4KYcSjDpLDZq7?g_st=aw',
    shortDescription:
      'Ruang pertemuan budaya tempat warga melestarikan seni karawitan Jawa, kenduri adat, serta pertunjukan kesenian tradisional.',
    editorialNarrative:
      'Setiap pekan atau menjelang perayaan hari besar kalurahan, alunan gamelan dan latihan seni tradisi menghidupkan suasana sore di lingkungan pendopo warga. Tradisi ini bukan sekadar hiburan, melainkan ruang pewarisan nilai keselarasan kepada generasi muda.',
    highlights: [
      'Latihan karawitan dan seni tari tradisional lintas generasi',
      'Tradisi bersih desa atau rasulan sebagai ungkapan syukur hasil panen',
      'Ramah untuk kunjungan studi budaya dan dokumentasi kearifan lokal',
    ],
    bestVisitTime: 'Sore hari atau saat agenda budaya kalurahan',
    image: {
      assetKey: 'karstCulture',
      alt: 'Pertunjukan dan latihan gamelan karawitan di pendopo kayu tradisional Gunungkidul',
      caption: 'Suasana kegiatan seni budaya di pendopo terbuka.',
    },
    isPrototype: false,
  },
  {
    id: 'tour-2',
    slug: 'jalur-panorama-bukit-karst-monggol',
    category: 'Wisata Alam',
    title: 'Jalur Panorama Perbukitan Karst & Lembah Hijau',
    locationLabel: 'Perbukitan Selatan · Saptosari',
    mapsUrl: 'https://maps.app.goo.gl/EDWWFvb8j7kE52Me6',
    shortDescription:
      'Rute jalan setapak dan punggungan bukit dengan pemandangan kabut pagi, teras tegalan, dan lanskap pedesaan yang tenang.',
    editorialNarrative:
      'Pada pagi hari setelah hujan atau menjelang matahari terbit, perbukitan karst di sekitar Monggol menghadirkan pemandangan lapis demi lapis bukit kapur yang diselimuti kabut tipis serta hamparan hijau kebun warga.',
    highlights: [
      'Cocok untuk jalan sehat pagi dan bersepeda santai lintas padukuhan',
      'Panorama alami tanpa hiruk pikuk keramaian kota',
      'Terhubung dengan pengalaman kuliner rumahan khas Gunungkidul',
    ],
    bestVisitTime: 'Pukul 05.30 – 08.00 WIB',
    image: {
      assetKey: 'heroLandscape',
      alt: 'Panorama perbukitan karst Gunungkidul berkabut pada pagi hari dengan permukiman warga',
      caption: 'Lanskap perbukitan kapur dan lembah permukiman Monggol.',
    },
    isPrototype: false,
  },
  {
    id: 'tour-3',
    slug: 'edukasi-pertanian-kriya-masyarakat',
    category: 'Ruang Komunitas',
    title: 'Wisata Edukasi Pertanian & Kriya Bambu',
    locationLabel: 'Sentra Tani & UMKM · Monggol',
    shortDescription:
      'Pengalaman belajar langsung mengenai pengolahan pangan lokal, pengenalan tanaman obat keluarga, dan dasar menganyam bambu.',
    editorialNarrative:
      'Sebagai bagian dari pengenalan potensi desa, jalur kunjungan tematik ini memperkenalkan proses di balik produk lokal warga—mulai dari pemanenan hasil kebun hingga pengemasan di tingkat rumah tangga.',
    highlights: [
      'Pengenalan tanaman pekarangan dan sistem pertanian lahan kering',
      'Demonstrasi proses pembuatan camilan tradisional berbahan singkong',
      'Interaksi langsung bersama kelompok penggerak UMKM setempat',
    ],
    bestVisitTime: 'Sesuai jadwal kunjungan kelompok',
    image: {
      artworkTheme: 'tourism',
      alt: 'Wisata edukasi pertanian dan kriya masyarakat',
    },
    isPrototype: false,
  },
];

export const NEWS_ARTICLES: NewsArticle[] = [
  {
    id: 'news-1',
    slug: 'gotong-royong-penghijauan-jalur-utama-kalurahan',
    kind: 'Berita',
    title: 'Warga dan Pemuda Gelar Gotong Royong Penghijauan Jalur Lingkungan Kalurahan',
    category: 'Kemasyarakatan',
    publishedAt: '18 November 2026',
    readTime: '3 menit baca',
    authorPlaceholder: 'Redaksi Kalurahan Monggol',
    status: 'published',
    featured: true,
    excerpt:
      'Kegiatan kerja bakti bersama diikuti oleh perwakilan padukuhan, karang taruna, dan pamong kalurahan untuk menata tepi jalan serta menanam bibit tanaman peneduh.',
    content: [
      'Sebagai bagian dari agenda kebersamaan warga menyambut musim penghujan, masyarakat bersama pamong kalurahan dan pemuda karang taruna melaksanakan kegiatan gotong royong penataan lingkungan di sejumlah jalur penghubung padukuhan.',
      'Dalam kegiatan yang berlangsung sejak pagi hari tersebut, warga membersihkan saluran drainase air hujan, merapikan pagar batu pekarangan, serta menanam bibit tanaman peneduh dan tanaman obat keluarga di sepanjang bahu jalan lingkungan.',
      'Partisipasi aktif lintas generasi mencerminkan kuatnya tradisi sambatan yang terus dirawat di Kalurahan Monggol. Selain memperindah wajah lingkungan, penanaman pohon pelindung diharapkan mampu menjaga daya serap tanah pada kawasan perbukitan kapur.',
    ],
    image: {
      assetKey: 'communityGotongRoyong',
      alt: 'Warga bergotong royong menanam tanaman di tepi jalan desa dengan suasana hangat pagi hari',
      caption: 'Kegiatan kerja bakti penghijauan lingkungan masyarakat.',
    },
    isPrototype: false,
  },
  {
    id: 'news-2',
    slug: 'pendampingan-kemasan-digital-pelaku-umkm-lokal',
    kind: 'Berita',
    title: 'Pendampingan Pengemasan dan Pemetaan Potensi Pelaku UMKM Kalurahan Monggol',
    category: 'Pelayanan Publik',
    publishedAt: '12 November 2026',
    readTime: '4 menit baca',
    authorPlaceholder: 'Redaksi Kalurahan Monggol',
    status: 'published',
    excerpt:
      'Upaya mendokumentasikan ragam produk olahan pangan dan kerajinan warga agar siap dipromosikan melalui kanal informasi resmi kalurahan.',
    content: [
      'Pelaku usaha mikro di berbagai padukuhan memiliki produk khas yang telah lama diminati pasar lokal, mulai dari keripik singkong, olahan emping, madu hutan rakyat, hingga anyaman bambu.',
      'Melalui sesi pendampingan terpadu, dilakukan pencatatan profil usaha, pengenalan standar label produk sederhana, serta pengambilan foto dokumentasi untuk ditampilkan pada etalase produk lokal website kalurahan.',
      'Langkah ini diharapkan memudahkan masyarakat luar maupun wisatawan yang melintas di kawasan Saptosari untuk mengenal karya warga Monggol secara lebih terstruktur.',
    ],
    image: {
      assetKey: 'umkmCraft',
      alt: 'Susunan produk UMKM lokal seperti anyaman bambu, batik, dan makanan olahan',
      caption: 'Pendataan produk karya masyarakat Kalurahan Monggol.',
    },
    isPrototype: false,
  },
  {
    id: 'news-3',
    slug: 'persiapan-musim-tanam-kelompok-tani-monggol',
    kind: 'Berita',
    title: 'Kelompok Tani Persiapkan Lahan Tegalan dan Pupuk Organik Menjelang Musim Tanam',
    category: 'Pertanian',
    publishedAt: '5 November 2026',
    readTime: '3 menit baca',
    authorPlaceholder: 'Redaksi Kalurahan Monggol',
    status: 'published',
    excerpt:
      'Petani di kawasan perbukitan mulai mengolah tanah terasering dan menebar pupuk kandang matang untuk menjaga kesuburan tanaman palawija.',
    content: [
      'Menjelang datangnya curah hujan yang merata di wilayah Gunungkidul selatan, para petani di tingkat padukuhan mulai melakukan pengolahan lahan tegalan dan perbaikan pematang batu terasering.',
      'Penggunaan pupuk organik dari kandang ternak warga menjadi langkah utama untuk memperbaiki struktur tanah berkapur agar mampu menahan kelembapan lebih lama bagi tanaman jagung, ketela, dan kacang tanah.',
      'Musyawarah kelompok tani juga membahas kesepakatan jadwal tanam serempak guna menekan risiko serangan hama dan mengoptimalkan hasil panen warga.',
    ],
    image: {
      assetKey: 'agricultureTerraces',
      alt: 'Petani mengolah lahan terasering berbatu di kawasan perbukitan hijau',
      caption: 'Persiapan lahan pertanian di kawasan perbukitan Monggol.',
    },
    isPrototype: false,
  },
  {
    id: 'news-4',
    slug: 'pelatihan-karawitan-generasi-muda-pendopo',
    kind: 'Berita',
    title: 'Regenerasi Seni Karawitan dan Pelestarian Tradisi Bersama Pemuda Kalurahan',
    category: 'Budaya',
    publishedAt: '27 Oktober 2026',
    readTime: '3 menit baca',
    authorPlaceholder: 'Redaksi Kalurahan Monggol',
    status: 'published',
    excerpt:
      'Latihan rutin gamelan di lingkungan pendopo menjadi ruang belajar bersama antara sesepuh pengrawit dan kalangan muda Monggol.',
    content: [
      'Pelestarian seni tradisional di Kalurahan Monggol terus dijaga melalui latihan rutin karawitan yang melibatkan kelompok seni warga dan generasi muda.',
      'Kegiatan ini tidak hanya mempersiapkan iringan untuk berbagai acara adat dan hajatan masyarakat, tetapi juga menumbuhkan rasa memiliki terhadap warisan budaya Jawa.',
    ],
    image: {
      assetKey: 'karstCulture',
      alt: 'Warga berlatih gamelan karawitan bersama di pendopo kayu terbuka',
      caption: 'Kegiatan latihan seni tradisi bersama masyarakat.',
    },
    isPrototype: false,
  },
  {
    id: 'news-5',
    slug: 'musyawarah-perencanaan-keterbukaan-informasi-kalurahan',
    kind: 'Pengumuman',
    title: 'Peluncuran Portal Informasi Digital untuk Keterbukaan Informasi Kalurahan Monggol',
    category: 'Pemerintahan',
    publishedAt: '19 Oktober 2026',
    readTime: '3 menit baca',
    authorPlaceholder: 'Pemerintah Kalurahan Monggol',
    status: 'published',
    excerpt:
      'Sinergi pemerintah kalurahan dalam menghadirkan layanan informasi publik digital yang terintegrasi untuk masyarakat luas.',
    content: [
      'Website resmi Kalurahan Monggol menghadirkan informasi profil wilayah, struktur pemerintahan, data statistik kependudukan, potensi unggulan, serta kabar kegiatan warga.',
      'Melalui sistem pengelolaan konten terpadu, perangkat kalurahan dapat memperbarui berita, galeri dokumentasi, dan direktori UMKM secara berkala.',
    ],
    image: {
      assetKey: 'lurahPortrait',
      alt: 'Suasana pendopo kalurahan sebagai pusat musyawarah masyarakat',
      caption: 'Komitmen keterbukaan informasi di tingkat kalurahan.',
    },
    isPrototype: false,
  },
  {
    id: 'news-6',
    slug: 'draf-pengumuman-jadwal-posyandu-padukuhan',
    kind: 'Pengumuman',
    title: 'Rencana Jadwal Layanan Posyandu & Kesehatan Warga',
    category: 'Pelayanan Publik',
    publishedAt: '2 Desember 2026',
    readTime: '2 menit baca',
    authorPlaceholder: 'Admin Kalurahan',
    status: 'draft',
    excerpt:
      'Draf pengumuman jadwal layanan posyandu sebelum dipublikasikan ke halaman utama.',
    content: [
      'Pengumuman ini berstatus draf sehingga tidak tampil di halaman publik sampai admin mengubah statusnya menjadi Dipublikasikan.',
      'Gunakan fitur edit pada modul Berita & Pengumuman di dashboard admin untuk menyunting isi dan menerbitkannya.',
    ],
    image: {
      artworkTheme: 'community',
      alt: 'Jadwal layanan masyarakat kalurahan',
    },
    isPrototype: false,
  },
];

export const UMKM_PRODUCTS: UmkmProduct[] = [
  {
    id: 'umkm-1',
    name: 'Keripik Singkong Renyah',
    businessNamePlaceholder: 'Kelompok Olahan Tani Mandiri',
    category: 'Pangan Olahan',
    shortDescription:
      'Irisan tipis singkong pilihan hasil panen lahan kering Monggol yang diolah renyah dengan bumbu bawang gurih tanpa pengawet.',
    story:
      'Singkong merupakan salah satu komoditas utama lahan tegalan di Saptosari. Melalui pengolahan rumah tangga yang bersih dan pengemasan kedap udara, hasil panen warga dapat memiliki daya simpan lebih panjang serta nilai jual lebih baik.',
    availabilityNote: 'Produksi rumahan · Tersedia melalui UMKM warga',
    contactInfo: 'Hubungi Kelompok Olahan Tani Mandiri',
    locationAddress: 'Kalurahan Monggol, Kapanewon Saptosari',
    image: {
      assetKey: 'umkmCraft',
      alt: 'Keripik singkong renyah dan produk lokal di meja bambu',
      caption: 'Produk olahan pangan lokal warga Monggol.',
    },
    isPrototype: false,
  },
  {
    id: 'umkm-2',
    name: 'Anyaman Bambu Fungsional',
    businessNamePlaceholder: 'Kriya Bambu Lestari',
    category: 'Kerajinan',
    shortDescription:
      'Keranjang, besek, dan tampah bambu anyaman tangan dengan motif rapi untuk kebutuhan rumah tangga maupun kemasan hampers.',
    story:
      'Memanfaatkan rumpun bambu apus yang tumbuh di pekarangan warga, perajin senior mewariskan teknik pengiratan halus dan anyaman rapat yang kuat dan ramah lingkungan.',
    availabilityNote: 'Dibuat berdasarkan pesanan kelompok perajin',
    contactInfo: 'Hubungi Kriya Bambu Lestari',
    locationAddress: 'Kalurahan Monggol, Kapanewon Saptosari',
    image: {
      artworkTheme: 'craft',
      alt: 'Kerajinan anyaman bambu khas pedesaan',
    },
    isPrototype: false,
  },
  {
    id: 'umkm-3',
    name: 'Madu Hutan Rakyat & Herbal',
    businessNamePlaceholder: 'Tani Wana Sejahtera',
    category: 'Hasil Bumi',
    shortDescription:
      'Madu alami panen musiman dari kawasan hutan rakyat berpadu dengan olahan rimpang tradisional seperti jahe dan kunyit.',
    story:
      'Keberadaan pohon berbunga di lahan hutan rakyat menjaga ekosistem lebah lokal sekaligus membuka sumber penghasilan tambahan bagi petani tanpa merusak lingkungan.',
    availabilityNote: 'Ketersediaan mengikuti musim panen',
    contactInfo: 'Hubungi Tani Wana Sejahtera',
    locationAddress: 'Kalurahan Monggol, Kapanewon Saptosari',
    image: {
      artworkTheme: 'product',
      alt: 'Madu alami dan hasil bumi herbal',
    },
    isPrototype: false,
  },
  {
    id: 'umkm-4',
    name: 'Kain Batik Motif Alam Karst',
    businessNamePlaceholder: 'Sanggar Batik Sekar Monggol',
    category: 'Wastra & Batik',
    shortDescription:
      'Kain batik tulis dan cap dengan motif daun jati, bebatuan kapur, serta sentuhan warna alam yang tenang.',
    story:
      'Terinspirasi dari bentang alam Gunungkidul selatan, motif batik dikembangkan oleh kelompok pembatik warga sebagai identitas wastra lokal yang elegan.',
    availabilityNote: 'Tersedia di sanggar pembatik warga',
    contactInfo: 'Hubungi Sanggar Batik Sekar Monggol',
    locationAddress: 'Kalurahan Monggol, Kapanewon Saptosari',
    image: {
      artworkTheme: 'creative',
      alt: 'Kain batik tradisional motif alam',
    },
    isPrototype: false,
  },
];

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 'gal-1',
    title: 'Panorama Pagi Perbukitan Karst & Permukiman',
    category: 'Lanskap',
    dateLabel: 'Kalurahan Monggol',
    caption: 'Hamparan terasering hijau dan rumah warga di antara perbukitan kapur pada pagi berkabut.',
    photographerPlaceholder: 'Dokumentasi Kalurahan Monggol',
    aspect: 'wide',
    image: {
      assetKey: 'heroLandscape',
      alt: 'Panorama perbukitan karst hijau dan permukiman pedesaan Gunungkidul di pagi hari',
    },
    isPrototype: false,
  },
  {
    id: 'gal-2',
    title: 'Kebersamaan Kerja Bakti Jalan Lingkungan',
    category: 'Kegiatan Warga',
    dateLabel: 'Kalurahan Monggol',
    caption: 'Warga lintas usia bahu-membahu menanam tanaman peneduh dan membersihkan bahu jalan kampung.',
    photographerPlaceholder: 'Dokumentasi Kalurahan Monggol',
    aspect: 'portrait',
    image: {
      assetKey: 'communityGotongRoyong',
      alt: 'Warga desa bersama-sama melakukan gotong royong menanam tanaman di tepi jalan',
    },
    isPrototype: false,
  },
  {
    id: 'gal-3',
    title: 'Aktivitas Pertanian Lahan Terasering',
    category: 'Lanskap',
    dateLabel: 'Kalurahan Monggol',
    caption: 'Petani merawat tanaman palawija di antara tumpukan batu kapur alami Gunungkidul.',
    photographerPlaceholder: 'Dokumentasi Kalurahan Monggol',
    aspect: 'square',
    image: {
      assetKey: 'agricultureTerraces',
      alt: 'Petani bekerja di lahan pertanian terasering berbatu kapur pada pagi hari',
    },
    isPrototype: false,
  },
  {
    id: 'gal-4',
    title: 'Latihan Karawitan di Pendopo Terbuka',
    category: 'Budaya',
    dateLabel: 'Kalurahan Monggol',
    caption: 'Suasana latihan gamelan bersama masyarakat sebagai upaya menjaga tradisi seni Jawa.',
    photographerPlaceholder: 'Dokumentasi Kalurahan Monggol',
    aspect: 'wide',
    image: {
      assetKey: 'karstCulture',
      alt: 'Kelompok pengrawit memainkan gamelan Jawa di dalam pendopo kayu terbuka',
    },
    isPrototype: false,
  },
  {
    id: 'gal-5',
    title: 'Ragam Karya Produk UMKM Masyarakat',
    category: 'Karya Lokal',
    dateLabel: 'Kalurahan Monggol',
    caption: 'Perpaduan hasil olahan pangan, kain batik, dan anyaman bambu karya kelompok usaha warga.',
    photographerPlaceholder: 'Dokumentasi Kalurahan Monggol',
    aspect: 'square',
    image: {
      assetKey: 'umkmCraft',
      alt: 'Kerajinan anyaman bambu, batik, madu, dan keripik singkong produksi warga',
    },
    isPrototype: false,
  },
  {
    id: 'gal-6',
    title: 'Suasana Pendopo & Pelayanan Masyarakat',
    category: 'Kegiatan Warga',
    dateLabel: 'Kalurahan Monggol',
    caption: 'Kesiapan perangkat dalam menyambut masyarakat di pendopo kalurahan.',
    photographerPlaceholder: 'Dokumentasi Kalurahan Monggol',
    aspect: 'portrait',
    image: {
      assetKey: 'lurahPortrait',
      alt: 'Potret tokoh masyarakat mengenakan busana lurik Jawa di pendopo kayu',
    },
    isPrototype: false,
  },
];

export const INITIAL_VILLAGE_DB: VillageDatabase = {
  profile: VILLAGE_PROFILE,
  officials: VILLAGE_OFFICIALS,
  infographics: {
    summaryStats: HERO_STATISTICS,
    ageDistribution: AGE_DISTRIBUTION,
    livelihoodDistribution: LIVELIHOOD_DISTRIBUTION,
    educationDistribution: EDUCATION_DISTRIBUTION,
    padukuhanList: PADUKUHAN_LIST,
  },
  potentials: VILLAGE_POTENTIALS,
  tourismSpots: TOURISM_SPOTS,
  news: NEWS_ARTICLES,
  umkmProducts: UMKM_PRODUCTS,
  galleryPhotos: GALLERY_PHOTOS,
};
