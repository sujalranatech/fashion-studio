import Navbar from "../navbar/Navbar";
import Footer from "../footer/Footer";

export function Frontendlayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex min-h-screen flex-col bg-background text-foreground">
            <Navbar />
            <main className="mx-auto max-w-7xl w-full flex-1 px-4 sm:px-6 lg:px-8">
                {children}
            </main>
            <Footer />
        </div>
    );
}
