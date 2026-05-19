import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth'; // Assuming useAuth hook is available for auth status

const Header = () => {
    const { user, logout } = useAuth();
    const location = useLocation();

    const navLinks = [
        { name: 'Home', to: '/' },
        { name: 'Products', to: '/products' },
        { name: 'Cart', to: '/cart' },
        { name: 'My Orders', to: '/orders' }, // Link to My Orders page
        // Add other links as needed, e.g., Profile, Admin/Seller dashboards based on role
    ];

    const authLinks = [
        { name: 'Login', to: '/login' },
        { name: 'Register', to: '/register' },
    ];

    // Conditionally show links based on role and authentication
    const renderNavLinks = () => {
        if (!user) return null; // Don't show navigation if not logged in

        return navLinks.map((link) => {
            // Exclude 'My Orders' if not logged in, or other links that require auth
            if (link.to === '/orders' && !user) return null;
            // Potentially hide other links based on user role here
            return (
                <Link
                    key={link.name}
                    to={link.to}
                    className={`text-sm font-medium hover:text-gray-900 ${location.pathname === link.to ? 'text-gray-900' : 'text-gray-600'}`}
                >
                    {link.name}
                </Link>
            );
        }).filter(Boolean); // Remove null entries
    };

    const renderAuthLinks = () => {
        if (user) {
            return (
                <div className="flex items-center space-x-4">
                    <Link to="/profile" className="text-sm font-medium text-gray-600 hover:text-gray-900">
                        Profile
                    </Link>
                    <button
                        onClick={logout}
                        className="text-sm font-medium text-red-500 hover:text-red-700"
                    >
                        Logout
                    </button>
                </div>
            );
        } else {
            return (
                <div className="flex items-center space-x-4">
                    {authLinks.map((link) => (
                        <Link
                            key={link.name}
                            to={link.to}
                            className={`text-sm font-medium hover:text-gray-900 ${location.pathname === link.to ? 'text-gray-900' : 'text-gray-600'}`}
                        >
                            {link.name}
                        </Link>
                    ))}
                </div>
            );
        }
    };

    return (
        <header className="bg-white shadow-sm sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-16">
                    {/* Logo/Brand */}
                    <div className="flex-shrink-0">
                        <Link to="/" className="text-xl font-bold text-gray-800">E-Commerce</Link>
                    </div>

                    {/* Navigation Links */}
                    <nav className="hidden md:flex md:space-x-8">
                        {renderNavLinks()}
                    </nav>

                    {/* Auth Links */}
                    <div className="flex items-center space-x-4">
                        {renderAuthLinks()}
                    </div>

                    {/* Mobile Menu Button (Optional) */}
                    {/* <div className="md:hidden flex items-center">
                        <button className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-indigo-500">
                            <span className="sr-only">Open main menu</span>
                            <svg className="h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16m-7 6h7" />
                            </svg>
                        </button>
                    </div> */}
                </div>
            </div>
            {/* Mobile Menu (Optional) */}
        </header>
    );
};

export default Header;
