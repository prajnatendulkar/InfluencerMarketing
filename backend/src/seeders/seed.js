import dotenv from 'dotenv';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';
import { Influencer } from '../models/Influencer.js';
import { Campaign } from '../models/Campaign.js';
import { hashPassword } from '../utils/jwt.util.js';

dotenv.config();

const seedData = async () => {
  try {
    await connectDB();

    console.log('[Seeder] Clearing existing database collections...');
    await User.deleteMany({});
    await Influencer.deleteMany({});
    await Campaign.deleteMany({});

    console.log('[Seeder] Seeding default users...');
    const adminPassword = await hashPassword('password123');
    const user = await User.create({
      name: 'Alex Rivera',
      email: 'alex.rivera@lumina.io',
      passwordHash: adminPassword,
      role: 'super_admin',
      brandName: 'Lumina Tech',
    });

    console.log('[Seeder] Seeding default influencers...');
    await Influencer.create([
      {
        name: 'Elena Rostova',
        handle: '@elena.tech',
        avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=256',
        platform: 'Instagram',
        niche: 'Tech & Lifestyle',
        followers: '850K',
        followersCount: 850000,
        engagementRate: '4.8%',
        matchScore: 98,
        location: 'San Francisco, CA',
        verified: true,
        estimatedCpe: '$0.12',
        authenticityScore: '99.2%',
      },
      {
        name: 'Marcus Chen',
        handle: '@marcus_ai',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=256',
        platform: 'YouTube',
        niche: 'AI & Engineering',
        followers: '1.2M',
        followersCount: 1200000,
        engagementRate: '6.2%',
        matchScore: 95,
        location: 'Austin, TX',
        verified: true,
        estimatedCpe: '$0.08',
        authenticityScore: '97.8%',
      },
    ]);

    console.log('[Seeder] Database seeding completed cleanly!');
    process.exit(0);
  } catch (error) {
    console.error('[Seeder] Error seeding database:', error);
    process.exit(1);
  }
};

seedData();
