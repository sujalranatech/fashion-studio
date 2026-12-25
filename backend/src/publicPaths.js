// Public browser URLs. Service bindings belong to runtime server functions,
// never to this static bundle or Vite's build-time environment variables.
const adminBase = import.meta.env.BASE_URL;

export function adminAsset(path) {
    return `${adminBase}${path.replace(/^\/+/, "")}`;
}

export function adminPathname(pathname) {
    const prefix = adminBase.replace(/\/+$/, "");
    if (prefix && pathname === prefix) return "/";
    return prefix && pathname.startsWith(`${prefix}/`) ? pathname.slice(prefix.length) : pathname;
}

export function storefrontHref(path = "") {
    const standaloneDev = import.meta.env.DEV && adminBase === "/";
    const root = import.meta.env.VITE_STOREFRONT_URL || (standaloneDev ? "http://localhost:3000" : "/");
    return `${root.replace(/\/+$/, "")}/${path.replace(/^\/+/, "")}`;
}
