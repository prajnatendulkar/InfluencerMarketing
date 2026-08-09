import express from 'express';
import authRoutes from './authRoutes.js';
import influencerRoutes from './influencerRoutes.js';
import campaignRoutes from './campaignRoutes.js';
import { analyticsRouter, adminRouter } from './analyticsRoutes.js';
import teamRoutes from './teamRoutes.js';
import youtubeRoutes from './youtubeRoutes.js';
import healthRoutes from './healthRoutes.js';

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/influencers', influencerRoutes);
router.use('/campaigns', campaignRoutes);
router.use('/analytics', analyticsRouter);
router.use('/admin', adminRouter);
router.use('/team', teamRoutes);
router.use('/social/youtube', youtubeRoutes);
router.use('/health', healthRoutes);

export default router;
