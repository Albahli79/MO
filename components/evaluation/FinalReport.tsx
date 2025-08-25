
import React from 'react';
import { Evaluation, User, Role, ApprovalStatus } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { dataProvider } from '../../data/mockData';

interface FinalReportProps {
  evaluation: Evaluation;
  employee: User;
  onApprove: (role: Role, signature: string) => void;
  onReject: (role: Role, reason: string, signature: string) => void;
}

const ApprovalStep: React.FC<{ approval: Evaluation['approvals'][0], isCurrentUserStep: boolean }> = ({ approval, isCurrentUserStep }) => {
    let statusColor = 'text-gray-500';
    let statusIcon = 'M8 12.5a.5.5 0 1 0-1 0 .5.5 0 0 0 1 0Z'; // circle
    
    switch(approval.status) {
        case ApprovalStatus.APPROVED:
            statusColor = 'text-green-600';
            statusIcon = 'M12.736 3.97a.733.733 0 0 1 1.047 0c.286.289.29.756.01 1.05L7.88 12.01a.733.733 0 0 1-1.065.02L3.217 8.384a.757.757 0 0 1 0-1.06.733.733 0 0 1 1.047 0l3.052 3.093 5.4-6.425a.247.247 0 0 1 .02-.022Z'; // check
            break;
        case ApprovalStatus.REJECTED:
            statusColor = 'text-red-600';
            statusIcon = 'M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708Z'; // x
            break;
        case ApprovalStatus.PENDING:
            if(isCurrentUserStep) {
                statusColor = 'text-blue-600 animate-pulse';
                statusIcon = 'M2 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10S2 17.523 2 12Zm10-8a1 1 0 1 0 0 2 1 1 0 0 0 0-2Zm.25 4.75a.75.75 0 0 0-1.5 0v4.5a.75.75 0 0 0 1.5 0v-4.5Z'; // pending
            } else {
                 statusColor = 'text-gray-500';
                 statusIcon = 'M8 12.5a.5.5 0 1 0-1 0 .5.5 0 0 0 1 0Z'; // circle
            }
            break;
    }

    return (
        <li className="mb-6 ms-6">            
            <span className={`absolute flex items-center justify-center w-6 h-6 bg-gray-100 rounded-full -start-3 ring-8 ring-white ${statusColor}`}>
                <svg className="w-4 h-4" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 16 16"><path d={statusIcon}/></svg>
            </span>
            <div className="p-4 bg-white border border-gray-200 rounded-lg shadow-sm">
                <div className="items-center justify-between mb-3 sm:flex">
                    <div className="text-sm font-normal text-gray-500">
                        <div className="font-semibold text-gray-900">{approval.approverName} ({approval.role})</div>
                    </div>
                    <time className={`mb-1 text-xs font-normal text-gray-400 sm:order-last sm:mb-0 ${statusColor}`}>{approval.status}</time>
                </div>
                {approval.timestamp && <div className="p-3 text-xs italic font-normal text-gray-500 border border-gray-200 rounded-lg bg-gray-50">{approval.signature}</div>}
                 {approval.rejectionReason && <div className="p-3 mt-2 text-xs font-normal text-red-700 border border-red-200 rounded-lg bg-red-50">Reason: {approval.rejectionReason}</div>}
            </div>
        </li>
    );
};

const FinalReport: React.FC<FinalReportProps> = ({ evaluation, employee, onApprove, onReject }) => {
    const { currentUser } = useAuth();
    const [rejectionReason, setRejectionReason] = React.useState('');
    const [showRejectionModal, setShowRejectionModal] = React.useState(false);
    
    if(!currentUser) return null;

    const currentApprovalStep = evaluation.approvals.find(a => a.status === ApprovalStatus.PENDING);
    const canCurrentUserAct = currentApprovalStep && currentApprovalStep.approverId === currentUser.id;

    const handleRejectSubmit = () => {
        if (rejectionReason.trim()) {
            const signature = `${currentUser.name} (#${currentUser.employeeNumber}) - ${new Date().toLocaleString()}`;
            onReject(currentUser.role, rejectionReason, signature);
            setShowRejectionModal(false);
            setRejectionReason('');
        }
    };
    
    const handleApprove = () => {
         const signature = `${currentUser.name} (#${currentUser.employeeNumber}) - ${new Date().toLocaleString()}`;
         onApprove(currentUser.role, signature);
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow">
                 <h3 className="text-xl font-bold text-gray-800 mb-4">Final Evaluation Report for {employee.name}</h3>
                 <div className="space-y-6">
                    <div>
                        <h4 className="font-semibold text-gray-700">Final Score</h4>
                        <p className="text-4xl font-bold text-primary-600">{evaluation.finalScore.toFixed(2)} / 5.00</p>
                    </div>
                     <div>
                        <h4 className="font-semibold text-gray-700">AI-Generated Strengths</h4>
                        <p className="text-gray-600 whitespace-pre-wrap">{evaluation.strengths || 'N/A'}</p>
                    </div>
                     <div>
                        <h4 className="font-semibold text-gray-700">AI-Generated Areas for Improvement</h4>
                        <p className="text-gray-600 whitespace-pre-wrap">{evaluation.weaknesses || 'N/A'}</p>
                    </div>
                     <div>
                        <h4 className="font-semibold text-gray-700">AI-Generated Overall Feedback</h4>
                        <p className="text-gray-600 whitespace-pre-wrap">{evaluation.feedback || 'N/A'}</p>
                    </div>
                     {canCurrentUserAct && (
                        <div className="border-t pt-6 flex space-x-4">
                            <button onClick={handleApprove} className="px-6 py-2 bg-green-600 text-white font-semibold rounded-lg shadow-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2">Accept</button>
                            <button onClick={() => setShowRejectionModal(true)} className="px-6 py-2 bg-red-600 text-white font-semibold rounded-lg shadow-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2">Reject</button>
                        </div>
                    )}
                 </div>
            </div>
            <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-lg font-bold text-gray-800 mb-4">Approval Workflow</h3>
                <ol className="relative border-s border-gray-200">                  
                    {evaluation.approvals.map((approval, index) => (
                        <ApprovalStep key={index} approval={approval} isCurrentUserStep={currentApprovalStep?.approverId === approval.approverId} />
                    ))}
                </ol>
            </div>
            {showRejectionModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
                    <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md">
                        <h4 className="text-lg font-bold mb-4">Reason for Rejection</h4>
                        <textarea value={rejectionReason} onChange={e => setRejectionReason(e.target.value)} rows={4} className="w-full p-2 border border-gray-300 rounded-md" placeholder="Please provide a detailed reason for rejecting this evaluation..."></textarea>
                        <div className="mt-4 flex justify-end space-x-2">
                             <button onClick={() => setShowRejectionModal(false)} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">Cancel</button>
                             <button onClick={handleRejectSubmit} disabled={!rejectionReason.trim()} className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:bg-gray-400">Submit Rejection</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FinalReport;
