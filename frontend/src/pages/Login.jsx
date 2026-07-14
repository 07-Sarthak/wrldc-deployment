import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogIn, Loader2 } from 'lucide-react';
import useFormValidation from '../hooks/useFormValidation';
import { required, isEmail, minLength } from '../utils/validators';
import FieldError from '../components/common/FieldError';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const formData = { email, password };

    const rules = {
        email: [required('Identifier')],
        password: [required('Password'), minLength(8, 'Password')],
    };

    const { handleBlur, handleChange, validateAll, getFieldError, getFieldClass } = useFormValidation(rules, formData);

    const inputClass = 'w-full px-4 py-3 border border-border rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none transition';

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateAll()) return;

        setError('');
        setLoading(true);

        try {
            const result = await login(email, password);
            if (result.success) {
                navigate('/');
            } else {
                setError(result.message || 'Login failed');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-700 via-primary-600 to-accent px-4">
            <div className="max-w-md w-full">
                {/* Logo/Header */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-full mb-4 shadow-lg">
                        <LogIn className="w-8 h-8 text-primary-700" />
                    </div>
                    <h1 className="text-3xl font-bold text-white mb-2">
                        WRLDC Ticket System
                    </h1>
                    <p className="text-primary-100">
                        Sign in to manage your tickets
                    </p>
                </div>

                {/* Login Card */}
                <div className="bg-white rounded-lg shadow-2xl p-8">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Error Message */}
                        {error && (
                            <div className="bg-error/10 border border-error text-error px-4 py-3 rounded-md text-sm">
                                {error}
                            </div>
                        )}

                        {/* Email Input */}
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-text-primary mb-2">
                                Email or Employee ID
                            </label>
                            <input
                                id="email"
                                type="text"
                                value={email}
                                onChange={(e) => { setEmail(e.target.value); handleChange('email'); }}
                                onBlur={() => handleBlur('email')}
                                required
                                className={getFieldClass('email', inputClass)}
                                placeholder="Email or Employee ID"
                                disabled={loading}
                            />
                            <FieldError error={getFieldError('email')} />
                        </div>

                        {/* Password Input */}
                        <div>
                            <label htmlFor="password" className="block text-sm font-medium text-text-primary mb-2">
                                Password
                            </label>
                            <input
                                id="password"
                                type="password"
                                value={password}
                                onChange={(e) => { setPassword(e.target.value); handleChange('password'); }}
                                onBlur={() => handleBlur('password')}
                                required
                                className={getFieldClass('password', inputClass)}
                                placeholder="••••••••"
                                disabled={loading}
                            />
                            <FieldError error={getFieldError('password')} />
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-primary-700 hover:bg-primary-800 text-white font-medium py-3 px-4 rounded-md transition duration-200 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    Signing in...
                                </>
                            ) : (
                                <>
                                    <LogIn className="w-5 h-5" />
                                    Sign In
                                </>
                            )}
                        </button>
                    </form>

                    {/* Demo Credentials */}
                    <div className="mt-6 pt-6 border-t border-border">
                        <p className="text-xs text-text-secondary text-center mb-3">
                            Demo Credentials:
                        </p>
                        <div className="space-y-2 text-xs">
                            <div className="bg-gray-50 dark:bg-gray-800 p-2 rounded">
                                <strong>Super Admin:</strong> sujalchalke99@gmail.com (ID: 99999) / Admin@123
                            </div>
                            <div className="bg-gray-50 dark:bg-gray-800 p-2 rounded">
                                <strong>IT Admin:</strong> sarthak@wrldc.in (ID: 10001) / Sarthak@123
                            </div>
                            <div className="bg-gray-50 dark:bg-gray-800 p-2 rounded">
                                <strong>Employee:</strong> aboli@wrldc.in (ID: 10002) / Aboli@123
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <p className="text-center text-primary-100 text-sm mt-6">
                    © 2026 WRLDC Grid India. All rights reserved.
                </p>
            </div>
        </div>
    );
};

export default Login;
