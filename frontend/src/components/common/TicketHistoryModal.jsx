import { useState, useEffect } from 'react';
import { X, Clock, User, ChevronRight } from 'lucide-react';
import { ticketsAPI } from '../../api/tickets';
import Modal from './Modal';
import { STATUS_COLORS, STATUS_LABELS } from '../../utils/constants';

const TicketHistoryModal = ({ isOpen, onClose, ticketId, ticketNumber }) => {
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (isOpen && ticketId) {
            fetchHistory();
        }
    }, [isOpen, ticketId]);

    const fetchHistory = async () => {
        try {
            setLoading(true);
            const data = await ticketsAPI.getHistory(ticketId);
            if (data.success) {
                setHistory(data.data || []);
            }
        } catch (error) {
            console.error('Error fetching ticket history:', error);
        } finally {
            setLoading(false);
        }
    };

    const renderActionDescription = (item) => {
        const performerName = item.performer?.name || 'Unknown User';
        const date = new Date(item.createdAt).toLocaleString();

        switch (item.action) {
            case 'CREATED':
                return (
                    <div className="flex flex-col gap-1">
                        <p className="text-sm">
                            <span className="font-semibold text-text-primary dark:text-white">{performerName}</span> created the ticket.
                        </p>
                    </div>
                );
            case 'STATUS_CHANGE':
                return (
                    <div className="flex flex-col gap-1">
                        <p className="text-sm">
                            <span className="font-semibold text-text-primary dark:text-white">{performerName}</span> changed status from{' '}
                            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[item.previousValue]}`}>
                                {STATUS_LABELS[item.previousValue] || item.previousValue}
                            </span>{' '}
                            to{' '}
                            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[item.newValue]}`}>
                                {STATUS_LABELS[item.newValue] || item.newValue}
                            </span>.
                        </p>
                        {item.reason && (
                            <p className="text-sm text-text-secondary dark:text-gray-400 italic mt-1 bg-gray-50 dark:bg-gray-700/50 p-2 rounded">
                                "{item.reason}"
                            </p>
                        )}
                    </div>
                );
            case 'ASSIGNED':
                return (
                    <div className="flex flex-col gap-1">
                        <p className="text-sm">
                            <span className="font-semibold text-text-primary dark:text-white">{performerName}</span> assigned the ticket to{' '}
                            <span className="font-semibold text-text-primary dark:text-white">{item.newValue || 'an employee'}</span>.
                        </p>
                    </div>
                );
            case 'REASSIGNED':
                return (
                    <div className="flex flex-col gap-1">
                        <p className="text-sm">
                            <span className="font-semibold text-text-primary dark:text-white">{performerName}</span> reassigned the ticket to{' '}
                            <span className="font-semibold text-text-primary dark:text-white">{item.newValue || 'an employee'}</span>.
                        </p>
                        {item.reason && (
                            <p className="text-sm text-text-secondary dark:text-gray-400 italic mt-1 bg-gray-50 dark:bg-gray-700/50 p-2 rounded">
                                "{item.reason}"
                            </p>
                        )}
                    </div>
                );
            case 'PRIORITY_CHANGE':
                return (
                    <div className="flex flex-col gap-1">
                        <p className="text-sm">
                            <span className="font-semibold text-text-primary dark:text-white">{performerName}</span> changed priority from <span className="font-medium">{item.previousValue}</span> to <span className="font-medium">{item.newValue}</span>.
                        </p>
                    </div>
                );
            case 'REJECTED':
                return (
                    <div className="flex flex-col gap-1">
                        <p className="text-sm">
                            <span className="font-semibold text-text-primary dark:text-white">{performerName}</span> added a closing remark / sent back the ticket.
                        </p>
                        {item.reason && (
                            <p className="text-sm text-text-secondary dark:text-gray-400 italic mt-1 bg-red-50 dark:bg-red-900/10 p-2 rounded border border-red-100 dark:border-red-900/20">
                                "{item.reason}"
                            </p>
                        )}
                    </div>
                );
            default:
                return (
                    <div className="flex flex-col gap-1">
                        <p className="text-sm">
                            <span className="font-semibold text-text-primary dark:text-white">{performerName}</span> performed action: <span className="font-medium">{item.action}</span>
                            {item.fieldName && <span> on {item.fieldName}</span>}
                        </p>
                        {item.reason && <p className="text-sm text-text-secondary dark:text-gray-400 italic mt-1">"{item.reason}"</p>}
                    </div>
                );
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={`Ticket History - ${ticketNumber || ''}`}
            maxWidth="max-w-2xl"
        >
            <div className="p-1">
                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-700"></div>
                    </div>
                ) : history.length > 0 ? (
                    <div className="relative">
                        {/* Vertical Line */}
                        <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200 dark:bg-gray-700"></div>

                        <div className="space-y-8 relative">
                            {history.map((item, index) => (
                                <div key={item.id} className="flex gap-4 relative">
                                    {/* Icon dot */}
                                    <div className="relative z-10 flex items-center justify-center w-8 h-8 rounded-full bg-white dark:bg-gray-800 border-2 border-primary-500 shadow-sm">
                                        <Clock className="w-4 h-4 text-primary-600 dark:text-primary-400" />
                                    </div>

                                    <div className="flex-1 pt-1">
                                        <div className="flex items-center justify-between mb-1">
                                            <span className="text-xs font-medium text-text-secondary dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded">
                                                {new Date(item.createdAt).toLocaleString()}
                                            </span>
                                            {item.performer?.role && (
                                                <span className="text-[10px] uppercase tracking-wider text-primary-600 dark:text-primary-400 font-bold">
                                                    {item.performer.role.replace('_', ' ')}
                                                </span>
                                            )}
                                        </div>
                                        <div className="bg-white dark:bg-gray-800/50 border border-border dark:border-gray-700 rounded-lg p-3 shadow-sm">
                                            {renderActionDescription(item)}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className="text-center py-12">
                        <Clock className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                        <p className="text-text-secondary dark:text-gray-400">No history found for this ticket.</p>
                    </div>
                )}
            </div>

            <div className="mt-6 flex justify-end">
                <button
                    onClick={onClose}
                    className="px-4 py-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-text-primary dark:text-white rounded-md transition-colors text-sm font-medium"
                >
                    Close
                </button>
            </div>
        </Modal>
    );
};

export default TicketHistoryModal;
