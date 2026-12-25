/**
 * Companies API Service
 * Handles all company-related API calls
 */
import api from "./index";
import { ENDPOINTS } from "./endpoints";

/**
 * Create a new company
 * @param {FormData} data - Company data with logo/favicon files
 * @returns {Promise}
 */
export const createCompany = async (data) => {
    return api.post(ENDPOINTS.COMPANIES.BASE, data, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });
};

/**
 * Get current user details using session
 * No ID needed - uses session cookie for authentication
 * @returns {Promise}
 */
export const getCurrentUserDetails = async () => {
    return api.get(ENDPOINTS.COMPANIES.ME);
};

/**
 * Get company by ID (for admin use cases)
 * @param {string} id - Company ID
 * @returns {Promise}
 */
export const getCompanyById = async (id) => {
    return api.get(ENDPOINTS.COMPANIES.BY_ID(id));
};

/**
 * Update company
 * @param {string} id - Company ID
 * @param {FormData} data - Updated company data
 * @returns {Promise}
 */
export const updateCompany = async (id, form) => {
    const values = {};
    for (const [key, value] of form.entries()) {
        if (value instanceof File && value.size) {
            const upload = new FormData(); upload.append("file", value);
            const response = await fetch("/api/upload", { method: "POST", body: upload });
            const result = await response.json();
            if (!response.ok || !result.isOk) throw new Error(result.message || "Image upload failed.");
            values[key] = result.url;
        } else if (!(value instanceof File)) values[key] = value;
    }
    return api.put("/api/admin/store-profile", values);
};

/**
 * Update company theme and settings
 * @param {string} id - Company ID
 * @param {Object} settings - Theme configurations (sidebarBgColor, buttonStyle)
 * @returns {Promise}
 */
export const updateCompanySettings = async (id, settings) => {
    return api.put(ENDPOINTS.COMPANIES.BY_ID(id), settings);
};

/**
 * Get public company logo and details (for login page use case)
 * @returns {Promise}
 */
export const getPublicCompanyDetails = async (email = "") => {
    return api.get(`${ENDPOINTS.COMPANIES.PUBLIC}${email ? `?email=${encodeURIComponent(email)}` : ""}`);
};

/**
 * Get all company masters (for super admin use case)
 * @returns {Promise}
 */
export const getCompaniesList = async () => {
    return api.get(ENDPOINTS.COMPANIES.BASE);
};

/**
 * Delete company master profile (for super admin use case)
 * @param {string} id - Company ID
 * @returns {Promise}
 */
export const deleteCompany = async (id) => {
    return api.delete(ENDPOINTS.COMPANIES.BY_ID(id));
};

export default {
    createCompany,
    getCurrentUserDetails,
    getCompanyById,
    updateCompany,
    updateCompanySettings,
    getPublicCompanyDetails,
    getCompaniesList,
    deleteCompany,
};

