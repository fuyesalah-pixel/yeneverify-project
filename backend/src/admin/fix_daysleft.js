const fs = require('fs');
const path = './admin.service.ts';
let content = fs.readFileSync(path, 'utf-8');
content = content.replace(/(s\.expires_at - now\(\)) AS "daysLeftRaw",\r?\n/g, '');
content = content.replace(/EXTRACT\(DAY FROM ms\."daysLeftRaw"\)::int AS "daysLeft",\r?\n/g, '');
fs.writeFileSync(path, content, 'utf-8');
console.log('Done');
