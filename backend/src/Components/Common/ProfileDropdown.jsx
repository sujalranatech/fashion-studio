import React, { useState, useContext } from "react";
import {
    Dropdown,
    DropdownItem,
    DropdownMenu,
    DropdownToggle,
} from "reactstrap";


import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import { toast } from "react-toastify";
import { clearStoreCache } from "../../pages/Ecommerce/storeData";
import config from "../../config";

const ProfileDropdown = () => {
    const navigate = useNavigate();
    const { adminData, setAdminData, setRole, role } = useContext(AuthContext);


    const handleLogout = async () => {
        try {
            const response = await fetch("/api/auth/logout", { method: "POST" });
            if (!response.ok) throw new Error("Could not sign out. Please try again.");
            clearStoreCache(); setAdminData(null); setRole(null);
            ["user", "role"].forEach(key => localStorage.removeItem(key));
            sessionStorage.removeItem("authUser"); navigate("/login", { replace: true });
        } catch (error) { toast.error(error.message); }
    };

    //Dropdown Toggle
    const [isProfileDropdown, setIsProfileDropdown] = useState(false);
    const toggleProfileDropdown = () => {
        setIsProfileDropdown(!isProfileDropdown);
    };
    return (
        <Dropdown
            isOpen={isProfileDropdown}
            toggle={toggleProfileDropdown}
            className="ms-sm-3 header-item topbar-user"
        
        >
            <DropdownToggle tag="button" type="button" className="btn">
                <span className="d-flex align-items-center">
                    <span className="admin-user-icon" aria-hidden="true"><i className="ri-user-line" /></span>
                    <span className="text-start ms-xl-2">
                        <span className="d-none d-xl-inline-block ms-1 fw-medium user-name-text">
                            
                            
                            {role}
                        </span>
                        {/* <span className="d-none d-xl-block ms-1 fs-12 text-muted user-name-sub-text">Founder</span> */}
                    </span>
                </span>
            </DropdownToggle>
            <DropdownMenu className="dropdown-menu-end">
                <h6 className="dropdown-header">
                    Account
                </h6>
                <DropdownItem
                    onClick={() => navigate(role === "ADMIN" ? "/company-details" : "/profile")}
                >
                    <i className="mdi mdi-account-circle text-muted fs-16 align-middle me-1"></i>
                    <span className="align-middle">Profile</span>
                </DropdownItem>

                <DropdownItem onClick={handleLogout}>
                    <i className="mdi mdi-logout text-muted fs-16 align-middle me-1"></i>{" "}
                    <span className="align-middle" data-key="t-logout">
                        Logout
                    </span>
                </DropdownItem>
            </DropdownMenu>
        </Dropdown>
    );
};

export default ProfileDropdown;
