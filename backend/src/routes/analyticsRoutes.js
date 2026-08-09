import express from 'express';
import { getPlatformAnalytics, getAdminStats } from '../controllers/analyticsController.js';
import { verifyJWT, verifyAdmin } from '../middleware/authMiddleware.js';

const analyticsRouter = express.Router();
analyticsRouter.get('/platform', verifyJWT, getPlatformAnalytics);

const adminRouter = express.Router();
adminRouter.get('/users', verifyJWT, verifyAdmin, getAdminStats);

export { analyticsRouter, adminRouter };
