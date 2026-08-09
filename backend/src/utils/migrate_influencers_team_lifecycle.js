import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Influencer } from '../models/Influencer.js';
import { Campaign } from '../models/Campaign.js';
import { User } from '../models/User.js';

dotenv.config();

export async function migrateInfluencersTeamLifecycle() {
  console.log('=== STARTING INFLUENCER TEAM LIFECYCLE MIGRATION ===');

  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/influencer_marketing';
    if (mongoose.connection.readyState !== 1) {
      await mongoose.connect(mongoUri);
      console.log('Connected to MongoDB for migration');
    }

    try {
      await Influencer.collection.dropIndex('handle_1');
    } catch (e) {}
    try {
      await Influencer.collection.dropIndex('platform_1_channelId_1');
    } catch (e) {}

    // Step 1: Fetch all campaigns with selectedCreators
    const campaigns = await Campaign.find();
    console.log(`Found ${campaigns.length} campaigns in database`);

    const influencerTeamMap = new Map();

    for (const campaign of campaigns) {
      // Determine teamId for campaign owner
      let teamId = campaign.teamId;
      if (!teamId && campaign.user) {
        const owner = await User.findById(campaign.user);
        if (owner) {
          teamId = owner.brandId || owner._id;
        } else {
          teamId = campaign.user;
        }
        campaign.teamId = teamId;
        await campaign.save();
      }

      if (campaign.selectedCreators && campaign.selectedCreators.length > 0) {
        for (const creatorId of campaign.selectedCreators) {
          const idStr = creatorId.toString();
          if (!influencerTeamMap.has(idStr)) {
            influencerTeamMap.set(idStr, teamId);
          }
        }
      }
    }

    // Step 2: Inspect Influencer collection
    const influencers = await Influencer.find();
    console.log(`Found ${influencers.length} total influencers in database`);

    let updatedCount = 0;
    let deletedOrphanCount = 0;

    for (const inf of influencers) {
      const infId = inf._id.toString();

      if (influencerTeamMap.has(infId)) {
        // Referenced by a campaign: Assign teamId & set comparisonStatus = 'selected'
        inf.teamId = influencerTeamMap.get(infId);
        inf.comparisonStatus = 'selected';
        await inf.save();
        updatedCount++;
      } else {
        // Unreferenced by any campaign: Clean up orphan mock document according to lifecycle policy
        await Influencer.deleteOne({ _id: inf._id });
        deletedOrphanCount++;
      }
    }

    console.log(`✓ Migration Complete: Assigned teamId to ${updatedCount} campaign-linked influencers.`);
    console.log(`✓ Cleaned up ${deletedOrphanCount} unlinked baseline orphan influencers.`);
    console.log('=== MIGRATION COMPLETED SUCCESSFULLY ===');
    return { updatedCount, deletedOrphanCount };
  } catch (err) {
    console.error('Migration error:', err);
    throw err;
  }
}

// Run migration script directly if executed from CLI
if (process.argv[1]?.includes('migrate_influencers_team_lifecycle.js')) {
  migrateInfluencersTeamLifecycle().then(() => process.exit(0)).catch(() => process.exit(1));
}
