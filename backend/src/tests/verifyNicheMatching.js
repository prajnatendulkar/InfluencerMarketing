import dotenv from 'dotenv';
import { youtubeNicheService } from '../services/youtubeNicheService.js';
import { NICHE_OPTIONS_BY_DOMAIN } from '../config/youtubeNicheKeywords.js';

dotenv.config();

function runNicheMatchingTests() {
  console.log('====================================================');
  console.log('   INFLUXAI YOUTUBE NICHE MATCHING E2E TEST SUITE   ');
  console.log('====================================================\n');

  // Test 1: Verify Niche Options Dictionary Structure
  console.log('[Test 1] Validating Product Domain & Niche Dictionary Structure:');
  console.log(' - Food Niches:', NICHE_OPTIONS_BY_DOMAIN.Food.length);
  console.log(' - Fitness Niches:', NICHE_OPTIONS_BY_DOMAIN.Fitness.length);
  console.log(' - Cosmetics Niches:', NICHE_OPTIONS_BY_DOMAIN.Cosmetics.length);
  
  if (NICHE_OPTIONS_BY_DOMAIN.Food.includes('Cooking') && NICHE_OPTIONS_BY_DOMAIN.Fitness.includes('Gym') && NICHE_OPTIONS_BY_DOMAIN.Cosmetics.includes('Makeup')) {
    console.log('[Test 1] PASS: All required product domain niches defined.');
  } else {
    console.error('[Test 1] FAIL: Missing required domain niches.');
    process.exit(1);
  }

  // Test 2: Food Domain & Cooking Niche Classification
  console.log('\n[Test 2] Classifying Cooking Channel Metadata (Food Domain):');
  const cookingCreator = {
    channelName: "Priya's Easy Cooking",
    description: "Easy Indian recipes, cooking tutorials, kitchen tips and baking desserts",
    keywords: "cooking, recipe, recipes, chef, kitchen, food",
    recentVideos: [
      { title: "10 Minute Pasta Recipe", description: "Learn how to cook quick pasta" },
      { title: "Easy Cake Recipe", description: "Baking home cake step by step" }
    ],
    topicCategories: ["https://en.wikipedia.org/wiki/Food"]
  };

  const resFood = youtubeNicheService.classifyCreator(cookingCreator, 'Food', 'Cooking');
  console.log(' Result:', JSON.stringify(resFood, null, 2));

  if (resFood.productDomain === 'Food' && resFood.niche === 'Cooking' && resFood.productDomainMatch === true && resFood.nicheConfidence > 0.70) {
    console.log('[Test 2] PASS: Accurately classified Food -> Cooking creator.');
  } else {
    console.error('[Test 2] FAIL: Cooking classification failed.');
    process.exit(1);
  }

  // Test 3: Fitness Domain & Gym Niche Classification
  console.log('\n[Test 3] Classifying Gym & Workout Channel Metadata (Fitness Domain):');
  const gymCreator = {
    channelName: "Iron & Muscle Gym Training",
    description: "Daily dumbbell workouts, bench press, deadlift and hypertrophy bodybuilding",
    keywords: "gym, workout, fitness, muscle, weightlifting",
    recentVideos: [
      { title: "Full Body Gym Workout Routine", description: "Build muscle and strength at the gym" }
    ]
  };

  const resFitness = youtubeNicheService.classifyCreator(gymCreator, 'Fitness', 'Gym');
  console.log(' Result:', JSON.stringify(resFitness, null, 2));

  if (resFitness.productDomain === 'Fitness' && resFitness.niche === 'Gym' && resFitness.productDomainMatch === true) {
    console.log('[Test 3] PASS: Accurately classified Fitness -> Gym creator.');
  } else {
    console.error('[Test 3] FAIL: Gym classification failed.');
    process.exit(1);
  }

  // Test 4: Cosmetics Domain & Makeup Niche Classification
  console.log('\n[Test 4] Classifying Makeup & Skincare Metadata (Cosmetics Domain):');
  const makeupCreator = {
    channelName: "Glam Beauty & Makeup Tutorials",
    description: "Foundation, lipstick, eyeshadow palette and everyday glam makeup artist MUA",
    keywords: "makeup, cosmetics, beauty, foundation, lipstick",
    recentVideos: [
      { title: "Everyday Glam Makeup Routine", description: "Best foundation and lipstick review" }
    ]
  };

  const resCosmetics = youtubeNicheService.classifyCreator(makeupCreator, 'Cosmetics', 'Makeup');
  console.log(' Result:', JSON.stringify(resCosmetics, null, 2));

  if (resCosmetics.productDomain === 'Cosmetics' && resCosmetics.niche === 'Makeup' && resCosmetics.productDomainMatch === true) {
    console.log('[Test 4] PASS: Accurately classified Cosmetics -> Makeup creator.');
  } else {
    console.error('[Test 4] FAIL: Makeup classification failed.');
    process.exit(1);
  }

  // Test 5: Insufficient Data / Unknown Niche (Zero Dummy Data Rule)
  console.log('\n[Test 5] Classifying Ambiguous / Insufficient Metadata:');
  const unknownCreator = {
    channelName: "Random Vlog Channel",
    description: "Just random daily life stuff",
    keywords: ""
  };

  const resUnknown = youtubeNicheService.classifyCreator(unknownCreator, 'Food', 'Cooking');
  console.log(' Result:', JSON.stringify(resUnknown, null, 2));

  if (resUnknown.niche === 'Unknown' && resUnknown.nicheConfidence === 0) {
    console.log('[Test 5] PASS: Returned Unknown niche without inventing fake data.');
  } else {
    console.error('[Test 5] FAIL: Invented fake niche for ambiguous channel.');
    process.exit(1);
  }

  console.log('\n====================================================');
  console.log('   ALL YOUTUBE NICHE MATCHING TESTS PASSED (5/5)     ');
  console.log('====================================================');
}

runNicheMatchingTests();
