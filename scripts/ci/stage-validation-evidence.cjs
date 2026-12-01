'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const changed = execFileSync('git', [
  'ls-files', '--modified', '--others', '-z', '--', 'validation-evidence/'
], { encoding: 'utf8' }).split('\0').filter(Boolean);

function collect(source, relativePath) {
  if (!fs.existsSync(source)) return;
  const destination = path.join('ci-artifacts', relativePath);
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.cpSync(source, destination, { recursive: true });
}

for (const file of new Set(changed)) collect(file, file);
for (const diagnostic of ['lumenfall-collection-price', 'lumenfall-dom.html', 'lumenfall-chrome.log', 'lumenfall-http.log']) {
  collect(path.posix.join('/tmp', diagnostic), path.join('tmp', diagnostic));
}
