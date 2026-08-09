import express from 'express';
import {
  searchCreatorsController,
  getChannelDetailsController,
  getChannelVideosController,
  getVideoCommentsController,
  getChannelCommentsController,
  getRecommendationsController,
} from '../controllers/youtubeController.js';

const router = express.Router();

// YouTube Data API v3 Endpoints
router.get('/search', searchCreatorsController);
router.get('/channel/:channelId', getChannelDetailsController);
router.get('/channel/:channelId/videos', getChannelVideosController);
router.get('/video/:videoId/comments', getVideoCommentsController);
router.get('/channel/:channelId/comments', getChannelCommentsController);
router.get('/recommendations', getRecommendationsController);

export default router;
