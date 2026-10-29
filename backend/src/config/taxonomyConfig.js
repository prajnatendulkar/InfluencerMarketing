/**
 * Shared Canonical Taxonomy Configuration (Backend & Frontend)
 * Single Source of Truth for Niches, Domains, and Geographic Regions.
 * Maps every UI dropdown option to normalized keys, YouTube keywords, category IDs, and ISO country codes.
 */

export const YOUTUBE_VIDEO_CATEGORIES = {
  FILM_ANIMATION: '1',
  AUTOS_VEHICLES: '2',
  MUSIC: '10',
  PETS_ANIMALS: '15',
  SPORTS: '17',
  TRAVEL_EVENTS: '19',
  GAMING: '20',
  PEOPLE_BLOGS: '22',
  COMEDY: '23',
  ENTERTAINMENT: '24',
  NEWS_POLITICS: '25',
  HOWTO_STYLE: '26',
  EDUCATION: '27',
  SCIENCE_TECH: '28',
};

export const NICHE_TAXONOMY = {
  // --- FOOD & CULINARY ---
  'Cooking & Recipes': {
    category: 'FOOD & CULINARY',
    keywords: ['cooking', 'recipes', 'chef', 'home cooking'],
    videoCategoryId: '26',
  },
  'Food Reviews': {
    category: 'FOOD & CULINARY',
    keywords: ['food review', 'restaurant review', 'tasting', 'foodie'],
    videoCategoryId: '24',
  },
  Baking: {
    category: 'FOOD & CULINARY',
    keywords: ['baking', 'pastry', 'cake recipes', 'dessert tutorial'],
    videoCategoryId: '26',
  },
  Restaurants: {
    category: 'FOOD & CULINARY',
    keywords: ['restaurants', 'dining', 'street food tour', 'michelin guide'],
    videoCategoryId: '19',
  },
  'Street Food': {
    category: 'FOOD & CULINARY',
    keywords: ['street food', 'night market', 'street food tour', 'local food'],
    videoCategoryId: '19',
  },
  'Food & Beverage': {
    category: 'FOOD & CULINARY',
    keywords: ['food beverage', 'drinks', 'mixology', 'cocktails'],
    videoCategoryId: '26',
  },
  Nutrition: {
    category: 'FOOD & CULINARY',
    keywords: ['nutrition', 'healthy eating', 'diet', 'meal prep nutrition'],
    videoCategoryId: '26',
  },
  'Meal Prep': {
    category: 'FOOD & CULINARY',
    keywords: ['meal prep', 'healthy meal prep', 'weekly cooking', 'batch cooking'],
    videoCategoryId: '26',
  },

  // --- FITNESS & SPORTS ---
  'Gym & Workout': {
    category: 'FITNESS & SPORTS',
    keywords: ['gym workout', 'weightlifting', 'bodybuilding', 'fitness training'],
    videoCategoryId: '17',
  },
  Sports: {
    category: 'FITNESS & SPORTS',
    keywords: ['sports', 'athletics', 'athlete highlights', 'sports training'],
    videoCategoryId: '17',
  },
  Running: {
    category: 'FITNESS & SPORTS',
    keywords: ['running', 'marathon training', 'jogging tips', 'running shoe review'],
    videoCategoryId: '17',
  },
  Football: {
    category: 'FITNESS & SPORTS',
    keywords: ['football', 'soccer skills', 'football tactics', 'football training'],
    videoCategoryId: '17',
  },
  Cricket: {
    category: 'FITNESS & SPORTS',
    keywords: ['cricket', 'cricket match', 'batting tutorial', 'bowling tips'],
    videoCategoryId: '17',
  },
  Basketball: {
    category: 'FITNESS & SPORTS',
    keywords: ['basketball', 'nba', 'basketball drills', 'dunk highlights'],
    videoCategoryId: '17',
  },
  Tennis: {
    category: 'FITNESS & SPORTS',
    keywords: ['tennis', 'tennis lesson', 'tennis serve', 'tennis highlights'],
    videoCategoryId: '17',
  },
  Bodybuilding: {
    category: 'FITNESS & SPORTS',
    keywords: ['bodybuilding', 'hypertrophy', 'physique workout', 'muscle building'],
    videoCategoryId: '17',
  },
  'Yoga & Meditation': {
    category: 'FITNESS & SPORTS',
    keywords: ['yoga flow', 'meditation', 'mindfulness practice', 'stretching routine'],
    videoCategoryId: '26',
  },
  'Outdoor & Adventure': {
    category: 'FITNESS & SPORTS',
    keywords: ['outdoor adventure', 'hiking', 'camping', 'bushcraft survival'],
    videoCategoryId: '19',
  },

  // --- HEALTH & WELLNESS ---
  'Health & Wellness': {
    category: 'HEALTH & WELLNESS',
    keywords: ['health wellness', 'healthy lifestyle', 'holistic health', 'wellness guide'],
    videoCategoryId: '26',
  },
  'Mental Wellness': {
    category: 'HEALTH & WELLNESS',
    keywords: ['mental wellness', 'mental health', 'mindset therapy', 'stress relief'],
    videoCategoryId: '27',
  },
  'Healthy Living': {
    category: 'HEALTH & WELLNESS',
    keywords: ['healthy living', 'clean living', 'biohacking', 'longevity habits'],
    videoCategoryId: '26',
  },
  'Weight Loss': {
    category: 'HEALTH & WELLNESS',
    keywords: ['weight loss', 'fat loss workout', 'weight loss journey', 'caloric deficit'],
    videoCategoryId: '26',
  },
  Wellness: {
    category: 'HEALTH & WELLNESS',
    keywords: ['wellness', 'self care', 'daily wellness routine', 'mind body balance'],
    videoCategoryId: '26',
  },

  // --- BEAUTY ---
  Skincare: {
    category: 'BEAUTY',
    keywords: ['skincare routine', 'dermatology', 'skin glow', 'acne treatment'],
    videoCategoryId: '26',
  },
  Makeup: {
    category: 'BEAUTY',
    keywords: ['makeup tutorial', 'cosmetics review', 'glam makeup', 'beauty looks'],
    videoCategoryId: '26',
  },
  Haircare: {
    category: 'BEAUTY',
    keywords: ['haircare routine', 'hair styling', 'hair transformation', 'hair growth'],
    videoCategoryId: '26',
  },
  "Men's Grooming": {
    category: 'BEAUTY',
    keywords: ['mens grooming', 'beard care', 'mens skincare', 'haircut styling'],
    videoCategoryId: '26',
  },
  'Beauty Reviews': {
    category: 'BEAUTY',
    keywords: ['beauty reviews', 'cosmetics test', 'makeup haul', 'product testing'],
    videoCategoryId: '26',
  },
  'Nail Art': {
    category: 'BEAUTY',
    keywords: ['nail art', 'manicure tutorial', 'gel nails', 'nail design'],
    videoCategoryId: '26',
  },

  // --- FASHION ---
  Fashion: {
    category: 'FASHION',
    keywords: ['fashion trends', 'style guide', 'outfit inspiration', 'lookbook'],
    videoCategoryId: '26',
  },
  Streetwear: {
    category: 'FASHION',
    keywords: ['streetwear', 'sneakers unboxing', 'hypebeast', 'street fashion'],
    videoCategoryId: '26',
  },
  'Luxury Fashion': {
    category: 'FASHION',
    keywords: ['luxury fashion', 'designer haul', 'high fashion styling', 'luxury brands'],
    videoCategoryId: '26',
  },
  "Men's Fashion": {
    category: 'FASHION',
    keywords: ['mens fashion', 'mens style', 'menswear styling', 'mens wardrobe'],
    videoCategoryId: '26',
  },
  "Women's Fashion": {
    category: 'FASHION',
    keywords: ['womens fashion', 'try on haul', 'outfit ideas', 'summer wardrobe'],
    videoCategoryId: '26',
  },
  'Fashion Reviews': {
    category: 'FASHION',
    keywords: ['fashion review', 'brand haul review', 'clothing quality test', 'clothing review'],
    videoCategoryId: '26',
  },
  'Jewelry & Accessories': {
    category: 'FASHION',
    keywords: ['jewelry accessories', 'watches review', 'fine jewelry', 'luxury accessories'],
    videoCategoryId: '26',
  },

  // --- TECHNOLOGY ---
  'Consumer Electronics': {
    category: 'TECHNOLOGY',
    keywords: ['consumer electronics', 'tech review', 'gadgets unboxing', 'tech test'],
    videoCategoryId: '28',
  },
  Smartphones: {
    category: 'TECHNOLOGY',
    keywords: ['smartphone review', 'phone camera test', 'iphone android comparison', 'mobile unboxing'],
    videoCategoryId: '28',
  },
  'Computers & Laptops': {
    category: 'TECHNOLOGY',
    keywords: ['laptop review', 'pc build', 'desktop setup', 'macbook review'],
    videoCategoryId: '28',
  },
  'AI & Technology': {
    category: 'TECHNOLOGY',
    keywords: ['artificial intelligence', 'ai technology', 'llm machine learning', 'future tech'],
    videoCategoryId: '28',
  },
  'Software & SaaS': {
    category: 'TECHNOLOGY',
    keywords: ['software saas', 'productivity software', 'cloud apps', 'developer tools'],
    videoCategoryId: '28',
  },
  Programming: {
    category: 'TECHNOLOGY',
    keywords: ['programming tutorial', 'coding', 'web development', 'software engineer'],
    videoCategoryId: '28',
  },
  Gadgets: {
    category: 'TECHNOLOGY',
    keywords: ['cool gadgets', 'smart home gadgets', 'everyday tech', 'innovative gadgets'],
    videoCategoryId: '28',
  },
  'Tech Reviews': {
    category: 'TECHNOLOGY',
    keywords: ['tech review', 'hardware benchmark', 'gadget review', 'tech guide'],
    videoCategoryId: '28',
  },
  Cybersecurity: {
    category: 'TECHNOLOGY',
    keywords: ['cybersecurity', 'infosec', 'ethical hacking', 'privacy security'],
    videoCategoryId: '28',
  },

  // --- GAMING ---
  Gaming: {
    category: 'GAMING',
    keywords: ['gaming walkthrough', 'videogames', 'gameplay stream', 'game review'],
    videoCategoryId: '20',
  },
  Esports: {
    category: 'GAMING',
    keywords: ['esports tournament', 'pro gaming', 'competitive match', 'championship'],
    videoCategoryId: '20',
  },
  'Game Reviews': {
    category: 'GAMING',
    keywords: ['game review', 'video game critique', 'new game release', 'gameplay analysis'],
    videoCategoryId: '20',
  },
  'Gaming Hardware': {
    category: 'GAMING',
    keywords: ['gaming pc', 'gaming hardware', 'gpu benchmark', 'gaming monitor'],
    videoCategoryId: '20',
  },
  'Game Streaming': {
    category: 'GAMING',
    keywords: ['game streaming', 'gaming live stream', 'stream highlights', 'funny gaming moments'],
    videoCategoryId: '20',
  },

  // --- TRAVEL ---
  Travel: {
    category: 'TRAVEL',
    keywords: ['travel vlog', 'world travel', 'travel destination', 'exploring'],
    videoCategoryId: '19',
  },
  Tourism: {
    category: 'TRAVEL',
    keywords: ['tourism guide', 'tourist spots', 'visit country', 'holiday destination'],
    videoCategoryId: '19',
  },
  'Travel Guides': {
    category: 'TRAVEL',
    keywords: ['travel guide', 'city travel tips', 'places to visit', 'things to do in'],
    videoCategoryId: '19',
  },
  'Hotels & Resorts': {
    category: 'TRAVEL',
    keywords: ['hotel review', 'luxury resort', 'boutique hotel', 'resort tour'],
    videoCategoryId: '19',
  },
  'Adventure Travel': {
    category: 'TRAVEL',
    keywords: ['adventure travel', 'backpacking expedition', 'wilderness travel', 'road trip'],
    videoCategoryId: '19',
  },
  'Budget Travel': {
    category: 'TRAVEL',
    keywords: ['budget travel', 'backpacking tips', 'cheap flights', 'budget accommodation'],
    videoCategoryId: '19',
  },
  'Luxury Travel': {
    category: 'TRAVEL',
    keywords: ['luxury travel', 'first class flight', '5 star hotel', 'luxury vacation'],
    videoCategoryId: '19',
  },

  // --- AUTOMOTIVE ---
  Cars: {
    category: 'AUTOMOTIVE',
    keywords: ['cars review', 'car test drive', 'automobile', 'car walkaround'],
    videoCategoryId: '2',
  },
  Motorcycles: {
    category: 'AUTOMOTIVE',
    keywords: ['motorcycle ride', 'motorcycle review', 'superbike', 'biker vlog'],
    videoCategoryId: '2',
  },
  'Automotive Reviews': {
    category: 'AUTOMOTIVE',
    keywords: ['automotive review', 'vehicle comparison', 'suv review', 'sedan test'],
    videoCategoryId: '2',
  },
  'Car Modifications': {
    category: 'AUTOMOTIVE',
    keywords: ['car modifications', 'custom build car', 'car tuning', 'exhaust sound'],
    videoCategoryId: '2',
  },
  Motorsports: {
    category: 'AUTOMOTIVE',
    keywords: ['motorsports', 'racing highlights', 'track day racing', 'formula racing'],
    videoCategoryId: '2',
  },

  // --- BUSINESS & FINANCE ---
  Business: {
    category: 'BUSINESS & FINANCE',
    keywords: ['business advice', 'startup', 'business strategy', 'company case study'],
    videoCategoryId: '27',
  },
  Entrepreneurship: {
    category: 'BUSINESS & FINANCE',
    keywords: ['entrepreneurship', 'founder journey', 'building a business', 'startup growth'],
    videoCategoryId: '27',
  },
  'Finance & Investing': {
    category: 'BUSINESS & FINANCE',
    keywords: ['finance investing', 'wealth creation', 'investment portfolio', 'investing tips'],
    videoCategoryId: '27',
  },
  'Personal Finance': {
    category: 'BUSINESS & FINANCE',
    keywords: ['personal finance', 'money saving tips', 'budgeting', 'financial freedom'],
    videoCategoryId: '27',
  },
  'Stock Market': {
    category: 'BUSINESS & FINANCE',
    keywords: ['stock market analysis', 'stock investing', 'trading strategy', 'market trends'],
    videoCategoryId: '27',
  },
  Cryptocurrency: {
    category: 'BUSINESS & FINANCE',
    keywords: ['cryptocurrency', 'bitcoin ethereum', 'crypto market', 'blockchain news'],
    videoCategoryId: '27',
  },
  'Real Estate': {
    category: 'BUSINESS & FINANCE',
    keywords: ['real estate investing', 'property tour', 'house hunting', 'realtor tips'],
    videoCategoryId: '27',
  },
  'Marketing & Advertising': {
    category: 'BUSINESS & FINANCE',
    keywords: ['digital marketing', 'advertising campaign', 'social media marketing', 'branding strategy'],
    videoCategoryId: '27',
  },
  'Career & Jobs': {
    category: 'BUSINESS & FINANCE',
    keywords: ['career advice', 'job interview tips', 'resume building', 'career growth'],
    videoCategoryId: '27',
  },

  // --- EDUCATION ---
  Education: {
    category: 'EDUCATION',
    keywords: ['education lessons', 'learning guide', 'academic tips', 'educational explanation'],
    videoCategoryId: '27',
  },
  Science: {
    category: 'EDUCATION',
    keywords: ['science experiments', 'physics astronomy', 'scientific discoveries', 'science explained'],
    videoCategoryId: '28',
  },
  Mathematics: {
    category: 'EDUCATION',
    keywords: ['mathematics tutorial', 'math concepts', 'calculus algebra', 'math problem solving'],
    videoCategoryId: '27',
  },
  History: {
    category: 'EDUCATION',
    keywords: ['history documentary', 'world history', 'historical events', 'ancient civilizations'],
    videoCategoryId: '27',
  },
  Languages: {
    category: 'EDUCATION',
    keywords: ['language learning', 'english grammar', 'polyglot tips', 'vocabulary lesson'],
    videoCategoryId: '27',
  },
  Tutorials: {
    category: 'EDUCATION',
    keywords: ['how to tutorial', 'step by step guide', 'beginner guide', 'practical skills tutorial'],
    videoCategoryId: '27',
  },
  'Online Learning': {
    category: 'EDUCATION',
    keywords: ['online learning', 'elearning courses', 'study habits', 'skill development'],
    videoCategoryId: '27',
  },
  Knowledge: {
    category: 'EDUCATION',
    keywords: ['general knowledge', 'curiosity facts', 'did you know facts', 'educational knowledge'],
    videoCategoryId: '27',
  },

  // --- LIFESTYLE ---
  Lifestyle: {
    category: 'LIFESTYLE',
    keywords: ['lifestyle vlog', 'daily routine', 'aesthetic lifestyle', 'life updates'],
    videoCategoryId: '22',
  },
  'Daily Vlogs': {
    category: 'LIFESTYLE',
    keywords: ['daily vlog', 'day in my life', 'routine vlog', 'weekly vlog'],
    videoCategoryId: '22',
  },
  Family: {
    category: 'LIFESTYLE',
    keywords: ['family vlog', 'family time', 'household life', 'family activities'],
    videoCategoryId: '22',
  },
  Parenting: {
    category: 'LIFESTYLE',
    keywords: ['parenting tips', 'newborn care', 'toddler activities', 'mom life'],
    videoCategoryId: '22',
  },
  Relationships: {
    category: 'LIFESTYLE',
    keywords: ['relationship advice', 'dating tips', 'healthy communication', 'couples guide'],
    videoCategoryId: '22',
  },
  'Personal Development': {
    category: 'LIFESTYLE',
    keywords: ['personal development', 'self improvement', 'building habits', 'life transformation'],
    videoCategoryId: '22',
  },
  Motivation: {
    category: 'LIFESTYLE',
    keywords: ['motivation speech', 'morning routine motivation', 'success mindset', 'discipline'],
    videoCategoryId: '22',
  },
  Productivity: {
    category: 'LIFESTYLE',
    keywords: ['productivity system', 'time management', 'focus workflow', 'notion setup'],
    videoCategoryId: '22',
  },

  // --- HOME ---
  'Home & Living': {
    category: 'HOME',
    keywords: ['home decor', 'home makeover', 'room tour', 'living space'],
    videoCategoryId: '26',
  },
  'Interior Design': {
    category: 'HOME',
    keywords: ['interior design styling', 'home styling', 'architecture design', 'apartment makeover'],
    videoCategoryId: '26',
  },
  'Home Improvement': {
    category: 'HOME',
    keywords: ['home improvement', 'renovation', 'diy home repair', 'house remodel'],
    videoCategoryId: '26',
  },
  'DIY & Crafts': {
    category: 'HOME',
    keywords: ['diy crafts', 'handmade projects', 'creative diy', 'upcycling crafts'],
    videoCategoryId: '26',
  },
  Gardening: {
    category: 'HOME',
    keywords: ['gardening tips', 'houseplants care', 'plant tour', 'vegetable garden'],
    videoCategoryId: '26',
  },
  Organization: {
    category: 'HOME',
    keywords: ['home organization', 'decluttering', 'closet organization', 'pantry organization'],
    videoCategoryId: '26',
  },

  // --- PETS & ANIMALS ---
  'Pets & Animals': {
    category: 'PETS & ANIMALS',
    keywords: ['pets animals', 'cute animals', 'animal rescue', 'pet training'],
    videoCategoryId: '15',
  },
  Dogs: {
    category: 'PETS & ANIMALS',
    keywords: ['dog training', 'puppy vlog', 'dog breeds', 'dog tricks'],
    videoCategoryId: '15',
  },
  Cats: {
    category: 'PETS & ANIMALS',
    keywords: ['cat care', 'kitten vlog', 'funny cats', 'cat behavior'],
    videoCategoryId: '15',
  },
  'Pet Care': {
    category: 'PETS & ANIMALS',
    keywords: ['pet care tips', 'veterinarian advice', 'pet grooming', 'healthy pets'],
    videoCategoryId: '15',
  },
  Wildlife: {
    category: 'PETS & ANIMALS',
    keywords: ['wildlife safari', 'nature documentary', 'exotic animals', 'wild animals'],
    videoCategoryId: '15',
  },

  // --- ENTERTAINMENT ---
  Entertainment: {
    category: 'ENTERTAINMENT',
    keywords: ['entertainment show', 'pop culture reactions', 'trending entertainment', 'viral video'],
    videoCategoryId: '24',
  },
  Comedy: {
    category: 'ENTERTAINMENT',
    keywords: ['comedy sketch', 'standup comedy', 'funny moments', 'humor pranks'],
    videoCategoryId: '23',
  },
  'Movies & TV': {
    category: 'ENTERTAINMENT',
    keywords: ['movie review', 'film analysis', 'cinema critique', 'tv series recap'],
    videoCategoryId: '24',
  },
  Celebrity: {
    category: 'ENTERTAINMENT',
    keywords: ['celebrity news', 'hollywood updates', 'celebrity lifestyle', 'star gossip'],
    videoCategoryId: '24',
  },
  'Pop Culture': {
    category: 'ENTERTAINMENT',
    keywords: ['pop culture commentary', 'internet culture', 'meme breakdown', 'trending discussion'],
    videoCategoryId: '24',
  },
  Interviews: {
    category: 'ENTERTAINMENT',
    keywords: ['celebrity interview', 'podcast interview', 'deep conversation', 'q and a interview'],
    videoCategoryId: '24',
  },

  // --- MUSIC ---
  Music: {
    category: 'MUSIC',
    keywords: ['music video', 'live performance', 'new songs', 'acoustic session'],
    videoCategoryId: '10',
  },
  'Music Reviews': {
    category: 'MUSIC',
    keywords: ['album review', 'music reaction', 'song breakdown', 'music critique'],
    videoCategoryId: '10',
  },
  Singing: {
    category: 'MUSIC',
    keywords: ['vocal performance', 'singing cover', 'vocal coach lesson', 'singing tutorial'],
    videoCategoryId: '10',
  },
  Instruments: {
    category: 'MUSIC',
    keywords: ['guitar tutorial', 'piano lesson', 'drum solo', 'instrumental performance'],
    videoCategoryId: '10',
  },
  'DJ & Electronic Music': {
    category: 'MUSIC',
    keywords: ['dj mix', 'edm live set', 'electronic music', 'house music mix'],
    videoCategoryId: '10',
  },
  'Music Production': {
    category: 'MUSIC',
    keywords: ['beat making', 'music production tutorial', 'fl studio ableton', 'audio mixing'],
    videoCategoryId: '10',
  },

  // --- ART & CREATIVE ---
  'Art & Design': {
    category: 'ART & CREATIVE',
    keywords: ['art design', 'creative studio', 'artist process', 'visual arts'],
    videoCategoryId: '26',
  },
  Drawing: {
    category: 'ART & CREATIVE',
    keywords: ['drawing tutorial', 'sketching', 'digital illustration', 'drawing process'],
    videoCategoryId: '26',
  },
  Painting: {
    category: 'ART & CREATIVE',
    keywords: ['acrylic painting', 'watercolor tutorial', 'oil painting', 'art time lapse'],
    videoCategoryId: '26',
  },
  Photography: {
    category: 'ART & CREATIVE',
    keywords: ['photography tutorial', 'camera gear review', 'portrait photography', 'editing tutorial'],
    videoCategoryId: '26',
  },
  'Graphic Design': {
    category: 'ART & CREATIVE',
    keywords: ['graphic design tutorial', 'logo design', 'photoshop illustrator', 'ui design'],
    videoCategoryId: '26',
  },
  Animation: {
    category: 'ART & CREATIVE',
    keywords: ['animation short', '2d animation tutorial', '3d blender modeling', 'cgi animation'],
    videoCategoryId: '1',
  },
  Filmmaking: {
    category: 'ART & CREATIVE',
    keywords: ['cinematography', 'filmmaking tutorial', 'short film', 'video editing color grade'],
    videoCategoryId: '1',
  },

  // --- BOOKS ---
  'Books & Literature': {
    category: 'BOOKS',
    keywords: ['booktube', 'book recommendations', 'literature analysis', 'reading vlog'],
    videoCategoryId: '27',
  },
  'Book Reviews': {
    category: 'BOOKS',
    keywords: ['book review', 'novel review', 'monthly reading wrap up', 'fantasy book review'],
    videoCategoryId: '27',
  },
  Reading: {
    category: 'BOOKS',
    keywords: ['reading challenge', 'readathon', 'bookshelf tour', 'favorite books'],
    videoCategoryId: '27',
  },
  Writing: {
    category: 'BOOKS',
    keywords: ['novel writing', 'creative writing tips', 'author advice', 'storytelling technique'],
    videoCategoryId: '27',
  },

  // --- NEWS ---
  'News & Current Affairs': {
    category: 'NEWS',
    keywords: ['news report', 'current events', 'analysis journalism', 'daily briefing'],
    videoCategoryId: '25',
  },
  Politics: {
    category: 'NEWS',
    keywords: ['politics debate', 'political commentary', 'election updates', 'policy analysis'],
    videoCategoryId: '25',
  },
  'World News': {
    category: 'NEWS',
    keywords: ['world news', 'international relations', 'global affairs', 'diplomacy analysis'],
    videoCategoryId: '25',
  },
  'Technology News': {
    category: 'NEWS',
    keywords: ['tech news', 'ai updates', 'silicon valley news', 'cyber tech report'],
    videoCategoryId: '28',
  },
};

/**
 * Product Domain Taxonomy mapping (for Product Domain dropdown options)
 */
export const PRODUCT_DOMAIN_TAXONOMY = {
  'Food & Culinary': {
    keywords: ['cooking', 'food review', 'baking', 'recipes'],
    videoCategoryId: '26',
  },
  'Food Reviews': {
    keywords: ['food review', 'tasting', 'restaurant review', 'foodie'],
    videoCategoryId: '24',
  },
  'Cooking & Recipes': {
    keywords: ['cooking', 'recipes', 'chef', 'easy meal'],
    videoCategoryId: '26',
  },
  Baking: {
    keywords: ['baking', 'pastry', 'cakes', 'dessert'],
    videoCategoryId: '26',
  },
  Restaurants: {
    keywords: ['restaurants', 'dining', 'food tour', 'fine dining'],
    videoCategoryId: '19',
  },
  Nutrition: {
    keywords: ['nutrition', 'healthy diet', 'meal plan', 'macros'],
    videoCategoryId: '26',
  },
  'Fitness & Sports': {
    keywords: ['fitness workout', 'gym', 'sports', 'athletics'],
    videoCategoryId: '17',
  },
  'Gym & Workout': {
    keywords: ['gym', 'workout routine', 'weightlifting', 'bodybuilding'],
    videoCategoryId: '17',
  },
  Sports: {
    keywords: ['sports highlights', 'athlete training', 'football', 'basketball'],
    videoCategoryId: '17',
  },
  'Outdoor & Adventure': {
    keywords: ['hiking', 'camping', 'outdoor adventure', 'survival'],
    videoCategoryId: '19',
  },
  'Health & Wellness': {
    keywords: ['wellness', 'healthy living', 'mental health', 'self care'],
    videoCategoryId: '26',
  },
  'Yoga & Meditation': {
    keywords: ['yoga', 'meditation', 'mindfulness', 'breathwork'],
    videoCategoryId: '26',
  },
  'Mental Wellness': {
    keywords: ['mental wellness', 'therapy mindset', 'stress relief', 'mindfulness'],
    videoCategoryId: '27',
  },
  'Healthy Living': {
    keywords: ['healthy living', 'clean habits', 'wellness routine', 'longevity'],
    videoCategoryId: '26',
  },
  'Beauty & Cosmetics': {
    keywords: ['beauty', 'skincare', 'makeup tutorial', 'cosmetics'],
    videoCategoryId: '26',
  },
  Skincare: {
    keywords: ['skincare routine', 'serum moisturizer', 'dermatology', 'skin health'],
    videoCategoryId: '26',
  },
  Makeup: {
    keywords: ['makeup tutorial', 'glam makeup', 'cosmetics test', 'beauty review'],
    videoCategoryId: '26',
  },
  Haircare: {
    keywords: ['haircare', 'hair styling', 'hair transformation', 'healthy hair'],
    videoCategoryId: '26',
  },
  "Men's Grooming": {
    keywords: ['mens grooming', 'beard styling', 'mens haircut', 'mens skincare'],
    videoCategoryId: '26',
  },
  'Fashion & Apparel': {
    keywords: ['fashion trends', 'clothing haul', 'styling lookbook', 'wardrobe'],
    videoCategoryId: '26',
  },
  Streetwear: {
    keywords: ['streetwear', 'sneakers hypebeast', 'street fashion', 'urban style'],
    videoCategoryId: '26',
  },
  'Luxury Fashion': {
    keywords: ['luxury fashion', 'designer haul', 'high fashion', 'luxury brands'],
    videoCategoryId: '26',
  },
  "Women's Fashion": {
    keywords: ['womens fashion', 'outfit ideas', 'lookbook', 'try on haul'],
    videoCategoryId: '26',
  },
  "Men's Fashion": {
    keywords: ['mens fashion', 'mens style', 'menswear', 'suit tailored style'],
    videoCategoryId: '26',
  },
  'Jewelry & Accessories': {
    keywords: ['jewelry', 'watches accessories', 'diamonds gold', 'luxury bags'],
    videoCategoryId: '26',
  },
  'Technology & Gadgets': {
    keywords: ['tech review', 'gadgets', 'electronics unboxing', 'technology news'],
    videoCategoryId: '28',
  },
  'Consumer Electronics': {
    keywords: ['consumer electronics', 'smartphones laptops', 'tech unboxing', 'gadget review'],
    videoCategoryId: '28',
  },
  'Software & SaaS': {
    keywords: ['software apps', 'saas tools', 'cloud productivity', 'tech tutorial'],
    videoCategoryId: '28',
  },
  'AI & Technology': {
    keywords: ['artificial intelligence', 'chatgpt openai', 'machine learning', 'future technology'],
    videoCategoryId: '28',
  },
  'Mobile & Apps': {
    keywords: ['mobile apps', 'iphone android apps', 'smartphone tech', 'mobile review'],
    videoCategoryId: '28',
  },
  'Gaming & Esports': {
    keywords: ['gaming gameplay', 'esports tournament', 'pc games', 'video game review'],
    videoCategoryId: '20',
  },
  'Travel & Tourism': {
    keywords: ['travel vlog', 'tourism destination', 'places to visit', 'world travel'],
    videoCategoryId: '19',
  },
  Automotive: {
    keywords: ['cars automotive', 'vehicle test drive', 'supercars', 'motorcycles'],
    videoCategoryId: '2',
  },
  'Business & Entrepreneurship': {
    keywords: ['business entrepreneurship', 'startup advice', 'building company', 'founder advice'],
    videoCategoryId: '27',
  },
  'Finance & Investing': {
    keywords: ['finance investing', 'stocks investing', 'crypto wealth', 'personal finance'],
    videoCategoryId: '27',
  },
  'Marketing & Advertising': {
    keywords: ['digital marketing', 'advertising brand', 'social media growth', 'marketing strategy'],
    videoCategoryId: '27',
  },
  'Real Estate': {
    keywords: ['real estate property', 'house tour luxury', 'home buying', 'real estate investing'],
    videoCategoryId: '27',
  },
  'Career & Jobs': {
    keywords: ['career advice', 'interview preparation', 'tech jobs', 'resume guide'],
    videoCategoryId: '27',
  },
  'Education & Learning': {
    keywords: ['education tutorial', 'online learning', 'science math', 'study guide'],
    videoCategoryId: '27',
  },
  Science: {
    keywords: ['science experiments', 'scientific discovery', 'physics astronomy', 'science explained'],
    videoCategoryId: '28',
  },
  Knowledge: {
    keywords: ['interesting knowledge', 'facts documentary', 'educational insights', 'history facts'],
    videoCategoryId: '27',
  },
  Lifestyle: {
    keywords: ['lifestyle vlog', 'daily routine', 'minimalist life', 'aesthetic vlog'],
    videoCategoryId: '22',
  },
  'Parenting & Family': {
    keywords: ['parenting advice', 'family routine', 'kids toddler vlog', 'mom life'],
    videoCategoryId: '22',
  },
  'Pets & Animals': {
    keywords: ['cute pets', 'dog training', 'cat vlog', 'animal care'],
    videoCategoryId: '15',
  },
  'Home & Living': {
    keywords: ['home decor styling', 'interior renovation', 'cozy home', 'room makeover'],
    videoCategoryId: '26',
  },
  'Interior Design': {
    keywords: ['interior design', 'home architecture', 'modern home styling', 'furniture layout'],
    videoCategoryId: '26',
  },
  'DIY & Crafts': {
    keywords: ['diy crafts', 'handmade projects', 'woodworking craft', 'creative tutorials'],
    videoCategoryId: '26',
  },
  Music: {
    keywords: ['music video', 'songs performance', 'musician artist', 'music studio'],
    videoCategoryId: '10',
  },
  Entertainment: {
    keywords: ['entertainment comedy', 'viral shows', 'celebrity movies', 'pop culture'],
    videoCategoryId: '24',
  },
  'Movies & TV': {
    keywords: ['movie reviews', 'cinema film breakdown', 'tv show recap', 'hollywood trailers'],
    videoCategoryId: '24',
  },
  Comedy: {
    keywords: ['comedy sketch', 'stand up comedy', 'humor funny videos', 'funny satire'],
    videoCategoryId: '23',
  },
  'Books & Literature': {
    keywords: ['book recommendations', 'novel analysis', 'book reading wrap up', 'author writing'],
    videoCategoryId: '27',
  },
  Photography: {
    keywords: ['photography tips', 'camera shooting', 'lightroom portrait', 'street photography'],
    videoCategoryId: '26',
  },
  'Art & Design': {
    keywords: ['art painting', 'drawing sketching', 'digital art illustration', 'visual design'],
    videoCategoryId: '26',
  },
  'Personal Development': {
    keywords: ['self improvement', 'discipline mindset', 'habits success', 'personal growth'],
    videoCategoryId: '22',
  },
  Motivation: {
    keywords: ['motivational speech', 'mindset discipline', 'morning inspiration', 'success drive'],
    videoCategoryId: '22',
  },
  'News & Current Affairs': {
    keywords: ['current affairs news', 'global news analysis', 'world events', 'political commentary'],
    videoCategoryId: '25',
  },
  'Luxury & Premium': {
    keywords: ['luxury lifestyle', 'supercars luxury villas', 'billionaire lifestyle', 'luxury watches'],
    videoCategoryId: '24',
  },
};

/**
 * Region & Country Mapping
 * Maps every region & country option from UI dropdowns to 2-letter ISO 3166-1 alpha-2 country codes.
 * Multi-country regions list top countries by YouTube audience size to protect quota.
 */
export const REGION_TAXONOMY = {
  // Global / Any Location
  'Any Location': { label: 'Any Location', countryCodes: [], isGlobal: true },
  'Global': { label: 'Global', countryCodes: [], isGlobal: true },
  'Global (All Regions)': { label: 'Global (All Regions)', countryCodes: [], isGlobal: true },
  'All': { label: 'All', countryCodes: [], isGlobal: true },

  // Continents & Sub-Regions (Top creator countries per region)
  'North America': {
    label: 'North America',
    countryCodes: ['US', 'CA', 'MX'],
    isGlobal: false,
  },
  'South America': {
    label: 'South America',
    countryCodes: ['BR', 'AR', 'CO', 'CL', 'PE'],
    isGlobal: false,
  },
  'Europe': {
    label: 'Europe',
    countryCodes: ['GB', 'DE', 'FR', 'ES', 'IT', 'NL', 'PL', 'SE'],
    isGlobal: false,
  },
  'Asia': {
    label: 'Asia',
    countryCodes: ['IN', 'JP', 'KR', 'ID', 'PH', 'SG', 'MY', 'VN'],
    isGlobal: false,
  },
  'Southeast Asia': {
    label: 'Southeast Asia',
    countryCodes: ['SG', 'ID', 'MY', 'TH', 'PH', 'VN'],
    isGlobal: false,
  },
  'East Asia': {
    label: 'East Asia',
    countryCodes: ['JP', 'KR', 'TW', 'HK'],
    isGlobal: false,
  },
  'South Asia': {
    label: 'South Asia',
    countryCodes: ['IN', 'PK', 'BD', 'LK', 'NP'],
    isGlobal: false,
  },
  'Middle East': {
    label: 'Middle East',
    countryCodes: ['AE', 'SA', 'IL', 'EG', 'TR'],
    isGlobal: false,
  },
  'Africa': {
    label: 'Africa',
    countryCodes: ['ZA', 'NG', 'KE', 'EG', 'MA', 'GH'],
    isGlobal: false,
  },
  'Oceania': {
    label: 'Oceania',
    countryCodes: ['AU', 'NZ'],
    isGlobal: false,
  },
  'Australia & New Zealand': {
    label: 'Australia & New Zealand',
    countryCodes: ['AU', 'NZ'],
    isGlobal: false,
  },

  // Individual Countries
  'US': { label: 'United States', countryCodes: ['US'], isGlobal: false },
  'United States (US)': { label: 'United States (US)', countryCodes: ['US'], isGlobal: false },
  'United States': { label: 'United States', countryCodes: ['US'], isGlobal: false },

  'GB': { label: 'United Kingdom', countryCodes: ['GB'], isGlobal: false },
  'United Kingdom (GB)': { label: 'United Kingdom (GB)', countryCodes: ['GB'], isGlobal: false },
  'United Kingdom': { label: 'United Kingdom', countryCodes: ['GB'], isGlobal: false },

  'IN': { label: 'India', countryCodes: ['IN'], isGlobal: false },
  'India (IN)': { label: 'India (IN)', countryCodes: ['IN'], isGlobal: false },
  'India': { label: 'India', countryCodes: ['IN'], isGlobal: false },

  'CA': { label: 'Canada', countryCodes: ['CA'], isGlobal: false },
  'Canada (CA)': { label: 'Canada (CA)', countryCodes: ['CA'], isGlobal: false },
  'Canada': { label: 'Canada', countryCodes: ['CA'], isGlobal: false },

  'AU': { label: 'Australia', countryCodes: ['AU'], isGlobal: false },
  'Australia (AU)': { label: 'Australia (AU)', countryCodes: ['AU'], isGlobal: false },
  'Australia': { label: 'Australia', countryCodes: ['AU'], isGlobal: false },

  'DE': { label: 'Germany', countryCodes: ['DE'], isGlobal: false },
  'Germany (DE)': { label: 'Germany (DE)', countryCodes: ['DE'], isGlobal: false },
  'Germany': { label: 'Germany', countryCodes: ['DE'], isGlobal: false },

  'JP': { label: 'Japan', countryCodes: ['JP'], isGlobal: false },
  'Japan (JP)': { label: 'Japan (JP)', countryCodes: ['JP'], isGlobal: false },
  'Japan': { label: 'Japan', countryCodes: ['JP'], isGlobal: false },

  'BR': { label: 'Brazil', countryCodes: ['BR'], isGlobal: false },
  'Brazil (BR)': { label: 'Brazil (BR)', countryCodes: ['BR'], isGlobal: false },
  'Brazil': { label: 'Brazil', countryCodes: ['BR'], isGlobal: false },
};

/**
 * Normalization helper for strings (trims, lowercases, strips special characters, collapses spaces)
 */
export const cleanText = (str = '') => {
  if (!str || typeof str !== 'string') return '';
  return str
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^\w\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
};

/**
 * Resolve any niche string to its canonical taxonomy configuration
 */
export const resolveNicheTaxonomy = (rawNiche = '') => {
  if (!rawNiche || typeof rawNiche !== 'string') return null;
  const trimmed = rawNiche.trim();
  if (trimmed === 'All Niches' || trimmed === 'All' || trimmed === 'General') return null;

  // Direct match
  if (NICHE_TAXONOMY[trimmed]) {
    return { name: trimmed, ...NICHE_TAXONOMY[trimmed] };
  }

  // Case-insensitive / normalized search
  const cleanTarget = cleanText(trimmed);
  for (const [key, val] of Object.entries(NICHE_TAXONOMY)) {
    if (cleanText(key) === cleanTarget) {
      return { name: key, ...val };
    }
  }

  // Check product domain taxonomy fallback
  for (const [key, val] of Object.entries(PRODUCT_DOMAIN_TAXONOMY)) {
    if (cleanText(key) === cleanTarget) {
      return { name: key, category: 'General', ...val };
    }
  }

  // Fallback: generate default keywords from words in niche string
  const words = cleanTarget.split(' ').filter((w) => w.length > 2 && w !== 'and');
  const fallbackKeywords = words.length > 0 ? words : [cleanTarget];
  return {
    name: trimmed,
    category: 'General',
    keywords: fallbackKeywords.slice(0, 4),
    videoCategoryId: null,
  };
};

/**
 * Resolve any Product Domain string to its canonical taxonomy configuration
 */
export const resolveProductDomainTaxonomy = (rawDomain = '') => {
  if (!rawDomain || typeof rawDomain !== 'string') return null;
  const trimmed = rawDomain.trim();
  if (trimmed === 'All Domains' || trimmed === 'All' || trimmed === 'General') return null;

  if (PRODUCT_DOMAIN_TAXONOMY[trimmed]) {
    return { name: trimmed, ...PRODUCT_DOMAIN_TAXONOMY[trimmed] };
  }

  const cleanTarget = cleanText(trimmed);
  for (const [key, val] of Object.entries(PRODUCT_DOMAIN_TAXONOMY)) {
    if (cleanText(key) === cleanTarget) {
      return { name: key, ...val };
    }
  }

  for (const [key, val] of Object.entries(NICHE_TAXONOMY)) {
    if (cleanText(key) === cleanTarget) {
      return { name: key, ...val };
    }
  }

  const words = cleanTarget.split(' ').filter((w) => w.length > 2 && w !== 'and');
  return {
    name: trimmed,
    keywords: words.slice(0, 4),
    videoCategoryId: null,
  };
};

/**
 * Resolve any Region or Country string to its canonical ISO country codes list
 */
export const resolveRegionTaxonomy = (rawRegion = '') => {
  if (!rawRegion || typeof rawRegion !== 'string') {
    return { label: 'Any Location', countryCodes: [], isGlobal: true };
  }

  const trimmed = rawRegion.trim();
  if (!trimmed || trimmed === 'Any Location' || trimmed === 'Global' || trimmed === 'All') {
    return { label: 'Any Location', countryCodes: [], isGlobal: true };
  }

  // Direct match
  if (REGION_TAXONOMY[trimmed]) {
    return REGION_TAXONOMY[trimmed];
  }

  // Case-insensitive match
  const cleanTarget = cleanText(trimmed);
  for (const [key, val] of Object.entries(REGION_TAXONOMY)) {
    if (cleanText(key) === cleanTarget) {
      return val;
    }
  }

  // Check if given a 2-letter ISO code directly (e.g. "US", "IN")
  if (/^[A-Z]{2}$/i.test(trimmed)) {
    const code = trimmed.toUpperCase();
    return { label: code, countryCodes: [code], isGlobal: false };
  }

  // Default to global if unknown
  return { label: trimmed, countryCodes: [], isGlobal: true };
};
