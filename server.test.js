const { test } = require('node:test');
const assert = require('node:assert');
const http = require('node:http');
const { createServer } = require('./server');

async function withServer(commitValue, fn) {
  const server = commitValue === undefined ? createServer() : createServer(commitValue);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    return await fn(base);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test('GET / zwraca HTML z h1 i commitem zgodnym z /asf-version.json', async () => {
  await withServer('abc123', async (base) => {
    const res = await fetch(`${base}/`);
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.headers.get('content-type'), 'text/html; charset=utf-8');
    const body = await res.text();
    assert.ok(body.includes('<h1>ASF E9 test app</h1>'));
    const { commit } = await (await fetch(`${base}/asf-version.json`)).json();
    assert.strictEqual(commit, 'abc123');
    assert.ok(body.includes(`<code>${commit}</code>`));
  });
});

test('GET /?x=1 również zwraca stronę główną', async () => {
  await withServer('abc123', async (base) => {
    const res = await fetch(`${base}/?x=1`);
    assert.strictEqual(res.headers.get('content-type'), 'text/html; charset=utf-8');
  });
});

test('commit jest escapowany w HTML', async () => {
  await withServer('<script>"a"&\'b\'</script>', async (base) => {
    const body = await (await fetch(`${base}/`)).text();
    assert.ok(!body.includes('<script>'));
    assert.ok(body.includes('&lt;script&gt;&quot;a&quot;&amp;&#39;b&#39;&lt;/script&gt;'));
  });
});

test('domyślny commit to "unknown" bez APP_COMMIT', async () => {
  const previous = process.env.APP_COMMIT;
  delete process.env.APP_COMMIT;
  const modulePath = require.resolve('./server');
  delete require.cache[modulePath];
  const fresh = require('./server');
  if (previous === undefined) delete process.env.APP_COMMIT; else process.env.APP_COMMIT = previous;
  delete require.cache[modulePath];

  const server = fresh.createServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    const body = await (await fetch(`${base}/`)).text();
    assert.ok(body.includes('<code>unknown</code>'));
    assert.deepStrictEqual(await (await fetch(`${base}/asf-version.json`)).json(), { commit: 'unknown' });
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('żądanie GET // nie przerywa serwera i zwraca 404 text/plain', async () => {
  await withServer('abc123', async (base) => {
    const { port } = new URL(base);
    const res = await new Promise((resolve, reject) => {
      http.get({ host: '127.0.0.1', port, path: '//' }, (r) => {
        let data = '';
        r.on('data', (c) => { data += c; });
        r.on('end', () => resolve({ status: r.statusCode, type: r.headers['content-type'], data }));
      }).on('error', reject);
    });
    assert.strictEqual(res.status, 404);
    assert.strictEqual(res.type, 'text/plain; charset=utf-8');
    assert.strictEqual(res.data, 'Not Found');
  });
});

test('/health zwraca JSON ze statusem i commitem', async () => {
  await withServer('abc123', async (base) => {
    const res = await fetch(`${base}/health`);
    assert.strictEqual(res.status, 200);
    assert.ok(res.headers.get('content-type').includes('application/json'));
    assert.deepStrictEqual(await res.json(), { status: 'ok', commit: 'abc123' });
  });
});

test('/asf-version.json bez zmian', async () => {
  await withServer('abc123', async (base) => {
    const res = await fetch(`${base}/asf-version.json`);
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.headers.get('content-type'), 'application/json');
    assert.strictEqual(res.headers.get('cache-control'), 'no-store');
    assert.deepStrictEqual(await res.json(), { commit: 'abc123' });
  });
});

test('nieznana ścieżka zwraca 404 text/plain bez numeru commita', async () => {
  await withServer('abc123', async (base) => {
    const res = await fetch(`${base}/nie-ma-takiej`);
    assert.strictEqual(res.status, 404);
    assert.strictEqual(res.headers.get('content-type'), 'text/plain; charset=utf-8');
    assert.strictEqual(await res.text(), 'Not Found');
  });
});
