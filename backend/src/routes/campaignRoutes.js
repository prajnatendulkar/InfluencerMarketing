import express from 'express';
import { getCampaigns, getCampaignById, createCampaign, deleteCampaign, getDashboardMetrics } from '../controllers/campaignController.js';
import { verifyJWT } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/metrics', verifyJWT, getDashboardMetrics);
router.get('/', verifyJWT, getCampaigns);
router.get('/:id', verifyJWT, getCampaignById);
router.post('/', verifyJWT, createCampaign);
router.delete('/:id', verifyJWT, deleteCampaign);

export default router;
