const fs = require('fs');
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function importBatch(batchNumber) {
  const batchFile = `supabase/migrations/batches/batch_${String(batchNumber).padStart(2, '0')}.sql`;

  if (!fs.existsSync(batchFile)) {
    console.log(`Batch file ${batchFile} not found, skipping...`);
    return 0;
  }

  const sqlContent = fs.readFileSync(batchFile, 'utf8');
  const statements = sqlContent
    .split('\n')
    .filter(line => line.trim().startsWith('INSERT'))
    .map(line => line.trim());

  console.log(`\nImporting batch ${batchNumber}: ${statements.length} restaurants...`);

  let successCount = 0;
  let errorCount = 0;

  for (let i = 0; i < statements.length; i++) {
    const statement = statements[i];

    try {
      const { error } = await supabase.rpc('exec_sql', { sql_query: statement });

      if (error) {
        // Check if it's a duplicate - that's OK
        if (error.message && error.message.includes('duplicate')) {
          successCount++;
        } else {
          console.error(`  Error on statement ${i + 1}:`, error.message.substring(0, 100));
          errorCount++;
        }
      } else {
        successCount++;
      }
    } catch (err) {
      console.error(`  Exception on statement ${i + 1}:`, err.message.substring(0, 100));
      errorCount++;
    }

    // Progress indicator every 5 restaurants
    if ((i + 1) % 5 === 0) {
      process.stdout.write('.');
    }
  }

  console.log(`\n  ✓ Batch ${batchNumber}: ${successCount} success, ${errorCount} errors`);
  return successCount;
}

async function importNext50() {
  console.log('Starting import of next 50 restaurants...\n');

  let totalImported = 0;
  let batchNum = 33;

  // Import batches 33, 34, 35 (should give us ~50-60 restaurants)
  for (let i = 0; i < 3 && totalImported < 50; i++) {
    const imported = await importBatch(batchNum + i);
    totalImported += imported;
  }

  console.log(`\n✓ Import complete! Total imported: ${totalImported} restaurants`);

  // Check final count
  const { data, error } = await supabase
    .from('restaurants')
    .select('id', { count: 'exact', head: true });

  if (!error) {
    console.log(`\nTotal restaurants in database: ${data?.length || 'unknown'}`);
  }
}

importNext50().catch(console.error);
