import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Search } from 'lucide-react';
import { filterBySearch } from '../../utils/search';
import Table from '../../components/common/Table';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import FieldError from '../../components/common/FieldError';
import { departmentsAPI } from '../../api/departments';
import { useToast } from '../../context/ToastContext';
import useFormValidation from '../../hooks/useFormValidation';
import { required, minLength } from '../../utils/validators';

const Departments = () => {
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingDept, setEditingDept] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [formData, setFormData] = useState({ name: '', description: '' });
    const [submitting, setSubmitting] = useState(false);
    const toast = useToast();

    const inputClass = 'w-full px-4 py-2 border border-border dark:border-gray-700 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none bg-white dark:bg-gray-900 text-text-primary dark:text-white';

    const rules = {
        name: [required('Department Name'), minLength(2, 'Department Name')],
    };

    const { handleBlur, handleChange, validateAll, getFieldError, getFieldClass, resetValidation } = useFormValidation(rules, formData);

    useEffect(() => {
        fetchDepartments();
    }, []);

    const fetchDepartments = async () => {
        try {
            setLoading(true);
            const data = await departmentsAPI.getDepartments();
            if (data.success) {
                setDepartments(data.data || []);
            }
        } catch (error) {
            console.error('Error fetching departments:', error);
            toast.error('Failed to load departments');
            setDepartments([]);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateAll()) return;
        setSubmitting(true);

        try {
            const result = editingDept
                ? await departmentsAPI.updateDepartment(editingDept.id, formData)
                : await departmentsAPI.createDepartment(formData);

            if (result.success) {
                toast.success(`Department ${editingDept ? 'updated' : 'created'} successfully`);
                setShowModal(false);
                setEditingDept(null);
                setFormData({ name: '', description: '' });
                resetValidation();
                fetchDepartments();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Operation failed');
        } finally {
            setSubmitting(false);
        }
    };

    const handleEdit = (dept) => {
        setEditingDept(dept);
        setFormData({ name: dept.name, description: dept.description || '' });
        resetValidation();
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this department?')) return;

        try {
            const result = await departmentsAPI.deleteDepartment(id);
            if (result.success) {
                toast.success('Department deleted successfully');
                fetchDepartments();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to delete department');
        }
    };

    const columns = [
        { key: 'name', label: 'Name' },
        { key: 'description', label: 'Description' },
        {
            key: '_count',
            label: 'Users',
            render: (value) => value?.users || 0
        },
        {
            key: 'actions',
            label: 'Actions',
            render: (_, row) => (
                <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => handleEdit(row)}>
                        <Edit className="w-4 h-4" />
                    </Button>
                    <Button size="sm" variant="danger" onClick={() => handleDelete(row.id)}>
                        <Trash2 className="w-4 h-4" />
                    </Button>
                </div>
            )
        },
    ];

    const fieldsToSearch = ['name', 'description'];
    const filteredDepartments = filterBySearch(departments, searchTerm, fieldsToSearch);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-text-primary dark:text-white">
                        Departments
                    </h1>
                    <p className="text-text-secondary dark:text-gray-400 mt-1">
                        Manage organization departments
                    </p>
                </div>
                <Button onClick={() => { setShowModal(true); setEditingDept(null); setFormData({ name: '', description: '' }); resetValidation(); }}>
                    <Plus className="w-5 h-5" />
                    Create Department
                </Button>
            </div>

            {/* Search */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 border border-border dark:border-gray-700">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-text-secondary dark:text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search departments..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-border dark:border-gray-700 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none bg-white dark:bg-gray-900 text-text-primary dark:text-white"
                    />
                </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-border dark:border-gray-700">
                <Table columns={columns} data={filteredDepartments} loading={loading} />
            </div>

            <Modal
                isOpen={showModal}
                onClose={() => {
                    setShowModal(false);
                    setEditingDept(null);
                    setFormData({ name: '', description: '' });
                }}
                title={editingDept ? 'Edit Department' : 'Create Department'}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-text-primary dark:text-white mb-2">
                            Name *
                        </label>
                        <input
                            type="text"
                            required
                            value={formData.name}
                            onChange={(e) => { setFormData({ ...formData, name: e.target.value }); handleChange('name'); }}
                            onBlur={() => handleBlur('name')}
                            className={getFieldClass('name', inputClass)}
                        />
                        <FieldError error={getFieldError('name')} />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-text-primary dark:text-white mb-2">
                            Description
                        </label>
                        <textarea
                            rows={3}
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            className={inputClass}
                        />
                    </div>

                    <div className="flex gap-4 pt-4">
                        <Button type="submit" loading={submitting}>
                            {editingDept ? 'Update' : 'Create'}
                        </Button>
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => {
                                setShowModal(false);
                                setEditingDept(null);
                                setFormData({ name: '', description: '' });
                            }}
                        >
                            Cancel
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default Departments;
