import express from 'express';
import { getTeamMembers, inviteMember, acceptInvitation, getInvitationByToken, testEmail } from '../controllers/teamController.js';
import { verifyJWT } from '../middleware/authMiddleware.js';

const router = express.Router();

// Get list of team members
router.get('/', verifyJWT, getTeamMembers);

// Invite a new member
router.post('/invite', verifyJWT, inviteMember);

// Get invitation details by token (public endpoint)
router.get('/invitation/:token', getInvitationByToken);

// Accept invitation (public endpoint)
router.post('/accept', acceptInvitation);

// Test email endpoint for independent SMTP testing
router.post('/test-email', verifyJWT, testEmail);

export default router;
