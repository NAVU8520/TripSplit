import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import UserProfileDropdown from './UserProfileDropdown';
import logo from '../assets/logo.jpg';

const Layout: React.FC = () => {
    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white shadow-sm sticky top-0 z-40">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
                    <Link to="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
                        <img src={logo} alt="TripSplit Logo" className="h-10 w-10 object-contain rounded-full" />
                        <h1 className="text-2xl font-bold text-gray-900">TripSplit</h1>
                    </Link>
                    <UserProfileDropdown />
                </div>
            </header>
            <main className="max-w-3xl mx-auto px-4 py-6">
                <Outlet />
            </main>
        </div>
    );
};

export default Layout;
