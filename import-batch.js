const fs = require('fs');
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function importRestaurants() {
  const sqlFile = fs.readFileSync('/tmp/import_50.sql', 'utf8');
  const statements = sqlFile.split(';').filter(s => s.trim().length > 0);

  console.log(`Importing ${statements.length} restaurants...`);

  let successCount = 0;
  let errorCount = 0;

  for (let i = 0; i < statements.length; i++) {
    const sql = statements[i].trim() + ';';
    try {
      const { error } = await supabase.rpc('exec_sql', { sql_query: sql });
      if (error) {
        console.error(`Error on statement ${i + 1}:`, error.message);
        errorCount++;
      } else {
        successCount++;
        if ((i + 1) % 10 === 0) {
          console.log(`Processed ${i + 1}/${statements.length}...`);
        }
      }
    } catch (err) {
      console.error(`Exception on statement ${i + 1}:`, err.message);
      errorCount++;
    }
  }

  console.log(`\nImport complete!`);
  console.log(`Success: ${successCount}`);
  console.log(`Errors: ${errorCount}`);
}

importRestaurants().catch(console.error);
