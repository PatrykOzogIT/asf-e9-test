// Minimalna aplikacja testowa E9 (bez zależności): strona główna + punkt wersji dla platformy ASF.
const http = require('node:http');
const port = Number(process.env.PORT || 10000);
const commit = process.env.APP_COMMIT || 'unknown';
http.createServer((req, res) => {
  if (req.url === '/asf-version.json') {
    res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' });
    return res.end(JSON.stringify({ commit }));
  }
  if (req.url === '/health') { res.writeHead(200); return res.end('ok'); }
  res.writeHead(200, { 'content-type': 'text/plain; charset=utf-8' });
  res.end(`ASF E9 test app, commit ${commit}\n`);
}).listen(port, () => console.log(`listening on ${port}, commit ${commit}`));
