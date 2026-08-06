import { ApiError } from './apiError.js';

export const validatePassword = (password) => {
  if (!password || typeof password !== 'string') {
    throw new ApiError(400, 'Password is required');
  }

  const minLength = password.length >= 8;
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password);

  if (!minLength) {
    throw new ApiError(400, 'Password must be at least 8 characters long');
  }
  if (!hasUppercase) {
    throw new ApiError(400, 'Password must contain at least one uppercase letter (A-Z)');
  }
  if (!hasLowercase) {
    throw new ApiError(400, 'Password must contain at least one lowercase letter (a-z)');
  }
  if (!hasNumber) {
    throw new ApiError(400, 'Password must contain at least one number (0-9)');
  }
  if (!hasSpecial) {
    throw new ApiError(400, 'Password must contain at least one special character (e.g. !@#$%^&*)');
  }

  return true;
};
