const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase credentials!');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function parseAndInsert(sqlStatement) {
  const valuesMatch = sqlStatement.match(/VALUES\s*\((.*?)\)\s*ON CONFLICT/s);
  if (!valuesMatch) {
    console.error('Could not parse SQL statement');
    return false;
  }

  const values = valuesMatch[1];
  const parts = [];
  let current = '';
  let inQuote = false;
  let quoteChar = null;

  for (let i = 0; i < values.length; i++) {
    const char = values[i];

    if ((char === "'" || char === '"') && (i === 0 || values[i - 1] !== '\\')) {
      if (!inQuote) {
        inQuote = true;
        quoteChar = char;
      } else if (char === quoteChar) {
        inQuote = false;
        quoteChar = null;
      }
    }

    if (char === ',' && !inQuote) {
      parts.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  if (current) parts.push(current.trim());

  const columnNames = ['name', 'slug', 'cuisine', 'address', 'latitude', 'longitude', 'phone', 'description', 'image_url', 'visible', 'family_friendly', 'high_chairs', 'baby_change_womens', 'baby_change_mens', 'baby_change_unisex', 'kids_menu', 'wheelchair_access', 'outdoor_seating', 'playground_nearby', 'small_plates', 'vegetarian_options', 'vegan_options', 'gluten_free_options', 'halal', 'kosher', 'fun_quirky', 'relaxed', 'buzzy', 'posh', 'good_for_groups', 'takeaway', 'dog_friendly', 'friendly_staff', 'healthy_options', 'quick_service', 'air_conditioning', 'kids_coloring', 'games_available', 'kids_play_space', 'kids_potty_toilet', 'teen_favourite', 'free_kids_meal', 'one_pound_kids_meal', 'tourist_attraction_nearby', 'pram_storage'];

  const restaurant = {};
  for (let i = 0; i < columnNames.length && i < parts.length; i++) {
    let value = parts[i];

    if (value === 'NULL') {
      restaurant[columnNames[i]] = null;
    } else if (value === 'true') {
      restaurant[columnNames[i]] = true;
    } else if (value === 'false') {
      restaurant[columnNames[i]] = false;
    } else if (value.startsWith("'") && value.endsWith("'")) {
      restaurant[columnNames[i]] = value.slice(1, -1).replace(/''/g, "'");
    } else {
      const num = parseFloat(value);
      restaurant[columnNames[i]] = isNaN(num) ? value : num;
    }
  }

  const { data, error } = await supabase
    .from('restaurants')
    .upsert(restaurant, { onConflict: 'slug' });

  if (error) {
    console.error(`Error inserting ${restaurant.name}:`, error.message);
    return false;
  }

  return true;
}

async function importBatch(batchNum) {
  const batchFile = path.join(__dirname, '../supabase/migrations/batches', `batch_${batchNum.toString().padStart(2, '0')}.sql`);

  if (!fs.existsSync(batchFile)) {
    return 0;
  }

  const content = fs.readFileSync(batchFile, 'utf8');
  const statements = content.split('\n').filter(line => line.trim().startsWith('INSERT'));

  let success = 0;
  for (const stmt of statements) {
    if (await parseAndInsert(stmt)) {
      success++;
    }
  }

  return success;
}

async function main() {
  console.log('Starting import...\n');

  let total = 0;
  for (let i = 1; i <= 30; i++) {
    const count = await importBatch(i);
    if (count > 0) {
      total += count;
      console.log(`✓ Batch ${i}: ${count} restaurants`);
    }
  }

  console.log(`\n✅ Import complete! Imported ${total} restaurants`);

  const { count, error } = await supabase
    .from('restaurants')
    .select('*', { count: 'exact', head: true });

  if (!error) {
    console.log(`Total in database: ${count}`);
  }
}

main().catch(console.error);