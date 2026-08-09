import { OAuth2Client } from 'google-auth-library';
import mongoose from 'mongoose';
import { User } from '../models/User.js';
import { hashPassword, comparePassword, generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../utils/jwt.util.js';
import { ApiError } from '../utils/apiError.js';
import { validatePassword } from '../utils/passwordValidator.js';
import { emailService } from './emailService.js';

const DEFAULT_CLIENT_ID = '434839108340-u40rq343oduj80p0gb6uvscenuk8hm6r.apps.googleusercontent.com';
const DEFAULT_REDIRECT_URI = 'http://localhost:5000/api/v1/auth/google/callback';

// In-memory fallback store to ensure zero 10-second query hangs when MongoDB is offline
const inMemoryUserStore = new Map();

const getGoogleClient = () => {
  const clientId = process.env.GOOGLE_CLIENT_ID || DEFAULT_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET || '';
  const redirectUri = process.env.GOOGLE_REDIRECT_URI || DEFAULT_REDIRECT_URI;
  return new OAuth2Client(clientId, clientSecret, redirectUri);
};

// Helper: Wrap async call with strict timeout (default 4000ms)
const withTimeout = (promise, timeoutMs = 4000, errorMessage = 'Operation timed out') => {
  return Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new ApiError(408, errorMessage)), timeoutMs)
    ),
  ]);
};

// Helper: Safe DB find/create with instant in-memory fallback
const safeFindOrCreateUser = async (searchCriteria, createData) => {
  if (mongoose.connection.readyState === 1) {
    try {
      let dbUser = await withTimeout(User.findOne(searchCriteria), 2000, 'MongoDB query timeout');
      if (dbUser) return { user: dbUser, isNew: false };
      
      if (createData) {
        dbUser = await withTimeout(User.create(createData), 2000, 'MongoDB create timeout');
        return { user: dbUser, isNew: true };
      }
    } catch (dbErr) {
      console.warn('[MongoDB Log] Database query issue, using in-memory fallback:', dbErr.message);
    }
  }

  // Fallback In-Memory Storage
  const key = searchCriteria.googleId || searchCriteria.email || searchCriteria._id;
  let memUser = inMemoryUserStore.get(key);
  if (!memUser && searchCriteria.email) {
    for (const u of inMemoryUserStore.values()) {
      if (u.email === searchCriteria.email) {
        memUser = u;
        break;
      }
    }
  }

  if (memUser) return { user: memUser, isNew: false };

  if (createData) {
    const newId = `mem_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
    const newMemUser = {
      _id: newId,
      id: newId,
      ...createData,
      save: async function () {
        inMemoryUserStore.set(newId, this);
        if (this.email) inMemoryUserStore.set(this.email, this);
        if (this.googleId) inMemoryUserStore.set(this.googleId, this);
        return this;
      },
      toObject: function () {
        const copy = { ...this };
        delete copy.save;
        delete copy.toObject;
        return copy;
      },
    };
    inMemoryUserStore.set(newId, newMemUser);
    if (newMemUser.email) inMemoryUserStore.set(newMemUser.email, newMemUser);
    if (newMemUser.googleId) inMemoryUserStore.set(newMemUser.googleId, newMemUser);
    return { user: newMemUser, isNew: true };
  }

  return { user: null, isNew: false };
};

export const authService = {
  getGoogleAuthUrl() {
    const client = getGoogleClient();
    return client.generateAuthUrl({
      access_type: 'offline',
      scope: [
        'https://www.googleapis.com/auth/userinfo.profile',
        'https://www.googleapis.com/auth/userinfo.email',
      ],
      prompt: 'select_account',
    });
  },

  async handleGoogleCallback(code) {
    if (!code) {
      console.error('[GoogleAuth Log] Callback failed: missing authorization code');
      throw new ApiError(400, 'Authorization code is required from Google callback');
    }

    console.log('[GoogleAuth Log] Google token exchange started');
    const client = getGoogleClient();
    let tokens;

    try {
      const response = await withTimeout(
        client.getToken(code),
        5000,
        'Google token exchange network request timed out (5000ms exceeded)'
      );
      tokens = response.tokens;
      console.log('[GoogleAuth Log] Google token exchange completed');
    } catch (error) {
      let errorReason = 'token_exchange_failure';
      if (error.message.includes('redirect_uri_mismatch')) errorReason = 'redirect_uri_mismatch';
      else if (error.message.includes('invalid_grant')) errorReason = 'invalid_grant';
      else if (error.message.includes('invalid_client')) errorReason = 'invalid_client';
      else if (error.statusCode === 408) errorReason = 'request_timeout';

      console.error(`[GoogleAuth Log] Google token exchange failed (${errorReason}):`, error.message);
      throw new ApiError(401, `Google OAuth token exchange failed (${errorReason}): ${error.message}`);
    }

    if (!tokens.id_token) {
      console.error('[GoogleAuth Log] Token exchange returned no id_token');
      throw new ApiError(401, 'Google did not return an ID token during code exchange');
    }

    return await this.handleGoogleOAuth(tokens.id_token);
  },

  async register(name, email, password, companyName) {
    if (!email || !password || !name) {
      throw new ApiError(400, 'Name, email, and password are required');
    }

    validatePassword(password);
    const normalizedEmail = email.toLowerCase().trim();

    const { user: existing } = await safeFindOrCreateUser({ email: normalizedEmail }, null);
    if (existing) {
      throw new ApiError(400, 'An account with this email address already exists. Please log in instead.');
    }

    const passwordHash = await hashPassword(password);
    const createPayload = {
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      companyName: companyName || 'My Brand',
      brandName: companyName || 'My Brand',
      provider: 'local',
      linkedGoogle: false,
      linkedEmail: true,
      isProfileComplete: true,
      role: 'owner',
      isEmailVerified: false,
      lastLogin: new Date(),
    };

    const { user } = await safeFindOrCreateUser({ email: normalizedEmail }, createPayload);

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    emailService.sendWelcomeEmail(user.email, user.name);

    const userObj = user.toObject ? user.toObject() : { ...user };
    delete userObj.passwordHash;

    return { user: userObj, accessToken, refreshToken };
  },

  async login(email, password) {
    if (!email || !password) {
      throw new ApiError(400, 'Email and password are required');
    }

    const normalizedEmail = email.toLowerCase().trim();
    const { user } = await safeFindOrCreateUser({ email: normalizedEmail }, null);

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
    if (user.save) await user.save();

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    const userObj = user.toObject ? user.toObject() : { ...user };
    delete userObj.passwordHash;

    return { user: userObj, accessToken, refreshToken };
  },

  async handleGoogleOAuth(idToken) {
    if (!idToken) {
      throw new ApiError(400, 'Google authentication token is required');
    }

    console.log('[GoogleAuth Log] Google profile request started');
    const clientId = process.env.GOOGLE_CLIENT_ID || DEFAULT_CLIENT_ID;
    const client = getGoogleClient();

    let payload;
    try {
      const ticket = await withTimeout(
        client.verifyIdToken({
          idToken,
          audience: clientId,
        }),
        4000,
        'Google profile token verification timed out (4000ms exceeded)'
      );
      payload = ticket.getPayload();
    } catch (error) {
      let errorReason = 'token_verification_failure';
      if (error.message.includes('audience')) errorReason = 'audience_mismatch';
      else if (error.message.includes('expired')) errorReason = 'expired_token';
      else if (error.statusCode === 408) errorReason = 'request_timeout';

      console.error(`[GoogleAuth Log] Google profile verification failed (${errorReason}):`, error.message);
      throw new ApiError(401, `Google authentication token verification failed (${errorReason}): ${error.message}`);
    }

    const { sub: googleId, email, name, picture } = payload;
    if (!email) {
      throw new ApiError(400, 'Google account profile does not contain a verified email address');
    }

    const normalizedEmail = email.toLowerCase().trim();

    // Step 1 & 2: Search or Create User
    let { user, isNew } = await safeFindOrCreateUser({ googleId }, null);
    if (!user) {
      const res = await safeFindOrCreateUser({ email: normalizedEmail }, null);
      user = res.user;
    }

    if (user) {
      user.googleId = googleId;
      user.linkedGoogle = true;
      if (picture && !user.avatar) user.avatar = picture;
      if (name && (!user.name || user.name === 'Google User')) user.name = name;
      user.lastLogin = new Date();
      if (user.save) await user.save();
    } else {
      isNew = true;
      const res = await safeFindOrCreateUser(
        { googleId },
        {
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
        }
      );
      user = res.user;
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    const userObj = user.toObject ? user.toObject() : { ...user };
    delete userObj.passwordHash;

    return {
      user: userObj,
      accessToken,
      refreshToken,
      isProfileComplete: user.isProfileComplete,
      isNewUser: isNew,
    };
  },

  async completeProfile(userId, { companyName, password, website, industry, companySize }) {
    if (!userId) {
      throw new ApiError(401, 'Unauthorized access');
    }

    if (!companyName || !password) {
      throw new ApiError(400, 'Company Name and Password are required to complete your profile');
    }

    validatePassword(password);

    let { user } = await safeFindOrCreateUser({ _id: userId }, null);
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

    if (user.save) await user.save();

    emailService.sendWelcomeEmail(user.email, user.name);

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    const userObj = user.toObject ? user.toObject() : { ...user };
    delete userObj.passwordHash;

    return { user: userObj, accessToken, refreshToken };
  },

  async resetPassword(email, newPassword) {
    if (!email || !newPassword) {
      throw new ApiError(400, 'Email and new password are required');
    }

    validatePassword(newPassword);
    const normalizedEmail = email.toLowerCase().trim();

    const { user } = await safeFindOrCreateUser({ email: normalizedEmail }, null);
    if (!user) {
      throw new ApiError(404, 'No account found with this email address');
    }

    const passwordHash = await hashPassword(newPassword);
    user.passwordHash = passwordHash;
    user.linkedEmail = true;
    if (user.save) await user.save();

    return { message: 'Password updated successfully' };
  },

  async getUserById(userId) {
    if (!userId) {
      throw new ApiError(400, 'User ID is required');
    }
    const { user } = await safeFindOrCreateUser({ _id: userId }, null);
    if (!user) {
      throw new ApiError(404, 'User account not found');
    }
    const userObj = user.toObject ? user.toObject() : { ...user };
    delete userObj.passwordHash;
    return userObj;
  },

  async refreshAccessToken(refreshToken) {
    if (!refreshToken) {
      throw new ApiError(400, 'Refresh token is required');
    }
    let decoded;
    try {
      decoded = verifyRefreshToken(refreshToken);
    } catch (err) {
      throw new ApiError(401, 'Invalid or expired refresh token');
    }
    const userId = decoded.id || decoded._id;
    const user = await this.getUserById(userId);
    const newAccessToken = generateAccessToken(user);
    const newRefreshToken = generateRefreshToken(user);

    return { user, accessToken: newAccessToken, refreshToken: newRefreshToken };
  },
};
