import express from 'express';
import {
  getInfluencers,
  getInfluencerById,
  compareInfluencers,
  addToCompareController,
  getComparedController,
  removeFromCompareController,
  addBackToCompareController,
} from '../controllers/influencerController.js';
import { verifyJWT } from '../middleware/authMiddleware.js';

const router = express.Router();

// All influencer discovery & comparison endpoints require JWT authentication session
router.use(verifyJWT);

router.get('/', getInfluencers);
router.get('/compare', getComparedController);
router.post('/compare', addToCompareController);
router.post('/compare/batch', compareInfluencers);
router.delete('/compare/:id', removeFromCompareController);
router.post('/compare/:id/add-back', addBackToCompareController);
router.get('/:id', getInfluencerById);

export default router;
