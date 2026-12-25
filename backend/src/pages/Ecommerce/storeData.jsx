import { useEffect, useState } from "react";
import { Button } from "reactstrap";
export async function storeRequest(path, options = {}) {
    const response = await fetch(`/api${path}`, { credentials: "same-origin", ...options });
    const payload = await response.json().catch(() => null);
    if (response.status === 401) {
        clearStoreCache();
        window.dispatchEvent(new Event("store-session-expired"));
    }
    if (!response.ok || !payload?.isOk) throw new Error(payload?.message || "The store service is unavailable. Please try again.");
    return payload;
}
const collections = new Map();
const pendingCollections = new Map();
const lifetime = 15000;
export function clearStoreCache() { collections.clear(); pendingCollections.clear(); }
export function invalidateStoreCollections() { clearStoreCache(); }
export function useDebouncedValue(value, delay = 300) {
    const [debounced, setDebounced] = useState(value);
    useEffect(() => { const timer = setTimeout(() => setDebounced(value), delay); return () => clearTimeout(timer); }, [value, delay]);
    return debounced;
}
export function useStoreCollection(path) {
    const [state, setState] = useState(() => ({ items: collections.get(path)?.data || [], meta: collections.get(path)?.meta || {}, loading: true, error: "" }));
    const [version, setVersion] = useState(0);
    useEffect(() => {
        let active = true;
        const cached = collections.get(path);
        if (cached && Date.now() - cached.loadedAt < lifetime) {
            setState({ items: cached.data, meta: cached.meta || {}, loading: false, error: "" });
            return () => { active = false; };
        }
        setState(previous => ({ ...previous, loading: true, error: "" }));
        let request = pendingCollections.get(path);
        if (!request) {
            request = storeRequest(path).then(payload => {
                if (!Array.isArray(payload.data)) throw new Error("The store service returned an invalid response.");
                if (pendingCollections.get(path) === request) collections.set(path, { ...payload, loadedAt: Date.now() });
                return payload;
            }).finally(() => { if (pendingCollections.get(path) === request) pendingCollections.delete(path); });
            pendingCollections.set(path, request);
        }
        request.then(payload => { if (active) setState({ items: payload.data, meta: payload.meta || {}, loading: false, error: "" }); })
            .catch(error => { if (active) setState(previous => ({ ...previous, loading: false, error: error.message })); });
        return () => { active = false; };
    }, [path, version]);
    const refresh = () => {
        clearStoreCache();
        setVersion(value => value + 1);
    };
    const setItems = update => {
        clearStoreCache();
        setState(previous => ({ ...previous, items: typeof update === "function" ? update(previous.items) : update }));
    };
    return { ...state, refresh, setItems };
}
export function usePagedCollection(path, filters = {}) {
    const filterKey = new URLSearchParams(filters).toString();
    const [paging, setPaging] = useState({ filterKey, page: 1, limit: 20 });
    const page = paging.filterKey === filterKey ? paging.page : 1;
    const query = new URLSearchParams(filters);
    query.set("page", String(page)); query.set("limit", String(paging.limit));
    const result = useStoreCollection(`${path}?${query}`);
    useEffect(() => {
        if (!result.loading && !result.error && result.meta.pages && page > result.meta.pages) setPaging(previous => ({ ...previous, filterKey, page: result.meta.pages }));
    }, [result.loading, result.error, result.meta.pages, page, filterKey]);
    return { ...result, page, limit: paging.limit, setPage: page => setPaging(previous => ({ ...previous, filterKey, page })), setLimit: limit => setPaging({ filterKey, page: 1, limit }) };
}
export function StorePagination({ collection }) {
    const { meta, page, limit, setPage, setLimit, loading } = collection;
    const total = meta.total || 0;
    return <nav className="d-flex flex-wrap align-items-center justify-content-between gap-3 p-3 border-top" aria-label="Table pagination">
        <span className="text-muted small" aria-live="polite">{total ? `${(page - 1) * limit + 1}–${Math.min(page * limit, total)} of ${total}` : "0 results"}</span>
        <div className="d-flex align-items-center gap-2">
            <label className="small mb-0">Rows <select className="form-select form-select-sm d-inline-block w-auto ms-1" aria-label="Rows per page" value={limit} onChange={event => setLimit(Number(event.target.value))} disabled={loading}>{[20,50,100].map(size => <option key={size} value={size}>{size}</option>)}</select></label>
            <Button size="sm" color="light" disabled={loading || page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
            <span className="small">{page} / {Math.max(1, meta.pages || 1)}</span>
            <Button size="sm" color="light" disabled={loading || page >= (meta.pages || 1)} onClick={() => setPage(page + 1)}>Next</Button>
        </div>
    </nav>;
}
export function ListSkeleton() {
    return <div className="p-4" role="status" aria-label="Loading records"><span className="visually-hidden">Loading records…</span>{[0,1,2,3,4].map(row => <div key={row} className="d-flex gap-3 mb-3" aria-hidden="true"><span className="store-skeleton" style={{ width: "12%", height: 26 }} /><span className="store-skeleton" style={{ width: "48%", height: 26 }} /><span className="store-skeleton" style={{ width: "25%", height: 26 }} /></div>)}</div>;
}
export function StoreHeading({ title, description, children }) {
    useEffect(() => { document.title = `${title} | Admin`; }, [title]);
    return <div className="d-flex flex-wrap justify-content-between gap-3 mb-4"><div><h1 className="fs-24 fw-semibold mb-2">{title}</h1><p className="text-muted mb-0">{description}</p></div>{children}</div>;
}
export function StoreState({ loading, error, retry, title, children }) {
    if (loading) return <div className="card"><ListSkeleton /></div>;
    if (error) return <div className="card card-body text-center py-4"><h3 className="fs-16">Could not load this data</h3><p role="alert">{error}</p><Button color="light" onClick={retry}>Try again</Button></div>;
    return <div className="card card-body text-center py-4"><h3 className="fs-16">{title}</h3>{children}</div>;
}
export const formatMoney = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format;
