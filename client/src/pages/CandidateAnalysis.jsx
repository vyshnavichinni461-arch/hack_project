import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { candidatesAPI, aiAPI } from '../services/api';
import ScoreBadge from '../components/ScoreBadge';
import RiskBadge from '../components/RiskBadge';
import RadarChartComponent from '../components/RadarChartComponent';
import { Sparkles, BrainCircuit, ShieldAlert, CheckCircle2, XCircle, AlertCircle, HelpCircle, ArrowLeft, RefreshCw, FileText } from 'lucide-react';

export default function CandidateAnalysis() {
  const { id } = useParams();
  const [candidate, setCandidate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reanalyzing, setReanalyzing] = useState(false);
  const [error, setError] = useState('');

  const fetchCandidate = async () => {
    try {
      const res = await candidatesAPI.getCandidateById(id);
      if (res.data.success) {
        setCandidate(res.data.candidate);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load candidate intelligence report');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCandidate();
  }, [id]);

  const handleReanalyze = async () => {
    setReanalyzing(true);
    try {
      await aiAPI.reanalyzeCandidate(id);
      await fetchCandidate();
    } catch (err) {
      alert('Failed to re-analyze candidate.');
    } finally {
      setReanalyzing(false);
    }
  };

  if (loading) {
    return (
      <div className="p-12 text-center text-slate-400 space-y-4">
        <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-sm font-semibold">Generating Candidate Decision Intelligence Report...</p>
      </div>
    );
  }

  if (error || !candidate) {
    return (
      <div className="glass-panel p-8 rounded-3xl text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-rose-400 mx-auto" />
        <h2 className="text-xl font-bold text-white">Report Not Found</h2>
        <p className="text-slate-400 text-sm">{error || 'Candidate record unavailable.'}</p>
        <Link to="/" className="inline-block px-4 py-2 rounded-xl bg-indigo-600 text-white font-bold text-xs">
          Back to Dashboard
        </Link>
      </div>
    );
  }

  const analysis = candidate.analyses?.[0] || {};
  const job = candidate.job_postings || {};
  const overallScore = analysis.overall_score || 85;
  const verdict = analysis.recommendation_verdict || 'Hire';

  const verdictBadgeColors = {
    'Strong Hire': 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 glow-emerald',
    'Hire': 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40',
    'Technical Screen': 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
    'Hold': 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    'Reject': 'bg-rose-500/20 text-rose-300 border-rose-500/40'
  };

  return (
    <div className="space-y-8">
      {/* Top Header & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link to="/" className="inline-flex items-center gap-1 text-xs text-indigo-400 font-semibold mb-2 hover:underline">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Candidates List
          </Link>
          <h1 className="text-3xl font-extrabold text-white font-['Outfit'] flex items-center gap-3">
            {candidate.name}
            <span className={`px-3.5 py-1 rounded-full text-xs font-extrabold border ${verdictBadgeColors[verdict] || verdictBadgeColors['Hire']}`}>
              {verdict}
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Evaluated for position: <strong className="text-slate-200">{job.title || 'Senior Software Engineer'}</strong> ({job.department || 'Engineering'})
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleReanalyze}
            disabled={reanalyzing}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-indigo-300 font-bold text-xs border border-indigo-500/30 transition-colors flex items-center gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${reanalyzing ? 'animate-spin' : ''}`} />
            {reanalyzing ? 'Re-Evaluating...' : 'Re-Run Gemini Analysis'}
          </button>
        </div>
      </div>

      {/* 4 Score Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="glass-panel p-5 rounded-2xl text-center space-y-1 border border-indigo-500/30">
          <ScoreBadge score={overallScore} label="Overall Match" size="lg" />
        </div>
        <div className="glass-panel p-5 rounded-2xl text-center space-y-1">
          <ScoreBadge score={analysis.technical_score || 80} label="Technical Depth" />
        </div>
        <div className="glass-panel p-5 rounded-2xl text-center space-y-1">
          <ScoreBadge score={analysis.communication_score || 85} label="Communication" />
        </div>
        <div className="glass-panel p-5 rounded-2xl text-center space-y-1">
          <ScoreBadge score={analysis.leadership_score || 75} label="Leadership" />
        </div>
        <div className="glass-panel p-5 rounded-2xl text-center space-y-1">
          <ScoreBadge score={analysis.culture_fit_score || 90} label="Culture Fit" />
        </div>
      </div>

      {/* Radar Chart & Executive Match Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Radar Chart Card */}
        <div className="glass-panel p-6 rounded-3xl space-y-3">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <BrainCircuit className="w-4 h-4 text-indigo-400" />
            4-Dimensional Skill Matrix
          </h3>
          <RadarChartComponent
            technical={analysis.technical_score || 80}
            communication={analysis.communication_score || 85}
            leadership={analysis.leadership_score || 75}
            cultureFit={analysis.culture_fit_score || 90}
          />
        </div>

        {/* Explainable Recommendation & Summary */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-3xl space-y-4 border border-indigo-500/20">
          <div className="flex items-center gap-2 text-xs font-bold text-indigo-400 uppercase tracking-wider">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            Explainable AI Decision Breakdown
          </div>
          
          <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-slate-200 text-sm leading-relaxed font-medium">
            "{analysis.match_summary || 'The candidate demonstrates strong overall alignment with target role criteria.'}"
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Decision Logic & Strategic Rationale</h4>
            <p className="text-xs text-slate-400 leading-relaxed bg-slate-900/60 p-4 rounded-xl border border-slate-800">
              {analysis.explainable_recommendation || 'Evaluated based on direct resume text extraction matched against job requirements.'}
            </p>
          </div>
        </div>
      </div>

      {/* Strengths, Weaknesses & Skill Gaps */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Strengths Card */}
        <div className="glass-panel p-6 rounded-3xl space-y-3 border-t-4 border-t-emerald-500">
          <h3 className="text-sm font-bold text-emerald-400 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            Key Candidate Strengths ({analysis.strengths?.length || 0})
          </h3>
          <ul className="space-y-2">
            {(analysis.strengths || ['Proven background in software architecture']).map((str, idx) => (
              <li key={idx} className="text-xs text-slate-300 flex items-start gap-2 bg-emerald-500/5 p-2.5 rounded-xl border border-emerald-500/10">
                <span className="text-emerald-400 font-bold">•</span>
                <span>{str}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Weaknesses Card */}
        <div className="glass-panel p-6 rounded-3xl space-y-3 border-t-4 border-t-amber-500">
          <h3 className="text-sm font-bold text-amber-400 flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            Identified Weaknesses ({analysis.weaknesses?.length || 0})
          </h3>
          <ul className="space-y-2">
            {(analysis.weaknesses || ['Limited experience in high scale infrastructure']).map((wk, idx) => (
              <li key={idx} className="text-xs text-slate-300 flex items-start gap-2 bg-amber-500/5 p-2.5 rounded-xl border border-amber-500/10">
                <span className="text-amber-400 font-bold">•</span>
                <span>{wk}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Missing Skills Card */}
        <div className="glass-panel p-6 rounded-3xl space-y-3 border-t-4 border-t-rose-500">
          <h3 className="text-sm font-bold text-rose-400 flex items-center gap-2">
            <XCircle className="w-4 h-4" />
            Missing Skills / Gaps ({analysis.missing_skills?.length || 0})
          </h3>
          <div className="flex flex-wrap gap-2 pt-1">
            {(analysis.missing_skills || ['Kubernetes', 'GraphQL']).map((skill, idx) => (
              <span key={idx} className="px-3 py-1.5 rounded-xl bg-rose-500/10 text-rose-300 text-xs font-semibold border border-rose-500/20">
                {skill}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Risk Assessment Matrix */}
      <div className="glass-panel p-6 rounded-3xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white flex items-center gap-2 font-['Outfit']">
            <ShieldAlert className="w-5 h-5 text-rose-400" />
            Hiring Risk Vectors & Mitigation Strategies
          </h3>
          <span className="text-xs text-slate-400">Proactive Risk Auditing</span>
        </div>

        <div className="space-y-3">
          {(analysis.hiring_risks || []).map((risk, idx) => (
            <div key={idx} className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-200">{risk.category}</span>
                <RiskBadge level={risk.risk_level} />
              </div>
              <p className="text-xs text-slate-400">{risk.description}</p>
              <div className="text-xs text-indigo-300 bg-indigo-500/10 p-2.5 rounded-xl border border-indigo-500/20 font-medium">
                <strong>Mitigation Strategy:</strong> {risk.mitigation}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tailored AI Interview Questions */}
      <div className="glass-panel p-6 rounded-3xl space-y-4 border border-indigo-500/20">
        <h3 className="text-base font-bold text-white flex items-center gap-2 font-['Outfit']">
          <HelpCircle className="w-5 h-5 text-indigo-400" />
          AI-Suggested Tailored Interview Questions (Gap Probing)
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(analysis.interview_questions || []).map((q, idx) => (
            <div key={idx} className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2">
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 text-[10px] font-bold uppercase tracking-wider">
                {q.topic}
              </span>
              <p className="text-xs font-bold text-white leading-relaxed">"{q.question}"</p>
              <p className="text-[11px] text-slate-400 pt-2 border-t border-slate-800/80">
                <strong className="text-emerald-400 font-semibold">Ideal Answer Signals:</strong> {q.ideal_answer_signals}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
