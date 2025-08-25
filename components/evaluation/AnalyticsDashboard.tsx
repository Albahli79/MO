
import React from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { Evaluation } from '../../types';

const AnalyticsDashboard: React.FC<{ evaluation: Evaluation }> = ({ evaluation }) => {
  const chartData = Object.entries(evaluation.competencyScores).map(([name, score]) => ({
    subject: name,
    A: score,
    fullMark: 5,
  }));

  return (
    <div className="bg-white p-6 rounded-lg shadow">
      <h3 className="text-lg font-bold text-gray-800 mb-4">Competency Analysis</h3>
      <div className="h-96 w-full">
        <ResponsiveContainer>
          <RadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData}>
            <PolarGrid />
            <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10 }}/>
            <PolarRadiusAxis angle={30} domain={[0, 5]} />
            <Radar name={evaluation.employeeId} dataKey="A" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} />
            <Tooltip />
            <Legend />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;
