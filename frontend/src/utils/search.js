/**
 * Reusable utility to filter an array of objects based on a search term across multiple fields.
 * 
 * @param {Array} data - The array of objects to filter.
 * @param {string} searchTerm - The search term to filter by.
 * @param {Array} fields - The fields to search in. Supports nested fields (e.g., 'user.name').
 * @returns {Array} - The filtered array.
 */
export const filterBySearch = (data, searchTerm, fields) => {
    if (!searchTerm || !data || data.length === 0) return data;

    const lowerTerm = searchTerm.toLowerCase();

    return data.filter(item => {
        return fields.some(field => {
            // Handle nested fields like 'user.name'
            const value = field.split('.').reduce((obj, key) => obj?.[key], item);

            if (value === null || value === undefined) return false;

            // Convert to string and check if it includes the term
            return String(value).toLowerCase().includes(lowerTerm);
        });
    });
};
