import express from 'express';
import { compareCandidates, reanalyzeCandidate } from '../controllers/aiController.js';
import { authenticateToken } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { compareCandidatesSchema } from '../schemas/index.js';

const router = express.Router();

router.use(authenticateToken);

router.post('/compare', validate(compareCandidatesSchema), compareCandidates);
router.post('/reanalyze/:id', reanalyzeCandidate);

export default router;
