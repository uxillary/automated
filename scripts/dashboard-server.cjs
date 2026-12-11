'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../docs');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.csv': 'text/csv', '.txt': 'text/plain' };

function createServer() {
  return http.createServer((request, response) => {
    try {
      const url = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
      if (!url.startsWith('/automated/')) { response.writeHead(404).end(); return; }
      let file = path.resolve(root, url.slice('/automated/'.length) || 'index.html');
      if (!file.startsWith(root + path.sep)) { response.writeHead(403).end(); return; }
      if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
      if (!fs.existsSync(file)) { response.writeHead(404).end(); return; }
      response.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      response.end(fs.readFileSync(file));
    } catch { response.writeHead(400).end(); }
  });
}
module.exports = { createServer };
if (require.main === module) createServer().listen(4182, '127.0.0.1', () => console.log('Dashboard: http://127.0.0.1:4182/automated/'));
