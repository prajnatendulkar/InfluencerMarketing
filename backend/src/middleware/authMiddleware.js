import { verifyAccessToken } from '../utils/jwt.util.js';
import { ApiError } from '../utils/apiError.js';

export const verifyJWT = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || req.headers.Authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new ApiError(401, 'Unauthorized access. Authentication token missing.');
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyAccessToken(token);
    req.user = decoded;
    next();
  } catch (error) {
    next(new ApiError(401, error.message || 'Invalid or expired access token'));
  }
};
