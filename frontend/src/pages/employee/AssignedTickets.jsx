import { useState, useEffect } from 'react';
import { Search, Eye, Clock } from 'lucide-react';
import { filterBySearch } from '../../utils/search';
import Table from '../../components/common/Table';
import Button from '../../components/common/Button';
import TicketDetailsModal from '../../components/common/TicketDetailsModal';
import TicketHistoryModal from '../../components/common/TicketHistoryModal';
import { ticketsAPI } from '../../api/tickets';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';

const AssignedTickets = () => {
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [selectedTicketId, setSelectedTicketId] = useState(null);
    const [selectedTicketNumber, setSelectedTicketNumber] = useState('');
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [showHistoryModal, setShowHistoryModal] = useState(false);
    const toast = useToast();
    const { user } = useAuth();

    useEffect(() => {
        fetchAssignedTickets();
    }, []);

    const fetchAssignedTickets = async () => {
        try {
            setLoading(true);
            setError(null);
            // Fetch all tickets - backend will filter to show created OR assigned
            const data = await ticketsAPI.getTickets();
            if (data.success) {
                // Filter to show only tickets assigned to the current user
                const assignedOnly = (data.data || []).filter(
                    ticket => ticket.assignedTo === user?.empId
                );
                setTickets(assignedOnly);
            }
        } catch (error) {
            console.error('Error fetching assigned tickets:', error);
            setError('Failed to load assigned tickets');
            toast.error('Failed to load assigned tickets');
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
        { key: 'ticketNumber', label: 'Ticket #' },
        { key: 'subject', label: 'Subject' },
        { key: 'status', label: 'Status' },
        { key: 'priority', label: 'Priority' },
        {
            key: 'creator',
            label: 'Created By',
            render: (value) => value?.name || 'N/A'
        },
        {
            key: 'createdAt',
            label: 'Created',
            render: (value) => value ? new Date(value).toLocaleDateString() : 'N/A'
        },
        {
            key: 'actions',
            label: 'Actions',
            render: (_, row) => (
                <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => handleViewTicket(row.id)} title="View Details">
                        <Eye className="w-4 h-4" />
                        View
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => handleViewHistory(row)} title="View History">
                        <Clock className="w-4 h-4" />
                        History
                    </Button>
                </div>
            )
        },
    ];

    const fieldsToSearch = ['ticketNumber', 'subject', 'description', 'status', 'priority', 'category.name', 'creator.name', 'assignee.name'];
    const filteredTickets = filterBySearch(tickets || [], searchTerm, fieldsToSearch).filter(ticket => {
        const matchesStatus = statusFilter === 'ALL' || ticket.status === statusFilter;
        return matchesStatus;
    });

    if (error) {
        return (
            <div className="space-y-6">
                <div>
                    <h1 className="text-3xl font-bold text-text-primary dark:text-white">
                        Assigned to Me
                    </h1>
                    <p className="text-text-secondary dark:text-gray-400 mt-1">
                        View tickets assigned to you
                    </p>
                </div>
                <div className="bg-red-50 dark:bg-red-900/20 border border-error text-error px-4 py-3 rounded-md">
                    {error}
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-text-primary dark:text-white">
                    Assigned to Me
                </h1>
                <p className="text-text-secondary dark:text-gray-400 mt-1">
                    View and work on tickets assigned to you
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
                        <option value="ASSIGNED">Assigned</option>
                        <option value="IN_PROGRESS">In Progress</option>
                        <option value="RESOLVED">Resolved</option>
                        <option value="CLOSED">Closed</option>
                    </select>
                </div>
            </div>

            {/* Tickets Table */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-border dark:border-gray-700">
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
                    onUpdate={fetchAssignedTickets}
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

export default AssignedTickets;
