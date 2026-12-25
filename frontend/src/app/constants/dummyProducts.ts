export interface Product {
    id: number;
    name: string;
    image: string;
    price: number;
    originalPrice?: number;
    category: "Jackets" | "Hoodies" | "Pants" | "T-Shirts" | "Shorts";
    rating: number;
    reviewsCount: number;
    description: string;
    features: string[];
    sizes: string[];
    colors: { name: string; class: string; image?: string }[];
    inStock: boolean;
    stockCount?: number | null;
    isNew?: boolean;
    isBestSeller?: boolean;
    gallery?: string[];
}

export const dummyLatestCollections: Product[] = [
    {
        id: 1,
        name: "Classic Denim Jacket",
        image: '/images/product1.png',
        price: 5000,
        originalPrice: 6500,
        category: "Jackets",
        rating: 4.8,
        reviewsCount: 124,
        description: "A timeless, heavy-duty denim jacket crafted from 100% organic cotton. Features custom copper hardware and a relaxed, versatile silhouette suited for all seasons.",
        features: ["100% organic cotton", "Reinforced stitching", "Buttoned flap chest pockets", "Adjustable waist tabs"],
        sizes: ["S", "M", "L", "XL"],
        colors: [
            { name: "Vintage Indigo", class: "bg-blue-900", image: "/images/product1.png" },
            { name: "Faded Blue", class: "bg-blue-600", image: "/images/gallery1.png" },
            { name: "Washed Black", class: "bg-stone-800", image: "/images/gallery2.png" },
        ],
        inStock: true,
        isNew: true,
        gallery: ['/images/product1.png', '/images/gallery1.png', '/images/gallery2.png', '/images/gallery3.png'],
    },
    {
        id: 2,
        name: "Premium Heavyweight Hoodie",
        image: '/images/product2.png',
        price: 3500,
        originalPrice: 4200,
        category: "Hoodies",
        rating: 4.9,
        reviewsCount: 98,
        description: "Ultra-comfortable fleece interior with double-lined hood and sturdy ribbed cuffs. Designed for cosy casual days and streetwear layering.",
        features: ["450 GSM French Terry", "Pre-shrunk fabric", "Kangaroo pouch pocket", "Heavyweight matching drawstrings"],
        sizes: ["M", "L", "XL", "XXL"],
        colors: [
            { name: "Oatmeal Heather", class: "bg-stone-300", image: "/images/product2.png" },
            { name: "Charcoal Grey", class: "bg-neutral-700", image: "/images/gallery4.png" },
            { name: "Jet Black", class: "bg-neutral-900", image: "/images/gallery5.png" },
        ],
        inStock: true,
        isNew: true,
        gallery: ['/images/product2.png', '/images/gallery4.png', '/images/gallery5.png', '/images/product9.png'],
    },
    {
        id: 3,
        name: "Tapered Cargo Jogger Pants",
        image: '/images/product3.png',
        price: 3000,
        originalPrice: 3800,
        category: "Pants",
        rating: 4.7,
        reviewsCount: 86,
        description: "Engineered for active mobility and modern city style. Deep utility pockets, elasticated ankles, and comfortable stretch waistband.",
        features: ["Durable stretch cotton twill", "6-pocket ergonomic design", "Drawcord waistband", "Cuffed hems"],
        sizes: ["S", "M", "L", "XL"],
        colors: [
            { name: "Olive Green", class: "bg-emerald-950", image: "/images/product3.png" },
            { name: "Desert Khaki", class: "bg-amber-100", image: "/images/gallery6.png" },
            { name: "Stealth Black", class: "bg-zinc-900", image: "/images/gallery7.png" },
        ],
        inStock: true,
        isNew: true,
        gallery: ['/images/product3.png', '/images/gallery6.png', '/images/gallery7.png', '/images/product8.png'],
    },
    {
        id: 4,
        name: "Minimalist Oversized T-Shirt",
        image: '/images/product4.png',
        price: 1500,
        originalPrice: 1999,
        category: "T-Shirts",
        rating: 4.6,
        reviewsCount: 150,
        description: "Crafted with 240 GSM combed cotton for a substantial drape and premium hand-feel. A wardrobe cornerstone that lasts.",
        features: ["240 GSM combed cotton", "Boxy oversized silhouette", "Ribbed collar", "Fade-resistant dye"],
        sizes: ["S", "M", "L", "XL"],
        colors: [
            { name: "Bone White", class: "bg-stone-100", image: "/images/product4.png" },
            { name: "Charcoal", class: "bg-zinc-700", image: "/images/gallery8.png" },
            { name: "Sage Green", class: "bg-emerald-800", image: "/images/gallery9.png" },
        ],
        inStock: true,
        isNew: true,
        gallery: ['/images/product4.png', '/images/gallery8.png', '/images/gallery9.png', '/images/product6.png'],
    },
    {
        id: 5,
        name: "Linen Everyday Summer Shorts",
        image: '/images/product5.png',
        price: 2000,
        originalPrice: 2600,
        category: "Shorts",
        rating: 4.5,
        reviewsCount: 64,
        description: "Breathable linen-cotton blend designed for warm weather ease. Tailored yet relaxed with clean back pockets and custom drawstring.",
        features: ["Breathable linen-cotton blend", "7-inch inseam", "Elastic waistband with cotton cords", "Side slash pockets"],
        sizes: ["S", "M", "L", "XL"],
        colors: [
            { name: "Sand Beige", class: "bg-amber-50", image: "/images/product5.png" },
            { name: "Navy Blue", class: "bg-blue-950", image: "/images/gallery10.png" },
            { name: "Olive", class: "bg-emerald-900", image: "/images/gallery11.png" },
        ],
        inStock: true,
        isNew: true,
        gallery: ['/images/product5.png', '/images/gallery10.png', '/images/gallery11.png'],
    },
];

export const dummyBestSellers: Product[] = [
    {
        id: 6,
        name: "Essential Cotton Crew T-Shirt",
        image: '/images/product6.png',
        price: 1200,
        originalPrice: 1600,
        category: "T-Shirts",
        rating: 4.9,
        reviewsCount: 312,
        description: "Our #1 best-selling base layer. Featherlight yet remarkably durable, woven from premium long-staple cotton for unmatched softness.",
        features: ["100% Pima Cotton", "Pre-washed to prevent shrinking", "Double-stitched seams", "Tagless neck comfort"],
        sizes: ["S", "M", "L", "XL", "XXL"],
        colors: [
            { name: "Crisp White", class: "bg-white", image: "/images/product6.png" },
            { name: "Pitch Black", class: "bg-black", image: "/images/product4.png" },
            { name: "Heather Grey", class: "bg-gray-400", image: "/images/gallery3.png" },
        ],
        inStock: true,
        isBestSeller: true,
        gallery: ['/images/product6.png', '/images/product4.png', '/images/gallery3.png', '/images/gallery1.png'],
    },
    {
        id: 7,
        name: "Vintage Sherpa Trucker Jacket",
        image: '/images/product11.png',
        price: 5500,
        originalPrice: 7200,
        category: "Jackets",
        rating: 4.9,
        reviewsCount: 185,
        description: "Rugged exterior denim lined with cosy high-pile fleece on the collar and interior body. The ultimate statement coat for cooler temperatures.",
        features: ["Warm Sherpa lining", "Quilted sleeve insulation", "Snap button front placket", "Interior chest pocket"],
        sizes: ["M", "L", "XL"],
        colors: [
            { name: "Rinsed Indigo", class: "bg-blue-800", image: "/images/product11.png" },
            { name: "Midnight Black", class: "bg-stone-900", image: "/images/product1.png" },
            { name: "Washed Slate", class: "bg-slate-700", image: "/images/gallery2.png" },
        ],
        inStock: true,
        isBestSeller: true,
        gallery: ['/images/product11.png', '/images/product1.png', '/images/gallery2.png', '/images/gallery4.png'],
    },
    {
        id: 8,
        name: "Tailored Slim Fit Joggers",
        image: '/images/product8.png',
        price: 3000,
        originalPrice: 3800,
        category: "Pants",
        rating: 4.8,
        reviewsCount: 142,
        description: "The sweet spot between tailored trousers and comfortable loungewear. Features zippered hidden side pockets and a streamlined ankle cuff.",
        features: ["Four-way technical stretch", "Concealed security zipper pocket", "Anti-pilling treatment", "Breathable moisture-wicking weave"],
        sizes: ["S", "M", "L", "XL"],
        colors: [
            { name: "Dark Navy", class: "bg-slate-900", image: "/images/product8.png" },
            { name: "Graphite", class: "bg-zinc-700", image: "/images/product3.png" },
            { name: "Camel", class: "bg-amber-700", image: "/images/gallery7.png" },
        ],
        inStock: true,
        isBestSeller: true,
        gallery: ['/images/product8.png', '/images/product3.png', '/images/gallery7.png', '/images/gallery8.png'],
    },
    {
        id: 9,
        name: "Signature Streetwear Hoodie",
        image: '/images/product9.png',
        price: 2500,
        originalPrice: 3200,
        category: "Hoodies",
        rating: 4.8,
        reviewsCount: 220,
        description: "An iconic modern cut featuring dropped shoulders, wide ribbing, and an architectural hood that holds its structure all day.",
        features: ["Drop shoulder drape", "Thick double rib cuffs and hem", "Reinforced neckline", "Brushed fleece interior"],
        sizes: ["S", "M", "L", "XL"],
        colors: [
            { name: "Mocha Brown", class: "bg-amber-950", image: "/images/product9.png" },
            { name: "Forest Green", class: "bg-emerald-900", image: "/images/product2.png" },
            { name: "Pure Black", class: "bg-black", image: "/images/gallery5.png" },
        ],
        inStock: true,
        isBestSeller: true,
        gallery: ['/images/product9.png', '/images/product2.png', '/images/gallery5.png', '/images/gallery9.png'],
    },
    {
        id: 10,
        name: "Graphic Washed T-Shirt",
        image: '/images/product10.png',
        price: 2800,
        originalPrice: 3400,
        category: "T-Shirts",
        rating: 4.7,
        reviewsCount: 94,
        description: "Acid-washed vintage aesthetic with exclusive art print typography. Each garment undergoes a special stone-washing process for a unique fade.",
        features: ["Stone-washed vintage patina", "Screen-printed resilient artwork", "Relaxed boxy fit", "100% heavyweight cotton"],
        sizes: ["S", "M", "L", "XL"],
        colors: [
            { name: "Washed Charcoal", class: "bg-stone-700", image: "/images/product10.png" },
            { name: "Faded Olive", class: "bg-stone-600", image: "/images/gallery11.png" },
            { name: "Vintage White", class: "bg-stone-100", image: "/images/product4.png" },
        ],
        inStock: true,
        isBestSeller: true,
        gallery: ['/images/product10.png', '/images/gallery11.png', '/images/product4.png', '/images/gallery1.png'],
    },
];

export const allProducts: Product[] = [
    ...dummyLatestCollections,
    ...dummyBestSellers,
];

export function getProductById(id: number | string): Product | undefined {
    const numId = typeof id === "string" ? parseInt(id, 10) : id;
    return allProducts.find((p) => p.id === numId);
}
