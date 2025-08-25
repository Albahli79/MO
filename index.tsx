import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate, Outlet, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginPage from './components/auth/LoginPage';
import Dashboard from './components/Dashboard';
import EmployeeDetailPage from './pages/EmployeeDetailPage';

const App: React.FC = () => {
    return (
        <AuthProvider>
            <div className="min-h-screen flex flex-col">
                <Header />
                <main className="flex-grow">
                    <Routes>
                        <Route path="/login" element={<LoginPage />} />
                        <Route element={<PrivateRoute />}>
                            <Route path="/" element={<Dashboard />} />
                            <Route path="/employee/:employeeId" element={<EmployeeDetailPage />} />
                        </Route>
                        <Route path="*" element={<Navigate to="/" />} />
                    </Routes>
                </main>
            </div>
        </AuthProvider>
    );
};

const PrivateRoute: React.FC = () => {
    const { currentUser } = useAuth();
    return currentUser ? <Outlet /> : <Navigate to="/login" replace />;
};

const Header: React.FC = () => {
    const { currentUser, logout } = useAuth();

    if (!currentUser) {
        return null;
    }

    return (
        <header className="bg-white shadow-sm sticky top-0 z-40">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center py-3">
                    <div className="flex items-center space-x-4">
                        <Link to="/" className="text-xl font-bold text-primary-600 hover:text-primary-700">IntelliRate</Link>
                        <span className="text-gray-300">|</span>
                         <p className="text-gray-700 text-sm">Welcome, <span className="font-semibold">{currentUser.name}</span> ({currentUser.role})</p>
                    </div>
                    <button
                        onClick={logout}
                        className="text-sm font-medium text-gray-600 hover:text-primary-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 rounded-md p-1"
                    >
                        Logout
                    </button>
                </div>
            </div>
        </header>
    );
}

const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement);
root.render(
    <React.StrictMode>
        <BrowserRouter>
            <App />
        </BrowserRouter>
    </React.StrictMode>
);
