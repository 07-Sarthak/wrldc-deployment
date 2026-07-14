import { LogOut, User, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import ThemeToggle from '../common/ThemeToggle';

const Header = ({ onMenuClick }) => {
    const { user, logout } = useAuth();
    const [showUserMenu, setShowUserMenu] = useState(false);
    const location = useLocation();
    const isAssetMode = location.pathname.startsWith('/dept-admin/asset');

    const handleLogout = async () => {
        await logout();
    };

    return (
        <header className="bg-white dark:bg-gray-800 border-b border-border dark:border-gray-700 sticky top-0 z-10">
            <div className="px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    {/* Left: Menu button + Logo */}
                    <div className="flex items-center gap-4">
                        <button
                            onClick={onMenuClick}
                            className="lg:hidden p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700"
                        >
                            <Menu className="w-6 h-6" />
                        </button>
                        <div className="flex items-center gap-2">
                            <div className={`w-8 h-8 ${isAssetMode ? 'bg-purple-700' : 'bg-primary-700'} rounded-lg flex items-center justify-center`}>
                                <span className="text-white font-bold text-sm">{isAssetMode ? 'A' : 'W'}</span>
                            </div>
                            <div className="hidden sm:block">
                                <h1 className={`text-lg font-bold ${isAssetMode ? 'text-purple-700 dark:text-purple-300' : 'text-primary-700 dark:text-primary-300'}`}>
                                    {isAssetMode ? 'WRLDC Assets' : 'WRLDC Tickets'}
                                </h1>
                            </div>
                        </div>
                    </div>

                    {/* Right: Theme toggle + User menu */}
                    <div className="flex items-center gap-4">
                        <ThemeToggle />

                        <div className="relative">
                            <button
                                onClick={() => setShowUserMenu(!showUserMenu)}
                                className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                            >
                                <div className="w-8 h-8 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center">
                                    <User className="w-5 h-5 text-primary-700 dark:text-primary-300" />
                                </div>
                                <div className="hidden md:block text-left">
                                    <p className="text-sm font-medium text-text-primary dark:text-white">
                                        {user?.name}
                                    </p>
                                    <p className="text-xs text-text-secondary dark:text-gray-400">
                                        {user?.role?.replace('_', ' ')}
                                    </p>
                                </div>
                            </button>

                            {/* Dropdown Menu */}
                            {showUserMenu && (
                                <>
                                    <div
                                        className="fixed inset-0 z-10"
                                        onClick={() => setShowUserMenu(false)}
                                    />
                                    <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-border dark:border-gray-700 py-1 z-20">
                                        <div className="px-4 py-2 border-b border-border dark:border-gray-700">
                                            <p className="text-sm font-medium text-text-primary dark:text-white">
                                                {user?.name}
                                            </p>
                                            <p className="text-xs text-text-secondary dark:text-gray-400">
                                                {user?.email}
                                            </p>
                                        </div>
                                        <button
                                            onClick={handleLogout}
                                            className="w-full px-4 py-2 text-left text-sm text-error hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center gap-2"
                                        >
                                            <LogOut className="w-4 h-4" />
                                            Logout
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;
