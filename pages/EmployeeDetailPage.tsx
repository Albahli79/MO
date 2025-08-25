import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { dataProvider } from '../data/mockData';
import { Evaluation, User, LogEntry, Role, ApprovalStatus, Competency, EvaluationStatus } from '../types';
import LogEntryForm from '../components/evaluation/LogEntryForm';
import EvaluationTimeline from '../components/evaluation/EvaluationTimeline';
import AnalyticsDashboard from '../components/evaluation/AnalyticsDashboard';
import FinalReport from '../components/evaluation/FinalReport';
import { generateFinalAnalysis } from '../services/geminiService';
import { COMPETENCIES, INITIAL_SCORE, MAX_SCORE, MIN_SCORE } from '../constants';
import Spinner from '../components/ui/Spinner';

const EmployeeDetailPage: React.FC = () => {
    const { employeeId } = useParams<{ employeeId: string }>();
    const navigate = useNavigate();
    const { currentUser } = useAuth();

    const [employee, setEmployee] = useState<User | null>(null);
    const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
    const [activeTab, setActiveTab] = useState<'log' | 'timeline' | 'analytics' | 'report'>('timeline');
    const [isLoading, setIsLoading] = useState(true);
    const [isGenerating, setIsGenerating] = useState(false);

    useEffect(() => {
        if (!employeeId) {
            navigate('/');
            return;
        }
        const emp = dataProvider.getUserById(employeeId);
        const evalData = dataProvider.getEvaluationByEmployeeId(employeeId);

        if (!emp || !evalData) {
            navigate('/');
            return;
        }

        setEmployee(emp);
        setEvaluation(evalData);
        setIsLoading(false);
    }, [employeeId, navigate]);

    const canViewPage = useMemo(() => {
        if (!currentUser || !employee) return false;
        if (currentUser.id === employee.id) return true;
        if (currentUser.role === Role.HR_ADMIN || currentUser.role === Role.DIRECTOR) return true;
        
        let manager = employee;
        while (manager.managerId) {
            if (currentUser.id === manager.managerId) return true;
            const nextManager = dataProvider.getUserById(manager.managerId);
            if (!nextManager) break;
            manager = nextManager;
        }
        return false;
    }, [currentUser, employee]);
    
    const canAddLog = useMemo(() => {
        if (!currentUser) return false;
        const canAdd = [Role.SUPERVISOR, Role.MANAGER, Role.HR_ADMIN].includes(currentUser.role);
        const isInProgress = evaluation?.status === EvaluationStatus.IN_PROGRESS;
        const isManager = employee?.managerId === currentUser.id || dataProvider.getUserById(employee?.managerId || '')?.managerId === currentUser.id;

        return canAdd && isInProgress && isManager;
    }, [currentUser, evaluation, employee]);

    useEffect(() => {
        if (!isLoading && !canViewPage) {
            navigate('/');
        }
    }, [isLoading, canViewPage, navigate]);

    const calculateScores = (logs: LogEntry[]): { finalScore: number, competencyScores: Record<Competency, number> } => {
        const competencyScores = COMPETENCIES.reduce((acc, comp) => ({ ...acc, [comp]: INITIAL_SCORE }), {} as Record<Competency, number>);

        logs.forEach(log => {
            const impactWeight = log.isPositive ? 0.05 : -0.1;
            const deviation = log.level - INITIAL_SCORE;
            const impact = deviation * impactWeight;
            competencyScores[log.competency] = (competencyScores[log.competency] || INITIAL_SCORE) + impact;
        });
        
        for(const comp of COMPETENCIES){
            competencyScores[comp] = Math.max(MIN_SCORE, Math.min(MAX_SCORE, competencyScores[comp]));
        }

        const overallFinalScore = Object.values(competencyScores).reduce((a, b) => a + b, 0) / COMPETENCIES.length;
        const finalScore = Math.max(MIN_SCORE, Math.min(MAX_SCORE, overallFinalScore));

        return { finalScore, competencyScores };
    }

    const handleAddLog = (newLog: Omit<LogEntry, 'id'>) => {
        if (!evaluation || !employee) return;
        const updatedLogs = [...evaluation.logs, { ...newLog, id: `log-${Date.now()}` }];
        const { finalScore, competencyScores } = calculateScores(updatedLogs);
        
        const updatedEvaluation: Evaluation = { ...evaluation, logs: updatedLogs, finalScore, competencyScores };
        setEvaluation(updatedEvaluation);
        dataProvider.updateEvaluation(updatedEvaluation);
    };

    const handleFinalizeEvaluation = async () => {
        if(!evaluation) return;
        setIsGenerating(true);
        const analysis = await generateFinalAnalysis(evaluation.logs);
        if(analysis){
            const updatedEvaluation: Evaluation = {
                ...evaluation,
                strengths: analysis.strengths,
                weaknesses: analysis.weaknesses,
                feedback: analysis.feedback,
                status: EvaluationStatus.PENDING_EMPLOYEE_REVIEW
            };
            setEvaluation(updatedEvaluation);
            dataProvider.updateEvaluation(updatedEvaluation);
        } else {
            alert("Failed to generate final analysis. Please try again.")
        }
        setIsGenerating(false);
    }
    
    const handleApproval = (role: Role, signature: string) => {
        if(!evaluation) return;
        
        let nextStatus = evaluation.status;
        const approvalChain = evaluation.approvals.map(a => a.role);
        const currentRoleIndex = approvalChain.indexOf(role);

        if(role === Role.EMPLOYEE) nextStatus = EvaluationStatus.PENDING_MANAGER_APPROVAL;
        else if (role === Role.MANAGER) nextStatus = EvaluationStatus.PENDING_PROGRAM_MANAGER_REVIEW;
        else if (role === Role.PROGRAM_MANAGER) nextStatus = EvaluationStatus.PENDING_HR_REVIEW;
        else if (role === Role.HR_ADMIN) nextStatus = EvaluationStatus.COMPLETED;

        const updatedApprovals = evaluation.approvals.map(app => 
            app.role === role ? { ...app, status: ApprovalStatus.APPROVED, timestamp: new Date().toISOString(), signature } : app
        );

        const updatedEvaluation = { ...evaluation, approvals: updatedApprovals, status: nextStatus };
        setEvaluation(updatedEvaluation);
        dataProvider.updateEvaluation(updatedEvaluation);
    };
    
    const handleRejection = (role: Role, reason: string, signature: string) => {
        if(!evaluation) return;

        const resetApprovals = evaluation.approvals.map(app => ({...app, status: ApprovalStatus.PENDING, timestamp: undefined, rejectionReason: undefined, signature: undefined}));
        // Log the rejection event permanently if needed, for now we reset
        const updatedEvaluation = { 
            ...evaluation,
            approvals: resetApprovals, 
            status: EvaluationStatus.IN_PROGRESS 
        };
        
        setEvaluation(updatedEvaluation);
        dataProvider.updateEvaluation(updatedEvaluation);
        alert(`Evaluation rejected. The workflow has been reset for modifications. Reason: ${reason}`);
    };

    if (isLoading) return <div className="p-8"><Spinner /></div>;
    if (!employee || !evaluation) return <div className="p-8">Employee data not found.</div>;

    const TABS = [
        { id: 'timeline', name: 'Timeline' },
        { id: 'analytics', name: 'Analytics' },
        { id: 'report', name: 'Final Report' },
    ];
    if (canAddLog) {
         TABS.unshift({ id: 'log', name: 'Add Log Entry' });
    }

    return (
        <div className="p-8 max-w-7xl mx-auto">
            <div className="flex justify-between items-start mb-6">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">{employee.name}</h1>
                    <p className="text-md text-gray-500">{employee.role} - #{employee.employeeNumber}</p>
                </div>
                 {evaluation.status === EvaluationStatus.IN_PROGRESS && currentUser && [Role.MANAGER, Role.HR_ADMIN].includes(currentUser.role) && (
                     <button 
                        onClick={handleFinalizeEvaluation}
                        disabled={isGenerating}
                        className="flex items-center px-4 py-2 bg-primary-600 text-white font-semibold rounded-lg shadow-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:bg-gray-400"
                    >
                        {isGenerating && <Spinner/>}
                        <span className={isGenerating ? 'ml-2' : ''}>Finalize & Start Review</span>
                    </button>
                 )}
            </div>
            
            <div className="mb-6">
                <div className="border-b border-gray-200">
                    <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                        {TABS.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id as any)}
                                className={`${
                                    activeTab === tab.id
                                        ? 'border-primary-500 text-primary-600'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm focus:outline-none`}
                            >
                                {tab.name}
                            </button>
                        ))}
                    </nav>
                </div>
            </div>

            <div>
                {activeTab === 'log' && canAddLog && <LogEntryForm onAddLog={handleAddLog} />}
                {activeTab === 'timeline' && <EvaluationTimeline logs={evaluation.logs} />}
                {activeTab === 'analytics' && <AnalyticsDashboard evaluation={evaluation} />}
                {activeTab === 'report' && <FinalReport employee={employee} evaluation={evaluation} onApprove={handleApproval} onReject={handleRejection} />}
            </div>
        </div>
    );
};

export default EmployeeDetailPage;
