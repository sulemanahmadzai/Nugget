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

const valueRows = restaurants.map(restaurant => {
  const values = columns.map(col => escapeSQL(restaurant[col] || null));
  return `(${values.join(', ')})`;
}).join(',\n');

const sql = `INSERT INTO restaurants (${columns.join(', ')}) VALUES\n${valueRows}\nON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name;`;

const outputFile = path.join(__dirname, '..', 'supabase', 'migrations', 'import_all_restaurants_bulk.sql');
fs.writeFileSync(
  outputFile,
  `/*\n  # Bulk Import All ${restaurants.length} Restaurants\n  \n  Imported from Nugget - StoreRocket Locations 3.csv\n*/\n\n${sql}\n`
);

console.log(`✅ Generated bulk import SQL file:`);
console.log(`   ${outputFile}`);
console.log(`\n📊 Total restaurants: ${restaurants.length}`);
console.log(`\nTo import, use: mcp__supabase__apply_migration with this file's content`);
