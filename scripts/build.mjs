import { build } from 'esbuild';
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const read = file => readFile(file, 'utf8');
const { name, version } = JSON.parse(await read('package.json'));
const banner = ['Jitsi Meet Safe Hangup v' + version, await read('NOTICE'), await read('LICENSE'),
    await read('LICENSE-JITSI')].join('\n');
const sums = [];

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
await writeFile('dist/SHA256SUMS', sums.join('\n') + '\n');
