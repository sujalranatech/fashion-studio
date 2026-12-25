'use client';
import { useEffect, useState } from 'react';
import type { Product } from '@/app/constants/dummyProducts';
export function useCatalog(filters: Record<string, string>) {
    const key = new URLSearchParams(filters).toString();
    const [paging, setPaging] = useState({ key, page: 1 });
    const page = paging.key === key ? paging.page : 1;
    const [version, setVersion] = useState(0);
    const [state, setState] = useState({ products: [] as Product[], loading: true, error: '', total: 0, pages: 0 });
    useEffect(() => {
        const controller = new AbortController();
        setState(previous => ({ ...previous, loading: true, error: '' }));
        fetch(`/api/products?${key}&page=${page}`, { signal: controller.signal }).then(async response => {
            const payload = await response.json();
            if (!response.ok || !payload.isOk) throw new Error(payload.message || 'Could not load the collection.');
            if (!controller.signal.aborted) setState({ products: payload.data, loading: false, error: '', total: payload.meta.total, pages: payload.meta.pages });
        }).catch(error => { if (!controller.signal.aborted) setState(previous => ({ ...previous, loading: false, error: error.message })); });
        return () => controller.abort();
    }, [key, page, version]);
    return { ...state, page, setPage: (page: number) => setPaging({ key, page }), retry: () => setVersion(value => value + 1) };
}
export function useDebounced(value: string) {
    const [result, setResult] = useState(value);
    useEffect(() => { const timer = setTimeout(() => setResult(value), 300); return () => clearTimeout(timer); }, [value]);
    return result;
}
