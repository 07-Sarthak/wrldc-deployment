import { ClipboardList, UserCheck, RotateCcw, Search } from 'lucide-react';
import { useState, useEffect } from 'react';
import { filterBySearch } from '../../utils/search';
import { assetsAPI } from '../../api/assets';
import { useToast } from '../../context/ToastContext';

const AssetAssignments = () => {
    const [activeAssignments, setActiveAssignments] = useState([]);
    const [pastAssignments, setPastAssignments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const toast = useToast();

    useEffect(() => {
        fetchAssignments();
    }, []);

    const fetchAssignments = async () => {
        try {
            setLoading(true);
            const data = await assetsAPI.getAssignments();
            if (data.success) {
                setActiveAssignments(data.data?.activeAssignments || []);
                setPastAssignments(data.data?.pastAssignments || []);
            }
        } catch (error) {
            console.error('Error fetching assignments:', error);
            toast.error('Failed to load assignments');
        } finally {
            setLoading(false);
        }
    };

    const handleReturn = async (asset) => {
        if (!confirm(`Return asset "${asset.name}" (${asset.assetTag})?`)) return;
        try {
            const result = await assetsAPI.returnAsset(asset.id);
            if (result.success) {
                toast.success('Asset returned successfully');
                fetchAssignments();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to return asset');
        }
    };

    // Filter active assignments
    const filteredActive = activeAssignments.filter((a) => {
        if (!searchTerm) return true;
        const term = searchTerm.toLowerCase();
        return (
            a.name?.toLowerCase().includes(term) ||
            (a.assetNo || a.assetTag)?.toLowerCase().includes(term) ||
            a.assignee?.name?.toLowerCase().includes(term)
        );
    });

    // Filter past assignments
    const filteredPast = pastAssignments.filter((a) => {
        if (!searchTerm) return true;
        const term = searchTerm.toLowerCase();
        return (
            a.asset?.name?.toLowerCase().includes(term) ||
            (a.asset?.assetNo || a.asset?.assetTag)?.toLowerCase().includes(term) ||
            a.previousValue?.toLowerCase().includes(term)
        );
    });

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-700"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-text-primary dark:text-white">Asset Assignments</h1>
                <p className="text-text-secondary dark:text-gray-400 mt-1">Track asset allocation and return history</p>
            </div>

            {/* Search */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 border border-border dark:border-gray-700">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-text-secondary dark:text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search assignments..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-border dark:border-gray-700 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none bg-white dark:bg-gray-900 text-text-primary dark:text-white"
                    />
                </div>
            </div>

            {/* Active Assignments */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-border dark:border-gray-700">
                <div className="p-6 border-b border-border dark:border-gray-700 flex items-center gap-3">
                    <UserCheck className="w-5 h-5 text-green-600 dark:text-green-400" />
                    <h3 className="text-lg font-semibold text-text-primary dark:text-white">
                        Active Assignments ({filteredActive.length})
                    </h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-border dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-800">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary dark:text-gray-400 uppercase tracking-wider">Asset</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary dark:text-gray-400 uppercase tracking-wider">Assigned To</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary dark:text-gray-400 uppercase tracking-wider">Category</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary dark:text-gray-400 uppercase tracking-wider">Last Updated</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary dark:text-gray-400 uppercase tracking-wider">Action</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-900 divide-y divide-border dark:divide-gray-700">
                            {filteredActive.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="px-6 py-8 text-center text-text-secondary dark:text-gray-400">
                                        No active assignments
                                    </td>
                                </tr>
                            ) : (
                                filteredActive.map((a) => (
                                    <tr key={a.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div>
                                                <p className="text-sm font-medium text-text-primary dark:text-white">{a.name}</p>
                                                <p className="text-xs text-purple-600 dark:text-purple-400 font-mono">{a.assetNo || a.assetTag}</p>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-text-primary dark:text-white">
                                            {a.assignee ? `${a.assignee.name} (${a.assignee.empId})` : '-'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-text-secondary dark:text-gray-400">
                                            {a.category?.name || '-'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-text-secondary dark:text-gray-400">
                                            {new Date(a.updatedAt).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <button
                                                onClick={() => handleReturn(a)}
                                                className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-orange-700 bg-orange-50 dark:bg-orange-900/20 dark:text-orange-300 hover:bg-orange-100 dark:hover:bg-orange-900/30 rounded-md transition-colors"
                                            >
                                                <RotateCcw className="w-3 h-3" /> Return
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Past Assignments (History) */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-border dark:border-gray-700">
                <div className="p-6 border-b border-border dark:border-gray-700 flex items-center gap-3">
                    <ClipboardList className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                    <h3 className="text-lg font-semibold text-text-primary dark:text-white">
                        Assignment History ({filteredPast.length})
                    </h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-border dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-800">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary dark:text-gray-400 uppercase tracking-wider">Asset</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary dark:text-gray-400 uppercase tracking-wider">Returned By (Employee)</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary dark:text-gray-400 uppercase tracking-wider">Received By (Admin)</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary dark:text-gray-400 uppercase tracking-wider">Returned Date</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary dark:text-gray-400 uppercase tracking-wider">Status</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-900 divide-y divide-border dark:divide-gray-700">
                            {filteredPast.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="px-6 py-8 text-center text-text-secondary dark:text-gray-400">
                                        No return history yet
                                    </td>
                                </tr>
                            ) : (
                                filteredPast.map((a) => (
                                    <tr key={a.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div>
                                                <p className="text-sm font-medium text-text-primary dark:text-white">{a.asset?.name || '-'}</p>
                                                <p className="text-xs text-purple-600 dark:text-purple-400 font-mono">{a.asset?.assetNo || a.asset?.assetTag || '-'}</p>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-text-primary dark:text-white">
                                            {a.previousValue || '-'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-text-secondary dark:text-gray-400">
                                            {a.performer?.name || '-'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-text-secondary dark:text-gray-400">
                                            {new Date(a.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300">Returned</span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AssetAssignments;
