import express from 'express';
import {
  register,
  login,
  googleAuth,
  completeProfile,
  resetPassword,
  getCurrentUser,
  logoutUser,
} from '../controllers/authController.js';
import { verifyJWT } from '../middleware/authMiddleware.js';

const router = express.Router();

// Registration & Standard Password Authentication
router.post('/register', register);
router.post('/login', login);
router.post('/reset-password', resetPassword);

// Google OAuth Authentication
router.post('/google', googleAuth);

// Complete Profile (Requires JWT token generated during initial google auth)
router.post('/complete-profile', verifyJWT, completeProfile);

// Protected User Routes & Session
router.get('/me', verifyJWT, getCurrentUser);
router.post('/logout', verifyJWT, logoutUser);

export default router;
