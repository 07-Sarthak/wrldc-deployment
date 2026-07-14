import { useEffect, useState } from 'react';
import { Package, Monitor, CheckCircle, Wrench, Plus, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Table from '../../components/common/Table';
import { assetsAPI } from '../../api/assets';
import { useToast } from '../../context/ToastContext';

const STATUS_STYLES = {
    AVAILABLE: 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300',
    ASSIGNED: 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300',
    UNDER_MAINTENANCE: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300',
    RETIRED: 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300',
};

const AssetDashboard = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        totalAssets: 0,
        assigned: 0,
        available: 0,
        underMaintenance: 0,
    });
    const [recentAssets, setRecentAssets] = useState([]);
    const toast = useToast();

    useEffect(() => {
        fetchDashboard();
    }, []);

    const fetchDashboard = async () => {
        try {
            setLoading(true);
            const data = await assetsAPI.getDashboard();
            if (data.success) {
                setStats(data.data?.stats || {
                    totalAssets: 0,
                    assigned: 0,
                    available: 0,
                    underMaintenance: 0,
                });
                setRecentAssets(data.data?.recentAssets || []);
            }
        } catch (error) {
            console.error('Error fetching dashboard:', error);
            toast.error('Failed to load dashboard data');
        } finally {
            setLoading(false);
        }
    };

    const columns = [
        { key: 'name', label: 'Name' },
        { key: 'assetNo', label: 'Asset No.', render: (value, row) => row.assetNo || row.assetTag },
        { key: 'serialNumber', label: 'Serial No.' },
        { key: 'financeAssetNo', label: 'Fin. Asset No.', render: (value) => value || '—' },
        {
            key: 'assignee',
            label: 'Assigned To',
            render: (value) => value ? value.name : <span className="text-gray-400 italic">Unassigned</span>,
        },
        {
            key: 'updatedAt',
            label: 'Assign Date & Time',
            render: (value, row) => row.status === 'ASSIGNED' ? new Date(value).toLocaleString('en-IN') : '—'
        },
        {
            key: 'purchaseCost',
            label: 'Cost',
            render: (value) => value ? `₹${Number(value).toLocaleString('en-IN')}` : '—'
        }
    ];

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-700"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-text-primary dark:text-white">
                        Asset Management Dashboard
                    </h1>
                    <p className="text-text-secondary dark:text-gray-400 mt-1">
                        Overview of your department's IT assets
                    </p>
                </div>
                <button
                    onClick={() => navigate('/dept-admin/assets')}
                    className="flex items-center gap-2 bg-purple-700 hover:bg-purple-800 text-white px-4 py-2 rounded-lg transition-colors"
                >
                    <Plus className="w-5 h-5" />
                    Add Asset
                </button>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border border-border dark:border-gray-700">
                    <div className="flex items-center justify-between">
                        <div className="flex-1">
                            <p className="text-sm font-medium text-text-secondary dark:text-gray-400 mb-1">Total Assets</p>
                            <p className="text-3xl font-bold text-text-primary dark:text-white">{stats.totalAssets}</p>
                        </div>
                        <div className="p-3 rounded-lg bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300">
                            <Package className="w-8 h-8" />
                        </div>
                    </div>
                </div>
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border border-border dark:border-gray-700">
                    <div className="flex items-center justify-between">
                        <div className="flex-1">
                            <p className="text-sm font-medium text-text-secondary dark:text-gray-400 mb-1">Assigned</p>
                            <p className="text-3xl font-bold text-text-primary dark:text-white">{stats.assigned}</p>
                        </div>
                        <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300">
                            <Monitor className="w-8 h-8" />
                        </div>
                    </div>
                </div>
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border border-border dark:border-gray-700">
                    <div className="flex items-center justify-between">
                        <div className="flex-1">
                            <p className="text-sm font-medium text-text-secondary dark:text-gray-400 mb-1">Available</p>
                            <p className="text-3xl font-bold text-text-primary dark:text-white">{stats.available}</p>
                        </div>
                        <div className="p-3 rounded-lg bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300">
                            <CheckCircle className="w-8 h-8" />
                        </div>
                    </div>
                </div>
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border border-border dark:border-gray-700">
                    <div className="flex items-center justify-between">
                        <div className="flex-1">
                            <p className="text-sm font-medium text-text-secondary dark:text-gray-400 mb-1">Maintenance</p>
                            <p className="text-3xl font-bold text-text-primary dark:text-white">{stats.underMaintenance}</p>
                        </div>
                        <div className="p-3 rounded-lg bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-300">
                            <Wrench className="w-8 h-8" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Recent Assets Table */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-border dark:border-gray-700">
                <div className="p-6 border-b border-border dark:border-gray-700 flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-text-primary dark:text-white">
                        Recent Assets
                    </h3>
                    <button
                        onClick={() => navigate('/dept-admin/assets')}
                        className="flex items-center gap-1 text-sm text-purple-700 dark:text-purple-400 hover:underline"
                    >
                        View All <ArrowRight className="w-4 h-4" />
                    </button>
                </div>
                <Table columns={columns} data={recentAssets} loading={false} />
            </div>
        </div>
    );
};

export default AssetDashboard;
