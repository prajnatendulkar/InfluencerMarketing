import { verifyAccessToken } from '../utils/jwt.util.js';
import { ApiError } from '../utils/apiError.js';
import { User } from '../models/User.js';

export const verifyJWT = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || req.headers.Authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new ApiError(401, 'Unauthorized access. Authentication token missing.');
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyAccessToken(token);

    const userId = decoded._id || decoded.id;
    if (!userId) {
      throw new ApiError(401, 'Invalid authentication token token structure.');
    }

    // Fetch user from DB to guarantee freshest user info & brandId association
    const user = await User.findById(userId).select('-passwordHash -resetPasswordToken -resetPasswordExpire');
    if (!user) {
      throw new ApiError(401, 'Authenticated user account no longer exists.');
    }

    // Auto-populate brandId if missing for owner/brand manager
    if (!user.brandId) {
      user.brandId = user._id;
      await user.save();
    }

    req.user = user;
    next();
  } catch (error) {
    next(new ApiError(401, error.message || 'Invalid or expired access token'));
  }
};

