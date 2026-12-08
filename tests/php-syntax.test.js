import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import phpParser from 'php-parser';

const engine = new phpParser.Engine({
  parser: { extractDoc: false, php7: true, suppressErrors: false },
  ast: { withPositions: true },
});

test('cPanel PHP API, private config template, and staff CLI parse successfully', async () => {
  for (const file of ['../public/api.php', '../backend/config.example.php', '../backend/create-platform-user.php']) {
    const path = new URL(file, import.meta.url);
    const source = await readFile(path, 'utf8');
    assert.doesNotThrow(() => engine.parseCode(source, path.pathname), file);
  }
});
