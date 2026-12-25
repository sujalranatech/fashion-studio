import React, { useEffect, useState, useContext } from "react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import withRouter from "../../Components/Common/withRouter";
import { MenuContext } from "../../context/MenuContext";
import { AuthContext } from "../../context/AuthContext";

const VerticalLayout = (props) => {
    const { menuData, loading, updateCurrentPagePermissions } =
        useContext(MenuContext);
    const { adminData } = useContext(AuthContext);
    const [expandedItems, setExpandedItems] = useState({});

    const path = props.router.location.pathname;

    // Find parent menu/group IDs for a given URL path
    const findParentIds = (menuItems, targetPath, parentIds = []) => {
        for (const item of menuItems) {
            // Check if this item's URL matches
            if (item.url === targetPath) {
                return parentIds;
            }
            // If this item has children, search recursively
            if (item.children && item.children.length > 0) {
                const found = findParentIds(item.children, targetPath, [...parentIds, item.id]);
                if (found) return found;
            }
            // If this is a menu group with menus
            if (item.menus && item.menus.length > 0) {
                const found = findParentIds(item.menus, targetPath, [...parentIds, item.groupId]);
                if (found) return found;
            }
        }
        return null;
    };

    const activeParents = findParentIds(menuData || [], path) || [];

    useEffect(() => {
        document.body.classList.remove("vertical-sidebar-enable");
        const parentIds = findParentIds(menuData || [], path) || [];
        setExpandedItems(Object.fromEntries(parentIds.map(id => [id, true])));
    }, [path, menuData]);

    // Toggle expanded state for any menu item (accordion behavior - only one open at a time per level)
    // siblingIds contains the IDs of all sibling items at the same level
    const toggleItem = (itemId, siblingIds = []) => {
        setExpandedItems((prev) => {
            const isCurrentlyOpen = prev[itemId];

            if (isCurrentlyOpen) {
                // If we're closing, just toggle this item
                return {
                    ...prev,
                    [itemId]: false,
                };
            } else {
                const newState = { ...prev };
                // Close all sibling items
                siblingIds.forEach((id) => {
                    if (id !== itemId) {
                        newState[id] = false;
                    }
                });
                // Open the clicked item
                newState[itemId] = true;
                return newState;
            }
        });
    };

    // Handle menu item click to update current page permissions
    const handleMenuItemClick = (menuId) => {
        if (menuId) {
            updateCurrentPagePermissions(menuId);
        }
    };

    // Recursive function to render menu items at any nesting level
    // siblingIds contains IDs of all sibling items at this level for accordion behavior
    const renderMenuItem = (item, siblingIds = []) => {
        // Handle edge cases
        if (!item?.name) {
            return null;
        }

        // Exclude the obsolete Add Admin menu item from rendering in the sidebar
        if (item.name === "Add Admin" || item.url === "/employee/add-admin") {
            return null;
        }

        // If this item has children, render a collapsible menu
        if (item.isParent && item.children?.length > 0) {
            // Get sibling IDs for children (for nested accordion behavior)
            const childSiblingIds = item.children
                .filter(
                    (child) =>
                        child.isParent &&
                        child.children?.length > 0
                )
                .map((child) => child.id);

            return (
                <li className="nav-item" key={item.id}>
                    <Link
                        className={`nav-link menu-link ${activeParents.includes(item.id) ? "active-parent" : ""}`}
                        to="#"
                        data-bs-toggle="collapse"
                        onClick={() => toggleItem(item.id, siblingIds)}
                        style={{ justifyContent: " !important" }}
                        aria-expanded={
                            expandedItems[item.id] ? "true" : "false"
                        }
                    >
                        {item.icon ? <i className={item.icon}></i> : null}
                        <span data-key="t-apps">{item.name}</span>
                    </Link>
                    <div
                        className={`menu-dropdown ${expandedItems[item.id] ? "menu-dropdown-open" : ""}`}
                        data-group-name={item.name}
                    >
                        <ul className="nav nav-sm flex-column">
                            {item.children.map((child) =>
                                renderMenuItem(child, childSiblingIds)
                            )}
                        </ul>
                    </div>
                </li>
            );
        }
        // Otherwise, render a regular link
        else {
            return (
                <li className="nav-item" key={item.id}>
                    <Link
                        className={`nav-link ${path === item.url ? "active" : ""}`}
                        aria-current={path === item.url ? "page" : undefined}
                        to={item.url}
                        onClick={() => handleMenuItemClick(item.id)}
                    >
                        {item.icon ? <i className={item.icon}></i> : null}
                        <span data-key="t-apps">{item.name}</span>
                    </Link>
                </li>
            );
        }
    };

    // Function to render a direct link menu group
    const renderDirectLinkMenuGroup = (group) => {
        // Validate the group object has the necessary properties
        if (!group?.groupName || !group?.url) {
            return null;
        }

        return (
            <li className="nav-item" key={group.groupId}>
                <Link
                    className={`nav-link menu-link ${path === group.url ? "active" : ""}`}
                    aria-current={path === group.url ? "page" : undefined}
                    to={group.url}
                    onClick={() => handleMenuItemClick(group.groupId)}
                >
                    {group.icon ? <i className={group.icon}></i> : null}
                    <span data-key="t-apps">{group.groupName}</span>
                </Link>
            </li>
        );
    };

    // Function to render a menu group with its menu items
    // siblingGroupIds contains IDs of all sibling groups for accordion behavior
    const renderMenuGroup = (group, siblingGroupIds = []) => {
        // Check if this is a direct link menu group
        if (group.isLink) {
            return renderDirectLinkMenuGroup(group);
        }

        // Validate the group object has the necessary properties
        if (!group?.groupName || !group?.menus) {
            return null;
        }

        // Get sibling IDs for menu items within this group (for nested accordion behavior)
        const menuSiblingIds = group.menus
            .filter(
                (menu) =>
                    menu.isParent && menu.children?.length > 0
            )
            .map((menu) => menu.id);

        return (
            <li className="nav-item" key={group.groupId}>
                <Link
                    className={`nav-link menu-link ${activeParents.includes(group.groupId) ? "active-parent" : ""}`}
                    to="#"
                    data-bs-toggle="collapse"
                    onClick={() => toggleItem(group.groupId, siblingGroupIds)}
                    aria-expanded={
                        expandedItems[group.groupId] ? "true" : "false"
                    }
                >
                    {group.icon ? <i className={group.icon}></i> : null}
                    <span data-key="t-apps">{group.groupName}</span>
                </Link>

                <div
                    className={`menu-dropdown ${expandedItems[group.groupId] ? "menu-dropdown-open" : ""}`}
                    data-group-name={group.groupName}
                >
                    <ul className="nav nav-sm flex-column">
                        {group?.menus?.map((menu) =>
                            renderMenuItem(menu, menuSiblingIds)
                        )}
                    </ul>
                </div>
            </li>
        );
    };

    const renderMenuContent = () => {
        if (loading) {
            return (
                <li className="nav-item">
                    <span className="nav-link">Loading menus...</span>
                </li>
            );
        }

        if (!Array.isArray(menuData) || menuData.length === 0) {
            return (
                <li className="nav-item">
                    <span className="nav-link">
                        No menu items available.
                    </span>
                </li>
            );
        }

        // Helper to clone and insert Add Admin option dynamically if Super Admin
        const getFilteredMenuData = () => {
            let clonedData = JSON.parse(JSON.stringify(menuData));
            if (adminData?.isSuperAdmin === true) {
                clonedData.forEach(group => {
                    if (group.menus) {
                        group.menus.forEach(menu => {
                            if (menu.name === "Employee Management") {
                                if (!menu.children) menu.children = [];
                                if (!menu.children.some(child => child.id === "add-admin-menu-id")) {
                                    menu.children.push({
                                        id: "add-admin-menu-id",
                                        name: "Add Admin",
                                        url: "/employee/add-admin",
                                        isParent: false
                                    });
                                }
                            }
                            if (menu.children) {
                                menu.children.forEach(subMenu => {
                                    if (subMenu.name === "Employee Management") {
                                        if (!subMenu.children) subMenu.children = [];
                                        if (!subMenu.children.some(child => child.id === "add-admin-menu-id")) {
                                            subMenu.children.push({
                                                id: "add-admin-menu-id",
                                                name: "Add Admin",
                                                url: "/employee/add-admin",
                                                isParent: false
                                            });
                                        }
                                    }
                                });
                            }
                        });
                    }
                });
            }
            return clonedData;
        };

        const processedMenuData = getFilteredMenuData();

        // Get all sibling group IDs for top-level accordion behavior
        const siblingGroupIds = processedMenuData
            .filter(
                (g) =>
                    !g.isLink &&
                    g.menus &&
                    g.menus.length > 0
            )
            .map((g) => g.groupId);

        return (
            <React.Fragment>
                {processedMenuData.map((group) =>
                    renderMenuGroup(group, siblingGroupIds)
                )}
            </React.Fragment>
        );
    };

    return (
        <div className="mb-5">
            {/* menu Items */}
            <li className="menu-title">
                <span
                    data-key="t-menu"
                    style={{ fontSize: "14px", padding: "0px" }}
                >
                    Menu
                </span>
            </li>

            {renderMenuContent()}
        </div>
    );
};

VerticalLayout.propTypes = {
    router: PropTypes.shape({
        location: PropTypes.object.isRequired,
    }).isRequired,
    layoutType: PropTypes.string,
};

export default withRouter(VerticalLayout);
