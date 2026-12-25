import { FiShield, FiTruck, FiRefreshCw, FiSmile, FiCompass, FiAward } from "react-icons/fi";

const promises = [
    {
        icon: FiAward,
        badge: "CRAFT",
        title: "Artisanal Craftsmanship",
        description: "Handcrafted in limited seasonal batches utilising certified organic Mulberry silks and Indian combed cashmeres.",
    },
    {
        icon: FiTruck,
        badge: "LOGISTICS",
        title: "Complimentary Doorstep Delivery",
        description: "Doorstep priority transit on orders above ₹1,999 in bespoke luxury climate-sealed packaging across India.",
    },
    {
        icon: FiRefreshCw,
        badge: "CARE",
        title: "Hassle-Free 30-Day Returns",
        description: "Complimentary doorstep courier collection and instant refunds or size exchanges across India.",
    },
    {
        icon: FiCompass,
        badge: "STYLING",
        title: "Personal Styling Support",
        description: "Personalised fit guidance and wardrobe recommendations from our dedicated styling team.",
    },
];

export default function Shopwithus() {
    return (
        <section className="rounded-3xl border border-border/80 bg-gradient-to-b from-card via-surface/40 to-card py-12 sm:py-16 px-6 sm:px-12 shadow-xs">
            <div className="mx-auto max-w-7xl">
                {/* Header */}
                <div className="mx-auto max-w-2xl text-center">
                    <span className="inline-block text-[11px] font-bold uppercase tracking-[0.25em] text-accent">
                        Our Quality Promise
                    </span>
                    <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl font-serif">
                        Why Customers Love Shopping With Us
                    </h2>
                    <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
                        We blend contemporary runway silhouettes with responsible sourcing and dedicated white-glove service.
                    </p>
                </div>

                {/* Grid */}
                <div className="mt-14 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
                    {promises.map((item, idx) => {
                        const Icon = item.icon;
                        return (
                            <div
                                key={idx}
                                className="group relative rounded-2xl border border-border/70 bg-card p-7 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-accent/40 hover:shadow-lg flex flex-col justify-between"
                            >
                                <div>
                                    <div className="flex items-center justify-between mb-6">
                                        <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-surface text-foreground transition-all duration-300 group-hover:bg-primary group-hover:text-primary-foreground group-hover:scale-105">
                                            <Icon size={22} />
                                        </div>
                                        <span className="text-[9px] font-extrabold tracking-widest text-accent uppercase bg-accent/10 px-2 py-0.5 rounded">
                                            {item.badge}
                                        </span>
                                    </div>
                                    <h3 className="text-base font-bold text-foreground font-serif">
                                        {item.title}
                                    </h3>
                                    <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground">
                                        {item.description}
                                    </p>
                                </div>

                                <div className="mt-6 pt-4 border-t border-border/50 text-[11px] font-semibold text-accent flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                                    <span>Learn more</span>
                                    <span>→</span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
