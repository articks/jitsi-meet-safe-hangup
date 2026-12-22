import { strict as assert } from 'node:assert';
import { readFile } from 'node:fs/promises';
import { JSDOM } from 'jsdom';
import { createHash } from 'node:crypto';

const { version, name } = JSON.parse(await readFile('package.json', 'utf8'));
const sums = await readFile('dist/SHA256SUMS', 'utf8');
for (const file of [name + '.js', name + '.min.js']) {
    const js = await readFile('dist/' + file, 'utf8');
    assert(sums.includes(createHash('sha256').update(js).digest('hex') + '  ' + file));
    for (const notice of ['LICENSE', 'LICENSE-JITSI', 'NOTICE']) {
        assert(js.includes(await readFile(notice, 'utf8')), 'Missing ' + notice);
    }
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
