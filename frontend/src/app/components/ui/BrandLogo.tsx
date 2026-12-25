import Image from "next/image";

export default function BrandLogo() {
    return (
        <span className="inline-flex shrink-0 items-center gap-2.5 text-foreground">
            <Image src="/brand/fs-monogram.png" alt="" width={40} height={40}
                className="size-9 shrink-0 object-contain sm:size-10" />
            <span className="flex flex-col text-left">
                <span className="font-serif text-xl font-semibold leading-none sm:text-2xl">Fashion</span>
                <span className="mt-1 text-[10px] font-medium uppercase leading-none text-muted-foreground">Studio</span>
            </span>
        </span>
    );
}
