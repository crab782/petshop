const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const sqlFile = path.join(__dirname, 'create-missing-tables.sql');
const sqlContent = fs.readFileSync(sqlFile, 'utf-8');

// Split SQL into individual CREATE TABLE statements
const statements = sqlContent.split(/(?=DROP TABLE IF EXISTS)/).filter(s => s.trim());

console.log(`Total SQL statements: ${statements.length}`);

// Execute in batches
const batchSize = 50;
const mysqlCmd = 'mysql -uroot -p123456 petshop';
let successCount = 0;
let errorCount = 0;
const errors = [];

for (let i = 0; i < statements.length; i += batchSize) {
  const batch = statements.slice(i, i + batchSize);
  const batchSql = batch.join('\n');
  
  // Extract table names for progress
  const tableNames = batch.map(s => {
    const match = s.match(/DROP TABLE IF EXISTS `(\w+)`/);
    return match ? match[1] : 'unknown';
  }).filter((v, idx, arr) => arr.indexOf(v) === idx);
  
  console.log(`\n[${Math.floor(i/batchSize) + 1}/${Math.ceil(statements.length/batchSize)}] Executing ${tableNames.length} tables: ${tableNames.join(', ')}`);
  
  try {
    const tempFile = path.join(__dirname, `_temp_batch_${Math.floor(i/batchSize)}.sql`);
    fs.writeFileSync(tempFile, 'SET NAMES utf8mb4;\nSET FOREIGN_KEY_CHECKS = 0;\n' + batchSql + '\nSET FOREIGN_KEY_CHECKS = 1;\n');
    
    execSync(`${mysqlCmd} < "${tempFile}"`, {
      stdio: 'inherit',
      encoding: 'utf-8'
    });
    
    fs.unlinkSync(tempFile);
    successCount += tableNames.length;
    console.log(`  ✓ Success: ${tableNames.length} tables created`);
  } catch (e) {
    errorCount++;
    errors.push(`Batch ${Math.floor(i/batchSize) + 1}: ${e.message}`);
    console.log(`  ✗ Error in batch`);
  }
}

console.log(`\n========================================`);
console.log(`Execution Summary`);
console.log(`========================================`);
console.log(`Tables created: ${successCount}`);
console.log(`Batch errors: ${errorCount}`);
if (errors.length > 0) {
  console.log(`Errors:`);
  errors.forEach(e => console.log(`  - ${e}`));
}
