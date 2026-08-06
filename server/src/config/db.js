import { supabase, isSupabaseConfigured } from './supabase.js';
import { v4 as uuidv4 } from 'uuid';

// In-Memory Fallback Storage
const memoryStore = {
  users: [],
  jobs: [
    {
      id: 'job-demo-1',
      user_id: 'user-demo-1',
      title: 'Senior Full Stack Engineer',
      department: 'Engineering',
      description: 'We are seeking an experienced Senior Full Stack Engineer proficient in React, Node.js, TypeScript, Docker, and Cloud Native Architectures. Must have strong system design and leadership abilities.',
      requirements: ['React', 'Node.js', 'TypeScript', 'Docker', 'PostgreSQL', 'System Design', 'CI/CD'],
      location: 'Remote',
      experience_level: 'Senior',
      status: 'active',
      created_at: new Date().toISOString()
    },
    {
      id: 'job-demo-2',
      user_id: 'user-demo-1',
      title: 'AI / Machine Learning Engineer',
      department: 'AI Intelligence',
      description: 'Looking for an AI engineer to integrate LLMs, RAG systems, vector databases, and Python microservices into enterprise decision engines.',
      requirements: ['Python', 'PyTorch', 'LLMs / Gemini', 'LangChain', 'FastAPI', 'Vector DBs', 'MLOps'],
      location: 'Hybrid',
      experience_level: 'Lead',
      status: 'active',
      created_at: new Date().toISOString()
    }
  ],
  candidates: [],
  analyses: []
};

export const db = {
  // Users
  async findUserByEmail(email) {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('email', email)
        .single();
      if (error && error.code !== 'PGRST116') throw error;
      return data;
    }
    return memoryStore.users.find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
  },

  async createUser(userData) {
    const user = {
      id: uuidv4(),
      email: userData.email,
      password_hash: userData.password_hash,
      full_name: userData.full_name,
      company: userData.company || 'SmartHire Tech',
      role: userData.role || 'recruiter',
      created_at: new Date().toISOString()
    };

    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from('users')
        .insert([user])
        .select()
        .single();
      if (error) throw error;
      return data;
    }

    memoryStore.users.push(user);
    return user;
  },

  async findUserById(id) {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from('users')
        .select('id, email, full_name, company, role, created_at')
        .eq('id', id)
        .single();
      if (error) throw error;
      return data;
    }
    const u = memoryStore.users.find(user => user.id === id);
    if (!u) return null;
    const { password_hash, ...rest } = u;
    return rest;
  },

  // Job Postings
  async getJobs(userId) {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from('job_postings')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    }
    return memoryStore.jobs;
  },

  async getJobById(id) {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from('job_postings')
        .select('*')
        .eq('id', id)
        .single();
      if (error && error.code !== 'PGRST116') throw error;
      return data;
    }
    return memoryStore.jobs.find(j => j.id === id) || null;
  },

  async createJob(jobData) {
    const job = {
      id: uuidv4(),
      user_id: jobData.user_id,
      title: jobData.title,
      department: jobData.department || 'Engineering',
      description: jobData.description,
      requirements: Array.isArray(jobData.requirements) ? jobData.requirements : [jobData.requirements],
      location: jobData.location || 'Remote',
      experience_level: jobData.experience_level || 'Senior',
      status: 'active',
      created_at: new Date().toISOString()
    };

    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from('job_postings')
        .insert([job])
        .select()
        .single();
      if (error) throw error;
      return data;
    }

    memoryStore.jobs.unshift(job);
    return job;
  },

  async deleteJob(id) {
    if (isSupabaseConfigured) {
      const { error } = await supabase.from('job_postings').delete().eq('id', id);
      if (error) throw error;
      return true;
    }
    memoryStore.jobs = memoryStore.jobs.filter(j => j.id !== id);
    return true;
  },

  // Candidates & Resume Text
  async getCandidates(userId, jobId = null) {
    if (isSupabaseConfigured) {
      let query = supabase.from('candidates').select('*, analyses(*)').order('created_at', { ascending: false });
      if (jobId) query = query.eq('job_id', jobId);
      const { data, error } = await query;
      if (error) throw error;
      return data;
    }

    let results = memoryStore.candidates;
    if (jobId) {
      results = results.filter(c => c.job_id === jobId);
    }
    return results.map(c => ({
      ...c,
      analyses: memoryStore.analyses.filter(a => a.candidate_id === c.id)
    }));
  },

  async getCandidateById(id) {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from('candidates')
        .select('*, analyses(*), job_postings(*)')
        .eq('id', id)
        .single();
      if (error && error.code !== 'PGRST116') throw error;
      return data;
    }
    const candidate = memoryStore.candidates.find(c => c.id === id);
    if (!candidate) return null;

    const analysis = memoryStore.analyses.find(a => a.candidate_id === id) || null;
    const job = memoryStore.jobs.find(j => j.id === candidate.job_id) || null;

    return {
      ...candidate,
      analyses: analysis ? [analysis] : [],
      job_postings: job
    };
  },

  async createCandidate(candidateData) {
    const candidate = {
      id: uuidv4(),
      user_id: candidateData.user_id,
      job_id: candidateData.job_id,
      name: candidateData.name,
      email: candidateData.email || '',
      phone: candidateData.phone || '',
      resume_url: candidateData.resume_url || null,
      resume_text: candidateData.resume_text,
      status: 'evaluated',
      created_at: new Date().toISOString()
    };

    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from('candidates')
        .insert([candidate])
        .select()
        .single();
      if (error) throw error;
      return data;
    }

    memoryStore.candidates.unshift(candidate);
    return candidate;
  },

  async deleteCandidate(id) {
    if (isSupabaseConfigured) {
      const { error } = await supabase.from('candidates').delete().eq('id', id);
      if (error) throw error;
      return true;
    }
    memoryStore.candidates = memoryStore.candidates.filter(c => c.id !== id);
    memoryStore.analyses = memoryStore.analyses.filter(a => a.candidate_id !== id);
    return true;
  },

  // Analyses
  async createAnalysis(analysisData) {
    const analysis = {
      id: uuidv4(),
      candidate_id: analysisData.candidate_id,
      job_id: analysisData.job_id,
      overall_score: analysisData.overall_score,
      technical_score: analysisData.technical_score,
      communication_score: analysisData.communication_score,
      leadership_score: analysisData.leadership_score,
      culture_fit_score: analysisData.culture_fit_score,
      match_summary: analysisData.match_summary,
      strengths: analysisData.strengths || [],
      weaknesses: analysisData.weaknesses || [],
      missing_skills: analysisData.missing_skills || [],
      hiring_risks: analysisData.hiring_risks || [],
      explainable_recommendation: analysisData.explainable_recommendation,
      recommendation_verdict: analysisData.recommendation_verdict,
      interview_questions: analysisData.interview_questions || [],
      raw_json: analysisData.raw_json || {},
      created_at: new Date().toISOString()
    };

    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from('analyses')
        .insert([analysis])
        .select()
        .single();
      if (error) throw error;
      return data;
    }

    // replace existing if present
    const existingIdx = memoryStore.analyses.findIndex(a => a.candidate_id === analysis.candidate_id);
    if (existingIdx >= 0) {
      memoryStore.analyses[existingIdx] = analysis;
    } else {
      memoryStore.analyses.unshift(analysis);
    }
    return analysis;
  },

  async getAnalysisByCandidateId(candidateId) {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase
        .from('analyses')
        .select('*')
        .eq('candidate_id', candidateId)
        .single();
      if (error && error.code !== 'PGRST116') throw error;
      return data;
    }
    return memoryStore.analyses.find(a => a.candidate_id === candidateId) || null;
  }
};
