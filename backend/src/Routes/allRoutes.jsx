import { Navigate } from "react-router-dom";
import Login from "../pages/Authentication/Login";
import UserProfile from "../pages/Authentication/user-profile";
import Dashboard from "../pages/Dashboard/Dashboard";
import Products from "../pages/Ecommerce/Products";
import Orders from "../pages/Ecommerce/Orders";
import Customers from "../pages/Ecommerce/Customers";
import CompanyDetails from "../pages/Setup/CompanyDetails";

const authProtectedRoutes = [
    { path: "/dashboard", component: <Dashboard /> },
    { path: "/products", component: <Products /> },
    { path: "/orders", component: <Orders /> },
    { path: "/customers", component: <Customers /> },
    { path: "/company-details", component: <CompanyDetails /> },
    { path: "/profile", component: <UserProfile /> },

    {
        path: "/",
        exact: true,
        component: <Navigate to="/dashboard" />,
    },
    { path: "*", component: <Navigate to="/dashboard" /> },
];

const publicRoutes = [
    { path: "/", component: <Login /> },
];

export { authProtectedRoutes, publicRoutes };
