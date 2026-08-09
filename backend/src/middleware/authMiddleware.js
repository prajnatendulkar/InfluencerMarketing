import { verifyAccessToken } from '../utils/jwt.util.js';
import { ApiError } from '../utils/apiError.js';
import { authService } from '../services/authService.js';
import { User } from '../models/User.js';

export const verifyJWT = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || req.headers.Authorization;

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

    // Retrieve user via authService (supports both MongoDB & fallback store)
    let user;
    try {
      user = await authService.getUserById(userId);
    } catch (err) {
      try {
        user = await User.findById(userId).select('-passwordHash');
      } catch (e) {}
    }

    if (!user) {
      throw new ApiError(401, 'Authenticated user account no longer exists.');
    }

    req.user = user;
    next();
  } catch (error) {
    if (error instanceof ApiError) return next(error);
    next(new ApiError(401, error.message || 'Invalid or expired access token'));
  }
};

export const verifyAdmin = (req, res, next) => {
  if (!req.user) {
    return next(new ApiError(401, 'Unauthorized access. Authentication required.'));
  }

  const role = (req.user.role || '').toLowerCase();
  const isAdmin = role === 'admin' || role === 'owner' || role === 'brand_manager';

  if (!isAdmin) {
    return next(new ApiError(403, 'Forbidden access. Admin permissions required.'));
  }

  next();
};
