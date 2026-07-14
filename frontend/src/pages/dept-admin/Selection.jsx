import { useNavigate } from 'react-router-dom';
import { Ticket, Package } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Selection = () => {
    const navigate = useNavigate();
    const { user } = useAuth();

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
            <div className="max-w-4xl w-full">
                <div className="text-center mb-12">
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                        Welcome, {user?.name}
                    </h1>
                    <p className="text-gray-600 dark:text-gray-400">
                        Please select a module to proceed
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Ticket Management Card */}
                    <div
                        onClick={() => navigate('/dept-admin/dashboard')}
                        className="bg-white dark:bg-gray-800 rounded-xl p-8 shadow-lg hover:shadow-2xl hover:scale-105 transition-all duration-300 cursor-pointer border border-gray-200 dark:border-gray-700 group"
                    >
                        <div className="flex flex-col items-center text-center space-y-4">
                            <div className="p-4 bg-primary-100 dark:bg-primary-900/20 rounded-full group-hover:bg-primary-200 dark:group-hover:bg-primary-900/40 transition-colors">
                                <Ticket className="w-12 h-12 text-primary-700 dark:text-primary-400" />
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                                Ticket Management
                            </h2>
                            <p className="text-gray-500 dark:text-gray-400">
                                Manage tickets, view dashboard, and handle employee requests
                            </p>
                        </div>
                    </div>

                    {/* Asset Management Card */}
                    <div
                        onClick={() => navigate('/dept-admin/asset-dashboard')}
                        className="bg-white dark:bg-gray-800 rounded-xl p-8 shadow-lg hover:shadow-2xl hover:scale-105 transition-all duration-300 cursor-pointer border border-gray-200 dark:border-gray-700 group"
                    >
                        <div className="flex flex-col items-center text-center space-y-4">
                            <div className="p-4 bg-purple-100 dark:bg-purple-900/20 rounded-full group-hover:bg-purple-200 dark:group-hover:bg-purple-900/40 transition-colors">
                                <Package className="w-12 h-12 text-purple-700 dark:text-purple-400" />
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                                Asset Management
                            </h2>
                            <p className="text-gray-500 dark:text-gray-400">
                                Inventory tracking, asset allocation, and maintenance logs
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Selection;
