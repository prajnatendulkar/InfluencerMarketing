import crypto from 'crypto';
import { TeamInvitation } from '../models/TeamInvitation.js';
import { User } from '../models/User.js';
import { emailService } from '../services/emailService.js';
import { authService } from '../services/authService.js';
import { generateAccessToken, generateRefreshToken, hashPassword } from '../utils/jwt.util.js';
import { ApiError } from '../utils/apiError.js';

// GET /team - list all members of the brand (including owner)
export const getTeamMembers = async (req, res, next) => {
  try {
    const requester = req.user; // set by verifyJWT
    if (!requester) return next(new ApiError(401, 'Unauthenticated'));
    // brandId is stored on the owner user; for others it's the same as owner
    const brandId = requester.brandId || requester._id;
    const members = await User.find({ brandId }).select('-passwordHash -resetPasswordToken -resetPasswordExpire');
    res.status(200).json({ members });
  } catch (err) {
    next(err);
  }
};

// POST /team/invite - send invitation to new member
export const inviteMember = async (req, res, next) => {
  try {
    const { name, email, role } = req.body;
    const requester = req.user;
    if (!requester) return next(new ApiError(401, 'Unauthenticated access'));

    const createdBy = requester._id || requester.id;
    const brandId = requester.brandId || requester._id || requester.id;

    if (!brandId) {
      return next(new ApiError(400, 'You must create a Brand before inviting members.'));
    }

    // Only owner, admin, or brand_manager can invite
    const allowedRoles = ['owner', 'admin', 'brand_manager', 'super_admin'];
    if (requester.role && !allowedRoles.includes(requester.role)) {
      return next(new ApiError(403, 'Only brand owners or admins may invite members'));
    }

    const targetEmail = (email || '').toLowerCase().trim();
    if (!targetEmail || !name) {
      return next(new ApiError(400, 'Name and valid email are required'));
    }

    // Prevent inviting self
    if (targetEmail === requester.email.toLowerCase()) {
      return next(new ApiError(400, 'Cannot invite yourself'));
    }

    // Prevent inviting existing brand member
    const existingUser = await User.findOne({ email: targetEmail });
    if (existingUser && existingUser.brandId?.toString() === brandId.toString()) {
      return next(new ApiError(400, 'User is already a member of this brand'));
    }

    // Check for pending invitation with same email
    const pending = await TeamInvitation.findOne({ email: targetEmail, brandId, status: 'pending' });
    if (pending) {
      return next(new ApiError(400, 'An invitation has already been sent to this email address'));
    }

    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    const invitation = await TeamInvitation.create({
      brandId,
      createdBy,
      email: targetEmail,
      name: name.trim(),
      role: role || 'viewer',
      token,
      expiresAt,
      status: 'pending',
    });

    // Trigger invitation email
    await emailService.sendTeamInvitation({
      toEmail: targetEmail,
      brandName: requester.brandName || requester.companyName || 'Your Brand',
      inviterName: requester.name,
      role: invitation.role,
      token,
    });

    res.status(201).json({ invitation, message: 'Invitation sent successfully' });
  } catch (err) {
    next(err);
  }
};

// GET /team/invitation/:token - Step 3: Validate invitation token and fetch details (public)
export const getInvitationByToken = async (req, res, next) => {
  try {
    const { token } = req.params;
    if (!token) return next(new ApiError(400, 'Invitation token is required'));

    const invitation = await TeamInvitation.findOne({ token })
      .populate('brandId', 'name brandName companyName')
      .populate('createdBy', 'name email');

    if (!invitation) {
      return res.status(200).json({ status: 'not_found', message: 'Invitation token not found' });
    }

    if (invitation.status === 'accepted') {
      return res.status(200).json({ status: 'accepted', message: 'Invitation has already been accepted' });
    }

    if (invitation.status === 'expired' || invitation.expiresAt < new Date()) {
      if (invitation.status !== 'expired') {
        invitation.status = 'expired';
        await invitation.save();
      }
      return res.status(200).json({ status: 'expired', message: 'Invitation has expired' });
    }

    const brandName = invitation.brandId?.brandName || invitation.brandId?.companyName || 'Brand';
    const inviterName = invitation.createdBy?.name || 'Brand Owner';

    res.status(200).json({
      status: 'valid',
      invitation: {
        token: invitation.token,
        email: invitation.email,
        name: invitation.name,
        role: invitation.role,
        brandName,
        inviterName,
        expiresAt: invitation.expiresAt,
      },
    });
  } catch (err) {
    next(err);
  }
};

// POST /team/accept - Accept invitation (public endpoint)
export const acceptInvitation = async (req, res, next) => {
  try {
    const { token, name, password, googleCredential } = req.body;
    if (!token) return next(new ApiError(400, 'Invitation token is required'));

    const invitation = await TeamInvitation.findOne({ token });
    if (!invitation) return next(new ApiError(404, 'Invalid invitation token'));

    if (invitation.status === 'accepted') {
      return next(new ApiError(400, 'This invitation has already been accepted'));
    }

    if (invitation.status === 'expired' || invitation.expiresAt < new Date()) {
      invitation.status = 'expired';
      await invitation.save();
      return next(new ApiError(400, 'This invitation has expired'));
    }

    let user;

    if (googleCredential) {
      // Google OAuth Acceptance Flow
      const googleResult = await authService.handleGoogleOAuth(googleCredential);
      user = await User.findById(googleResult.user._id || googleResult.user.id);
      if (!user) throw new ApiError(500, 'Failed to resolve user account via Google');

      user.brandId = invitation.brandId;
      user.role = invitation.role;
      user.isProfileComplete = true;
      await user.save();
    } else {
      // Email / Password Flow
      if (!password || password.length < 6) {
        return next(new ApiError(400, 'Password must be at least 6 characters long'));
      }

      user = await User.findOne({ email: invitation.email });
      const passwordHash = await hashPassword(password);

      if (!user) {
        user = await User.create({
          email: invitation.email,
          name: (name || invitation.name).trim(),
          passwordHash,
          role: invitation.role,
          brandId: invitation.brandId,
          linkedEmail: true,
          isProfileComplete: true,
        });
      } else {
        user.passwordHash = passwordHash;
        user.brandId = invitation.brandId;
        user.role = invitation.role;
        user.isProfileComplete = true;
        if (name) user.name = name.trim();
        await user.save();
      }
    }

    invitation.status = 'accepted';
    invitation.acceptedAt = new Date();
    await invitation.save();

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    const userObj = user.toObject();
    delete userObj.passwordHash;

    res.status(200).json({
      message: 'Invitation accepted successfully',
      user: userObj,
      accessToken,
      refreshToken,
    });
  } catch (err) {
    next(err);
  }
};

// POST /team/test-email - Step 11: Temporary test endpoint to verify SMTP independently
export const testEmail = async (req, res, next) => {
  try {
    const toEmail = req.body.email || req.user?.email;
    const info = await emailService.sendTestEmail(toEmail);
    res.status(200).json({
      message: 'Test email sent successfully',
      info: {
        messageId: info.messageId,
        accepted: info.accepted,
        rejected: info.rejected,
        response: info.response,
      },
    });
  } catch (err) {
    next(err);
  }
};

