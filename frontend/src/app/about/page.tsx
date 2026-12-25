import Image from "next/image";
import Link from "next/link";
import { Frontendlayout } from "../components/layouts/FrontendLayout";
import Sectionheader from "../components/ui/SectionHeader";
import { FiAward, FiCheckCircle, FiHeart, FiTrendingUp } from "react-icons/fi";

const stats = [
    { label: "Satisfied Customers", value: "120K+" },
    { label: "Sustainable Materials", value: "95%" },
    { label: "Global Design Awards", value: "18" },
    { label: "Artisan Partners", value: "40+" },
];

const values = [
    {
        icon: FiAward,
        title: "Uncompromising Quality",
        description:
            "Every stitch, rivet, and yarn is inspected to ensure longevity. We design clothes intended to be worn for years, not weeks.",
    },
    {
        icon: FiHeart,
        title: "Ethical & Conscious",
        description:
            "We partner directly with certified ethical facilities, ensuring fair living wages, safe workshops, and responsible dyeing techniques.",
    },
    {
        icon: FiTrendingUp,
        title: "Modern Aesthetics",
        description:
            "Our design language balances timeless silhouettes with contemporary street style, allowing effortless transitions day-to-night.",
    },
    {
        icon: FiCheckCircle,
        title: "Transparent Pricing",
        description:
            "By eliminating unnecessary middlemen, we offer luxury-grade fabrics and construction at fair, direct-to-consumer prices.",
    },
];

export default function AboutPage() {
    return (
        <Frontendlayout>
            <div className="py-6 sm:py-12">
                {/* Header */}
                <Sectionheader
                    title="Redefining Contemporary Fashion"
                    subTitle="Born from a dedication to minimalist silhouettes, enduring craftsmanship, and conscious luxury."
                />

                {/* Hero Editorial Showcase */}
                <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-2 lg:items-center">
                    <div className="relative aspect-4/5 w-full overflow-hidden rounded-3xl border border-border bg-surface shadow-md">
                        <Image
                            src="/images/about.png"
                            alt="Fashion Studio Design Process"
                            fill
                            priority
                            className="object-cover"
                        />
                    </div>

                    <div className="flex flex-col justify-center">
                        <span className="text-xs uppercase tracking-widest font-semibold text-muted-foreground">
                            Our Origin Story
                        </span>
                        <h2 className="mt-3 text-3xl font-extrabold text-foreground sm:text-4xl">
                            We build garments that outlive trends.
                        </h2>
                        <div className="mt-6 space-y-4 text-base leading-relaxed text-muted-foreground">
                            <p>
                                Founded in 2024, Fashion was born out of frustration with disposable fast fashion. We noticed that clothing was either overpriced and pretentious, or cheap and quickly discarded.
                            </p>
                            <p>
                                We decided to bridge this gap. Starting from our studio in Mumbai, we hand-selected premium heavy organic cottons, Japanese denim, and tailored blends to craft everyday statement pieces that feel tailor-made.
                            </p>
                            <p>
                                Today, Fashion stands as a celebration of self-expression. Each release is produced in limited, disciplined batches to minimise waste and ensure the highest standards of luxury.
                            </p>
                        </div>

                        <div className="mt-8 flex items-center gap-4">
                            <Link
                                href="/shop"
                                className="rounded-xl bg-primary px-7 py-3.5 text-sm font-semibold text-primary-foreground shadow-xs transition hover:bg-primary-hover"
                            >
                                Explore Our Work
                            </Link>
                            <Link
                                href="/contact"
                                className="rounded-xl border border-border px-7 py-3.5 text-sm font-semibold text-foreground transition hover:bg-surface"
                            >
                                Get in Touch
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Stats Bar */}
                <div className="mt-20 rounded-3xl border border-border bg-surface/60 p-8 sm:p-12">
                    <div className="grid grid-cols-2 gap-8 text-center lg:grid-cols-4">
                        {stats.map((stat, i) => (
                            <div key={i} className="flex flex-col items-center">
                                <span className="text-3xl font-extrabold text-foreground sm:text-5xl">
                                    {stat.value}
                                </span>
                                <span className="mt-2 text-xs uppercase tracking-wider text-muted-foreground font-semibold">
                                    {stat.label}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Core Values */}
                <div className="mt-24">
                    <div className="mx-auto max-w-2xl text-center">
                        <span className="text-xs uppercase tracking-widest font-semibold text-muted-foreground">
                            What Drives Us
                        </span>
                        <h3 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                            Built on Core Principles
                        </h3>
                    </div>

                    <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
                        {values.map((v, idx) => {
                            const Icon = v.icon;
                            return (
                                <div
                                    key={idx}
                                    className="rounded-2xl border border-border bg-card p-6 shadow-xs transition duration-300 hover:-translate-y-1 hover:shadow-md"
                                >
                                    <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-surface text-foreground">
                                        <Icon size={22} />
                                    </div>
                                    <h4 className="mt-4 text-lg font-semibold text-foreground">{v.title}</h4>
                                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                                        {v.description}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Quote / Editorial Sign-off */}
                <div className="mt-24 rounded-3xl border border-border bg-primary px-8 py-14 text-center text-primary-foreground sm:px-16">
                    <p className="text-xs uppercase tracking-widest text-primary-foreground/70 font-semibold">
                        A Note From The Founders
                    </p>
                    <blockquote className="mx-auto mt-4 max-w-2xl text-xl font-medium sm:text-2xl">
                        &ldquo;Fashion isn&rsquo;t about wearing logos. It&rsquo;s about how a well-crafted silhouette empowers you to move with quiet confidence.&rdquo;
                    </blockquote>
                    <p className="mt-4 text-sm font-bold text-primary-foreground">
                        The Fashion Design Studio
                    </p>
                </div>
            </div>
        </Frontendlayout>
    );
}
