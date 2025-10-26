require('dotenv').config({ path: '.env' });
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Supabase credentials not found in .env file');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function importRestaurantsFromJSON(startIndex, endIndex) {
  console.log(`\n📦 Importing restaurants ${startIndex + 1} to ${endIndex}...`);

  const allRestaurants = JSON.parse(
    fs.readFileSync(path.join(__dirname, 'parsed-restaurants.json'), 'utf-8')
  );

  const batch = allRestaurants.slice(startIndex, endIndex);

  if (batch.length === 0) {
    console.log('No restaurants to import in this range.');
    return 0;
  }

  let successCount = 0;
  let errorCount = 0;

  for (const restaurant of batch) {
    try {
      const { error } = await supabase
        .from('restaurants')
        .upsert(restaurant, {
          onConflict: 'slug',
          ignoreDuplicates: false
        });

      if (error) {
        console.error(`  ❌ Error inserting ${restaurant.name}: ${error.message}`);
        errorCount++;
      } else {
        successCount++;
      }
    } catch (err) {
      console.error(`  ❌ Exception for ${restaurant.name}: ${err.message}`);
      errorCount++;
    }
  }

  console.log(`  ✅ Successfully imported: ${successCount}`);
  if (errorCount > 0) {
    console.log(`  ❌ Failed: ${errorCount}`);
  }

  return successCount;
}

async function main() {
  console.log('🚀 Starting restaurant import from parsed JSON...\n');

  const allRestaurants = JSON.parse(
    fs.readFileSync(path.join(__dirname, 'parsed-restaurants.json'), 'utf-8')
  );

  console.log(`📊 Total restaurants to process: ${allRestaurants.length}`);

  let totalImported = 0;
  const batchSize = 20;

  for (let i = 0; i < allRestaurants.length; i += batchSize) {
    const endIndex = Math.min(i + batchSize, allRestaurants.length);
    const imported = await importRestaurantsFromJSON(i, endIndex);
    totalImported += imported;

    await new Promise(resolve => setTimeout(resolve, 100));
  }

  console.log('\n' + '='.repeat(60));
  console.log('✨ Import process complete!');
  console.log('='.repeat(60));

  const { data, error } = await supabase
    .from('restaurants')
    .select('count', { count: 'exact', head: true });

  if (!error && data !== null) {
    console.log(`\n📊 Total restaurants now in database: ${data.count || 0}`);
  }

  console.log(`✅ Successfully processed: ${totalImported} restaurants`);
}

main()
  .then(() => {
    console.log('\n✅ Done!');
    process.exit(0);
  })
  .catch(error => {
    console.error('\n❌ Fatal error:', error.message);
    process.exit(1);
  });
