import { useState, useEffect } from 'react';
import Table from '../../components/common/Table';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import TicketDetailsModal from '../../components/common/TicketDetailsModal';
import TicketHistoryModal from '../../components/common/TicketHistoryModal';
import { ticketsAPI } from '../../api/tickets';
import { usersAPI } from '../../api/users';
import { useToast } from '../../context/ToastContext';
import { Search, UserPlus, Eye, Clock } from 'lucide-react';
import { filterBySearch } from '../../utils/search';

const Tickets = () => {
    const [tickets, setTickets] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [showAssignModal, setShowAssignModal] = useState(false);
    const [selectedTicket, setSelectedTicket] = useState(null);
    const [selectedEmployee, setSelectedEmployee] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [showDetailsModal, setShowDetailsModal] = useState(false);
    const [showHistoryModal, setShowHistoryModal] = useState(false);
    const [selectedTicketId, setSelectedTicketId] = useState(null);
    const [selectedTicketNumber, setSelectedTicketNumber] = useState('');
    const toast = useToast();

    useEffect(() => {
        fetchTickets();
        fetchEmployees();
    }, []);

    const fetchTickets = async () => {
        try {
            setLoading(true);
            const data = await ticketsAPI.getTickets({ departmentId: 'current' });
            if (data.success) {
                setTickets(data.data || []);
            }
        } catch (error) {
            toast.error('Failed to load tickets');
            setTickets([]);
        } finally {
            setLoading(false);
        }
    };

    const fetchEmployees = async () => {
        try {
            const data = await usersAPI.getUsers({ role: 'EMPLOYEE', departmentId: 'current' });
            if (data.success) {
                setEmployees(data.data || []);
            }
        } catch (error) {
            console.error('Error fetching employees:', error);
            setEmployees([]);
        }
    };

    const handleAssign = async () => {
        if (!selectedEmployee) {
            toast.warning('Please select an employee');
            return;
        }

        setSubmitting(true);
        try {
            const result = await ticketsAPI.assignTicket(selectedTicket.id, selectedEmployee);
            if (result.success) {
                toast.success('Ticket assigned successfully');
                setShowAssignModal(false);
                setSelectedTicket(null);
                setSelectedEmployee('');
                fetchTickets();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to assign ticket');
        } finally {
            setSubmitting(false);
        }
    };

    const columns = [
        { key: 'ticketNumber', label: 'Ticket #' },
        { key: 'subject', label: 'Subject' },
        { key: 'status', label: 'Status' },
        { key: 'priority', label: 'Priority' },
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
        {
            key: 'actions',
            label: 'Actions',
            render: (_, row) => (
                <div className="flex gap-2">
                    {(row.status === 'SUBMITTED' || row.status === 'REJECTED') && (
                        <Button
                            size="sm"
                            onClick={() => {
                                setSelectedTicket(row);
                                setShowAssignModal(true);
                            }}
                        >
                            <UserPlus className="w-4 h-4" />
                            {row.status === 'REJECTED' ? 'Reassign' : 'Assign'}
                        </Button>
                    )}
                    <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                            setSelectedTicketId(row.id);
                            setShowDetailsModal(true);
                        }}
                        title="View Details"
                    >
                        <Eye className="w-4 h-4" />
                    </Button>
                    <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                            setSelectedTicketId(row.id);
                            setSelectedTicketNumber(row.ticketNumber);
                            setShowHistoryModal(true);
                        }}
                        title="View History"
                    >
                        <Clock className="w-4 h-4" />
                    </Button>
                </div>
            )
        },
    ];

    const fieldsToSearch = ['ticketNumber', 'subject', 'description', 'status', 'priority', 'assignee.name', 'creator.name', 'category.name'];
    const filteredTickets = filterBySearch(tickets || [], searchTerm, fieldsToSearch).filter(ticket => {
        const matchesStatus = statusFilter === 'ALL' || ticket.status === statusFilter;
        return matchesStatus;
    });

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-text-primary dark:text-white">
                    Department Tickets
                </h1>
                <p className="text-text-secondary dark:text-gray-400 mt-1">
                    Manage and assign tickets in your department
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

            {/* Assign Modal */}
            <Modal
                isOpen={showAssignModal}
                onClose={() => {
                    setShowAssignModal(false);
                    setSelectedTicket(null);
                    setSelectedEmployee('');
                }}
                title="Assign Ticket"
            >
                <div className="space-y-4">
                    <div>
                        <p className="text-sm text-text-secondary dark:text-gray-400 mb-2">
                            Ticket: <span className="font-medium text-text-primary dark:text-white">{selectedTicket?.ticketNumber}</span>
                        </p>
                        <p className="text-sm text-text-secondary dark:text-gray-400">
                            Subject: <span className="font-medium text-text-primary dark:text-white">{selectedTicket?.subject}</span>
                        </p>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-text-primary dark:text-white mb-2">
                            Assign to Employee *
                        </label>
                        <select
                            value={selectedEmployee}
                            onChange={(e) => setSelectedEmployee(e.target.value)}
                            className="w-full px-4 py-2 border border-border dark:border-gray-700 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none bg-white dark:bg-gray-900 text-text-primary dark:text-white"
                        >
                            <option value="">Select Employee</option>
                            {employees.map((emp) => (
                                <option key={emp.empId} value={emp.empId}>
                                    {emp.name} ({emp.email})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="flex gap-4 pt-4">
                        <Button onClick={handleAssign} loading={submitting}>
                            Assign Ticket
                        </Button>
                        <Button
                            variant="secondary"
                            onClick={() => {
                                setShowAssignModal(false);
                                setSelectedTicket(null);
                                setSelectedEmployee('');
                            }}
                        >
                            Cancel
                        </Button>
                    </div>
                </div>
            </Modal>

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

export default Tickets;
