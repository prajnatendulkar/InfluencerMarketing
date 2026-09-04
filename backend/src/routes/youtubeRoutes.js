import express from 'express';
import {
  searchCreatorsController,
  getChannelDetailsController,
  getChannelVideosController,
  getVideoCommentsController,
  getChannelCommentsController,
  getRecommendationsController,
  getBatchSentimentController,
} from '../controllers/youtubeController.js';
import { verifyJWT } from '../middleware/authMiddleware.js';

const router = express.Router();

// Protect all YouTube Data API endpoints with JWT session middleware
router.use(verifyJWT);

// YouTube Data API v3 Endpoints
router.get('/search', searchCreatorsController);
router.get('/channel/:channelId', getChannelDetailsController);
router.get('/channel/:channelId/videos', getChannelVideosController);
router.get('/video/:videoId/comments', getVideoCommentsController);
router.get('/channel/:channelId/comments', getChannelCommentsController);
router.get('/recommendations', getRecommendationsController);
router.post('/sentiment-batch', getBatchSentimentController);

export default router;
