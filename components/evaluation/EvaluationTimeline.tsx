
import React from 'react';
import { LogEntry } from '../../types';

const TimelineItem: React.FC<{ log: LogEntry }> = ({ log }) => {
  const isPositive = log.isPositive;
  const borderColor = isPositive ? 'border-green-500' : 'border-red-500';
  const bgColor = isPositive ? 'bg-green-500' : 'bg-red-500';

  return (
    <div className="relative pl-8 sm:pl-32 py-6 group">
      <div className={`flex flex-col sm:flex-row items-start mb-1 group-last:before:hidden before:absolute before:left-2 sm:before:left-0 before:h-full before:px-px before:bg-slate-200 sm:before:ml-[6.5rem] before:self-start before:-translate-x-1/2 before:translate-y-3 after:absolute after:left-2 sm:after:left-0 after:w-2 after:h-2 after:bg-primary-600 after:border-4 after:box-content after:border-slate-50 after:rounded-full sm:after:ml-[6.5rem] after:-translate-x-1/2 after:translate-y-1.5`}>
        <time className="sm:absolute left-0 translate-y-0.5 inline-flex items-center justify-center text-xs font-semibold uppercase w-28 h-6 mb-3 sm:mb-0 text-white bg-primary-600 rounded-full">
          {new Date(log.date).toLocaleDateString()}
        </time>
        <div className={`text-xl font-bold ${isPositive ? 'text-green-600' : 'text-red-600'}`}>{log.competency}</div>
      </div>
      <div className={`bg-white p-4 rounded border ${borderColor} shadow-sm ml-0 sm:ml-40`}>
        <p className="text-gray-700">{log.notes}</p>
        <div className="mt-2 text-sm text-gray-500">
          Level: <span className={`font-bold ${isPositive ? 'text-green-700' : 'text-red-700'}`}>{log.level}/5</span>
        </div>
      </div>
    </div>
  );
};


const EvaluationTimeline: React.FC<{ logs: LogEntry[] }> = ({ logs }) => {
  const sortedLogs = [...logs].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h3 className="text-lg font-bold text-gray-800 mb-4">Performance Timeline</h3>
      {sortedLogs.length > 0 ? (
        <div>
          {sortedLogs.map(log => <TimelineItem key={log.id} log={log} />)}
        </div>
      ) : (
        <p className="text-gray-500">No performance logs have been recorded yet.</p>
      )}
    </div>
  );
};

export default EvaluationTimeline;
