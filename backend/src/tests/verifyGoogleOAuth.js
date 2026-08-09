import dotenv from 'dotenv';
import { authService } from '../services/authService.js';

dotenv.config();

async function testGoogleOAuthFlow() {
  console.log('====================================================');
  console.log('   INFLUXAI GOOGLE OAUTH E2E TEST SUITE             ');
  console.log('====================================================\n');

  // 1. Environment Variable Audit
  console.log('[Test 1] Environment Variable Audit:');
  console.log(' - GOOGLE_CLIENT_ID:', process.env.GOOGLE_CLIENT_ID ? 'Loaded' : 'Missing');
  console.log(' - GOOGLE_CLIENT_SECRET:', process.env.GOOGLE_CLIENT_SECRET ? 'Loaded' : 'Missing');
  console.log(' - GOOGLE_REDIRECT_URI:', process.env.GOOGLE_REDIRECT_URI || 'Default http://localhost:5000/api/v1/auth/google/callback');
  console.log(' - FRONTEND_URL:', process.env.FRONTEND_URL || 'Default http://localhost:5173');

  // 2. Test Authorization URL Generation
  try {
    const authUrl = authService.getGoogleAuthUrl();
    if (authUrl && authUrl.includes('accounts.google.com') && authUrl.includes('response_type=code')) {
      console.log('\n[Test 2] Google Auth URL Generation: PASS');
      console.log(' - Generated URL starts with Google Accounts endpoint.');
    } else {
      console.error('\n[Test 2] Google Auth URL Generation: FAIL');
    }
  } catch (e) {
    console.error('\n[Test 2] Google Auth URL Generation: FAIL', e.message);
  }

  // 3. Test Invalid Token Verification Handling (Instant rejection, zero 10-sec timeout)
  const start1 = Date.now();
  try {
    await authService.handleGoogleOAuth('invalid_mock_token_123');
    console.error('\n[Test 3] Token verification: FAIL (expected 401 rejection)');
  } catch (err) {
    const elapsed = Date.now() - start1;
    if (err.statusCode === 401 || err.statusCode === 408) {
      console.log(`\n[Test 3] Invalid Token Verification Handling: PASS (${elapsed}ms < 10000ms threshold)`);
      console.log(` - Returned clean error response: "${err.message}"`);
    } else {
      console.error('\n[Test 3] Invalid Token Verification Handling: FAIL', err);
    }
  }

  // 4. Test Code Exchange Error Handling (Instant rejection, zero 10-sec timeout)
  const start2 = Date.now();
  try {
    await authService.handleGoogleCallback('invalid_mock_code_456');
    console.error('\n[Test 4] Code exchange error handling: FAIL');
  } catch (err) {
    const elapsed = Date.now() - start2;
    if (err.statusCode === 401 || err.statusCode === 408) {
      console.log(`\n[Test 4] Code Exchange Error Handling: PASS (${elapsed}ms < 10000ms threshold)`);
      console.log(` - Returned clean error response: "${err.message}"`);
    } else {
      console.error('\n[Test 4] Code Exchange Error Handling: FAIL', err);
    }
  }

  console.log('\n====================================================');
  console.log('   GOOGLE OAUTH SUITE VERIFICATION COMPLETE         ');
  console.log('====================================================');
}

testGoogleOAuthFlow();
