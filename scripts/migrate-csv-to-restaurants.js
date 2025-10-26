const fs = require('fs');
const path = require('path');

const FILTER_MAPPING = {
  'High chair': 'high_chairs',
  'Baby change': 'changing_table',
  'Baby change in women\'s room': 'baby_change_womens',
  'Baby change in womens room': 'baby_change_womens',
  'Baby change in unisex room': 'baby_change_unisex',
  'Baby change in mens room': 'baby_change_mens',
  'Kids\' menu': 'kids_menu',
  'Kids menu': 'kids_menu',
  'Wheelchair access': 'wheelchair_access',
  'Vegetarian': 'vegetarian_options',
  'Vegan': 'vegan_options',
  'Gluten free': 'gluten_free_options',
  'Halal': 'halal',
  'Kosher': 'kosher',
  'Outdoor seating': 'outdoor_seating',
  'Playground nearby': 'playground_nearby',
  'A/C': 'air_conditioning',
  'Dog friendly': 'dog_friendly',
  'Small plates': 'small_plates',
  'Small sharing plates': 'small_plates',
  'Healthy': 'healthy_options',
  'Fun / Quirky': 'fun_quirky',
  'Cosy': 'relaxed',
  'Relaxed': 'relaxed',
  'Buzzy': 'buzzy',
  'Good for groups': 'good_for_groups',
  'Kids coloring': 'kids_coloring',
  'Games available': 'games_available',
  'Kids play space': 'kids_play_space',
  'Teen favourite': 'teen_favourite',
  'Quick service': 'quick_service',
  'Friendly staff': 'friendly_staff',
  'Takeaway': 'takeaway',
  'Free kids meal': 'free_kids_meal',
  '£1 kids meal': 'one_pound_kids_meal',
  'Tourist attraction nearby': 'tourist_attraction_nearby',
  'Kids potty/toilet': 'kids_potty_toilet',
  'Pram storage': 'pram_storage',
  'Posh': 'posh',
  'Dairy Free': 'vegan_options'
};

function parseCsvLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];

    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current);

  return result.map(field => field.trim().replace(/^"|"$/g, ''));
}

function parseFilters(filtersString) {
  const amenities = {
    high_chairs: false,
    changing_table: false,
    baby_change_womens: false,
    baby_change_unisex: false,
    baby_change_mens: false,
    kids_menu: false,
    wheelchair_access: false,
    vegetarian_options: false,
    vegan_options: false,
    gluten_free_options: false,
    halal: false,
    kosher: false,
    outdoor_seating: false,
    playground_nearby: false,
    air_conditioning: false,
    dog_friendly: false,
    small_plates: false,
    healthy_options: false,
    fun_quirky: false,
    relaxed: false,
    buzzy: false,
    good_for_groups: false,
    kids_coloring: false,
    games_available: false,
    kids_play_space: false,
    teen_favourite: false,
    quick_service: false,
    friendly_staff: false,
    takeaway: false,
    free_kids_meal: false,
    one_pound_kids_meal: false,
    tourist_attraction_nearby: false,
    kids_potty_toilet: false,
    pram_storage: false,
    posh: false
  };

  if (!filtersString || filtersString === '[]') return amenities;

  const cleanedString = filtersString.replace(/^\[|\]$/g, '').replace(/"/g, '');
  const filters = cleanedString.split(',').map(f => f.trim());

  filters.forEach(filter => {
    const dbField = FILTER_MAPPING[filter];
    if (dbField) {
      amenities[dbField] = true;
    }
  });

  return amenities;
}

function parseCoordinates(coordString) {
  if (!coordString) return { lat: null, lng: null };

  const match = coordString.match(/\(([^,]+),([^)]+)\)/);
  if (match) {
    return {
      lat: parseFloat(match[1]),
      lng: parseFloat(match[2])
    };
  }
  return { lat: null, lng: null };
}

function parseHours(hoursString) {
  if (!hoursString) return {};

  const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
  const result = {};

  const dayPatterns = hoursString.split(',').map(s => s.trim());

  dayPatterns.forEach(pattern => {
    const parts = pattern.split(':');
    if (parts.length < 2) return;

    const dayPart = parts[0].trim().toLowerCase();
    const timePart = parts.slice(1).join(':').trim();

    if (timePart.toLowerCase() === 'closed') {
      if (dayPart.includes('-')) {
        const [start, end] = dayPart.split('-').map(d => d.trim());
        const startIdx = days.findIndex(d => d.startsWith(start));
        const endIdx = days.findIndex(d => d.startsWith(end));

        if (startIdx !== -1 && endIdx !== -1) {
          for (let i = startIdx; i <= endIdx; i++) {
            result[days[i]] = { open: '', close: '', closed: true };
          }
        }
      } else {
        const dayIdx = days.findIndex(d => d.startsWith(dayPart));
        if (dayIdx !== -1) {
          result[days[dayIdx]] = { open: '', close: '', closed: true };
        }
      }
    } else {
      const timeMatch = timePart.match(/(\d{2}:\d{2})-(\d{2}:\d{2})/);
      if (timeMatch) {
        if (dayPart.includes('-')) {
          const [start, end] = dayPart.split('-').map(d => d.trim());
          const startIdx = days.findIndex(d => d.startsWith(start));
          const endIdx = days.findIndex(d => d.startsWith(end));

          if (startIdx !== -1 && endIdx !== -1) {
            for (let i = startIdx; i <= endIdx; i++) {
              result[days[i]] = { open: timeMatch[1], close: timeMatch[2], closed: false };
            }
          }
        } else if (dayPart === 'daily') {
          days.forEach(day => {
            result[day] = { open: timeMatch[1], close: timeMatch[2], closed: false };
          });
        } else {
          const dayIdx = days.findIndex(d => d.startsWith(dayPart));
          if (dayIdx !== -1) {
            result[days[dayIdx]] = { open: timeMatch[1], close: timeMatch[2], closed: false };
          }
        }
      }
    }
  });

  return result;
}

function determinePriceLevel(priceRange) {
  if (!priceRange) return 2;

  const dollarCount = (priceRange.match(/\$/g) || []).length;
  if (dollarCount >= 1 && dollarCount <= 4) return dollarCount;

  return 2;
}

function escapeSqlString(str) {
  if (!str) return 'NULL';
  return `'${str.replace(/'/g, "''").replace(/\\/g, '\\\\')}'`;
}

function generateSqlInsert(row) {
  const coords = parseCoordinates(row.coordinates);
  const amenities = parseFilters(row.amenities);
  const hours = parseHours(row.hours);
  const priceLevel = determinePriceLevel(row.price_range);

  const familyFriendly = amenities.kids_menu || amenities.high_chairs || amenities.kids_play_space;

  const values = {
    id: escapeSqlString(row.id),
    name: escapeSqlString(row.name),
    slug: escapeSqlString(row.slug),
    cuisine: escapeSqlString(row.cuisine || 'Restaurant'),
    rating: row.rating || 0,
    review_count: 0,
    price_level: priceLevel,
    address: escapeSqlString(row.address),
    city: escapeSqlString(row.city || 'London'),
    country: escapeSqlString('United Kingdom'),
    latitude: coords.lat || 0,
    longitude: coords.lng || 0,
    phone: escapeSqlString(row.phone),
    description: escapeSqlString(row.description),
    image_url: escapeSqlString(row.image),
    website_url: escapeSqlString(row.website),
    google_maps_url: escapeSqlString(''),
    opening_times: escapeSqlString(JSON.stringify(hours)),
    family_friendly: familyFriendly,
    visible: row.is_active === 'true' || row.is_active === '1',
    likes_count: 0,
    ...amenities
  };

  const columns = Object.keys(values).join(', ');
  const vals = Object.values(values).map(v => {
    if (typeof v === 'boolean') return v;
    if (typeof v === 'number') return v;
    return v;
  }).join(', ');

  return `INSERT INTO restaurants (${columns}) VALUES (${vals});`;
}

function processCsv(csvContent) {
  const lines = csvContent.split('\n').filter(line => line.trim());
  const headers = parseCsvLine(lines[0]);

  const sqlStatements = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseCsvLine(lines[i]);
    if (values.length < headers.length) continue;

    const row = {};
    headers.forEach((header, index) => {
      row[header] = values[index];
    });

    try {
      const sql = generateSqlInsert(row);
      sqlStatements.push(sql);
    } catch (error) {
      console.error(`Error processing row ${i}:`, error.message);
      console.error('Row data:', row);
    }
  }

  return sqlStatements;
}

const csvPath = path.join(__dirname, '../supabase/data/restaurants_rows (1).csv');
const outputPath = path.join(__dirname, '../supabase/migrations/import_csv_restaurants.sql');

const csvContent = fs.readFileSync(csvPath, 'utf-8');
const sqlStatements = processCsv(csvContent);

const migrationContent = `/*
  # Import restaurants from CSV

  1. Description
    - Imports restaurant data from CSV file
    - Maps all CSV fields to the 60 database fields
    - Parses amenities filter strings into individual boolean columns
    - Converts hours format to JSONB
    - Sets appropriate defaults for unmapped fields

  2. Data Mapping
    - CSV id → id
    - CSV name → name
    - CSV slug → slug
    - CSV cuisine → cuisine
    - CSV rating → rating
    - CSV price_range → price_level (1-4)
    - CSV coordinates → latitude, longitude
    - CSV address → address
    - CSV city → city
    - CSV phone → phone
    - CSV website → website_url
    - CSV description → description
    - CSV hours → opening_times (JSONB)
    - CSV image → image_url
    - CSV amenities (array) → individual boolean amenity columns
    - CSV is_active → visible

  3. Notes
    - Total records: ${sqlStatements.length}
    - All amenity filters are parsed and mapped to appropriate columns
    - Hours are converted from string format to JSONB structure
    - Coordinates are extracted from PostgreSQL point format
    - Price level is derived from dollar signs in price_range
*/

-- Delete existing restaurants if needed (commented out for safety)
-- DELETE FROM restaurants;

${sqlStatements.join('\n\n')}
`;

fs.writeFileSync(outputPath, migrationContent);

console.log(`Migration file created: ${outputPath}`);
console.log(`Total records: ${sqlStatements.length}`);
console.log('\nSample SQL statement:');
console.log(sqlStatements[0]);
