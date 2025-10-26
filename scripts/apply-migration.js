const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

require('dotenv').config({ path: path.join(__dirname, '../.env') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase credentials');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function applyMigration() {
  console.log('Reading migration file...');
  const migrationPath = path.join(__dirname, '../supabase/migrations/20251012000000_import_csv_restaurants.sql');
  const migrationContent = fs.readFileSync(migrationPath, 'utf-8');

  const insertStatements = migrationContent
    .split('\n')
    .filter(line => line.trim().startsWith('INSERT INTO restaurants'));

  console.log(`Found ${insertStatements.length} INSERT statements`);
  console.log('Starting migration...\n');

  let successCount = 0;
  let errorCount = 0;

  for (let i = 0; i < insertStatements.length; i++) {
    const statement = insertStatements[i];

    try {
      const { error } = await supabase.rpc('exec_sql', { sql: statement });

      if (error) throw error;

      successCount++;
      if ((i + 1) % 10 === 0) {
        console.log(`Processed ${i + 1}/${insertStatements.length} records...`);
      }
    } catch (error) {
      errorCount++;
      console.error(`Error on statement ${i + 1}:`, error.message);
    }
  }

  console.log(`\nMigration complete!`);
  console.log(`Success: ${successCount}`);
  console.log(`Errors: ${errorCount}`);
}

applyMigration().catch(console.error);
