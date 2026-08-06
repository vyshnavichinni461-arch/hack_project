import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { jobsAPI, candidatesAPI } from '../services/api';
import { UploadCloud, FileText, Sparkles, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';

export default function CandidateUpload() {
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [file, setFile] = useState(null);
  const [resumeText, setResumeText] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);

  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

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

  const handleFileDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile.type === 'application/pdf' || droppedFile.name.endsWith('.pdf')) {
        setFile(droppedFile);
        if (!name) setName(droppedFile.name.replace('.pdf', ''));
      } else {
        setError('Please upload a PDF document.');
      }
    }
  };

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files[0]) {
      const selected = e.target.files[0];
      setFile(selected);
      if (!name) setName(selected.name.replace('.pdf', ''));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedJobId) {
      setError('Please select a target job posting.');
      return;
    }
    if (!file && !resumeText) {
      setError('Please upload a PDF resume or paste resume text.');
      return;
    }

    setError('');
    setLoading(true);
    setStatusMessage('Parsing PDF & initializing Gemini Decision Intelligence...');

    try {
      const formData = new FormData();
      formData.append('job_id', selectedJobId);
      formData.append('name', name || 'Candidate');
      formData.append('email', email);
      if (file) {
        formData.append('resume', file);
      }
      if (resumeText) {
        formData.append('resume_raw_text', resumeText);
      }

      setStatusMessage('Analyzing multidimensional skill fit, risk vectors & interview questions...');
      const res = await candidatesAPI.uploadCandidate(formData);

      if (res.data.success) {
        setStatusMessage('Analysis complete! Redirecting to Intelligence Report...');
        setTimeout(() => {
          navigate(`/candidates/${res.data.candidate.id}`);
        }, 1000);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to analyze candidate resume.');
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-white font-['Outfit'] flex items-center gap-3">
          <UploadCloud className="w-8 h-8 text-indigo-400" />
          Resume AI Processing & Decision Ingest
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Upload PDF resumes to trigger instant Gemini AI skill scoring, risk matrix generation, and explainable hiring recommendations.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-sm font-semibold flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Job Selection Card */}
        <div className="glass-panel p-6 rounded-3xl space-y-4">
          <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
            1. Select Target Job Benchmark
          </label>
          {jobs.length === 0 ? (
            <div className="text-xs text-amber-400 bg-amber-500/10 p-3 rounded-xl border border-amber-500/30">
              No job postings found. Create a job posting first under Job Postings tab.
            </div>
          ) : (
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
          )}
        </div>

        {/* Candidate Info Card */}
        <div className="glass-panel p-6 rounded-3xl space-y-4">
          <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
            2. Candidate Profile Details
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] text-slate-400 font-semibold mb-1">Candidate Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. David Miller"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 font-semibold mb-1">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="david.m@example.com"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>
        </div>

        {/* PDF Dropzone */}
        <div className="glass-panel p-6 rounded-3xl space-y-4">
          <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
            3. Upload PDF Resume Document
          </label>

          <div
            onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={handleFileDrop}
            className={`border-2 border-dashed rounded-3xl p-8 text-center transition-all ${
              isDragOver
                ? 'border-indigo-500 bg-indigo-500/10 scale-[0.99]'
                : file
                ? 'border-emerald-500/50 bg-emerald-500/5'
                : 'border-slate-700 hover:border-slate-500 bg-slate-900/40'
            }`}
          >
            {file ? (
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 mx-auto flex items-center justify-center text-emerald-400">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <p className="text-sm font-bold text-white">{file.name}</p>
                <p className="text-xs text-slate-400">{(file.size / 1024).toFixed(1)} KB PDF file attached</p>
                <button
                  type="button"
                  onClick={() => setFile(null)}
                  className="text-xs text-rose-400 hover:underline font-semibold"
                >
                  Remove & Choose Another
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <UploadCloud className="w-12 h-12 text-indigo-400 mx-auto opacity-75 animate-bounce" />
                <div>
                  <p className="text-sm font-bold text-white">Drag & Drop candidate PDF resume here</p>
                  <p className="text-xs text-slate-400 mt-1">or click to browse local files</p>
                </div>
                <input
                  type="file"
                  accept=".pdf"
                  onChange={handleFileSelect}
                  className="hidden"
                  id="pdf-input"
                />
                <label
                  htmlFor="pdf-input"
                  className="inline-block px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-indigo-300 font-semibold text-xs border border-indigo-500/30 cursor-pointer"
                >
                  Browse Computer Files
                </label>
              </div>
            )}
          </div>

          <div className="relative my-4 text-center">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-800" /></div>
            <span className="relative bg-[#121824] px-3 text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
              Or Paste Plain Resume Text
            </span>
          </div>

          <textarea
            rows={4}
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            placeholder="Paste raw resume text here if PDF file is unavailable..."
            className="w-full p-4 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs font-mono focus:outline-none focus:border-indigo-500"
          />
        </div>

        {/* Submit & AI Processing indicator */}
        <button
          type="submit"
          disabled={loading || jobs.length === 0}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 text-white font-extrabold text-sm shadow-xl shadow-indigo-500/30 hover:opacity-95 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
        >
          {loading ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>{statusMessage}</span>
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5 text-indigo-200" />
              <span>Run Gemini AI Decision Intelligence Analysis</span>
              <ArrowRight className="w-5 h-5" />
            </>
          )}
        </button>
      </form>
    </div>
  );
}
