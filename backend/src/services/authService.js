import { OAuth2Client } from 'google-auth-library';
import { User } from '../models/User.js';
import { hashPassword, comparePassword, generateAccessToken, generateRefreshToken } from '../utils/jwt.util.js';
import { ApiError } from '../utils/apiError.js';
import { validatePassword } from '../utils/passwordValidator.js';
import { emailService } from './emailService.js';

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

export const authService = {
  async register(name, email, password, companyName) {
    if (!email || !password || !name) {
      throw new ApiError(400, 'Name, email, and password are required');
    }

    // Enforce backend password validation policy
    validatePassword(password);

    const normalizedEmail = email.toLowerCase().trim();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      throw new ApiError(400, 'An account with this email address already exists. Please log in instead.');
    }

    const passwordHash = await hashPassword(password);
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      companyName: companyName || 'My Brand',
      brandName: companyName || 'My Brand',
      provider: 'local',
      linkedGoogle: false,
      linkedEmail: true,
      isProfileComplete: true,
      role: 'brand_manager',
      isEmailVerified: false,
      lastLogin: new Date(),
    });

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    // Send welcome email asynchronously
    emailService.sendWelcomeEmail(user.email, user.name);

    const userObj = user.toObject();
    delete userObj.passwordHash;

    return { user: userObj, accessToken, refreshToken };
  },

  async login(email, password) {
    if (!email || !password) {
      throw new ApiError(400, 'Email and password are required');
    }

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      throw new ApiError(401, 'Invalid email or password credentials');
    }

    if (!user.passwordHash) {
      throw new ApiError(
        400,
        'No password has been set for this account yet. Please sign in with Google first to complete your brand profile.'
      );
    }

    const isMatch = await comparePassword(password, user.passwordHash);
    if (!isMatch) {
      throw new ApiError(401, 'Invalid email or password credentials');
    }

    user.lastLogin = new Date();
    await user.save();

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    const userObj = user.toObject();
    delete userObj.passwordHash;

    return { user: userObj, accessToken, refreshToken };
  },

  async handleGoogleOAuth(idToken) {
    if (!idToken) {
      throw new ApiError(400, 'Google ID token is required');
    }

    let payload;
    try {
      const ticket = await googleClient.verifyIdToken({
        idToken,
        audience: process.env.GOOGLE_CLIENT_ID,
      });
      payload = ticket.getPayload();
    } catch (error) {
      console.error('[GoogleAuth] Token verification failed:', error.message);
      throw new ApiError(401, `Invalid or expired Google authentication token: ${error.message}`);
    }

    const { sub: googleId, email, name, picture } = payload;
    if (!email) {
      throw new ApiError(400, 'Google account profile does not contain a verified email address');
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Step 1: Search by Google ID
    let user = await User.findOne({ googleId });

    // Step 2: Search by Email if not found by Google ID
    if (!user) {
      user = await User.findOne({ email: normalizedEmail });
    }

    let isNewUser = false;

    if (user) {
      // Automatic Google Account Linking
      user.googleId = googleId;
      user.linkedGoogle = true;
      if (picture && !user.avatar) user.avatar = picture;
      if (name && (!user.name || user.name === 'Google User')) user.name = name;
      user.lastLogin = new Date();
      await user.save();
    } else {
      // First-time Google user -> Create account with isProfileComplete = false
      isNewUser = true;
      user = await User.create({
        googleId,
        email: normalizedEmail,
        name: name || 'Google User',
        avatar: picture || '',
        provider: 'google',
        linkedGoogle: true,
        linkedEmail: true,
        isProfileComplete: false,
        passwordHash: null,
        lastLogin: new Date(),
      });
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    const userObj = user.toObject();
    delete userObj.passwordHash;

    return {
      user: userObj,
      accessToken,
      refreshToken,
      isProfileComplete: user.isProfileComplete,
      isNewUser,
    };
  },

  async completeProfile(userId, { companyName, password, website, industry, companySize }) {
    if (!userId) {
      throw new ApiError(401, 'Unauthorized access');
    }

    if (!companyName || !password) {
      throw new ApiError(400, 'Company Name and Password are required to complete your profile');
    }

    // Enforce strong password validation
    validatePassword(password);

    const user = await User.findById(userId);
    if (!user) {
      throw new ApiError(404, 'User account not found');
    }

    const passwordHash = await hashPassword(password);

    user.companyName = companyName.trim();
    user.brandName = companyName.trim();
    user.passwordHash = passwordHash;
    user.website = website ? website.trim() : '';
    user.industry = industry ? industry.trim() : '';
    user.companySize = companySize ? companySize.trim() : '';
    user.linkedEmail = true;
    user.isProfileComplete = true;
    user.lastLogin = new Date();

    await user.save();

    // Send welcome email upon completing brand profile
    emailService.sendWelcomeEmail(user.email, user.name);

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    const userObj = user.toObject();
    delete userObj.passwordHash;

    return { user: userObj, accessToken, refreshToken };
  },

  async resetPassword(email, newPassword) {
    if (!email || !newPassword) {
      throw new ApiError(400, 'Email and new password are required');
    }

    validatePassword(newPassword);

    const normalizedEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      throw new ApiError(404, 'No account found with this email address');
    }

    const passwordHash = await hashPassword(newPassword);
    user.passwordHash = passwordHash;
    user.linkedEmail = true;
    await user.save();

    return { message: 'Password updated successfully' };
  },

  async getUserById(userId) {
    const user = await User.findById(userId).select('-passwordHash');
    if (!user) {
      throw new ApiError(404, 'User account not found');
    }
    return user;
  },
};
