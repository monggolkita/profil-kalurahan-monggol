module.exports=[(()=>{"use strict";return["[project]/src/app/api/admin/media/upload/route.ts [app-route] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "POST",
    ()=>POST
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$authServer$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/server/authServer.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$cloudinaryServer$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/server/cloudinaryServer.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$routeHelpers$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/server/routeHelpers.ts [app-route] (ecmascript)");
;
;
;
;
async function POST(request) {
    const auth = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$routeHelpers$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["requireAdminSession"])(request);
    if (!auth.ok) return auth.response;
    const body = await request.json().catch(()=>({}));
    const dataUri = body.dataUri;
    if (!dataUri || typeof dataUri !== 'string') {
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: 'Berkas gambar tidak valid.'
        }, {
            status: 400
        });
    }
    const match = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(dataUri);
    if (!match) {
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: 'Format gambar harus JPG, PNG, atau WebP.'
        }, {
            status: 400
        });
    }
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length > 2 * 1024 * 1024) {
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: 'Ukuran gambar maksimal 2 MB.'
        }, {
            status: 400
        });
    }
    const detected = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$cloudinaryServer$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["detectImageType"])(buffer);
    if (!detected) {
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: 'Isi berkas bukan gambar JPG, PNG, atau WebP yang sah.'
        }, {
            status: 400
        });
    }
    try {
        if ((0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$cloudinaryServer$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isCloudinaryServerConfigured"])()) {
            const uploaded = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$cloudinaryServer$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["uploadToCloudinaryServer"])(dataUri);
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                url: uploaded.url,
                publicId: uploaded.publicId,
                provider: 'cloudinary'
            }, {
                status: 201
            });
        }
        if (auth.mode === 'supabase' || !(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$authServer$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isLocalFallbackAllowed"])()) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: 'Konfigurasi Cloudinary server (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET) diperlukan untuk mengunggah media.'
            }, {
                status: 503
            });
        }
        const url = (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$cloudinaryServer$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["saveLocalUpload"])(buffer, detected.ext);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            url,
            provider: 'local-prototype'
        }, {
            status: 201
        });
    } catch (err) {
        const message = err instanceof Error ? err.message : 'Gagal mengunggah gambar.';
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: message
        }, {
            status: 500
        });
    }
}
}),"[project]/src/data/monggolData.ts [app-route] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "AGE_DISTRIBUTION",
    ()=>AGE_DISTRIBUTION,
    "EDUCATION_DISTRIBUTION",
    ()=>EDUCATION_DISTRIBUTION,
    "GALLERY_PHOTOS",
    ()=>GALLERY_PHOTOS,
    "HERO_STATISTICS",
    ()=>HERO_STATISTICS,
    "INITIAL_VILLAGE_DB",
    ()=>INITIAL_VILLAGE_DB,
    "LIVELIHOOD_DISTRIBUTION",
    ()=>LIVELIHOOD_DISTRIBUTION,
    "NEWS_ARTICLES",
    ()=>NEWS_ARTICLES,
    "PADUKUHAN_LIST",
    ()=>PADUKUHAN_LIST,
    "TOURISM_SPOTS",
    ()=>TOURISM_SPOTS,
    "UMKM_PRODUCTS",
    ()=>UMKM_PRODUCTS,
    "VILLAGE_OFFICIALS",
    ()=>VILLAGE_OFFICIALS,
    "VILLAGE_POTENTIALS",
    ()=>VILLAGE_POTENTIALS,
    "VILLAGE_PROFILE",
    ()=>VILLAGE_PROFILE
]);
const VILLAGE_PROFILE = {
    id: 'kalurahan-monggol',
    name: 'Kalurahan Monggol',
    kapanewon: 'Kapanewon Saptosari',
    kabupaten: 'Kabupaten Gunungkidul',
    provinsi: 'Daerah Istimewa Yogyakarta',
    tagline: 'Mengenal potensi, kehidupan, dan kebersamaan masyarakat Monggol.',
    shortDescription: 'Kalurahan Monggol merupakan bagian dari wilayah Kapanewon Saptosari, Kabupaten Gunungkidul, yang tumbuh di atas bentang perbukitan karst selatan Yogyakarta dengan karakter agraris, tradisi gotong royong, dan semangat kemandirian warga.',
    geographyOverview: 'Secara topografis, wilayah Monggol memiliki kontur perbukitan kapur yang landai hingga berteras, diselingi cekungan tanah subur (ledok) yang dimanfaatkan masyarakat sebagai lahan pertanian tadah hujan, pekarangan produktif, serta hutan rakyat.',
    areaOverview: 'Permukiman warga tersebar dalam beberapa padukuhan yang terhubung oleh jaringan jalan kalurahan, membentuk kesatuan ruang sosial yang menjaga keseimbangan antara lahan budidaya, kawasan hijau, dan fasilitas pelayanan publik.',
    historySummary: 'Penamaan dan tumbuh kembang Kalurahan Monggol berakar dari sejarah pembukaan permukiman di kawasan selatan Gunungkidul, di mana nilai kebersamaan (sambatan), pelestarian sumber daya alam, dan tata pemerintahan kalurahan terus diwariskan lintas generasi.',
    historyParagraphs: [
        'Sejarah perkembangan Kalurahan Monggol tidak terlepas dari dinamika masyarakat agraris di kawasan Pegunungan Sewu bagian selatan. Sejak masa awal berdirinya padukuhan-padukuhan perintis, warga membangun tata kehidupan yang bertumpu pada solidaritas sosial dan pengelolaan lahan berbatu menjadi tegalan produktif.',
        'Dalam perjalanannya, penataan administratif pemerintahan kalurahan di lingkungan Kapanewon Saptosari memperkuat peran lembaga kemasyarakatan, karang taruna, kelompok tani, serta pelaku usaha rumahan dalam menjaga ketahanan ekonomi keluarga.',
        'Semangat gotong royong dan pelestarian nilai budaya lokal terus menjadi landasan masyarakat Monggol dalam membangun kemandirian wilayah.'
    ],
    vision: 'Mewujudkan Kalurahan Monggol yang mandiri, berdaya saing berbasis potensi lokal, berbudaya, dan melayani masyarakat secara terbuka serta berkelanjutan.',
    missions: [
        'Menyelenggarakan tata kelola pemerintahan kalurahan yang tertib, responsif, dan transparan bagi seluruh warga.',
        'Menguatkan produktivitas sektor pertanian lahan kering, peternakan rakyat, dan ketahanan pangan keluarga.',
        'Mendorong pengembangan UMKM, kerajinan, dan ekonomi kreatif warga melalui pendampingan serta promosi digital.',
        'Melestarikan nilai budaya lokal, tradisi gotong royong, dan kelestarian lingkungan kawasan karst Saptosari.'
    ],
    boundaries: [
        {
            direction: 'Sebelah Utara',
            neighbor: 'Wilayah kalurahan di Kapanewon Saptosari'
        },
        {
            direction: 'Sebelah Timur',
            neighbor: 'Wilayah kalurahan di Kabupaten Gunungkidul'
        },
        {
            direction: 'Sebelah Selatan',
            neighbor: 'Kawasan perbukitan selatan Saptosari'
        },
        {
            direction: 'Sebelah Barat',
            neighbor: 'Wilayah kalurahan di Kapanewon Saptosari'
        }
    ],
    officeAddressPlaceholder: 'Balai Kalurahan Monggol, Kapanewon Saptosari, Kabupaten Gunungkidul, Daerah Istimewa Yogyakarta',
    serviceHoursPlaceholder: 'Senin – Kamis: 08.00 – 15.00 WIB · Jumat: 08.00 – 11.30 WIB',
    contactPlaceholder: {
        phone: '',
        email: '',
        website: 'monggol-saptosari.gunungkidulkab.go.id'
    },
    lurahWelcome: {
        namePlaceholder: 'Lurah Monggol',
        position: 'Lurah Monggol',
        message: 'Selamat datang di website resmi Kalurahan Monggol. Website ini hadir sebagai media informasi, komunikasi, dan pengenalan potensi kalurahan kepada masyarakat. Kami berharap platform ini dapat menjadi jembatan informasi serta mendukung keterbukaan dan kemajuan Kalurahan Monggol.',
        extendedMessage: [
            'Di tengah perkembangan teknologi informasi saat ini, keterbukaan akses terhadap profil wilayah, agenda kegiatan, layanan pemerintahan, serta produk karya warga menjadi kebutuhan bersama. Kehadiran portal ini dirancang untuk memudahkan masyarakat mengakses informasi Kalurahan Monggol.',
            'Kami mengajak seluruh pamong kalurahan, dukuh, lembaga kemasyarakatan, pemuda, dan pelaku usaha lokal untuk berkolaborasi menjaga informasi yang akurat dan bermanfaat bagi masyarakat luas.'
        ],
        photo: {
            assetKey: 'lurahPortrait',
            alt: 'Potret Lurah Monggol mengenakan busana lurik Jawa di pendopo kalurahan',
            caption: 'Pimpinan Pemerintah Kalurahan Monggol, Kapanewon Saptosari.'
        }
    }
};
const VILLAGE_OFFICIALS = [
    {
        id: 'off-1',
        namePlaceholder: 'Lurah Monggol',
        position: 'Lurah Monggol',
        tier: 'Lurah',
        unit: 'Pimpinan Kalurahan',
        dutiesSummary: 'Memimpin penyelenggaraan pemerintahan kalurahan, pelaksanaan pembangunan, pembinaan kemasyarakatan, dan pemberdayaan masyarakat.',
        initials: 'LR',
        displayOrder: 1,
        isPrototype: false
    },
    {
        id: 'off-2',
        namePlaceholder: 'Carik Monggol',
        position: 'Carik',
        tier: 'Sekretariat',
        unit: 'Sekretariat Kalurahan',
        dutiesSummary: 'Membantu Lurah dalam bidang administrasi pemerintahan, penyusunan rencana program kerja, dan koordinasi pelayanan kesekretariatan.',
        initials: 'CR',
        displayOrder: 2,
        isPrototype: false
    },
    {
        id: 'off-3',
        namePlaceholder: 'Kaur Tata Laksana',
        position: 'Kepala Urusan Tata Laksana',
        tier: 'Sekretariat',
        unit: 'Urusan Tata Laksana',
        dutiesSummary: 'Mengelola urusan ketatausahaan, tata naskah dinas, kearsipan, perlengkapan kantor, dan administrasi umum kalurahan.',
        initials: 'TL',
        displayOrder: 3,
        isPrototype: false
    },
    {
        id: 'off-4',
        namePlaceholder: 'Kaur Pangripta',
        position: 'Kepala Urusan Pangripta',
        tier: 'Sekretariat',
        unit: 'Urusan Pangripta',
        dutiesSummary: 'Menyiapkan bahan perencanaan pembangunan kalurahan, inventarisasi data, serta penyusunan laporan program kerja.',
        initials: 'PG',
        displayOrder: 4,
        isPrototype: false
    },
    {
        id: 'off-5',
        namePlaceholder: 'Kaur Danarta',
        position: 'Kepala Urusan Danarta',
        tier: 'Sekretariat',
        unit: 'Urusan Danarta',
        dutiesSummary: 'Mengelola administrasi keuangan kalurahan, penatausahaan anggaran pendapatan dan belanja, serta pelaporan keuangan.',
        initials: 'DN',
        displayOrder: 5,
        isPrototype: false
    },
    {
        id: 'off-6',
        namePlaceholder: 'Kasi Jagabaya',
        position: 'Kepala Seksi Jagabaya',
        tier: 'Pelaksana Teknis',
        unit: 'Seksi Pemerintahan & Keamanan',
        dutiesSummary: 'Melaksanakan pelayanan administrasi kependudukan, pertanahan, ketenteraman, serta ketertiban lingkungan masyarakat.',
        initials: 'JB',
        displayOrder: 6,
        isPrototype: false
    },
    {
        id: 'off-7',
        namePlaceholder: 'Kasi Ulu-Ulu',
        position: 'Kepala Seksi Ulu-Ulu',
        tier: 'Pelaksana Teknis',
        unit: 'Seksi Kesejahteraan & Pembangunan',
        dutiesSummary: 'Mengkoordinasikan pembangunan prasarana wilayah, pemberdayaan ekonomi warga, pertanian, dan pengelolaan lingkungan.',
        initials: 'UU',
        displayOrder: 7,
        isPrototype: false
    },
    {
        id: 'off-8',
        namePlaceholder: 'Kasi Kamituwa',
        position: 'Kepala Seksi Kamituwa',
        tier: 'Pelaksana Teknis',
        unit: 'Seksi Kemasyarakatan & Budaya',
        dutiesSummary: 'Menangani pembinaan sosial, pendidikan, kesehatan masyarakat, kepemudaan, serta pelestarian seni budaya tradisi.',
        initials: 'KM',
        displayOrder: 8,
        isPrototype: false
    },
    {
        id: 'off-9',
        namePlaceholder: 'Dukuh Monggol I',
        position: 'Dukuh Wilayah I',
        tier: 'Kewilayahan',
        unit: 'Padukuhan Monggol I',
        dutiesSummary: 'Menjalankan tugas kewilayahan sebagai kepanjangan tangan Lurah dalam pelayanan warga dan penggerak gotong royong padukuhan.',
        initials: 'D1',
        displayOrder: 9,
        isPrototype: false
    },
    {
        id: 'off-10',
        namePlaceholder: 'Dukuh Monggol II',
        position: 'Dukuh Wilayah II',
        tier: 'Kewilayahan',
        unit: 'Padukuhan Monggol II',
        dutiesSummary: 'Memfasilitasi musyawarah warga, pendataan kependudukan tingkat padukuhan, serta pengawasan ketertiban lingkungan.',
        initials: 'D2',
        displayOrder: 10,
        isPrototype: false
    },
    {
        id: 'off-11',
        namePlaceholder: 'Dukuh Monggol III',
        position: 'Dukuh Wilayah III',
        tier: 'Kewilayahan',
        unit: 'Padukuhan Monggol III',
        dutiesSummary: 'Mengawal program pemberdayaan masyarakat, posyandu, dan kegiatan pembangunan infrastruktur lingkungan padukuhan.',
        initials: 'D3',
        displayOrder: 11,
        isPrototype: false
    },
    {
        id: 'off-12',
        namePlaceholder: 'Dukuh Monggol IV',
        position: 'Dukuh Wilayah IV',
        tier: 'Kewilayahan',
        unit: 'Padukuhan Monggol IV',
        dutiesSummary: 'Membina lembaga kemasyarakatan padukuhan, kelompok tani, serta komunikasi warga dengan pemerintah kalurahan.',
        initials: 'D4',
        displayOrder: 12,
        isPrototype: false
    }
];
const HERO_STATISTICS = [
    {
        id: 'stat-population',
        label: 'Jumlah Penduduk',
        value: '4.850',
        unit: 'Jiwa',
        note: 'Data kependudukan kalurahan'
    },
    {
        id: 'stat-households',
        label: 'Jumlah Kepala Keluarga',
        value: '1.420',
        unit: 'KK',
        note: 'Kepala keluarga tercatat'
    },
    {
        id: 'stat-padukuhan',
        label: 'Jumlah Padukuhan',
        value: '10',
        unit: 'Padukuhan',
        note: 'Pembagian wilayah administrasi'
    },
    {
        id: 'stat-area',
        label: 'Luas Wilayah',
        value: '9,45',
        unit: 'km²',
        note: 'Luas wilayah Kalurahan Monggol'
    }
];
const AGE_DISTRIBUTION = [
    {
        label: 'Usia Anak (0–14 Tahun)',
        count: 920,
        percentage: 19
    },
    {
        label: 'Usia Muda & Produktif Awal (15–34 Tahun)',
        count: 1410,
        percentage: 29
    },
    {
        label: 'Usia Produktif Madya (35–59 Tahun)',
        count: 1650,
        percentage: 34
    },
    {
        label: 'Lanjut Usia (60+ Tahun)',
        count: 870,
        percentage: 18
    }
];
const LIVELIHOOD_DISTRIBUTION = [
    {
        label: 'Pertanian & Perkebunan Rakyat',
        count: 1620,
        percentage: 52
    },
    {
        label: 'Perdagangan & UMKM Lokal',
        count: 560,
        percentage: 18
    },
    {
        label: 'Peternakan & Hasil Hutan',
        count: 435,
        percentage: 14
    },
    {
        label: 'Jasa, Tukang & Pekerja Terampil',
        count: 340,
        percentage: 11
    },
    {
        label: 'Aparatur, Pendidik & Lainnya',
        count: 155,
        percentage: 5
    }
];
const EDUCATION_DISTRIBUTION = [
    {
        label: 'Belum / Tidak Sekolah & PAUD',
        count: 680,
        percentage: 14
    },
    {
        label: 'Tamat SD / Sederajat',
        count: 1550,
        percentage: 32
    },
    {
        label: 'Tamat SMP / Sederajat',
        count: 1165,
        percentage: 24
    },
    {
        label: 'Tamat SMA / SMK Sederajat',
        count: 1115,
        percentage: 23
    },
    {
        label: 'Diploma / Sarjana (D1–S2)',
        count: 340,
        percentage: 7
    }
];
const PADUKUHAN_LIST = [
    {
        id: 'pad-1',
        namePlaceholder: 'Padukuhan Monggol I',
        householdsEstimate: 165,
        populationEstimate: 540,
        mainFocus: 'Pusat Pemerintahan & Pertanian'
    },
    {
        id: 'pad-2',
        namePlaceholder: 'Padukuhan Monggol II',
        householdsEstimate: 148,
        populationEstimate: 495,
        mainFocus: 'Pertanian Palawija & UMKM Pangan'
    },
    {
        id: 'pad-3',
        namePlaceholder: 'Padukuhan Monggol III',
        householdsEstimate: 132,
        populationEstimate: 455,
        mainFocus: 'Peternakan Rakyat & Hutan Jati'
    },
    {
        id: 'pad-4',
        namePlaceholder: 'Padukuhan Monggol IV',
        householdsEstimate: 154,
        populationEstimate: 520,
        mainFocus: 'Kerajinan Bambu & Pekarangan'
    },
    {
        id: 'pad-5',
        namePlaceholder: 'Padukuhan Monggol V',
        householdsEstimate: 139,
        populationEstimate: 475,
        mainFocus: 'Pertanian Terasering & Kehutanan'
    },
    {
        id: 'pad-6',
        namePlaceholder: 'Padukuhan Monggol VI',
        householdsEstimate: 142,
        populationEstimate: 485,
        mainFocus: 'Sentra Olahan Singkong & Jagung'
    },
    {
        id: 'pad-7',
        namePlaceholder: 'Padukuhan Monggol VII',
        householdsEstimate: 128,
        populationEstimate: 435,
        mainFocus: 'Pelestarian Budaya & Kesenian'
    },
    {
        id: 'pad-8',
        namePlaceholder: 'Padukuhan Monggol VIII',
        householdsEstimate: 136,
        populationEstimate: 465,
        mainFocus: 'Budidaya Madu & Tanaman Obat'
    },
    {
        id: 'pad-9',
        namePlaceholder: 'Padukuhan Monggol IX',
        householdsEstimate: 140,
        populationEstimate: 490,
        mainFocus: 'Pertanian Lahan Kering Terpadu'
    },
    {
        id: 'pad-10',
        namePlaceholder: 'Padukuhan Monggol X',
        householdsEstimate: 136,
        populationEstimate: 490,
        mainFocus: 'Konservasi Karst & Lingkungan'
    }
];
const VILLAGE_POTENTIALS = [
    {
        id: 'pot-1',
        slug: 'pertanian-lahan-kering-palawija',
        category: 'Pertanian',
        title: 'Pertanian Lahan Kering & Palawija Berkelanjutan',
        shortDescription: 'Pengelolaan tegalan dan teras batu kapur untuk komoditas singkong, jagung, kacang tanah, serta padi gogo oleh kelompok tani warga.',
        fullDescription: 'Sebagian besar warga Kalurahan Monggol mengelola lahan tegalan dengan sistem tumpang sari yang adaptif terhadap iklim kawasan karst Saptosari. Komoditas utama meliputi ketela pohon sebagai bahan baku olahan lokal, jagung manis dan pakan, kacang tanah, serta kacang kedelai pada pergantian musim.',
        highlights: [
            'Penerapan pola tanam tumpang sari mengikuti musim penghujan',
            'Keterlibatan aktif Gabungan Kelompok Tani (Gapoktan) padukuhan',
            'Pemanfaatan kompos organik dari limbah peternakan setempat'
        ],
        locationNote: 'Lahan tegalan padukuhan Monggol',
        image: {
            assetKey: 'agricultureTerraces',
            alt: 'Lahan pertanian terasering berbatu kapur dengan tanaman hijau di kawasan perbukitan Gunungkidul',
            caption: 'Pengelolaan lahan terasering dan tanaman palawija warga.'
        },
        isPrototype: false
    },
    {
        id: 'pot-2',
        slug: 'peternakan-rakyat-sapi-kambing',
        category: 'Peternakan',
        title: 'Peternakan Sapi Potong & Kambing Terintegrasi',
        shortDescription: 'Usaha ternak skala rumah tangga dan kelompok kandang yang terhubung langsung dengan penyediaan pakan hijauan serta pupuk kandang.',
        fullDescription: 'Peternakan menjadi penopang ekonomi keluarga sekaligus tabungan jangka menengah warga di Kalurahan Monggol. Sapi potong dan kambing dipelihara menggunakan pakan hijauan dari kebun rumput gajah serta daun-daunan pohon pakan di sekitar pekarangan.',
        highlights: [
            'Integrasi limbah ternak menjadi pupuk organik untuk lahan pertanian',
            'Ketersediaan bank pakan hijauan di tepian tegalan warga',
            'Pendampingan kesehatan hewan berkala bersama penyuluh lapangan'
        ],
        locationNote: 'Kelompok ternak padukuhan Monggol',
        image: {
            artworkTheme: 'livestock',
            alt: 'Sektor peternakan rakyat Kalurahan Monggol'
        },
        isPrototype: false
    },
    {
        id: 'pot-3',
        slug: 'umkm-pangan-olahan-lokal',
        category: 'UMKM',
        title: 'Usaha Pangan Olahan & Kerajinan Rumah Tangga',
        shortDescription: 'Pengolahan hasil panen singkong, emping, keripik, serta anyaman bambu oleh kelompok usaha mikro dan KWT.',
        fullDescription: 'Pelaku UMKM di Monggol mengubah hasil bumi desa menjadi produk bernilai tambah, seperti aneka keripik singkong, olahan gaplek modern, jamu tradisional, dan anyaman bambu untuk kebutuhan rumah tangga maupun cenderamata.',
        highlights: [
            'Diproduksi langsung oleh warga dan Kelompok Wanita Tani (KWT)',
            'Bahan baku segar berasal dari panen kebun sekitar',
            'Potensi pengembangan kemasan dan pemasaran digital kalurahan'
        ],
        locationNote: 'Sentra UMKM warga Monggol',
        image: {
            assetKey: 'umkmCraft',
            alt: 'Produk UMKM lokal berupa kerajinan anyaman bambu, kain batik, madu, dan keripik singkong',
            caption: 'Ragam produk olahan pangan dan kerajinan masyarakat.'
        },
        isPrototype: false
    },
    {
        id: 'pot-4',
        slug: 'ekonomi-kreatif-batik-kriya',
        category: 'Ekonomi Kreatif',
        title: 'Batik Tulis Pewarna Alam & Kriya Bambu',
        shortDescription: 'Pelestarian motif lokal bernuansa alam karst dan flora Gunungkidul pada kain batik serta produk kriya kayu dan bambu.',
        fullDescription: 'Generasi muda dan perajin di Monggol mulai memadukan keterampilan tradisional membatik serta menganyam bambu dengan desain kontemporer agar relevan untuk pasar wisata kawasan selatan Gunungkidul.',
        highlights: [
            'Eksplorasi pewarna alami dari daun dan kulit kayu sekitar',
            'Pelatihan keterampilan kriya bersama karang taruna',
            'Berpeluang menjadi paket lokakarya edukasi budaya bagi pengunjung'
        ],
        locationNote: 'Sanggar kriya warga Monggol',
        image: {
            artworkTheme: 'creative',
            alt: 'Motif batik dan kriya ekonomi kreatif Kalurahan Monggol'
        },
        isPrototype: false
    },
    {
        id: 'pot-5',
        slug: 'konservasi-hutan-rakyat-karst',
        category: 'Lingkungan',
        title: 'Hutan Rakyat Jati, Mahoni & Konservasi Air',
        shortDescription: 'Pengelolaan hutan rakyat berbasis keluarga yang menjaga resapan air hujan dan keteduhan lanskap perbukitan Monggol.',
        fullDescription: 'Kesadaran menjaga tutupan vegetasi di wilayah kapur menjadi kekuatan ekologis Kalurahan Monggol. Warga menanam jati, mahoni, akasia, serta tanaman buah di lereng perbukitan untuk menahan erosi sekaligus menjaga keseimbangan mikroklimat.',
        highlights: [
            'Sistem tebang pilih dan tanam kembali pada lahan hutan rakyat',
            'Pemanenan air hujan melalui embung dan bak penampungan warga',
            'Penghijauan jalan lingkungan melalui kegiatan kerja bakti rutin'
        ],
        locationNote: 'Kawasan perbukitan dan pekarangan Monggol',
        image: {
            artworkTheme: 'environment',
            alt: 'Konservasi hutan rakyat dan perbukitan karst'
        },
        isPrototype: false
    },
    {
        id: 'pot-6',
        slug: 'potensi-masyarakat-gotong-royong',
        category: 'Potensi Masyarakat',
        title: 'Kelembagaan Warga, Pemuda & Tradisi Sambatan',
        shortDescription: 'Modal sosial yang kuat melalui karang taruna, PKK, kelompok seni karawitan, serta tradisi gotong royong antarwarga.',
        fullDescription: 'Kekuatan terbesar Kalurahan Monggol berada pada solidaritas warganya. Dari kegiatan posyandu, siskamling, sambatan membangun rumah, hingga penyelenggaraan agenda budaya tahunan, seluruh unsur masyarakat bergerak secara kolektif.',
        highlights: [
            'Karang taruna aktif dalam kegiatan sosial, olahraga, dan literasi digital',
            'Kader PKK dan posyandu rutin mendampingi kesehatan ibu dan balita',
            'Sinergi warga bersama tim pengabdian masyarakat dan pemerintah daerah'
        ],
        locationNote: 'Seluruh padukuhan Kalurahan Monggol',
        image: {
            assetKey: 'communityGotongRoyong',
            alt: 'Warga bergotong royong membersihkan dan menanam tanaman di jalan kampung',
            caption: 'Semangat kebersamaan warga dalam menjaga lingkungan kalurahan.'
        },
        isPrototype: false
    }
];
const TOURISM_SPOTS = [
    {
        id: 'tour-1',
        slug: 'pendopo-budaya-karawitan-monggol',
        category: 'Budaya & Tradisi',
        title: 'Pendopo Budaya & Pelestarian Karawitan Warga',
        locationLabel: 'Kawasan Balai & Padukuhan · Monggol',
        mapsUrl: 'https://maps.app.goo.gl/snPB4KYcSjDpLDZq7?g_st=aw',
        shortDescription: 'Ruang pertemuan budaya tempat warga melestarikan seni karawitan Jawa, kenduri adat, serta pertunjukan kesenian tradisional.',
        editorialNarrative: 'Setiap pekan atau menjelang perayaan hari besar kalurahan, alunan gamelan dan latihan seni tradisi menghidupkan suasana sore di lingkungan pendopo warga. Tradisi ini bukan sekadar hiburan, melainkan ruang pewarisan nilai keselarasan kepada generasi muda.',
        highlights: [
            'Latihan karawitan dan seni tari tradisional lintas generasi',
            'Tradisi bersih desa atau rasulan sebagai ungkapan syukur hasil panen',
            'Ramah untuk kunjungan studi budaya dan dokumentasi kearifan lokal'
        ],
        bestVisitTime: 'Sore hari atau saat agenda budaya kalurahan',
        image: {
            assetKey: 'karstCulture',
            alt: 'Pertunjukan dan latihan gamelan karawitan di pendopo kayu tradisional Gunungkidul',
            caption: 'Suasana kegiatan seni budaya di pendopo terbuka.'
        },
        isPrototype: false
    },
    {
        id: 'tour-2',
        slug: 'jalur-panorama-bukit-karst-monggol',
        category: 'Wisata Alam',
        title: 'Jalur Panorama Perbukitan Karst & Lembah Hijau',
        locationLabel: 'Perbukitan Selatan · Saptosari',
        mapsUrl: 'https://maps.app.goo.gl/EDWWFvb8j7kE52Me6',
        shortDescription: 'Rute jalan setapak dan punggungan bukit dengan pemandangan kabut pagi, teras tegalan, dan lanskap pedesaan yang tenang.',
        editorialNarrative: 'Pada pagi hari setelah hujan atau menjelang matahari terbit, perbukitan karst di sekitar Monggol menghadirkan pemandangan lapis demi lapis bukit kapur yang diselimuti kabut tipis serta hamparan hijau kebun warga.',
        highlights: [
            'Cocok untuk jalan sehat pagi dan bersepeda santai lintas padukuhan',
            'Panorama alami tanpa hiruk pikuk keramaian kota',
            'Terhubung dengan pengalaman kuliner rumahan khas Gunungkidul'
        ],
        bestVisitTime: 'Pukul 05.30 – 08.00 WIB',
        image: {
            assetKey: 'heroLandscape',
            alt: 'Panorama perbukitan karst Gunungkidul berkabut pada pagi hari dengan permukiman warga',
            caption: 'Lanskap perbukitan kapur dan lembah permukiman Monggol.'
        },
        isPrototype: false
    },
    {
        id: 'tour-3',
        slug: 'edukasi-pertanian-kriya-masyarakat',
        category: 'Ruang Komunitas',
        title: 'Wisata Edukasi Pertanian & Kriya Bambu',
        locationLabel: 'Sentra Tani & UMKM · Monggol',
        shortDescription: 'Pengalaman belajar langsung mengenai pengolahan pangan lokal, pengenalan tanaman obat keluarga, dan dasar menganyam bambu.',
        editorialNarrative: 'Sebagai bagian dari pengenalan potensi desa, jalur kunjungan tematik ini memperkenalkan proses di balik produk lokal warga—mulai dari pemanenan hasil kebun hingga pengemasan di tingkat rumah tangga.',
        highlights: [
            'Pengenalan tanaman pekarangan dan sistem pertanian lahan kering',
            'Demonstrasi proses pembuatan camilan tradisional berbahan singkong',
            'Interaksi langsung bersama kelompok penggerak UMKM setempat'
        ],
        bestVisitTime: 'Sesuai jadwal kunjungan kelompok',
        image: {
            artworkTheme: 'tourism',
            alt: 'Wisata edukasi pertanian dan kriya masyarakat'
        },
        isPrototype: false
    }
];
const NEWS_ARTICLES = [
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
        excerpt: 'Kegiatan kerja bakti bersama diikuti oleh perwakilan padukuhan, karang taruna, dan pamong kalurahan untuk menata tepi jalan serta menanam bibit tanaman peneduh.',
        content: [
            'Sebagai bagian dari agenda kebersamaan warga menyambut musim penghujan, masyarakat bersama pamong kalurahan dan pemuda karang taruna melaksanakan kegiatan gotong royong penataan lingkungan di sejumlah jalur penghubung padukuhan.',
            'Dalam kegiatan yang berlangsung sejak pagi hari tersebut, warga membersihkan saluran drainase air hujan, merapikan pagar batu pekarangan, serta menanam bibit tanaman peneduh dan tanaman obat keluarga di sepanjang bahu jalan lingkungan.',
            'Partisipasi aktif lintas generasi mencerminkan kuatnya tradisi sambatan yang terus dirawat di Kalurahan Monggol. Selain memperindah wajah lingkungan, penanaman pohon pelindung diharapkan mampu menjaga daya serap tanah pada kawasan perbukitan kapur.'
        ],
        image: {
            assetKey: 'communityGotongRoyong',
            alt: 'Warga bergotong royong menanam tanaman di tepi jalan desa dengan suasana hangat pagi hari',
            caption: 'Kegiatan kerja bakti penghijauan lingkungan masyarakat.'
        },
        isPrototype: false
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
        excerpt: 'Upaya mendokumentasikan ragam produk olahan pangan dan kerajinan warga agar siap dipromosikan melalui kanal informasi resmi kalurahan.',
        content: [
            'Pelaku usaha mikro di berbagai padukuhan memiliki produk khas yang telah lama diminati pasar lokal, mulai dari keripik singkong, olahan emping, madu hutan rakyat, hingga anyaman bambu.',
            'Melalui sesi pendampingan terpadu, dilakukan pencatatan profil usaha, pengenalan standar label produk sederhana, serta pengambilan foto dokumentasi untuk ditampilkan pada etalase produk lokal website kalurahan.',
            'Langkah ini diharapkan memudahkan masyarakat luar maupun wisatawan yang melintas di kawasan Saptosari untuk mengenal karya warga Monggol secara lebih terstruktur.'
        ],
        image: {
            assetKey: 'umkmCraft',
            alt: 'Susunan produk UMKM lokal seperti anyaman bambu, batik, dan makanan olahan',
            caption: 'Pendataan produk karya masyarakat Kalurahan Monggol.'
        },
        isPrototype: false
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
        excerpt: 'Petani di kawasan perbukitan mulai mengolah tanah terasering dan menebar pupuk kandang matang untuk menjaga kesuburan tanaman palawija.',
        content: [
            'Menjelang datangnya curah hujan yang merata di wilayah Gunungkidul selatan, para petani di tingkat padukuhan mulai melakukan pengolahan lahan tegalan dan perbaikan pematang batu terasering.',
            'Penggunaan pupuk organik dari kandang ternak warga menjadi langkah utama untuk memperbaiki struktur tanah berkapur agar mampu menahan kelembapan lebih lama bagi tanaman jagung, ketela, dan kacang tanah.',
            'Musyawarah kelompok tani juga membahas kesepakatan jadwal tanam serempak guna menekan risiko serangan hama dan mengoptimalkan hasil panen warga.'
        ],
        image: {
            assetKey: 'agricultureTerraces',
            alt: 'Petani mengolah lahan terasering berbatu di kawasan perbukitan hijau',
            caption: 'Persiapan lahan pertanian di kawasan perbukitan Monggol.'
        },
        isPrototype: false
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
        excerpt: 'Latihan rutin gamelan di lingkungan pendopo menjadi ruang belajar bersama antara sesepuh pengrawit dan kalangan muda Monggol.',
        content: [
            'Pelestarian seni tradisional di Kalurahan Monggol terus dijaga melalui latihan rutin karawitan yang melibatkan kelompok seni warga dan generasi muda.',
            'Kegiatan ini tidak hanya mempersiapkan iringan untuk berbagai acara adat dan hajatan masyarakat, tetapi juga menumbuhkan rasa memiliki terhadap warisan budaya Jawa.'
        ],
        image: {
            assetKey: 'karstCulture',
            alt: 'Warga berlatih gamelan karawitan bersama di pendopo kayu terbuka',
            caption: 'Kegiatan latihan seni tradisi bersama masyarakat.'
        },
        isPrototype: false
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
        excerpt: 'Sinergi pemerintah kalurahan dalam menghadirkan layanan informasi publik digital yang terintegrasi untuk masyarakat luas.',
        content: [
            'Website resmi Kalurahan Monggol menghadirkan informasi profil wilayah, struktur pemerintahan, data statistik kependudukan, potensi unggulan, serta kabar kegiatan warga.',
            'Melalui sistem pengelolaan konten terpadu, perangkat kalurahan dapat memperbarui berita, galeri dokumentasi, dan direktori UMKM secara berkala.'
        ],
        image: {
            assetKey: 'lurahPortrait',
            alt: 'Suasana pendopo kalurahan sebagai pusat musyawarah masyarakat',
            caption: 'Komitmen keterbukaan informasi di tingkat kalurahan.'
        },
        isPrototype: false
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
        excerpt: 'Draf pengumuman jadwal layanan posyandu sebelum dipublikasikan ke halaman utama.',
        content: [
            'Pengumuman ini berstatus draf sehingga tidak tampil di halaman publik sampai admin mengubah statusnya menjadi Dipublikasikan.',
            'Gunakan fitur edit pada modul Berita & Pengumuman di dashboard admin untuk menyunting isi dan menerbitkannya.'
        ],
        image: {
            artworkTheme: 'community',
            alt: 'Jadwal layanan masyarakat kalurahan'
        },
        isPrototype: false
    }
];
const UMKM_PRODUCTS = [
    {
        id: 'umkm-1',
        name: 'Keripik Singkong Renyah',
        businessNamePlaceholder: 'Kelompok Olahan Tani Mandiri',
        category: 'Pangan Olahan',
        shortDescription: 'Irisan tipis singkong pilihan hasil panen lahan kering Monggol yang diolah renyah dengan bumbu bawang gurih tanpa pengawet.',
        story: 'Singkong merupakan salah satu komoditas utama lahan tegalan di Saptosari. Melalui pengolahan rumah tangga yang bersih dan pengemasan kedap udara, hasil panen warga dapat memiliki daya simpan lebih panjang serta nilai jual lebih baik.',
        availabilityNote: 'Produksi rumahan · Tersedia melalui UMKM warga',
        contactInfo: 'Hubungi Kelompok Olahan Tani Mandiri',
        locationAddress: 'Kalurahan Monggol, Kapanewon Saptosari',
        image: {
            assetKey: 'umkmCraft',
            alt: 'Keripik singkong renyah dan produk lokal di meja bambu',
            caption: 'Produk olahan pangan lokal warga Monggol.'
        },
        isPrototype: false
    },
    {
        id: 'umkm-2',
        name: 'Anyaman Bambu Fungsional',
        businessNamePlaceholder: 'Kriya Bambu Lestari',
        category: 'Kerajinan',
        shortDescription: 'Keranjang, besek, dan tampah bambu anyaman tangan dengan motif rapi untuk kebutuhan rumah tangga maupun kemasan hampers.',
        story: 'Memanfaatkan rumpun bambu apus yang tumbuh di pekarangan warga, perajin senior mewariskan teknik pengiratan halus dan anyaman rapat yang kuat dan ramah lingkungan.',
        availabilityNote: 'Dibuat berdasarkan pesanan kelompok perajin',
        contactInfo: 'Hubungi Kriya Bambu Lestari',
        locationAddress: 'Kalurahan Monggol, Kapanewon Saptosari',
        image: {
            artworkTheme: 'craft',
            alt: 'Kerajinan anyaman bambu khas pedesaan'
        },
        isPrototype: false
    },
    {
        id: 'umkm-3',
        name: 'Madu Hutan Rakyat & Herbal',
        businessNamePlaceholder: 'Tani Wana Sejahtera',
        category: 'Hasil Bumi',
        shortDescription: 'Madu alami panen musiman dari kawasan hutan rakyat berpadu dengan olahan rimpang tradisional seperti jahe dan kunyit.',
        story: 'Keberadaan pohon berbunga di lahan hutan rakyat menjaga ekosistem lebah lokal sekaligus membuka sumber penghasilan tambahan bagi petani tanpa merusak lingkungan.',
        availabilityNote: 'Ketersediaan mengikuti musim panen',
        contactInfo: 'Hubungi Tani Wana Sejahtera',
        locationAddress: 'Kalurahan Monggol, Kapanewon Saptosari',
        image: {
            artworkTheme: 'product',
            alt: 'Madu alami dan hasil bumi herbal'
        },
        isPrototype: false
    },
    {
        id: 'umkm-4',
        name: 'Kain Batik Motif Alam Karst',
        businessNamePlaceholder: 'Sanggar Batik Sekar Monggol',
        category: 'Wastra & Batik',
        shortDescription: 'Kain batik tulis dan cap dengan motif daun jati, bebatuan kapur, serta sentuhan warna alam yang tenang.',
        story: 'Terinspirasi dari bentang alam Gunungkidul selatan, motif batik dikembangkan oleh kelompok pembatik warga sebagai identitas wastra lokal yang elegan.',
        availabilityNote: 'Tersedia di sanggar pembatik warga',
        contactInfo: 'Hubungi Sanggar Batik Sekar Monggol',
        locationAddress: 'Kalurahan Monggol, Kapanewon Saptosari',
        image: {
            artworkTheme: 'creative',
            alt: 'Kain batik tradisional motif alam'
        },
        isPrototype: false
    }
];
const GALLERY_PHOTOS = [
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
            alt: 'Panorama perbukitan karst hijau dan permukiman pedesaan Gunungkidul di pagi hari'
        },
        isPrototype: false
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
            alt: 'Warga desa bersama-sama melakukan gotong royong menanam tanaman di tepi jalan'
        },
        isPrototype: false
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
            alt: 'Petani bekerja di lahan pertanian terasering berbatu kapur pada pagi hari'
        },
        isPrototype: false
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
            alt: 'Kelompok pengrawit memainkan gamelan Jawa di dalam pendopo kayu terbuka'
        },
        isPrototype: false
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
            alt: 'Kerajinan anyaman bambu, batik, madu, dan keripik singkong produksi warga'
        },
        isPrototype: false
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
            alt: 'Potret tokoh masyarakat mengenakan busana lurik Jawa di pendopo kayu'
        },
        isPrototype: false
    }
];
const INITIAL_VILLAGE_DB = {
    profile: VILLAGE_PROFILE,
    officials: VILLAGE_OFFICIALS,
    infographics: {
        summaryStats: HERO_STATISTICS,
        ageDistribution: AGE_DISTRIBUTION,
        livelihoodDistribution: LIVELIHOOD_DISTRIBUTION,
        educationDistribution: EDUCATION_DISTRIBUTION,
        padukuhanList: PADUKUHAN_LIST
    },
    potentials: VILLAGE_POTENTIALS,
    tourismSpots: TOURISM_SPOTS,
    news: NEWS_ARTICLES,
    umkmProducts: UMKM_PRODUCTS,
    galleryPhotos: GALLERY_PHOTOS
};
}),"[project]/src/lib/server/authServer.ts [app-route] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "authenticateRequest",
    ()=>authenticateRequest,
    "createSupabaseAuthedClient",
    ()=>createSupabaseAuthedClient,
    "createSupabaseServiceClient",
    ()=>createSupabaseServiceClient,
    "getRevokedTokens",
    ()=>getRevokedTokens,
    "hashPassword",
    ()=>hashPassword,
    "isLocalFallbackAllowed",
    ()=>isLocalFallbackAllowed,
    "isSupabaseServerConfigured",
    ()=>isSupabaseServerConfigured,
    "isSupabaseServiceConfigured",
    ()=>isSupabaseServiceConfigured,
    "readAuthRecord",
    ()=>readAuthRecord,
    "safeEqualText",
    ()=>safeEqualText,
    "signSessionToken",
    ()=>signSessionToken,
    "verifySessionToken",
    ()=>verifySessionToken,
    "writeAuthRecord",
    ()=>writeAuthRecord
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:crypto [external] (node:crypto, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs__$5b$external$5d$__$28$node$3a$fs$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:fs [external] (node:fs, cjs)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$supabase$2f$supabase$2d$js$2f$dist$2f$index$2e$mjs__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/@supabase/supabase-js/dist/index.mjs [app-route] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$dbStore$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/server/dbStore.ts [app-route] (ecmascript)");
;
;
;
;
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;
const g = globalThis;
function getSessionSecret() {
    const envSecret = process.env.ADMIN_SESSION_SECRET?.trim();
    if (envSecret && envSecret.length >= 32) {
        return envSecret;
    }
    if (!g.__monggolSessionSecret) {
        g.__monggolSessionSecret = __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["default"].randomBytes(32).toString('hex');
    }
    return g.__monggolSessionSecret;
}
function getRevokedTokens() {
    if (!g.__monggolRevokedTokens) {
        g.__monggolRevokedTokens = new Set();
    }
    return g.__monggolRevokedTokens;
}
function readAuthRecord() {
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$dbStore$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureStorageDirs"])();
    if (!__TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs__$5b$external$5d$__$28$node$3a$fs$2c$__cjs$29$__["default"].existsSync(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$dbStore$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["AUTH_FILE"])) return null;
    try {
        const raw = __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs__$5b$external$5d$__$28$node$3a$fs$2c$__cjs$29$__["default"].readFileSync(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$dbStore$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["AUTH_FILE"], 'utf-8');
        const parsed = JSON.parse(raw);
        return {
            ...parsed,
            role: 'admin'
        };
    } catch  {
        return null;
    }
}
function writeAuthRecord(record) {
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$dbStore$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureStorageDirs"])();
    __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs__$5b$external$5d$__$28$node$3a$fs$2c$__cjs$29$__["default"].writeFileSync(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$dbStore$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["AUTH_FILE"], JSON.stringify(record, null, 2), 'utf-8');
}
function hashPassword(password, salt) {
    return __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["default"].scryptSync(password, salt, 64).toString('hex');
}
function safeEqualText(a, b) {
    const hashA = __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["default"].createHash('sha256').update(a).digest();
    const hashB = __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["default"].createHash('sha256').update(b).digest();
    return __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["default"].timingSafeEqual(hashA, hashB);
}
function signSessionToken(user) {
    const payload = {
        sub: user.id,
        name: user.name,
        email: user.email,
        role: 'admin',
        exp: Date.now() + TOKEN_TTL_MS,
        jti: __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["default"].randomUUID()
    };
    const encoded = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
    const sig = __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["default"].createHmac('sha256', getSessionSecret()).update(encoded).digest('base64url');
    return `${encoded}.${sig}`;
}
function verifySessionToken(token) {
    if (!token || getRevokedTokens().has(token)) return null;
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [encoded, sig] = parts;
    const expectedSig = __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["default"].createHmac('sha256', getSessionSecret()).update(encoded).digest('base64url');
    if (!safeEqualText(sig, expectedSig)) return null;
    try {
        const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf-8'));
        if (!payload.exp || Date.now() > payload.exp) return null;
        return {
            id: payload.sub,
            name: payload.name,
            email: payload.email,
            role: 'admin',
            isActive: true
        };
    } catch  {
        return null;
    }
}
function isSupabaseServerConfigured() {
    return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim());
}
function isSupabaseServiceConfigured() {
    return Boolean(isSupabaseServerConfigured() && process.env.SUPABASE_SERVICE_ROLE_KEY?.trim());
}
function isLocalFallbackAllowed() {
    if (isSupabaseServerConfigured()) return false;
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    return true;
}
function createSupabaseAuthedClient(accessToken) {
    if (!isSupabaseServerConfigured()) return null;
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL.trim();
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY.trim();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$supabase$2f$supabase$2d$js$2f$dist$2f$index$2e$mjs__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$locals$3e$__["createClient"])(url, anonKey, {
        auth: {
            persistSession: false,
            autoRefreshToken: false
        },
        ...accessToken ? {
            global: {
                headers: {
                    Authorization: `Bearer ${accessToken}`
                }
            }
        } : {}
    });
}
function createSupabaseServiceClient() {
    if (!isSupabaseServiceConfigured()) return null;
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL.trim();
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY.trim();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$supabase$2f$supabase$2d$js$2f$dist$2f$index$2e$mjs__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$locals$3e$__["createClient"])(url, serviceKey, {
        auth: {
            persistSession: false,
            autoRefreshToken: false
        }
    });
}
async function authenticateRequest(request) {
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return null;
    }
    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) return null;
    if (isSupabaseServerConfigured()) {
        const supabase = createSupabaseAuthedClient(token);
        if (!supabase) return null;
        const { data: userData, error: userErr } = await supabase.auth.getUser(token);
        if (userErr || !userData.user) {
            return null;
        }
        const { data: adminRow, error: adminErr } = await supabase.from('admin_users').select('user_id, email, full_name, role, is_active, created_at').eq('user_id', userData.user.id).eq('is_active', true).eq('role', 'admin').maybeSingle();
        if (adminErr || !adminRow) {
            return null;
        }
        return {
            user: {
                id: adminRow.user_id,
                email: adminRow.email,
                name: adminRow.full_name,
                role: 'admin',
                isActive: adminRow.is_active,
                createdAt: adminRow.created_at
            },
            token,
            mode: 'supabase'
        };
    }
    if (!isLocalFallbackAllowed()) {
        return null;
    }
    const localUser = verifySessionToken(token);
    if (!localUser) return null;
    return {
        user: localUser,
        token,
        mode: 'local'
    };
}
}),"[project]/src/lib/server/cloudinaryServer.ts [app-route] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "deleteFromCloudinaryServer",
    ()=>deleteFromCloudinaryServer,
    "detectImageType",
    ()=>detectImageType,
    "isCloudinaryAnyConfigured",
    ()=>isCloudinaryAnyConfigured,
    "isCloudinaryServerConfigured",
    ()=>isCloudinaryServerConfigured,
    "isValidPortalCloudinaryPublicId",
    ()=>isValidPortalCloudinaryPublicId,
    "saveLocalUpload",
    ()=>saveLocalUpload,
    "uploadToCloudinaryServer",
    ()=>uploadToCloudinaryServer
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:crypto [external] (node:crypto, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs__$5b$external$5d$__$28$node$3a$fs$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:fs [external] (node:fs, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$path__$5b$external$5d$__$28$node$3a$path$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:path [external] (node:path, cjs)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$dbStore$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/server/dbStore.ts [app-route] (ecmascript)");
;
;
;
;
const CLOUDINARY_FOLDER = 'kalurahan-monggol';
function isCloudinaryServerConfigured() {
    return Boolean(process.env.CLOUDINARY_CLOUD_NAME?.trim() && process.env.CLOUDINARY_API_KEY?.trim() && process.env.CLOUDINARY_API_SECRET?.trim());
}
function isCloudinaryAnyConfigured() {
    return isCloudinaryServerConfigured() || Boolean(process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim() && process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET?.trim());
}
function detectImageType(buffer) {
    if (buffer.length < 12) return null;
    if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
        return {
            ext: '.jpg',
            mime: 'image/jpeg'
        };
    }
    if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) {
        return {
            ext: '.png',
            mime: 'image/png'
        };
    }
    if (buffer.subarray(0, 4).toString('ascii') === 'RIFF' && buffer.subarray(8, 12).toString('ascii') === 'WEBP') {
        return {
            ext: '.webp',
            mime: 'image/webp'
        };
    }
    return null;
}
function isValidPortalCloudinaryPublicId(publicId) {
    return /^kalurahan-monggol\/[a-zA-Z0-9_-]{3,120}$/.test(publicId.trim());
}
async function uploadToCloudinaryServer(base64DataUri, folder = CLOUDINARY_FOLDER) {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME.trim();
    const apiKey = process.env.CLOUDINARY_API_KEY.trim();
    const apiSecret = process.env.CLOUDINARY_API_SECRET.trim();
    const timestamp = Math.floor(Date.now() / 1000);
    const paramString = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
    const signature = __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["default"].createHash('sha1').update(paramString).digest('hex');
    const form = new FormData();
    form.append('file', base64DataUri);
    form.append('api_key', apiKey);
    form.append('timestamp', String(timestamp));
    form.append('folder', folder);
    form.append('signature', signature);
    const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
        method: 'POST',
        body: form
    });
    if (!response.ok) {
        throw new Error('Gagal mengunggah gambar ke Cloudinary.');
    }
    const result = await response.json();
    if (!result.secure_url || !result.public_id) {
        throw new Error('Respons Cloudinary tidak lengkap.');
    }
    return {
        url: result.secure_url,
        publicId: result.public_id
    };
}
async function deleteFromCloudinaryServer(publicId) {
    const cleanId = publicId.trim();
    if (!isValidPortalCloudinaryPublicId(cleanId)) {
        throw new Error('Public ID media tidak valid untuk folder Kalurahan Monggol.');
    }
    if (!isCloudinaryServerConfigured()) {
        throw new Error('Konfigurasi Cloudinary server belum lengkap untuk penghapusan media.');
    }
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME.trim();
    const apiKey = process.env.CLOUDINARY_API_KEY.trim();
    const apiSecret = process.env.CLOUDINARY_API_SECRET.trim();
    const timestamp = Math.floor(Date.now() / 1000);
    // Cloudinary destroy signature requires alphabetical keys: public_id & timestamp
    const paramString = `public_id=${cleanId}&timestamp=${timestamp}${apiSecret}`;
    const signature = __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["default"].createHash('sha1').update(paramString).digest('hex');
    const form = new FormData();
    form.append('public_id', cleanId);
    form.append('api_key', apiKey);
    form.append('timestamp', String(timestamp));
    form.append('signature', signature);
    const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/destroy`, {
        method: 'POST',
        body: form
    });
    if (!response.ok) {
        throw new Error('Gagal menghapus media dari Cloudinary.');
    }
}
function saveLocalUpload(buffer, ext) {
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$dbStore$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ensureStorageDirs"])();
    const filename = `${__TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["default"].randomUUID()}${ext}`;
    const destination = __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$path__$5b$external$5d$__$28$node$3a$path$2c$__cjs$29$__["default"].resolve(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$dbStore$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["UPLOADS_DIR"], filename);
    if (!destination.startsWith(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$dbStore$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["UPLOADS_DIR"] + __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$path__$5b$external$5d$__$28$node$3a$path$2c$__cjs$29$__["default"].sep)) {
        throw new Error('Lokasi penyimpanan tidak valid.');
    }
    __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs__$5b$external$5d$__$28$node$3a$fs$2c$__cjs$29$__["default"].writeFileSync(destination, buffer);
    return `/api/uploads/${filename}`;
}
}),"[project]/src/lib/server/dbStore.ts [app-route] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "AUTH_FILE",
    ()=>AUTH_FILE,
    "DATA_DIR",
    ()=>DATA_DIR,
    "DB_FILE",
    ()=>DB_FILE,
    "UPLOADS_DIR",
    ()=>UPLOADS_DIR,
    "ensureStorageDirs",
    ()=>ensureStorageDirs,
    "readLocalDb",
    ()=>readLocalDb,
    "sanitizeHttpUrl",
    ()=>sanitizeHttpUrl,
    "sanitizeSlug",
    ()=>sanitizeSlug,
    "shortId",
    ()=>shortId,
    "writeLocalDb",
    ()=>writeLocalDb
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:crypto [external] (node:crypto, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs__$5b$external$5d$__$28$node$3a$fs$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:fs [external] (node:fs, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$path__$5b$external$5d$__$28$node$3a$path$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:path [external] (node:path, cjs)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$monggolData$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/data/monggolData.ts [app-route] (ecmascript)");
;
;
;
;
const DATA_DIR = __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$path__$5b$external$5d$__$28$node$3a$path$2c$__cjs$29$__["default"].resolve(process.cwd(), '.data');
const UPLOADS_DIR = __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$path__$5b$external$5d$__$28$node$3a$path$2c$__cjs$29$__["default"].resolve(DATA_DIR, 'uploads');
const DB_FILE = __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$path__$5b$external$5d$__$28$node$3a$path$2c$__cjs$29$__["default"].resolve(DATA_DIR, 'village-db.json');
const AUTH_FILE = __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$path__$5b$external$5d$__$28$node$3a$path$2c$__cjs$29$__["default"].resolve(DATA_DIR, 'auth.json');
function ensureStorageDirs() {
    __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs__$5b$external$5d$__$28$node$3a$fs$2c$__cjs$29$__["default"].mkdirSync(DATA_DIR, {
        recursive: true
    });
    __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs__$5b$external$5d$__$28$node$3a$fs$2c$__cjs$29$__["default"].mkdirSync(UPLOADS_DIR, {
        recursive: true
    });
}
function readLocalDb() {
    ensureStorageDirs();
    if (!__TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs__$5b$external$5d$__$28$node$3a$fs$2c$__cjs$29$__["default"].existsSync(DB_FILE)) {
        const initial = structuredClone(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$monggolData$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["INITIAL_VILLAGE_DB"]);
        __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs__$5b$external$5d$__$28$node$3a$fs$2c$__cjs$29$__["default"].writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf-8');
        return initial;
    }
    try {
        const raw = __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs__$5b$external$5d$__$28$node$3a$fs$2c$__cjs$29$__["default"].readFileSync(DB_FILE, 'utf-8');
        return JSON.parse(raw);
    } catch  {
        const fallback = structuredClone(__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$data$2f$monggolData$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["INITIAL_VILLAGE_DB"]);
        __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs__$5b$external$5d$__$28$node$3a$fs$2c$__cjs$29$__["default"].writeFileSync(DB_FILE, JSON.stringify(fallback, null, 2), 'utf-8');
        return fallback;
    }
}
function writeLocalDb(db) {
    ensureStorageDirs();
    __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$fs__$5b$external$5d$__$28$node$3a$fs$2c$__cjs$29$__["default"].writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
}
function sanitizeHttpUrl(raw) {
    if (!raw || !raw.trim()) return undefined;
    const trimmed = raw.trim();
    if (trimmed.startsWith('/api/uploads/') || trimmed.startsWith('/uploads/') || trimmed.startsWith('/images/')) {
        return trimmed;
    }
    try {
        const parsed = new URL(trimmed);
        if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
            return parsed.toString();
        }
        return undefined;
    } catch  {
        return undefined;
    }
}
function sanitizeSlug(input) {
    return input.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 90);
}
function shortId(prefix) {
    return `${prefix}-${__TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["default"].randomUUID().slice(0, 8)}`;
}
}),"[project]/src/lib/server/routeHelpers.ts [app-route] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "handleRouteError",
    ()=>handleRouteError,
    "requireAdminSession",
    ()=>requireAdminSession,
    "revalidatePublicSite",
    ()=>revalidatePublicSite
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$cache$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/cache.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$authServer$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/server/authServer.ts [app-route] (ecmascript)");
;
;
;
function revalidatePublicSite() {
    try {
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$cache$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["revalidatePath"])('/', 'layout');
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$cache$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["revalidatePath"])('/berita', 'layout');
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$cache$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["revalidatePath"])('/api/village/public');
    } catch  {
    // Ignore when executed outside Next request lifecycle
    }
}
async function requireAdminSession(request) {
    const session = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$server$2f$authServer$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["authenticateRequest"])(request);
    if (!session) {
        return {
            ok: false,
            response: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: 'Autentikasi admin aktif diperlukan atau sesi telah berakhir.'
            }, {
                status: 401
            })
        };
    }
    return {
        ok: true,
        ...session
    };
}
function handleRouteError(err, fallbackMessage) {
    const msg = err instanceof Error ? err.message : fallbackMessage;
    if (msg.startsWith('NOT_FOUND:')) {
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: msg.replace('NOT_FOUND:', '').trim()
        }, {
            status: 404
        });
    }
    if (msg.startsWith('FORBIDDEN:') || msg.startsWith('FORBIDDEN_')) {
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: 'Anda tidak memiliki izin untuk melakukan operasi ini.'
        }, {
            status: 403
        });
    }
    if (msg.startsWith('DB_UNAVAILABLE:')) {
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: msg.replace('DB_UNAVAILABLE:', '').trim()
        }, {
            status: 503
        });
    }
    return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
        error: msg || fallbackMessage
    }, {
        status: 400
    });
}
})]})(),"[externals]/crypto [external] (crypto, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("crypto", () => require("crypto"));

module.exports = mod;
}),"[externals]/next/dist/compiled/@opentelemetry/api [external] (next/dist/compiled/@opentelemetry/api, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/@opentelemetry/api", () => require("next/dist/compiled/@opentelemetry/api"));

module.exports = mod;
}),"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),"[externals]/next/dist/compiled/next-server/app-route-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-route-turbo.runtime.dev.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/action-async-storage.external.js [external] (next/dist/server/app-render/action-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/action-async-storage.external.js", () => require("next/dist/server/app-render/action-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/runtime-reacts.external.js [external] (next/dist/server/runtime-reacts.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/runtime-reacts.external.js", () => require("next/dist/server/runtime-reacts.external.js"));

module.exports = mod;
}),"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),"[externals]/node:crypto [external] (node:crypto, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:crypto", () => require("node:crypto"));

module.exports = mod;
}),"[externals]/node:fs [external] (node:fs, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:fs", () => require("node:fs"));

module.exports = mod;
}),"[externals]/node:path [external] (node:path, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:path", () => require("node:path"));

module.exports = mod;
}),"[externals]/node:stream [external] (node:stream, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:stream", () => require("node:stream"));

module.exports = mod;
}),"[externals]/path [external] (path, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("path", () => require("path"));

module.exports = mod;
})];

//# sourceMappingURL=%5Broot-of-the-server%5D__1p_2oywklgj8j._.js.map