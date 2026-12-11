'use strict';
// Compare the exact artifacts inventoried before M08.3; this never writes data files.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const root = path.resolve(__dirname, '../..');
function compareInventory(inventory, directory = root) {
  if (inventory?.version !== 1 || !Array.isArray(inventory.files)) throw new Error('Invalid checksum inventory');
  return inventory.files.map(entry => {
    const file = path.resolve(directory, entry.file);
    if (!file.startsWith(path.resolve(directory) + path.sep)) throw new Error('Inventory path escapes workspace');
    const exists = fs.existsSync(file), data = exists ? fs.readFileSync(file) : null;
    const sha256 = data ? crypto.createHash('sha256').update(data).digest('hex') : null;
    return { file: entry.file, beforeSha256: entry.sha256, afterSha256: sha256, bytes: data?.length ?? null, unchanged: entry.sha256 === sha256 };
  });
}
module.exports = { compareInventory };
if (require.main === module) {
  const inventory = JSON.parse(fs.readFileSync(path.join(root, 'planning/M08.3/checksums-before.json'), 'utf8'));
  const files = compareInventory(inventory), changed = files.filter(file => !file.unchanged);
  console.log(JSON.stringify({ checked: files.length, unchanged: files.length - changed.length, changed }, null, 2));
  if (changed.length) process.exitCode = 1;
}
