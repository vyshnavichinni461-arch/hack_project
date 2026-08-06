import { db } from '../config/db.js';
import { extractTextFromPDF } from '../services/pdfService.js';
import { analyzeResumeWithGemini } from '../services/geminiService.js';

export async function uploadAndAnalyzeCandidate(req, res, next) {
  try {
    const { name, email, phone, job_id, resume_raw_text } = req.body;
    let resumeText = resume_raw_text || '';

    if (!job_id) {
      return res.status(400).json({ success: false, message: 'Please select a target job posting.' });
    }

    const job = await db.getJobById(job_id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Selected job posting not found.' });
    }

    // Extract text from uploaded PDF file if present
    if (req.file) {
      try {
        const extracted = await extractTextFromPDF(req.file.buffer);
        if (extracted) resumeText = extracted;
      } catch (pdfErr) {
        if (!resumeText) {
          return res.status(400).json({ success: false, message: pdfErr.message });
        }
      }
    }

    if (!resumeText || resumeText.trim().length < 20) {
      return res.status(400).json({
        success: false,
        message: 'Resume text is missing or too short. Please upload a valid PDF or provide resume text.'
      });
    }

    const candidateName = name || (req.file ? req.file.originalname.replace('.pdf', '') : 'Candidate');

    // Create Candidate Record
    const candidate = await db.createCandidate({
      user_id: req.user.id,
      job_id,
      name: candidateName,
      email: email || '',
      phone: phone || '',
      resume_url: null,
      resume_text: resumeText
    });

    // Perform AI Analysis via Gemini
    const aiResult = await analyzeResumeWithGemini(
      candidate.name,
      resumeText,
      job.title,
      job.description,
      job.requirements
    );

    // Save Analysis Record
    const analysis = await db.createAnalysis({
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

    res.status(201).json({
      success: true,
      message: 'Candidate processed and analyzed successfully',
      candidate,
      analysis,
      job
    });
  } catch (err) {
    next(err);
  }
}

export async function getCandidates(req, res, next) {
  try {
    const { job_id } = req.query;
    const candidates = await db.getCandidates(req.user.id, job_id);
    res.json({ success: true, count: candidates.length, candidates });
  } catch (err) {
    next(err);
  }
}

export async function getCandidateById(req, res, next) {
  try {
    const candidate = await db.getCandidateById(req.params.id);
    if (!candidate) {
      return res.status(404).json({ success: false, message: 'Candidate record not found.' });
    }
    res.json({ success: true, candidate });
  } catch (err) {
    next(err);
  }
}

export async function deleteCandidate(req, res, next) {
  try {
    await db.deleteCandidate(req.params.id);
    res.json({ success: true, message: 'Candidate record deleted successfully' });
  } catch (err) {
    next(err);
  }
}
