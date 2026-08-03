import express from 'express';
import { getCampaigns, getCampaignById, createCampaign, getDashboardMetrics } from '../controllers/campaignController.js';

const router = express.Router();

router.get('/metrics', getDashboardMetrics);
router.get('/', getCampaigns);
router.get('/:id', getCampaignById);
router.post('/', createCampaign);

export default router;
