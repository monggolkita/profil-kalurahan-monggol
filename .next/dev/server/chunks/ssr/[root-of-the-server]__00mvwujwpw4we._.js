module.exports=[(()=>{"use strict";return["[project]/src/components/GoogleMapsShell.tsx [app-ssr] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "GoogleMapsShell",
    ()=>GoogleMapsShell,
    "isMapsQuotaError",
    ()=>isMapsQuotaError,
    "useGoogleMapsShell",
    ()=>useGoogleMapsShell
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
'use client';
;
;
const GoogleMapsContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["createContext"])({
    apiKey: '',
    quotaExceeded: false,
    resolvedPlaces: {},
    setResolvedPlaces: ()=>undefined
});
let isQuotaTrapInstalled = false;
function installGlobalMapsQuotaTrap() {
    if ("TURBOPACK compile-time truthy", 1) return;
    //TURBOPACK unreachable
    ;
    const win = undefined;
    const prevAuthFailure = undefined;
    const origError = undefined;
}
function isMapsQuotaError(error) {
    if (!error) return false;
    const errObj = error;
    const parts = [
        errObj.status !== undefined ? String(errObj.status) : '',
        errObj.code !== undefined ? String(errObj.code) : '',
        errObj.message !== undefined ? String(errObj.message) : '',
        error instanceof Error ? error.message : String(error)
    ].join(' ');
    return parts.includes('RESOURCE_EXHAUSTED') || parts.includes('OVER_QUERY_LIMIT') || parts.includes('OverQuotaMapError') || parts.includes('QuotaExceededError') || /\b429\b/.test(parts);
}
const GoogleMapsShell = ({ apiKey, children })=>{
    const [quotaExceeded, setQuotaExceeded] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    const [resolvedPlaces, setResolvedPlaces] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])({});
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        installGlobalMapsQuotaTrap();
        const handleQuotaExceeded = ()=>{
            setQuotaExceeded(true);
        };
        window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
        return ()=>{
            window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
        };
    }, []);
    const effectiveKey = apiKey || (typeof process !== 'undefined' ? ("TURBOPACK compile-time value", "") || '' : '');
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(GoogleMapsContext.Provider, {
        value: {
            apiKey: effectiveKey,
            quotaExceeded,
            resolvedPlaces,
            setResolvedPlaces
        },
        children: [
            quotaExceeded && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                    children: [
                        "Google Maps Platform quota reached. If you are the app owner, visit",
                        ' ',
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
                            href: "https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors",
                            target: "_blank",
                            rel: "noopener noreferrer",
                            className: "underline font-semibold text-amber-950 hover:text-amber-800",
                            children: "maps developer site"
                        }, void 0, false, {
                            fileName: "[project]/src/components/GoogleMapsShell.tsx",
                            lineNumber: 126,
                            columnNumber: 13
                        }, ("TURBOPACK compile-time value", void 0)),
                        ' ',
                        "for instructions to update your account."
                    ]
                }, void 0, true, {
                    fileName: "[project]/src/components/GoogleMapsShell.tsx",
                    lineNumber: 124,
                    columnNumber: 11
                }, ("TURBOPACK compile-time value", void 0))
            }, void 0, false, {
                fileName: "[project]/src/components/GoogleMapsShell.tsx",
                lineNumber: 123,
                columnNumber: 9
            }, ("TURBOPACK compile-time value", void 0)),
            children
        ]
    }, void 0, true, {
        fileName: "[project]/src/components/GoogleMapsShell.tsx",
        lineNumber: 114,
        columnNumber: 5
    }, ("TURBOPACK compile-time value", void 0));
};
function useGoogleMapsShell() {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useContext"])(GoogleMapsContext);
}
}),"[project]/src/context/VillageDataContext.tsx [app-ssr] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "EMPTY_VILLAGE_DB",
    ()=>EMPTY_VILLAGE_DB,
    "VillageDataProvider",
    ()=>VillageDataProvider,
    "useVillageData",
    ()=>useVillageData
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/navigation.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/services/villageRepository.ts [app-ssr] (ecmascript)");
'use client';
;
;
;
;
const EMPTY_VILLAGE_DB = {
    profile: {
        id: 'kalurahan-monggol',
        name: 'Kalurahan Monggol',
        kapanewon: 'Kapanewon Saptosari',
        kabupaten: 'Kabupaten Gunungkidul',
        provinsi: 'Daerah Istimewa Yogyakarta',
        tagline: 'Portal Informasi Resmi Kalurahan Monggol',
        shortDescription: 'Portal informasi resmi Kalurahan Monggol, Kapanewon Saptosari, Kabupaten Gunungkidul.',
        geographyOverview: '',
        areaOverview: '',
        historySummary: '',
        historyParagraphs: [],
        vision: '',
        missions: [],
        boundaries: [],
        officeAddressPlaceholder: 'Balai Kalurahan Monggol, Kapanewon Saptosari, Gunungkidul',
        serviceHoursPlaceholder: 'Senin – Kamis: 08.00 – 15.00 WIB · Jumat: 08.00 – 11.30 WIB',
        contactPlaceholder: {
            phone: '',
            email: '',
            website: ''
        },
        lurahWelcome: {
            namePlaceholder: 'Lurah Monggol',
            position: 'Lurah Monggol',
            message: '',
            extendedMessage: [],
            photo: {
                assetKey: 'lurahPortrait',
                alt: 'Potret Lurah Monggol'
            }
        },
        isPublished: false
    },
    officials: [],
    infographics: {
        summaryStats: [],
        ageDistribution: [],
        livelihoodDistribution: [],
        educationDistribution: [],
        padukuhanList: []
    },
    potentials: [],
    tourismSpots: [],
    news: [],
    umkmProducts: [],
    galleryPhotos: []
};
const VillageDataContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["createContext"])(null);
const VillageDataProvider = ({ children, initialPublicData, initialPublicError = null })=>{
    const [publicData, setPublicData] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(initialPublicData || EMPTY_VILLAGE_DB);
    const [adminData, setAdminData] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(EMPTY_VILLAGE_DB);
    const [adminUsers, setAdminUsers] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])([]);
    const [loadingPublic, setLoadingPublic] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(!initialPublicData);
    const [publicError, setPublicError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(initialPublicError);
    // Token sesi admin disimpan strictly di memori React (bukan localStorage)
    const [authToken, setAuthToken] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [authUser, setAuthUser] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(null);
    const [authStatus, setAuthStatus] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])({
        hasEnvPasscode: false,
        needsBootstrap: false,
        supabaseConfigured: false,
        supabaseAdminBootstrapped: null,
        cloudinaryConfigured: false
    });
    const pathname = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["usePathname"])();
    const router = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRouter"])();
    const lastPublicFetchRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(0);
    const prevPathnameRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(null);
    const syncChannelRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRef"])(null);
    const refreshPublic = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async ()=>{
        lastPublicFetchRef.current = Date.now();
        try {
            const db = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["villageRepository"].fetchPublicDatabase();
            setPublicData(db);
            setPublicError(null);
        } catch (err) {
            setPublicError(err instanceof Error ? err.message : 'Gagal memuat data portal kalurahan dari database.');
        } finally{
            setLoadingPublic(false);
        }
    }, []);
    const refreshAdmin = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (tokenOverride)=>{
        const activeToken = tokenOverride ?? authToken;
        if (!activeToken) return;
        const db = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["villageRepository"].fetchAdminDatabase(activeToken);
        setAdminData(db);
    }, [
        authToken
    ]);
    const refreshAdminUsers = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (tokenOverride)=>{
        const activeToken = tokenOverride ?? authToken;
        if (!activeToken) return;
        const users = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["villageRepository"].fetchAdminUsers(activeToken);
        setAdminUsers(users);
    }, [
        authToken
    ]);
    const refreshAuthStatus = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async ()=>{
        try {
            const res = await fetch(`/api/auth/status?ts=${Date.now()}`, {
                cache: 'no-store'
            });
            if (res.ok) {
                const json = await res.json();
                setAuthStatus(json);
            }
        } catch  {
        // Abaikan jika offline sementara
        }
    }, []);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        void refreshPublic();
        void refreshAuthStatus();
    }, [
        refreshPublic,
        refreshAuthStatus
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        const prevPath = prevPathnameRef.current;
        prevPathnameRef.current = pathname;
        if (!pathname || pathname.startsWith('/admin')) return;
        const cameFromAdmin = Boolean(prevPath?.startsWith('/admin'));
        if (cameFromAdmin || Date.now() - lastPublicFetchRef.current > 1500) {
            void refreshPublic();
        }
    }, [
        pathname,
        refreshPublic
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        const handleFocusOrVisible = ()=>{
            if (document.visibilityState === 'hidden') return;
            if (Date.now() - lastPublicFetchRef.current > 1500) {
                void refreshPublic();
            }
        };
        const handleStoragePing = (e)=>{
            if (e.key === 'monggol:cms-sync') {
                void refreshPublic();
                router.refresh();
            }
        };
        let channel = null;
        if (typeof BroadcastChannel !== 'undefined') {
            channel = new BroadcastChannel('monggol-cms-sync');
            syncChannelRef.current = channel;
            channel.onmessage = ()=>{
                void refreshPublic();
                router.refresh();
            };
        }
        window.addEventListener('focus', handleFocusOrVisible);
        document.addEventListener('visibilitychange', handleFocusOrVisible);
        window.addEventListener('storage', handleStoragePing);
        return ()=>{
            window.removeEventListener('focus', handleFocusOrVisible);
            document.removeEventListener('visibilitychange', handleFocusOrVisible);
            window.removeEventListener('storage', handleStoragePing);
            channel?.close();
            syncChannelRef.current = null;
        };
    }, [
        refreshPublic,
        router
    ]);
    const bootstrapAdmin = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (payload)=>{
        const { bootstrapToken, ...bodyPayload } = payload;
        const res = await fetch('/api/auth/bootstrap', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...bootstrapToken?.trim() ? {
                    'x-bootstrap-token': bootstrapToken.trim()
                } : {}
            },
            body: JSON.stringify(bodyPayload)
        });
        const json = await res.json();
        if (!res.ok || !json.user) {
            throw new Error(json.error || 'Gagal mengaktifkan akun admin.');
        }
        if (json.token) {
            setAuthToken(json.token);
            setAuthUser(json.user);
            await refreshAuthStatus();
            await Promise.all([
                refreshAdmin(json.token),
                refreshAdminUsers(json.token)
            ]);
        } else {
            await refreshAuthStatus();
        }
    }, [
        refreshAdmin,
        refreshAdminUsers,
        refreshAuthStatus
    ]);
    const loginAdmin = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (payload)=>{
        const res = await fetch('/api/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });
        const json = await res.json();
        if (!res.ok || !json.token || !json.user) {
            throw new Error(json.error || 'Email atau kata sandi salah.');
        }
        setAuthToken(json.token);
        setAuthUser(json.user);
        await Promise.all([
            refreshAdmin(json.token),
            refreshAdminUsers(json.token)
        ]);
    }, [
        refreshAdmin,
        refreshAdminUsers
    ]);
    const logoutAdmin = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async ()=>{
        if (authToken) {
            await fetch('/api/auth/logout', {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${authToken}`
                }
            }).catch(()=>undefined);
        }
        setAuthToken(null);
        setAuthUser(null);
        setAdminUsers([]);
    }, [
        authToken
    ]);
    const requireToken = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(()=>{
        if (!authToken) {
            throw new Error('Sesi admin tidak aktif. Silakan masuk kembali.');
        }
        return authToken;
    }, [
        authToken
    ]);
    const syncAll = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async ()=>{
        await Promise.all([
            refreshAdmin(),
            refreshPublic()
        ]);
        try {
            syncChannelRef.current?.postMessage({
                updatedAt: Date.now()
            });
            if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
            ;
        } catch  {
        // Abaikan jika storage/broadcast tidak didukung
        }
        router.refresh();
    }, [
        refreshAdmin,
        refreshPublic,
        router
    ]);
    const saveProfile = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (profile)=>{
        await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["villageRepository"].saveProfile(profile, requireToken());
        await syncAll();
    }, [
        requireToken,
        syncAll
    ]);
    const createOfficial = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (payload)=>{
        await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["villageRepository"].createOfficial(payload, requireToken());
        await syncAll();
    }, [
        requireToken,
        syncAll
    ]);
    const updateOfficial = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (id, payload)=>{
        await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["villageRepository"].updateOfficial(id, payload, requireToken());
        await syncAll();
    }, [
        requireToken,
        syncAll
    ]);
    const deleteOfficial = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (id)=>{
        await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["villageRepository"].deleteOfficial(id, requireToken());
        await syncAll();
    }, [
        requireToken,
        syncAll
    ]);
    const saveInfographics = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (data)=>{
        await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["villageRepository"].saveInfographics(data, requireToken());
        await syncAll();
    }, [
        requireToken,
        syncAll
    ]);
    const createPotential = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (payload)=>{
        await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["villageRepository"].createPotential(payload, requireToken());
        await syncAll();
    }, [
        requireToken,
        syncAll
    ]);
    const updatePotential = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (id, payload)=>{
        await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["villageRepository"].updatePotential(id, payload, requireToken());
        await syncAll();
    }, [
        requireToken,
        syncAll
    ]);
    const deletePotential = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (id)=>{
        await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["villageRepository"].deletePotential(id, requireToken());
        await syncAll();
    }, [
        requireToken,
        syncAll
    ]);
    const createTourism = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (payload)=>{
        await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["villageRepository"].createTourism(payload, requireToken());
        await syncAll();
    }, [
        requireToken,
        syncAll
    ]);
    const updateTourism = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (id, payload)=>{
        await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["villageRepository"].updateTourism(id, payload, requireToken());
        await syncAll();
    }, [
        requireToken,
        syncAll
    ]);
    const deleteTourism = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (id)=>{
        await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["villageRepository"].deleteTourism(id, requireToken());
        await syncAll();
    }, [
        requireToken,
        syncAll
    ]);
    const createNews = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (payload)=>{
        await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["villageRepository"].createNews(payload, requireToken());
        await syncAll();
    }, [
        requireToken,
        syncAll
    ]);
    const updateNews = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (id, payload)=>{
        await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["villageRepository"].updateNews(id, payload, requireToken());
        await syncAll();
    }, [
        requireToken,
        syncAll
    ]);
    const deleteNews = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (id)=>{
        await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["villageRepository"].deleteNews(id, requireToken());
        await syncAll();
    }, [
        requireToken,
        syncAll
    ]);
    const createUmkm = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (payload)=>{
        await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["villageRepository"].createUmkm(payload, requireToken());
        await syncAll();
    }, [
        requireToken,
        syncAll
    ]);
    const updateUmkm = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (id, payload)=>{
        await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["villageRepository"].updateUmkm(id, payload, requireToken());
        await syncAll();
    }, [
        requireToken,
        syncAll
    ]);
    const deleteUmkm = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (id)=>{
        await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["villageRepository"].deleteUmkm(id, requireToken());
        await syncAll();
    }, [
        requireToken,
        syncAll
    ]);
    const createGallery = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (payload)=>{
        await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["villageRepository"].createGallery(payload, requireToken());
        await syncAll();
    }, [
        requireToken,
        syncAll
    ]);
    const updateGallery = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (id, payload)=>{
        await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["villageRepository"].updateGallery(id, payload, requireToken());
        await syncAll();
    }, [
        requireToken,
        syncAll
    ]);
    const deleteGallery = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (id)=>{
        await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["villageRepository"].deleteGallery(id, requireToken());
        await syncAll();
    }, [
        requireToken,
        syncAll
    ]);
    const publishContent = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (table, id, publish, markNonPrototype = false)=>{
        await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["villageRepository"].publishItem(table, id, publish, markNonPrototype, requireToken());
        await syncAll();
    }, [
        requireToken,
        syncAll
    ]);
    const createAdminUserAccount = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (payload)=>{
        await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["villageRepository"].createAdminUser(payload, requireToken());
        await refreshAdminUsers();
    }, [
        refreshAdminUsers,
        requireToken
    ]);
    const updateAdminUserAccount = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (id, payload)=>{
        const updated = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["villageRepository"].updateAdminUser(id, payload, requireToken());
        if (authUser && updated.id === authUser.id) {
            setAuthUser(updated);
        }
        await refreshAdminUsers();
    }, [
        authUser,
        refreshAdminUsers,
        requireToken
    ]);
    const deleteAdminUserAccount = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useCallback"])(async (id)=>{
        await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["villageRepository"].deleteAdminUser(id, requireToken());
        await refreshAdminUsers();
    }, [
        refreshAdminUsers,
        requireToken
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(VillageDataContext.Provider, {
        value: {
            publicData,
            adminData,
            adminUsers,
            loadingPublic,
            publicError,
            authUser,
            authToken,
            authStatus,
            refreshPublic,
            refreshAdmin,
            refreshAdminUsers,
            refreshAuthStatus,
            bootstrapAdmin,
            loginAdmin,
            logoutAdmin,
            saveProfile,
            createOfficial,
            updateOfficial,
            deleteOfficial,
            saveInfographics,
            createPotential,
            updatePotential,
            deletePotential,
            createTourism,
            updateTourism,
            deleteTourism,
            createNews,
            updateNews,
            deleteNews,
            createUmkm,
            updateUmkm,
            deleteUmkm,
            createGallery,
            updateGallery,
            deleteGallery,
            publishContent,
            createAdminUserAccount,
            updateAdminUserAccount,
            deleteAdminUserAccount
        },
        children: children
    }, void 0, false, {
        fileName: "[project]/src/context/VillageDataContext.tsx",
        lineNumber: 556,
        columnNumber: 5
    }, ("TURBOPACK compile-time value", void 0));
};
function useVillageData() {
    const ctx = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useContext"])(VillageDataContext);
    if (!ctx) {
        throw new Error('useVillageData harus digunakan di dalam VillageDataProvider.');
    }
    return ctx;
}
}),"[project]/src/lib/mediaUtils.ts [app-ssr] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "ALLOWED_IMAGE_TYPES",
    ()=>ALLOWED_IMAGE_TYPES,
    "MAX_IMAGE_BYTES",
    ()=>MAX_IMAGE_BYTES,
    "deleteImageAsset",
    ()=>deleteImageAsset,
    "formatPublishedDate",
    ()=>formatPublishedDate,
    "isSafeHttpUrl",
    ()=>isSafeHttpUrl,
    "readFileAsDataUri",
    ()=>readFileAsDataUri,
    "slugifyText",
    ()=>slugifyText,
    "uploadImageAsset",
    ()=>uploadImageAsset,
    "validateImageFile",
    ()=>validateImageFile
]);
const ALLOWED_IMAGE_TYPES = [
    'image/jpeg',
    'image/png',
    'image/webp'
];
const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB
function validateImageFile(file) {
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        return 'Format berkas tidak didukung. Gunakan gambar JPG, PNG, atau WebP.';
    }
    if (file.size > MAX_IMAGE_BYTES) {
        return 'Ukuran gambar melebihi batas 2 MB. Kompres gambar terlebih dahulu.';
    }
    return null;
}
function readFileAsDataUri(file) {
    return new Promise((resolve, reject)=>{
        const reader = new FileReader();
        reader.onload = ()=>resolve(String(reader.result));
        reader.onerror = ()=>reject(new Error('Gagal membaca berkas gambar.'));
        reader.readAsDataURL(file);
    });
}
async function uploadImageAsset(file, authToken) {
    const validationError = validateImageFile(file);
    if (validationError) {
        throw new Error(validationError);
    }
    if (!authToken) {
        throw new Error('Autentikasi admin diperlukan untuk mengunggah gambar.');
    }
    const dataUri = await readFileAsDataUri(file);
    const res = await fetch('/api/admin/media/upload', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`
        },
        body: JSON.stringify({
            dataUri
        })
    });
    const payload = await res.json().catch(()=>({}));
    if (!res.ok || !payload.url) {
        throw new Error(payload.error || 'Gagal mengunggah gambar.');
    }
    return {
        url: payload.url,
        publicId: payload.publicId,
        provider: payload.provider || 'cloudinary'
    };
}
async function deleteImageAsset(publicId, authToken) {
    if (!publicId.trim()) return;
    const res = await fetch('/api/admin/media/delete', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`
        },
        body: JSON.stringify({
            publicId
        })
    });
    if (!res.ok) {
        const payload = await res.json().catch(()=>({}));
        throw new Error(payload.error || 'Gagal menghapus media dari penyimpanan.');
    }
}
function slugifyText(input) {
    return input.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 90);
}
function isSafeHttpUrl(raw) {
    if (!raw || !raw.trim()) return true;
    if (raw.startsWith('/api/uploads/') || raw.startsWith('/uploads/') || raw.startsWith('/images/')) {
        return true;
    }
    try {
        const parsed = new URL(raw.trim());
        return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch  {
        return false;
    }
}
function formatPublishedDate(publishedTimestamp, fallbackText) {
    if (publishedTimestamp) {
        const parsed = new Date(publishedTimestamp);
        if (!Number.isNaN(parsed.getTime())) {
            return new Intl.DateTimeFormat('id-ID', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
                timeZone: 'Asia/Jakarta'
            }).format(parsed);
        }
    }
    return fallbackText?.trim() || 'Belum diterbitkan';
}
}),"[project]/src/services/villageRepository.ts [app-ssr] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "villageRepository",
    ()=>villageRepository
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mediaUtils$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/mediaUtils.ts [app-ssr] (ecmascript)");
;
async function apiRequest(url, options = {}, token) {
    const res = await fetch(url, {
        cache: 'no-store',
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...token ? {
                Authorization: `Bearer ${token}`
            } : {},
            ...options.headers || {}
        }
    });
    const data = await res.json().catch(()=>({}));
    if (!res.ok) {
        throw new Error(data.error || 'Terjadi kesalahan pada server.');
    }
    return data;
}
const villageRepository = {
    async fetchPublicDatabase () {
        return apiRequest(`/api/village/public?ts=${Date.now()}`, {
            method: 'GET',
            cache: 'no-store'
        });
    },
    async fetchAdminDatabase (token) {
        return apiRequest('/api/admin/data', {
            method: 'GET'
        }, token);
    },
    async saveProfile (profile, token) {
        return apiRequest('/api/admin/profile', {
            method: 'PUT',
            body: JSON.stringify(profile)
        }, token);
    },
    async createOfficial (payload, token) {
        return apiRequest('/api/admin/officials', {
            method: 'POST',
            body: JSON.stringify(payload)
        }, token);
    },
    async updateOfficial (id, payload, token) {
        return apiRequest(`/api/admin/officials/${id}`, {
            method: 'PUT',
            body: JSON.stringify(payload)
        }, token);
    },
    async deleteOfficial (id, token) {
        await apiRequest(`/api/admin/officials/${id}`, {
            method: 'DELETE'
        }, token);
    },
    async saveInfographics (data, token) {
        return apiRequest('/api/admin/infographics', {
            method: 'PUT',
            body: JSON.stringify(data)
        }, token);
    },
    async createPotential (payload, token) {
        return apiRequest('/api/admin/potentials', {
            method: 'POST',
            body: JSON.stringify(payload)
        }, token);
    },
    async updatePotential (id, payload, token) {
        return apiRequest(`/api/admin/potentials/${id}`, {
            method: 'PUT',
            body: JSON.stringify(payload)
        }, token);
    },
    async deletePotential (id, token) {
        await apiRequest(`/api/admin/potentials/${id}`, {
            method: 'DELETE'
        }, token);
    },
    async createTourism (payload, token) {
        return apiRequest('/api/admin/tourism', {
            method: 'POST',
            body: JSON.stringify(payload)
        }, token);
    },
    async updateTourism (id, payload, token) {
        return apiRequest(`/api/admin/tourism/${id}`, {
            method: 'PUT',
            body: JSON.stringify(payload)
        }, token);
    },
    async deleteTourism (id, token) {
        await apiRequest(`/api/admin/tourism/${id}`, {
            method: 'DELETE'
        }, token);
    },
    async createNews (payload, token) {
        return apiRequest('/api/admin/news', {
            method: 'POST',
            body: JSON.stringify(payload)
        }, token);
    },
    async updateNews (id, payload, token) {
        return apiRequest(`/api/admin/news/${id}`, {
            method: 'PUT',
            body: JSON.stringify(payload)
        }, token);
    },
    async deleteNews (id, token) {
        await apiRequest(`/api/admin/news/${id}`, {
            method: 'DELETE'
        }, token);
    },
    async createUmkm (payload, token) {
        return apiRequest('/api/admin/umkm', {
            method: 'POST',
            body: JSON.stringify(payload)
        }, token);
    },
    async updateUmkm (id, payload, token) {
        return apiRequest(`/api/admin/umkm/${id}`, {
            method: 'PUT',
            body: JSON.stringify(payload)
        }, token);
    },
    async deleteUmkm (id, token) {
        await apiRequest(`/api/admin/umkm/${id}`, {
            method: 'DELETE'
        }, token);
    },
    async createGallery (payload, token) {
        return apiRequest('/api/admin/gallery', {
            method: 'POST',
            body: JSON.stringify(payload)
        }, token);
    },
    async updateGallery (id, payload, token) {
        return apiRequest(`/api/admin/gallery/${id}`, {
            method: 'PUT',
            body: JSON.stringify(payload)
        }, token);
    },
    async deleteGallery (id, token) {
        await apiRequest(`/api/admin/gallery/${id}`, {
            method: 'DELETE'
        }, token);
    },
    async publishItem (table, id, publish, markNonPrototype, token) {
        return apiRequest('/api/admin/publish', {
            method: 'POST',
            body: JSON.stringify({
                table,
                id,
                publish,
                markNonPrototype
            })
        }, token);
    },
    async fetchAdminUsers (token) {
        return apiRequest('/api/admin/users', {
            method: 'GET'
        }, token);
    },
    async createAdminUser (payload, token) {
        return apiRequest('/api/admin/users', {
            method: 'POST',
            body: JSON.stringify(payload)
        }, token);
    },
    async updateAdminUser (id, payload, token) {
        return apiRequest(`/api/admin/users/${id}`, {
            method: 'PATCH',
            body: JSON.stringify(payload)
        }, token);
    },
    async deleteAdminUser (id, token) {
        await apiRequest(`/api/admin/users/${id}`, {
            method: 'DELETE'
        }, token);
    },
    searchInDatabase (db, query) {
        const q = query.trim().toLowerCase();
        if (!q) return [];
        const results = [];
        for (const article of db.news){
            if (article.status !== 'published') continue;
            if (article.title.toLowerCase().includes(q) || article.excerpt.toLowerCase().includes(q) || article.category.toLowerCase().includes(q)) {
                results.push({
                    id: article.id,
                    type: 'Berita',
                    title: article.title,
                    subtitle: `${article.category} · ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mediaUtils$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["formatPublishedDate"])(article.publishedTimestamp, article.publishedAt)}`,
                    route: `/berita/${article.slug}`
                });
            }
        }
        for (const pot of db.potentials){
            if (pot.title.toLowerCase().includes(q) || pot.shortDescription.toLowerCase().includes(q) || pot.category.toLowerCase().includes(q)) {
                results.push({
                    id: pot.id,
                    type: 'Potensi',
                    title: pot.title,
                    subtitle: pot.category,
                    route: '/potensi'
                });
            }
        }
        for (const spot of db.tourismSpots){
            if (spot.title.toLowerCase().includes(q) || spot.shortDescription.toLowerCase().includes(q) || spot.category.toLowerCase().includes(q)) {
                results.push({
                    id: spot.id,
                    type: 'Wisata',
                    title: spot.title,
                    subtitle: `${spot.category} · ${spot.locationLabel}`,
                    route: '/wisata'
                });
            }
        }
        for (const prod of db.umkmProducts){
            if (prod.name.toLowerCase().includes(q) || prod.shortDescription.toLowerCase().includes(q) || prod.category.toLowerCase().includes(q)) {
                results.push({
                    id: prod.id,
                    type: 'UMKM',
                    title: prod.name,
                    subtitle: `${prod.category} · ${prod.businessNamePlaceholder}`,
                    route: '/umkm'
                });
            }
        }
        for (const off of db.officials){
            if (off.position.toLowerCase().includes(q) || off.unit.toLowerCase().includes(q) || off.namePlaceholder.toLowerCase().includes(q) || off.dutiesSummary.toLowerCase().includes(q)) {
                results.push({
                    id: off.id,
                    type: 'Pemerintahan',
                    title: off.position,
                    subtitle: `${off.unit} · ${off.namePlaceholder}`,
                    route: '/pemerintahan'
                });
            }
        }
        return results.slice(0, 12);
    }
};
})]})(),"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/action-async-storage.external.js [external] (next/dist/server/app-render/action-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/action-async-storage.external.js", () => require("next/dist/server/app-render/action-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

module.exports = mod;
}),"[externals]/next/dist/server/app-render/dynamic-access-async-storage.external.js [external] (next/dist/server/app-render/dynamic-access-async-storage.external.js, cjs)",((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/dynamic-access-async-storage.external.js", () => require("next/dist/server/app-render/dynamic-access-async-storage.external.js"));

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
})];

//# sourceMappingURL=%5Broot-of-the-server%5D__00mvwujwpw4we._.js.map