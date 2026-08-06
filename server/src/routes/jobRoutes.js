import express from 'express';
import { getJobs, getJobById, createJob, deleteJob } from '../controllers/jobController.js';
import { authenticateToken } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { createJobSchema } from '../schemas/index.js';

const router = express.Router();

router.use(authenticateToken);

router.get('/', getJobs);
router.get('/:id', getJobById);
router.post('/', validate(createJobSchema), createJob);
router.delete('/:id', deleteJob);

export default router;
