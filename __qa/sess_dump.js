const fs = require('fs');
const path = process.env.USERPROFILE + '/.cline/data/sessions/1792480600366_38984/1792480600366_38984.messages.json';
const j = JSON.parse(fs.readFileSync(path, 'utf8'));
const mode = process.argv[2] || 'assistant';
const from = parseInt(process.argv[3] || '0', 10);
const to = parseInt(process.argv[4] || String(j.messages.length), 10);
const out = [];
j.messages.forEach((m, i) => {
  if (i < from || i > to) return;
  if (mode !== 'all' && m.role !== mode) return;
  for (const c of (m.content || [])) {
    if (c.type === 'text' && c.text && c.text.trim()) {
      out.push('=== ' + i + ' ' + m.role + ' ===\n' + c.text.slice(0, 3000));
    } else if (c.type === 'tool_use') {
      out.push('=== ' + i + ' TOOL ' + c.name + ' ===\n' + JSON.stringify(c.input).slice(0, 1200));
    }
  }
});
console.log(out.join('\n\n'));
