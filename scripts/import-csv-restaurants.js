require('dotenv').config({ path: '.env' });
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

function parseCSVLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];

    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }

  result.push(current.trim());
  return result;
}

function parseFilters(filtersString) {
  if (!filtersString) return {};

  const filters = {};
  const filterMap = {
    'High chair': 'high_chairs',
    'Baby change in women\'s room': 'baby_change_womens',
    'Baby change in men\'s room': 'baby_change_mens',
    'Baby change in unisex room': 'baby_change_unisex',
    'Kids\' menu': 'kids_menu',
    'Wheelchair access': 'wheelchair_access',
    'Outdoor seating': 'outdoor_seating',
    'Playground nearby': 'playground_nearby',
    'Small sharing plates': 'small_plates',
    'Vegetarian': 'vegetarian_options',
    'Vegan': 'vegan_options',
    'Gluten free': 'gluten_free_options',
    'Halal': 'halal',
    'Kosher': 'kosher',
    'Dairy Free': 'gluten_free_options',
    'Fun / Quirky': 'fun_quirky',
    'Cosy': 'relaxed',
    'Relaxed': 'relaxed',
    'Buzzy': 'buzzy',
    'Posh': 'posh',
    'Good for groups': 'good_for_groups',
    'Takeaway': 'takeaway',
    'Dog friendly': 'dog_friendly',
    'Friendly staff': 'friendly_staff',
    'Healthy': 'healthy_options',
    'Quick service': 'quick_service',
    'A/C': 'air_conditioning',
    'Kids coloring': 'kids_coloring',
    'Games available': 'games_available',
    'Kids play space': 'kids_play_space',
    'Kids potty/toilet': 'kids_potty_toilet',
    'Teen favourite': 'teen_favourite',
    'Free kids meal': 'free_kids_meal',
    '£1 kids meal': 'one_pound_kids_meal',
    'Tourist attraction nearby': 'tourist_attraction_nearby',
    'Pram storage': 'pram_storage'
  };

  const filterArray = filtersString.split(',').map(f => f.trim());

  filterArray.forEach(filter => {
    if (filterMap[filter]) {
      filters[filterMap[filter]] = true;
    }
  });

  return filters;
}

function createSlug(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

async function importRestaurants() {
  console.log('Starting restaurant import...\n');

  const csvPath = path.join(__dirname, '..', 'supabase', 'data', 'Nugget - StoreRocket Locations 3.csv');
  const csvContent = fs.readFileSync(csvPath, 'utf-8');
  const lines = csvContent.split('\n').filter(line => line.trim());

  const header = parseCSVLine(lines[0]);
  console.log(`Found ${lines.length - 1} restaurants in CSV\n`);

  const allRestaurants = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    try {
      const values = parseCSVLine(line);
      const row = {};
      header.forEach((key, index) => {
        row[key] = values[index] || '';
      });

      const filters = parseFilters(row.Filters);
      const slug = row.Slug || createSlug(row.Name);

      const restaurant = {
        name: row.Name,
        slug: slug,
        cuisine: 'Various',
        address: row['Full Address'] || `${row['Address Line 1']}, ${row.City}`,
        latitude: parseFloat(row.Lat) || 0,
        longitude: parseFloat(row.Lng) || 0,
        phone: row.Phone || null,
        description: row['Field: Details'] || null,
        image_url: row.Image || null,
        visible: row.Visible === '1',
        family_friendly: true,
        ...filters
      };

      allRestaurants.push(restaurant);
    } catch (error) {
      console.error(`  ❌ Error parsing line ${i}: ${error.message}`);
    }
  }

  console.log(`Parsed ${allRestaurants.length} restaurants\n`);
  console.log('Writing restaurants data to file for SQL import...\n');

  fs.writeFileSync(
    path.join(__dirname, 'parsed-restaurants.json'),
    JSON.stringify(allRestaurants, null, 2)
  );

  console.log('✅ Data parsed and saved to scripts/parsed-restaurants.json');
  console.log('\nTo complete the import, use the Supabase tools to insert this data.');
}

importRestaurants()
  .then(() => {
    console.log('\n✨ Import complete!');
    process.exit(0);
  })
  .catch(error => {
    console.error('\n❌ Import failed:', error);
    process.exit(1);
  });
