import { NavLink, useLocation } from 'react-router-dom';
import {
    LayoutDashboard,
    Users,
    Building2,
    FolderTree,
    FileType,
    Ticket,
    FileText,
    Plus,
    List,
    User,
    X,
    Package,
    ArrowLeft,
    ClipboardList,
    History,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ROLES } from '../../utils/constants';

const Sidebar = ({ isOpen, onClose }) => {
    const { user } = useAuth();
    const location = useLocation();

    // Check if current route is an asset management route
    const isAssetMode = location.pathname.startsWith('/dept-admin/asset');

    const superAdminLinks = [
        { to: '/super-admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
        { to: '/super-admin/users', icon: Users, label: 'Users' },
        { to: '/super-admin/departments', icon: Building2, label: 'Departments' },
        { to: '/super-admin/categories', icon: FolderTree, label: 'Categories' },
        { to: '/super-admin/tickets', icon: Ticket, label: 'All Tickets' },
        { to: '/super-admin/audit', icon: FileText, label: 'Report / Logs' },
    ];

    const deptAdminTicketLinks = [
        { to: '/dept-admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
        { to: '/dept-admin/tickets', icon: Ticket, label: 'Tickets' },
        { to: '/dept-admin/employees', icon: Users, label: 'Employees' },
        { to: '/dept-admin/categories', icon: FolderTree, label: 'Categories' },
    ];

    const deptAdminAssetLinks = [
        { to: '/dept-admin/asset-dashboard', icon: LayoutDashboard, label: 'Dashboard' },
        { to: '/dept-admin/assets', icon: Package, label: 'All Assets' },
        { to: '/dept-admin/asset-categories', icon: FolderTree, label: 'Categories' },
        { to: '/dept-admin/asset-assignments', icon: ClipboardList, label: 'Assignments' },
        { to: '/dept-admin/asset-history', icon: History, label: 'Asset History' },
    ];

    const employeeLinks = [
        { to: '/employee/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
        { to: '/employee/create-ticket', icon: Plus, label: 'Create Ticket' },
        { to: '/employee/my-tickets', icon: List, label: 'My Created Tickets' },
        { to: '/employee/assigned-tickets', icon: Ticket, label: 'Assigned to Me' },
        { to: '/employee/profile', icon: User, label: 'My Profile' },
    ];

    // Determine which links to show
    let links;
    if (user?.role === ROLES.SUPER_ADMIN) {
        links = superAdminLinks;
    } else if (user?.role === ROLES.DEPARTMENT_ADMIN) {
        links = isAssetMode ? deptAdminAssetLinks : deptAdminTicketLinks;
    } else {
        links = employeeLinks;
    }

    // Check if IT admin (show back-to-selection link)
    const isITAdmin = user?.role === ROLES.DEPARTMENT_ADMIN && user?.department?.name === 'IT Department';

    return (
        <>
            {/* Mobile Overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-20 lg:hidden"
                    onClick={onClose}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`
          fixed lg:sticky top-0 left-0 z-30 h-screen w-64 bg-white dark:bg-gray-800 border-r border-border dark:border-gray-700
          transform transition-transform duration-200 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
            >
                <div className="flex flex-col h-full">
                    {/* Mobile Close Button */}
                    <div className="lg:hidden flex items-center justify-between p-4 border-b border-border dark:border-gray-700">
                        <h2 className="text-lg font-bold text-primary-700 dark:text-primary-300">
                            Menu
                        </h2>
                        <button
                            onClick={onClose}
                            className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    {/* Module Label for IT Admin */}
                    {isITAdmin && (
                        <div className="px-4 pt-4 pb-2">
                            <div className={`px-3 py-2 rounded-lg text-sm font-medium text-center ${isAssetMode
                                ? 'bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300'
                                : 'bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300'
                                }`}>
                                {isAssetMode ? '📦 Asset Management' : '🎫 Ticket Management'}
                            </div>
                        </div>
                    )}

                    {/* Navigation Links */}
                    <nav className="flex-1 overflow-y-auto p-4">
                        <div className="space-y-1">
                            {links.map((link) => (
                                <NavLink
                                    key={link.to}
                                    to={link.to}
                                    onClick={() => onClose()}
                                    className={({ isActive }) =>
                                        `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${isActive
                                            ? isAssetMode
                                                ? 'bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 font-medium'
                                                : 'bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 font-medium'
                                            : 'text-text-secondary dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-text-primary dark:hover:text-white'
                                        }`
                                    }
                                >
                                    <link.icon className="w-5 h-5" />
                                    <span>{link.label}</span>
                                </NavLink>
                            ))}
                        </div>

                        {/* Back to Selection for IT Admin */}
                        {isITAdmin && (
                            <div className="mt-6 pt-4 border-t border-border dark:border-gray-700">
                                <NavLink
                                    to="/dept-admin/selection"
                                    onClick={() => onClose()}
                                    className="flex items-center gap-3 px-4 py-3 rounded-lg text-text-secondary dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-text-primary dark:hover:text-white transition-colors"
                                >
                                    <ArrowLeft className="w-5 h-5" />
                                    <span>Switch Module</span>
                                </NavLink>
                            </div>
                        )}
                    </nav>

                    {/* Footer */}
                    <div className="p-4 border-t border-border dark:border-gray-700">
                        <p className="text-xs text-text-secondary dark:text-gray-400 text-center">
                            © 2026 WRLDC Grid India
                        </p>
                    </div>
                </div>
            </aside>
        </>
    );
};

export default Sidebar;
