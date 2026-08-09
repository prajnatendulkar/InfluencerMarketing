import { verifyAccessToken } from '../utils/jwt.util.js';
import { ApiError } from '../utils/apiError.js';
import { authService } from '../services/authService.js';
import { User } from '../models/User.js';

export const verifyJWT = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || req.headers.Authorization;
    console.log(`[Auth Dev Log] Backend received Authorization header: ${authHeader ? 'YES' : 'NO'}`);

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new ApiError(401, 'Unauthorized access. Authentication token missing.');
    }

    const token = authHeader.split(' ')[1];
    if (!token || token === 'undefined' || token === 'null') {
      throw new ApiError(401, 'Unauthorized access. Authentication token missing.');
    }

    const decoded = verifyAccessToken(token);

    const userId = decoded._id || decoded.id;
    if (!userId) {
      throw new ApiError(401, 'Invalid authentication token structure.');
    }

    // Retrieve user via authService (supports both MongoDB & fallback in-memory store)
    let user;
    try {
      user = await authService.getUserById(userId);
    } catch (err) {
      // Fallback direct DB check
      try {
        user = await User.findById(userId).select('-passwordHash');
      } catch (e) {}
    }

    if (!user) {
      console.log('[Auth Dev Log] JWT validation successful: NO (User account not found)');
      throw new ApiError(401, 'Authenticated user account no longer exists.');
    }

    console.log('[Auth Dev Log] JWT validation successful: YES');
    req.user = user;
    next();
  } catch (error) {
    if (error instanceof ApiError) return next(error);
    next(new ApiError(401, error.message || 'Invalid or expired access token'));
  }
};
