import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { STATUS_LABELS } from '../../utils/constants';

const COLORS = {
    SUBMITTED: '#3B82F6',
    ASSIGNED: '#8B5CF6',
    IN_PROGRESS: '#F59E0B',
    RESOLVED: '#10B981',
    CLOSED: '#6B7280',
    REJECTED: '#EF4444',
};

const TicketsByStatusChart = ({ data }) => {
    if (!data || data.length === 0) {
        return (
            <div className="flex items-center justify-center h-64 text-text-secondary dark:text-gray-400">
                No data available
            </div>
        );
    }

    const chartData = data.map((item) => ({
        name: STATUS_LABELS[item.status] || item.status,
        value: item.count,
        statusKey: item.status,
    }));

    return (
        <ResponsiveContainer width="100%" height={300}>
            <PieChart>
                <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                >
                    {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[entry.statusKey] || '#8884d8'} />
                    ))}
                </Pie>
                <Tooltip />
                <Legend />
            </PieChart>
        </ResponsiveContainer>
    );
};

export default TicketsByStatusChart;
