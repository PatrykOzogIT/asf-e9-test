// Minimalna aplikacja testowa E9 (bez zależności): strona główna + punkt wersji dla platformy ASF.
const http = require('node:http');
const port = Number(process.env.PORT || 10000);
const commit = process.env.APP_COMMIT || 'unknown';

const escapeHtml = (value) => String(value)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

const renderHome = (commitValue) =>
  '<!doctype html><html lang="pl"><head><meta charset="utf-8"><title>ASF E9 test app</title></head>'
  + `<body><h1>ASF E9 test app</h1><p>Commit: <code>${escapeHtml(commitValue)}</code></p></body></html>`;

function createServer(commitValue = commit) {
  return http.createServer((req, res) => {
    if (req.url === '/asf-version.json') {
      res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' });
      return res.end(JSON.stringify({ commit: commitValue }));
    }
    if (req.url === '/health') {
      res.writeHead(200, { 'content-type': 'application/json' });
      return res.end(JSON.stringify({ status: 'ok', commit: commitValue }));
    }
    if (req.url.split('?')[0] === '/') {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      return res.end(renderHome(commitValue));
    }
    res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
  });
}

if (require.main === module) {
  createServer().listen(port, () => console.log(`listening on ${port}, commit ${commit}`));
}

module.exports = { createServer };
