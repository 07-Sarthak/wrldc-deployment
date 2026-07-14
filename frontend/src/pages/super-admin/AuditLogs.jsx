import { useState, useEffect } from 'react';
import { Search, Eye } from 'lucide-react';
import { filterBySearch } from '../../utils/search';
import Table from '../../components/common/Table';
import { useToast } from '../../context/ToastContext';
import axios from '../../api/axios';

const AuditLogs = () => {
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const toast = useToast();

    useEffect(() => {
        fetchAuditLogs();
    }, []);

    const fetchAuditLogs = async () => {
        try {
            setLoading(true);
            const response = await axios.get('/audit');
            if (response.data.success) {
                setLogs(response.data.data || []);
            }
        } catch (error) {
            console.error('Error fetching report / logs:', error);
            toast.error('Failed to load report / logs');
            setLogs([]);
        } finally {
            setLoading(false);
        }
    };

    const columns = [
        {
            key: 'createdAt',
            label: 'Date & Time',
            render: (value) => new Date(value).toLocaleString()
        },
        {
            key: 'user',
            label: 'User',
            render: (value) => value?.name || 'System'
        },
        { key: 'action', label: 'Action' },
        { key: 'description', label: 'Description' },
        {
            key: 'ipAddress',
            label: 'IP Address',
            render: (value) => value || 'N/A'
        },
    ];

    const fieldsToSearch = ['action', 'description', 'ipAddress', 'user.name'];
    const filteredLogs = filterBySearch(logs, searchTerm, fieldsToSearch);

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-text-primary dark:text-white">
                    Report / Logs
                </h1>
                <p className="text-text-secondary dark:text-gray-400 mt-1">
                    Track all system activities and user actions
                </p>
            </div>

            {/* Search */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 border border-border dark:border-gray-700">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-text-secondary dark:text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search report / logs..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-border dark:border-gray-700 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none bg-white dark:bg-gray-900 text-text-primary dark:text-white"
                    />
                </div>
            </div>

            {/* Report / Logs Table */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-border dark:border-gray-700">
                <Table
                    columns={columns}
                    data={filteredLogs}
                    loading={loading}
                />
            </div>
        </div>
    );
};

export default AuditLogs;
