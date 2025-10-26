const fs = require('fs');
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function importRestaurants() {
  const sqlFile = fs.readFileSync('/tmp/combined_batch.sql', 'utf8');
  const statements = sqlFile.trim().split('\n').filter(s => s.trim().length > 0);

  console.log(`\nImporting ${statements.length} restaurants...`);

  let successCount = 0;
  let errorCount = 0;
  const errors = [];

  for (let i = 0; i < Math.min(50, statements.length); i++) {
    const statement = statements[i].trim();

    try {
      // Parse the restaurant name from the INSERT statement
      const nameMatch = statement.match(/VALUES \('([^']+)'/);
      const restaurantName = nameMatch ? nameMatch[1] : `Restaurant ${i + 1}`;

      // Execute the INSERT using MCP execute_sql
      const { error } = await supabase
        .from('restaurants')
        .upsert([parseRestaurantFromSQL(statement)])
        .select();

      if (error) {
        errorCount++;
        errors.push({ index: i + 1, name: restaurantName, error: error.message.substring(0, 100) });
      } else {
        successCount++;
        if ((i + 1) % 10 === 0) {
          console.log(`  ✓ Imported ${i + 1}/50...`);
        }
      }
    } catch (err) {
      errorCount++;
      errors.push({ index: i + 1, error: err.message.substring(0, 100) });
    }
  }

  console.log(`\n✅ Import complete!`);
  console.log(`   Success: ${successCount}`);
  console.log(`   Errors: ${errorCount}`);

  if (errors.length > 0 && errors.length <= 5) {
    console.log(`\nFirst few errors:`);
    errors.slice(0, 5).forEach(e => {
      console.log(`  - ${e.index}: ${e.error}`);
    });
  }

  // Check final count
  const { count, error } = await supabase
    .from('restaurants')
    .select('*', { count: 'exact', head: true });

  if (!error) {
    console.log(`\n📊 Total restaurants in database: ${count}`);
  }
}

function parseRestaurantFromSQL(sql) {
  // This is a simplified parser - we'll actually just execute the raw SQL
  throw new Error('Cannot parse - need raw SQL execution');
}

importRestaurants().catch(console.error);
