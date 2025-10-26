const fs = require('fs');
const path = require('path');

const restaurants = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'parsed-restaurants.json'), 'utf-8')
);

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

console.log('Generating import commands for Supabase MCP tool...\n');
console.log(`Total restaurants to import: ${restaurants.length}\n`);
console.log('Copy and paste each batch command below into the Supabase execute_sql tool:\n');
console.log('='.repeat(80));

const batchSize = 10;
for (let i = 0; i < restaurants.length; i += batchSize) {
  const batch = restaurants.slice(i, Math.min(i + batchSize, restaurants.length));
  const batchNumber = Math.floor(i / batchSize) + 1;

  console.log(`\n\n-- BATCH ${batchNumber}: Restaurants ${i + 1} to ${i + batch.length}`);
  console.log('-- Names: ' + batch.map(r => r.name).join(', '));

  const valueRows = batch.map(restaurant => {
    const values = columns.map(col => escapeSQL(restaurant[col] || null));
    return `(${values.join(', ')})`;
  }).join(',\n');

  const sql = `INSERT INTO restaurants (${columns.join(', ')}) VALUES\n${valueRows}\nON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name;`;

  console.log('\n' + sql);
  console.log('\n' + '='.repeat(80));
}

console.log('\n\nImport Complete Instructions:');
console.log('1. Copy each batch SQL command above');
console.log('2. Use the mcp__supabase__execute_sql tool to run each batch');
console.log('3. Verify success after each batch before proceeding to the next\n');
