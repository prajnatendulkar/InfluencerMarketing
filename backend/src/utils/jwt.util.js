import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

export const generateAccessToken = (user) => {
  const userId = user._id ? user._id.toString() : user.id;
  const brandId = user.brandId ? user.brandId.toString() : userId;
  return jwt.sign(
    {
      id: userId,
      _id: userId,
      brandId: brandId,
      name: user.name,
      email: user.email,
      role: user.role || 'owner',
    },
    process.env.JWT_SECRET || 'super_secret_lumina_jwt_access_token_key_2026',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

export const generateRefreshToken = (user) => {
  const userId = user._id ? user._id.toString() : user.id;
  return jwt.sign(
    { id: userId, _id: userId },
    process.env.REFRESH_TOKEN_SECRET || 'super_secret_lumina_refresh_token_key_2026',
    { expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || '30d' }
  );
};

export const verifyAccessToken = (token) => {
  return jwt.verify(token, process.env.JWT_SECRET || 'super_secret_lumina_jwt_access_token_key_2026');
};

export const verifyRefreshToken = (token) => {
  return jwt.verify(token, process.env.REFRESH_TOKEN_SECRET || 'super_secret_lumina_refresh_token_key_2026');
};

export const hashPassword = async (password) => {
  const salt = await bcrypt.genSalt(10);
  return await bcrypt.hash(password, salt);
};

export const comparePassword = async (password, hashedPassword) => {
  return await bcrypt.compare(password, hashedPassword);
};
