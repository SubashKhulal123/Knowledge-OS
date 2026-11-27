import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRightIcon, HomeIcon } from '@heroicons/react/24/outline';

const Breadcrumb = () => {
    const location = useLocation();
    const pathnames = location.pathname.split('/').filter(x => x);

    const getPageName = (path) => {
        const names = {
            'dashboard': 'Dashboard',
            'items': 'My Notes',
            'search': 'AI Search',
            'analytics': 'Analytics',
            'favorites': 'Favorites',
            'archived': 'Archived',
            'settings': 'Settings',
            'trash': 'Trash',
            'new': 'New Note'
        };
        return names[path] || path.charAt(0).toUpperCase() + path.slice(1);
    };

    // Don't show breadcrumb on dashboard
    if (location.pathname === '/dashboard') return null;

    return (
        <nav className="flex items-center gap-2 text-sm text-gray-500 mb-4">
            <Link to="/dashboard" className="hover:text-primary transition-colors">
                <HomeIcon className="w-4 h-4" />
            </Link>
            {pathnames.map((name, index) => {
                const routeTo = `/${pathnames.slice(0, index + 1).join('/')}`;
                const isLast = index === pathnames.length - 1;
                return (
                    <React.Fragment key={name}>
                        <ChevronRightIcon className="w-3 h-3" />
                        {isLast ? (
                            <span className="text-primary">{getPageName(name)}</span>
                        ) : (
                            <Link to={routeTo} className="hover:text-primary transition-colors">
                                {getPageName(name)}
                            </Link>
                        )}
                    </React.Fragment>
                );
            })}
        </nav>
    );
};

export default Breadcrumb;