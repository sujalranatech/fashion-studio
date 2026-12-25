import Image from "next/image";
import Link from "next/link";
import { FiArrowRight, FiShield, FiStar, FiTruck, FiAward } from "react-icons/fi";

export default function Herosection() {
    return (
        <section className="relative overflow-hidden pt-2 sm:pt-4">
            <div className="mx-auto flex flex-col-reverse items-center gap-12 lg:grid lg:min-h-[calc(88vh-72px)] lg:grid-cols-12 lg:gap-14">
                {/* Left Editorial Content (7 cols) */}
                <div className="lg:col-span-7 text-center lg:text-left">
                    {/* Collection Tag */}
                    <div className="inline-flex items-center gap-2.5 rounded-full border border-border bg-card/80 px-4 py-1.5 backdrop-blur-xs shadow-xs">
                        <span className="flex h-2 w-2 rounded-full bg-accent animate-pulse" />
                        <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-foreground">
                            Autumn / Winter 2026 Collection
                        </span>
                    </div>

                    {/* Headline */}
                    <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-foreground sm:text-6xl lg:text-6xl xl:text-7xl font-serif leading-[1.08]">
                        Timeless Silhouettes,
                        <span className="block italic font-normal text-accent font-serif mt-1">
                            Sculpted with Luxury.
                        </span>
                    </h1>

                    {/* Subheading */}
                    <p className="mt-6 text-sm text-muted-foreground sm:text-base lg:text-lg max-w-xl mx-auto lg:mx-0 leading-relaxed font-normal">
                        Experience wardrobe essentials crafted from fine silks, pure cashmeres, and premium organic cottons. Designed with contemporary aesthetics, tailored with uncompromising precision.
                    </p>

                    {/* CTAs */}
                    <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:justify-center lg:justify-start">
                        <Link
                            href="/shop"
                            className="group flex items-center justify-center gap-3 rounded-2xl bg-primary px-8 py-4 text-xs font-bold uppercase tracking-[0.18em] text-primary-foreground shadow-md transition-all duration-300 hover:bg-primary-hover hover:shadow-lg hover:-translate-y-0.5"
                        >
                            <span>Explore Collection</span>
                            <FiArrowRight className="transition-transform duration-300 group-hover:translate-x-1" size={16} />
                        </Link>

                        <Link
                            href="/about"
                            className="flex items-center justify-center rounded-2xl border border-border bg-card px-8 py-4 text-xs font-bold uppercase tracking-[0.18em] text-foreground transition-all duration-300 hover:bg-surface hover:border-foreground"
                        >
                            Our Story
                        </Link>
                    </div>

                    {/* Luxury Trust Indicators */}
                    <div className="mt-12 pt-8 border-t border-border/80 grid grid-cols-3 gap-4 text-left max-w-lg mx-auto lg:mx-0">
                        <div className="flex items-start gap-2.5">
                            <FiAward className="text-accent mt-0.5 flex-shrink-0" size={18} />
                            <div>
                                <p className="text-xs font-bold text-foreground">Artisanal Quality</p>
                                <span className="text-[10px] text-muted-foreground">Certified organic fibres</span>
                            </div>
                        </div>

                        <div className="flex items-start gap-2.5">
                            <FiTruck className="text-accent mt-0.5 flex-shrink-0" size={18} />
                            <div>
                                <p className="text-xs font-bold text-foreground">Pan-India Express</p>
                                <span className="text-[10px] text-muted-foreground">Free delivery above ₹1,999</span>
                            </div>
                        </div>

                        <div className="flex items-start gap-2.5">
                            <FiShield className="text-accent mt-0.5 flex-shrink-0" size={18} />
                            <div>
                                <p className="text-xs font-bold text-foreground">Customer Care</p>
                                <span className="text-[10px] text-muted-foreground">30-day doorstep return</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Visual Showcase (5 cols) */}
                <div className="lg:col-span-5 relative w-full max-w-md lg:max-w-none">
                    {/* Ambient Glow */}
                    <div className="absolute -inset-4 bg-gradient-to-tr from-accent/15 via-transparent to-primary/10 rounded-3xl blur-2xl" />

                    {/* Frame Container */}
                    <div className="relative overflow-hidden rounded-3xl border border-border/70 bg-surface shadow-2xl">
                        <div className="relative aspect-[3/4] w-full">
                            <Image
                                src="/images/hero.png"
                                alt="Fashion Studio FW26 Campaign"
                                fill
                                priority
                                sizes="(max-width: 1024px) 100vw, 45vw"
                                className="object-cover object-center transition-transform duration-1000 hover:scale-105"
                            />
                            {/* Subtle dark gradient overlay at bottom */}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />
                        </div>

                        {/* Floating Editorial Badge (Top Right) */}
                        <div className="absolute top-4 right-4 rounded-full bg-white/90 backdrop-blur-md px-3.5 py-1 text-[10px] font-extrabold uppercase tracking-widest text-foreground shadow-sm">
                            LIMITED RUN · 200 PIECES
                        </div>

                        {/* Floating Product Card (Bottom Left) */}
                        <div className="absolute bottom-5 left-5 right-5 sm:right-auto sm:max-w-xs rounded-2xl bg-card/95 backdrop-blur-md p-4 shadow-xl border border-border/80">
                            <div className="flex items-center justify-between">
                                <span className="text-[10px] uppercase tracking-widest font-bold text-accent">
                                    Trending Pick
                                </span>
                                <div className="flex items-center gap-1 text-amber-500 text-xs font-bold">
                                    <FiStar className="fill-amber-400" size={13} />
                                    <span className="text-foreground">4.9</span>
                                </div>
                            </div>
                            <h4 className="mt-1 text-sm font-bold text-foreground truncate">
                                Minimalist Silk Blend Trench
                            </h4>
                            <div className="mt-2 flex items-baseline justify-between">
                                <div className="flex items-baseline gap-2">
                                    <span className="text-base font-extrabold text-foreground">₹2,899</span>
                                    <span className="text-xs text-muted-foreground line-through">₹3,999</span>
                                </div>
                                <Link
                                    href="/shop"
                                    className="text-xs font-bold text-accent hover:text-foreground transition-colors flex items-center gap-1"
                                >
                                    <span>View Piece</span>
                                    <FiArrowRight size={12} />
                                </Link>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
