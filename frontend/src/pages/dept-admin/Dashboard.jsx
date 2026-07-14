import { useEffect, useState } from 'react';
import { Ticket, Users, Clock } from 'lucide-react';
import StatCard from '../../components/common/StatCard';
import Table from '../../components/common/Table';
import axios from '../../api/axios';
import { STATUS_LABELS } from '../../utils/constants';
import { useToast } from '../../context/ToastContext';

const DeptAdminDashboard = () => {
    const [stats, setStats] = useState({
        totalTickets: 0,
        unassignedTickets: 0,
        totalEmployees: 0,
    });
    const [recentTickets, setRecentTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const toast = useToast();

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            // Fetch dashboard stats from correct endpoint
            const response = await axios.get('/dashboard/dept-admin/stats');
            if (response.data.success) {
                const data = response.data.data;
                setStats({
                    totalTickets: data.totalTickets || 0,
                    unassignedTickets: data.unassignedTickets || 0,
                    totalEmployees: data.totalEmployees || 0,
                });
                setRecentTickets(data.recentTickets || []);
            }
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
            toast.error('Failed to load dashboard data');
        } finally {
            setLoading(false);
        }
    };

    const ticketColumns = [
        { key: 'ticketNumber', label: 'Ticket #' },
        { key: 'subject', label: 'Subject' },
        {
            key: 'status',
            label: 'Status',
            render: (value) => (
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${value === 'SUBMITTED' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300' :
                        value === 'ASSIGNED' ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-300' :
                            value === 'IN_PROGRESS' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300' :
                                value === 'RESOLVED' ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300' :
                                    value === 'CLOSED' ? 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300' :
                                        'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300'
                    }`}>
                    {STATUS_LABELS[value] || value}
                </span>
            )
        },
        {
            key: 'priority',
            label: 'Priority',
            render: (value) => (
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${value === 'CRITICAL' ? 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300' :
                        value === 'HIGH' ? 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-300' :
                            value === 'MEDIUM' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300' :
                                'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300'
                    }`}>
                    {value}
                </span>
            )
        },
        {
            key: 'assignee',
            label: 'Assigned To',
            render: (value) => value?.name || 'Unassigned'
        },
        {
            key: 'createdAt',
            label: 'Created',
            render: (value) => new Date(value).toLocaleDateString()
        },
    ];

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-700"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-text-primary dark:text-white">
                    Department Admin Dashboard
                </h1>
                <p className="text-text-secondary dark:text-gray-400 mt-1">
                    Manage your department's tickets and employees
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <StatCard
                    title="Department Tickets"
                    value={stats.totalTickets}
                    icon={Ticket}
                    color="primary"
                />
                <StatCard
                    title="Unassigned"
                    value={stats.unassignedTickets}
                    icon={Clock}
                    color="warning"
                />
                <StatCard
                    title="Total Employees"
                    value={stats.totalEmployees}
                    icon={Users}
                    color="info"
                />
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-border dark:border-gray-700">
                <div className="p-6 border-b border-border dark:border-gray-700">
                    <h3 className="text-lg font-semibold text-text-primary dark:text-white">
                        Recent Department Tickets
                    </h3>
                </div>
                <Table
                    columns={ticketColumns}
                    data={recentTickets}
                    loading={false}
                />
            </div>
        </div>
    );
};

export default DeptAdminDashboard;
