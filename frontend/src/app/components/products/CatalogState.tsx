'use client';
export default function CatalogState({ loading, error, retry }: { loading: boolean; error: string; retry: () => void }) {
    if (error) return <div role="alert" className="my-6 rounded-xl border border-border p-6 text-sm"><p>{error}</p><button className="mt-3 underline" onClick={retry}>Try again</button></div>;
    if (!loading) return null;
    return <div role="status" aria-label="Loading products" className="my-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">{[0,1,2,3,4].map(index => <div key={index} aria-hidden="true"><div className="aspect-[3/4] rounded-xl bg-surface" /><div className="mt-3 h-4 w-3/4 rounded bg-surface" /><div className="mt-2 h-4 w-1/3 rounded bg-surface" /></div>)}</div>;
}
