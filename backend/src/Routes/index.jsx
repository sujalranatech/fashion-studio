import { useContext } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import NonAuthLayout from "../Layouts/NonAuthLayout";
import VerticalLayout from "../Layouts/index";
import { authProtectedRoutes } from "./allRoutes";
import { AuthProtected } from "./AuthProtected";
import { AuthContext } from "../context/AuthContext";
import Login from "../pages/Authentication/Login";
export default function Index() {
    const { role, isSessionVerified } = useContext(AuthContext);
    if (!isSessionVerified) return <div className="p-5 text-center" role="status">Checking your session…</div>;
    const login = role === "ADMIN" ? <Navigate to="/dashboard" replace /> : <NonAuthLayout><Login /></NonAuthLayout>;
    return <Routes>
        <Route path="/" element={login} />
        <Route path="/login" element={login} />
        <Route element={<AuthProtected><VerticalLayout /></AuthProtected>}>
            {authProtectedRoutes.filter(route => route.path !== "/" && route.path !== "*").map(route => <Route key={route.path} path={route.path} element={route.component} />)}
        </Route>
        <Route path="*" element={<Navigate to={role === "ADMIN" ? "/dashboard" : "/login"} replace />} />
    </Routes>;
}
