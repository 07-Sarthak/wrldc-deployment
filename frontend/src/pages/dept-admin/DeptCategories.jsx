import { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Search } from 'lucide-react';
import { filterBySearch } from '../../utils/search';
import Table from '../../components/common/Table';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import FieldError from '../../components/common/FieldError';
import { categoriesAPI } from '../../api/departments';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import useFormValidation from '../../hooks/useFormValidation';
import { required, minLength } from '../../utils/validators';

const DeptCategories = () => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    const { user } = useAuth();
    const toast = useToast();

    const [formData, setFormData] = useState({
        name: '',
        description: '',
    });

    const [editFormData, setEditFormData] = useState({
        name: '',
        description: '',
    });

    const rules = {
        name: [required('Name'), minLength(2, 'Name')],
    };

    const createValidation = useFormValidation(rules, formData);
    const editValidation = useFormValidation(rules, editFormData);

    const inputClass = 'w-full px-4 py-2 border border-border dark:border-gray-700 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none bg-white dark:bg-gray-900 text-text-primary dark:text-white';

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            setLoading(true);
            const data = await categoriesAPI.getCategories();
            if (data.success) {
                // Filter categories for the current department
                const deptCategories = (data.data || []).filter(cat => cat.departmentId === user.departmentId);
                setCategories(deptCategories);
            }
        } catch (error) {
            toast.error('Failed to load categories');
        } finally {
            setLoading(false);
        }
    };

    const handleCreateCategory = async (e) => {
        e.preventDefault();
        if (!createValidation.validateAll()) return;

        try {
            setSubmitting(true);
            const result = await categoriesAPI.createCategory({
                ...formData,
                departmentId: user.departmentId,
            });
            if (result.success) {
                toast.success('Category created successfully!');
                setShowCreateModal(false);
                setFormData({ name: '', description: '' });
                createValidation.resetValidation();
                fetchCategories();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to create category');
        } finally {
            setSubmitting(false);
        }
    };

    const handleEditClick = (category) => {
        setEditingCategory(category);
        setEditFormData({
            name: category.name,
            description: category.description || '',
        });
        editValidation.resetValidation();
        setShowEditModal(true);
    };

    const handleUpdateCategory = async (e) => {
        e.preventDefault();
        if (!editValidation.validateAll()) return;

        try {
            setSubmitting(true);
            const result = await categoriesAPI.updateCategory(editingCategory.id, editFormData);
            if (result.success) {
                toast.success('Category updated successfully!');
                setShowEditModal(false);
                setEditingCategory(null);
                fetchCategories();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update category');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDeleteCategory = async (categoryId) => {
        if (!window.confirm('Are you sure you want to delete this category?')) return;

        try {
            const result = await categoriesAPI.deleteCategory(categoryId);
            if (result.success) {
                toast.success('Category deleted');
                fetchCategories();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to delete category');
        }
    };

    const columns = [
        { key: 'name', label: 'Name' },
        {
            key: 'description',
            label: 'Description',
            render: (val) => val || '-'
        },
        {
            key: 'actions',
            label: 'Actions',
            render: (_, row) => (
                <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => handleEditClick(row)}>
                        <Edit className="w-4 h-4" />
                    </Button>
                    <Button size="sm" variant="danger" onClick={() => handleDeleteCategory(row.id)}>
                        <Trash2 className="w-4 h-4" />
                    </Button>
                </div>
            )
        },
    ];

    const fieldsToSearch = ['name', 'description'];
    const filteredCategories = filterBySearch(categories, searchTerm, fieldsToSearch);

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-start">
                <div>
                    <h1 className="text-3xl font-bold text-text-primary dark:text-white">
                        Department Categories
                    </h1>
                    <p className="text-text-secondary dark:text-gray-400 mt-1">
                        Manage categories for your department
                    </p>
                </div>
                <Button onClick={() => setShowCreateModal(true)}>
                    <Plus className="w-5 h-5 mr-2" />
                    Add Category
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
                <Table
                    columns={columns}
                    data={filteredCategories}
                    loading={loading}
                />
            </div>

            {/* Create Modal */}
            <Modal isOpen={showCreateModal} onClose={() => setShowCreateModal(false)} title="Add New Category">
                <form onSubmit={handleCreateCategory} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-text-primary dark:text-white mb-2">Name *</label>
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
                        <label className="block text-sm font-medium text-text-primary dark:text-white mb-2">Description</label>
                        <textarea
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            className={inputClass}
                            rows={3}
                        />
                    </div>
                    <div className="flex gap-3 pt-4">
                        <Button type="submit" loading={submitting} className="flex-1">Create</Button>
                        <Button type="button" variant="outline" onClick={() => setShowCreateModal(false)} className="flex-1">Cancel</Button>
                    </div>
                </form>
            </Modal>

            {/* Edit Modal */}
            <Modal isOpen={showEditModal} onClose={() => setShowEditModal(false)} title="Edit Category">
                <form onSubmit={handleUpdateCategory} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-text-primary dark:text-white mb-2">Name *</label>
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
                        <label className="block text-sm font-medium text-text-primary dark:text-white mb-2">Description</label>
                        <textarea
                            value={editFormData.description}
                            onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
                            className={inputClass}
                            rows={3}
                        />
                    </div>
                    <div className="flex gap-3 pt-4">
                        <Button type="submit" loading={submitting} className="flex-1">Update</Button>
                        <Button type="button" variant="outline" onClick={() => setShowEditModal(false)} className="flex-1">Cancel</Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default DeptCategories;
