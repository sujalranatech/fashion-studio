'use client';

import Link from "next/link";
import BrandLogo from "../ui/BrandLogo";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { FaRegUser } from "react-icons/fa";
import { FiMenu, FiX, FiArrowRight } from "react-icons/fi";
import { IoBagOutline, IoSearch } from "react-icons/io5";
import { useCart } from "@/app/context/CartContext";

const NavLinks = [
    { href: "/", label: "Home" },
    { href: "/shop", label: "Shop" },
    { href: "/about", label: "About Us" },
    { href: "/contact", label: "Contact Us" },
];

export default function Navbar() {
    const pathname = usePathname();
    const router = useRouter();
    const { totalCount } = useCart();
    const [isOpen, setIsOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            router.push(`/shop?q=${encodeURIComponent(searchQuery.trim())}`);
            setSearchOpen(false);
        }
    };

    return (
        <div className="sticky top-0 z-50">
            {/* Top Luxury Announcement Ticker */}
            <div className="bg-primary text-primary-foreground text-[11px] font-medium tracking-widest uppercase py-2 px-4 text-center border-b border-white/10 hidden sm:block">
                <div className="flex items-center justify-center gap-6">
                    <span className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse" />
                        Complimentary Doorstep Delivery Across India on Orders Above ₹1,999
                    </span>
                    <span className="text-white/30">•</span>
                    <span>Find your fit · Visit our size guide</span>
                    <span className="text-white/30">•</span>
                    <span className="text-accent font-semibold">Explore the latest collection</span>
                </div>
            </div>

            {/* Main Navbar */}
            <header className="border-b border-border/80 bg-background/90 backdrop-blur-md transition-colors">
                <nav className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                    {/* Brand Logo */}
                    <Link href="/" aria-label="Fashion Studio home" className="inline-flex shrink-0">
                            <BrandLogo />
                        </Link>

                    {/* Desktop Navigation Links */}
                    <div className="hidden items-center gap-10 lg:flex">
                        {NavLinks.map((link) => {
                            const isActive = pathname === link.href;
                            return (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    className={`relative text-xs font-bold uppercase tracking-[0.18em] transition-colors py-1 ${
                                        isActive
                                            ? "text-foreground font-extrabold"
                                            : "text-muted-foreground hover:text-foreground"
                                    }`}
                                >
                                    {link.label}
                                    {isActive && (
                                        <span className="absolute bottom-0 left-0 h-0.5 w-full bg-foreground rounded-full" />
                                    )}
                                </Link>
                            );
                        })}
                    </div>

                    {/* Desktop Utility Icons */}
                    <div className="flex items-center gap-2">
                        {/* Search Trigger */}
                        <button
                            onClick={() => setSearchOpen(!searchOpen)}
                            className="rounded-full p-2.5 text-foreground transition-colors hover:bg-surface hover:text-accent"
                            aria-label="Search Collection"
                        >
                            <IoSearch size={20} />
                        </button>

                        {/* User Account */}
                        <button
                            onClick={() => router.push("/account")}
                            className="rounded-full p-2.5 text-foreground transition-colors hover:bg-surface hover:text-accent"
                            aria-label="Account"
                        >
                            <FaRegUser size={18} />
                        </button>

                        {/* Cart Button */}
                        <button
                            onClick={() => router.push("/cart")}
                            className="relative flex items-center gap-1.5 rounded-full px-3.5 py-2 text-foreground transition-all duration-300 hover:bg-surface border border-transparent hover:border-border"
                            aria-label="Shopping Bag"
                        >
                            <IoBagOutline size={20} />
                            <span className="text-xs font-bold tracking-wider hidden sm:inline">BAG</span>
                            {totalCount > 0 && (
                                <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-primary px-1.5 text-[10px] font-extrabold text-primary-foreground shadow-sm">
                                    {totalCount}
                                </span>
                            )}
                        </button>

                        {/* Mobile Menu Trigger */}
                        <button
                            onClick={() => setIsOpen(!isOpen)}
                            className="rounded-lg p-2 text-foreground lg:hidden hover:bg-surface transition-colors"
                            aria-label="Toggle Menu"
                        >
                            {isOpen ? <FiX size={24} /> : <FiMenu size={24} />}
                        </button>
                    </div>
                </nav>

                {/* Search Bar Dropdown */}
                {searchOpen && (
                    <div className="border-t border-border bg-card p-4 shadow-lg animate-in slide-in-from-top-2 duration-200">
                        <form onSubmit={handleSearchSubmit} className="mx-auto flex max-w-2xl items-center gap-3">
                            <IoSearch size={22} className="text-muted-foreground" />
                            <input
                                type="text"
                                placeholder="Search by silk, coats, cashmere, jackets..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                autoFocus
                                className="flex-1 bg-transparent py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                            />
                            <button
                                type="submit"
                                className="flex items-center gap-1.5 rounded-xl bg-primary px-5 py-2 text-xs font-bold uppercase tracking-wider text-primary-foreground hover:bg-primary-hover transition"
                            >
                                <span>Search</span>
                                <FiArrowRight size={13} />
                            </button>
                            <button
                                type="button"
                                onClick={() => setSearchOpen(false)}
                                className="text-xs text-muted-foreground hover:text-foreground"
                            >
                                Cancel
                            </button>
                        </form>
                    </div>
                )}

                {/* Mobile Drawer */}
                {isOpen && (
                    <div className="border-t border-border bg-background lg:hidden animate-in slide-in-from-top-2 duration-200">
                        <div className="flex flex-col px-6 py-6 space-y-4">
                            {NavLinks.map((link) => (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    onClick={() => setIsOpen(false)}
                                    className={`text-sm font-bold uppercase tracking-[0.2em] py-2 transition-colors ${
                                        pathname === link.href
                                            ? "text-accent"
                                            : "text-foreground hover:text-accent"
                                    }`}
                                >
                                    {link.label}
                                </Link>
                            ))}
                            <div className="pt-4 border-t border-border">
                                <button
                                    onClick={() => {
                                        setIsOpen(false);
                                        router.push("/account");
                                    }}
                                    className="w-full rounded-xl bg-primary py-3.5 text-xs font-bold uppercase tracking-widest text-primary-foreground hover:bg-primary-hover transition shadow-sm"
                                >
                                    Client Sign In
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </header>
        </div>
    );
}
