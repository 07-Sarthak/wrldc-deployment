import { useState, useEffect } from 'react';
import { Plus, Search, Filter, Edit2, Trash2, Eye, Package, UserPlus, Download } from 'lucide-react';
import Modal from '../../components/common/Modal';
import { assetsAPI } from '../../api/assets';
import { usersAPI } from '../../api/users';
import { useToast } from '../../context/ToastContext';

const STATUS_STYLES = {
    AVAILABLE: 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300',
    ASSIGNED: 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300',
    UNDER_MAINTENANCE: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300',
    RETIRED: 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300',
    EOL: 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300',
};

const STATUS_LABELS = {
    AVAILABLE: 'Available',
    ASSIGNED: 'Assigned',
    UNDER_MAINTENANCE: 'Under Maintenance',
    RETIRED: 'Retired',
    EOL: 'EOL (End Of Life)',
};

const STATUSES = ['All', 'AVAILABLE', 'ASSIGNED', 'UNDER_MAINTENANCE', 'EOL'];

const AssetManagement = () => {
    const [assets, setAssets] = useState([]);
    const [categories, setCategories] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [selectedStatus, setSelectedStatus] = useState('All');
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showAssignModal, setShowAssignModal] = useState(false);
    const [selectedAsset, setSelectedAsset] = useState(null);
    const [editingAsset, setEditingAsset] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [exporting, setExporting] = useState(false);
    const toast = useToast();

    // Form validation errors
    const [formErrors, setFormErrors] = useState({});
    const [editFormErrors, setEditFormErrors] = useState({});

    const [formData, setFormData] = useState({
        name: '', assetNo: '', serialNumber: '', financeAssetNo: '', categoryId: '', status: 'AVAILABLE',
        purchaseDate: '', purchaseCost: '', location: '', description: '', assignedTo: '',
    });

    const [editFormData, setEditFormData] = useState({
        name: '', assetNo: '', serialNumber: '', financeAssetNo: '', categoryId: '', status: 'AVAILABLE',
        purchaseDate: '', purchaseCost: '', location: '', description: '',
        assignedTo: '',
    });

    const [assignData, setAssignData] = useState({ assignToEmpId: '', notes: '' });

    const inputClass = 'w-full px-3 py-2 border border-border dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-text-primary dark:text-white outline-none focus:ring-2 focus:ring-purple-500';
    const errorInputClass = 'w-full px-3 py-2 border border-red-500 dark:border-red-500 rounded-md bg-white dark:bg-gray-700 text-text-primary dark:text-white outline-none focus:ring-2 focus:ring-red-500';

    useEffect(() => {
        fetchAssets();
        fetchCategories();
        fetchAllEmployees();
    }, []);

    const fetchAssets = async () => {
        try {
            setLoading(true);
            const data = await assetsAPI.getAssets();
            if (data.success) {
                setAssets(data.data || []);
            }
        } catch (error) {
            console.error('Error fetching assets:', error);
            toast.error('Failed to load assets');
            setAssets([]);
        } finally {
            setLoading(false);
        }
    };

    const fetchCategories = async () => {
        try {
            const data = await assetsAPI.getCategories();
            if (data.success) {
                setCategories(data.data || []);
            }
        } catch (error) {
            console.error('Error fetching categories:', error);
        }
    };

    // Fetch ALL employees (not filtered by department) for asset management under IT Admin
    const fetchAllEmployees = async () => {
        try {
            const data = await usersAPI.getUsers({ ignoreDepartment: 'true', limit: 1000 });
            if (data.success) {
                // Only include users who are employees, not admins
                const onlyEmployees = (data.data || []).filter(u => u.role === 'EMPLOYEE');
                setEmployees(onlyEmployees);
            }
        } catch (error) {
            console.error('Error fetching employees:', error);
        }
    };

    // ===== INLINE VALIDATION =====
    const validateCreateForm = () => {
        const errors = {};
        if (!formData.name.trim()) errors.name = 'Please enter the Asset Name. This field is mandatory.';
        if (!formData.assetNo.trim()) errors.assetNo = 'Please enter the Asset No. This field is mandatory and must be unique.';
        if (!formData.serialNumber.trim()) errors.serialNumber = 'Please enter the Serial Number. This field is mandatory.';
        if (!formData.categoryId) errors.categoryId = 'Please select a Category. This field is mandatory.';
        if (formData.status === 'ASSIGNED' && !formData.assignedTo) errors.assignedTo = 'Please select an Employee to assign this asset. This field is mandatory when status is Assigned.';
        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const validateEditForm = () => {
        const errors = {};
        if (!editFormData.name.trim()) errors.name = 'Please enter the Asset Name. This field is mandatory.';
        if (!editFormData.serialNumber.trim()) errors.serialNumber = 'Please enter the Serial Number. This field is mandatory.';
        if (editFormData.status === 'ASSIGNED' && !editFormData.assignedTo) errors.assignedTo = 'Please select an Employee to assign this asset. This field is mandatory when status is Assigned.';
        setEditFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    // Clear a specific field error on change
    const clearFieldError = (field, setter) => {
        setter(prev => {
            const next = { ...prev };
            delete next[field];
            return next;
        });
    };

    const handleCreateAsset = async () => {
        if (!validateCreateForm()) return;
        try {
            setSubmitting(true);
            const result = await assetsAPI.createAsset(formData);
            if (result.success) {
                toast.success(`Asset created! Asset No: ${formData.assetNo}`);
                setShowAddModal(false);
                setFormData({
                    name: '', assetNo: '', serialNumber: '', financeAssetNo: '', categoryId: '', status: 'AVAILABLE',
                    purchaseDate: '', purchaseCost: '', location: '', description: '', assignedTo: '',
                });
                setFormErrors({});
                fetchAssets();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to create asset');
        } finally {
            setSubmitting(false);
        }
    };

    const handleEditClick = (asset) => {
        setEditingAsset(asset);
        setEditFormData({
            name: asset.name,
            assetNo: asset.assetNo || asset.assetTag,
            serialNumber: asset.serialNumber,
            financeAssetNo: asset.financeAssetNo || '',
            categoryId: asset.categoryId,
            status: asset.status,
            purchaseDate: asset.purchaseDate ? asset.purchaseDate.split('T')[0] : '',
            purchaseCost: asset.purchaseCost || '',
            location: asset.location || '',
            description: asset.description || '',
            assignedTo: asset.assignedTo || '',
        });
        setEditFormErrors({});
        setShowEditModal(true);
    };

    const handleUpdateAsset = async () => {
        if (!validateEditForm()) return;
        try {
            setSubmitting(true);
            const payload = {
                ...editFormData,
                assignedTo: editFormData.status === 'ASSIGNED' ? parseInt(editFormData.assignedTo, 10) : null,
            };
            const result = await assetsAPI.updateAsset(editingAsset.id, payload);
            if (result.success) {
                toast.success('Asset updated successfully');
                setShowEditModal(false);
                setEditingAsset(null);
                fetchAssets();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update asset');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDeleteAsset = async (id) => {
        if (!confirm('Are you sure you want to delete this asset?')) return;
        try {
            const result = await assetsAPI.deleteAsset(id);
            if (result.success) {
                toast.success('Asset deleted successfully');
                fetchAssets();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to delete asset');
        }
    };

    const handleAssignClick = (asset) => {
        setEditingAsset(asset);
        setAssignData({ assignToEmpId: '', notes: '' });
        setShowAssignModal(true);
    };

    const handleAssignAsset = async () => {
        if (!assignData.assignToEmpId) {
            toast.error('Please select an employee to assign this asset.');
            return;
        }
        try {
            setSubmitting(true);
            const result = await assetsAPI.assignAsset(editingAsset.id, assignData);
            if (result.success) {
                toast.success('Asset assigned successfully');
                setShowAssignModal(false);
                setEditingAsset(null);
                fetchAssets();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to assign asset');
        } finally {
            setSubmitting(false);
        }
    };

    const handleReturnAsset = async (asset) => {
        if (!confirm(`Return asset "${asset.name}" (${asset.assetNo || asset.assetTag})?`)) return;
        try {
            const result = await assetsAPI.returnAsset(asset.id);
            if (result.success) {
                toast.success('Asset returned successfully');
                fetchAssets();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to return asset');
        }
    };

    // ===== EXPORT =====
    const handleExport = () => {
        try {
            setExporting(true);
            
            // Build CSV from currently displayed filteredAssets
            const headers = ['Asset Name', 'Asset No.', 'Serial No.', 'Finance Asset No.', 'Assigned To', 'Updated At', 'Purchase Cost', 'Status', 'Category', 'Location'];
            
            const escapeCSV = (str) => {
                if (str === null || str === undefined) return '';
                const stringified = String(str);
                if (stringified.includes(',') || stringified.includes('"') || stringified.includes('\n')) {
                    return `"${stringified.replace(/"/g, '""')}"`;
                }
                return stringified;
            };

            const rows = filteredAssets.map(asset => [
                escapeCSV(asset.name),
                escapeCSV(asset.assetNo || asset.assetTag),
                escapeCSV(asset.serialNumber),
                escapeCSV(asset.financeAssetNo || '—'),
                escapeCSV(asset.assignee ? asset.assignee.name : '—'),
                escapeCSV(asset.updatedAt ? new Date(asset.updatedAt).toLocaleString('en-IN') : '—'),
                escapeCSV(asset.purchaseCost || '—'),
                escapeCSV(asset.status),
                escapeCSV(asset.category?.name || '—'),
                escapeCSV(asset.location || '—')
            ]);
            
            const csvContent = [
                headers.join(','),
                ...rows.map(row => row.join(','))
            ].join('\n');

            const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'filtered_assets_export.csv');
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
            toast.success('Filtered assets exported successfully');
        } catch (error) {
            console.error('Error exporting assets:', error);
            toast.error('Failed to export assets');
        } finally {
            setExporting(false);
        }
    };

    // Filter assets
    const filteredAssets = assets.filter((asset) => {
        const matchesCategory = selectedCategory === 'All' || asset.categoryId === parseInt(selectedCategory, 10);
        const matchesStatus = selectedStatus === 'All' || asset.status === selectedStatus;
        const matchesSearch = !searchTerm ||
            asset.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            asset.assetNo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            asset.assetTag?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            asset.serialNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            asset.financeAssetNo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            asset.location?.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesCategory && matchesStatus && matchesSearch;
    });

    // Helper to render inline error
    const FieldError = ({ message }) => message ? (
        <p className="mt-1 text-xs text-red-500 dark:text-red-400 flex items-center gap-1">
            <span className="inline-block w-3 h-3 rounded-full bg-red-500 text-white text-[8px] font-bold flex items-center justify-center leading-none">!</span>
            {message}
        </p>
    ) : null;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-text-primary dark:text-white">All Assets</h1>
                    <p className="text-text-secondary dark:text-gray-400 mt-1">
                        Manage your department's inventory ({assets.length} total)
                    </p>
                </div>
                <div className="flex items-center gap-3 self-start">
                    <button
                        onClick={handleExport}
                        disabled={exporting}
                        className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
                    >
                        <Download className="w-5 h-5" />
                        {exporting ? 'Exporting...' : 'Export Excel'}
                    </button>
                    <button
                        onClick={() => { setShowAddModal(true); setFormErrors({}); }}
                        className="flex items-center gap-2 bg-purple-700 hover:bg-purple-800 text-white px-4 py-2 rounded-lg transition-colors"
                    >
                        <Plus className="w-5 h-5" />
                        Add New Asset
                    </button>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-border dark:border-gray-700 p-4">
                <div className="flex flex-col sm:flex-row gap-4">
                    <div className="flex-1 relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search by name, asset no., serial number..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-border dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-text-primary dark:text-white focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                        />
                    </div>
                    <select
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className="px-4 py-2 border border-border dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-text-primary dark:text-white focus:ring-2 focus:ring-purple-500 outline-none"
                    >
                        <option value="All">All Categories</option>
                        {categories.map((cat) => (
                            <option key={cat.id} value={cat.id}>{cat.name}</option>
                        ))}
                    </select>
                    <select
                        value={selectedStatus}
                        onChange={(e) => setSelectedStatus(e.target.value)}
                        className="px-4 py-2 border border-border dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-text-primary dark:text-white focus:ring-2 focus:ring-purple-500 outline-none"
                    >
                        {STATUSES.map((s) => (
                            <option key={s} value={s}>{s === 'All' ? 'All' : STATUS_LABELS[s] || s.replace('_', ' ')}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Asset Table - Column order: Name, Asset No., Serial No., Finance Asset No., Assigned To, Assign Date & Time, Cost */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-border dark:border-gray-700">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-border dark:divide-gray-700">
                        <thead className="bg-gray-50 dark:bg-gray-800">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary dark:text-gray-400 uppercase tracking-wider">Name</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary dark:text-gray-400 uppercase tracking-wider">Asset No.</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary dark:text-gray-400 uppercase tracking-wider">Serial No.</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary dark:text-gray-400 uppercase tracking-wider">Fin. Asset No.</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary dark:text-gray-400 uppercase tracking-wider">Assigned To</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary dark:text-gray-400 uppercase tracking-wider">Assign Date & Time</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary dark:text-gray-400 uppercase tracking-wider">Cost (₹)</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary dark:text-gray-400 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary dark:text-gray-400 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-gray-900 divide-y divide-border dark:divide-gray-700">
                            {loading ? (
                                <tr>
                                    <td colSpan="9" className="px-6 py-12 text-center">
                                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-700 mx-auto"></div>
                                    </td>
                                </tr>
                            ) : filteredAssets.length === 0 ? (
                                <tr>
                                    <td colSpan="9" className="px-6 py-12 text-center text-text-secondary dark:text-gray-400">
                                        <Package className="w-12 h-12 mx-auto mb-3 opacity-50" />
                                        <p>No assets found matching your filters</p>
                                    </td>
                                </tr>
                            ) : (
                                filteredAssets.map((asset) => (
                                    <tr key={asset.id} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-text-primary dark:text-white font-medium">
                                            {asset.name}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-mono font-medium text-purple-700 dark:text-purple-400">
                                            {asset.assetNo || asset.assetTag}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-text-primary dark:text-white">
                                            {asset.serialNumber}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-text-secondary dark:text-gray-400">
                                            {asset.financeAssetNo || '—'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-text-primary dark:text-white">
                                            {asset.assignee ? asset.assignee.name : <span className="text-gray-400 italic">—</span>}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-text-secondary dark:text-gray-400">
                                            {asset.updatedAt ? new Date(asset.updatedAt).toLocaleString('en-IN') : '—'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-text-primary dark:text-white">
                                            {asset.purchaseCost ? `₹${Number(asset.purchaseCost).toLocaleString('en-IN')}` : '—'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_STYLES[asset.status] || ''}`}>
                                                {STATUS_LABELS[asset.status] || asset.status.replace('_', ' ')}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="grid grid-cols-2 gap-2 w-max">
                                                <button
                                                    onClick={() => setSelectedAsset(asset)}
                                                    className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-md transition-colors"
                                                    title="View"
                                                >
                                                    <Eye className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => handleEditClick(asset)}
                                                    className="p-1.5 text-yellow-600 hover:bg-yellow-50 dark:hover:bg-yellow-900/20 rounded-md transition-colors"
                                                    title="Edit"
                                                >
                                                    <Edit2 className="w-4 h-4" />
                                                </button>
                                                {asset.status === 'AVAILABLE' && (
                                                    <button
                                                        onClick={() => handleAssignClick(asset)}
                                                        className="p-1.5 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-md transition-colors"
                                                        title="Assign"
                                                    >
                                                        <UserPlus className="w-4 h-4" />
                                                    </button>
                                                )}
                                                {asset.status !== 'ASSIGNED' && (
                                                    <button
                                                        onClick={() => handleDeleteAsset(asset.id)}
                                                        className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition-colors"
                                                        title="Delete"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Add Asset Modal - Field order: Name, Asset No., Serial No., Finance Asset No., Assigned To, Assign Date (via status), Cost */}
            <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Add New Asset" size="lg">
                <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); handleCreateAsset(); }}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Name */}
                        <div>
                            <label className="block text-sm font-medium text-text-primary dark:text-white mb-1">Asset Name <span className="text-red-500">*</span></label>
                            <input type="text" value={formData.name}
                                onChange={(e) => { setFormData({ ...formData, name: e.target.value }); clearFieldError('name', setFormErrors); }}
                                placeholder="e.g. Dell Latitude 5540" className={formErrors.name ? errorInputClass : inputClass} />
                            <FieldError message={formErrors.name} />
                        </div>
                        {/* Asset No. */}
                        <div>
                            <label className="block text-sm font-medium text-text-primary dark:text-white mb-1">Asset No. <span className="text-red-500">*</span></label>
                            <input type="text" value={formData.assetNo}
                                onChange={(e) => { setFormData({ ...formData, assetNo: e.target.value }); clearFieldError('assetNo', setFormErrors); }}
                                placeholder="e.g. AST-001 (must be unique)" className={formErrors.assetNo ? errorInputClass : inputClass} />
                            <FieldError message={formErrors.assetNo} />
                        </div>
                        {/* Serial No. */}
                        <div>
                            <label className="block text-sm font-medium text-text-primary dark:text-white mb-1">Serial No. <span className="text-red-500">*</span></label>
                            <input type="text" value={formData.serialNumber}
                                onChange={(e) => { setFormData({ ...formData, serialNumber: e.target.value }); clearFieldError('serialNumber', setFormErrors); }}
                                placeholder="e.g. DL5540-2026-A1" className={formErrors.serialNumber ? errorInputClass : inputClass} />
                            <FieldError message={formErrors.serialNumber} />
                        </div>
                        {/* Finance Asset No. (optional) */}
                        <div>
                            <label className="block text-sm font-medium text-text-primary dark:text-white mb-1">Finance Asset No.</label>
                            <input type="text" value={formData.financeAssetNo}
                                onChange={(e) => setFormData({ ...formData, financeAssetNo: e.target.value })}
                                placeholder="Optional" className={inputClass} />
                        </div>
                        {/* Category */}
                        <div>
                            <label className="block text-sm font-medium text-text-primary dark:text-white mb-1">Category <span className="text-red-500">*</span></label>
                            <select value={formData.categoryId}
                                onChange={(e) => { setFormData({ ...formData, categoryId: e.target.value }); clearFieldError('categoryId', setFormErrors); }}
                                className={formErrors.categoryId ? errorInputClass : inputClass}>
                                <option value="">Select Category</option>
                                {categories.map((cat) => (
                                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                                ))}
                            </select>
                            <FieldError message={formErrors.categoryId} />
                        </div>
                        {/* Status (includes EOL) */}
                        <div>
                            <label className="block text-sm font-medium text-text-primary dark:text-white mb-1">Status</label>
                            <select value={formData.status}
                                onChange={(e) => {
                                    const nextStatus = e.target.value;
                                    setFormData({
                                        ...formData,
                                        status: nextStatus,
                                        assignedTo: nextStatus === 'ASSIGNED' ? (formData.assignedTo || '') : '',
                                    });
                                }}
                                className={inputClass}>
                                <option value="AVAILABLE">Available</option>
                                <option value="ASSIGNED">Assigned</option>
                                <option value="UNDER_MAINTENANCE">Under Maintenance</option>
                                <option value="EOL">EOL (End Of Life)</option>
                            </select>
                        </div>
                        {/* Assigned To (if status ASSIGNED) */}
                        {formData.status === 'ASSIGNED' && (
                            <div>
                                <label className="block text-sm font-medium text-text-primary dark:text-white mb-1">Assign to Employee <span className="text-red-500">*</span></label>
                                <select value={formData.assignedTo || ''}
                                    onChange={(e) => { setFormData({ ...formData, assignedTo: e.target.value }); clearFieldError('assignedTo', setFormErrors); }}
                                    className={formErrors.assignedTo ? errorInputClass : inputClass}>
                                    <option value="">Select Employee</option>
                                    {employees.map((emp) => (
                                        <option key={emp.empId} value={emp.empId}>{emp.name} ({emp.empId})</option>
                                    ))}
                                </select>
                                <FieldError message={formErrors.assignedTo} />
                            </div>
                        )}
                        {/* Purchase Date (optional) */}
                        <div>
                            <label className="block text-sm font-medium text-text-primary dark:text-white mb-1">Purchase Date</label>
                            <input type="date" value={formData.purchaseDate} onChange={(e) => setFormData({ ...formData, purchaseDate: e.target.value })} className={inputClass} />
                        </div>
                        {/* Purchase Cost (optional) */}
                        <div>
                            <label className="block text-sm font-medium text-text-primary dark:text-white mb-1">Purchase Cost (₹)</label>
                            <input type="number" value={formData.purchaseCost} onChange={(e) => setFormData({ ...formData, purchaseCost: e.target.value })} placeholder="e.g. 85000" className={inputClass} />
                        </div>
                    </div>
                    {/* Location (optional) */}
                    <div>
                        <label className="block text-sm font-medium text-text-primary dark:text-white mb-1">Location</label>
                        <input type="text" value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} placeholder="e.g. Floor 3, Desk 42" className={inputClass} />
                    </div>
                    {/* Description */}
                    <div>
                        <label className="block text-sm font-medium text-text-primary dark:text-white mb-1">Description</label>
                        <textarea rows="3" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="Optional description..." className={inputClass}></textarea>
                    </div>
                    <div className="flex justify-end gap-3 pt-4 border-t border-border dark:border-gray-700">
                        <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 text-text-secondary dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors">Cancel</button>
                        <button type="submit" disabled={submitting} className="px-4 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-md transition-colors disabled:opacity-50">
                            {submitting ? 'Adding...' : 'Add Asset'}
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Edit Asset Modal */}
            <Modal isOpen={showEditModal} onClose={() => { setShowEditModal(false); setEditingAsset(null); }} title="Edit Asset" size="lg">
                <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); handleUpdateAsset(); }}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-text-primary dark:text-white mb-1">Asset Name <span className="text-red-500">*</span></label>
                            <input type="text" value={editFormData.name}
                                onChange={(e) => { setEditFormData({ ...editFormData, name: e.target.value }); clearFieldError('name', setEditFormErrors); }}
                                className={editFormErrors.name ? errorInputClass : inputClass} />
                            <FieldError message={editFormErrors.name} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-text-primary dark:text-white mb-1">Asset No.</label>
                            <input type="text" value={editFormData.assetNo} disabled
                                className={`${inputClass} bg-gray-100 dark:bg-gray-600 cursor-not-allowed`} />
                            <p className="mt-1 text-xs text-text-secondary dark:text-gray-400">Asset No. cannot be changed after creation.</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-text-primary dark:text-white mb-1">Serial No. <span className="text-red-500">*</span></label>
                            <input type="text" value={editFormData.serialNumber}
                                onChange={(e) => { setEditFormData({ ...editFormData, serialNumber: e.target.value }); clearFieldError('serialNumber', setEditFormErrors); }}
                                className={editFormErrors.serialNumber ? errorInputClass : inputClass} />
                            <FieldError message={editFormErrors.serialNumber} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-text-primary dark:text-white mb-1">Finance Asset No.</label>
                            <input type="text" value={editFormData.financeAssetNo}
                                onChange={(e) => setEditFormData({ ...editFormData, financeAssetNo: e.target.value })}
                                placeholder="Optional" className={inputClass} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-text-primary dark:text-white mb-1">Category <span className="text-red-500">*</span></label>
                            <select value={editFormData.categoryId} onChange={(e) => setEditFormData({ ...editFormData, categoryId: e.target.value })} className={inputClass}>
                                {categories.map((cat) => (
                                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-text-primary dark:text-white mb-1">Status</label>
                            <select
                                value={editFormData.status}
                                onChange={(e) => {
                                    const nextStatus = e.target.value;
                                    setEditFormData({
                                        ...editFormData,
                                        status: nextStatus,
                                        assignedTo: nextStatus === 'ASSIGNED' ? (editFormData.assignedTo || '') : '',
                                    });
                                }}
                                className={inputClass}
                            >
                                <option value="AVAILABLE">Available</option>
                                <option value="ASSIGNED">Assigned</option>
                                <option value="UNDER_MAINTENANCE">Under Maintenance</option>
                                <option value="EOL">EOL (End Of Life)</option>
                            </select>
                        </div>
                        {editFormData.status === 'ASSIGNED' && (
                            <div>
                                <label className="block text-sm font-medium text-text-primary dark:text-white mb-1">Assign to Employee <span className="text-red-500">*</span></label>
                                <select
                                    value={editFormData.assignedTo || ''}
                                    onChange={(e) => { setEditFormData({ ...editFormData, assignedTo: e.target.value }); clearFieldError('assignedTo', setEditFormErrors); }}
                                    className={editFormErrors.assignedTo ? errorInputClass : inputClass}
                                >
                                    <option value="">Select Employee</option>
                                    {employees.map((emp) => (
                                        <option key={emp.empId} value={emp.empId}>{emp.name} ({emp.empId})</option>
                                    ))}
                                </select>
                                <FieldError message={editFormErrors.assignedTo} />
                            </div>
                        )}
                        <div>
                            <label className="block text-sm font-medium text-text-primary dark:text-white mb-1">Purchase Date</label>
                            <input type="date" value={editFormData.purchaseDate} onChange={(e) => setEditFormData({ ...editFormData, purchaseDate: e.target.value })} className={inputClass} />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-text-primary dark:text-white mb-1">Purchase Cost (₹)</label>
                            <input type="number" value={editFormData.purchaseCost} onChange={(e) => setEditFormData({ ...editFormData, purchaseCost: e.target.value })} className={inputClass} />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-text-primary dark:text-white mb-1">Location</label>
                        <input type="text" value={editFormData.location} onChange={(e) => setEditFormData({ ...editFormData, location: e.target.value })} className={inputClass} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-text-primary dark:text-white mb-1">Description</label>
                        <textarea rows="3" value={editFormData.description} onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })} className={inputClass}></textarea>
                    </div>
                    <div className="flex justify-end gap-3 pt-4 border-t border-border dark:border-gray-700">
                        <button type="button" onClick={() => { setShowEditModal(false); setEditingAsset(null); }} className="px-4 py-2 text-text-secondary dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors">Cancel</button>
                        <button type="submit" disabled={submitting} className="px-4 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-md transition-colors disabled:opacity-50">
                            {submitting ? 'Updating...' : 'Update Asset'}
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Assign Asset Modal */}
            <Modal isOpen={showAssignModal} onClose={() => { setShowAssignModal(false); setEditingAsset(null); }} title={`Assign Asset: ${editingAsset?.name || ''}`}>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-text-primary dark:text-white mb-1">Assign to Employee *</label>
                        <select value={assignData.assignToEmpId} onChange={(e) => setAssignData({ ...assignData, assignToEmpId: e.target.value })} className={inputClass}>
                            <option value="">Select Employee</option>
                            {employees.map((emp) => (
                                <option key={emp.empId} value={emp.empId}>{emp.name} ({emp.empId})</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-text-primary dark:text-white mb-1">Notes</label>
                        <textarea rows="2" value={assignData.notes} onChange={(e) => setAssignData({ ...assignData, notes: e.target.value })} placeholder="Optional notes..." className={inputClass}></textarea>
                    </div>
                    <div className="flex justify-end gap-3 pt-4 border-t border-border dark:border-gray-700">
                        <button onClick={() => { setShowAssignModal(false); setEditingAsset(null); }} className="px-4 py-2 text-text-secondary hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors">Cancel</button>
                        <button onClick={handleAssignAsset} disabled={submitting} className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-md transition-colors disabled:opacity-50">
                            {submitting ? 'Assigning...' : 'Assign'}
                        </button>
                    </div>
                </div>
            </Modal>

            {/* View Asset Modal */}
            <Modal isOpen={!!selectedAsset} onClose={() => setSelectedAsset(null)} title="Asset Details" size="md">
                {selectedAsset && (
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-xs text-text-secondary dark:text-gray-400 uppercase">Name</p>
                                <p className="text-sm text-text-primary dark:text-white font-medium">{selectedAsset.name}</p>
                            </div>
                            <div>
                                <p className="text-xs text-text-secondary dark:text-gray-400 uppercase">Asset No.</p>
                                <p className="text-sm font-mono font-bold text-purple-700 dark:text-purple-400">{selectedAsset.assetNo || selectedAsset.assetTag}</p>
                            </div>
                            <div>
                                <p className="text-xs text-text-secondary dark:text-gray-400 uppercase">Serial No.</p>
                                <p className="text-sm font-mono text-text-primary dark:text-white">{selectedAsset.serialNumber}</p>
                            </div>
                            <div>
                                <p className="text-xs text-text-secondary dark:text-gray-400 uppercase">Finance Asset No.</p>
                                <p className="text-sm text-text-primary dark:text-white">{selectedAsset.financeAssetNo || '—'}</p>
                            </div>
                            <div>
                                <p className="text-xs text-text-secondary dark:text-gray-400 uppercase">Status</p>
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_STYLES[selectedAsset.status]}`}>
                                    {STATUS_LABELS[selectedAsset.status] || selectedAsset.status.replace('_', ' ')}
                                </span>
                            </div>
                            <div>
                                <p className="text-xs text-text-secondary dark:text-gray-400 uppercase">Category</p>
                                <p className="text-sm text-text-primary dark:text-white">{selectedAsset.category?.name || '-'}</p>
                            </div>
                            <div>
                                <p className="text-xs text-text-secondary dark:text-gray-400 uppercase">Location</p>
                                <p className="text-sm text-text-primary dark:text-white">{selectedAsset.location || '-'}</p>
                            </div>
                            <div>
                                <p className="text-xs text-text-secondary dark:text-gray-400 uppercase">Purchase Date</p>
                                <p className="text-sm text-text-primary dark:text-white">{selectedAsset.purchaseDate ? new Date(selectedAsset.purchaseDate).toLocaleDateString() : '-'}</p>
                            </div>
                            <div>
                                <p className="text-xs text-text-secondary dark:text-gray-400 uppercase">Purchase Cost</p>
                                <p className="text-sm text-text-primary dark:text-white">{selectedAsset.purchaseCost ? `₹${Number(selectedAsset.purchaseCost).toLocaleString('en-IN')}` : '-'}</p>
                            </div>
                            <div className="col-span-2">
                                <p className="text-xs text-text-secondary dark:text-gray-400 uppercase">Assigned To</p>
                                <p className="text-sm text-text-primary dark:text-white">{selectedAsset.assignee ? `${selectedAsset.assignee.name} (${selectedAsset.assignee.empId})` : 'Not assigned'}</p>
                            </div>
                        </div>

                        {selectedAsset.status === 'ASSIGNED' && (
                            <div className="pt-4 border-t border-border dark:border-gray-700">
                                <button
                                    onClick={() => { handleReturnAsset(selectedAsset); setSelectedAsset(null); }}
                                    className="w-full px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-md transition-colors"
                                >
                                    Return Asset
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </Modal>
        </div>
    );
};

export default AssetManagement;
