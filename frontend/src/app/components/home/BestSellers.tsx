'use client';
import Link from "next/link";
import Sectionheader from "../ui/SectionHeader";
import Productcard from "../products/ProductCard";
import CatalogState from "../products/CatalogState";
import { useCatalog } from "../products/useCatalog";
export default function Bestsellers() {
    const catalog = useCatalog({ sort: "rating", stock: "InStock", limit: "5" });
    return <section className="relative">
        <Sectionheader eyebrow="From the collection" title="Featured Pieces" subTitle="A closer look at what's available in the store." />
        <CatalogState loading={catalog.loading} error={catalog.error} retry={catalog.retry} />
        {!catalog.loading && !catalog.error && <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">{catalog.products.map(product => <Productcard key={product.id} product={product} />)}</div>}
        {!catalog.loading && !catalog.error && !catalog.products.length && <p className="py-8 text-center text-sm text-muted-foreground">The collection is being updated.</p>}
        <div className="mt-8 text-center"><Link href="/shop" className="inline-flex rounded-xl border border-border px-6 py-3 text-sm">Explore the collection</Link></div>
    </section>;
}
