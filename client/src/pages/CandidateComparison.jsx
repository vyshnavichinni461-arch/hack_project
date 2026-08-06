import React, { useEffect, useState } from 'react';
import { jobsAPI, candidatesAPI, aiAPI } from '../services/api';
import ScoreBadge from '../components/ScoreBadge';
import RiskBadge from '../components/RiskBadge';
import { GitCompare, Sparkles, Trophy, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export default function CandidateComparison() {
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState('');
  const [candidates, setCandidates] = useState([]);
  const [selectedCandidateIds, setSelectedCandidateIds] = useState([]);

  const [loadingCandidates, setLoadingCandidates] = useState(false);
  const [comparing, setComparing] = useState(false);
  const [comparisonResult, setComparisonResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadJobs = async () => {
      try {
        const res = await jobsAPI.getJobs();
        if (res.data.success && res.data.jobs.length > 0) {
          setJobs(res.data.jobs);
          setSelectedJobId(res.data.jobs[0].id);
        }
      } catch (err) {
        console.error('Failed to load jobs:', err);
      }
    };
    loadJobs();
  }, []);

  useEffect(() => {
    if (!selectedJobId) return;
    const loadCandidatesForJob = async () => {
      setLoadingCandidates(true);
      setComparisonResult(null);
      try {
        const res = await candidatesAPI.getCandidates(selectedJobId);
        if (res.data.success) {
          setCandidates(res.data.candidates);
          // Pre-select first 2 candidates if available
          if (res.data.candidates.length >= 2) {
            setSelectedCandidateIds([res.data.candidates[0].id, res.data.candidates[1].id]);
          } else {
            setSelectedCandidateIds(res.data.candidates.map(c => c.id));
          }
        }
      } catch (err) {
        console.error('Failed to load candidates:', err);
      } finally {
        setLoadingCandidates(false);
      }
    };
    loadCandidatesForJob();
  }, [selectedJobId]);

  const toggleCandidateSelection = (id) => {
    setSelectedCandidateIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleCompare = async () => {
    if (selectedCandidateIds.length < 2) {
      setError('Please select at least 2 candidates to generate comparative analysis.');
      return;
    }

    setError('');
    setComparing(true);
    try {
      const res = await aiAPI.compareCandidates(selectedJobId, selectedCandidateIds);
      if (res.data.success) {
        setComparisonResult(res.data.comparison);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to compare candidates.');
    } finally {
      setComparing(false);
    }
  };

  const selectedCandidatesList = candidates.filter(c => selectedCandidateIds.includes(c.id));

  // Chart data for comparing overall & tech scores
  const chartData = selectedCandidatesList.map(c => ({
    name: c.name,
    Overall: c.analyses?.[0]?.overall_score || 80,
    Technical: c.analyses?.[0]?.technical_score || 82,
    Leadership: c.analyses?.[0]?.leadership_score || 75
  }));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-white font-['Outfit'] flex items-center gap-3">
          <GitCompare className="w-8 h-8 text-cyan-400" />
          Multi-Candidate Decision Intelligence Matrix
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Select candidates to benchmark side-by-side and generate an AI-ranked comparative hiring recommendation.
        </p>
      </div>

      {/* Select Job & Candidates */}
      <div className="glass-panel p-6 rounded-3xl space-y-6">
        <div>
          <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
            1. Select Target Job Position
          </label>
          <select
            value={selectedJobId}
            onChange={(e) => setSelectedJobId(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-white font-semibold text-sm focus:outline-none focus:border-indigo-500"
          >
            {jobs.map((job) => (
              <option key={job.id} value={job.id}>
                {job.title} ({job.department}) - {job.experience_level}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
            2. Select Candidates to Compare (Pick 2 to 5)
          </label>

          {loadingCandidates ? (
            <div className="p-4 text-xs text-slate-400">Loading candidates for role...</div>
          ) : candidates.length < 2 ? (
            <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-300 text-xs">
              At least 2 evaluated candidates are required for comparison. Upload more resumes for this role.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {candidates.map((c) => {
                const isSelected = selectedCandidateIds.includes(c.id);
                const score = c.analyses?.[0]?.overall_score || 80;
                return (
                  <div
                    key={c.id}
                    onClick={() => toggleCandidateSelection(c.id)}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-center justify-between ${
                      isSelected
                        ? 'bg-indigo-600/20 border-indigo-500 shadow-md shadow-indigo-500/10'
                        : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => {}}
                        className="w-4 h-4 rounded text-indigo-600 accent-indigo-600"
                      />
                      <div>
                        <span className="block font-bold text-sm text-white">{c.name}</span>
                        <span className="text-[11px] text-slate-400">{c.analyses?.[0]?.recommendation_verdict || 'Evaluated'}</span>
                      </div>
                    </div>
                    <ScoreBadge score={score} size="sm" />
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {error && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-300 text-xs font-semibold">
            {error}
          </div>
        )}

        <button
          onClick={handleCompare}
          disabled={comparing || selectedCandidateIds.length < 2}
          className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-cyan-600 via-indigo-600 to-purple-600 text-white font-extrabold text-sm shadow-xl shadow-cyan-500/20 hover:opacity-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {comparing ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>Generating AI Comparative Ranking...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 text-cyan-200" />
              <span>Generate Multi-Candidate Comparison & AI Decision Matrix</span>
            </>
          )}
        </button>
      </div>

      {/* Comparison Results & Rankings */}
      {comparisonResult && (
        <div className="space-y-8">
          {/* Executive AI Summary Banner */}
          <div className="glass-panel p-6 rounded-3xl border border-cyan-500/30 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-cyan-400 uppercase tracking-wider">
              <Trophy className="w-4 h-4 text-amber-400" />
              AI Hiring Decision Recommendation
            </div>
            <p className="text-sm text-slate-200 leading-relaxed font-semibold">
              "{comparisonResult.final_recommendation}"
            </p>
            <p className="text-xs text-slate-400 leading-relaxed bg-slate-900/60 p-4 rounded-xl border border-slate-800">
              {comparisonResult.comparative_analysis}
            </p>
          </div>

          {/* Side-by-Side Candidate Ranking Cards */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-white font-['Outfit']">Ranked Candidate Leaderboard</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {comparisonResult.ranked_candidates.map((rankItem) => {
                const isWinner = rankItem.rank === 1;
                return (
                  <div
                    key={rankItem.candidate_id}
                    className={`glass-panel p-6 rounded-3xl space-y-4 relative ${
                      isWinner ? 'border-2 border-amber-500/60 glow-indigo' : ''
                    }`}
                  >
                    {isWinner && (
                      <div className="absolute -top-3.5 left-6 px-3 py-0.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-black text-[10px] uppercase tracking-wider shadow-md">
                        ★ #1 Recommended Hire
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-1">
                      <div>
                        <span className="text-xs font-extrabold text-slate-400">Rank #{rankItem.rank}</span>
                        <h4 className="text-xl font-bold text-white">{rankItem.candidate_name}</h4>
                      </div>
                      <ScoreBadge score={rankItem.score} size="md" />
                    </div>

                    <div className="space-y-2">
                      <div className="text-xs text-indigo-300 bg-indigo-500/10 p-3 rounded-xl border border-indigo-500/20">
                        <strong className="block text-[11px] uppercase tracking-wider text-indigo-400 mb-1">Key Differentiator</strong>
                        {rankItem.key_differentiator}
                      </div>

                      <div className="text-xs text-emerald-300 bg-emerald-500/10 p-3 rounded-xl border border-emerald-500/20">
                        <strong className="block text-[11px] uppercase tracking-wider text-emerald-400 mb-1">Primary Advantage</strong>
                        {rankItem.primary_advantage}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Score Comparison Chart */}
          <div className="glass-panel p-6 rounded-3xl space-y-4">
            <h3 className="text-base font-bold text-white font-['Outfit']">Comparative Competency Bar Chart</h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1F293D" />
                  <XAxis dataKey="name" stroke="#94A3B8" tick={{ fill: '#94A3B8', fontSize: 12 }} />
                  <YAxis stroke="#94A3B8" tick={{ fill: '#94A3B8', fontSize: 12 }} domain={[0, 100]} />
                  <Tooltip contentStyle={{ backgroundColor: '#121824', borderColor: '#334155', borderRadius: '12px', color: '#FFF' }} />
                  <Bar dataKey="Overall" fill="#6366F1" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Technical" fill="#22D3EE" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Leadership" fill="#A855F7" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
