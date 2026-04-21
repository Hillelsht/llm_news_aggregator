import { Router } from 'express';
import { getAllArticles, getArticleById, fetchNewArticles, toggleBookmark } from '../controllers/articleController.js';
import { validateId, validateQueryParams } from '../middleware/validation.js';

const router = Router();

router.get('/', validateQueryParams, getAllArticles);
router.get('/:id', validateId, getArticleById);
router.post('/fetch', fetchNewArticles);
router.patch('/:id/bookmark', validateId, toggleBookmark);

export default router;
