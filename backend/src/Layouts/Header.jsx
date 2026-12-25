import { storefrontHref } from "../publicPaths";
import React from "react";
import ProfileDropdown from "../Components/Common/ProfileDropdown";

const Header = () => {
    const handleHorizontalLayout = () => {
        console.log("Layout: horizontal");
        document.body.classList.contains("menu")
            ? document.body.classList.remove("menu")
            : document.body.classList.add("menu");
    };

    const handleVerticalLayout = (windowSize) => {
        console.log("Layout: vertical");
        if (windowSize < 1025 && windowSize > 767) {
            console.log("Window size 767-1025: toggling sm/''");
            document.body.classList.remove("vertical-sidebar-enable");
            if (document.documentElement.dataset.sidebarSize === "sm") {
                document.documentElement.dataset.sidebarSize = "";
            } else {
                document.documentElement.dataset.sidebarSize = "sm";
            }
        } else if (windowSize > 1025) {
            console.log("Window size >1025: toggling lg/sm");
            document.body.classList.remove("vertical-sidebar-enable");
            const currentSize =
                document.documentElement.dataset.sidebarSize;
            console.log("Current sidebar size:", currentSize);

            if (currentSize === "lg" || !currentSize) {
                console.log("Setting to sm");
                document.documentElement.dataset.sidebarSize = "sm";
            } else {
                console.log("Setting to lg");
                document.documentElement.dataset.sidebarSize = "lg";
            }

            const newSize =
                document.documentElement.dataset.sidebarSize;
            console.log("New sidebar size:", newSize);
        } else if (windowSize <= 767) {
            console.log("Window size <=767: mobile");
            document.body.classList.toggle("vertical-sidebar-enable");
            document.documentElement.dataset.sidebarSize = "lg";
        }
    };

    const handleTwoColumnLayout = () => {
        console.log("Layout: twocolumn");
        document.body.classList.contains("twocolumn-panel")
            ? document.body.classList.remove("twocolumn-panel")
            : document.body.classList.add("twocolumn-panel");
    };

    const toogleMenuBtn = () => {
        console.log("🍔 Hamburger button clicked!");
        const windowSize = document.documentElement.clientWidth;
        console.log("Window size:", windowSize);

        if (windowSize > 767)
            document.querySelector(".hamburger-icon").classList.toggle("open");

        const layout = document.documentElement.dataset.layout;

        if (layout === "horizontal") {
            handleHorizontalLayout();
        } else if (layout === "vertical") {
            handleVerticalLayout(windowSize);
        } else if (layout === "twocolumn") {
            handleTwoColumnLayout();
        }
    };
    return (
        <header id="page-topbar" className="admin-topbar">
            <div className="">
                <div
                    className="d-flex align-items-center justify-content-between"
                
                >
                    <div className="d-flex">
                        <button
                            onClick={toogleMenuBtn}
                            type="button"
                            className="btn btn-sm px-3 fs-16 header-item vertical-menu-btn topnav-hamburger"
                            aria-label="Toggle navigation"
                            id="topnav-hamburger-icon"
                        >
                            <span className="hamburger-icon">
                                <span></span>
                                <span></span>
                                <span></span>
                            </span>
                        </button>
                    </div>

                    <div className="d-flex align-items-center">
                        {/* Link to Live Frontend Store */}
                        <a
                            href={storefrontHref()}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-sm btn-outline-primary d-flex align-items-center gap-1 me-3"
                            title="Open Customer-Facing Fashion Store"
                        >
                            <i className="ri-shopping-bag-3-line fs-14"></i>
                            <span className="d-none d-sm-inline">View Store</span>
                        </a>

                        <ProfileDropdown />
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;
