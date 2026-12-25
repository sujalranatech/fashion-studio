'use client';

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { FiHeart, FiShoppingBag, FiCheck } from "react-icons/fi";
import { useCart } from "@/app/context/CartContext";
import { Product } from "@/app/constants/dummyProducts";

interface ProductCardProps {
    product: Product | {
        id: number;
        name: string;
        image: string;
        price: number;
        originalPrice?: number;
        category?: string;
        rating?: number;
        inStock?: boolean;
        sizes?: string[];
        colors?: { name: string; image?: string }[];
    };
}

export default function Productcard({ product }: ProductCardProps) {
    const router = useRouter();
    const needsOptions = !product.sizes?.length || product.sizes.length > 1 || (product.colors?.length || 0) > 1;
    const { addToCart } = useCart();
    const [isWishlisted, setIsWishlisted] = useState(false);
    const [addedToast, setAddedToast] = useState(false);

    const discount = product.originalPrice && product.originalPrice > product.price
        ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
        : null;

    const handleQuickAdd = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (product.inStock === false) return;
        if (needsOptions) { router.push(`/products/${product.id}`); return; }
        addToCart({
            productId: product.id,
            name: product.name,
            image: product.image,
            price: product.price,
            size: product.sizes?.[0] || "M",
            color: product.colors?.[0]?.name || "Standard",
            quantity: 1,
        });
        setAddedToast(true);
        setTimeout(() => setAddedToast(false), 2000);
    };

    return (
        <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-border/70 bg-card transition-all duration-500 hover:-translate-y-1.5 hover:border-accent/40 hover:shadow-xl">
            {/* Image & Overlay Area */}
            <Link href={`/products/${product.id}`} className="block relative overflow-hidden bg-surface aspect-[3/4]">
                <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                    className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-108"
                />

                {/* Subtle dark gradient overlay at top & bottom on hover */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

                {/* Badge (Top Left) */}
                <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                    {discount ? (
                        <span className="rounded-full bg-primary/95 backdrop-blur-xs px-2.5 py-1 text-[10px] font-extrabold tracking-wider text-primary-foreground shadow-xs">
                            -{discount}% OFF
                        </span>
                    ) : (
                        <span className="rounded-full bg-white/90 backdrop-blur-xs px-2.5 py-1 text-[9px] font-extrabold tracking-widest uppercase text-foreground shadow-xs">
                            FEATURED
                        </span>
                    )}
                </div>

                {/* Wishlist Button (Top Right) */}
                <button
                    type="button"
                    onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setIsWishlisted(!isWishlisted);
                    }}
                    className={`absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full transition-all duration-200 shadow-sm ${
                        isWishlisted
                            ? "bg-rose-50 text-rose-600 scale-110"
                            : "bg-white/90 text-foreground hover:bg-white hover:scale-110"
                    }`}
                    aria-label="Save to Wishlist"
                >
                    <FiHeart size={15} className={isWishlisted ? "fill-rose-600" : ""} />
                </button>

                {/* Quick Add To Bag Slide-Up Bar */}
                <div className="absolute inset-x-3 bottom-3 opacity-0 translate-y-3 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                    <button
                        type="button"
                        onClick={handleQuickAdd}
                        disabled={addedToast || product.inStock === false}
                        className="w-full flex items-center justify-center gap-2 rounded-xl bg-white/95 text-foreground py-2.5 text-xs font-bold uppercase tracking-widest shadow-md hover:bg-primary hover:text-white transition-colors duration-200 backdrop-blur-sm"
                    >
                        {addedToast ? (
                            <>
                                <FiCheck size={14} className="text-emerald-600" />
                                <span>Added to Bag</span>
                            </>
                        ) : (
                            <>
                                <FiShoppingBag size={14} />
                                <span>{product.inStock === false ? "Unavailable" : needsOptions ? "Choose options" : "Quick add"}</span>
                            </>
                        )}
                    </button>
                </div>
            </Link>

            {/* Product Meta Content */}
            <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                    {/* Category & Color Dots */}
                    <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] uppercase tracking-[0.2em] font-extrabold text-accent">
                            {product.category || "Collection"}
                        </span>
                        {/* Swatch color dots */}
                        <div className="flex items-center gap-1 opacity-70">
                            <span className="h-2 w-2 rounded-full bg-neutral-900 border border-neutral-300" />
                            <span className="h-2 w-2 rounded-full bg-[#C5A880] border border-neutral-300" />
                            <span className="h-2 w-2 rounded-full bg-[#E5E0D8] border border-neutral-300" />
                        </div>
                    </div>

                    {/* Product Name */}
                    <Link
                        href={`/products/${product.id}`}
                        className="block !no-underline hover:!no-underline group-hover:!no-underline"
                        style={{ textDecoration: "none" }}
                    >
                        <h3
                            className="line-clamp-1 text-sm font-bold text-foreground transition-colors group-hover:text-accent !no-underline hover:!no-underline"
                            style={{ textDecoration: "none" }}
                        >
                            {product.name}
                        </h3>
                    </Link>
                </div>

                {/* Pricing & Guarantee */}
                <div className="mt-3 pt-2.5 border-t border-border/60 flex items-center justify-between">
                    <div className="flex items-baseline gap-2">
                        <span className="text-base font-extrabold text-foreground">
                            ₹{product.price.toLocaleString()}
                        </span>
                        {product.originalPrice && product.originalPrice > product.price && (
                            <span className="text-xs text-muted-foreground line-through">
                                ₹{product.originalPrice.toLocaleString()}
                            </span>
                        )}
                    </div>
                    <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                        In Stock
                    </span>
                </div>
            </div>
        </div>
    );
}
