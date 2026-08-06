import { authService } from '../services/authService.js';
import { ApiResponse } from '../utils/apiError.js';

export const register = async (req, res, next) => {
  try {
    const { name, email, password, companyName, brandName } = req.body;
    const result = await authService.register(name, email, password, companyName || brandName);
    res.status(201).json(new ApiResponse(201, result, 'User registered successfully'));
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const result = await authService.login(email, password);
    res.status(200).json(new ApiResponse(200, result, 'User logged in successfully'));
  } catch (error) {
    next(error);
  }
};

export const googleAuth = async (req, res, next) => {
  try {
    const idToken = req.body.idToken || req.body.token || req.body.credential;
    const result = await authService.handleGoogleOAuth(idToken);
    res.status(200).json(new ApiResponse(200, result, 'Google authentication successful'));
  } catch (error) {
    next(error);
  }
};

export const completeProfile = async (req, res, next) => {
  try {
    const { companyName, password, website, industry, companySize } = req.body;
    const userId = req.user.id;
    const result = await authService.completeProfile(userId, {
      companyName,
      password,
      website,
      industry,
      companySize,
    });
    res.status(200).json(new ApiResponse(200, result, 'Brand profile completed successfully'));
  } catch (error) {
    next(error);
  }
};

export const getCurrentUser = async (req, res, next) => {
  try {
    const user = await authService.getUserById(req.user.id);
    res.status(200).json(new ApiResponse(200, user, 'Current user profile fetched successfully'));
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    const { email, password, newPassword } = req.body;
    const result = await authService.resetPassword(email, newPassword || password);
    res.status(200).json(new ApiResponse(200, result, 'Password reset successfully'));
  } catch (error) {
    next(error);
  }
};

export const logoutUser = async (req, res, next) => {
  try {
    res.status(200).json(new ApiResponse(200, null, 'User logged out successfully'));
  } catch (error) {
    next(error);
  }
};
