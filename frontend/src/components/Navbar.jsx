import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { BookOpen, LogOut, User } from 'lucide-react';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <nav className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16">
                    <div className="flex items-center">
                        <Link to="/" className="flex items-center space-x-2">
                            <div className="bg-primary-500 p-2 rounded-lg">
                                <BookOpen className="h-6 w-6 text-white" />
                            </div>
                            <span className="font-bold text-xl text-slate-800 tracking-tight">
                                Adapt<span className="text-primary-600">Exam</span>
                            </span>
                        </Link>
                    </div>

                    <div className="flex items-center space-x-4">
                        {user ? (
                            <>
                                <Link
                                    to={user.role === 'admin' ? '/admin' : '/student'}
                                    className="text-slate-600 hover:text-primary-600 font-medium transition-colors"
                                >
                                    Dashboard
                                </Link>
                                <div className="flex items-center space-x-2 pl-4 border-l border-slate-200">
                                    <div className="bg-slate-100 p-1.5 rounded-full">
                                        <User className="h-5 w-5 text-slate-600" />
                                    </div>
                                    <span className="text-sm font-medium text-slate-700 hidden sm:block">
                                        {user.name}
                                    </span>
                                    <button
                                        onClick={handleLogout}
                                        className="p-1.5 text-slate-400 hover:text-red-500 transition-colors ml-2"
                                        title="Logout"
                                    >
                                        <LogOut className="h-5 w-5" />
                                    </button>
                                </div>
                            </>
                        ) : (
                            <>
                                <Link to="/login" className="text-slate-600 hover:text-primary-600 font-medium transition-colors">
                                    Log in
                                </Link>
                                <Link to="/register" className="btn-primary flex items-center shadow-lg shadow-primary-500/30">
                                    Sign up
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
