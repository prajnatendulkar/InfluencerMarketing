/**
 * YouTube Creator Niche & Product Domain Keyword Configuration
 * Maps Product Domains (Food, Fitness, Cosmetics) to specific sub-niches and weighted keyword triggers.
 */

export const YOUTUBE_NICHE_CONFIG = {
  Food: {
    domainName: 'Food',
    niches: {
      Cooking: [
        'cooking', 'cook', 'recipe', 'recipes', 'chef', 'kitchen', 'meal', 'culinary', 'dish',
        'dinner', 'lunch', 'breakfast', 'cuisine', 'gastronomy', 'home cooking', 'cooking tutorial',
        'pan', 'skillet', 'fry', 'grill', 'roast', 'stew', 'curry', 'pasta', 'soup'
      ],
      Baking: [
        'baking', 'bake', 'cake', 'cakes', 'bread', 'pastry', 'cookies', 'cookie', 'dessert',
        'desserts', 'dough', 'cupcake', 'pie', 'tarts', 'oven', 'baker', 'confectionery',
        'icing', 'frosting', 'sweet treats'
      ],
      'Food Reviews': [
        'food review', 'food reviewer', 'tasting', 'taste test', 'restaurant review', 'foodie',
        'trying food', 'food rating', 'food critique', 'muckbang', 'mukbang', 'food tour',
        'food challenge', 'eating show'
      ],
      Recipes: [
        'recipe', 'recipes', 'easy recipe', 'quick meal', 'ingredients', 'how to make',
        'step by step recipe', 'home recipe', 'secret recipe', 'cookbook', 'meal prep'
      ],
      Restaurants: [
        'restaurant', 'restaurants', 'diner', 'bistro', 'cafe', 'michelin', 'fine dining',
        'eatery', 'buffet', 'food truck', 'top 10 restaurants', 'best food spot'
      ],
      'Healthy Food': [
        'healthy food', 'clean eating', 'nutrition', 'healthy recipe', 'low carb', 'keto',
        'paleo', 'sugar free', 'organic', 'superfood', 'calorie counting', 'healthy meal'
      ],
      'Street Food': [
        'street food', 'night market', 'bazaar food', 'vendor food', 'asian street food',
        'indian street food', 'mexican street food', 'food stall', 'local eats'
      ],
      'Vegan Food': [
        'vegan', 'plant based', 'vegetarian', 'vegan recipe', 'dairy free', 'meatless',
        'cruelty free food', 'vegan cooking', 'vegan meal prep'
      ],
    },
  },

  Fitness: {
    domainName: 'Fitness',
    niches: {
      Gym: [
        'gym', 'workout', 'fitness', 'strength', 'muscle', 'weightlifting', 'bodybuilder',
        'bodybuilding', 'crossfit', 'hypertrophy', 'abs', 'chest workout', 'leg day',
        'dumbbells', 'barbell', 'bench press', 'deadlift', 'squat', 'gym motivation'
      ],
      Workout: [
        'workout', 'exercise', 'home workout', 'hiit', 'cardio', 'calisthenics', 'full body workout',
        'abs workout', 'fat burn workout', 'no equipment workout', 'daily routine'
      ],
      Yoga: [
        'yoga', 'yogi', 'asana', 'vinyasa', 'pranayama', 'stretching', 'flexibility', 'meditation',
        'mindfulness', 'pilates', 'yoga flow', 'morning yoga'
      ],
      Running: [
        'running', 'runner', 'marathon', 'jogging', '5k', '10k', 'sprint', 'trail running',
        'treadmill', 'running pace', 'pace', 'pace maker', 'running shoes'
      ],
      Sports: [
        'sports', 'athlete', 'athletic', 'basketball', 'football', 'soccer', 'tennis',
        'swimming', 'martial arts', 'boxing', 'mma', 'track and field'
      ],
      'Weight Loss': [
        'weight loss', 'fat loss', 'burn fat', 'calorie deficit', 'weight loss journey',
        'transform body', 'slimming', 'lose weight', 'diet plan'
      ],
      Nutrition: [
        'nutrition', 'diet', 'macronutrients', 'protein', 'carbs', 'fats', 'supplements',
        'creatine', 'whey protein', 'dietitian', 'nutritionist', 'meal plan'
      ],
      Bodybuilding: [
        'bodybuilding', 'bodybuilder', 'mr olympia', 'physique', 'muscle building',
        'biceps', 'triceps', 'lat spread', 'posing', 'shredded', 'gains'
      ],
    },
  },

  Cosmetics: {
    domainName: 'Cosmetics',
    niches: {
      Makeup: [
        'makeup', 'make up', 'foundation', 'lipstick', 'eyeshadow', 'beauty tutorial', 'palette',
        'contour', 'glam', 'makeup artist', 'mua', 'concealer', 'eyeliner', 'mascara',
        'glam makeup', 'everyday makeup', 'makeup review'
      ],
      Skincare: [
        'skincare', 'skin care', 'serum', 'moisturizer', 'sunscreen', 'acne', 'cleanser',
        'dermatologist', 'glowing skin', 'retinol', 'hyaluronic acid', 'exfoliant',
        'skin routine', 'k-beauty', 'glass skin'
      ],
      Beauty: [
        'beauty', 'beauty tips', 'cosmetics', 'aesthetic', 'glow up', 'beauty routine',
        'beauty hacks', 'beauty product', 'glowing', 'self care'
      ],
      Haircare: [
        'hair', 'haircare', 'hair care', 'hairstyle', 'haircut', 'shampoo', 'conditioner',
        'curly hair', 'straight hair', 'hair dye', 'hair transformation', 'hair salon',
        'scalp care', 'blowout'
      ],
      'Fashion & Beauty': [
        'fashion', 'outfit', 'style', 'lookbook', 'haul', 'clothing haul', 'wardrobe',
        'trend', 'streetwear', 'fashion tips', 'OOTD', 'dressing'
      ],
      'Nail Art': [
        'nails', 'nail art', 'nail tutorial', 'manicure', 'pedicure', 'acrylic nails',
        'gel nails', 'nail design', 'nail polish', 'nail salon'
      ],
      'Personal Care': [
        'personal care', 'hygiene', 'body wash', 'fragrance', 'perfume', 'cologne',
        'body lotion', 'grooming', 'self care routine'
      ],
    },
  },
};

/**
 * Get all available niches grouped by Product Domain
 */
export const NICHE_OPTIONS_BY_DOMAIN = {
  Food: [
    'Cooking',
    'Baking',
    'Food Reviews',
    'Recipes',
    'Restaurants',
    'Healthy Food',
    'Street Food',
    'Vegan Food',
    'All Niches',
  ],
  Fitness: [
    'Gym',
    'Workout',
    'Yoga',
    'Running',
    'Sports',
    'Weight Loss',
    'Nutrition',
    'Bodybuilding',
    'All Niches',
  ],
  Cosmetics: [
    'Makeup',
    'Skincare',
    'Beauty',
    'Haircare',
    'Fashion & Beauty',
    'Nail Art',
    'Personal Care',
    'All Niches',
  ],
  All: [
    'Cooking', 'Baking', 'Food Reviews', 'Recipes', 'Restaurants', 'Healthy Food', 'Street Food', 'Vegan Food',
    'Gym', 'Workout', 'Yoga', 'Running', 'Sports', 'Weight Loss', 'Nutrition', 'Bodybuilding',
    'Makeup', 'Skincare', 'Beauty', 'Haircare', 'Fashion & Beauty', 'Nail Art', 'Personal Care',
    'All Niches',
  ],
};
