require('dotenv').config({ path: '.env' });
const fs = require('fs');
const path = require('path');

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

function escapeSQL(value) {
  if (value === null || value === undefined) {
    return 'NULL';
  }
  if (typeof value === 'boolean') {
    return value ? 'true' : 'false';
  }
  if (typeof value === 'number') {
    return value;
  }
  return "'" + String(value).replace(/'/g, "''") + "'";
}

async function parseRemainingRestaurants() {
  console.log('Starting to parse remaining restaurants from CSV...\n');

  const csvPath = path.join(__dirname, '..', 'supabase', 'data', 'Nugget - StoreRocket Locations.csv');
  const csvContent = fs.readFileSync(csvPath, 'utf-8');
  const lines = csvContent.split('\n').filter(line => line.trim());

  const header = parseCSVLine(lines[0]);
  console.log(`Total lines in CSV: ${lines.length} (including header)`);
  console.log(`Total restaurant records: ${lines.length - 1}\n`);

  const existingRestaurants = JSON.parse(
    fs.readFileSync(path.join(__dirname, 'parsed-restaurants.json'), 'utf-8')
  );
  console.log(`Already parsed: ${existingRestaurants.length} restaurants`);
  console.log(`Starting from line: ${existingRestaurants.length + 1}\n`);

  const newRestaurants = [];

  for (let i = existingRestaurants.length + 1; i < lines.length; i++) {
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
        visible: row.Visible === '1' ? true : null,
        family_friendly: true,
        ...filters
      };

      newRestaurants.push(restaurant);
    } catch (error) {
      console.error(`  ❌ Error parsing line ${i}: ${error.message}`);
    }
  }

  console.log(`✅ Parsed ${newRestaurants.length} new restaurants\n`);

  const allRestaurants = [...existingRestaurants, ...newRestaurants];
  fs.writeFileSync(
    path.join(__dirname, 'parsed-restaurants.json'),
    JSON.stringify(allRestaurants, null, 2)
  );
  console.log(`✅ Updated parsed-restaurants.json with all ${allRestaurants.length} restaurants\n`);

  return newRestaurants;
}

function generateBatchFiles(restaurants) {
  console.log('Generating batch SQL files...\n');

  const columns = [
    'name', 'slug', 'cuisine', 'address', 'latitude', 'longitude',
    'phone', 'description', 'image_url', 'visible', 'family_friendly',
    'high_chairs', 'baby_change_womens', 'baby_change_mens', 'baby_change_unisex',
    'kids_menu', 'wheelchair_access', 'outdoor_seating', 'playground_nearby',
    'small_plates', 'vegetarian_options', 'vegan_options', 'gluten_free_options',
    'halal', 'kosher', 'fun_quirky', 'relaxed', 'buzzy', 'posh',
    'good_for_groups', 'takeaway', 'dog_friendly', 'friendly_staff',
    'healthy_options', 'quick_service', 'air_conditioning', 'kids_coloring',
    'games_available', 'kids_play_space', 'kids_potty_toilet', 'teen_favourite',
    'free_kids_meal', 'one_pound_kids_meal', 'tourist_attraction_nearby', 'pram_storage'
  ];

  const batchSize = 20;
  let batchNumber = 31;
  const batchesDir = path.join(__dirname, '..', 'supabase', 'migrations', 'batches');

  if (!fs.existsSync(batchesDir)) {
    fs.mkdirSync(batchesDir, { recursive: true });
  }

  for (let i = 0; i < restaurants.length; i += batchSize) {
    const batch = restaurants.slice(i, Math.min(i + batchSize, restaurants.length));

    const insertStatements = batch.map(restaurant => {
      const values = columns.map(col => escapeSQL(restaurant[col] || null));
      return `INSERT INTO restaurants (${columns.join(', ')}) VALUES (${values.join(', ')}) ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name;`;
    }).join('\n');

    const sql = `-- Batch ${batchNumber}: Importing ${batch.length} restaurants

${insertStatements}`;

    const filename = `batch_${String(batchNumber).padStart(2, '0')}.sql`;
    const filepath = path.join(batchesDir, filename);

    fs.writeFileSync(filepath, sql);
    console.log(`✅ Created ${filename} (${batch.length} restaurants)`);

    batchNumber++;
  }

  console.log(`\n📊 Generated ${batchNumber - 31} batch files (batches 31-${batchNumber - 1})`);
  return batchNumber - 1;
}

async function main() {
  try {
    const newRestaurants = await parseRemainingRestaurants();
    const lastBatchNumber = generateBatchFiles(newRestaurants);

    console.log('\n' + '='.repeat(60));
    console.log('✨ SUCCESS! Import preparation complete');
    console.log('='.repeat(60));
    console.log(`\n📊 Summary:`);
    console.log(`   - New restaurants parsed: ${newRestaurants.length}`);
    console.log(`   - New batch files created: batches 31-${lastBatchNumber}`);
    console.log(`   - Batch size: 20 restaurants each`);
    console.log(`   - Total restaurants in system: ${newRestaurants.length + 299}`);
    console.log(`\n📁 Files updated:`);
    console.log(`   - scripts/parsed-restaurants.json (all 587 restaurants)`);
    console.log(`   - supabase/migrations/batches/batch_31.sql through batch_${lastBatchNumber}.sql`);
    console.log(`\n🚀 Next step: Run import-all-batches.js to import all batches`);
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    process.exit(1);
  }
}

main();
