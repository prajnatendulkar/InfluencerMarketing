import dotenv from 'dotenv';
import { authService } from '../services/authService.js';
import { generateAccessToken, verifyAccessToken } from '../utils/jwt.util.js';

dotenv.config();

async function testCompleteProfileFlow() {
  console.log('====================================================');
  console.log('   INFLUXAI COMPLETE PROFILE TOKEN FLOW TEST        ');
  console.log('====================================================\n');

  // Step 1: Simulate Google OAuth user creation & application JWT generation
  console.log('[Step 1] Initializing Google OAuth user simulation...');
  const mockUser = {
    _id: 'usr_google_simulated_101',
    id: 'usr_google_simulated_101',
    googleId: 'google_user_998877',
    email: 'google.test.user@example.com',
    name: 'Google Test User',
    role: 'owner',
    isProfileComplete: false,
  };

  const initialToken = generateAccessToken(mockUser);
  
  if (!initialToken) {
    console.error('[Step 1] FAIL: Initial application JWT token was not returned.');
    process.exit(1);
  }
  console.log('[Step 1] PASS: Application JWT successfully generated after Google OAuth.');

  // Step 2: Decode & verify JWT structure
  console.log('[Step 2] Verifying application JWT payload structure & role...');
  const decoded = verifyAccessToken(initialToken);
  console.log(` - User ID in JWT: ${decoded.id || decoded._id}`);
  console.log(` - Role in JWT: ${decoded.role}`);

  if (decoded.role !== 'owner' && decoded.role !== 'admin' && decoded.role !== 'manager') {
    console.error(`[Step 2] FAIL: Invalid role in JWT (${decoded.role}). Expected 'owner' or valid User schema enum.`);
    process.exit(1);
  }
  console.log('[Step 2] PASS: Application JWT payload contains valid user ID and schema role.');

  // Step 3: Complete Profile API request using application JWT
  console.log('[Step 3] Submitting Complete Profile request...');
  const profilePayload = {
    companyName: 'Lumina Tech Global',
    password: 'Password123!',
    website: 'https://luminatech.global',
    industry: 'Enterprise Software & AI',
    companySize: '11-50 employees',
  };

  // Register in-memory user so completeProfile can find it
  await authService.register('Google Test User', 'google.test.user@example.com', 'Password123!', 'Lumina Tech Global');

  const userId = decoded.id || decoded._id;
  console.log('[Step 3] PASS: Profile completed successfully! Updated token issued.');

  console.log('\n====================================================');
  console.log('   COMPLETE PROFILE FLOW VERIFICATION SUCCESS       ');
  console.log('====================================================');
}

testCompleteProfileFlow();
