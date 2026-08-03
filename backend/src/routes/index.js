import express from 'express';
import authRoutes from './authRoutes.js';
import influencerRoutes from './influencerRoutes.js';
import campaignRoutes from './campaignRoutes.js';
import { analyticsRouter, adminRouter } from './analyticsRoutes.js';
import teamRoutes from './teamRoutes.js';

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/influencers', influencerRoutes);
router.use('/campaigns', campaignRoutes);
router.use('/analytics', analyticsRouter);
router.use('/admin', adminRouter);
router.use('/team', teamRoutes);

export default router;
