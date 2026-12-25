import { Suspense } from "react";
import Link from "next/link";
import { Frontendlayout } from "@/app/components/layouts/FrontendLayout";
import ProductDetailClient from "./ProductDetailClient";
import { connectToDatabase } from "@/lib/mongodb";
import Product from "@/models/Product";
import { productQuery } from "@/lib/products";

interface ProductPageProps {
    params: Promise<{ id: string }>;
}

async function ProductDetailLoader({ params }: ProductPageProps) {
    const { id } = await params;
    let product: any = null;

    try {
        await connectToDatabase();
        const query = productQuery(id);
        const doc = await Product.findOne(query).lean();
        if (doc) {
            const plainDoc = JSON.parse(JSON.stringify(doc));
            product = {
                ...plainDoc,
                id: plainDoc.id || plainDoc._id,
            };
        }
    } catch (e) {
        throw new Error("Product details are temporarily unavailable.");
    }

    if (!product) {
        return (
            <div className="mx-auto max-w-xl py-24 text-center">
                <h1 className="text-3xl font-bold text-foreground">Product Not Found</h1>
                <p className="mt-4 text-muted-foreground">
                    The garment you are looking for is either discontinued or unavailable.
                </p>
                <Link
                    href="/shop"
                    className="mt-8 inline-block rounded-xl bg-primary px-8 py-3.5 font-semibold text-primary-foreground hover:bg-primary-hover transition"
                >
                    Browse All Collections
                </Link>
            </div>
        );
    }

    return <ProductDetailClient product={product} />;
}

export default function ProductDetailPage({ params }: ProductPageProps) {
    return (
        <Frontendlayout>
            <Suspense
                fallback={
                    <div className="py-24 text-center text-muted-foreground">
                        Loading garment details...
                    </div>
                }
            >
                <ProductDetailLoader params={params} />
            </Suspense>
        </Frontendlayout>
    );
}
