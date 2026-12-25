interface SectionHeaderProps {
    title: string;
    subTitle?: string;
    eyebrow?: string;
    className?: string;
}

export default function Sectionheader({ title, subTitle, eyebrow, className = "" }: SectionHeaderProps) {
    return (
        <div className={`mx-auto text-center max-w-3xl mb-8 sm:mb-12 ${className}`}>
            {eyebrow && (
                <div className="inline-flex items-center gap-2 mb-3">
                    <span className="h-px w-6 bg-accent/60" />
                    <span className="text-[11px] font-bold uppercase tracking-[0.25em] text-accent">
                        {eyebrow}
                    </span>
                    <span className="h-px w-6 bg-accent/60" />
                </div>
            )}
            <h2 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl md:text-5xl font-serif">
                {title}
            </h2>
            {subTitle && (
                <p className="mt-3 text-sm text-muted-foreground sm:text-base max-w-xl mx-auto leading-relaxed">
                    {subTitle}
                </p>
            )}
            <div className="mt-4 mx-auto h-0.5 w-12 bg-accent/40 rounded-full" />
        </div>
    );
}
