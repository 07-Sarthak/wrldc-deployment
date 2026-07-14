import { FolderTree, Plus, Edit2, Trash2, Search } from 'lucide-react';
import { useState, useEffect } from 'react';
import { filterBySearch } from '../../utils/search';
import Modal from '../../components/common/Modal';
import { assetsAPI } from '../../api/assets';
import { useToast } from '../../context/ToastContext';

const AssetCategories = () => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [formData, setFormData] = useState({ name: '', description: '' });
    const toast = useToast();

    const inputClass = 'w-full px-3 py-2 border border-border dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-text-primary dark:text-white outline-none focus:ring-2 focus:ring-purple-500';

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            setLoading(true);
            const data = await assetsAPI.getCategories();
            if (data.success) {
                setCategories(data.data || []);
            }
        } catch (error) {
            console.error('Error fetching categories:', error);
            toast.error('Failed to load categories');
            setCategories([]);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async () => {
        if (!formData.name.trim()) {
            toast.error('Category name is required');
            return;
        }
        try {
            setSubmitting(true);
            const result = editingCategory
                ? await assetsAPI.updateCategory(editingCategory.id, formData)
                : await assetsAPI.createCategory(formData);

            if (result.success) {
                toast.success(`Category ${editingCategory ? 'updated' : 'created'} successfully`);
                setShowModal(false);
                setEditingCategory(null);
                setFormData({ name: '', description: '' });
                fetchCategories();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Operation failed');
        } finally {
            setSubmitting(false);
        }
    };

    const handleEditClick = (cat) => {
        setEditingCategory(cat);
        setFormData({ name: cat.name, description: cat.description || '' });
        setShowModal(true);
    };

    const handleDeleteClick = async (id) => {
        if (!confirm('Are you sure you want to delete this category?')) return;
        try {
            const result = await assetsAPI.deleteCategory(id);
            if (result.success) {
                toast.success('Category deleted successfully');
                fetchCategories();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to delete category');
        }
    };

    const filteredCategories = filterBySearch(categories, searchTerm, ['name', 'description']);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-text-primary dark:text-white">Asset Categories</h1>
                    <p className="text-text-secondary dark:text-gray-400 mt-1">Manage asset classification categories</p>
                </div>
                <button
                    onClick={() => { setShowModal(true); setEditingCategory(null); setFormData({ name: '', description: '' }); }}
                    className="flex items-center gap-2 bg-purple-700 hover:bg-purple-800 text-white px-4 py-2 rounded-lg transition-colors"
                >
                    <Plus className="w-5 h-5" />
                    Add Category
                </button>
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

            {loading ? (
                <div className="flex items-center justify-center h-32">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-700"></div>
                </div>
            ) : filteredCategories.length === 0 ? (
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-border dark:border-gray-700 p-12 text-center">
                    <FolderTree className="w-12 h-12 mx-auto mb-3 text-gray-400 opacity-50" />
                    <p className="text-text-secondary dark:text-gray-400">No categories found. Add your first category!</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredCategories.map((cat) => (
                        <div key={cat.id} className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-border dark:border-gray-700 p-5 hover:shadow-lg transition-shadow">
                            <div className="flex items-start justify-between mb-3">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                                        <FolderTree className="w-5 h-5 text-purple-700 dark:text-purple-400" />
                                    </div>
                                    <h3 className="text-lg font-semibold text-text-primary dark:text-white">{cat.name}</h3>
                                </div>
                                <div className="flex items-center gap-1">
                                    <button
                                        onClick={() => handleEditClick(cat)}
                                        className="p-1.5 text-yellow-600 hover:bg-yellow-50 dark:hover:bg-yellow-900/20 rounded-md transition-colors"
                                    >
                                        <Edit2 className="w-4 h-4" />
                                    </button>
                                    <button
                                        onClick={() => handleDeleteClick(cat.id)}
                                        className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition-colors"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                            <p className="text-sm text-text-secondary dark:text-gray-400 mb-3">{cat.description || 'No description'}</p>
                            <div className="flex items-center gap-2">
                                <span className="px-2 py-1 bg-purple-100 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 text-xs font-medium rounded-full">
                                    {cat._count?.assets || 0} assets
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <Modal
                isOpen={showModal}
                onClose={() => { setShowModal(false); setEditingCategory(null); setFormData({ name: '', description: '' }); }}
                title={editingCategory ? 'Edit Asset Category' : 'Add Asset Category'}
            >
                <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
                    <div>
                        <label className="block text-sm font-medium text-text-primary dark:text-white mb-1">Category Name *</label>
                        <input
                            type="text"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            placeholder="e.g. Laptop"
                            className={inputClass}
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-text-primary dark:text-white mb-1">Description</label>
                        <textarea
                            rows="3"
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            placeholder="Brief description..."
                            className={inputClass}
                        ></textarea>
                    </div>
                    <div className="flex justify-end gap-3 pt-4 border-t border-border dark:border-gray-700">
                        <button
                            type="button"
                            onClick={() => { setShowModal(false); setEditingCategory(null); }}
                            className="px-4 py-2 text-text-secondary hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="px-4 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-md transition-colors disabled:opacity-50"
                        >
                            {submitting ? 'Saving...' : (editingCategory ? 'Update Category' : 'Add Category')}
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default AssetCategories;
