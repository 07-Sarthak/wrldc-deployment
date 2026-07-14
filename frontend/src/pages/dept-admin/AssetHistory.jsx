import { useState, useEffect } from 'react';
import { History, Search, ArrowRight, Package } from 'lucide-react';
import { assetsAPI } from '../../api/assets';
import { useToast } from '../../context/ToastContext';

const ACTION_BADGES = {
    CREATED: 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300',
    UPDATED: 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300',
    ASSIGNED: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/20 dark:text-indigo-300',
    RETURNED: 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-300',
    DELETED: 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300',
};

const AssetHistory = () => {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const toast = useToast();

    useEffect(() => {
        fetchHistory();
    }, [page]);

    const fetchHistory = async () => {
        try {
            setLoading(true);
            const data = await assetsAPI.getAssetHistory({ page, limit: 50 });
            if (data.success) {
                setHistory(data.history || []);
                if (data.pagination) {
                    setTotalPages(data.pagination.totalPages || 1);
                }
            }
        } catch (error) {
            console.error('Error fetching asset history:', error);
            toast.error('Failed to load asset history');
        } finally {
            setLoading(false);
        }
    };

    // Filter history based on local search term
    const filteredHistory = history.filter((h) => {
        if (!searchTerm) return true;
        const term = searchTerm.toLowerCase();
        return (
            h.action?.toLowerCase().includes(term) ||
            h.fieldName?.toLowerCase().includes(term) ||
            h.newValue?.toLowerCase().includes(term) ||
            h.previousValue?.toLowerCase().includes(term) ||
            h.asset?.name?.toLowerCase().includes(term) ||
            (h.asset?.assetNo || h.asset?.assetTag)?.toLowerCase().includes(term) ||
            h.performer?.name?.toLowerCase().includes(term)
        );
    });

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-text-primary dark:text-white flex items-center gap-2">
                    <History className="w-8 h-8 text-purple-700 dark:text-purple-400" />
                    Asset Activity History
                </h1>
                <p className="text-text-secondary dark:text-gray-400 mt-1">
                    Complete audit trail of all department asset modifications, assignments, and returns
                </p>
            </div>

            {/* Search */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 border border-border dark:border-gray-700">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search logs by asset, action, details or performer..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-border dark:border-gray-700 rounded-md bg-white dark:bg-gray-900 text-text-primary dark:text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                    />
                </div>
            </div>

            {/* Table */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-border dark:border-gray-700 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-border dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-800">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary dark:text-gray-400 uppercase tracking-wider">Date & Time</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary dark:text-gray-400 uppercase tracking-wider">Asset</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary dark:text-gray-400 uppercase tracking-wider">Action</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary dark:text-gray-400 uppercase tracking-wider">Details</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary dark:text-gray-400 uppercase tracking-wider">Performed By</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-900 divide-y divide-border dark:divide-gray-700">
                            {loading ? (
                                <tr>
                                    <td colSpan="5" className="px-6 py-12 text-center">
                                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-700 mx-auto"></div>
                                    </td>
                                </tr>
                            ) : filteredHistory.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="px-6 py-12 text-center text-text-secondary dark:text-gray-400">
                                        <History className="w-12 h-12 mx-auto mb-3 opacity-50 text-gray-400" />
                                        <p>No activity logs found</p>
                                    </td>
                                </tr>
                            ) : (
                                filteredHistory.map((h, idx) => (
                                    <tr key={h.id || idx} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-text-secondary dark:text-gray-400">
                                            {new Date(h.createdAt).toLocaleString()}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {h.asset ? (
                                                <div>
                                                    <p className="text-sm font-medium text-text-primary dark:text-white">{h.asset.name}</p>
                                                    <p className="text-xs font-mono text-purple-700 dark:text-purple-400">{h.asset.assetNo || h.asset.assetTag}</p>
                                                </div>
                                            ) : (
                                                <span className="text-gray-400 italic">Deleted Asset</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${ACTION_BADGES[h.action] || 'bg-gray-100 text-gray-800'}`}>
                                                {h.action}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-text-primary dark:text-white">
                                            {h.fieldName ? (
                                                <div>
                                                    <span className="font-semibold text-xs text-gray-500 uppercase tracking-wider block mb-1">
                                                        Modified: {h.fieldName}
                                                    </span>
                                                    {h.previousValue && h.newValue ? (
                                                        <span className="flex items-center gap-1.5 flex-wrap">
                                                            <span className="font-mono bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded text-xs">{h.previousValue}</span>
                                                            <ArrowRight className="w-3.5 h-3.5 text-gray-400" />
                                                            <span className="font-mono bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded text-xs font-semibold">{h.newValue}</span>
                                                        </span>
                                                    ) : h.newValue ? (
                                                        <span>New: <span className="font-mono bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded text-xs">{h.newValue}</span></span>
                                                    ) : h.previousValue ? (
                                                        <span>Removed: <span className="font-mono bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded text-xs">{h.previousValue}</span></span>
                                                    ) : (
                                                        '-'
                                                    )}
                                                </div>
                                            ) : (
                                                <span>{h.newValue || h.notes || 'Activity performed'}</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-text-primary dark:text-white">
                                            {h.performer ? (
                                                <div>
                                                    <p className="font-medium">{h.performer.name}</p>
                                                    <p className="text-xs text-gray-400">ID: {h.performer.empId}</p>
                                                </div>
                                            ) : (
                                                <span className="text-gray-400">System</span>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="px-6 py-4 bg-gray-50 dark:bg-gray-800/50 border-t border-border dark:border-gray-700 flex justify-between items-center">
                        <button
                            disabled={page === 1}
                            onClick={() => setPage(page - 1)}
                            className="px-3 py-1.5 bg-white dark:bg-gray-800 border border-border dark:border-gray-700 text-xs font-semibold rounded hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50"
                        >
                            Previous
                        </button>
                        <span className="text-xs text-text-secondary dark:text-gray-400">
                            Page {page} of {totalPages}
                        </span>
                        <button
                            disabled={page === totalPages}
                            onClick={() => setPage(page + 1)}
                            className="px-3 py-1.5 bg-white dark:bg-gray-800 border border-border dark:border-gray-700 text-xs font-semibold rounded hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50"
                        >
                            Next
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AssetHistory;
