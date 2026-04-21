import { Router } from 'express';
import { summarize, categorize, recommend, ask } from '../controllers/aiController.js';
import { rateLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.use(rateLimiter);

router.post('/summarize', summarize);
router.post('/categorize', categorize);
router.post('/recommend', recommend);
router.post('/ask', ask);

export default router;
