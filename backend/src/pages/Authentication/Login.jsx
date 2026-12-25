import { adminAsset } from "../../publicPaths";
import { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
export default function Login() {
    const { getAdmin, sessionError } = useContext(AuthContext);
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);
    async function submit(event) {
        event.preventDefault(); setBusy(true); setError("");
        try {
            const response = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password, admin: true }) });
            const result = await response.json();
            if (!response.ok || !result.isOk) throw new Error(result.message || "Could not sign in.");
            await getAdmin();
            navigate("/dashboard", { replace: true });
        } catch (error) { setError(error.message); }
        finally { setBusy(false); }
    }
    return <main className="min-vh-100 d-flex align-items-center justify-content-center p-3" style={{ background: "#f2f5fa" }}>
        <section className="card border shadow-sm w-100" style={{ maxWidth: 420 }}>
            <div className="card-body p-4 p-sm-5">
                <Link to="/" className="d-inline-flex align-items-center gap-3 text-dark text-decoration-none mb-4">
                    <img src={adminAsset("brand/fs-monogram.png")} alt="" width="42" height="42" /><strong className="fs-20">Fashion Studio</strong>
                </Link>
                <h1 className="fs-24">Admin sign in</h1>
                <p className="text-muted mb-4">Manage your catalog, orders, and customers.</p>
                {(error || sessionError) && <div className="alert alert-danger" role="alert">{error || sessionError}</div>}
                <form onSubmit={submit}>
                    <label className="form-label" htmlFor="admin-email">Email address</label>
                    <input id="admin-email" className="form-control mb-3" type="email" autoComplete="username" required maxLength={254} value={email} onChange={event => setEmail(event.target.value)} />
                    <label className="form-label" htmlFor="admin-password">Password</label>
                    <input id="admin-password" className="form-control mb-4" type="password" autoComplete="current-password" required maxLength={256} value={password} onChange={event => setPassword(event.target.value)} />
                    <button className="btn btn-primary w-100" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
                </form>
                <p className="text-muted small mt-4 mb-0">Administrator access is required.</p>
            </div>
        </section>
    </main>;
}
