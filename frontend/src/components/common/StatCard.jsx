const StatCard = ({ title, value, icon: Icon, trend, color = 'primary' }) => {
    const colors = {
        primary: 'bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300',
        success: 'bg-green-50 dark:bg-green-900/20 text-success dark:text-green-300',
        error: 'bg-red-50 dark:bg-red-900/20 text-error dark:text-red-300',
        warning: 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-300',
        info: 'bg-blue-50 dark:bg-blue-900/20 text-info dark:text-blue-300',
    };

    return (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border border-border dark:border-gray-700">
            <div className="flex items-center justify-between">
                <div className="flex-1">
                    <p className="text-sm font-medium text-text-secondary dark:text-gray-400 mb-1">
                        {title}
                    </p>
                    <p className="text-3xl font-bold text-text-primary dark:text-white">
                        {value}
                    </p>
                    {trend && (
                        <p className={`text-sm mt-2 ${trend.startsWith('+') ? 'text-success' : 'text-error'}`}>
                            {trend}
                        </p>
                    )}
                </div>
                {Icon && (
                    <div className={`p-3 rounded-lg ${colors[color]}`}>
                        <Icon className="w-8 h-8" />
                    </div>
                )}
            </div>
        </div>
    );
};

export default StatCard;
