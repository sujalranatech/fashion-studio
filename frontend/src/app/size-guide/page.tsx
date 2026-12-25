import Link from "next/link";
import { Frontendlayout } from "../components/layouts/FrontendLayout";
export default function SizeGuide() {
  return <Frontendlayout><article className="mx-auto max-w-3xl py-12">
    <h1 className="font-serif text-4xl">Find your fit</h1><p className="mt-5 text-muted-foreground">Sizes can vary between garments. Use a flexible tape and keep it level without pulling it tight.</p>
    <dl className="mt-8 grid gap-6 sm:grid-cols-2">{[["Chest", "Measure around the fullest part of your chest with your arms relaxed."], ["Waist", "Measure around your natural waist, where your torso bends."], ["Hips", "Measure around the fullest part of your hips."], ["Inside leg", "Measure from the top of the inner leg to the hem of trousers that fit you well."]].map(([label, text]) => <div key={label} className="rounded-xl border border-border p-5"><dt className="font-semibold">{label}</dt><dd className="mt-2 text-sm text-muted-foreground">{text}</dd></div>)}</dl>
    <h2 className="mt-8 font-serif text-2xl">Before choosing a size</h2><p className="mt-3">Check the sizes available on the product page. Product-specific measurements are not yet listed for every garment. <Link href="/contact" className="underline">Contact the store</Link> with the product name and your measurements if you need help deciding.</p>
  </article></Frontendlayout>;
}
