const fs = require('fs');
const path = require('path');

const allRestaurants = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'parsed-restaurants.json'), 'utf-8')
);

// We already have restaurants 0-299 (300 total)
// We need to import 300-587 (288 restaurants)
const remaining = allRestaurants.slice(300);

console.log(`Found ${remaining.length} restaurants to import (indices 300-587)`);
console.log(`First restaurant: ${remaining[0].name}`);
console.log(`Last restaurant: ${remaining[remaining.length - 1].name}`);

// Save as a separate file for easy access
fs.writeFileSync(
  path.join(__dirname, 'remaining-restaurants.json'),
  JSON.stringify(remaining, null, 2)
);

console.log('\n✅ Saved remaining restaurants to remaining-restaurants.json');
console.log(`Total: ${remaining.length} restaurants`);
