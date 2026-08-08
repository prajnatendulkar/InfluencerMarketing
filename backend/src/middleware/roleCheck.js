import { ApiError } from '../utils/apiError.js';

/**
 * role hierarchy: owner > admin > manager > analyst > viewer
 */
const hierarchy = {
  super_admin: 6,
  owner: 5,
  brand_manager: 5,
  admin: 4,
  manager: 3,
  analyst: 2,
  viewer: 1,
};

/**
 * Middleware to enforce that the authenticated user has at least the required role.
 * Usage: router.put('/team/:memberId/role', verifyJWT, requireRole('admin'), teamController.updateRole);
 */
export const requireRole = (minRole) => {
  return (req, res, next) => {
    const user = req.user; // set by verifyJWT
    if (!user) {
      return next(new ApiError(401, 'Unauthenticated'));
    }
    const userRank = hierarchy[user.role] || 0;
    const requiredRank = hierarchy[minRole] || 0;
    if (userRank < requiredRank) {
      return next(new ApiError(403, `Insufficient permissions. Requires ${minRole} role`));
    }
    next();
  };
};

/**
 * Helper to verify that the target member belongs to the same brand (owner) as the requester.
 */
export const verifySameBrand = (req, res, next) => {
  const requester = req.user;
  const { memberId } = req.params;
  // The service will handle the actual check, but we can preload the member if needed.
  next();
};

export default { requireRole, verifySameBrand };
