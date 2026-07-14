import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const COLORS = {
    LOW: '#6B7280',
    MEDIUM: '#3B82F6',
    HIGH: '#F97316',
    CRITICAL: '#EF4444',
};

const TicketsByPriorityChart = ({ data }) => {
    if (!data || data.length === 0) {
        return (
            <div className="flex items-center justify-center h-64 text-text-secondary dark:text-gray-400">
                No data available
            </div>
        );
    }

    const chartData = data.map((item) => ({
        priority: item.priority,
        count: item.count,
        fill: COLORS[item.priority] || '#8884d8',
    }));

    return (
        <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="priority" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" fill="#8884d8" />
            </BarChart>
        </ResponsiveContainer>
    );
};

export default TicketsByPriorityChart;
