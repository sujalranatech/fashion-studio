'use client';

import { Suspense, useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { Frontendlayout } from "../components/layouts/FrontendLayout";
import Sectionheader from "../components/ui/SectionHeader";
import Productcard from "../components/products/ProductCard";
import { useCatalog, useDebounced } from "../components/products/useCatalog";
import CatalogState from "../components/products/CatalogState";
import { IoSearch, IoFilterOutline, IoClose } from "react-icons/io5";

const categories = ["All", "Jackets", "Hoodies", "Pants", "T-Shirts", "Shorts"] as const;

function ShopContent() {
    const searchParams = useSearchParams();
    const initialCategory = searchParams.get("category") || "All";
    const initialQuery = searchParams.get("q") || "";

    const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
    const [searchQuery, setSearchQuery] = useState<string>(initialQuery);
    const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc" | "rating">("featured");
    const [maxPrice, setMaxPrice] = useState<number>(8000);

    useEffect(() => {
        const cat = searchParams.get("category");
        if (cat) setSelectedCategory(cat);
        const q = searchParams.get("q");
        if (q) setSearchQuery(q);
    }, [searchParams]);

    const search = useDebounced(searchQuery);
    const catalog = useCatalog({ q: search, category: selectedCategory, sort: sortBy, maxPrice: String(maxPrice), limit: "20" });
    const filteredProducts = catalog.products;

    const resetFilters = () => {
        setSelectedCategory("All");
        setSearchQuery("");
        setSortBy("featured");
        setMaxPrice(8000);
    };

    return (
        <div className="py-6 sm:py-10">
            <Sectionheader
                eyebrow="The Curated Wardrobe"
                title="Complete Collection"
                subTitle="Discover wardrobe essentials, modern tailoring, and relaxed casuals designed for effortless everyday style."
            />

            {/* Filter & Search Bar */}
            <div className="mt-8 rounded-3xl border border-border/80 bg-card p-5 sm:p-7 shadow-xs">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    {/* Search Input */}
                    <div className="relative flex-1 max-w-md">
                        <IoSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={19} />
                        <input
                            type="text"
                            placeholder="Search by silk, wool, coat, hoodie..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full rounded-2xl border border-border bg-surface pl-11 pr-10 py-3 text-xs sm:text-sm text-foreground placeholder:text-muted-foreground focus:border-foreground focus:outline-none transition-colors"
                        />
                        {searchQuery && (
                            <button
                                onClick={() => setSearchQuery("")}
                                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                            >
                                <IoClose size={18} />
                            </button>
                        )}
                    </div>

                    {/* Controls: Price & Sort */}
                    <div className="flex flex-wrap items-center gap-5">
                        {/* Price Range */}
                        <div className="flex items-center gap-3 bg-surface px-4 py-2 rounded-2xl border border-border/60">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Price Up To:</span>
                            <span className="text-xs sm:text-sm font-extrabold text-foreground">₹{maxPrice.toLocaleString()}</span>
                            <input
                                type="range"
                                min={1000}
                                max={8000}
                                step={500}
                                value={maxPrice}
                                onChange={(e) => setMaxPrice(Number(e.target.value))}
                                className="h-1.5 w-24 sm:w-28 accent-primary cursor-pointer"
                            />
                        </div>

                        {/* Sort Dropdown */}
                        <div className="flex items-center gap-2 bg-surface px-3 py-2 rounded-2xl border border-border/60">
                            <IoFilterOutline size={16} className="text-muted-foreground" />
                            <select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value as any)}
                                className="bg-transparent text-xs font-bold uppercase tracking-wider text-foreground focus:outline-none cursor-pointer"
                            >
                                <option value="featured">Featured Edit</option>
                                <option value="price-asc">Price: Low to High</option>
                                <option value="price-desc">Price: High to Low</option>
                                <option value="rating">Highest Rated</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Category Pills */}
                <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-border/70 pt-4">
                    {categories.map((cat) => {
                        const isSelected = selectedCategory === cat;
                        return (
                            <button
                                key={cat}
                                onClick={() => setSelectedCategory(cat)}
                                className={`rounded-full px-5 py-2 text-xs font-bold uppercase tracking-wider transition-all duration-200 ${
                                    isSelected
                                        ? "bg-primary text-primary-foreground shadow-sm scale-102"
                                        : "bg-surface text-muted-foreground hover:bg-border/60 hover:text-foreground"
                                }`}
                            >
                                {cat}
                            </button>
                        );
                    })}

                    {(selectedCategory !== "All" || searchQuery || maxPrice < 8000 || sortBy !== "featured") && (
                        <button
                            onClick={resetFilters}
                            className="ml-auto text-xs font-semibold uppercase tracking-wider text-accent underline hover:text-foreground"
                        >
                            Reset filters
                        </button>
                    )}
                </div>
            </div>

            {/* Results Status */}
            <div className="mt-8 flex items-center justify-between px-1">
                <p className="text-xs uppercase font-bold tracking-widest text-muted-foreground">
                    Presenting <span className="text-foreground font-black">{catalog.total}</span> Curated Silhouettes
                </p>
                {selectedCategory !== "All" && (
                    <span className="text-[11px] uppercase font-bold tracking-widest text-accent bg-accent/10 px-2.5 py-1 rounded-full">
                        Category: {selectedCategory}
                    </span>
                )}
            </div>

            {/* Product Grid */}
            <CatalogState loading={catalog.loading} error={catalog.error} retry={catalog.retry} />
            {!catalog.loading && !catalog.error && (filteredProducts.length > 0 ? (
                <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                    {filteredProducts.map((product) => (
                        <Productcard key={product.id} product={product} />
                    ))}
                </div>
            ) : (
                <div className="my-16 rounded-3xl border border-dashed border-border p-12 text-center bg-card">
                    <h3 className="text-lg font-bold font-serif text-foreground">No Matching Silhouettes Found</h3>
                    <p className="mt-2 text-xs sm:text-sm text-muted-foreground max-w-sm mx-auto">
                        Try expanding your price range, searching for another keyword, or resetting category filters.
                    </p>
                    <button
                        onClick={resetFilters}
                        className="mt-6 rounded-2xl bg-primary px-8 py-3 text-xs font-bold uppercase tracking-widest text-primary-foreground hover:bg-primary-hover transition shadow-sm"
                    >
                        Clear All Filters
                    </button>
                </div>
            ))}
            {!catalog.loading && !catalog.error && catalog.pages > 1 && <nav aria-label="Product pages" className="mt-8 flex items-center justify-center gap-5 text-sm"><button disabled={catalog.page <= 1} onClick={() => catalog.setPage(catalog.page - 1)} className="rounded-lg border border-border px-4 py-2 disabled:opacity-40">Previous</button><span>{catalog.page} / {catalog.pages}</span><button disabled={catalog.page >= catalog.pages} onClick={() => catalog.setPage(catalog.page + 1)} className="rounded-lg border border-border px-4 py-2 disabled:opacity-40">Next</button></nav>}
        </div>
    );
}

export default function ShopPage() {
    return (
        <Frontendlayout>
            <Suspense fallback={<div className="py-24 text-center text-xs uppercase tracking-widest text-muted-foreground font-bold">Curating Collection...</div>}>
                <ShopContent />
            </Suspense>
        </Frontendlayout>
    );
}
