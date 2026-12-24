import { build } from 'esbuild';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const read = file => readFile(file, 'utf8');
const { name, version } = JSON.parse(await read('package.json'));
const notices = name + '.LICENSE.txt';
const banner = [
    'Jitsi Meet Safe Hangup v' + version + ' | https://github.com/articks/' + name,
    'Jitsi Meet handset (Apache-2.0) — see ' + notices,
    await read('LICENSE')
].join('\n');
const sums = [];

await mkdir('dist', { recursive: true });
for (const minify of [false, true]) {
    const file = name + (minify ? '.min.js' : '.js');
    const outfile = 'dist/' + file;
    await build({
        entryPoints: ['src/index.ts'],
        outfile, minify, bundle: true, format: 'iife', platform: 'browser',
        target: ['chrome120', 'edge120', 'firefox115', 'safari16'],
        loader: { '.svg': 'text' },
        banner: { js: '/*!\n' + banner + '\n*/' },
        legalComments: 'none'
    });
    sums.push(createHash('sha256').update(await readFile(outfile)).digest('hex') + '  ' + file);
}
const license = await read('NOTICE') + '\n' + await read('LICENSE-JITSI');
await writeFile('dist/' + notices, license);
sums.push(createHash('sha256').update(license).digest('hex') + '  ' + notices);
await writeFile('dist/SHA256SUMS', sums.join('\n') + '\n');
