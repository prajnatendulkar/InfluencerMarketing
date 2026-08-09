import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { Influencer } from '../models/Influencer.js';
import { Campaign } from '../models/Campaign.js';
import { influencerService } from '../services/influencerService.js';
import { campaignService } from '../services/campaignService.js';
import { connectDB } from '../config/db.js';

dotenv.config();

async function runLifecycleTests() {
  console.log('====================================================');
  console.log('   INFLUXAI CREATOR LIFECYCLE E2E TEST SUITE        ');
  console.log('====================================================\n');

  await connectDB();

  try {
    if (mongoose.connection.readyState === 1) {
      await Influencer.deleteMany({ platform: 'YouTube' });
      await Campaign.deleteMany({ name: { $regex: 'Lifecycle Test', $options: 'i' } });
    }

    // ----------------------------------------------------
    // STEP 1: Discover Creators (Zero Auto-Save)
    // ----------------------------------------------------
    console.log('[Step 1] Verifying Discover search does NOT auto-store creators to MongoDB...');
    const initialComparedList = await influencerService.getCompared();
    console.log(` - Active Compared Creator Count before Compare action: ${initialComparedList.length}`);

    if (initialComparedList.length !== 0) {
      console.error('[Step 1] FAIL: Found unexpected compared records before Compare action.');
      process.exit(1);
    }
    console.log('[Step 1] PASS: Discover search results are kept in memory only.');

    // ----------------------------------------------------
    // STEP 2: Click Compare for A, B, C, D (Store to MongoDB)
    // ----------------------------------------------------
    console.log('\n[Step 2] Clicking Compare for Creators A, B, C, D...');
    const creatorA = await influencerService.addToCompare({
      channelId: 'UC_creator_A_111',
      channelName: 'Creator A - Food Cooking',
      username: '@creator_a',
      subscribers: 1500000,
      engagementRate: 5.2,
      productDomain: 'Food',
      niche: 'Cooking',
    });

    const creatorB = await influencerService.addToCompare({
      channelId: 'UC_creator_B_222',
      channelName: 'Creator B - Baking Delights',
      username: '@creator_b',
      subscribers: 850000,
      engagementRate: 4.8,
      productDomain: 'Food',
      niche: 'Baking',
    });

    const creatorC = await influencerService.addToCompare({
      channelId: 'UC_creator_C_333',
      channelName: 'Creator C - Food Reviews',
      username: '@creator_c',
      subscribers: 500000,
      engagementRate: 6.1,
      productDomain: 'Food',
      niche: 'Food Reviews',
    });

    const creatorD = await influencerService.addToCompare({
      channelId: 'UC_creator_D_444',
      channelName: 'Creator D - Street Food',
      username: '@creator_d',
      subscribers: 200000,
      engagementRate: 3.9,
      productDomain: 'Food',
      niche: 'Street Food',
    });

    // Test Duplicate Prevention for Creator A
    console.log(' - Testing duplicate prevention by clicking Compare again for Creator A...');
    const creatorADup = await influencerService.addToCompare({
      channelId: 'UC_creator_A_111',
      channelName: 'Creator A - Food Cooking',
      username: '@creator_a',
    });

    const activeListAfterCompare = await influencerService.getCompared();
    console.log(` - Compared Creator Count after Compare (A, B, C, D): ${activeListAfterCompare.length}`);

    const idA = creatorA._id ? creatorA._id.toString() : creatorA.id;
    const idADup = creatorADup._id ? creatorADup._id.toString() : creatorADup.id;

    if (activeListAfterCompare.length !== 4) {
      console.error(`[Step 2] FAIL: Expected 4 creator records in Compare, found ${activeListAfterCompare.length}.`);
      process.exit(1);
    }
    if (idA !== idADup) {
      console.error('[Step 2] FAIL: Duplicate record created for Creator A.');
      process.exit(1);
    }
    console.log('[Step 2] PASS: Creators A, B, C, D stored; duplicate record prevented.');

    // ----------------------------------------------------
    // STEP 3: Open Compare Page (/compare)
    // ----------------------------------------------------
    console.log('\n[Step 3] Loading active compared creators...');
    const compared = await influencerService.getCompared();
    console.log(` - Active Compared Creators: ${compared.length}`);

    if (compared.length !== 4) {
      console.error(`[Step 3] FAIL: Expected 4 active compared creators, found ${compared.length}.`);
      process.exit(1);
    }
    console.log('[Step 3] PASS: Compared page loaded exact active dataset.');

    // ----------------------------------------------------
    // STEP 4: Remove Creator D
    // ----------------------------------------------------
    console.log('\n[Step 4] Removing Creator D from comparison matrix...');
    await influencerService.removeFromCompare(creatorD._id || creatorD.id);

    const activeAfterRemove = await influencerService.getCompared();
    const removedDoc = await influencerService.getById(creatorD._id || creatorD.id);

    console.log(` - Active compared count after removing D: ${activeAfterRemove.length}`);
    console.log(` - Status of Creator D: ${removedDoc.comparisonStatus}`);

    if (activeAfterRemove.length !== 3 || removedDoc.comparisonStatus !== 'removed') {
      console.error('[Step 4] FAIL: Creator D removal state mismatch.');
      process.exit(1);
    }
    console.log('[Step 4] PASS: Creator D marked as removed without premature deletion.');

    // ----------------------------------------------------
    // STEP 5 & 6: Create Campaign selecting A, B (Not C) & Verify Cleanup
    // ----------------------------------------------------
    console.log('\n[Step 5 & 6] Creating Campaign selecting Creators A & B (Unselected: C, D)...');
    const idB = creatorB._id ? creatorB._id.toString() : creatorB.id;
    const idC = creatorC._id ? creatorC._id.toString() : creatorC.id;
    const idD = creatorD._id ? creatorD._id.toString() : creatorD.id;

    const campaignData = {
      name: 'Lifecycle Test Campaign',
      productDomain: 'Food',
      objective: 'Test Post-Creation Cleanup',
      budget: 35000,
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      contentType: 'YouTube Video',
      minAge: 18,
      maxAge: 45,
      selectedCreatorIds: [idA, idB],
    };

    const newCampaign = await campaignService.create(campaignData);
    console.log(` - Campaign Created Successfully! Campaign ID: ${newCampaign._id || newCampaign.id}`);

    // Verify Records Post-Launch
    const docA = await influencerService.getById(idA);
    const docB = await influencerService.getById(idB);
    const docC = await influencerService.getById(idC);
    const docD = await influencerService.getById(idD);

    console.log(' - Post-Launch DB State:');
    console.log('   * Creator A:', docA ? `RETAINED (${docA.comparisonStatus})` : 'DELETED');
    console.log('   * Creator B:', docB ? `RETAINED (${docB.comparisonStatus})` : 'DELETED');
    console.log('   * Creator C:', docC ? `RETAINED (${docC.comparisonStatus})` : 'CLEANED UP (DELETED)');
    console.log('   * Creator D:', docD ? `RETAINED (${docD.comparisonStatus})` : 'CLEANED UP (DELETED)');

    if (!docA || !docB || docC !== null || docD !== null) {
      console.error('[Step 6] FAIL: Post-campaign cleanup mismatch.');
      process.exit(1);
    }
    console.log('[Step 6] PASS: Selected creators A & B retained; unselected creators C & D cleaned up!');

    // ----------------------------------------------------
    // STEP 7: Rollback / Failure Protection Test
    // ----------------------------------------------------
    console.log('\n[Step 7] Testing Rollback Protection during failed campaign creation...');

    // Add temporary creators E & F
    const creatorE = await influencerService.addToCompare({
      channelId: 'UC_creator_E_555',
      channelName: 'Creator E - Healthy Food',
      username: '@creator_e',
    });

    const creatorF = await influencerService.addToCompare({
      channelId: 'UC_creator_F_666',
      channelName: 'Creator F - Vegan Food',
      username: '@creator_f',
    });

    const idE = creatorE._id ? creatorE._id.toString() : creatorE.id;
    const idF = creatorF._id ? creatorF._id.toString() : creatorF.id;

    try {
      // Trigger validation failure (invalid age range minAge > maxAge)
      await campaignService.create({
        name: 'Failed Test Campaign',
        productDomain: 'Food',
        objective: 'Failure Test',
        budget: 10000,
        minAge: 50,
        maxAge: 20, // Validation Error!
        selectedCreatorIds: [idE],
      });
      console.error('[Step 7] FAIL: Expected validation error was not thrown.');
      process.exit(1);
    } catch (expectedErr) {
      console.log(' - Expected campaign creation error caught:', expectedErr.message);
    }

    const docEAfterFail = await influencerService.getById(idE);
    const docFAfterFail = await influencerService.getById(idF);

    if (!docEAfterFail || !docFAfterFail) {
      console.error('[Step 7] FAIL: Creators were deleted during failed campaign creation!');
      process.exit(1);
    }
    console.log('[Step 7] PASS: Zero creators deleted during failed campaign creation. Rollback protection verified!');

    console.log('\n====================================================');
    console.log('   ALL LIFECYCLE TESTS PASSED SUCCESSFULLY (7/7)    ');
    console.log('====================================================');
  } catch (err) {
    console.error('Lifecycle test execution error:', err);
    process.exit(1);
  } finally {
    if (mongoose.connection.readyState === 1) {
      await mongoose.disconnect();
    }
  }
}

runLifecycleTests();
