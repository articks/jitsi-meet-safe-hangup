import { strict as assert } from 'node:assert';
import { readFile } from 'node:fs/promises';
import { JSDOM } from 'jsdom';
import { createHash } from 'node:crypto';

const { version, name } = JSON.parse(await readFile('package.json', 'utf8'));
const sums = await readFile('dist/SHA256SUMS', 'utf8');
const licenseFile = name + '.LICENSE.txt';
const license = await readFile('dist/' + licenseFile, 'utf8');
const notice = await readFile('NOTICE', 'utf8');
const upstream = await readFile('LICENSE-JITSI', 'utf8');
assert.equal(license, notice + '\n' + upstream);
assert(sums.includes(createHash('sha256').update(license).digest('hex') + '  ' + licenseFile));
for (const file of [name + '.js', name + '.min.js']) {
    const js = await readFile('dist/' + file, 'utf8');
    assert(sums.includes(createHash('sha256').update(js).digest('hex') + '  ' + file));
    const header = js.slice(0, js.indexOf('*/') + 2);
    assert(header.includes(await readFile('LICENSE', 'utf8')));
    assert(header.includes('Apache-2.0') && header.includes(licenseFile));
    assert(!js.includes(notice) && !js.includes(upstream));
    assert(Buffer.byteLength(header) < 1500, 'Unexpectedly large license header');
    const { window: w } = new JSDOM('<div id="new-toolbox"><div class="toolbox-content-items"></div></div><iframe></iframe>',
        { url: 'https://localhost/test', runScripts: 'outside-only' });
    const frame = w.frames[0];
    frame.eval(js);
    assert.equal(frame.JitsiSafeHangup, undefined);
    const calls = [];
    let list = ['chat', 'hangup'];
    w.APP = {
        store: {
            subscribe: () => () => {},
            getState: () => ({ 'features/toolbox': { toolbarButtons: list } }),
            dispatch: action => { list = action.toolbarButtons; }
        },
        conference: { hangup: value => calls.push(value) }
    };
    w.eval(js);
    w.eval(js);
    assert.equal(w.JitsiSafeHangup.getVersion(), version);
    assert.deepEqual([...list], ['chat']);
    const icons = w.document.querySelectorAll('.hangup-button svg path');
    assert.equal(icons.length, 1);
    icons[0].dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
    assert.deepEqual(calls, [false]);
    w.JitsiSafeHangup.destroy();
    assert.deepEqual(list, ['chat', 'hangup']);
    w.close();
    console.log(file, 'OK');
}
