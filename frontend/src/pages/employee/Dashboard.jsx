import { useEffect, useState } from 'react';
import { Ticket, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import StatCard from '../../components/common/StatCard';
import axios from '../../api/axios';
import { useToast } from '../../context/ToastContext';

const EmployeeDashboard = () => {
    const [stats, setStats] = useState({
        createdByMe: 0,
        assignedToMe: 0,
        pending: 0,
        resolved: 0,
    });
    const [loading, setLoading] = useState(true);
    const toast = useToast();

    useEffect(() => {
        fetchDashboardStats();
    }, []);

    const fetchDashboardStats = async () => {
        try {
            setLoading(true);
            const response = await axios.get('/dashboard/employee/stats');

            if (response.data.success) {
                const data = response.data.data;

                // Calculate pending (ASSIGNED + IN_PROGRESS)
                const pendingCount = data.myTicketsByStatus
                    .filter(item => ['ASSIGNED', 'IN_PROGRESS'].includes(item.status))
                    .reduce((sum, item) => sum + item.count, 0);

                // Calculate resolved (RESOLVED + CLOSED)
                const resolvedCount = data.myTicketsByStatus
                    .filter(item => ['RESOLVED', 'CLOSED'].includes(item.status))
                    .reduce((sum, item) => sum + item.count, 0);

                setStats({
                    createdByMe: data.ticketsCreatedByMe || 0,
                    assignedToMe: data.ticketsAssignedToMe || 0,
                    pending: pendingCount || 0,
                    resolved: resolvedCount || 0,
                });
            }
        } catch (error) {
            console.error('Error fetching dashboard stats:', error);
            toast.error('Failed to load dashboard statistics');
        } finally {
            setLoading(false);
        }
    };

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
                    Employee Dashboard
                </h1>
                <p className="text-text-secondary dark:text-gray-400 mt-1">
                    Track your tickets and create new ones
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Created by Me"
                    value={stats.createdByMe}
                    icon={Ticket}
                    color="primary"
                />
                <StatCard
                    title="Assigned to Me"
                    value={stats.assignedToMe}
                    icon={AlertCircle}
                    color="warning"
                />
                <StatCard
                    title="Pending"
                    value={stats.pending}
                    icon={Clock}
                    color="error"
                />
                <StatCard
                    title="Resolved"
                    value={stats.resolved}
                    icon={CheckCircle}
                    color="success"
                />
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border border-border dark:border-gray-700">
                <h3 className="text-lg font-semibold text-text-primary dark:text-white mb-4">
                    Quick Actions
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <a
                        href="/employee/create-ticket"
                        className="flex items-center gap-3 p-4 border border-border dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                    >
                        <Ticket className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                        <div>
                            <p className="font-medium text-text-primary dark:text-white">Create New Ticket</p>
                            <p className="text-sm text-text-secondary dark:text-gray-400">Submit a new support request</p>
                        </div>
                    </a>
                    <a
                        href="/employee/my-tickets"
                        className="flex items-center gap-3 p-4 border border-border dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                    >
                        <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-400" />
                        <div>
                            <p className="font-medium text-text-primary dark:text-white">View My Tickets</p>
                            <p className="text-sm text-text-secondary dark:text-gray-400">See all tickets you created</p>
                        </div>
                    </a>
                </div>
            </div>
        </div>
    );
};

export default EmployeeDashboard;
