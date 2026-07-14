import { useState, useCallback, useRef } from 'react';

/**
 * Custom hook for instant form field validation.
 *
 * @param {Object} rules - Object mapping field names to arrays of validator functions.
 *   Each validator: (value, formData) => errorMessage | null
 * @param {Object} formData - The current form data object.
 * @returns {{ errors, touched, handleBlur, validateField, validateAll, isValid, resetValidation }}
 */
const useFormValidation = (rules, formData) => {
    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState({});
    const touchedRef = useRef({});
    const formDataRef = useRef(formData);

    // Keep formDataRef updated on every render
    formDataRef.current = formData;

    /**
     * Validate a single field and update errors state.
     */
    const validateField = useCallback((fieldName) => {
        const fieldRules = rules[fieldName];
        if (!fieldRules) return null;

        for (const validator of fieldRules) {
            const error = validator(formDataRef.current[fieldName], formDataRef.current);
            if (error) {
                setErrors(prev => ({ ...prev, [fieldName]: error }));
                return error;
            }
        }

        setErrors(prev => {
            const next = { ...prev };
            delete next[fieldName];
            return next;
        });
        return null;
    }, [rules, formData]);

    /**
     * Handle field blur — marks field as touched and validates.
     */
    const handleBlur = useCallback((fieldName) => {
        touchedRef.current[fieldName] = true;
        setTouched(prev => ({ ...prev, [fieldName]: true }));
        validateField(fieldName);
    }, [validateField]);

    /**
     * Handle field change — validates only if already touched.
     */
    const handleChange = useCallback((fieldName) => {
        if (touchedRef.current[fieldName]) {
            // Use setTimeout to validate after state update
            setTimeout(() => validateField(fieldName), 0);
        }
    }, [validateField]);

    /**
     * Validate all fields at once (e.g., on form submit).
     * Returns true if all valid, false otherwise.
     */
    const validateAll = useCallback(() => {
        const newErrors = {};
        const newTouched = {};

        for (const fieldName of Object.keys(rules)) {
            touchedRef.current[fieldName] = true;
            const fieldRules = rules[fieldName];
            for (const validator of fieldRules) {
                const error = validator(formDataRef.current[fieldName], formDataRef.current);
                if (error) {
                    newErrors[fieldName] = error;
                    break;
                }
            }
        }

        setTouched(prev => ({ ...prev, ...newTouched }));
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    }, [rules, formData]);

    /**
     * Check if the form is currently valid (no errors).
     */
    const isValid = Object.keys(errors).length === 0;

    /**
     * Reset all validation state.
     */
    const resetValidation = useCallback(() => {
        setErrors({});
        setTouched({});
        touchedRef.current = {};
    }, []);

    /**
     * Get error for a field (only shown if touched).
     */
    const getFieldError = useCallback((fieldName) => {
        return touched[fieldName] ? errors[fieldName] : null;
    }, [errors, touched]);

    /**
     * Get the border class for a field based on its validation state.
     */
    const getFieldClass = useCallback((fieldName, baseClass) => {
        const error = touched[fieldName] ? errors[fieldName] : null;
        if (error) {
            return baseClass.replace(
                'border-border dark:border-gray-700',
                'border-red-500 dark:border-red-500'
            );
        }
        return baseClass;
    }, [errors, touched]);

    /**
     * Manually set error for a field.
     */
    const setFieldError = useCallback((fieldName, error) => {
        setErrors(prev => ({ ...prev, [fieldName]: error }));
        setTouched(prev => ({ ...prev, [fieldName]: true }));
        touchedRef.current[fieldName] = true;
    }, []);

    /**
     * Clear error for a field.
     */
    const clearFieldError = useCallback((fieldName) => {
        setErrors(prev => {
            const next = { ...prev };
            delete next[fieldName];
            return next;
        });
    }, []);

    return {
        errors,
        touched,
        handleBlur,
        handleChange,
        validateField,
        validateAll,
        isValid,
        resetValidation,
        getFieldError,
        getFieldClass,
        setFieldError,
        clearFieldError,
    };
};

export default useFormValidation;
