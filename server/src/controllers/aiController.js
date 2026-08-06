import { db } from '../config/db.js';
import { analyzeResumeWithGemini, compareCandidatesWithGemini } from '../services/geminiService.js';

export async function compareCandidates(req, res, next) {
  try {
    const { job_id, candidate_ids } = req.body;

    if (!candidate_ids || !Array.isArray(candidate_ids) || candidate_ids.length < 2) {
      return res.status(400).json({ success: false, message: 'At least two candidate IDs are required for comparison.' });
    }

    const job = await db.getJobById(job_id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Target job posting not found.' });
    }

    // Fetch candidates with their saved analyses
    const candidatePromises = candidate_ids.map(id => db.getCandidateById(id));
    const candidates = await Promise.all(candidatePromises);

    const validCandidates = candidates.filter(Boolean);
    if (validCandidates.length < 2) {
      return res.status(400).json({ success: false, message: 'Could not find at least 2 valid candidates from provided IDs.' });
    }

    // Format for Gemini comparison
    const candidatesWithAnalyses = validCandidates.map(c => ({
      id: c.id,
      name: c.name,
      email: c.email,
      analysis: c.analyses?.[0] || null
    }));

    const comparisonReport = await compareCandidatesWithGemini(
      job.title,
      job.description,
      candidatesWithAnalyses
    );

    res.json({
      success: true,
      job,
      candidates: validCandidates,
      comparison: comparisonReport
    });
  } catch (err) {
    next(err);
  }
}

export async function reanalyzeCandidate(req, res, next) {
  try {
    const candidate = await db.getCandidateById(req.params.id);
    if (!candidate) {
      return res.status(404).json({ success: false, message: 'Candidate record not found.' });
    }

    const job = await db.getJobById(candidate.job_id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Associated job posting not found.' });
    }

    const aiResult = await analyzeResumeWithGemini(
      candidate.name,
      candidate.resume_text,
      job.title,
      job.description,
      job.requirements
    );

    const updatedAnalysis = await db.createAnalysis({
      candidate_id: candidate.id,
      job_id: job.id,
      overall_score: aiResult.overall_score,
      technical_score: aiResult.technical_score,
      communication_score: aiResult.communication_score,
      leadership_score: aiResult.leadership_score,
      culture_fit_score: aiResult.culture_fit_score,
      match_summary: aiResult.match_summary,
      strengths: aiResult.strengths,
      weaknesses: aiResult.weaknesses,
      missing_skills: aiResult.missing_skills,
      hiring_risks: aiResult.hiring_risks,
      explainable_recommendation: aiResult.explainable_recommendation,
      recommendation_verdict: aiResult.recommendation_verdict,
      interview_questions: aiResult.interview_questions,
      raw_json: aiResult
    });

    res.json({
      success: true,
      message: 'Candidate re-analyzed with fresh AI evaluation',
      analysis: updatedAnalysis
    });
  } catch (err) {
    next(err);
  }
}
