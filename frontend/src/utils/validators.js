/**
 * Reusable validator functions for form field validation.
 * Each validator returns a function that takes (value, formData) and returns an error message or null.
 */

export const required = (label = 'This field') => (value) => {
    if (value === undefined || value === null || String(value).trim() === '') {
        return `${label} is required`;
    }
    return null;
};

export const minLength = (min, label = 'This field') => (value) => {
    if (value && String(value).trim().length < min) {
        return `${label} must be at least ${min} characters`;
    }
    return null;
};

export const maxLength = (max, label = 'This field') => (value) => {
    if (value && String(value).trim().length > max) {
        return `${label} must be at most ${max} characters`;
    }
    return null;
};

export const isEmail = () => (value) => {
    if (!value) return null;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(String(value).trim())) {
        return 'Please enter a valid email address';
    }
    return null;
};

export const isPhone = () => (value) => {
    if (!value || String(value).trim() === '') return null;
    const phoneRegex = /^(\+?[0-9]{1,4}[-\s]?)?[0-9]{10}$/;
    if (!phoneRegex.test(String(value).trim())) {
        return 'Enter a valid 10-digit phone number (e.g. 9876543210 or +91-9876543210)';
    }
    return null;
};

export const passwordStrength = () => (value) => {
    if (!value) return null;
    const val = String(value);
    if (val.length < 8) return 'Password must be at least 8 characters';
    if (!/[A-Z]/.test(val)) return 'Password must contain at least one uppercase letter';
    if (!/[a-z]/.test(val)) return 'Password must contain at least one lowercase letter';
    if (!/[0-9]/.test(val)) return 'Password must contain at least one number';
    if (!/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(val)) return 'Password must contain at least one special character';
    return null;
};

export const selectRequired = (label = 'This field') => (value) => {
    if (!value || value === '') {
        return `Please select a ${label.toLowerCase()}`;
    }
    return null;
};

export const isAlphabetic = (label = 'This field') => (value) => {
    if (!value) return null;
    const alphabeticRegex = /^[A-Za-z\s]+$/;
    if (!alphabeticRegex.test(String(value).trim())) {
        return `${label} must contain only alphabets`;
    }
    return null;
};

export const isNumeric = (label = 'This field') => (value) => {
    if (!value) return null;
    const numericRegex = /^[0-9]+$/;
    if (!numericRegex.test(String(value).trim())) {
        return `${label} must contain only numbers`;
    }
    return null;
};

export const withinRange = (min, max, label = 'This field') => (value) => {
    if (!value) return null;
    const num = Number(value);
    if (isNaN(num) || num < min || num > max) {
        return `${label} must be between ${min} and ${max}`;
    }
    return null;
};

