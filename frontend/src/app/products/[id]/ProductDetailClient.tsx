'use client';

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Productcard from "@/app/components/products/ProductCard";
import { useCatalog } from "@/app/components/products/useCatalog";
import { Product } from "@/app/constants/dummyProducts";
import { FaStar, FaRegStar, FaCheck } from "react-icons/fa";
import { FiTruck, FiRefreshCw, FiShield, FiHeart, FiShare2, FiCheck } from "react-icons/fi";
import { IoBagOutline } from "react-icons/io5";
import { useCart } from "@/app/context/CartContext";

interface ProductDetailClientProps {
    product: Product;
}

export default function ProductDetailClient({ product }: ProductDetailClientProps) {
    const router = useRouter();
    const [selectedImage, setSelectedImage] = useState<string>(product.image);
    const [selectedSize, setSelectedSize] = useState<string>(product.sizes?.[0] || "M");
    const [selectedColor, setSelectedColor] = useState<number>(0);
    const [quantity, setQuantity] = useState<number>(1);
    const [activeTab, setActiveTab] = useState<"details" | "features" | "reviews">("details");
    const [addedToast, setAddedToast] = useState<boolean>(false);
    const [isWishlisted, setIsWishlisted] = useState<boolean>(false);
    const [wishlistToast, setWishlistToast] = useState<string>("");
    const [pincode, setPincode] = useState<string>("");
    const [pincodeMessage, setPincodeMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

    const handleCheckPincode = (e: React.FormEvent) => {
        e.preventDefault();
        const cleaned = pincode.trim();
        if (/^[1-9][0-9]{5}$/.test(cleaned)) {
            setPincodeMessage({
                type: "success",
                text: `PIN code ${cleaned} has a valid format. Delivery estimates and available payment options are shown at checkout.`
            });
        } else {
            setPincodeMessage({
                type: "error",
                text: "Kindly enter a valid 6-digit Indian PIN Code (e.g. 560038, 400001)."
            });
        }
    };

    const currentImage = selectedImage || product.image;
    const galleryImages = product.gallery && product.gallery.length > 0 ? product.gallery : [product.image];
    const related = useCatalog({ category: product.category, stock: "InStock", limit: "6" });
    const relatedProducts = related.products.filter(p => p.id !== product.id).slice(0,5);

    const { addToCart } = useCart();

    // Check wishlist state on mount
    useEffect(() => {
        try {
            const saved = localStorage.getItem("fashion_wishlist");
            if (saved) {
                const list = JSON.parse(saved);
                if (Array.isArray(list) && list.includes(product.id)) {
                    setIsWishlisted(true);
                }
            }
        } catch {
            // ignore
        }
    }, [product.id]);

    // Handle Wishlist Toggle
    const handleToggleWishlist = () => {
        const nextState = !isWishlisted;
        setIsWishlisted(nextState);

        try {
            const saved = localStorage.getItem("fashion_wishlist");
            let list: number[] = saved ? JSON.parse(saved) : [];
            if (!Array.isArray(list)) list = [];

            if (nextState) {
                if (!list.includes(product.id)) list.push(product.id);
                setWishlistToast(`Added "${product.name}" to your Wishlist`);
            } else {
                list = list.filter((id) => id !== product.id);
                setWishlistToast(`Removed from your Wishlist`);
            }
            localStorage.setItem("fashion_wishlist", JSON.stringify(list));
            setTimeout(() => setWishlistToast(""), 3000);
        } catch {
            // ignore
        }
    };

    // Color change handler - instantly updates image to matching color
    const handleColorChange = (idx: number) => {
        setSelectedColor(idx);
        const colorItem = product.colors?.[idx];
        if (colorItem && colorItem.image) {
            setSelectedImage(colorItem.image);
        }
    };

    // Thumbnail click handler - also syncs color if thumbnail matches a color image
    const handleThumbnailClick = (img: string) => {
        setSelectedImage(img);
        if (product.colors) {
            const matchingColorIndex = product.colors.findIndex((c) => c.image === img);
            if (matchingColorIndex !== -1) {
                setSelectedColor(matchingColorIndex);
            }
        }
    };

    const activeColorImage = product.colors?.[selectedColor]?.image || currentImage;

    const handleAddToCart = () => {
        if (!product.inStock || quantity > (product.stockCount ?? 99)) return;
        addToCart({
            productId: product.id,
            name: product.name,
            image: activeColorImage,
            price: product.price,
            size: selectedSize,
            color: product.colors?.[selectedColor]?.name || "Standard",
            quantity,
        });
        setAddedToast(true);
        setTimeout(() => setAddedToast(false), 3000);
    };

    const handleBuyNow = () => {
        if (!product.inStock || quantity > (product.stockCount ?? 99)) return;
        addToCart({
            productId: product.id,
            name: product.name,
            image: activeColorImage,
            price: product.price,
            size: selectedSize,
            color: product.colors?.[selectedColor]?.name || "Standard",
            quantity,
        });
        router.push("/checkout");
    };

    const discount = product.originalPrice && product.originalPrice > product.price
        ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
        : null;

    return (
        <div className="py-6 sm:py-10">
            {/* Breadcrumbs */}
            <nav className="flex items-center gap-2 text-xs text-muted-foreground">
                <Link href="/" className="hover:text-foreground no-underline">Home</Link>
                <span>/</span>
                <Link href="/shop" className="hover:text-foreground no-underline">Collection</Link>
                <span>/</span>
                <Link href={`/shop?category=${product.category}`} className="hover:text-foreground no-underline">
                    {product.category}
                </Link>
                <span>/</span>
                <span className="truncate text-foreground font-semibold">{product.name}</span>
            </nav>

            {/* Main Product Layout */}
            <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-14">
                {/* Left: Gallery */}
                <div className="flex flex-col-reverse gap-4 md:flex-row">
                    {/* Thumbnails */}
                    <div className="flex md:flex-col gap-3 overflow-x-auto md:w-24">
                        {galleryImages.map((img, idx) => (
                            <button
                                key={idx}
                                onClick={() => handleThumbnailClick(img)}
                                className={`relative aspect-square w-20 flex-shrink-0 overflow-hidden rounded-2xl border-2 transition-all ${
                                    currentImage === img
                                        ? "border-primary shadow-sm scale-102"
                                        : "border-border/80 hover:border-foreground/50 opacity-80 hover:opacity-100"
                                }`}
                            >
                                <Image
                                    src={img}
                                    alt={`${product.name} view ${idx + 1}`}
                                    fill
                                    className="object-cover"
                                />
                            </button>
                        ))}
                    </div>

                    {/* Main Featured Image */}
                    <div className="relative aspect-[3/4] flex-1 overflow-hidden rounded-3xl border border-border/80 bg-surface shadow-xs">
                        <Image
                            src={currentImage}
                            alt={product.name}
                            fill
                            priority
                            className="object-cover transition-transform duration-500 hover:scale-105"
                        />
                        {discount && (
                            <span className="absolute top-4 left-4 rounded-full bg-primary/95 backdrop-blur-xs px-3.5 py-1.5 text-xs font-extrabold text-primary-foreground shadow-sm">
                                -{discount}% OFF
                            </span>
                        )}

                        {/* Floating Active Color Label */}
                        {product.colors && product.colors[selectedColor] && (
                            <div className="absolute bottom-4 left-4 rounded-full bg-white/90 backdrop-blur-md px-3.5 py-1 text-[11px] font-bold text-foreground shadow-xs">
                                Colour: {product.colors[selectedColor].name}
                            </div>
                        )}
                    </div>
                </div>

                {/* Right: Details & Buying options */}
                <div className="flex flex-col">
                    <div className="flex items-center justify-between">
                        <span className="text-xs uppercase tracking-[0.25em] font-extrabold text-accent">
                            {product.category}
                        </span>
                        <span className="text-xs text-muted-foreground font-mono">
                            SKU: FSN-{product.id}
                        </span>
                    </div>

                    <h1 className="mt-2 text-3xl font-extrabold text-foreground sm:text-4xl font-serif">
                        {product.name}
                    </h1>

                    {/* Rating & Reviews */}
                    <div className="mt-3 flex items-center gap-3">
                        <div className="flex items-center text-amber-500">
                            {[...Array(5)].map((_, i) => (
                                i < Math.floor(product.rating)
                                    ? <FaStar key={i} size={15} />
                                    : <FaRegStar key={i} size={15} />
                            ))}
                        </div>
                        <span className="text-sm font-bold text-foreground">{product.rating}</span>
                        <span className="text-muted-foreground text-sm">·</span>
                        <span className="text-xs text-muted-foreground font-medium">
                            {product.reviewsCount} verified reviews
                        </span>
                    </div>

                    {/* Price with Indian GST notation */}
                    <div className="mt-5 flex flex-wrap items-baseline gap-3">
                        <span className="text-3xl font-black text-foreground">
                            ₹{product.price.toLocaleString("en-IN")}
                        </span>
                        {product.originalPrice && product.originalPrice > product.price && (
                            <span className="text-lg text-muted-foreground line-through">
                                ₹{product.originalPrice.toLocaleString("en-IN")}
                            </span>
                        )}
                        <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-800">
                            In Stock · Ready to Dispatch
                        </span>
                        <span className="text-xs text-muted-foreground">
                            (Inclusive of all taxes)
                        </span>
                    </div>

                    <p className="mt-4 text-xs sm:text-sm leading-relaxed text-muted-foreground">
                        {product.description}
                    </p>

                    <div className="my-6 border-t border-border/80" />

                    {/* Interactive Colours - With Dynamic Image Switching */}
                    {product.colors && product.colors.length > 0 && (
                        <div>
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                    Selected Colour: <strong className="text-foreground">{product.colors[selectedColor]?.name}</strong>
                                </span>
                                <span className="text-[11px] text-accent font-semibold">
                                    Click colour to preview
                                </span>
                            </div>

                            <div className="mt-3 flex items-center gap-3">
                                {product.colors.map((c, idx) => (
                                    <button
                                        key={idx}
                                        type="button"
                                        onClick={() => handleColorChange(idx)}
                                        className={`group relative h-10 w-10 rounded-full border-2 transition-all duration-200 ${
                                            selectedColor === idx
                                                ? "border-primary ring-2 ring-primary/40 scale-110 shadow-sm"
                                                : "border-border hover:border-foreground/60 hover:scale-105"
                                        } ${c.class}`}
                                        title={`${c.name} - Click to switch colour & image`}
                                    >
                                        {selectedColor === idx && (
                                            <FaCheck className="absolute inset-0 m-auto text-white text-xs drop-shadow-md" />
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Sizes */}
                    {product.sizes && product.sizes.length > 0 && (
                        <div className="mt-6">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                    Select Size: <strong className="text-foreground">{selectedSize}</strong>
                                </span>
                                <Link href="/size-guide" className="text-xs font-semibold text-accent hover:text-foreground underline">Size Guide</Link>
                            </div>
                            <div className="mt-2.5 flex flex-wrap gap-2.5">
                                {product.sizes.map((size) => (
                                    <button
                                        key={size}
                                        type="button"
                                        onClick={() => setSelectedSize(size)}
                                        className={`flex h-11 min-w-14 items-center justify-center rounded-xl border text-xs font-bold uppercase tracking-wider transition-all ${
                                            selectedSize === size
                                                ? "border-primary bg-primary text-primary-foreground shadow-xs scale-102"
                                                : "border-border bg-card text-foreground hover:bg-surface"
                                        }`}
                                    >
                                        {size}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Quantity & Action Buttons */}
                    <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                        {/* Quantity Counter */}
                        <div className="flex h-12 w-32 items-center justify-between rounded-xl border border-border bg-surface px-3 flex-shrink-0">
                            <button
                                type="button"
                                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                                className="text-lg font-bold text-muted-foreground hover:text-foreground"
                            >
                                −
                            </button>
                            <span className="font-bold text-foreground text-sm">{quantity}</span>
                            <button
                                type="button"
                                onClick={() => setQuantity((q) => q + 1)}
                                className="text-lg font-bold text-muted-foreground hover:text-foreground"
                            >
                                +
                            </button>
                        </div>

                        {/* Add to Cart */}
                        <button
                            type="button"
                            disabled={!product.inStock || product.stockCount === 0} onClick={handleAddToCart}
                            className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-6 text-xs font-bold uppercase tracking-widest text-primary-foreground shadow-xs transition hover:bg-primary-hover hover:-translate-y-0.5"
                        >
                            <IoBagOutline size={18} />
                            <span>{product.inStock ? "Add to Bag" : "Unavailable"}</span>
                        </button>

                        {/* Buy Now */}
                        <button
                            type="button"
                            disabled={!product.inStock || product.stockCount === 0} onClick={handleBuyNow}
                            className="flex h-12 flex-1 items-center justify-center rounded-xl border border-border bg-card px-6 text-xs font-bold uppercase tracking-widest text-foreground transition hover:bg-surface hover:border-foreground"
                        >
                            Buy Now
                        </button>

                        {/* Wishlist Button - Fully Functional */}
                        <button
                            type="button"
                            onClick={handleToggleWishlist}
                            aria-label={isWishlisted ? "Remove from wishlist" : "Save to wishlist"}
                            title={isWishlisted ? "Remove from wishlist" : "Save to wishlist"}
                            className={`flex h-12 w-12 items-center justify-center rounded-xl border transition-all duration-300 flex-shrink-0 ${
                                isWishlisted
                                    ? "border-rose-300 bg-rose-50 text-rose-600 shadow-xs scale-105"
                                    : "border-border bg-card text-muted-foreground hover:text-foreground hover:bg-surface hover:border-foreground"
                            }`}
                        >
                            <FiHeart size={20} className={isWishlisted ? "fill-rose-600 text-rose-600" : ""} />
                        </button>
                    </div>

                    {/* Toast: Added to Cart */}
                    {addedToast && (
                        <div className="mt-4 flex items-center justify-between rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-3.5 text-xs font-bold text-emerald-800 animate-in fade-in slide-in-from-top-1 duration-200">
                            <span className="flex items-center gap-2">
                                <FiCheck size={16} className="text-emerald-600" />
                                <span>Added {quantity}x &ldquo;{product.name}&rdquo; ({selectedSize} · {product.colors?.[selectedColor]?.name}) to your bag.</span>
                            </span>
                            <Link href="/cart" className="font-extrabold uppercase tracking-wider underline hover:text-emerald-950 no-underline">
                                View Bag →
                            </Link>
                        </div>
                    )}

                    {/* Toast: Wishlist */}
                    {wishlistToast && (
                        <div className="mt-3 flex items-center justify-between rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs font-semibold text-rose-800 animate-in fade-in slide-in-from-top-1 duration-200">
                            <span className="flex items-center gap-2">
                                <FiHeart size={15} className="fill-rose-600 text-rose-600" />
                                <span>{wishlistToast}</span>
                            </span>
                        </div>
                    )}

                    {/* Pincode & Delivery Checker */}
                    <div className="mt-8 rounded-2xl border border-border/80 bg-surface/50 p-4">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-bold uppercase tracking-wider text-foreground">
                                Check Delivery & Services
                            </span>
                            <span className="text-[11px] text-muted-foreground font-medium">Pan-India Dispatch</span>
                        </div>
                        <form onSubmit={handleCheckPincode} className="flex gap-2">
                            <input
                                type="text"
                                maxLength={6}
                                value={pincode}
                                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                                placeholder="Enter 6-digit Indian PIN Code"
                                className="flex-1 rounded-xl border border-border bg-card px-3.5 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-foreground"
                            />
                            <button
                                type="submit"
                                className="rounded-xl bg-primary px-4 py-2 text-xs font-bold uppercase tracking-wider text-primary-foreground hover:bg-primary-hover transition-colors"
                            >
                                Check
                            </button>
                        </form>
                        {pincodeMessage && (
                            <p
                                className={`mt-2.5 text-xs font-medium leading-relaxed ${
                                    pincodeMessage.type === "success" ? "text-emerald-700 font-semibold" : "text-rose-600"
                                }`}
                            >
                                {pincodeMessage.text}
                            </p>
                        )}
                    </div>

                    {/* Badges / Guarantees */}
                    <div className="mt-6 grid grid-cols-3 gap-3 rounded-2xl border border-border/80 bg-surface/60 p-4 text-center">
                        <div className="flex flex-col items-center gap-1.5">
                            <FiTruck className="text-foreground" size={20} />
                            <span className="text-xs font-bold text-foreground">Shipping at checkout</span>
                            <span className="text-[10px] text-muted-foreground">Orders above ₹1,999</span>
                        </div>
                        <div className="flex flex-col items-center gap-1.5 border-x border-border/80 px-2">
                            <FiRefreshCw className="text-foreground" size={20} />
                            <span className="text-xs font-bold text-foreground">Returns information</span>
                            <span className="text-[10px] text-muted-foreground">Doorstep pickup</span>
                        </div>
                        <div className="flex flex-col items-center gap-1.5">
                            <FiShield className="text-foreground" size={20} />
                            <span className="text-xs font-bold text-foreground">Artisanal Quality</span>
                            <span className="text-[10px] text-muted-foreground">100% Genuine</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tabs: Description, Features, Reviews */}
            <div className="mt-16 border-t border-border pt-10">
                <div className="flex gap-8 border-b border-border">
                    <button
                        onClick={() => setActiveTab("details")}
                        className={`pb-4 text-xs font-bold uppercase tracking-wider transition-all border-b-2 -mb-[2px] ${
                            activeTab === "details"
                                ? "border-primary text-foreground"
                                : "border-transparent text-muted-foreground hover:text-foreground"
                        }`}
                    >
                        Description & Fit
                    </button>
                    <button
                        onClick={() => setActiveTab("features")}
                        className={`pb-4 text-xs font-bold uppercase tracking-wider transition-all border-b-2 -mb-[2px] ${
                            activeTab === "features"
                                ? "border-primary text-foreground"
                                : "border-transparent text-muted-foreground hover:text-foreground"
                        }`}
                    >
                        Fabric & Specifications
                    </button>
                    <button
                        onClick={() => setActiveTab("reviews")}
                        className={`pb-4 text-xs font-bold uppercase tracking-wider transition-all border-b-2 -mb-[2px] ${
                            activeTab === "reviews"
                                ? "border-primary text-foreground"
                                : "border-transparent text-muted-foreground hover:text-foreground"
                        }`}
                    >
                        Client Reviews ({product.reviewsCount})
                    </button>
                </div>

                <div className="py-8">
                    {activeTab === "details" && (
                        <div className="max-w-2xl text-xs sm:text-sm leading-relaxed text-muted-foreground space-y-4">
                            <p>{product.description}</p>
                            <p>
                                Woven and tailored in limited runs to ensure exceptional drape, durability, and hand-feel. Each piece passes our rigorous 12-point quality inspection prior to final dispatch.
                            </p>
                        </div>
                    )}

                    {activeTab === "features" && (
                        <div className="max-w-xl">
                            <ul className="space-y-3">
                                {product.features?.map((f, i) => (
                                    <li key={i} className="flex items-center gap-3 text-xs sm:text-sm text-foreground">
                                        <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                                        <span>{f}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {activeTab === "reviews" && (
                        <div className="space-y-6 max-w-2xl">
                            <div className="flex items-center gap-4 p-4 rounded-2xl bg-surface border border-border">
                                <div className="text-3xl font-extrabold text-foreground">{product.rating}</div>
                                <div>
                                    <div className="flex text-amber-500">
                                        {[...Array(5)].map((_, i) => (
                                            <FaStar key={i} size={14} />
                                        ))}
                                    </div>
                                    <p className="text-xs text-muted-foreground mt-0.5">Based on {product.reviewsCount} customer experiences</p>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="p-4 rounded-xl border border-border/80 bg-card">
                                    <div className="flex items-center justify-between">
                                        <strong className="text-xs font-bold text-foreground">Kavya M.</strong>
                                        <span className="text-[10px] text-muted-foreground">Verified Buyer · 2 weeks ago</span>
                                    </div>
                                    <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
                                        The fabric quality is unreal. The weight, tailoring, and fit are perfection. Exceeded expectations.
                                    </p>
                                </div>
                                <div className="p-4 rounded-xl border border-border/80 bg-card">
                                    <div className="flex items-center justify-between">
                                        <strong className="text-xs font-bold text-foreground">Rohit S.</strong>
                                        <span className="text-[10px] text-muted-foreground">Verified Buyer · 1 month ago</span>
                                    </div>
                                    <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
                                        Arrived within 2 days in beautiful luxury packaging. The colour is true to the photos. Highly recommended.
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Related Products */}
            <div className="mt-16 border-t border-border pt-12">
                <div className="flex items-end justify-between mb-8">
                    <div>
                        <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-accent">
                            Complete The Look
                        </span>
                        <h2 className="mt-1 text-2xl font-bold font-serif text-foreground sm:text-3xl">
                            Recommended Complements
                        </h2>
                    </div>
                    <Link href="/shop" className="text-xs font-bold uppercase tracking-wider text-accent hover:text-foreground no-underline">
                        View All Products →
                    </Link>
                </div>
                <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-5">
                    {relatedProducts.map((p) => (
                        <Productcard key={p.id} product={p} />
                    ))}
                </div>
            </div>
        </div>
    );
}
