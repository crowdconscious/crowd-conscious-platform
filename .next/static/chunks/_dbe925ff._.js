(globalThis.TURBOPACK || (globalThis.TURBOPACK = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/components/shared/theme-provider.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "ThemeProvider",
    ()=>ThemeProvider
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2d$themes$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next-themes/dist/index.mjs [app-client] (ecmascript)");
"use client";
;
;
function ThemeProvider(param) {
    let { children, ...props } = param;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2d$themes$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ThemeProvider"], {
        attribute: "class",
        defaultTheme: "system",
        enableSystem: true,
        disableTransitionOnChange: true,
        ...props,
        children: children
    }, void 0, false, {
        fileName: "[project]/components/shared/theme-provider.tsx",
        lineNumber: 9,
        columnNumber: 5
    }, this);
}
_c = ThemeProvider;
var _c;
__turbopack_context__.k.register(_c, "ThemeProvider");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/lib/translations.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "translations",
    ()=>translations
]);
const translations = {
    en: {
        // Navigation
        dashboard: 'Dashboard',
        communities: 'Communities',
        map: 'Map',
        profile: 'Profile',
        settings: 'Settings',
        impact: 'Impact',
        sponsorships: 'Sponsorships',
        admin: 'Admin',
        // Settings
        theme: 'Theme',
        lightMode: 'Light Mode',
        darkMode: 'Dark Mode',
        language: 'Language',
        currency: 'Currency',
        // Core Values
        cleanAir: 'Clean Air',
        cleanWater: 'Clean Water',
        safeCities: 'Safe Cities',
        zeroWaste: 'Zero Waste',
        fairTrade: 'Fair Trade',
        sustainability: 'Sustainability',
        community: 'Community',
        innovation: 'Innovation',
        // Common
        save: 'Save',
        cancel: 'Cancel',
        loading: 'Loading...',
        error: 'Error',
        success: 'Success',
        submit: 'Submit',
        close: 'Close',
        edit: 'Edit',
        delete: 'Delete',
        confirm: 'Confirm',
        back: 'Back',
        next: 'Next',
        yes: 'Yes',
        no: 'No',
        // Dashboard
        welcomeBack: 'Welcome back',
        communityMember: 'Community Member',
        impactPoints: 'Impact Points',
        actionsParticipated: 'Actions Participated',
        communitiesJoined: 'Communities Joined',
        communitiesSponsored: 'Communities Sponsored',
        totalSponsored: 'Total Sponsored',
        communitiesSupported: 'Communities Supported',
        // Communities
        joinCommunity: 'Join Community',
        createCommunity: 'Create Community',
        members: 'Members',
        member: 'Member',
        communityName: 'Community Name',
        description: 'Description',
        location: 'Location',
        membershipType: 'Membership Type',
        coreValues: 'Core Values',
        // Actions
        createAction: 'Create Action',
        eventTitle: 'Event Title',
        eventDescription: 'Event Description',
        eventDate: 'Event Date',
        eventLocation: 'Event Location',
        participants: 'Participants',
        // Brand Portal
        brandPortal: 'Brand Portal',
        sponsorshipOpportunities: 'Sponsorship Opportunities',
        sponsorCommunity: 'Sponsor Community',
        amount: 'Amount',
        // Forms
        firstName: 'First Name',
        lastName: 'Last Name',
        email: 'Email',
        password: 'Password',
        confirmPassword: 'Confirm Password',
        // Messages
        loginSuccess: 'Successfully logged in',
        logoutSuccess: 'Successfully logged out',
        profileUpdated: 'Profile updated successfully',
        communityCreated: 'Community created successfully',
        actionCreated: 'Action created successfully',
        membershipApproved: 'Membership approved',
        membershipRejected: 'Membership rejected',
        // Errors
        invalidEmail: 'Invalid email address',
        passwordTooShort: 'Password must be at least 8 characters',
        passwordMismatch: 'Passwords do not match',
        requiredField: 'This field is required',
        networkError: 'Network error, please try again',
        // Time
        now: 'Now',
        today: 'Today',
        yesterday: 'Yesterday',
        thisWeek: 'This week',
        thisMonth: 'This month',
        // Currency labels
        usd: 'US Dollar',
        mxn: 'Mexican Peso',
        eur: 'Euro'
    },
    es: {
        // Navigation
        dashboard: 'Panel',
        communities: 'Comunidades',
        map: 'Mapa',
        profile: 'Perfil',
        settings: 'Configuración',
        impact: 'Impacto',
        sponsorships: 'Patrocinios',
        admin: 'Administrador',
        // Settings
        theme: 'Tema',
        lightMode: 'Modo Claro',
        darkMode: 'Modo Oscuro',
        language: 'Idioma',
        currency: 'Moneda',
        // Core Values
        cleanAir: 'Aire Limpio',
        cleanWater: 'Agua Limpia',
        safeCities: 'Ciudades Seguras',
        zeroWaste: 'Cero Residuos',
        fairTrade: 'Comercio Justo',
        sustainability: 'Sostenibilidad',
        community: 'Comunidad',
        innovation: 'Innovación',
        // Common
        save: 'Guardar',
        cancel: 'Cancelar',
        loading: 'Cargando...',
        error: 'Error',
        success: 'Éxito',
        submit: 'Enviar',
        close: 'Cerrar',
        edit: 'Editar',
        delete: 'Eliminar',
        confirm: 'Confirmar',
        back: 'Atrás',
        next: 'Siguiente',
        yes: 'Sí',
        no: 'No',
        // Dashboard
        welcomeBack: 'Bienvenido de vuelta',
        communityMember: 'Miembro de la Comunidad',
        impactPoints: 'Puntos de Impacto',
        actionsParticipated: 'Acciones Participadas',
        communitiesJoined: 'Comunidades Unidas',
        communitiesSponsored: 'Comunidades Patrocinadas',
        totalSponsored: 'Total Patrocinado',
        communitiesSupported: 'Comunidades Apoyadas',
        // Communities
        joinCommunity: 'Unirse a la Comunidad',
        createCommunity: 'Crear Comunidad',
        members: 'Miembros',
        member: 'Miembro',
        communityName: 'Nombre de la Comunidad',
        description: 'Descripción',
        location: 'Ubicación',
        membershipType: 'Tipo de Membresía',
        coreValues: 'Valores Fundamentales',
        // Actions
        createAction: 'Crear Acción',
        eventTitle: 'Título del Evento',
        eventDescription: 'Descripción del Evento',
        eventDate: 'Fecha del Evento',
        eventLocation: 'Ubicación del Evento',
        participants: 'Participantes',
        // Brand Portal
        brandPortal: 'Portal de Marca',
        sponsorshipOpportunities: 'Oportunidades de Patrocinio',
        sponsorCommunity: 'Patrocinar Comunidad',
        amount: 'Cantidad',
        // Forms
        firstName: 'Nombre',
        lastName: 'Apellido',
        email: 'Correo Electrónico',
        password: 'Contraseña',
        confirmPassword: 'Confirmar Contraseña',
        // Messages
        loginSuccess: 'Inicio de sesión exitoso',
        logoutSuccess: 'Cierre de sesión exitoso',
        profileUpdated: 'Perfil actualizado exitosamente',
        communityCreated: 'Comunidad creada exitosamente',
        actionCreated: 'Acción creada exitosamente',
        membershipApproved: 'Membresía aprobada',
        membershipRejected: 'Membresía rechazada',
        // Errors
        invalidEmail: 'Dirección de correo electrónico inválida',
        passwordTooShort: 'La contraseña debe tener al menos 8 caracteres',
        passwordMismatch: 'Las contraseñas no coinciden',
        requiredField: 'Este campo es obligatorio',
        networkError: 'Error de red, por favor intente de nuevo',
        // Time
        now: 'Ahora',
        today: 'Hoy',
        yesterday: 'Ayer',
        thisWeek: 'Esta semana',
        thisMonth: 'Este mes',
        // Currency labels
        usd: 'Dólar Estadounidense',
        mxn: 'Peso Mexicano',
        eur: 'Euro'
    }
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/lib/currency.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

// Currency configuration and conversion rates
__turbopack_context__.s([
    "convertCurrency",
    ()=>convertCurrency,
    "convertToUSD",
    ()=>convertToUSD,
    "currencyConfig",
    ()=>currencyConfig,
    "exchangeRates",
    ()=>exchangeRates,
    "formatCompactCurrency",
    ()=>formatCompactCurrency,
    "formatCurrency",
    ()=>formatCurrency,
    "formatCurrencyDisplay",
    ()=>formatCurrencyDisplay,
    "getCurrencyInfo",
    ()=>getCurrencyInfo
]);
const exchangeRates = {
    USD: 1,
    MXN: 17.5,
    EUR: 0.85 // 1 USD = 0.85 EUR (approximate)
};
const currencyConfig = {
    USD: {
        symbol: '$',
        locale: 'en-US',
        code: 'USD',
        name: 'US Dollar',
        flag: '🇺🇸'
    },
    MXN: {
        symbol: '$',
        locale: 'es-MX',
        code: 'MXN',
        name: 'Mexican Peso',
        flag: '🇲🇽'
    },
    EUR: {
        symbol: '€',
        locale: 'de-DE',
        code: 'EUR',
        name: 'Euro',
        flag: '🇪🇺'
    }
};
function convertCurrency(amountInUSD, targetCurrency) {
    return Math.round(amountInUSD * exchangeRates[targetCurrency]);
}
function convertToUSD(amount, fromCurrency) {
    return Math.round(amount / exchangeRates[fromCurrency]);
}
function formatCurrency(amount) {
    let currency = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : 'USD';
    const config = currencyConfig[currency];
    try {
        return new Intl.NumberFormat(config.locale, {
            style: 'currency',
            currency: config.code,
            minimumFractionDigits: 0,
            maximumFractionDigits: amount >= 1000 ? 0 : 2
        }).format(amount);
    } catch (error) {
        // Fallback formatting if Intl fails
        return "".concat(config.symbol).concat(amount.toLocaleString());
    }
}
function formatCurrencyDisplay(amountInUSD, targetCurrency, options) {
    const convertedAmount = convertCurrency(amountInUSD, targetCurrency);
    const formatted = formatCurrency(convertedAmount, targetCurrency);
    if (options === null || options === void 0 ? void 0 : options.compact) {
        return formatted;
    }
    if ((options === null || options === void 0 ? void 0 : options.showOriginal) && targetCurrency !== 'USD') {
        const originalFormatted = formatCurrency(amountInUSD, 'USD');
        return "".concat(formatted, " (").concat(originalFormatted, ")");
    }
    return formatted;
}
function getCurrencyInfo(currency) {
    return currencyConfig[currency];
}
function formatCompactCurrency(amount) {
    let currency = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : 'USD';
    const config = currencyConfig[currency];
    if (amount >= 1000000) {
        return "".concat(config.symbol).concat((amount / 1000000).toFixed(1), "M");
    } else if (amount >= 1000) {
        return "".concat(config.symbol).concat((amount / 1000).toFixed(1), "K");
    }
    return formatCurrency(amount, currency);
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/contexts/SettingsContext.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "SettingsProvider",
    ()=>SettingsProvider,
    "useSettings",
    ()=>useSettings
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$translations$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/translations.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$currency$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/currency.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature();
'use client';
;
;
;
// Simple client-side cookie utilities
function getClientCookie(name) {
    if (typeof document === 'undefined') return undefined;
    const value = "; ".concat(document.cookie);
    const parts = value.split("; ".concat(name, "="));
    if (parts.length === 2) {
        var _parts_pop;
        return (_parts_pop = parts.pop()) === null || _parts_pop === void 0 ? void 0 : _parts_pop.split(';').shift();
    }
    return undefined;
}
function setClientCookie(name, value) {
    if (typeof document === 'undefined') return;
    const maxAge = 60 * 60 * 24 * 365; // 1 year
    document.cookie = "".concat(name, "=").concat(value, "; path=/; max-age=").concat(maxAge, "; samesite=lax");
}
const SettingsContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createContext"])(undefined);
// Cookie names
const LANGUAGE_COOKIE = 'crowd-conscious-language';
const CURRENCY_COOKIE = 'crowd-conscious-currency';
function SettingsProvider(param) {
    let { children } = param;
    _s();
    const [language, setLanguageState] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])('en');
    const [currency, setCurrencyState] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])('USD');
    const [isLoaded, setIsLoaded] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    // Load settings from cookies on mount
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "SettingsProvider.useEffect": ()=>{
            if ("TURBOPACK compile-time truthy", 1) {
                // Load language from cookie
                const savedLanguage = getClientCookie(LANGUAGE_COOKIE);
                if (savedLanguage && (savedLanguage === 'en' || savedLanguage === 'es')) {
                    setLanguageState(savedLanguage);
                } else {
                    var _navigator_language;
                    // Default to browser language if available
                    const browserLang = ((_navigator_language = navigator.language) === null || _navigator_language === void 0 ? void 0 : _navigator_language.startsWith('es')) ? 'es' : 'en';
                    setLanguageState(browserLang);
                    setClientCookie(LANGUAGE_COOKIE, browserLang);
                }
                // Load currency from cookie
                const savedCurrency = getClientCookie(CURRENCY_COOKIE);
                if (savedCurrency && [
                    'USD',
                    'MXN',
                    'EUR'
                ].includes(savedCurrency)) {
                    setCurrencyState(savedCurrency);
                } else {
                    // Default currency based on language
                    const defaultCurrency = savedLanguage === 'es' ? 'MXN' : 'USD';
                    setCurrencyState(defaultCurrency);
                    setClientCookie(CURRENCY_COOKIE, defaultCurrency);
                }
                setIsLoaded(true);
            }
        }
    }["SettingsProvider.useEffect"], []);
    // Update language with cookie persistence
    const setLanguage = (newLanguage)=>{
        setLanguageState(newLanguage);
        setClientCookie(LANGUAGE_COOKIE, newLanguage);
        // Also update document language attribute
        if (typeof document !== 'undefined') {
            document.documentElement.lang = newLanguage;
        }
        console.log("🌐 Language changed to: ".concat(newLanguage));
    };
    // Update currency with cookie persistence
    const setCurrency = (newCurrency)=>{
        setCurrencyState(newCurrency);
        setClientCookie(CURRENCY_COOKIE, newCurrency);
        console.log("💰 Currency changed to: ".concat(newCurrency));
    };
    // Translation function
    const t = (key)=>{
        var _translations_language;
        const translation = (_translations_language = __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$translations$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["translations"][language]) === null || _translations_language === void 0 ? void 0 : _translations_language[key];
        if (!translation) {
            console.warn("Missing translation for key: ".concat(key, " in language: ").concat(language));
            return key;
        }
        return translation;
    };
    // Translation with parameters
    const tWithParams = (key, params)=>{
        let text = t(key);
        // Simple interpolation - replace {{param}} with value
        Object.entries(params).forEach((param)=>{
            let [param1, value] = param;
            text = text.replace(new RegExp("{{".concat(param1, "}}"), 'g'), String(value));
        });
        return text;
    };
    // Currency formatting function (for current currency)
    const formatCurrencyFn = (amount)=>{
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$currency$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatCurrency"])(amount, currency);
    };
    // Currency display function with conversion
    const formatCurrencyDisplayFn = (amountInUSD, options)=>{
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$currency$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["formatCurrencyDisplay"])(amountInUSD, currency, options);
    };
    // Convert from USD to current currency
    const convertFromUSD = (amountInUSD)=>{
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$currency$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["convertCurrency"])(amountInUSD, currency);
    };
    // Get current currency info
    const getCurrencyInfoFn = ()=>{
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$currency$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getCurrencyInfo"])(currency);
    };
    const value = {
        language,
        currency,
        isLoaded,
        setLanguage,
        setCurrency,
        t,
        tWithParams,
        formatCurrency: formatCurrencyFn,
        formatCurrencyDisplay: formatCurrencyDisplayFn,
        convertFromUSD,
        getCurrencyInfo: getCurrencyInfoFn
    };
    // Show loading state until settings are loaded
    if (!isLoaded) {
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "flex items-center justify-center min-h-screen",
            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "animate-spin rounded-full h-32 w-32 border-b-2 border-teal-600"
            }, void 0, false, {
                fileName: "[project]/contexts/SettingsContext.tsx",
                lineNumber: 177,
                columnNumber: 9
            }, this)
        }, void 0, false, {
            fileName: "[project]/contexts/SettingsContext.tsx",
            lineNumber: 176,
            columnNumber: 7
        }, this);
    }
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(SettingsContext.Provider, {
        value: value,
        children: children
    }, void 0, false, {
        fileName: "[project]/contexts/SettingsContext.tsx",
        lineNumber: 183,
        columnNumber: 5
    }, this);
}
_s(SettingsProvider, "HqFMcq2zMacbcrFfR9Q51QojIq0=");
_c = SettingsProvider;
function useSettings() {
    _s1();
    const context = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useContext"])(SettingsContext);
    if (context === undefined) {
        throw new Error('useSettings must be used within a SettingsProvider');
    }
    return context;
}
_s1(useSettings, "b9L3QQ+jgeyIrH0NfHrJ8nn7VMU=");
var _c;
__turbopack_context__.k.register(_c, "SettingsProvider");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/lib/supabase/client.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "createClient",
    ()=>createClient
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = /*#__PURE__*/ __turbopack_context__.i("[project]/node_modules/next/dist/build/polyfills/process.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$supabase$2f$ssr$2f$dist$2f$module$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/node_modules/@supabase/ssr/dist/module/index.js [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$supabase$2f$ssr$2f$dist$2f$module$2f$createBrowserClient$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@supabase/ssr/dist/module/createBrowserClient.js [app-client] (ecmascript)");
;
const createClient = ()=>{
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$supabase$2f$ssr$2f$dist$2f$module$2f$createBrowserClient$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createBrowserClient"])(("TURBOPACK compile-time value", "https://dxgkksyyrrwiuiyawuxg.supabase.co"), ("TURBOPACK compile-time value", "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR4Z2trc3l5cnJ3aXVpeWF3dXhnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDg0NzE0NjIsImV4cCI6MjA2NDA0NzQ2Mn0.L7kxT0F61s8BGGzQVkfs5xOqRq-36G8dGIVcdTDjcMc"));
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/hooks/useUserType.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useUserType",
    ()=>useUserType
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$supabase$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/supabase/client.ts [app-client] (ecmascript)");
var _s = __turbopack_context__.k.signature();
'use client';
;
;
function useUserType() {
    _s();
    const [userType, setUserType] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])('individual');
    const [loading, setLoading] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(true);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "useUserType.useEffect": ()=>{
            async function fetchUserType() {
                try {
                    const supabase = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$supabase$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createClient"])();
                    const { data: { user } } = await supabase.auth.getUser();
                    if (!user) {
                        setUserType('individual');
                        setLoading(false);
                        return;
                    }
                    // Get user profile with user_type from profiles table
                    const { data: userProfile, error } = await supabase.from('profiles').select('user_type').eq('id', user.id).single();
                    if (error) {
                        console.error('Error fetching user profile:', error);
                        setUserType('individual');
                    } else {
                        setUserType((userProfile === null || userProfile === void 0 ? void 0 : userProfile.user_type) || 'individual');
                    }
                } catch (error) {
                    console.error('Error in useUserType:', error);
                    setUserType('individual');
                } finally{
                    setLoading(false);
                }
            }
            fetchUserType();
            // Listen for auth changes
            const supabase = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$supabase$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createClient"])();
            const { data: { subscription } } = supabase.auth.onAuthStateChange({
                "useUserType.useEffect": ()=>{
                    fetchUserType();
                }
            }["useUserType.useEffect"]);
            return ({
                "useUserType.useEffect": ()=>subscription.unsubscribe()
            })["useUserType.useEffect"];
        }
    }["useUserType.useEffect"], []);
    return {
        userType,
        loading
    };
}
_s(useUserType, "nY9o4S+fdQg+oRl38Sbd0vYkHHY=");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/components/shared/client-providers.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "ClientProviders",
    ()=>ClientProviders
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
(()=>{
    const e = new Error("Cannot find module '@/components/navigation/MobileNav'");
    e.code = 'MODULE_NOT_FOUND';
    throw e;
})();
(()=>{
    const e = new Error("Cannot find module '@/components/navigation/MobileHeader'");
    e.code = 'MODULE_NOT_FOUND';
    throw e;
})();
var __TURBOPACK__imported__module__$5b$project$5d2f$hooks$2f$useUserType$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/hooks/useUserType.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
function ClientProviders(param) {
    let { children } = param;
    _s();
    const { userType, loading } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$hooks$2f$useUserType$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useUserType"])();
    if (loading) {
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "min-h-screen bg-background flex items-center justify-center",
            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "text-center",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto mb-4"
                    }, void 0, false, {
                        fileName: "[project]/components/shared/client-providers.tsx",
                        lineNumber: 18,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                        className: "text-muted-foreground",
                        children: "Loading..."
                    }, void 0, false, {
                        fileName: "[project]/components/shared/client-providers.tsx",
                        lineNumber: 19,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/shared/client-providers.tsx",
                lineNumber: 17,
                columnNumber: 9
            }, this)
        }, void 0, false, {
            fileName: "[project]/components/shared/client-providers.tsx",
            lineNumber: 16,
            columnNumber: 7
        }, this);
    }
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(MobileHeader, {}, void 0, false, {
                fileName: "[project]/components/shared/client-providers.tsx",
                lineNumber: 27,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "pb-16 md:pb-0",
                children: children
            }, void 0, false, {
                fileName: "[project]/components/shared/client-providers.tsx",
                lineNumber: 28,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(MobileNav, {
                userType: userType
            }, void 0, false, {
                fileName: "[project]/components/shared/client-providers.tsx",
                lineNumber: 31,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true);
}
_s(ClientProviders, "dvCnutRo6ZFfohCCTcyiSwQXSr8=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$hooks$2f$useUserType$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useUserType"]
    ];
});
_c = ClientProviders;
var _c;
__turbopack_context__.k.register(_c, "ClientProviders");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
]);

//# sourceMappingURL=_dbe925ff._.js.map