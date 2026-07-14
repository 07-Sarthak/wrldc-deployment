import { useState, useEffect } from 'react';
import { Search, Eye, Clock } from 'lucide-react';
import { filterBySearch } from '../../utils/search';
import { STATUS_LABELS } from '../../utils/constants';
import Table from '../../components/common/Table';
import Button from '../../components/common/Button';
import TicketDetailsModal from '../../components/common/TicketDetailsModal';
import TicketHistoryModal from '../../components/common/TicketHistoryModal';
import { ticketsAPI } from '../../api/tickets';
import { useToast } from '../../context/ToastContext';

const AllTickets = () => {
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [selectedTicketId, setSelectedTicketId] = useState(null);
    const [selectedTicketNumber, setSelectedTicketNumber] = useState('');
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [showHistoryModal, setShowHistoryModal] = useState(false);
    const toast = useToast();

    useEffect(() => {
        fetchTickets();
    }, []);

    const fetchTickets = async () => {
        try {
            setLoading(true);
            const data = await ticketsAPI.getTickets();
            if (data.success) {
                setTickets(data.data || []);
            }
        } catch (error) {
            console.error('Error fetching tickets:', error);
            toast.error('Failed to load tickets');
            setTickets([]);
        } finally {
            setLoading(false);
        }
    };

    const handleViewTicket = (ticketId) => {
        setSelectedTicketId(ticketId);
        setShowDetailsModal(true);
    };

    const handleViewHistory = (ticket) => {
        setSelectedTicketId(ticket.id);
        setSelectedTicketNumber(ticket.ticketNumber);
        setShowHistoryModal(true);
    };

    const columns = [
        {
            key: 'ticketNumber',
            label: 'Ticket #',
        },
        {
            key: 'subject',
            label: 'Subject',
        },
        {
            key: 'creator',
            label: 'Creator',
            render: (value) => value?.name || 'N/A'
        },
        {
            key: 'department',
            label: 'Dept',
            render: (value) => value?.name || 'N/A'
        },
        {
            key: 'status',
            label: 'Status',
            render: (value) => (
                <span className={`px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${value === 'SUBMITTED' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300' :
                    value === 'ASSIGNED' ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-PURPLE' :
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
                <span className={`px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${value === 'CRITICAL' ? 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300' :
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
            label: 'Assignee',
            render: (value) => value?.name || 'Unassigned'
        },
        {
            key: 'actions',
            label: 'Actions',
            render: (_, row) => (
                <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => handleViewTicket(row.id)} title="View Details">
                        <Eye className="w-4 h-4" />
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => handleViewHistory(row)} title="View History">
                        <Clock className="w-4 h-4" />
                    </Button>
                </div>
            )
        },
    ];

    const fieldsToSearch = [
        'ticketNumber',
        'subject',
        'description',
        'status',
        'priority',
        'department.name',
        'category.name',
        'creator.name',
        'assignee.name'
    ];

    const filteredTickets = filterBySearch(tickets || [], searchTerm, fieldsToSearch).filter(ticket => {
        const matchesStatus = statusFilter === 'ALL' || ticket.status === statusFilter;
        return matchesStatus;
    });

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-text-primary dark:text-white">
                    All Tickets
                </h1>
                <p className="text-text-secondary dark:text-gray-400 mt-1">
                    View and manage all tickets across all departments
                </p>
            </div>

            {/* Search & Filters */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 border border-border dark:border-gray-700">
                <div className="flex gap-4">
                    <div className="flex-1 relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-text-secondary dark:text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search tickets..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-border dark:border-gray-700 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none bg-white dark:bg-gray-900 text-text-primary dark:text-white"
                        />
                    </div>
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="px-4 py-2 border border-border dark:border-gray-700 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none bg-white dark:bg-gray-900 text-text-primary dark:text-white"
                    >
                        <option value="ALL">All Status</option>
                        <option value="SUBMITTED">Submitted</option>
                        <option value="ASSIGNED">Assigned</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="RESOLVED">Resolved</option>
                        <option value="CLOSED">Closed</option>
                        <option value="REJECTED">Sent Back</option>
                    </select>
                </div>
            </div>

            {/* Tickets Table */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-border dark:border-gray-700 overflow-x-auto">
                <Table
                    columns={columns}
                    data={filteredTickets}
                    loading={loading}
                />
            </div>

            {/* Ticket Details Modal */}
            {selectedTicketId && (
                <TicketDetailsModal
                    isOpen={showDetailsModal}
                    onClose={() => {
                        setShowDetailsModal(false);
                        setSelectedTicketId(null);
                    }}
                    ticketId={selectedTicketId}
                    onUpdate={fetchTickets}
                />
            )}

            {selectedTicketId && (
                <TicketHistoryModal
                    isOpen={showHistoryModal}
                    onClose={() => {
                        setShowHistoryModal(false);
                        setSelectedTicketId(null);
                        setSelectedTicketNumber('');
                    }}
                    ticketId={selectedTicketId}
                    ticketNumber={selectedTicketNumber}
                />
            )}
        </div>
    );
};

export default AllTickets;
