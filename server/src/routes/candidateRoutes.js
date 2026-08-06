import express from 'express';
import { uploadAndAnalyzeCandidate, getCandidates, getCandidateById, deleteCandidate } from '../controllers/candidateController.js';
import { authenticateToken } from '../middleware/authMiddleware.js';
import { uploadResume } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.use(authenticateToken);

router.post('/upload', uploadResume.single('resume'), uploadAndAnalyzeCandidate);
router.get('/', getCandidates);
router.get('/:id', getCandidateById);
router.delete('/:id', deleteCandidate);

export default router;
