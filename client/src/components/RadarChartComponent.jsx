import React from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip } from 'recharts';

export default function RadarChartComponent({ technical = 80, communication = 85, leadership = 75, cultureFit = 90 }) {
  const data = [
    { subject: 'Technical', score: technical, fullMark: 100 },
    { subject: 'Communication', score: communication, fullMark: 100 },
    { subject: 'Leadership', score: leadership, fullMark: 100 },
    { subject: 'Culture Fit', score: cultureFit, fullMark: 100 }
  ];

  return (
    <div className="w-full h-64 flex items-center justify-center">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
          <PolarGrid stroke="#1F293D" />
          <PolarAngleAxis dataKey="subject" stroke="#94A3B8" tick={{ fill: '#CBD5E1', fontSize: 12, fontWeight: 500 }} />
          <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#334155" />
          <Tooltip 
            contentStyle={{ backgroundColor: '#121824', borderColor: '#334155', borderRadius: '12px', color: '#FFF' }}
            formatter={(value) => [`${value}%`, 'Score']}
          />
          <Radar name="Candidate Competency" dataKey="score" stroke="#6366F1" fill="#6366F1" fillOpacity={0.45} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
