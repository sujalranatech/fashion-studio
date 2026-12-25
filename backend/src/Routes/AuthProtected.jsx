import { useContext } from "react";
import PropTypes from "prop-types";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
const AuthProtected = ({ children }) => {
    const { role, isSessionVerified, loading } = useContext(AuthContext);
    if (!isSessionVerified || loading) return <div className="p-5 text-center" role="status">Checking your session…</div>;
    if (role !== "ADMIN") return <Navigate to="/login" replace />;
    return children;
};
AuthProtected.propTypes = { children: PropTypes.node };
export { AuthProtected };
