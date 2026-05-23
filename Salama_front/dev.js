#!/usr/bin/env node
// Quick launcher for Vite dev server
const { spawn } = require('child_process');
const path = require('path');

const vitePath = path.join(__dirname, 'node_modules', 'vite', 'bin', 'vite.mjs');
const child = spawn('node', [vitePath, '--port=3000', '--host=0.0.0.0']);

child.stdout.pipe(process.stdout);
child.stderr.pipe(process.stderr);
child.on('exit', (code) => process.exit(code));
