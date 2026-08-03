import express from 'express';
import { getInfluencers, getInfluencerById, compareInfluencers } from '../controllers/influencerController.js';

const router = express.Router();

router.get('/', getInfluencers);
router.get('/:id', getInfluencerById);
router.post('/compare', compareInfluencers);

export default router;
