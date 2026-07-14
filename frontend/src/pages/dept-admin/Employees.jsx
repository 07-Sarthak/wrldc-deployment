import { useState, useEffect } from 'react';
import { Search, Plus, Edit, Eye, EyeOff } from 'lucide-react';
import { filterBySearch } from '../../utils/search';
import Table from '../../components/common/Table';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import FieldError from '../../components/common/FieldError';
import { usersAPI } from '../../api/users';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import useFormValidation from '../../hooks/useFormValidation';
import { required, minLength, isEmail, isPhone, passwordStrength, isAlphabetic, isNumeric, withinRange } from '../../utils/validators';

const Employees = () => {
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [editingEmployee, setEditingEmployee] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        phone: '',
        designation: '',
        empId: '',
    });

    const [editFormData, setEditFormData] = useState({
        name: '',
        email: '',
        phone: '',
        designation: '',
        empId: '',
        password: '',
        isActive: true,
    });

    const toast = useToast();
    const { user } = useAuth();

    const inputClass = 'w-full px-4 py-2 border border-border dark:border-gray-700 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none bg-white dark:bg-gray-900 text-text-primary dark:text-white';

    // Create form validation
    const createRules = {
        name: [required('Name'), minLength(2, 'Name'), isAlphabetic('Name')],
        email: [required('Email'), isEmail()],
        password: [required('Password'), passwordStrength()],
        phone: [required('Phone'), isPhone()],
        empId: [required('Employee ID'), isNumeric('Employee ID')],
    };
    const createValidation = useFormValidation(createRules, formData);

    const editRules = {
        name: [required('Name'), minLength(2, 'Name'), isAlphabetic('Name')],
        email: [required('Email'), isEmail()],
        phone: [required('Phone'), isPhone()],
        password: editFormData.password ? [passwordStrength()] : [],
        empId: [required('Employee ID'), isNumeric('Employee ID')],
    };
    const editValidation = useFormValidation(editRules, editFormData);

    useEffect(() => {
        fetchEmployees();
    }, []);

    const fetchEmployees = async () => {
        try {
            setLoading(true);
            const data = await usersAPI.getUsers({ role: 'EMPLOYEE' });
            if (data.success) {
                setEmployees(data.data || []);
            }
        } catch (error) {
            console.error('Error fetching employees:', error);
            toast.error('Failed to load employees');
            setEmployees([]);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateEmployee = async (e) => {
        e.preventDefault();
        if (!createValidation.validateAll()) return;

        try {
            setSubmitting(true);
            const result = await usersAPI.createUser({
                ...formData,
                role: 'EMPLOYEE',
                departmentId: user.departmentId,
                empId: parseInt(formData.empId, 10),
            });
            if (result.success) {
                toast.success('Employee created successfully!');
                setShowCreateModal(false);
                setFormData({
                    name: '',
                    email: '',
                    password: '',
                    phone: '',
                    designation: '',
                    empId: '',
                });
                createValidation.resetValidation();
                fetchEmployees();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to create employee');
        } finally {
            setSubmitting(false);
        }
    };

    const handleEditClick = (employee) => {
        setEditingEmployee(employee);
        setEditFormData({
            name: employee.name,
            email: employee.email,
            phone: employee.phone || '',
            designation: employee.designation || '',
            password: '',
            isActive: employee.isActive,
            empId: employee.empId || '',
        });
        editValidation.resetValidation();
        setShowEditModal(true);
    };

    const handleUpdateEmployee = async (e) => {
        e.preventDefault();
        if (!editValidation.validateAll()) return;

        try {
            setSubmitting(true);
            const updatePayload = { ...editFormData };
            if (!updatePayload.password) delete updatePayload.password;
            const result = await usersAPI.updateUser(editingEmployee.empId, updatePayload);
            if (result.success) {
                toast.success('Employee updated successfully!');
                setShowEditModal(false);
                setEditingEmployee(null);
                fetchEmployees();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update employee');
        } finally {
            setSubmitting(false);
        }
    };

    const columns = [
        { key: 'name', label: 'Name' },
        { key: 'email', label: 'Email' },
        { key: 'empId', label: 'Emp ID' },
        {
            key: 'phone',
            label: 'Phone',
            render: (value) => value || 'N/A'
        },
        {
            key: 'designation',
            label: 'Designation',
            render: (value) => value || 'N/A'
        },
        {
            key: 'isActive',
            label: 'Status',
            render: (value) => (
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${value
                    ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300'
                    : 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300'
                    }`}>
                    {value ? 'Active' : 'Inactive'}
                </span>
            )
        },
        {
            key: 'createdAt',
            label: 'Joined',
            render: (value) => new Date(value).toLocaleDateString()
        },
        {
            key: 'actions',
            label: 'Actions',
            render: (_, row) => (
                <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleEditClick(row)}
                >
                    <Edit className="w-4 h-4" />
                </Button>
            )
        },
    ];

    const fieldsToSearch = ['name', 'email', 'empId', 'designation', 'phone'];
    const filteredEmployees = filterBySearch(employees, searchTerm, fieldsToSearch);

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-start">
                <div>
                    <h1 className="text-3xl font-bold text-text-primary dark:text-white">
                        Department Employees
                    </h1>
                    <p className="text-text-secondary dark:text-gray-400 mt-1">
                        Manage employees in your department
                    </p>
                </div>
                <Button onClick={() => { setShowCreateModal(true); createValidation.resetValidation(); }}>
                    <Plus className="w-5 h-5 mr-2" />
                    Add Employee
                </Button>
            </div>

            {/* Search */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 border border-border dark:border-gray-700">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-text-secondary dark:text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search employees..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-border dark:border-gray-700 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none bg-white dark:bg-gray-900 text-text-primary dark:text-white"
                    />
                </div>
            </div>

            {/* Employees Table */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-border dark:border-gray-700">
                <Table
                    columns={columns}
                    data={filteredEmployees}
                    loading={loading}
                />
            </div>

            {/* Create Employee Modal */}
            <Modal
                isOpen={showCreateModal}
                onClose={() => setShowCreateModal(false)}
                title="Add New Employee"
            >
                <form onSubmit={handleCreateEmployee} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-text-primary dark:text-white mb-2">
                            Name *
                        </label>
                        <input
                            type="text"
                            required
                            value={formData.name}
                            onChange={(e) => { setFormData({ ...formData, name: e.target.value }); createValidation.handleChange('name'); }}
                            onBlur={() => createValidation.handleBlur('name')}
                            className={createValidation.getFieldClass('name', inputClass)}
                        />
                        <FieldError error={createValidation.getFieldError('name')} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-text-primary dark:text-white mb-2">
                            Email *
                        </label>
                        <input
                            type="email"
                            required
                            value={formData.email}
                            onChange={(e) => { setFormData({ ...formData, email: e.target.value }); createValidation.handleChange('email'); }}
                            onBlur={() => createValidation.handleBlur('email')}
                            className={createValidation.getFieldClass('email', inputClass)}
                        />
                        <FieldError error={createValidation.getFieldError('email')} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-text-primary dark:text-white mb-2">
                            Password *
                        </label>
                        <div className="relative">
                            <input
                                type={showPassword ? 'text' : 'password'}
                                required
                                value={formData.password}
                                onChange={(e) => { setFormData({ ...formData, password: e.target.value }); createValidation.handleChange('password'); }}
                                onBlur={() => createValidation.handleBlur('password')}
                                className={createValidation.getFieldClass('password', inputClass)}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-text-secondary dark:text-gray-400 hover:text-text-primary dark:hover:text-white"
                            >
                                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                            </button>
                        </div>
                        <FieldError error={createValidation.getFieldError('password')} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-text-primary dark:text-white mb-2">
                            Phone *
                        </label>
                        <input
                            type="tel"
                            value={formData.phone}
                            onChange={(e) => { setFormData({ ...formData, phone: e.target.value }); createValidation.handleChange('phone'); }}
                            onBlur={() => createValidation.handleBlur('phone')}
                            placeholder="e.g. 9876543210"
                            className={createValidation.getFieldClass('phone', inputClass)}
                        />
                        <FieldError error={createValidation.getFieldError('phone')} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-text-primary dark:text-white mb-2">
                            Employee ID *
                        </label>
                        <input
                            type="text"
                            required
                            value={formData.empId}
                            onChange={(e) => { setFormData({ ...formData, empId: e.target.value }); createValidation.handleChange('empId'); }}
                            onBlur={() => createValidation.handleBlur('empId')}
                            placeholder="e.g. 1001"
                            className={createValidation.getFieldClass('empId', inputClass)}
                        />
                        <FieldError error={createValidation.getFieldError('empId')} />
                        <p className="text-xs text-text-secondary dark:text-gray-400 mt-1">
                            Enter a unique numeric Employee ID.
                        </p>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-text-primary dark:text-white mb-2">
                            Designation
                        </label>
                        <input
                            type="text"
                            value={formData.designation}
                            onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                            className={inputClass}
                        />
                    </div>
                    <div className="flex gap-3 pt-4">
                        <Button type="submit" loading={submitting} className="flex-1">
                            Create Employee
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setShowCreateModal(false)}
                            className="flex-1"
                        >
                            Cancel
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Edit Employee Modal */}
            <Modal
                isOpen={showEditModal}
                onClose={() => setShowEditModal(false)}
                title="Edit Employee"
            >
                <form onSubmit={handleUpdateEmployee} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-text-primary dark:text-white mb-2">
                            Name *
                        </label>
                        <input
                            type="text"
                            required
                            value={editFormData.name}
                            onChange={(e) => { setEditFormData({ ...editFormData, name: e.target.value }); editValidation.handleChange('name'); }}
                            onBlur={() => editValidation.handleBlur('name')}
                            className={editValidation.getFieldClass('name', inputClass)}
                        />
                        <FieldError error={editValidation.getFieldError('name')} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-text-primary dark:text-white mb-2">
                            Email *
                        </label>
                        <input
                            type="email"
                            required
                            value={editFormData.email}
                            onChange={(e) => { setEditFormData({ ...editFormData, email: e.target.value }); editValidation.handleChange('email'); }}
                            onBlur={() => editValidation.handleBlur('email')}
                            className={editValidation.getFieldClass('email', inputClass)}
                        />
                        <FieldError error={editValidation.getFieldError('email')} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-text-primary dark:text-white mb-2">
                            Phone *
                        </label>
                        <input
                            type="tel"
                            value={editFormData.phone}
                            onChange={(e) => { setEditFormData({ ...editFormData, phone: e.target.value }); editValidation.handleChange('phone'); }}
                            onBlur={() => editValidation.handleBlur('phone')}
                            placeholder="e.g. 9876543210"
                            className={editValidation.getFieldClass('phone', inputClass)}
                        />
                        <FieldError error={editValidation.getFieldError('phone')} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-text-primary dark:text-white mb-2">
                            Password (Leave blank to keep current)
                        </label>
                        <div className="relative">
                            <input
                                type={showPassword ? 'text' : 'password'}
                                value={editFormData.password}
                                onChange={(e) => {
                                    setEditFormData({ ...editFormData, password: e.target.value });
                                    editValidation.handleChange('password');
                                }}
                                onBlur={() => editValidation.handleBlur('password')}
                                className={editValidation.getFieldClass('password', inputClass)}
                                placeholder="New password"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-text-secondary dark:text-gray-400 hover:text-text-primary dark:hover:text-white"
                            >
                                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                            </button>
                        </div>
                        <FieldError error={editValidation.getFieldError('password')} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-text-primary dark:text-white mb-2">
                            Employee ID *
                        </label>
                        <input
                            type="text"
                            required
                            value={editFormData.empId}
                            onChange={(e) => { setEditFormData({ ...editFormData, empId: e.target.value }); editValidation.handleChange('empId'); }}
                            onBlur={() => editValidation.handleBlur('empId')}
                            className={editValidation.getFieldClass('empId', inputClass)}
                        />
                        <FieldError error={editValidation.getFieldError('empId')} />
                        <p className="text-xs text-text-secondary dark:text-gray-400 mt-1">
                            Enter a unique numeric Employee ID.
                        </p>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-text-primary dark:text-white mb-2">
                            Designation
                        </label>
                        <input
                            type="text"
                            value={editFormData.designation}
                            onChange={(e) => setEditFormData({ ...editFormData, designation: e.target.value })}
                            className={inputClass}
                        />
                    </div>
                    <div className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            id="isActive"
                            checked={editFormData.isActive}
                            onChange={(e) => setEditFormData({ ...editFormData, isActive: e.target.checked })}
                            className="w-4 h-4 text-primary-600 border-border dark:border-gray-700 rounded focus:ring-2 focus:ring-primary-500"
                        />
                        <label htmlFor="isActive" className="text-sm font-medium text-text-primary dark:text-white">
                            Active
                        </label>
                    </div>
                    <div className="flex gap-3 pt-4">
                        <Button type="submit" loading={submitting} className="flex-1">
                            Update Employee
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setShowEditModal(false)}
                            className="flex-1"
                        >
                            Cancel
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default Employees;
