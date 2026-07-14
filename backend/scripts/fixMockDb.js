/**
 * scripts/fixMockDb.js
 * Escapes ${ and ${{ patterns inside aiResponse template literal strings
 * so Node.js does not try to evaluate them as JavaScript expressions.
 *
 * Strategy: replace every unescaped ${ with \${ in the entire file.
 * The module-level template literals in mockDb.js do NOT use ${ expressions,
 * so this replacement is safe for the whole file.
 */
const fs   = require('fs');
const path = require('path');

const file    = path.join(__dirname, '../data/mockDb.js');
let   content = fs.readFileSync(file, 'utf8');

// Count unescaped ${ occurrences (not already preceded by \)
const matches = content.match(/(?<!\\)\$\{/g) || [];

// Escape every unescaped ${
content = content.replace(/(?<!\\)\$\{/g, '\\${');

fs.writeFileSync(file, content, 'utf8');
console.log('Fixed: escaped ' + matches.length + ' occurrence(s) of ${ in ' + file);

