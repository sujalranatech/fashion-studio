import Image from "next/image";
import Link from "next/link";
import { FiArrowUpRight } from "react-icons/fi";

const categories = [
    {
        name: "Jackets & Outerwear",
        subtitle: "Heavyweight denim, truckers & shearling coats",
        image: "/images/product1.png",
        href: "/shop?category=Jackets",
        count: "14 Silhouettes",
        tag: "OUTERWEAR",
    },
    {
        name: "Hoodies & Sweats",
        subtitle: "450 GSM French Terry fleece & relaxed hoodies",
        image: "/images/product2.png",
        href: "/shop?category=Hoodies",
        count: "18 Silhouettes",
        tag: "KNITWEAR",
    },
    {
        name: "T-Shirts & Tops",
        subtitle: "240 GSM combed cotton & boxy minimalist tees",
        image: "/images/product4.png",
        href: "/shop?category=T-Shirts",
        count: "22 Silhouettes",
        tag: "TOPS",
    },
    {
        name: "Pants & Joggers",
        subtitle: "Ergonomic cargo twill & tailored ankle cuffs",
        image: "/images/product3.png",
        href: "/shop?category=Pants",
        count: "16 Silhouettes",
        tag: "BOTTOMS",
    },
];

export default function CuratedCategories() {
    return (
        <section className="relative">
            <div className="mx-auto max-w-7xl">
                {/* Section Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
                    <div>
                        <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-accent">
                            Curated Wardrobe
                        </span>
                        <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl font-serif">
                            Explore by Wardrobe Category
                        </h2>
                    </div>
                    <Link
                        href="/shop"
                        className="text-xs font-bold uppercase tracking-[0.2em] text-foreground hover:text-accent transition-colors flex items-center gap-1.5 self-start md:self-end no-underline"
                    >
                        <span>View Full Collection</span>
                        <FiArrowUpRight size={16} />
                    </Link>
                </div>

                {/* Categories Grid - 4 Columns */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {categories.map((cat, idx) => (
                        <Link
                            key={idx}
                            href={cat.href}
                            className="group relative overflow-hidden rounded-3xl bg-surface border border-border/80 shadow-xs transition-all duration-500 hover:shadow-xl hover:-translate-y-1.5 aspect-[3/4] no-underline block"
                        >
                            {/* Product Category Image */}
                            <Image
                                src={cat.image}
                                alt={cat.name}
                                fill
                                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                                className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-108"
                            />

                            {/* Dark Gradient Vignette for readable contrast */}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10 transition-opacity duration-300" />

                            {/* Top Badge (Piece Count) */}
                            <div className="absolute top-4 left-4">
                                <span className="rounded-full bg-white/90 backdrop-blur-md px-3 py-1 text-[10px] font-extrabold uppercase tracking-widest text-foreground shadow-xs">
                                    {cat.tag}
                                </span>
                            </div>

                            {/* Top Right Arrow Button */}
                            <div className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-foreground transition-all duration-300 group-hover:bg-accent group-hover:text-white group-hover:rotate-45 shadow-sm">
                                <FiArrowUpRight size={18} />
                            </div>

                            {/* Bottom Category Info */}
                            <div className="absolute bottom-5 left-5 right-5">
                                <p className="text-[11px] text-accent font-bold tracking-wider uppercase mb-1">
                                    {cat.count}
                                </p>
                                <h3 className="text-xl font-bold text-white font-serif tracking-tight leading-snug">
                                    {cat.name}
                                </h3>
                                <p className="mt-1 text-xs text-white/75 font-normal line-clamp-1">
                                    {cat.subtitle}
                                </p>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}
