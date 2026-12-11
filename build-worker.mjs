import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { dirname, extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { exercises, sessionTypes } from './dist/workouts.mjs';
import { socialPreviewMetadata } from './worker/google-auth.mjs';

const project = dirname(fileURLToPath(import.meta.url));
const distribution = resolve(project, 'dist');
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};
const files = [
  ...(await readdir(distribution, { withFileTypes: true })).filter(entry => entry.isFile()).map(entry => entry.name),
  ...(await readdir(resolve(distribution, 'assets'))).map(name => `assets/${name}`),
];
const assets = {};
for (const file of files) {
  const type = types[extname(file)];
  if (!type) continue;
  const contents = await readFile(resolve(distribution, file));
  if (file === 'index.html') {
    const template = contents.toString('utf8');
    const encodePage = path => Buffer.from(
      template.replace('<!-- social preview metadata -->', socialPreviewMetadata(path)),
    ).toString('base64');
    assets['/index.html'] = [type, encodePage('/')];
    assets['/guest'] = [type, encodePage('/guest')];
  } else {
    assets[`/${file}`] = [type, contents.toString('base64')];
  }
}
const google = await readFile(resolve(project, 'worker/google-auth.mjs'), 'utf8');
const worker = (await readFile(resolve(project, 'worker/index.mjs'), 'utf8'))
  .replace(/^import \{[\s\S]*?\} from '\.\/google-auth\.mjs';\s*/, '');
const output = resolve(distribution, 'server');
await mkdir(output, { recursive: true });
const exercisesForLog = JSON.stringify(Object.keys(exercises));
const typesForLog = JSON.stringify(Object.keys(sessionTypes));
await writeFile(resolve(output, 'index.js'), `${google}\n${worker}\nexport default gymShuffleWorker(${JSON.stringify(assets)}, ${exercisesForLog}, ${typesForLog});\n`);
