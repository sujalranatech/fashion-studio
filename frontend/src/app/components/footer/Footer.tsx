import Link from "next/link";
import BrandLogo from "../ui/BrandLogo";
export default function Footer() {
    return <footer className="mt-16 border-t border-border bg-surface/40">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-3 lg:px-8">
            <div><Link href="/" aria-label="Fashion Studio home"><BrandLogo /></Link><p className="mt-5 max-w-sm text-sm leading-relaxed text-muted-foreground">Everyday pieces, considered details. Explore the latest Fashion Studio collection.</p></div>
            <div><h2 className="text-sm font-semibold">Collections</h2><ul className="mt-4 space-y-3 text-sm text-muted-foreground">{[["All products","/shop"],["Jackets","/shop?category=Jackets"],["Hoodies","/shop?category=Hoodies"],["Pants","/shop?category=Pants"],["T-Shirts","/shop?category=T-Shirts"]].map(([label,href])=><li key={href}><Link href={href} className="hover:text-foreground">{label}</Link></li>)}</ul></div>
            <div><h2 className="text-sm font-semibold">Customer care</h2><ul className="mt-4 space-y-3 text-sm text-muted-foreground">{[["Contact us","/contact"],["Shipping & returns","/shipping-returns"],["Size guide","/size-guide"],["Your account","/account"],["About us","/about"]].map(([label,href])=><li key={href}><Link href={href} className="hover:text-foreground">{label}</Link></li>)}</ul></div>
        </div><div className="border-t border-border px-4 py-5 text-center text-xs text-muted-foreground">© {new Date().getFullYear()} Fashion Studio</div>
    </footer>;
}
