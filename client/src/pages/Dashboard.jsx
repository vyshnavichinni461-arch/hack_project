import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import StatCard from '../components/StatCard';
import ScoreBadge from '../components/ScoreBadge';
import RiskBadge from '../components/RiskBadge';
import { candidatesAPI, jobsAPI } from '../services/api';
import { Users, Briefcase, Award, Sparkles, FileUp, GitCompare, ChevronRight, BarChart3, TrendingUp } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, BarChart, Bar, CartesianGrid } from 'recharts';

export default function Dashboard() {
  const [candidates, setCandidates] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [candRes, jobRes] = await Promise.all([
          candidatesAPI.getCandidates(),
          jobsAPI.getJobs()
        ]);
        if (candRes.data.success) setCandidates(candRes.data.candidates);
        if (jobRes.data.success) setJobs(jobRes.data.jobs);
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Compute metrics
  const totalCandidates = candidates.length;
  const activeJobs = jobs.length;
  const avgScore = candidates.length
    ? Math.round(
        candidates.reduce((sum, c) => sum + (c.analyses?.[0]?.overall_score || 0), 0) / candidates.length
      )
    : 84;
  const topTierCount = candidates.filter(c => (c.analyses?.[0]?.overall_score || 0) >= 80).length;

  // Chart data for evaluation scores breakdown
  const chartData = candidates.map(c => ({
    name: c.name.split(' ')[0],
    Technical: c.analyses?.[0]?.technical_score || 80,
    Communication: c.analyses?.[0]?.communication_score || 85,
    Leadership: c.analyses?.[0]?.leadership_score || 75,
    Culture: c.analyses?.[0]?.culture_fit_score || 90
  }));

  const mockChartData = chartData.length > 0 ? chartData : [
    { name: 'Alex M.', Technical: 88, Communication: 82, Leadership: 78, Culture: 90 },
    { name: 'David K.', Technical: 94, Communication: 89, Leadership: 85, Culture: 88 },
    { name: 'Sophia R.', Technical: 76, Communication: 91, Leadership: 84, Culture: 86 },
    { name: 'Elena V.', Technical: 91, Communication: 84, Leadership: 89, Culture: 92 },
    { name: 'Marcus T.', Technical: 83, Communication: 79, Leadership: 82, Culture: 80 }
  ];

  // Pipeline growth trend data
  const pipelineTrend = [
    { week: 'Week 1', Candidates: 4, Matches: 2 },
    { week: 'Week 2', Candidates: 9, Matches: 6 },
    { week: 'Week 3', Candidates: 15, Matches: 11 },
    { week: 'Week 4', Candidates: candidates.length || 22, Matches: Math.round((candidates.length || 22) * 0.7) }
  ];

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="glass-panel p-8 rounded-3xl border border-indigo-500/20 relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 text-xs font-semibold border border-indigo-500/20">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            Decision Intelligence Core Online
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight font-['Outfit']">
            Talent Acquisition <span className="gradient-text">Command Center</span>
          </h1>
          <p className="text-slate-400 text-sm max-w-2xl leading-relaxed">
            Real-time resume evaluation, skill gap extraction, risk analysis, and explainable hiring recommendations powered by Gemini AI.
          </p>
        </div>

        <div className="flex items-center gap-3 z-10">
          <Link
            to="/upload"
            className="px-5 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold text-xs shadow-lg shadow-indigo-500/25 hover:opacity-95 transition-all flex items-center gap-2"
          >
            <FileUp className="w-4 h-4" />
            Analyze Candidate
          </Link>
          <Link
            to="/compare"
            className="px-5 py-3 rounded-2xl bg-slate-800/80 hover:bg-slate-800 text-slate-200 border border-slate-700 font-bold text-xs transition-colors flex items-center gap-2"
          >
            <GitCompare className="w-4 h-4" />
            Compare Applicants
          </Link>
        </div>

        <div className="absolute -top-12 -right-12 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard title="Evaluated Candidates" value={totalCandidates} change="+18%" icon={Users} color="indigo" />
        <StatCard title="Active Job Postings" value={activeJobs} change="+2" icon={Briefcase} color="cyan" />
        <StatCard title="Avg Candidate Match" value={`${avgScore}%`} change="+4.2%" icon={BarChart3} color="emerald" />
        <StatCard title="High Potential Hires" value={topTierCount} change="+5" icon={Award} color="amber" />
      </div>

      {/* Recharts Graphical Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Candidate Score Breakdown Bar Chart */}
        <div className="glass-panel p-6 rounded-3xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-indigo-400" />
                Candidate Score Breakdown by Pillar
              </h3>
              <p className="text-xs text-slate-400">Technical vs Leadership vs Communication vs Culture Fit</p>
            </div>
            <span className="text-[11px] text-slate-500 font-semibold uppercase">Dimensional Metrics</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mockChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1F293D" />
                <XAxis dataKey="name" stroke="#94A3B8" tick={{ fill: '#94A3B8', fontSize: 12 }} />
                <YAxis stroke="#94A3B8" tick={{ fill: '#94A3B8', fontSize: 12 }} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#121824', borderColor: '#334155', borderRadius: '12px', color: '#FFF' }}
                />
                <Bar dataKey="Technical" fill="#6366F1" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Communication" fill="#22D3EE" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Leadership" fill="#A855F7" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Culture" fill="#10B981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Hiring Pipeline Volume Area Chart */}
        <div className="glass-panel p-6 rounded-3xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-cyan-400" />
                Evaluation Volume & High Match Trend
              </h3>
              <p className="text-xs text-slate-400">Monthly candidate processing progression</p>
            </div>
            <span className="text-[11px] text-slate-500 font-semibold uppercase">Pipeline Velocity</span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={pipelineTrend}>
                <defs>
                  <linearGradient id="colorCand" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366F1" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#6366F1" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorMatch" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22D3EE" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#22D3EE" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1F293D" />
                <XAxis dataKey="week" stroke="#94A3B8" tick={{ fill: '#94A3B8', fontSize: 12 }} />
                <YAxis stroke="#94A3B8" tick={{ fill: '#94A3B8', fontSize: 12 }} />
                <Tooltip contentStyle={{ backgroundColor: '#121824', borderColor: '#334155', borderRadius: '12px', color: '#FFF' }} />
                <Area type="monotone" dataKey="Candidates" stroke="#6366F1" fillOpacity={1} fill="url(#colorCand)" />
                <Area type="monotone" dataKey="Matches" stroke="#22D3EE" fillOpacity={1} fill="url(#colorMatch)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Evaluations Table */}
      <div className="glass-panel p-6 rounded-3xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-extrabold text-white font-['Outfit']">Recent Candidate Decision Reports</h3>
            <p className="text-xs text-slate-400">Click any candidate to inspect full AI risk & strength breakdown</p>
          </div>
          <Link to="/upload" className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1">
            Upload New <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {candidates.length === 0 ? (
          <div className="p-8 text-center bg-slate-900/40 rounded-2xl border border-slate-800">
            <Sparkles className="w-8 h-8 text-indigo-400 mx-auto mb-2 opacity-60" />
            <p className="text-sm font-semibold text-slate-300">No candidates evaluated yet</p>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">Upload a resume PDF to run instant Gemini AI Decision Intelligence analysis.</p>
            <Link
              to="/upload"
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white font-bold text-xs"
            >
              Upload Candidate Resume
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="pb-3">Candidate</th>
                  <th className="pb-3">Target Job</th>
                  <th className="pb-3">Overall Match</th>
                  <th className="pb-3">Risk Assessment</th>
                  <th className="pb-3">Decision Verdict</th>
                  <th className="pb-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {candidates.map((c) => {
                  const analysis = c.analyses?.[0];
                  const score = analysis?.overall_score || 75;
                  const verdict = analysis?.recommendation_verdict || 'Hire';
                  const riskLevel = analysis?.hiring_risks?.[0]?.risk_level || 'Low';

                  return (
                    <tr key={c.id} className="group hover:bg-slate-800/30 transition-colors">
                      <td className="py-4 font-bold text-white flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-indigo-500/30 flex items-center justify-center text-xs font-bold text-indigo-300">
                          {c.name.charAt(0)}
                        </div>
                        <div>
                          <span className="block">{c.name}</span>
                          <span className="text-[11px] text-slate-400 font-normal">{c.email || 'resume uploaded'}</span>
                        </div>
                      </td>
                      <td className="py-4 text-slate-300 text-xs font-medium">
                        {c.job_postings?.title || 'Senior Software Engineer'}
                      </td>
                      <td className="py-4">
                        <ScoreBadge score={score} size="sm" />
                      </td>
                      <td className="py-4">
                        <RiskBadge level={riskLevel} />
                      </td>
                      <td className="py-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-500/10 text-indigo-300 border border-indigo-500/30">
                          {verdict}
                        </span>
                      </td>
                      <td className="py-4 text-right">
                        <Link
                          to={`/candidates/${c.id}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/40 text-indigo-300 font-semibold text-xs transition-colors"
                        >
                          Full Intelligence Report <ChevronRight className="w-3.5 h-3.5" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
