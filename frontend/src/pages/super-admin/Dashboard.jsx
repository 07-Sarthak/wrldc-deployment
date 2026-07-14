import { useEffect, useState } from 'react';
import { Users, Building2, Ticket, TrendingUp } from 'lucide-react';
import StatCard from '../../components/common/StatCard';
import TicketsByStatusChart from '../../components/charts/TicketsByStatusChart';
import TicketsByPriorityChart from '../../components/charts/TicketsByPriorityChart';
import { dashboardAPI } from '../../api/dashboard';

const SuperAdminDashboard = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            setLoading(true);
            const data = await dashboardAPI.getSuperAdminStats();
            if (data.success) {
                setStats(data.data);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load statistics');
            console.error('Error fetching stats:', err);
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

    if (error) {
        return (
            <div className="bg-red-50 dark:bg-red-900/20 border border-error text-error px-4 py-3 rounded-md">
                {error}
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div>
                <h1 className="text-3xl font-bold text-text-primary dark:text-white">
                    Super Admin Dashboard
                </h1>
                <p className="text-text-secondary dark:text-gray-400 mt-1">
                    Overview of the entire ticket management system
                </p>
            </div>

            {/* Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <StatCard
                    title="Total Tickets"
                    value={stats?.totalTickets || 0}
                    icon={Ticket}
                    color="primary"
                />
                <StatCard
                    title="Total Users"
                    value={stats?.totalUsers || 0}
                    icon={Users}
                    color="success"
                />
                <StatCard
                    title="Departments"
                    value={stats?.totalDepartments || 0}
                    icon={Building2}
                    color="info"
                />
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border border-border dark:border-gray-700">
                    <h3 className="text-lg font-semibold text-text-primary dark:text-white mb-4">
                        Tickets by Status
                    </h3>
                    <TicketsByStatusChart data={stats?.ticketsByStatus || []} />
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border border-border dark:border-gray-700">
                    <h3 className="text-lg font-semibold text-text-primary dark:text-white mb-4">
                        Tickets by Priority
                    </h3>
                    <TicketsByPriorityChart data={stats?.ticketsByPriority || []} />
                </div>
            </div>

            {/* Tickets by Department */}
            {stats?.ticketsByDepartment && stats.ticketsByDepartment.length > 0 && (
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border border-border dark:border-gray-700">
                    <h3 className="text-lg font-semibold text-text-primary dark:text-white mb-4">
                        Tickets by Department
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {stats.ticketsByDepartment.map((dept) => (
                            <div
                                key={dept.departmentId}
                                className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg"
                            >
                                <p className="text-sm text-text-secondary dark:text-gray-400">
                                    {dept.departmentName}
                                </p>
                                <p className="text-2xl font-bold text-text-primary dark:text-white mt-1">
                                    {dept.count}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default SuperAdminDashboard;
