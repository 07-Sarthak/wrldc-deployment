import { STATUS_COLORS, PRIORITY_COLORS, STATUS_LABELS } from '../../utils/constants';

const Table = ({ columns, data, loading, onRowClick }) => {
    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-700"></div>
            </div>
        );
    }

    if (!data || data.length === 0) {
        return (
            <div className="text-center py-12 text-text-secondary dark:text-gray-400">
                No data available
            </div>
        );
    }

    const getStatusBadge = (status) => {
        return (
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[status] || 'bg-gray-100 text-gray-800'}`}>
                {STATUS_LABELS[status] || status}
            </span>
        );
    };

    const getPriorityBadge = (priority) => {
        return (
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${PRIORITY_COLORS[priority] || 'bg-gray-100 text-gray-800'}`}>
                {priority}
            </span>
        );
    };

    const renderCell = (column, row) => {
        const value = row[column.key];

        if (column.key === 'status') {
            return getStatusBadge(value);
        }

        if (column.key === 'priority') {
            return getPriorityBadge(value);
        }

        if (column.render) {
            return column.render(value, row);
        }

        return value;
    };

    return (
        <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-border dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-800">
                    <tr>
                        {columns.map((column) => (
                            <th
                                key={column.key}
                                className="px-6 py-3 text-left text-xs font-medium text-text-secondary dark:text-gray-400 uppercase tracking-wider"
                            >
                                {column.label}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-900 divide-y divide-border dark:divide-gray-700">
                    {data.map((row, index) => (
                        <tr
                            key={row.id || index}
                            onClick={() => onRowClick && onRowClick(row)}
                            className={onRowClick ? 'hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer' : ''}
                        >
                            {columns.map((column) => (
                                <td
                                    key={column.key}
                                    className="px-6 py-4 whitespace-nowrap text-sm text-text-primary dark:text-white"
                                >
                                    {renderCell(column, row)}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default Table;
