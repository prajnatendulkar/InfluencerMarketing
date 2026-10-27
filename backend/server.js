import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import calculateAuthenticity from "./authenticity.js";

import { connectDB } from './src/config/db.js';
import { emailService } from './src/services/emailService.js';
import apiRouter from './src/routes/index.js';
import { errorHandler } from './src/middleware/errorMiddleware.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Security Middlewares
app.use(helmet({ crossOriginOpenerPolicy: false }));

const allowedOrigins = [
  process.env.CORS_ORIGIN,
  process.env.FRONTEND_URL,
  'http://localhost:5173',
  'http://localhost:3000',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:3000',
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // allow requests with no origin (like mobile apps or curl or same-origin redirects)
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
        return callback(null, origin);
      }
      return callback(null, origin);
    },
    credentials: true,
  })
);

// Rate Limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // limit each IP to 200 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
});
app.use('/api', limiter);

// Request Parsing & Logging
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(morgan('dev'));


app.post('/api/authenticity', (req, res) => {
  try {
    const { comments } = req.body;

    if (!Array.isArray(comments)) {
      return res.status(400).json({
        error: 'Please provide an array of comments.'
      });
    }

    const result = calculateAuthenticity(comments);

    res.json(result);
  } catch (error) {
    console.error('Authenticity error:', error);

    res.status(500).json({
      error: 'Authenticity calculation failed.'
    });
  }
});

// API Routes
app.use('/api/v1', apiRouter);

// Health Check Endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'online',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    version: '1.0.0',
  });
});

// Centralized Error Handling Middleware
app.use(errorHandler);

// Start Server after connecting to MongoDB
(async () => {
  await connectDB();
  emailService.verifyConnection();
  app.listen(PORT, () => {
    console.log(`[InfluxAI Backend] Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  });
})();
