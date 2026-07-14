import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Search } from 'lucide-react';
import { filterBySearch } from '../../utils/search';
import Table from '../../components/common/Table';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import FieldError from '../../components/common/FieldError';
import { categoriesAPI, departmentsAPI } from '../../api/departments';
import { useToast } from '../../context/ToastContext';
import useFormValidation from '../../hooks/useFormValidation';
import { required, minLength, selectRequired } from '../../utils/validators';

const Categories = () => {
    const [categories, setCategories] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [formData, setFormData] = useState({ name: '', description: '', departmentId: '' });
    const [submitting, setSubmitting] = useState(false);
    const toast = useToast();

    const inputClass = 'w-full px-4 py-2 border border-border dark:border-gray-700 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none bg-white dark:bg-gray-900 text-text-primary dark:text-white';

    const rules = {
        name: [required('Category Name'), minLength(2, 'Category Name')],
        departmentId: [selectRequired('Department')],
    };

    const { handleBlur, handleChange, validateAll, getFieldError, getFieldClass, resetValidation } = useFormValidation(rules, formData);

    useEffect(() => {
        fetchCategories();
        fetchDepartments();
    }, []);

    const fetchCategories = async () => {
        try {
            setLoading(true);
            const data = await categoriesAPI.getCategories();
            if (data.success) {
                setCategories(data.data || []);
            }
        } catch (error) {
            toast.error('Failed to load categories');
            setCategories([]);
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

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateAll()) return;
        setSubmitting(true);

        try {
            const result = editingCategory
                ? await categoriesAPI.updateCategory(editingCategory.id, formData)
                : await categoriesAPI.createCategory(formData);

            if (result.success) {
                toast.success(`Category ${editingCategory ? 'updated' : 'created'} successfully`);
                setShowModal(false);
                setEditingCategory(null);
                setFormData({ name: '', description: '', departmentId: '' });
                resetValidation();
                fetchCategories();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Operation failed');
        } finally {
            setSubmitting(false);
        }
    };

    const handleEdit = (category) => {
        setEditingCategory(category);
        setFormData({
            name: category.name,
            description: category.description || '',
            departmentId: category.departmentId
        });
        resetValidation();
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this category?')) return;

        try {
            const result = await categoriesAPI.deleteCategory(id);
            if (result.success) {
                toast.success('Category deleted successfully');
                fetchCategories();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to delete category');
        }
    };

    const columns = [
        { key: 'name', label: 'Name' },
        { key: 'description', label: 'Description' },
        {
            key: 'department',
            label: 'Department',
            render: (value) => value?.name || 'N/A'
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

    const fieldsToSearch = ['name', 'description', 'department.name'];
    const filteredCategories = filterBySearch(categories, searchTerm, fieldsToSearch);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-text-primary dark:text-white">
                        Categories
                    </h1>
                    <p className="text-text-secondary dark:text-gray-400 mt-1">
                        Manage ticket categories
                    </p>
                </div>
                <Button onClick={() => { setShowModal(true); setEditingCategory(null); setFormData({ name: '', description: '', departmentId: '' }); resetValidation(); }}>
                    <Plus className="w-5 h-5" />
                    Create Category
                </Button>
            </div>

            {/* Search */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-4 border border-border dark:border-gray-700">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-text-secondary dark:text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search categories..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-border dark:border-gray-700 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none bg-white dark:bg-gray-900 text-text-primary dark:text-white"
                    />
                </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-border dark:border-gray-700">
                <Table columns={columns} data={filteredCategories} loading={loading} />
            </div>

            <Modal
                isOpen={showModal}
                onClose={() => {
                    setShowModal(false);
                    setEditingCategory(null);
                    setFormData({ name: '', description: '', departmentId: '' });
                }}
                title={editingCategory ? 'Edit Category' : 'Create Category'}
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
                            Department *
                        </label>
                        <select
                            required
                            value={formData.departmentId}
                            onChange={(e) => { setFormData({ ...formData, departmentId: e.target.value }); handleChange('departmentId'); }}
                            onBlur={() => handleBlur('departmentId')}
                            className={getFieldClass('departmentId', inputClass)}
                        >
                            <option value="">Select Department</option>
                            {departments.map((dept) => (
                                <option key={dept.id} value={dept.id}>
                                    {dept.name}
                                </option>
                            ))}
                        </select>
                        <FieldError error={getFieldError('departmentId')} />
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
                            {editingCategory ? 'Update' : 'Create'}
                        </Button>
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => {
                                setShowModal(false);
                                setEditingCategory(null);
                                setFormData({ name: '', description: '', departmentId: '' });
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

export default Categories;
