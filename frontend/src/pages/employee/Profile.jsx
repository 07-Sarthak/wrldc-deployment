import { useState, useEffect } from 'react';
import { User, Mail, Phone, Building2, Briefcase, IdCard } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import axios from '../../api/axios';

const Profile = () => {
    const { user } = useAuth();
    const [profileData, setProfileData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            setLoading(true);
            const response = await axios.get('/auth/session');
            if (response.data.success) {
                setProfileData(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching profile:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-700"></div>
            </div>
        );
    }

    if (!profileData) {
        return (
            <div className="text-center text-text-secondary dark:text-gray-400">
                Unable to load profile data
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold text-text-primary dark:text-white">
                    My Profile
                </h1>
                <p className="text-text-secondary dark:text-gray-400 mt-1">
                    View your employee information
                </p>
            </div>

            {/* Profile Card */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-border dark:border-gray-700 overflow-hidden">
                {/* Header */}
                <div className="bg-gradient-to-r from-primary-600 to-primary-700 px-6 py-8">
                    <div className="flex items-center gap-4">
                        <div className="w-20 h-20 rounded-full bg-white dark:bg-gray-800 flex items-center justify-center">
                            <User className="w-10 h-10 text-primary-600" />
                        </div>
                        <div className="text-white">
                            <h2 className="text-2xl font-bold">{profileData.name}</h2>
                            <p className="text-primary-100 mt-1">{profileData.designation || 'Employee'}</p>
                        </div>
                    </div>
                </div>

                {/* Profile Details */}
                <div className="p-6 space-y-6">
                    {/* Employee ID - Only for Employees */}
                    {profileData.role === 'EMPLOYEE' && (
                        <div className="flex items-start gap-4">
                            <div className="w-12 h-12 rounded-lg bg-primary-50 dark:bg-primary-900/20 flex items-center justify-center flex-shrink-0">
                                <IdCard className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                            </div>
                            <div className="flex-1">
                                <label className="text-sm font-medium text-text-secondary dark:text-gray-400">
                                    Employee ID
                                </label>
                                <p className="text-lg font-semibold text-text-primary dark:text-white mt-1">
                                    {profileData.empId || 'N/A'}
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Name */}
                    <div className="flex items-start gap-4">
                        <div className="w-12 h-12 rounded-lg bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center flex-shrink-0">
                            <User className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                        </div>
                        <div className="flex-1">
                            <label className="text-sm font-medium text-text-secondary dark:text-gray-400">
                                Full Name
                            </label>
                            <p className="text-lg font-semibold text-text-primary dark:text-white mt-1">
                                {profileData.name}
                            </p>
                        </div>
                    </div>

                    {/* Email */}
                    <div className="flex items-start gap-4">
                        <div className="w-12 h-12 rounded-lg bg-green-50 dark:bg-green-900/20 flex items-center justify-center flex-shrink-0">
                            <Mail className="w-6 h-6 text-green-600 dark:text-green-400" />
                        </div>
                        <div className="flex-1">
                            <label className="text-sm font-medium text-text-secondary dark:text-gray-400">
                                Email Address
                            </label>
                            <p className="text-lg font-semibold text-text-primary dark:text-white mt-1">
                                {profileData.email}
                            </p>
                        </div>
                    </div>

                    {/* Phone */}
                    {profileData.phone && (
                        <div className="flex items-start gap-4">
                            <div className="w-12 h-12 rounded-lg bg-purple-50 dark:bg-purple-900/20 flex items-center justify-center flex-shrink-0">
                                <Phone className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                            </div>
                            <div className="flex-1">
                                <label className="text-sm font-medium text-text-secondary dark:text-gray-400">
                                    Phone Number
                                </label>
                                <p className="text-lg font-semibold text-text-primary dark:text-white mt-1">
                                    {profileData.phone}
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Department */}
                    {profileData.department && (
                        <div className="flex items-start gap-4">
                            <div className="w-12 h-12 rounded-lg bg-orange-50 dark:bg-orange-900/20 flex items-center justify-center flex-shrink-0">
                                <Building2 className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                            </div>
                            <div className="flex-1">
                                <label className="text-sm font-medium text-text-secondary dark:text-gray-400">
                                    Department
                                </label>
                                <p className="text-lg font-semibold text-text-primary dark:text-white mt-1">
                                    {profileData.department.name}
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Designation */}
                    {profileData.designation && (
                        <div className="flex items-start gap-4">
                            <div className="w-12 h-12 rounded-lg bg-pink-50 dark:bg-pink-900/20 flex items-center justify-center flex-shrink-0">
                                <Briefcase className="w-6 h-6 text-pink-600 dark:text-pink-400" />
                            </div>
                            <div className="flex-1">
                                <label className="text-sm font-medium text-text-secondary dark:text-gray-400">
                                    Designation
                                </label>
                                <p className="text-lg font-semibold text-text-primary dark:text-white mt-1">
                                    {profileData.designation}
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </div>


        </div>
    );
};

export default Profile;
