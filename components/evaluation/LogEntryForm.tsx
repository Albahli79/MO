
import React, { useState } from 'react';
import { Competency, LogEntry } from '../../types';
import { COMPETENCIES } from '../../constants';
import { useAuth } from '../../context/AuthContext';
import { analyzeLogEntryNote } from '../../services/geminiService';
import Spinner from '../ui/Spinner';

interface LogEntryFormProps {
  onAddLog: (log: Omit<LogEntry, 'id'>) => void;
}

const LogEntryForm: React.FC<LogEntryFormProps> = ({ onAddLog }) => {
  const { currentUser } = useAuth();
  const [notes, setNotes] = useState('');
  const [competency, setCompetency] = useState<Competency>(COMPETENCIES[0]);
  const [level, setLevel] = useState<number>(3);
  const [isPositive, setIsPositive] = useState(true);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState('');

  const handleAnalyze = async () => {
    if (!notes.trim()) {
      setError('Please enter some notes to analyze.');
      return;
    }
    setError('');
    setIsAnalyzing(true);
    try {
      const result = await analyzeLogEntryNote(notes);
      if (result) {
        setCompetency(result.competency);
        setLevel(result.level);
        setIsPositive(result.isPositive);
      } else {
        setError('AI analysis failed. Please classify manually.');
      }
    } catch (e) {
      setError('An error occurred during AI analysis.');
      console.error(e);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notes.trim() || !currentUser) {
      setError('Notes cannot be empty.');
      return;
    }
    onAddLog({
      date: new Date().toISOString(),
      notes,
      competency,
      level,
      isPositive,
      authorId: currentUser.id,
    });
    // Reset form
    setNotes('');
    setCompetency(COMPETENCIES[0]);
    setLevel(3);
    setIsPositive(true);
    setError('');
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h3 className="text-lg font-bold text-gray-800 mb-4">Add Performance Log</h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="notes" className="block text-sm font-medium text-gray-700">Notes / Comments</label>
          <textarea
            id="notes"
            rows={4}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
            placeholder="e.g., 'Completed the project ahead of schedule with high quality.'"
          />
        </div>
        <div className="flex items-center justify-end space-x-2">
            {isAnalyzing && <Spinner />}
            <button
                type="button"
                onClick={handleAnalyze}
                disabled={isAnalyzing}
                className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50"
            >
                Analyze with AI
            </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
                <label htmlFor="competency" className="block text-sm font-medium text-gray-700">Competency</label>
                <select id="competency" value={competency} onChange={e => setCompetency(e.target.value as Competency)} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm rounded-md">
                    {COMPETENCIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
            </div>
            <div>
                 <label htmlFor="level" className="block text-sm font-medium text-gray-700">Performance Level ({level})</label>
                 <input type="range" id="level" min="1" max="5" value={level} onChange={e => setLevel(parseInt(e.target.value, 10))} className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer mt-3" />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700">Entry Type</label>
                <div className="mt-2 flex space-x-4">
                    <label className="inline-flex items-center">
                        <input type="radio" className="form-radio text-green-600" name="isPositive" checked={isPositive} onChange={() => setIsPositive(true)} />
                        <span className="ml-2 text-sm text-gray-700">Positive / Achievement</span>
                    </label>
                    <label className="inline-flex items-center">
                        <input type="radio" className="form-radio text-red-600" name="isPositive" checked={!isPositive} onChange={() => setIsPositive(false)} />
                        <span className="ml-2 text-sm text-gray-700">Negative / Violation</span>
                    </label>
                </div>
            </div>
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="text-right">
            <button type="submit" className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500">
                Add Log
            </button>
        </div>
      </form>
    </div>
  );
};

export default LogEntryForm;
