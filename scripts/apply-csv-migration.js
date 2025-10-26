const fs = require('fs');
const path = require('path');

const migrationPath = path.join(__dirname, '../supabase/migrations/20251012000000_import_csv_restaurants.sql');
const migrationContent = fs.readFileSync(migrationPath, 'utf-8');

const insertStatements = migrationContent
  .split('\n\n')
  .filter(line => line.trim().startsWith('INSERT INTO restaurants'));

console.log(`Found ${insertStatements.length} INSERT statements`);

const batchSize = 50;
const batches = [];

for (let i = 0; i < insertStatements.length; i += batchSize) {
  const batch = insertStatements.slice(i, i + batchSize);
  batches.push(batch.join('\n\n'));
}

console.log(`Split into ${batches.length} batches of up to ${batchSize} statements each`);

const outputDir = path.join(__dirname, '../supabase/migrations/batches');
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

batches.forEach((batch, index) => {
  const filename = path.join(outputDir, `batch_${String(index + 1).padStart(2, '0')}.sql`);
  fs.writeFileSync(filename, batch);
  console.log(`Created ${filename}`);
});

console.log('\nBatch files created successfully!');
console.log('You can now apply them one at a time using the Supabase MCP tool.');
