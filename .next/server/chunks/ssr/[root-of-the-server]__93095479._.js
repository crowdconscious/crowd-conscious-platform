module.exports = [
"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[project]/lib/translations.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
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
}),
"[project]/lib/currency.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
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
function formatCurrency(amount, currency = 'USD') {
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
        return `${config.symbol}${amount.toLocaleString()}`;
    }
}
function formatCurrencyDisplay(amountInUSD, targetCurrency, options) {
    const convertedAmount = convertCurrency(amountInUSD, targetCurrency);
    const formatted = formatCurrency(convertedAmount, targetCurrency);
    if (options?.compact) {
        return formatted;
    }
    if (options?.showOriginal && targetCurrency !== 'USD') {
        const originalFormatted = formatCurrency(amountInUSD, 'USD');
        return `${formatted} (${originalFormatted})`;
    }
    return formatted;
}
function getCurrencyInfo(currency) {
    return currencyConfig[currency];
}
function formatCompactCurrency(amount, currency = 'USD') {
    const config = currencyConfig[currency];
    if (amount >= 1000000) {
        return `${config.symbol}${(amount / 1000000).toFixed(1)}M`;
    } else if (amount >= 1000) {
        return `${config.symbol}${(amount / 1000).toFixed(1)}K`;
    }
    return formatCurrency(amount, currency);
}
}),
"[project]/contexts/SettingsContext.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "SettingsProvider",
    ()=>SettingsProvider,
    "useSettings",
    ()=>useSettings
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$translations$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/translations.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$currency$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/currency.ts [app-ssr] (ecmascript)");
'use client';
;
;
;
;
// Simple client-side cookie utilities
function getClientCookie(name) {
    if (typeof document === 'undefined') return undefined;
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) {
        return parts.pop()?.split(';').shift();
    }
    return undefined;
}
function setClientCookie(name, value) {
    if (typeof document === 'undefined') return;
    const maxAge = 60 * 60 * 24 * 365; // 1 year
    document.cookie = `${name}=${value}; path=/; max-age=${maxAge}; samesite=lax`;
}
const SettingsContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["createContext"])(undefined);
// Cookie names
const LANGUAGE_COOKIE = 'crowd-conscious-language';
const CURRENCY_COOKIE = 'crowd-conscious-currency';
function SettingsProvider({ children }) {
    const [language, setLanguageState] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('en');
    const [currency, setCurrencyState] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])('USD');
    const [isLoaded, setIsLoaded] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    // Load settings from cookies on mount
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
        ;
    }, []);
    // Update language with cookie persistence
    const setLanguage = (newLanguage)=>{
        setLanguageState(newLanguage);
        setClientCookie(LANGUAGE_COOKIE, newLanguage);
        // Also update document language attribute
        if (typeof document !== 'undefined') {
            document.documentElement.lang = newLanguage;
        }
        console.log(`🌐 Language changed to: ${newLanguage}`);
    };
    // Update currency with cookie persistence
    const setCurrency = (newCurrency)=>{
        setCurrencyState(newCurrency);
        setClientCookie(CURRENCY_COOKIE, newCurrency);
        console.log(`💰 Currency changed to: ${newCurrency}`);
    };
    // Translation function
    const t = (key)=>{
        const translation = __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$translations$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["translations"][language]?.[key];
        if (!translation) {
            console.warn(`Missing translation for key: ${key} in language: ${language}`);
            return key;
        }
        return translation;
    };
    // Translation with parameters
    const tWithParams = (key, params)=>{
        let text = t(key);
        // Simple interpolation - replace {{param}} with value
        Object.entries(params).forEach(([param, value])=>{
            text = text.replace(new RegExp(`{{${param}}}`, 'g'), String(value));
        });
        return text;
    };
    // Currency formatting function (for current currency)
    const formatCurrencyFn = (amount)=>{
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$currency$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["formatCurrency"])(amount, currency);
    };
    // Currency display function with conversion
    const formatCurrencyDisplayFn = (amountInUSD, options)=>{
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$currency$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["formatCurrencyDisplay"])(amountInUSD, currency, options);
    };
    // Convert from USD to current currency
    const convertFromUSD = (amountInUSD)=>{
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$currency$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["convertCurrency"])(amountInUSD, currency);
    };
    // Get current currency info
    const getCurrencyInfoFn = ()=>{
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$currency$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getCurrencyInfo"])(currency);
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
        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "flex items-center justify-center min-h-screen",
            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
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
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(SettingsContext.Provider, {
        value: value,
        children: children
    }, void 0, false, {
        fileName: "[project]/contexts/SettingsContext.tsx",
        lineNumber: 183,
        columnNumber: 5
    }, this);
}
function useSettings() {
    const context = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useContext"])(SettingsContext);
    if (context === undefined) {
        throw new Error('useSettings must be used within a SettingsProvider');
    }
    return context;
}
}),
"[project]/node_modules/next/dist/server/route-modules/app-page/module.compiled.js [app-ssr] (ecmascript)", ((__turbopack_context__, module, exports) => {
"use strict";

if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
;
else {
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    else {
        if ("TURBOPACK compile-time truthy", 1) {
            if ("TURBOPACK compile-time truthy", 1) {
                module.exports = __turbopack_context__.r("[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)");
            } else //TURBOPACK unreachable
            ;
        } else //TURBOPACK unreachable
        ;
    }
} //# sourceMappingURL=module.compiled.js.map
}),
"[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)", ((__turbopack_context__, module, exports) => {
"use strict";

module.exports = __turbopack_context__.r("[project]/node_modules/next/dist/server/route-modules/app-page/module.compiled.js [app-ssr] (ecmascript)").vendored['react-ssr'].ReactJsxDevRuntime; //# sourceMappingURL=react-jsx-dev-runtime.js.map
}),
"[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)", ((__turbopack_context__, module, exports) => {
"use strict";

module.exports = __turbopack_context__.r("[project]/node_modules/next/dist/server/route-modules/app-page/module.compiled.js [app-ssr] (ecmascript)").vendored['react-ssr'].React; //# sourceMappingURL=react.js.map
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__93095479._.js.map