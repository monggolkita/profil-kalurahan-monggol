(()=>{"use strict";(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,"[project]/src/components/GoogleMapsShell.tsx [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "GoogleMapsShell",
    ()=>GoogleMapsShell,
    "isMapsQuotaError",
    ()=>isMapsQuotaError,
    "useGoogleMapsShell",
    ()=>useGoogleMapsShell
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = /*#__PURE__*/ __turbopack_context__.i("[project]/node_modules/next/dist/build/polyfills/process.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature();
'use client';
;
const GoogleMapsContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createContext"])({
    apiKey: '',
    quotaExceeded: false,
    resolvedPlaces: {},
    setResolvedPlaces: ()=>undefined
});
let isQuotaTrapInstalled = false;
function installGlobalMapsQuotaTrap() {
    if (("TURBOPACK compile-time value", "object") === 'undefined' || isQuotaTrapInstalled) return;
    isQuotaTrapInstalled = true;
    const win = window;
    const prevAuthFailure = win.gm_authFailure;
    win.gm_authFailure = ()=>{
        if (typeof prevAuthFailure === 'function') {
            try {
                prevAuthFailure();
            } catch  {
            // Abaikan error handler sebelumnya
            }
        }
        window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
    };
    const origError = console.error;
    console.error = (...args)=>{
        origError.apply(console, args);
        const msg = args.map((a)=>typeof a === 'string' ? a : a instanceof Error ? a.message : String(a)).join(' ');
        if (msg.includes('OverQuotaMapError') || msg.includes('QuotaExceededError')) {
            window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
    };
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
    _s();
    const [quotaExceeded, setQuotaExceeded] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [resolvedPlaces, setResolvedPlaces] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])({});
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "GoogleMapsShell.useEffect": ()=>{
            installGlobalMapsQuotaTrap();
            const handleQuotaExceeded = {
                "GoogleMapsShell.useEffect.handleQuotaExceeded": ()=>{
                    setQuotaExceeded(true);
                }
            }["GoogleMapsShell.useEffect.handleQuotaExceeded"];
            window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
            return ({
                "GoogleMapsShell.useEffect": ()=>{
                    window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
                }
            })["GoogleMapsShell.useEffect"];
        }
    }["GoogleMapsShell.useEffect"], []);
    const effectiveKey = apiKey || (typeof __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"] !== 'undefined' ? ("TURBOPACK compile-time value", "") || '' : '');
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(GoogleMapsContext.Provider, {
        value: {
            apiKey: effectiveKey,
            quotaExceeded,
            resolvedPlaces,
            setResolvedPlaces
        },
        children: [
            quotaExceeded && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                    children: [
                        "Google Maps Platform quota reached. If you are the app owner, visit",
                        ' ',
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("a", {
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
_s(GoogleMapsShell, "FDmGAAst1nV0IHT5uNDFBakvqDM=");
_c = GoogleMapsShell;
function useGoogleMapsShell() {
    _s1();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useContext"])(GoogleMapsContext);
}
_s1(useGoogleMapsShell, "gDsCjeeItUuvgOWf1v4qoK9RF6k=");
var _c;
__turbopack_context__.k.register(_c, "GoogleMapsShell");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/context/VillageDataContext.tsx [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "EMPTY_VILLAGE_DB",
    ()=>EMPTY_VILLAGE_DB,
    "VillageDataProvider",
    ()=>VillageDataProvider,
    "useVillageData",
    ()=>useVillageData
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/navigation.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/services/villageRepository.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature();
'use client';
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
const VillageDataContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createContext"])(null);
const VillageDataProvider = ({ children, initialPublicData, initialPublicError = null })=>{
    _s();
    const [publicData, setPublicData] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(initialPublicData || EMPTY_VILLAGE_DB);
    const [adminData, setAdminData] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(EMPTY_VILLAGE_DB);
    const [adminUsers, setAdminUsers] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])([]);
    const [loadingPublic, setLoadingPublic] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(!initialPublicData);
    const [publicError, setPublicError] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(initialPublicError);
    // Token sesi admin disimpan strictly di memori React (bukan localStorage)
    const [authToken, setAuthToken] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [authUser, setAuthUser] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [authStatus, setAuthStatus] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])({
        hasEnvPasscode: false,
        needsBootstrap: false,
        supabaseConfigured: false,
        supabaseAdminBootstrapped: null,
        cloudinaryConfigured: false
    });
    const pathname = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["usePathname"])();
    const router = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"])();
    const lastPublicFetchRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(0);
    const refreshPublic = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VillageDataProvider.useCallback[refreshPublic]": async ()=>{
            lastPublicFetchRef.current = Date.now();
            try {
                const db = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["villageRepository"].fetchPublicDatabase();
                setPublicData(db);
                setPublicError(null);
            } catch (err) {
                setPublicError(err instanceof Error ? err.message : 'Gagal memuat data portal kalurahan dari database.');
            } finally{
                setLoadingPublic(false);
            }
        }
    }["VillageDataProvider.useCallback[refreshPublic]"], []);
    const refreshAdmin = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VillageDataProvider.useCallback[refreshAdmin]": async (tokenOverride)=>{
            const activeToken = tokenOverride ?? authToken;
            if (!activeToken) return;
            const db = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["villageRepository"].fetchAdminDatabase(activeToken);
            setAdminData(db);
        }
    }["VillageDataProvider.useCallback[refreshAdmin]"], [
        authToken
    ]);
    const refreshAdminUsers = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VillageDataProvider.useCallback[refreshAdminUsers]": async (tokenOverride)=>{
            const activeToken = tokenOverride ?? authToken;
            if (!activeToken) return;
            const users = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["villageRepository"].fetchAdminUsers(activeToken);
            setAdminUsers(users);
        }
    }["VillageDataProvider.useCallback[refreshAdminUsers]"], [
        authToken
    ]);
    const refreshAuthStatus = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VillageDataProvider.useCallback[refreshAuthStatus]": async ()=>{
            try {
                const res = await fetch('/api/auth/status');
                if (res.ok) {
                    const json = await res.json();
                    setAuthStatus(json);
                }
            } catch  {
            // Abaikan jika offline sementara
            }
        }
    }["VillageDataProvider.useCallback[refreshAuthStatus]"], []);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "VillageDataProvider.useEffect": ()=>{
            void refreshPublic();
            void refreshAuthStatus();
        }
    }["VillageDataProvider.useEffect"], [
        refreshPublic,
        refreshAuthStatus
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "VillageDataProvider.useEffect": ()=>{
            if (!pathname || pathname.startsWith('/admin')) return;
            if (Date.now() - lastPublicFetchRef.current > 1500) {
                void refreshPublic();
            }
        }
    }["VillageDataProvider.useEffect"], [
        pathname,
        refreshPublic
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "VillageDataProvider.useEffect": ()=>{
            const handleFocusOrVisible = {
                "VillageDataProvider.useEffect.handleFocusOrVisible": ()=>{
                    if (document.visibilityState === 'hidden') return;
                    if (Date.now() - lastPublicFetchRef.current > 2000) {
                        void refreshPublic();
                    }
                }
            }["VillageDataProvider.useEffect.handleFocusOrVisible"];
            window.addEventListener('focus', handleFocusOrVisible);
            document.addEventListener('visibilitychange', handleFocusOrVisible);
            return ({
                "VillageDataProvider.useEffect": ()=>{
                    window.removeEventListener('focus', handleFocusOrVisible);
                    document.removeEventListener('visibilitychange', handleFocusOrVisible);
                }
            })["VillageDataProvider.useEffect"];
        }
    }["VillageDataProvider.useEffect"], [
        refreshPublic
    ]);
    const bootstrapAdmin = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VillageDataProvider.useCallback[bootstrapAdmin]": async (payload)=>{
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
        }
    }["VillageDataProvider.useCallback[bootstrapAdmin]"], [
        refreshAdmin,
        refreshAdminUsers,
        refreshAuthStatus
    ]);
    const loginAdmin = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VillageDataProvider.useCallback[loginAdmin]": async (payload)=>{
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
        }
    }["VillageDataProvider.useCallback[loginAdmin]"], [
        refreshAdmin,
        refreshAdminUsers
    ]);
    const logoutAdmin = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VillageDataProvider.useCallback[logoutAdmin]": async ()=>{
            if (authToken) {
                await fetch('/api/auth/logout', {
                    method: 'POST',
                    headers: {
                        Authorization: `Bearer ${authToken}`
                    }
                }).catch({
                    "VillageDataProvider.useCallback[logoutAdmin]": ()=>undefined
                }["VillageDataProvider.useCallback[logoutAdmin]"]);
            }
            setAuthToken(null);
            setAuthUser(null);
            setAdminUsers([]);
        }
    }["VillageDataProvider.useCallback[logoutAdmin]"], [
        authToken
    ]);
    const requireToken = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VillageDataProvider.useCallback[requireToken]": ()=>{
            if (!authToken) {
                throw new Error('Sesi admin tidak aktif. Silakan masuk kembali.');
            }
            return authToken;
        }
    }["VillageDataProvider.useCallback[requireToken]"], [
        authToken
    ]);
    const syncAll = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VillageDataProvider.useCallback[syncAll]": async ()=>{
            await Promise.all([
                refreshAdmin(),
                refreshPublic()
            ]);
            router.refresh();
        }
    }["VillageDataProvider.useCallback[syncAll]"], [
        refreshAdmin,
        refreshPublic,
        router
    ]);
    const saveProfile = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VillageDataProvider.useCallback[saveProfile]": async (profile)=>{
            await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["villageRepository"].saveProfile(profile, requireToken());
            await syncAll();
        }
    }["VillageDataProvider.useCallback[saveProfile]"], [
        requireToken,
        syncAll
    ]);
    const createOfficial = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VillageDataProvider.useCallback[createOfficial]": async (payload)=>{
            await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["villageRepository"].createOfficial(payload, requireToken());
            await syncAll();
        }
    }["VillageDataProvider.useCallback[createOfficial]"], [
        requireToken,
        syncAll
    ]);
    const updateOfficial = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VillageDataProvider.useCallback[updateOfficial]": async (id, payload)=>{
            await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["villageRepository"].updateOfficial(id, payload, requireToken());
            await syncAll();
        }
    }["VillageDataProvider.useCallback[updateOfficial]"], [
        requireToken,
        syncAll
    ]);
    const deleteOfficial = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VillageDataProvider.useCallback[deleteOfficial]": async (id)=>{
            await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["villageRepository"].deleteOfficial(id, requireToken());
            await syncAll();
        }
    }["VillageDataProvider.useCallback[deleteOfficial]"], [
        requireToken,
        syncAll
    ]);
    const saveInfographics = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VillageDataProvider.useCallback[saveInfographics]": async (data)=>{
            await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["villageRepository"].saveInfographics(data, requireToken());
            await syncAll();
        }
    }["VillageDataProvider.useCallback[saveInfographics]"], [
        requireToken,
        syncAll
    ]);
    const createPotential = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VillageDataProvider.useCallback[createPotential]": async (payload)=>{
            await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["villageRepository"].createPotential(payload, requireToken());
            await syncAll();
        }
    }["VillageDataProvider.useCallback[createPotential]"], [
        requireToken,
        syncAll
    ]);
    const updatePotential = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VillageDataProvider.useCallback[updatePotential]": async (id, payload)=>{
            await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["villageRepository"].updatePotential(id, payload, requireToken());
            await syncAll();
        }
    }["VillageDataProvider.useCallback[updatePotential]"], [
        requireToken,
        syncAll
    ]);
    const deletePotential = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VillageDataProvider.useCallback[deletePotential]": async (id)=>{
            await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["villageRepository"].deletePotential(id, requireToken());
            await syncAll();
        }
    }["VillageDataProvider.useCallback[deletePotential]"], [
        requireToken,
        syncAll
    ]);
    const createTourism = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VillageDataProvider.useCallback[createTourism]": async (payload)=>{
            await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["villageRepository"].createTourism(payload, requireToken());
            await syncAll();
        }
    }["VillageDataProvider.useCallback[createTourism]"], [
        requireToken,
        syncAll
    ]);
    const updateTourism = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VillageDataProvider.useCallback[updateTourism]": async (id, payload)=>{
            await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["villageRepository"].updateTourism(id, payload, requireToken());
            await syncAll();
        }
    }["VillageDataProvider.useCallback[updateTourism]"], [
        requireToken,
        syncAll
    ]);
    const deleteTourism = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VillageDataProvider.useCallback[deleteTourism]": async (id)=>{
            await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["villageRepository"].deleteTourism(id, requireToken());
            await syncAll();
        }
    }["VillageDataProvider.useCallback[deleteTourism]"], [
        requireToken,
        syncAll
    ]);
    const createNews = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VillageDataProvider.useCallback[createNews]": async (payload)=>{
            await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["villageRepository"].createNews(payload, requireToken());
            await syncAll();
        }
    }["VillageDataProvider.useCallback[createNews]"], [
        requireToken,
        syncAll
    ]);
    const updateNews = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VillageDataProvider.useCallback[updateNews]": async (id, payload)=>{
            await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["villageRepository"].updateNews(id, payload, requireToken());
            await syncAll();
        }
    }["VillageDataProvider.useCallback[updateNews]"], [
        requireToken,
        syncAll
    ]);
    const deleteNews = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VillageDataProvider.useCallback[deleteNews]": async (id)=>{
            await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["villageRepository"].deleteNews(id, requireToken());
            await syncAll();
        }
    }["VillageDataProvider.useCallback[deleteNews]"], [
        requireToken,
        syncAll
    ]);
    const createUmkm = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VillageDataProvider.useCallback[createUmkm]": async (payload)=>{
            await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["villageRepository"].createUmkm(payload, requireToken());
            await syncAll();
        }
    }["VillageDataProvider.useCallback[createUmkm]"], [
        requireToken,
        syncAll
    ]);
    const updateUmkm = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VillageDataProvider.useCallback[updateUmkm]": async (id, payload)=>{
            await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["villageRepository"].updateUmkm(id, payload, requireToken());
            await syncAll();
        }
    }["VillageDataProvider.useCallback[updateUmkm]"], [
        requireToken,
        syncAll
    ]);
    const deleteUmkm = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VillageDataProvider.useCallback[deleteUmkm]": async (id)=>{
            await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["villageRepository"].deleteUmkm(id, requireToken());
            await syncAll();
        }
    }["VillageDataProvider.useCallback[deleteUmkm]"], [
        requireToken,
        syncAll
    ]);
    const createGallery = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VillageDataProvider.useCallback[createGallery]": async (payload)=>{
            await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["villageRepository"].createGallery(payload, requireToken());
            await syncAll();
        }
    }["VillageDataProvider.useCallback[createGallery]"], [
        requireToken,
        syncAll
    ]);
    const updateGallery = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VillageDataProvider.useCallback[updateGallery]": async (id, payload)=>{
            await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["villageRepository"].updateGallery(id, payload, requireToken());
            await syncAll();
        }
    }["VillageDataProvider.useCallback[updateGallery]"], [
        requireToken,
        syncAll
    ]);
    const deleteGallery = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VillageDataProvider.useCallback[deleteGallery]": async (id)=>{
            await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["villageRepository"].deleteGallery(id, requireToken());
            await syncAll();
        }
    }["VillageDataProvider.useCallback[deleteGallery]"], [
        requireToken,
        syncAll
    ]);
    const publishContent = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VillageDataProvider.useCallback[publishContent]": async (table, id, publish, markNonPrototype = false)=>{
            await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["villageRepository"].publishItem(table, id, publish, markNonPrototype, requireToken());
            await syncAll();
        }
    }["VillageDataProvider.useCallback[publishContent]"], [
        requireToken,
        syncAll
    ]);
    const createAdminUserAccount = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VillageDataProvider.useCallback[createAdminUserAccount]": async (payload)=>{
            await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["villageRepository"].createAdminUser(payload, requireToken());
            await refreshAdminUsers();
        }
    }["VillageDataProvider.useCallback[createAdminUserAccount]"], [
        refreshAdminUsers,
        requireToken
    ]);
    const updateAdminUserAccount = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VillageDataProvider.useCallback[updateAdminUserAccount]": async (id, payload)=>{
            const updated = await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["villageRepository"].updateAdminUser(id, payload, requireToken());
            if (authUser && updated.id === authUser.id) {
                setAuthUser(updated);
            }
            await refreshAdminUsers();
        }
    }["VillageDataProvider.useCallback[updateAdminUserAccount]"], [
        authUser,
        refreshAdminUsers,
        requireToken
    ]);
    const deleteAdminUserAccount = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "VillageDataProvider.useCallback[deleteAdminUserAccount]": async (id)=>{
            await __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$services$2f$villageRepository$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["villageRepository"].deleteAdminUser(id, requireToken());
            await refreshAdminUsers();
        }
    }["VillageDataProvider.useCallback[deleteAdminUserAccount]"], [
        refreshAdminUsers,
        requireToken
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(VillageDataContext.Provider, {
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
        lineNumber: 520,
        columnNumber: 5
    }, ("TURBOPACK compile-time value", void 0));
};
_s(VillageDataProvider, "dH9JHUJbl4vsBcUACE2HpHRpscg=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["usePathname"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"]
    ];
});
_c = VillageDataProvider;
function useVillageData() {
    _s1();
    const ctx = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useContext"])(VillageDataContext);
    if (!ctx) {
        throw new Error('useVillageData harus digunakan di dalam VillageDataProvider.');
    }
    return ctx;
}
_s1(useVillageData, "/dMy7t63NXD4eYACoT93CePwGrg=");
var _c;
__turbopack_context__.k.register(_c, "VillageDataProvider");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/lib/mediaUtils.ts [app-client] (ecmascript)",((__turbopack_context__) => {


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
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/lib/supabaseClient.ts [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "isSupabaseConfigured",
    ()=>isSupabaseConfigured,
    "supabase",
    ()=>supabase
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = /*#__PURE__*/ __turbopack_context__.i("[project]/node_modules/next/dist/build/polyfills/process.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$supabase$2f$supabase$2d$js$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/@supabase/supabase-js/dist/index.mjs [app-client] (ecmascript) <locals>");
;
const supabaseUrl = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].env.NEXT_PUBLIC_SUPABASE_URL?.trim();
const supabaseAnonKey = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);
const supabase = isSupabaseConfigured ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$supabase$2f$supabase$2d$js$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__["createClient"])(supabaseUrl, supabaseAnonKey, {
    auth: {
        persistSession: false,
        autoRefreshToken: false
    },
    global: {
        fetch: (input, init)=>fetch(input, {
                ...init,
                cache: 'no-store'
            })
    }
}) : null;
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),"[project]/src/services/villageRepository.ts [app-client] (ecmascript)",((__turbopack_context__) => {


__turbopack_context__.s([
    "villageRepository",
    ()=>villageRepository
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$supabaseClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/supabaseClient.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mediaUtils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/src/lib/mediaUtils.ts [app-client] (ecmascript)");
;
;
function buildMinimalPublicProfile() {
    return {
        id: 'kalurahan-monggol',
        name: 'Kalurahan Monggol',
        kapanewon: 'Kapanewon Saptosari',
        kabupaten: 'Kabupaten Gunungkidul',
        provinsi: 'Daerah Istimewa Yogyakarta',
        tagline: 'Portal Informasi Resmi Kalurahan Monggol',
        shortDescription: 'Profil resmi Kalurahan Monggol sedang disiapkan oleh pengelola kalurahan melalui dashboard administrasi.',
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
    };
}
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
        if (__TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$supabaseClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isSupabaseConfigured"] && __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$supabaseClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["supabase"]) {
            const [profileRes, officialsRes, statsRes, demoRes, padukuhanRes, potentialsRes, tourismRes, newsRes, umkmRes, galleryRes] = await Promise.all([
                __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$supabaseClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["supabase"].from('public_village_profile').select('*').limit(1).maybeSingle(),
                __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$supabaseClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["supabase"].from('public_officials').select('*').order('display_order', {
                    ascending: true
                }),
                __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$supabaseClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["supabase"].from('public_infographics_summary').select('*').order('display_order', {
                    ascending: true
                }),
                __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$supabaseClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["supabase"].from('public_demographics').select('*').order('display_order', {
                    ascending: true
                }),
                __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$supabaseClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["supabase"].from('public_padukuhan').select('*').order('display_order', {
                    ascending: true
                }),
                __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$supabaseClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["supabase"].from('public_potentials').select('*').order('published_timestamp', {
                    ascending: false
                }),
                __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$supabaseClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["supabase"].from('public_tourism_spots').select('*').order('published_timestamp', {
                    ascending: false
                }),
                __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$supabaseClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["supabase"].from('public_news_articles').select('*').order('published_timestamp', {
                    ascending: false
                }),
                __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$supabaseClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["supabase"].from('public_umkm_products').select('*').order('published_timestamp', {
                    ascending: false
                }),
                __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$supabaseClient$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["supabase"].from('public_gallery_photos').select('*').order('published_timestamp', {
                    ascending: false
                })
            ]);
            const queryError = profileRes.error || officialsRes.error || statsRes.error || demoRes.error || padukuhanRes.error || potentialsRes.error || tourismRes.error || newsRes.error || umkmRes.error || galleryRes.error;
            if (queryError) {
                const msg = (queryError.message || '').toLowerCase();
                if (queryError.code === 'PGRST205' || queryError.code === '42P01' || msg.includes('schema cache') || msg.includes('does not exist')) {
                    return {
                        profile: buildMinimalPublicProfile(),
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
                }
                throw new Error('Gagal memuat data portal dari database Supabase.');
            }
            const p = profileRes.data;
            const demos = (demoRes.data || []).map((d)=>({
                    category: String(d.category),
                    label: String(d.label),
                    count: Number(d.count ?? 0),
                    percentage: Number(d.percentage ?? 0)
                }));
            return {
                profile: p ? {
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
                    historyParagraphs: Array.isArray(p.history_paragraphs) ? p.history_paragraphs : [],
                    vision: String(p.vision || ''),
                    missions: Array.isArray(p.missions) ? p.missions : [],
                    boundaries: Array.isArray(p.boundaries) ? p.boundaries : [],
                    officeAddressPlaceholder: String(p.office_address || ''),
                    serviceHoursPlaceholder: String(p.service_hours || ''),
                    contactPlaceholder: {
                        phone: String(p.contact_phone || ''),
                        email: String(p.contact_email || ''),
                        website: String(p.contact_website || '')
                    },
                    lurahWelcome: {
                        namePlaceholder: String(p.lurah_name || 'Lurah Monggol'),
                        position: String(p.lurah_position || 'Lurah Monggol'),
                        message: String(p.lurah_message || ''),
                        extendedMessage: Array.isArray(p.lurah_extended_message) ? p.lurah_extended_message : [],
                        photo: {
                            url: p.lurah_photo_url || undefined,
                            assetKey: p.lurah_photo_url ? undefined : 'lurahPortrait',
                            alt: `Foto ${p.lurah_name || 'Lurah Monggol'}`
                        }
                    },
                    isPublished: true
                } : buildMinimalPublicProfile(),
                officials: (officialsRes.data || []).map((o)=>({
                        id: String(o.id),
                        namePlaceholder: String(o.full_name || ''),
                        position: String(o.position || ''),
                        tier: o.tier,
                        unit: String(o.unit || ''),
                        dutiesSummary: String(o.duties_summary || ''),
                        initials: String(o.initials || 'PK'),
                        displayOrder: Number(o.display_order ?? 0),
                        photo: o.photo_url ? {
                            url: String(o.photo_url),
                            alt: String(o.full_name)
                        } : undefined,
                        status: 'published',
                        isPrototype: false
                    })),
                infographics: {
                    summaryStats: (statsRes.data || []).map((s)=>({
                            id: String(s.id),
                            label: String(s.label),
                            value: String(s.value),
                            unit: String(s.unit || ''),
                            note: String(s.note || '')
                        })),
                    ageDistribution: demos.filter((d)=>d.category === 'age').map(({ label, count, percentage })=>({
                            label,
                            count,
                            percentage
                        })),
                    livelihoodDistribution: demos.filter((d)=>d.category === 'livelihood').map(({ label, count, percentage })=>({
                            label,
                            count,
                            percentage
                        })),
                    educationDistribution: demos.filter((d)=>d.category === 'education').map(({ label, count, percentage })=>({
                            label,
                            count,
                            percentage
                        })),
                    padukuhanList: (padukuhanRes.data || []).map((pad)=>({
                            id: String(pad.id),
                            slug: pad.slug ? String(pad.slug) : undefined,
                            namePlaceholder: String(pad.name),
                            householdsEstimate: Number(pad.households_estimate ?? 0),
                            populationEstimate: Number(pad.population_estimate ?? 0),
                            mainFocus: String(pad.main_focus || '')
                        }))
                },
                potentials: (potentialsRes.data || []).map((pot)=>({
                        id: String(pot.id),
                        slug: String(pot.slug),
                        category: pot.category,
                        title: String(pot.title),
                        shortDescription: String(pot.short_description || ''),
                        fullDescription: String(pot.full_description || ''),
                        highlights: Array.isArray(pot.highlights) ? pot.highlights : [],
                        locationNote: String(pot.location_note || ''),
                        image: {
                            url: pot.image_url ? String(pot.image_url) : undefined,
                            alt: String(pot.image_alt || pot.title)
                        },
                        status: 'published',
                        publishedTimestamp: pot.published_timestamp ? String(pot.published_timestamp) : undefined,
                        isPrototype: false
                    })),
                tourismSpots: (tourismRes.data || []).map((t)=>({
                        id: String(t.id),
                        slug: String(t.slug),
                        category: t.category,
                        title: String(t.title),
                        locationLabel: String(t.location_label || ''),
                        mapsUrl: t.maps_url ? String(t.maps_url) : undefined,
                        shortDescription: String(t.short_description || ''),
                        editorialNarrative: String(t.editorial_narrative || ''),
                        highlights: Array.isArray(t.highlights) ? t.highlights : [],
                        bestVisitTime: String(t.best_visit_time || ''),
                        image: {
                            url: t.image_url ? String(t.image_url) : undefined,
                            alt: String(t.image_alt || t.title)
                        },
                        status: 'published',
                        publishedTimestamp: t.published_timestamp ? String(t.published_timestamp) : undefined,
                        isPrototype: false
                    })),
                news: (newsRes.data || []).map((n)=>({
                        id: String(n.id),
                        slug: String(n.slug),
                        kind: n.kind,
                        title: String(n.title),
                        category: n.category,
                        publishedAt: String(n.published_at || ''),
                        publishedTimestamp: n.published_timestamp ? String(n.published_timestamp) : undefined,
                        readTime: String(n.read_time || '3 menit baca'),
                        authorPlaceholder: String(n.author_name || 'Admin Kalurahan'),
                        excerpt: String(n.excerpt || ''),
                        content: Array.isArray(n.content) ? n.content : [],
                        status: 'published',
                        featured: Boolean(n.featured),
                        image: {
                            url: n.image_url ? String(n.image_url) : undefined,
                            alt: String(n.image_alt || n.title),
                            caption: n.image_caption ? String(n.image_caption) : undefined
                        },
                        isPrototype: false
                    })),
                umkmProducts: (umkmRes.data || []).map((u)=>({
                        id: String(u.id),
                        slug: u.slug ? String(u.slug) : undefined,
                        name: String(u.name),
                        businessNamePlaceholder: String(u.business_name),
                        category: u.category,
                        shortDescription: String(u.short_description || ''),
                        story: String(u.story || ''),
                        availabilityNote: String(u.availability_note || ''),
                        contactInfo: u.contact_info ? String(u.contact_info) : undefined,
                        locationAddress: u.location_address ? String(u.location_address) : undefined,
                        padukuhanId: u.padukuhan_id ? String(u.padukuhan_id) : undefined,
                        image: {
                            url: u.image_url ? String(u.image_url) : undefined,
                            alt: String(u.image_alt || u.name)
                        },
                        status: 'published',
                        publishedTimestamp: u.published_timestamp ? String(u.published_timestamp) : undefined,
                        isPrototype: false
                    })),
                galleryPhotos: (galleryRes.data || []).map((g)=>({
                        id: String(g.id),
                        slug: g.slug ? String(g.slug) : undefined,
                        title: String(g.title),
                        category: g.category,
                        dateLabel: String(g.date_label || ''),
                        caption: String(g.caption || ''),
                        photographerPlaceholder: String(g.photographer || 'Admin Kalurahan'),
                        aspect: g.aspect || 'wide',
                        image: {
                            url: g.image_url ? String(g.image_url) : undefined,
                            alt: String(g.image_alt || g.title)
                        },
                        status: 'published',
                        publishedTimestamp: g.published_timestamp ? String(g.published_timestamp) : undefined,
                        isPrototype: false
                    }))
            };
        }
        return apiRequest('/api/village/public');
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
                    subtitle: `${article.category} · ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$src$2f$lib$2f$mediaUtils$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatPublishedDate"])(article.publishedTimestamp, article.publishedAt)}`,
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
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
})]);})()

//# sourceMappingURL=src_03r-94i0t5u-c._.js.map