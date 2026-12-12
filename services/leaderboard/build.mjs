import { mkdir, cp, copyFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root=path.dirname(fileURLToPath(import.meta.url));
const out=path.join(root,'dist');
await mkdir(path.join(out,'server'),{recursive:true});
await copyFile(path.join(root,'worker.mjs'),path.join(out,'server','index.js'));
for (const directory of ['.openai','drizzle'])
  await cp(path.join(root,directory),path.join(out,directory),{recursive:true});
