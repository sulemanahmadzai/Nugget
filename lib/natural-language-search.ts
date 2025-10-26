export interface ParsedQuery {
  cuisines: string[];
  features: {
    kidsMenu?: boolean;
    highChairs?: boolean;
    changingTable?: boolean;
    wheelchairAccess?: boolean;
    outdoorSeating?: boolean;
    vegetarianOptions?: boolean;
    veganOptions?: boolean;
    glutenFree?: boolean;
    halal?: boolean;
    parking?: boolean;
    playgroundNearby?: boolean;
    dogFriendly?: boolean;
    takeaway?: boolean;
    quickService?: boolean;
    goodForGroups?: boolean;
    freeKidsMeal?: boolean;
  };
  priceLevel?: number;
  location?: string;
  rating?: number;
  searchTerms: string[];
}

const CUISINE_KEYWORDS = [
  'italian', 'chinese', 'japanese', 'indian', 'mexican', 'thai', 'french',
  'american', 'british', 'mediterranean', 'spanish', 'vietnamese', 'korean',
  'greek', 'turkish', 'lebanese', 'brazilian', 'caribbean', 'moroccan',
  'european', 'asian', 'african', 'pizza', 'burger', 'sushi', 'ramen',
  'curry', 'tapas', 'bbq', 'seafood', 'steak', 'vegan', 'vegetarian'
];

const FEATURE_KEYWORDS = {
  kidsMenu: ['kids menu', 'children menu', 'kids meal', 'children\'s menu', 'kid friendly menu'],
  highChairs: ['high chair', 'highchair', 'baby chair'],
  changingTable: ['changing table', 'baby changing', 'changing station', 'diaper changing'],
  wheelchairAccess: ['wheelchair', 'accessible', 'disability access', 'wheelchair accessible'],
  outdoorSeating: ['outdoor', 'outside', 'patio', 'terrace', 'garden', 'alfresco'],
  vegetarianOptions: ['vegetarian', 'veggie options'],
  veganOptions: ['vegan', 'plant based', 'plant-based'],
  glutenFree: ['gluten free', 'gluten-free', 'celiac'],
  halal: ['halal'],
  parking: ['parking', 'car park'],
  playgroundNearby: ['playground', 'play area', 'kids play'],
  dogFriendly: ['dog friendly', 'pet friendly', 'dogs allowed', 'pets allowed'],
  takeaway: ['takeaway', 'takeout', 'to go', 'delivery'],
  quickService: ['quick', 'fast', 'fast food'],
  goodForGroups: ['groups', 'large groups', 'parties', 'family groups'],
  freeKidsMeal: ['free kids meal', 'kids eat free', 'free children meal']
};

const PRICE_KEYWORDS = {
  1: ['cheap', 'budget', 'inexpensive', 'affordable', '$'],
  2: ['moderate', 'mid-range', 'reasonable', '$$'],
  3: ['expensive', 'upscale', 'fine dining', '$$$'],
  4: ['luxury', 'high-end', 'premium', '$$$$']
};

const RATING_KEYWORDS = [
  { pattern: /highly rated|top rated|best|excellent/i, rating: 4.5 },
  { pattern: /good rating|well rated/i, rating: 4.0 },
  { pattern: /(\d+\.?\d*)\s*(?:star|stars|\+)/i, extract: true }
];

export function parseNaturalLanguageQuery(query: string): ParsedQuery {
  const lowerQuery = query.toLowerCase();
  const parsed: ParsedQuery = {
    cuisines: [],
    features: {},
    searchTerms: []
  };

  CUISINE_KEYWORDS.forEach(cuisine => {
    if (lowerQuery.includes(cuisine)) {
      parsed.cuisines.push(cuisine);
    }
  });

  Object.entries(FEATURE_KEYWORDS).forEach(([feature, keywords]) => {
    keywords.forEach(keyword => {
      if (lowerQuery.includes(keyword)) {
        parsed.features[feature as keyof typeof parsed.features] = true;
      }
    });
  });

  Object.entries(PRICE_KEYWORDS).forEach(([level, keywords]) => {
    keywords.forEach(keyword => {
      if (lowerQuery.includes(keyword)) {
        parsed.priceLevel = parseInt(level);
      }
    });
  });

  RATING_KEYWORDS.forEach(({ pattern, rating, extract }) => {
    const match = lowerQuery.match(pattern);
    if (match) {
      if (extract && match[1]) {
        parsed.rating = parseFloat(match[1]);
      } else if (rating) {
        parsed.rating = rating;
      }
    }
  });

  const locationMatch = lowerQuery.match(/(?:in|near|at|around)\s+([a-z\s]+?)(?:\s+with|\s+that|\s+has|$)/i);
  if (locationMatch && locationMatch[1]) {
    parsed.location = locationMatch[1].trim();
  }

  const commonCities = ['london', 'manchester', 'birmingham', 'leeds', 'glasgow', 'edinburgh', 'liverpool', 'bristol', 'maidenhead'];

  const words = query.split(/\s+/).filter(w => w.length > 2);
  parsed.searchTerms = words.filter(word => {
    const lower = word.toLowerCase();

    if (commonCities.includes(lower) && !parsed.location) {
      parsed.location = lower;
      return false;
    }

    return !CUISINE_KEYWORDS.includes(lower) &&
           !Object.values(FEATURE_KEYWORDS).flat().some(k => k.includes(lower)) &&
           !Object.values(PRICE_KEYWORDS).flat().some(k => k.includes(lower));
  });

  return parsed;
}

export function buildSupabaseQuery(parsed: ParsedQuery) {
  const allConditions: string[] = [];

  if (parsed.cuisines.length > 0) {
    parsed.cuisines.forEach(c => {
      allConditions.push(`cuisine.ilike.%${c}%`);
    });
  }

  if (parsed.location) {
    allConditions.push(`city.ilike.%${parsed.location}%`);
    allConditions.push(`address.ilike.%${parsed.location}%`);
  }

  if (parsed.searchTerms.length > 0) {
    parsed.searchTerms.forEach(term => {
      allConditions.push(`name.ilike.%${term}%`);
    });
  }

  return {
    conditions: allConditions.length > 0 ? allConditions.join(',') : null,
    features: parsed.features,
    priceLevel: parsed.priceLevel,
    rating: parsed.rating
  };
}
