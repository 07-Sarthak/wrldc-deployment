import { useState, useEffect } from 'react';
import { Plus, Upload } from 'lucide-react';
import Button from '../../components/common/Button';
import FieldError from '../../components/common/FieldError';
import { ticketsAPI } from '../../api/tickets';
import { categoriesAPI, departmentsAPI } from '../../api/departments';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import useFormValidation from '../../hooks/useFormValidation';
import { required, minLength, maxLength, selectRequired } from '../../utils/validators';

const CreateTicket = () => {
    const [formData, setFormData] = useState({
        subject: '',
        description: '',
        categoryId: '',
        departmentId: '',
        priority: 'MEDIUM',
    });
    const [categories, setCategories] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [files, setFiles] = useState([]);
    const [loading, setLoading] = useState(false);
    const toast = useToast();
    const { user } = useAuth();

    const inputClass = 'w-full px-4 py-2 border border-border dark:border-gray-700 rounded-md focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none bg-white dark:bg-gray-900 text-text-primary dark:text-white';

    const rules = {
        subject: [required('Subject'), minLength(5, 'Subject'), maxLength(200, 'Subject')],
        categoryId: [selectRequired('Category')],
        departmentId: [selectRequired('Department')],
        description: [required('Description'), minLength(20, 'Description')],
    };

    const { handleBlur, handleChange, validateAll, getFieldError, getFieldClass, resetValidation } = useFormValidation(rules, formData);

    useEffect(() => {
        fetchCategories();
        fetchDepartments();
    }, []);

    const fetchCategories = async () => {
        try {
            const data = await categoriesAPI.getCategories();
            if (data.success) {
                setCategories(data.data || []);
            }
        } catch (error) {
            console.error('Error fetching categories:', error);
            setCategories([]);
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
        setLoading(true);

        try {
            const formDataToSend = new FormData();
            Object.keys(formData).forEach(key => {
                formDataToSend.append(key, formData[key]);
            });
            files.forEach(file => {
                formDataToSend.append('files', file);
            });

            const result = await ticketsAPI.createTicket(formDataToSend);
            if (result.success) {
                toast.success('Ticket created successfully!');
                setFormData({
                    subject: '',
                    description: '',
                    categoryId: '',
                    departmentId: '',
                    priority: 'MEDIUM',
                });
                setFiles([]);
                resetValidation();
            }
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to create ticket');
        } finally {
            setLoading(false);
        }
    };

    const handleFileChange = (e) => {
        const selectedFiles = Array.from(e.target.files);
        if (files.length + selectedFiles.length > 3) {
            toast.warning('Maximum 3 files allowed');
            return;
        }
        const validFiles = selectedFiles.filter(file => file.size <= 1 * 1024 * 1024);
        if (validFiles.length !== selectedFiles.length) {
            toast.warning('Some files exceed 1MB limit');
        }
        setFiles([...files, ...validFiles]);
    };

    const removeFile = (index) => {
        setFiles(files.filter((_, i) => i !== index));
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-text-primary dark:text-white">
                    Create New Ticket
                </h1>
                <p className="text-text-secondary dark:text-gray-400 mt-1">
                    Submit a new ticket for assistance
                </p>
            </div>

            <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border border-border dark:border-gray-700 space-y-6">
                {/* Subject */}
                <div>
                    <label className="block text-sm font-medium text-text-primary dark:text-white mb-2">
                        Subject *
                    </label>
                    <input
                        type="text"
                        required
                        value={formData.subject}
                        onChange={(e) => { setFormData({ ...formData, subject: e.target.value }); handleChange('subject'); }}
                        onBlur={() => handleBlur('subject')}
                        className={getFieldClass('subject', inputClass)}
                        placeholder="Brief description of the issue"
                    />
                    <FieldError error={getFieldError('subject')} />
                </div>

                {/* Category & Department */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-text-primary dark:text-white mb-2">
                            Department *
                        </label>
                        <select
                            required
                            value={formData.departmentId}
                            onChange={(e) => {
                                setFormData({ ...formData, departmentId: e.target.value, categoryId: '' });
                                handleChange('departmentId');
                            }}
                            onBlur={() => handleBlur('departmentId')}
                            className={getFieldClass('departmentId', inputClass)}
                        >
                            <option value="">Select Department</option>
                            {(departments || []).map((dept) => (
                                <option key={dept.id} value={dept.id}>
                                    {dept.name}
                                </option>
                            ))}
                        </select>
                        <FieldError error={getFieldError('departmentId')} />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-text-primary dark:text-white mb-2">
                            Category *
                        </label>
                        <select
                            required
                            value={formData.categoryId}
                            onChange={(e) => { setFormData({ ...formData, categoryId: e.target.value }); handleChange('categoryId'); }}
                            onBlur={() => handleBlur('categoryId')}
                            className={getFieldClass('categoryId', inputClass)}
                            disabled={!formData.departmentId}
                        >
                            <option value="">{formData.departmentId ? 'Select Category' : 'First select a department'}</option>
                            {(categories || [])
                                .filter(cat => cat.departmentId === formData.departmentId)
                                .map((cat) => (
                                    <option key={cat.id} value={cat.id}>
                                        {cat.name}
                                    </option>
                                ))}
                        </select>
                        <FieldError error={getFieldError('categoryId')} />
                    </div>
                </div>

                {/* Description */}
                <div>
                    <label className="block text-sm font-medium text-text-primary dark:text-white mb-2">
                        Description *
                    </label>
                    <textarea
                        required
                        rows={6}
                        value={formData.description}
                        onChange={(e) => { setFormData({ ...formData, description: e.target.value }); handleChange('description'); }}
                        onBlur={() => handleBlur('description')}
                        className={getFieldClass('description', inputClass)}
                        placeholder="Detailed description of the issue..."
                    />
                    <FieldError error={getFieldError('description')} />
                </div>

                {/* Priority */}
                <div>
                    <label className="block text-sm font-medium text-text-primary dark:text-white mb-2">
                        Priority *
                    </label>
                    <select
                        required
                        value={formData.priority}
                        onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                        className={inputClass}
                    >
                        <option value="LOW">Low</option>
                        <option value="MEDIUM">Medium</option>
                        <option value="HIGH">High</option>
                        <option value="CRITICAL">Critical</option>
                    </select>
                </div>

                {/* File Upload */}
                <div>
                    <label className="block text-sm font-medium text-text-primary dark:text-white mb-2">
                        Attachments (Max 3 files, 1MB each)
                    </label>
                    <div className="border-2 border-dashed border-border dark:border-gray-700 rounded-md p-6 text-center">
                        <Upload className="w-12 h-12 mx-auto text-text-secondary dark:text-gray-400 mb-2" />
                        <input
                            type="file"
                            multiple
                            accept="image/*,.pdf"
                            onChange={handleFileChange}
                            className="hidden"
                            id="file-upload"
                        />
                        <label
                            htmlFor="file-upload"
                            className="cursor-pointer text-primary-700 dark:text-primary-300 hover:underline"
                        >
                            Click to upload files
                        </label>
                        <p className="text-xs text-text-secondary dark:text-gray-400 mt-1">
                            PNG, JPG, PDF up to 1MB
                        </p>
                    </div>
                    {files.length > 0 && (
                        <div className="mt-2 space-y-1">
                            {files.map((file, index) => (
                                <div key={index} className="flex items-center justify-between text-sm text-text-secondary dark:text-gray-400 bg-gray-50 dark:bg-gray-700 px-3 py-2 rounded">
                                    <span>{file.name} ({(file.size / 1024).toFixed(2)} KB)</span>
                                    <button
                                        type="button"
                                        onClick={() => removeFile(index)}
                                        className="text-error hover:underline"
                                    >
                                        Remove
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Submit */}
                <div className="flex gap-4">
                    <Button type="submit" loading={loading}>
                        <Plus className="w-5 h-5" />
                        Create Ticket
                    </Button>
                    <Button type="button" variant="secondary" onClick={() => window.history.back()}>
                        Cancel
                    </Button>
                </div>
            </form>
        </div>
    );
};

export default CreateTicket;
