import express from 'express';
import { getPlatformAnalytics, getAdminStats } from '../controllers/analyticsController.js';

const analyticsRouter = express.Router();
analyticsRouter.get('/platform', getPlatformAnalytics);

const adminRouter = express.Router();
adminRouter.get('/users', getAdminStats);

export { analyticsRouter, adminRouter };
