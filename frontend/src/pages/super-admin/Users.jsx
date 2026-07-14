import { useState, useEffect } from 'react';
import { Plus, Search, Edit, Trash2 } from 'lucide-react';
import { filterBySearch } from '../../utils/search';
import Table from '../../components/common/Table';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import FieldError from '../../components/common/FieldError';
import { usersAPI } from '../../api/users';
import { departmentsAPI } from '../../api/departments';
import { useToast } from '../../context/ToastContext';
import useFormValidation from '../../hooks/useFormValidation';
import { required, minLength, isEmail, isPhone, passwordStrength, selectRequired, isAlphabetic, isNumeric } from '../../utils/validators';

const Users = () => {
    const [users, setUsers] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        phone: '',
        designation: '',
        role: 'EMPLOYEE',
        departmentId: '',
        empId: '',
    });
    const [editFormData, setEditFormData] = useState({
        name: '',
        email: '',
        role: 'EMPLOYEE',
        departmentId: '',
        phone: '',
        designation: '',
        password: '',
        isActive: true,
        empId: '',
    });
    const [submitting, setSubmitting] = useState(false);
    const toast = useToast();

    const inputClass = 'w-full px-4 py-2 border border-border dark:border-gray-700 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none bg-white dark:bg-gray-900 text-text-primary dark:text-white';

    // Create form validation
    const createRules = {
        name: [required('Name'), minLength(2, 'Name'), isAlphabetic('Name')],
        email: [required('Email'), isEmail()],
        password: [required('Password'), passwordStrength()],
        phone: [required('Phone'), isPhone()],
        empId: formData.role === 'EMPLOYEE' ? [required('Employee ID'), isNumeric('Employee ID')] : [],
        departmentId: formData.role !== 'SUPER_ADMIN' ? [selectRequired('Department')] : [],
    };
    const createValidation = useFormValidation(createRules, formData);

    // Edit form validation
    const editRules = {
        name: [required('Name'), minLength(2, 'Name'), isAlphabetic('Name')],
        email: [required('Email'), isEmail()],
        phone: [required('Phone'), isPhone()],
        password: editFormData.password ? [passwordStrength()] : [],
        departmentId: editFormData.role !== 'SUPER_ADMIN' ? [selectRequired('Department')] : [],
        empId: editFormData.role === 'EMPLOYEE' ? [required('Employee ID'), isNumeric('Employee ID')] : [],
    };
    const editValidation = useFormValidation(editRules, editFormData);

    useEffect(() => {
        fetchUsers();
        fetchDepartments();
    }, []);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const data = await usersAPI.getUsers();
            if (data.success) {
                setUsers(data.data || []);
            }
        } catch (error) {
            toast.error('Failed to load users');
            setUsers([]);
        } finally {
            setLoading(false);
        }
    };

    const fetchDepartments = async () => {
        try {
            const data = await departmentsAPI.getDepartments();
            if (data.success) {
                setDepartments(data.data || []);
            }
        } catch (error) {
            console.error('Error fetching departments:', error);
            setDepartments([]);
        }
    };

    const handleCreateUser = async (e) => {
        e.preventDefault();
        if (!createValidation.validateAll()) return;
        setSubmitting(true);

        try {
            const result = await usersAPI.createUser(formData);
            if (result.success) {
                toast.success(`User created successfully! Emp ID: ${result.data?.empId || 'N/A'}`);
                setShowCreateModal(false);
                setFormData({
                    name: '',
                    email: '',
                    password: '',
                    phone: '',
                    designation: '',
                    role: 'EMPLOYEE',
                    departmentId: '',
                    empId: '',
                });
                createValidation.resetValidation();
                fetchUsers();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to create user');
        } finally {
            setSubmitting(false);
        }
    };

    const columns = [
        { key: 'name', label: 'Name' },
        { key: 'email', label: 'Email' },
        {
            key: 'role',
            label: 'Role',
            render: (value) => value.replace('_', ' ')
        },
        {
            key: 'department',
            label: 'Department',
            render: (value) => value?.name || 'N/A'
        },
        {
            key: 'isActive',
            label: 'Status',
            render: (value) => (
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${value ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300' : 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300'
                    }`}>
                    {value ? 'Active' : 'Inactive'}
                </span>
            )
        },
        {
            key: 'empId',
            label: 'Emp ID',
            render: (value) => value || '-'
        },
        {
            key: 'actions',
            label: 'Actions',
            render: (_, row) => (
                <div className="flex gap-2">
                    <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEditClick(row)}
                    >
                        <Edit className="w-4 h-4" />
                        Edit
                    </Button>
                    <Button
                        size="sm"
                        variant="danger"
                        onClick={() => handleDeleteClick(row.empId)}
                        title="Delete User"
                    >
                        <Trash2 className="w-4 h-4" />
                    </Button>
                </div>
            )
        },
    ];

    const handleEditClick = (user) => {
        setEditingUser(user);
        setEditFormData({
            name: user.name,
            email: user.email,
            role: user.role,
            departmentId: user.departmentId || '',
            phone: user.phone || '',
            designation: user.designation || '',
            password: '',
            isActive: user.isActive,
            empId: user.empId || '',
        });
        editValidation.resetValidation();
        setShowEditModal(true);
    };


    const handleUpdateUser = async (e) => {
        e.preventDefault();
        if (!editValidation.validateAll()) return;
        setSubmitting(true);

        try {
            const updatePayload = { ...editFormData };
            if (!updatePayload.password) delete updatePayload.password;
            const result = await usersAPI.updateUser(editingUser.empId, updatePayload);
            if (result.success) {
                toast.success('User updated successfully!');
                setShowEditModal(false);
                setEditingUser(null);
                fetchUsers();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update user');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDeleteClick = async (userId) => {
        if (window.confirm('Are you sure you want to delete this user?')) {
            try {
                await usersAPI.deleteUser(userId);
                toast.success('User deleted successfully');
                fetchUsers();
            } catch (error) {
                toast.error(error.response?.data?.message || 'Failed to delete user');
            }
        }
    };

    const fieldsToSearch = ['name', 'email', 'empId', 'phone', 'role', 'department.name'];
    const filteredUsers = filterBySearch(users, searchTerm, fieldsToSearch);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-text-primary dark:text-white">
                        User Management
                    </h1>
                    <p className="text-text-secondary dark:text-gray-400 mt-1">
                        Manage system users and their roles
                    </p>
                </div>
                <Button onClick={() => { setShowCreateModal(true); createValidation.resetValidation(); }}>
                    <Plus className="w-5 h-5" />
                    Create User
                </Button>
            </div>

            {/* Search */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 border border-border dark:border-gray-700">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-text-secondary dark:text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search users..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-border dark:border-gray-700 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none bg-white dark:bg-gray-900 text-text-primary dark:text-white"
                    />
                </div>
            </div>

            {/* Users Table */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-border dark:border-gray-700">
                <Table
                    columns={columns}
                    data={filteredUsers}
                    loading={loading}
                />
            </div>

            {/* Create User Modal */}
            <Modal
                isOpen={showCreateModal}
                onClose={() => setShowCreateModal(false)}
                title="Create New User"
            >
                <form onSubmit={handleCreateUser} className="space-y-4">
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
                        <input
                            type="password"
                            required
                            minLength={8}
                            value={formData.password}
                            onChange={(e) => { setFormData({ ...formData, password: e.target.value }); createValidation.handleChange('password'); }}
                            onBlur={() => createValidation.handleBlur('password')}
                            className={createValidation.getFieldClass('password', inputClass)}
                        />
                        <FieldError error={createValidation.getFieldError('password')} />
                        {!createValidation.getFieldError('password') && (
                            <p className="text-xs text-text-secondary dark:text-gray-400 mt-1">
                                Min 8 chars, uppercase, lowercase, number, special char
                            </p>
                        )}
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
                            Designation
                        </label>
                        <input
                            type="text"
                            value={formData.designation}
                            onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                            placeholder="e.g. Senior Engineer"
                            className={inputClass}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-text-primary dark:text-white mb-2">
                            Role *
                        </label>
                        <select
                            required
                            value={formData.role}
                            onChange={(e) => {
                                const newRole = e.target.value;
                                setFormData({ ...formData, role: newRole });
                            }}
                            className={inputClass}
                        >
                            <option value="EMPLOYEE">Employee</option>
                            <option value="DEPARTMENT_ADMIN">Department Admin</option>
                            <option value="SUPER_ADMIN">Super Admin</option>
                        </select>
                    </div>

                    {formData.role !== 'SUPER_ADMIN' && (
                        <div>
                            <label className="block text-sm font-medium text-text-primary dark:text-white mb-2">
                                Department *
                            </label>
                            <select
                                required
                                value={formData.departmentId}
                                onChange={(e) => { setFormData({ ...formData, departmentId: e.target.value }); createValidation.handleChange('departmentId'); }}
                                onBlur={() => createValidation.handleBlur('departmentId')}
                                className={createValidation.getFieldClass('departmentId', inputClass)}
                            >
                                <option value="">Select Department</option>
                                {departments.map((dept) => (
                                    <option key={dept.id} value={dept.id}>
                                        {dept.name}
                                    </option>
                                ))}
                            </select>
                            <FieldError error={createValidation.getFieldError('departmentId')} />
                        </div>
                    )}

                    <div>
                        <label className="block text-sm font-medium text-text-primary dark:text-white mb-2">
                            Employee ID {formData.role === 'EMPLOYEE' ? '*' : ''}
                        </label>
                        <input
                            type="text"
                            required={formData.role === 'EMPLOYEE'}
                            value={formData.role === 'EMPLOYEE' ? formData.empId : 'Auto-assigned on save'}
                            onChange={(e) => { setFormData({ ...formData, empId: e.target.value }); createValidation.handleChange('empId'); }}
                            onBlur={() => createValidation.handleBlur('empId')}
                            readOnly={formData.role !== 'EMPLOYEE'}
                            placeholder={formData.role === 'EMPLOYEE' ? "e.g. 1001" : ""}
                            className={`${createValidation.getFieldClass('empId', inputClass)} ${formData.role !== 'EMPLOYEE' ? 'bg-gray-50 dark:bg-gray-700 cursor-not-allowed text-gray-500' : ''}`}
                        />
                        {formData.role === 'EMPLOYEE' && <FieldError error={createValidation.getFieldError('empId')} />}
                        <p className="text-xs text-text-secondary dark:text-gray-400 mt-1">
                            {formData.role === 'EMPLOYEE' 
                                ? 'Enter a unique numeric Employee ID for the employee.' 
                                : 'Employee ID will be automatically generated based on the selected role.'}
                        </p>
                    </div>

                    <div className="flex gap-4 pt-4">
                        <Button type="submit" loading={submitting}>
                            Create User
                        </Button>
                        <Button type="button" variant="secondary" onClick={() => setShowCreateModal(false)}>
                            Cancel
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Edit User Modal */}
            <Modal
                isOpen={showEditModal}
                onClose={() => {
                    setShowEditModal(false);
                    setEditingUser(null);
                }}
                title="Edit User"
            >
                <form onSubmit={handleUpdateUser} className="space-y-4">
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
                            Employee ID {editFormData.role === 'EMPLOYEE' ? '*' : ''}
                        </label>
                        <input
                            type="text"
                            required={editFormData.role === 'EMPLOYEE'}
                            value={editFormData.empId}
                            onChange={(e) => { setEditFormData({ ...editFormData, empId: e.target.value }); editValidation.handleChange('empId'); }}
                            onBlur={() => editValidation.handleBlur('empId')}
                            readOnly={editFormData.role !== 'EMPLOYEE'}
                            className={`${editValidation.getFieldClass('empId', inputClass)} ${editFormData.role !== 'EMPLOYEE' ? 'bg-gray-50 dark:bg-gray-700 cursor-not-allowed text-gray-500' : ''}`}
                        />
                        {editFormData.role === 'EMPLOYEE' && <FieldError error={editValidation.getFieldError('empId')} />}
                        <p className="text-xs text-text-secondary dark:text-gray-400 mt-1">
                            {editFormData.role === 'EMPLOYEE'
                                ? 'Employee ID can be edited for employees. Must be a unique number.'
                                : 'Employee ID is auto-assigned for department admins and cannot be changed.'}
                        </p>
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
                        <input
                            type="password"
                            value={editFormData.password}
                            onChange={(e) => {
                                setEditFormData({ ...editFormData, password: e.target.value });
                                editValidation.handleChange('password');
                            }}
                            onBlur={() => editValidation.handleBlur('password')}
                            className={editValidation.getFieldClass('password', inputClass)}
                            placeholder="New password"
                        />
                        <FieldError error={editValidation.getFieldError('password')} />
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

                    <div>
                        <label className="block text-sm font-medium text-text-primary dark:text-white mb-2">
                            Role *
                        </label>
                        <select
                            required
                            value={editFormData.role}
                            onChange={(e) => {
                                const newRole = e.target.value;
                                setEditFormData({ ...editFormData, role: newRole });
                            }}
                            className={inputClass}
                        >
                            <option value="EMPLOYEE">Employee</option>
                            <option value="DEPARTMENT_ADMIN">Department Admin</option>
                            <option value="SUPER_ADMIN">Super Admin</option>
                        </select>
                    </div>

                    {editFormData.role !== 'SUPER_ADMIN' && (
                        <div>
                            <label className="block text-sm font-medium text-text-primary dark:text-white mb-2">
                                Department *
                            </label>
                            <select
                                required
                                value={editFormData.departmentId}
                                onChange={(e) => { setEditFormData({ ...editFormData, departmentId: e.target.value }); editValidation.handleChange('departmentId'); }}
                                onBlur={() => editValidation.handleBlur('departmentId')}
                                className={editValidation.getFieldClass('departmentId', inputClass)}
                            >
                                <option value="">Select Department</option>
                                {(departments || []).map((dept) => (
                                    <option key={dept.id} value={dept.id}>
                                        {dept.name}
                                    </option>
                                ))}
                            </select>
                            <FieldError error={editValidation.getFieldError('departmentId')} />
                        </div>
                    )}

                    <div className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            id="isActive"
                            checked={editFormData.isActive}
                            onChange={(e) => setEditFormData({ ...editFormData, isActive: e.target.checked })}
                            className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                        />
                        <label htmlFor="isActive" className="text-sm font-medium text-text-primary dark:text-white">
                            Active
                        </label>
                    </div>

                    <div className="flex gap-4 pt-4">
                        <Button type="submit" loading={submitting}>
                            Update User
                        </Button>
                        <Button type="button" variant="secondary" onClick={() => setShowEditModal(false)}>
                            Cancel
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default Users;
