/* eslint-disable react-refresh/only-export-components */
import { createContext, useEffect, useState, useCallback, useMemo } from "react";
import PropTypes from "prop-types";
const AuthContext = createContext();
const AuthProvider = ({ children }) => {
    const [adminData, setAdminData] = useState(null);
    const [role, setRole] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isSessionVerified, setIsSessionVerified] = useState(false);
    const [sessionError, setSessionError] = useState("");
    const getAdmin = useCallback(async () => {
        setSessionError("");
        try {
            const response = await fetch("/api/auth/session", { credentials: "same-origin", cache: "no-store" });
            const payload = await response.json();
            if (!response.ok && response.status !== 401) throw new Error(payload.message || "Could not verify your session.");
            const user = payload.user?.role === "ADMIN" ? payload.user : null;
            let profile = {};
            if (user) {
                const profileResponse = await fetch("/api/admin/store-profile", { cache: "no-store" });
                if (profileResponse.ok) profile = (await profileResponse.json()).data || {};
            }
            setAdminData(user ? { ...user, email: "", companyName: "Fashion Studio", ...profile, role: user.role, employeeName: user.name, emailOffice: user.email, isActive: true } : null);
            setRole(user?.role || null);
            // Legacy browser data no longer grants access.
            ["role", "user"].forEach(key => localStorage.removeItem(key));
            sessionStorage.removeItem("authUser");
        } catch (error) {
            setAdminData(null); setRole(null); setSessionError(error.message);
        } finally { setLoading(false); setIsSessionVerified(true); }
    }, []);
    useEffect(() => {
        getAdmin();
        const expired = () => { setAdminData(null); setRole(null); };
        window.addEventListener("store-session-expired", expired);
        return () => window.removeEventListener("store-session-expired", expired);
    }, [getAdmin]);
    const contextValue = useMemo(() => ({ adminData, setAdminData, getAdmin, role, setRole, loading, isSessionVerified, sessionError }), [adminData, getAdmin, role, loading, isSessionVerified, sessionError]);
    return <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>;
};
AuthProvider.propTypes = { children: PropTypes.node };
export { AuthContext, AuthProvider };
