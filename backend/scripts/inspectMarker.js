// scripts/inspectMarker.js
'use strict';
const fs = require('fs');
const path = require('path');
const f = path.join(__dirname, '../../frontend/src/components/agents/AgentForm.jsx');
const c = fs.readFileSync(f, 'utf8');

// Find the "System Prompt" comment line
const idx = c.indexOf('System Prompt');
console.log('Found at index:', idx);
const snippet = c.slice(idx - 30, idx + 50);
console.log('Hex:', Buffer.from(snippet).toString('hex').match(/.{1,2}/g).join(' '));
console.log('Text:', JSON.stringify(snippet));
