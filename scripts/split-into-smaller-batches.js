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

const batchSize = 50; // 50 restaurants per batch
let batchCount = 0;

for (let i = 0; i < restaurants.length; i += batchSize) {
  const batch = restaurants.slice(i, Math.min(i + batchSize, restaurants.length));
  batchCount++;

  const valueRows = batch.map(restaurant => {
    const values = columns.map(col => escapeSQL(restaurant[col] || null));
    return `(${values.join(', ')})`;
  }).join(',\n');

  const sql = `/*\n  # Import Batch ${batchCount}: Restaurants ${i + 1} to ${i + batch.length}\n  \n  Names: ${batch.map(r => r.name).slice(0, 5).join(', ')}${batch.length > 5 ? '...' : ''}\n*/\n\nINSERT INTO restaurants (${columns.join(', ')}) VALUES\n${valueRows}\nON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name;`;

  const filename = `import_batch_${String(batchCount).padStart(2, '0')}.sql`;
  const filepath = path.join(__dirname, filename);

  fs.writeFileSync(filepath, sql);
  console.log(`✅ Created ${filename} (${batch.length} restaurants)`);
}

console.log(`\n📊 Generated ${batchCount} batch files`);
console.log(`   Total restaurants: ${restaurants.length}`);
console.log(`\nFiles created in scripts/ directory`);
