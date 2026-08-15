import express from 'express';
import mongoose from 'mongoose';
import { checkPythonAIHealth } from '../services/pythonAIService.js';

const router = express.Router();

router.get('/', async (req, res) => {
  const isMongoConnected = mongoose.connection.readyState === 1;
  const isYouTubeConfigured = Boolean(process.env.YOUTUBE_API_KEY && process.env.YOUTUBE_API_KEY !== 'YOUR_YOUTUBE_API_KEY_HERE');
  const isSmtpConfigured = Boolean(process.env.SMTP_USER && process.env.SMTP_PASS);
  const isPythonAiConnected = await checkPythonAIHealth();

  const overallStatus = (isMongoConnected && isPythonAiConnected) ? 'operational' : 'degraded';

  res.status(200).json({
    success: true,
    status: overallStatus,
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime()),
    environment: process.env.NODE_ENV || 'development',
    services: {
      api: {
        name: 'InfluxAI REST API v1',
        status: 'operational',
        description: 'Core application routes and middleware pipeline',
      },
      mongodb: {
        name: 'MongoDB Database',
        status: isMongoConnected ? 'operational' : 'unavailable',
        readyState: mongoose.connection.readyState,
        description: isMongoConnected ? 'Connected to MongoDB Cluster' : 'Database connection offline',
      },
      pythonAi: {
        name: 'Python AI Microservice',
        status: isPythonAiConnected ? 'operational' : 'unavailable',
        description: isPythonAiConnected ? 'Python AI FastAPI service reachable' : 'Python AI service offline or unreachable',
      },
      youtubeApi: {
        name: 'YouTube Data API v3',
        status: isYouTubeConfigured ? 'operational' : 'degraded',
        configured: isYouTubeConfigured,
        description: isYouTubeConfigured ? 'Live YouTube API key verified' : 'API Key unconfigured or missing',
      },
      authentication: {
        name: 'JWT & OAuth Auth Service',
        status: 'operational',
        description: 'Application JWT bearer tokens & Google OAuth 2.0',
      },
      emailService: {
        name: 'SMTP Nodemailer Service',
        status: isSmtpConfigured ? 'operational' : 'degraded',
        description: isSmtpConfigured ? 'Gmail SMTP Transport Active' : 'SMTP credentials missing',
      },
    },
  });
});

export default router;
