import { db } from '../config/db.js';

export async function getJobs(req, res, next) {
  try {
    const jobs = await db.getJobs(req.user.id);
    res.json({ success: true, count: jobs.length, jobs });
  } catch (err) {
    next(err);
  }
}

export async function getJobById(req, res, next) {
  try {
    const job = await db.getJobById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job posting not found.' });
    }
    res.json({ success: true, job });
  } catch (err) {
    next(err);
  }
}

export async function createJob(req, res, next) {
  try {
    const { title, department, description, requirements, location, experience_level } = req.body;
    
    const parsedRequirements = typeof requirements === 'string'
      ? requirements.split(',').map(r => r.trim()).filter(Boolean)
      : requirements;

    const job = await db.createJob({
      user_id: req.user.id,
      title,
      department: department || 'Engineering',
      description,
      requirements: parsedRequirements,
      location: location || 'Remote',
      experience_level: experience_level || 'Senior'
    });

    res.status(201).json({ success: true, message: 'Job posting created successfully', job });
  } catch (err) {
    next(err);
  }
}

export async function deleteJob(req, res, next) {
  try {
    await db.deleteJob(req.params.id);
    res.json({ success: true, message: 'Job posting deleted successfully' });
  } catch (err) {
    next(err);
  }
}
