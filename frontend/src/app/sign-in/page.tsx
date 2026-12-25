'use client';

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Frontendlayout } from "../components/layouts/FrontendLayout";
import { IoMailOutline, IoLockClosedOutline, IoPersonOutline } from "react-icons/io5";

export default function SignInPage() {
    const router = useRouter();
    const [mode, setMode] = useState<"signin" | "signup">("signin");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [name, setName] = useState("");
    const [successMessage, setSuccessMessage] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setErrorMessage("");
        setSuccessMessage("");

        try {
            if (mode === "signup") {
                const res = await fetch("/api/auth/register", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ name, email, password }),
                });
                const data = await res.json();
                if (!res.ok || !data.isOk) {
                    setErrorMessage(data.message || "Failed to create account.");
                    return;
                }
                setSuccessMessage("Account created. Redirecting…");
                localStorage.setItem("fashion_customer", JSON.stringify(data.user));
                setTimeout(() => router.push("/account"), 1200);
            } else {
                const res = await fetch("/api/auth/login", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ email, password }),
                });
                const data = await res.json();
                if (!res.ok || !data.isOk) {
                    setErrorMessage(data.message || "Invalid email or password.");
                    return;
                }
                setSuccessMessage(`Welcome back, ${data.user.name}! Redirecting...`);
                localStorage.setItem("fashion_customer", JSON.stringify(data.user));
                setTimeout(() => router.push("/account"), 1200);
            }
        } catch (err: any) {
            setErrorMessage(err.message || "Network error. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Frontendlayout>
            <div className="flex min-h-[calc(100vh-200px)] items-center justify-center py-12 px-4 sm:px-6">
                <div className="w-full max-w-md rounded-3xl border border-border bg-card p-8 sm:p-10 shadow-lg">
                    {/* Header */}
                    <div className="text-center">
                        <Link href="/" className="text-3xl font-extrabold tracking-tight text-foreground">
                            Fashion
                        </Link>
                        <h2 className="mt-4 text-2xl font-bold tracking-tight text-foreground">
                            {mode === "signin" ? "Welcome back" : "Create an account"}
                        </h2>
                        <p className="mt-1 text-xs text-muted-foreground">
                            {mode === "signin"
                                ? "Sign in to your Fashion Studio account."
                                : "Create your Fashion Studio account."}
                        </p>
                    </div>

                    {/* Mode Toggle Tabs */}
                    <div className="mt-6 flex rounded-xl border border-border bg-surface p-1">
                        <button
                            type="button"
                            onClick={() => setMode("signin")}
                            className={`flex-1 rounded-lg py-2 text-xs font-semibold transition ${
                                mode === "signin"
                                    ? "bg-primary text-primary-foreground shadow-xs"
                                    : "text-muted-foreground hover:text-foreground"
                            }`}
                        >
                            Sign In
                        </button>
                        <button
                            type="button"
                            onClick={() => setMode("signup")}
                            className={`flex-1 rounded-lg py-2 text-xs font-semibold transition ${
                                mode === "signup"
                                    ? "bg-primary text-primary-foreground shadow-xs"
                                    : "text-muted-foreground hover:text-foreground"
                            }`}
                        >
                            Create Account
                        </button>
                    </div>

                    {/* Success Notice */}
                    {successMessage && (
                        <div className="mb-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-3 text-center text-xs font-semibold text-emerald-800">
                            {successMessage}
                        </div>
                    )}

                    {/* Error Notice */}
                    {errorMessage && (
                        <div className="mb-4 rounded-xl bg-red-500/10 border border-red-500/20 p-3 text-center text-xs font-semibold text-red-700">
                            {errorMessage}
                        </div>
                    )}

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {mode === "signup" && (
                            <div>
                                <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">
                                    Full Name
                                </label>
                                <div className="relative">
                                    <IoPersonOutline className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                                    <input
                                        type="text"
                                        required
                                        placeholder="Arjun Verma"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        className="w-full rounded-xl border border-border bg-surface pl-10 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-foreground focus:outline-none"
                                    />
                                </div>
                            </div>
                        )}

                        <div>
                            <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1">
                                Email Address
                            </label>
                            <div className="relative">
                                <IoMailOutline className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                                <input
                                    type="email"
                                    required
                                    placeholder="name@example.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full rounded-xl border border-border bg-surface pl-10 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-foreground focus:outline-none"
                                />
                            </div>
                        </div>

                        <div>
                            <div className="flex items-center justify-between mb-1">
                                <label className="block text-xs font-semibold uppercase text-muted-foreground">
                                    Password
                                </label>
                                {mode === "signin" && (
                                    <a
                                        href="#"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            alert("Password reset instructions sent to your email!");
                                        }}
                                        className="text-xs text-muted-foreground hover:text-foreground underline"
                                    >
                                        Forgot password?
                                    </a>
                                )}
                            </div>
                            <div className="relative">
                                <IoLockClosedOutline className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                                <input
                                    minLength={mode === "signup" ? 12 : 1}
                                    autoComplete={mode === "signup" ? "new-password" : "current-password"}
                                    maxLength={256}
                                    type="password"
                                    required
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full rounded-xl border border-border bg-surface pl-10 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-foreground focus:outline-none"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="mt-6 w-full rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground shadow-xs transition hover:bg-primary-hover"
                        >
                            {mode === "signin" ? "Sign In to Account" : "Create Account"}
                        </button>
                    </form>

                    {/* Bottom disclaimer */}
                    <p className="mt-6 text-center text-[11px] text-muted-foreground">
                        By continuing, you agree to Fashion&rsquo;s{" "}
                        <Link href="/about" className="underline hover:text-foreground">
                            Terms of Service
                        </Link>{" "}
                        and{" "}
                        <Link href="/about" className="underline hover:text-foreground">
                            Privacy Policy
                        </Link>
                        .
                    </p>
                </div>
            </div>
        </Frontendlayout>
    );
}
