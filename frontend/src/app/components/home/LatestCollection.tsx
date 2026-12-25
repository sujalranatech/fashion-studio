'use client';
import Link from "next/link";
import Sectionheader from "../ui/SectionHeader";
import Productcard from "../products/ProductCard";
import CatalogState from "../products/CatalogState";
import { useCatalog } from "../products/useCatalog";
export default function Latestcollection() {
    const catalog = useCatalog({ sort: "newest", stock: "InStock", limit: "10" });
    return <section className="relative">
        <Sectionheader eyebrow="New arrivals" title="Latest Collections" subTitle="Explore the latest additions to the store." />
        <CatalogState loading={catalog.loading} error={catalog.error} retry={catalog.retry} />
        {!catalog.loading && !catalog.error && <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">{catalog.products.map(product => <Productcard key={product.id} product={product} />)}</div>}
        {!catalog.loading && !catalog.error && !catalog.products.length && <p className="py-8 text-center text-sm text-muted-foreground">New pieces will appear here when they are available.</p>}
        <div className="mt-8 text-center"><Link href="/shop" className="inline-flex rounded-xl border border-border px-6 py-3 text-sm">View all products</Link></div>
    </section>;
}
