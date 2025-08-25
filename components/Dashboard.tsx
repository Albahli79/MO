
import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { dataProvider } from '../data/mockData';
import { User, Evaluation, Role } from '../types';

const getStatusColor = (status: string) => {
    switch (status) {
        case 'Completed': return 'bg-green-100 text-green-800';
        case 'In Progress': return 'bg-blue-100 text-blue-800';
        case 'Rejected': return 'bg-red-100 text-red-800';
        default: return 'bg-yellow-100 text-yellow-800';
    }
};

const EmployeeCard: React.FC<{ employee: User; evaluation?: Evaluation }> = ({ employee, evaluation }) => {
    return (
        <Link to={`/employee/${employee.id}`} className="block bg-white p-6 rounded-lg shadow hover:shadow-lg transition-shadow duration-300">
            <div className="flex justify-between items-start">
                <div>
                    <h3 className="text-lg font-bold text-gray-900">{employee.name}</h3>
                    <p className="text-sm text-gray-500">#{employee.employeeNumber}</p>
                </div>
                {evaluation && (
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(evaluation.status)}`}>
                        {evaluation.status}
                    </span>
                )}
            </div>
            {evaluation && (
                <div className="mt-4">
                    <div className="flex justify-between items-center">
                        <span className="text-sm font-medium text-gray-600">Current Score</span>
                        <span className="text-lg font-bold text-primary-600">{evaluation.finalScore.toFixed(2)} / 5</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2.5 mt-2">
                        <div className="bg-primary-600 h-2.5 rounded-full" style={{ width: `${(evaluation.finalScore / 5) * 100}%` }}></div>
                    </div>
                </div>
            )}
        </Link>
    );
};


const Dashboard: React.FC = () => {
    const { currentUser } = useAuth();
    const [searchTerm, setSearchTerm] = useState('');
    
    const allUsers = dataProvider.getUsers();
    const allEvaluations = dataProvider.getEvaluations();

    const visibleEmployees = useMemo(() => {
        let employees: User[] = [];
        if (!currentUser) return [];

        switch (currentUser.role) {
            case Role.HR_ADMIN:
            case Role.DIRECTOR:
                employees = allUsers.filter(u => u.role !== Role.HR_ADMIN && u.role !== Role.DIRECTOR);
                break;
            case Role.PROGRAM_MANAGER:
                const managers = allUsers.filter(u => u.managerId === currentUser.id);
                const supervisors = allUsers.filter(u => managers.some(m => m.id === u.managerId));
                const directReports = allUsers.filter(u => supervisors.some(s => s.id === u.managerId));
                employees = [...managers, ...supervisors, ...directReports];
                break;
            case Role.MANAGER:
                 const sups = allUsers.filter(u => u.managerId === currentUser.id);
                 const reports = allUsers.filter(u => sups.some(s => s.id === u.managerId));
                 employees = [...sups, ...reports];
                break;
            case Role.SUPERVISOR:
                employees = allUsers.filter(u => u.managerId === currentUser.id);
                break;
            default: // Employee
                return [];
        }

        return employees.filter(e => e.name.toLowerCase().includes(searchTerm.toLowerCase()));
    }, [currentUser, allUsers, searchTerm]);
    
    if (!currentUser || currentUser.role === Role.EMPLOYEE) {
         const employeeEvaluation = allEvaluations.find(e => e.employeeId === currentUser?.id);
         return (
             <div className="p-8">
                 <h1 className="text-3xl font-bold text-gray-800 mb-6">Your Performance Dashboard</h1>
                 {currentUser && employeeEvaluation && (
                     <div className="max-w-md">
                        <EmployeeCard employee={currentUser} evaluation={employeeEvaluation} />
                     </div>
                 )}
             </div>
         );
    }


    return (
        <div className="p-8">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800">Employee Dashboard</h1>
                {/* HR Admin can add employees */}
            </div>

            <div className="mb-6">
                <input
                    type="text"
                    placeholder="Search for an employee..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full max-w-lg px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500"
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {visibleEmployees.map(employee => {
                    const evaluation = allEvaluations.find(e => e.employeeId === employee.id);
                    return <EmployeeCard key={employee.id} employee={employee} evaluation={evaluation} />;
                })}
            </div>
             {visibleEmployees.length === 0 && <p className="text-gray-500">No employees found.</p>}
        </div>
    );
};

export default Dashboard;
