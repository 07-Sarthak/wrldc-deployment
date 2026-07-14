/**
 * FieldError component — renders an inline validation error message below a field.
 */
const FieldError = ({ error }) => {
    if (!error) return null;

    return (
        <p className="text-xs text-red-500 dark:text-red-400 mt-1 animate-fade-in">
            {error}
        </p>
    );
};

export default FieldError;
