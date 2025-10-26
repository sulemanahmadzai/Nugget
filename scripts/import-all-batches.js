const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function importBatch(batchNumber) {
  const batchFile = path.join(__dirname, '../supabase/migrations/batches', `batch_${batchNumber.toString().padStart(2, '0')}.sql`);

  if (!fs.existsSync(batchFile)) {
    console.log(`Batch ${batchNumber} file not found, skipping...`);
    return false;
  }

  const sql = fs.readFileSync(batchFile, 'utf8');
  const statements = sql.split('\n').filter(line => line.trim().startsWith('INSERT'));

  console.log(`Importing batch ${batchNumber} (${statements.length} restaurants)...`);

  for (const statement of statements) {
    try {
      const { error } = await supabase.rpc('exec_sql', { sql_query: statement });
      if (error) {
        console.error(`Error in batch ${batchNumber}:`, error.message);
      }
    } catch (err) {
      console.error(`Exception in batch ${batchNumber}:`, err.message);
    }
  }

  return true;
}

async function main() {
  console.log('Starting restaurant data import...\n');

  let totalImported = 0;
  for (let i = 1; i <= 45; i++) {
    const imported = await importBatch(i);
    if (imported) {
      totalImported++;
      console.log(`✓ Batch ${i} completed\n`);
    }
  }

  const { data, error } = await supabase
    .from('restaurants')
    .select('count');

  if (!error && data) {
    console.log(`\nImport complete! Total restaurants in database: ${data[0].count}`);
  }

  console.log(`Processed ${totalImported} batches`);
}

main().catch(console.error);