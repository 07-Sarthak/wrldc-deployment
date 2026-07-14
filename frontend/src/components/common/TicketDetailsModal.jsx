import { useState, useEffect } from 'react';
import { X, Download, Clock, User, Tag, AlertCircle } from 'lucide-react';
import { ticketsAPI } from '../../api/tickets';
import { usersAPI } from '../../api/users';
import { STATUS_COLORS, PRIORITY_COLORS, STATUS_LABELS } from '../../utils/constants';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Button from './Button';
import Modal from './Modal';

const TicketDetailsModal = ({ isOpen, onClose, ticketId, onUpdate }) => {
    const [ticket, setTicket] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isUpdating, setIsUpdating] = useState(false);

    // Admin controls
    const [showReassignModal, setShowReassignModal] = useState(false);
    const [showClosingRemarkModal, setShowClosingRemarkModal] = useState(false);
    const [showResolveModal, setShowResolveModal] = useState(false);
    const [showCloseModal, setShowCloseModal] = useState(false);
    const [employees, setEmployees] = useState([]);
    const [selectedEmployee, setSelectedEmployee] = useState('');
    const [reassignReason, setReassignReason] = useState('');
    const [closingRemark, setClosingRemark] = useState('');
    const [resolveRemark, setResolveRemark] = useState('');
    const [closeRemark, setCloseRemark] = useState('');
    const [adminReply, setAdminReply] = useState('');

    const { user } = useAuth();
    const toast = useToast();

    useEffect(() => {
        if (isOpen && ticketId) {
            fetchTicketDetails();
            if (user?.role !== 'EMPLOYEE') {
                fetchEmployees();
            }
        }
    }, [isOpen, ticketId]);

    const fetchTicketDetails = async () => {
        try {
            setLoading(true);
            const data = await ticketsAPI.getTicket(ticketId);
            console.log('Ticket API response:', data);
            if (data.success) {
                console.log('Setting ticket data:', data.data);
                setTicket(data.data);
            }
        } catch (error) {
            console.error('Error fetching ticket:', error);
        } finally {
            setLoading(false);
        }
    };


    const fetchEmployees = async () => {
        try {
            const data = await usersAPI.getUsers({ role: 'EMPLOYEE' });
            if (data.success) {
                setEmployees(data.data || []);
            }
        } catch (error) {
            console.error('Error fetching employees:', error);
        }
    };

    const handleStatusChange = async (newStatus, remark = '') => {
        try {
            setIsUpdating(true);
            const data = await ticketsAPI.updateStatus(ticketId, newStatus, remark);
            if (data.success) {
                toast.success('Status updated successfully');
                await fetchTicketDetails();
                if (onUpdate) onUpdate();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update status');
        } finally {
            setIsUpdating(false);
        }
    };

    const handleResolve = async () => {
        if (!resolveRemark.trim()) {
            toast.warning('Please enter resolution remarks before marking as resolved');
            return;
        }
        try {
            setIsUpdating(true);
            const data = await ticketsAPI.updateStatus(ticketId, 'RESOLVED', resolveRemark);
            if (data.success) {
                toast.success('Ticket marked as resolved');
                setShowResolveModal(false);
                setResolveRemark('');
                await fetchTicketDetails();
                if (onUpdate) onUpdate();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to resolve ticket');
        } finally {
            setIsUpdating(false);
        }
    };

    const handleCloseTicket = async () => {
        if (!closeRemark.trim()) {
            toast.warning('Please enter closing remarks before closing this ticket');
            return;
        }
        try {
            setIsUpdating(true);
            const data = await ticketsAPI.updateStatus(ticketId, 'CLOSED', closeRemark);
            if (data.success) {
                toast.success('Ticket closed successfully');
                setShowCloseModal(false);
                setCloseRemark('');
                await fetchTicketDetails();
                if (onUpdate) onUpdate();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to close ticket');
        } finally {
            setIsUpdating(false);
        }
    };

    const handlePriorityChange = async (newPriority) => {
        try {
            setIsUpdating(true);
            const data = await ticketsAPI.updatePriority(ticketId, newPriority);
            if (data.success) {
                toast.success('Priority updated successfully');
                await fetchTicketDetails();
                if (onUpdate) onUpdate();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update priority');
        } finally {
            setIsUpdating(false);
        }
    };

    const handleReassign = async () => {
        if (!selectedEmployee) {
            toast.warning('Please select an employee');
            return;
        }
        try {
            setIsUpdating(true);
            const data = ticket.assignedTo
                ? await ticketsAPI.reassignTicket(ticketId, {
                    assigneeId: selectedEmployee,
                    reason: reassignReason
                })
                : await ticketsAPI.assignTicket(ticketId, selectedEmployee);

            if (data.success) {
                toast.success(ticket.assignedTo ? 'Ticket reassigned successfully' : 'Ticket assigned successfully');
                setShowReassignModal(false);
                setSelectedEmployee('');
                setReassignReason('');
                await fetchTicketDetails();
                if (onUpdate) onUpdate();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to reassign ticket');
        } finally {
            setIsUpdating(false);
        }
    };

    const handleSubmitClosingRemark = async () => {
        if (!closingRemark.trim()) {
            toast.warning('Please provide a closing remark');
            return;
        }
        try {
            setIsUpdating(true);
            const data = await ticketsAPI.rejectTicket(ticketId, closingRemark);
            if (data.success) {
                toast.success('Closing remark submitted');
                setShowClosingRemarkModal(false);
                setClosingRemark('');
                await fetchTicketDetails();
                if (onUpdate) onUpdate();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to submit closing remark');
        } finally {
            setIsUpdating(false);
        }
    };

    const handleAddReply = async () => {
        if (!adminReply.trim()) {
            toast.warning('Please enter a reply');
            return;
        }
        try {
            setIsUpdating(true);
            const data = await ticketsAPI.addReply(ticketId, adminReply);
            if (data.success) {
                toast.success('Reply added successfully');
                setAdminReply('');
                await fetchTicketDetails();
                if (onUpdate) onUpdate();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to add reply');
        } finally {
            setIsUpdating(false);
        }
    };

    const handleDownloadAttachment = async (attachmentId, filename) => {
        try {
            const blob = await ticketsAPI.downloadAttachment(ticketId, attachmentId);
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } catch (error) {
            console.error('Error downloading attachment:', error);
            toast.error('Failed to download attachment');
        }
    };

    const canAssigneeUpdate = () => {
        return ticket?.assignedTo && Number(ticket.assignedTo) === Number(user?.empId);
    };

    const isAdmin = () => {
        return user?.role === 'DEPARTMENT_ADMIN' || user?.role === 'SUPER_ADMIN';
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="fixed inset-0 bg-black/50 transition-opacity" onClick={onClose} />

            <div className="flex min-h-full items-center justify-center p-4">
                <div className="relative bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-4xl transform transition-all">
                    {/* Header */}
                    <div className="flex items-center justify-between p-6 border-b border-border dark:border-gray-700">
                        <div>
                            <h3 className="text-xl font-semibold text-text-primary dark:text-white">
                                Ticket Details
                            </h3>
                            {ticket && (
                                <p className="text-sm text-text-secondary dark:text-gray-400 mt-1">
                                    {ticket.ticketNumber}
                                </p>
                            )}
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Content */}
                    <div className="p-6 max-h-[70vh] overflow-y-auto">
                        {loading ? (
                            <div className="flex items-center justify-center py-12">
                                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-700"></div>
                            </div>
                        ) : ticket ? (
                            <div className="space-y-6">
                                {/* Basic Info */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-sm font-medium text-text-secondary dark:text-gray-400">
                                            Status
                                        </label>
                                        <div className="mt-1">
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[ticket.status]}`}>
                                                {STATUS_LABELS[ticket.status] || ticket.status}
                                            </span>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-text-secondary dark:text-gray-400">
                                            Priority
                                        </label>
                                        <div className="mt-1">
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${PRIORITY_COLORS[ticket.priority]}`}>
                                                {ticket.priority}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Subject */}
                                <div>
                                    <label className="text-sm font-medium text-text-secondary dark:text-gray-400">
                                        Subject
                                    </label>
                                    <p className="mt-1 text-text-primary dark:text-white font-medium">
                                        {ticket.subject}
                                    </p>
                                </div>

                                {/* Description */}
                                <div>
                                    <label className="text-sm font-medium text-text-secondary dark:text-gray-400">
                                        Description
                                    </label>
                                    <p className="mt-1 text-text-primary dark:text-white whitespace-pre-wrap">
                                        {ticket.description}
                                    </p>
                                </div>

                                {/* Metadata */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="flex items-center gap-2">
                                        <User className="w-4 h-4 text-text-secondary dark:text-gray-400" />
                                        <div>
                                            <p className="text-xs text-text-secondary dark:text-gray-400">Created By</p>
                                            <p className="text-sm text-text-primary dark:text-white">{ticket.creator?.name}</p>
                                        </div>
                                    </div>
                                    {ticket.assignee && (
                                        <div className="flex items-center gap-2">
                                            <User className="w-4 h-4 text-text-secondary dark:text-gray-400" />
                                            <div>
                                                <p className="text-xs text-text-secondary dark:text-gray-400">Assigned To</p>
                                                <p className="text-sm text-text-primary dark:text-white">{ticket.assignee?.name}</p>
                                            </div>
                                        </div>
                                    )}
                                    <div className="flex items-center gap-2">
                                        <Tag className="w-4 h-4 text-text-secondary dark:text-gray-400" />
                                        <div>
                                            <p className="text-xs text-text-secondary dark:text-gray-400">Category</p>
                                            <p className="text-sm text-text-primary dark:text-white">{ticket.category?.name}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Tag className="w-4 h-4 text-text-secondary dark:text-gray-400" />
                                        <div>
                                            <p className="text-xs text-text-secondary dark:text-gray-400">Department</p>
                                            <p className="text-sm text-text-primary dark:text-white">{ticket.department?.name || 'N/A'}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Clock className="w-4 h-4 text-text-secondary dark:text-gray-400" />
                                        <div>
                                            <p className="text-xs text-text-secondary dark:text-gray-400">Created</p>
                                            <p className="text-sm text-text-primary dark:text-white">
                                                {new Date(ticket.createdAt).toLocaleString()}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Rejection Reason */}
                                {ticket.rejectionReason && (
                                    <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                                        <label className="text-sm font-medium text-red-900 dark:text-red-300 flex items-center gap-2">
                                            <AlertCircle className="w-4 h-4" />
                                            Closing Remark
                                        </label>
                                        <p className="mt-2 text-sm text-red-800 dark:text-red-200 whitespace-pre-wrap">
                                            {ticket.rejectionReason}
                                        </p>
                                    </div>
                                )}

                                {/* Admin Reply */}
                                {ticket.adminReply && (
                                    <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                                        <label className="text-sm font-medium text-blue-900 dark:text-blue-300 flex items-center gap-2">
                                            <AlertCircle className="w-4 h-4" />
                                            Admin Reply
                                        </label>
                                        <p className="mt-2 text-sm text-blue-800 dark:text-blue-200 whitespace-pre-wrap">
                                            {ticket.adminReply}
                                        </p>
                                    </div>
                                )}

                                {/* Attachments */}
                                {ticket.attachments && ticket.attachments.length > 0 && (
                                    <div>
                                        <label className="text-sm font-medium text-text-secondary dark:text-gray-400 mb-2 block">
                                            Attachments
                                        </label>
                                        <div className="space-y-2">
                                            {ticket.attachments.map((attachment) => (
                                                <div
                                                    key={attachment.id}
                                                    className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
                                                >
                                                    <span className="text-sm text-text-primary dark:text-white">
                                                        {attachment.originalName}
                                                    </span>
                                                    <button
                                                        onClick={() => handleDownloadAttachment(attachment.id, attachment.originalName)}
                                                        className="text-primary-700 dark:text-primary-300 hover:underline flex items-center gap-1"
                                                    >
                                                        <Download className="w-4 h-4" />
                                                        Download
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                            </div>
                        ) : (
                            <p className="text-center text-text-secondary dark:text-gray-400">
                                Ticket not found
                            </p>
                        )}
                    </div>

                    {/* Action Buttons */}
                    {ticket && (
                        <div className="border-t border-border dark:border-gray-700 p-6 space-y-4">
                            {/* Employee Actions */}
                            {(canAssigneeUpdate() || isAdmin()) && (
                                <div className="flex gap-3">
                                    {ticket.status === 'ASSIGNED' && (
                                        <>
                                            <Button
                                                onClick={() => handleStatusChange('IN_PROGRESS')}
                                                loading={isUpdating}
                                            >
                                                Start Working
                                            </Button>
                                            <Button
                                                variant="danger"
                                                onClick={() => setShowClosingRemarkModal(true)}
                                            >
                                                Closing Remark
                                            </Button>
                                        </>
                                    )}
                                    {ticket.status === 'IN_PROGRESS' && (
                                        <Button
                                            onClick={() => setShowResolveModal(true)}
                                            variant="success"
                                        >
                                            Mark as Resolved
                                        </Button>
                                    )}
                                </div>
                            )}

                            {/* Admin Actions */}
                            {isAdmin() && (
                                <div className="space-y-4">
                                    {/* Status and Priority */}
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-text-primary dark:text-white mb-2">
                                                Change Status
                                            </label>
                                            <select
                                                value={ticket.status}
                                                onChange={(e) => handleStatusChange(e.target.value)}
                                                disabled={['CLOSED', 'REJECTED'].includes(ticket.status) || isUpdating}
                                                className={`w-full px-4 py-2 border border-border dark:border-gray-700 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none text-text-primary dark:white ${!['CLOSED', 'REJECTED'].includes(ticket.status)
                                                    ? 'bg-white dark:bg-gray-900 cursor-pointer'
                                                    : 'bg-gray-50 dark:bg-gray-700 cursor-not-allowed'
                                                    }`}
                                            >
                                                <option
                                                    value="SUBMITTED"
                                                    disabled={ticket.status !== 'SUBMITTED'}
                                                >
                                                    Submitted
                                                </option>
                                                <option
                                                    value="ASSIGNED"
                                                    disabled={ticket.status !== 'SUBMITTED' && ticket.status !== 'ASSIGNED' && ticket.status !== 'REJECTED'}
                                                >
                                                    Assigned
                                                </option>
                                                <option
                                                    value="IN_PROGRESS"
                                                    disabled={ticket.status !== 'ASSIGNED' && ticket.status !== 'IN_PROGRESS'}
                                                >
                                                    In Progress
                                                </option>
                                                <option
                                                    value="RESOLVED"
                                                    disabled={ticket.status !== 'IN_PROGRESS' && ticket.status !== 'RESOLVED'}
                                                >
                                                    Resolved
                                                </option>
                                                <option
                                                    value="CLOSED"
                                                    disabled={ticket.status !== 'RESOLVED' && ticket.status !== 'CLOSED'}
                                                >
                                                    Closed
                                                </option>
                                                <option
                                                    value="REJECTED"
                                                    disabled={ticket.status === 'CLOSED' || ticket.status === 'REJECTED' || ticket.status === 'RESOLVED'}
                                                >
                                                    Sent Back
                                                </option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-text-primary dark:text-white mb-2">
                                                Change Priority
                                            </label>
                                            <select
                                                value={ticket.priority}
                                                onChange={(e) => handlePriorityChange(e.target.value)}
                                                disabled={isUpdating}
                                                className="w-full px-4 py-2 border border-border dark:border-gray-700 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none bg-white dark:bg-gray-900 text-text-primary dark:text-white"
                                            >
                                                <option value="LOW">Low</option>
                                                <option value="MEDIUM">Medium</option>
                                                <option value="HIGH">High</option>
                                                <option value="CRITICAL">Critical</option>
                                            </select>
                                        </div>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex gap-3 flex-wrap">
                                        {isAdmin() && ticket.status !== 'CLOSED' && (
                                            <Button
                                                variant="outline"
                                                onClick={() => setShowReassignModal(true)}
                                            >
                                                {ticket.assignedTo ? 'Reassign' : 'Assign'}
                                            </Button>
                                        )}
                                        {user?.role === 'DEPARTMENT_ADMIN' && ['SUBMITTED', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED'].includes(ticket.status) && (
                                            <Button
                                                variant="danger"
                                                onClick={() => setShowClosingRemarkModal(true)}
                                            >
                                                Closing Remark
                                            </Button>
                                        )}
                                        {user?.role === 'SUPER_ADMIN' && ticket.status === 'RESOLVED' && (
                                            <Button
                                                variant="success"
                                                onClick={() => setShowCloseModal(true)}
                                            >
                                                Close Ticket
                                            </Button>
                                        )}
                                    </div>

                                    {/* Add Reply - Disabled for Department Admin */}
                                    {user?.role === 'SUPER_ADMIN' && (
                                        <div>
                                            <label className="block text-sm font-medium text-text-primary dark:text-white mb-2">
                                                Add Admin Reply
                                            </label>
                                            <textarea
                                                value={adminReply}
                                                onChange={(e) => setAdminReply(e.target.value)}
                                                rows={3}
                                                className="w-full px-4 py-2 border border-border dark:border-gray-700 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none bg-white dark:bg-gray-900 text-text-primary dark:text-white"
                                                placeholder="Enter your reply to the ticket creator..."
                                            />
                                            <Button
                                                onClick={handleAddReply}
                                                loading={isUpdating}
                                                className="mt-2"
                                                size="sm"
                                            >
                                                Submit Reply
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Reassign Modal */}
            <Modal
                isOpen={showReassignModal}
                onClose={() => setShowReassignModal(false)}
                title={ticket?.assignedTo ? 'Reassign Ticket' : 'Assign Ticket'}
            >
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-text-primary dark:text-white mb-2">
                            Select Employee *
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
                    <div>
                        <label className="block text-sm font-medium text-text-primary dark:text-white mb-2">
                            Reason (Optional)
                        </label>
                        <textarea
                            value={reassignReason}
                            onChange={(e) => setReassignReason(e.target.value)}
                            rows={3}
                            className="w-full px-4 py-2 border border-border dark:border-gray-700 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none bg-white dark:bg-gray-900 text-text-primary dark:text-white"
                            placeholder="Reason for reassignment..."
                        />
                    </div>
                    <div className="flex gap-4 pt-4">
                        <Button onClick={handleReassign} loading={isUpdating}>
                            {ticket?.assignedTo ? 'Reassign Ticket' : 'Assign Ticket'}
                        </Button>
                        <Button
                            variant="secondary"
                            onClick={() => {
                                setShowReassignModal(false);
                                setSelectedEmployee('');
                                setReassignReason('');
                            }}
                        >
                            Cancel
                        </Button>
                    </div>
                </div>
            </Modal>

            {/* Reject / Closing Remark Modal */}
            <Modal
                isOpen={showClosingRemarkModal}
                onClose={() => setShowClosingRemarkModal(false)}
                title="Add Closing Remark"
            >
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-text-primary dark:text-white mb-2">
                            Closing Remark *
                        </label>
                        <textarea
                            value={closingRemark}
                            onChange={(e) => setClosingRemark(e.target.value)}
                            rows={4}
                            className="w-full px-4 py-2 border border-border dark:border-gray-700 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none bg-white dark:bg-gray-900 text-text-primary dark:text-white"
                            placeholder="Please provide a closing remark for this ticket..."
                        />
                    </div>
                    <div className="flex gap-4 pt-4">
                        <Button onClick={handleSubmitClosingRemark} loading={isUpdating} variant="danger">
                            Submit Closing Remark
                        </Button>
                        <Button
                            variant="secondary"
                            onClick={() => {
                                setShowClosingRemarkModal(false);
                                setClosingRemark('');
                            }}
                        >
                            Cancel
                        </Button>
                    </div>
                </div>
            </Modal>

            {/* Employee — Resolve with Remark Modal */}
            <Modal
                isOpen={showResolveModal}
                onClose={() => { setShowResolveModal(false); setResolveRemark(''); }}
                title="Mark as Resolved"
            >
                <div className="space-y-4">
                    <p className="text-sm text-text-secondary dark:text-gray-400">
                        Please provide any resolution remarks before marking this ticket as resolved.
                    </p>
                    <div>
                        <label className="block text-sm font-medium text-text-primary dark:text-white mb-2">
                            Remarks <span className="text-red-500">*</span>
                        </label>
                        <textarea
                            value={resolveRemark}
                            onChange={(e) => setResolveRemark(e.target.value)}
                            rows={4}
                            className="w-full px-4 py-2 border border-border dark:border-gray-700 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none bg-white dark:bg-gray-900 text-text-primary dark:text-white"
                            placeholder="Describe what was done to resolve this ticket..."
                        />
                    </div>
                    <div className="flex gap-4 pt-2">
                        <Button onClick={handleResolve} loading={isUpdating} variant="success">
                            Confirm Resolved
                        </Button>
                        <Button
                            variant="secondary"
                            onClick={() => { setShowResolveModal(false); setResolveRemark(''); }}
                        >
                            Cancel
                        </Button>
                    </div>
                </div>
            </Modal>

            {/* Super Admin — Close Ticket with Remark Modal */}
            <Modal
                isOpen={showCloseModal}
                onClose={() => { setShowCloseModal(false); setCloseRemark(''); }}
                title="Close Ticket"
            >
                <div className="space-y-4">
                    <p className="text-sm text-text-secondary dark:text-gray-400">
                        Add any final remarks before closing this ticket permanently.
                    </p>
                    <div>
                        <label className="block text-sm font-medium text-text-primary dark:text-white mb-2">
                            Closing Remarks <span className="text-red-500">*</span>
                        </label>
                        <textarea
                            value={closeRemark}
                            onChange={(e) => setCloseRemark(e.target.value)}
                            rows={4}
                            className="w-full px-4 py-2 border border-border dark:border-gray-700 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none bg-white dark:bg-gray-900 text-text-primary dark:text-white"
                            placeholder="Any final notes or remarks for closing this ticket..."
                        />
                    </div>
                    <div className="flex gap-4 pt-2">
                        <Button onClick={handleCloseTicket} loading={isUpdating}>
                            Confirm Close
                        </Button>
                        <Button
                            variant="secondary"
                            onClick={() => { setShowCloseModal(false); setCloseRemark(''); }}
                        >
                            Cancel
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default TicketDetailsModal;
