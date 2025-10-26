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

function generateInsertStatement(restaurant) {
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

  const values = columns.map(col => escapeSQL(restaurant[col] || null));

  return `INSERT INTO restaurants (${columns.join(', ')}) VALUES (${values.join(', ')}) ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name;`;
}

const batchSize = 10;
const batches = [];

for (let i = 0; i < restaurants.length; i += batchSize) {
  const batch = restaurants.slice(i, i + batchSize);
  const batchSQL = batch.map(r => generateInsertStatement(r)).join('\n');
  batches.push({
    number: Math.floor(i / batchSize) + 1,
    sql: batchSQL,
    count: batch.length
  });
}

const outputDir = path.join(__dirname, '..', 'supabase', 'migrations', 'batches');
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

batches.forEach(batch => {
  const filename = `batch_${String(batch.number).padStart(2, '0')}.sql`;
  fs.writeFileSync(
    path.join(outputDir, filename),
    `-- Batch ${batch.number}: Importing ${batch.count} restaurants\n\n${batch.sql}\n`
  );
});

console.log(`✅ Generated ${batches.length} SQL batch files in supabase/migrations/batches/`);
console.log(`   Total restaurants: ${restaurants.length}`);
