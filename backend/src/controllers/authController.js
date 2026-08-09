import { authService } from '../services/authService.js';
import { ApiResponse, ApiError } from '../utils/apiError.js';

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

export const initiateGoogleAuth = async (req, res, next) => {
  try {
    const authUrl = authService.getGoogleAuthUrl();
    if (req.query.json === 'true') {
      return res.status(200).json(new ApiResponse(200, { url: authUrl }, 'Google auth URL generated'));
    }
    res.redirect(authUrl);
  } catch (error) {
    next(error);
  }
};

export const googleCallback = async (req, res, next) => {
  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
  try {
    const { code, error } = req.query;
    if (error) {
      console.error('[GoogleCallback Error]', error);
      return res.redirect(`${frontendUrl}/login?error=${encodeURIComponent(error)}`);
    }

    if (!code) {
      return res.redirect(`${frontendUrl}/login?error=missing_code`);
    }

    const result = await authService.handleGoogleCallback(code);
    const userJson = encodeURIComponent(JSON.stringify(result.user));
    const token = result.accessToken;

    res.redirect(`${frontendUrl}/login?token=${token}&user=${userJson}`);
  } catch (error) {
    console.error('[GoogleCallback Exception]', error.message);
    res.redirect(`${frontendUrl}/login?error=${encodeURIComponent(error.message || 'google_auth_failed')}`);
  }
};

export const googleAuth = async (req, res, next) => {
  try {
    const { code, idToken, token, credential } = req.body;
    let result;
    if (code) {
      result = await authService.handleGoogleCallback(code);
    } else {
      const payloadToken = idToken || token || credential;
      result = await authService.handleGoogleOAuth(payloadToken);
    }
    res.status(200).json(new ApiResponse(200, result, 'Google authentication successful'));
  } catch (error) {
    next(error);
  }
};

export const completeProfile = async (req, res, next) => {
  try {
    const { companyName, password, website, industry, companySize } = req.body;
    const userId = req.user ? (req.user._id ? req.user._id.toString() : req.user.id) : null;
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
    const userId = req.user ? (req.user._id ? req.user._id.toString() : req.user.id) : null;
    if (!userId) {
      throw new ApiError(401, 'Unauthorized user session');
    }
    const user = await authService.getUserById(userId);
    res.status(200).json(new ApiResponse(200, user, 'Current user profile fetched successfully'));
  } catch (error) {
    next(error);
  }
};

export const refreshTokenController = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    const token = refreshToken || req.headers['x-refresh-token'];
    const result = await authService.refreshAccessToken(token);
    res.status(200).json(new ApiResponse(200, result, 'Access token refreshed successfully'));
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
