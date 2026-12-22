import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// This is a source compatibility check. It cannot replace a live call test.
const repo = fileURLToPath(new URL('../', import.meta.url));
const root = resolve(process.argv[2] || process.env.JITSI_SOURCE_DIR || resolve(repo, '../jitsi-meet-master'));
const toolbox = 'react/features/toolbox';
const checks = [
    [ 'index.html', /libs\/app\.bundle\.min\.js[^<]*<\/script>[\s\S]*virtual="plugin\.head\.html"/,
        'plugin.head.html runs after the app bundle' ],
    [ 'modules/API/API.js', /'video-hangup':[\s\S]{0,250}APP\.conference\.hangup\(showFeedbackDialog\)/,
        'video-hangup delegates to APP.conference.hangup' ],
    [ 'conference.js', /\n    hangup\(requestFeedback = false,[\s\S]{0,4000}this\.leaveRoom\(\)/,
        'hangup(false) leaves the local room' ],
    [ 'conference.js', /\n    leaveRoom\([^)]*\)[\s\S]{0,900}return room\.leave\(reason\)/,
        'leaveRoom uses room.leave' ],
    [ 'react/features/base/config/actionTypes.ts', /export const OVERWRITE_CONFIG = 'OVERWRITE_CONFIG'/,
        'OVERWRITE_CONFIG action type' ],
    [ 'react/features/base/config/reducer.ts', /case OVERWRITE_CONFIG:[\s\S]{0,180}\.\.\.action\.config/,
        'config merges action.config' ],
    [ toolbox + '/middleware.web.ts',
        /case OVERWRITE_CONFIG:[\s\S]{0,2300}getToolbarButtons\(state, TOOLBAR_BUTTONS\)[\s\S]{0,150}type: SET_TOOLBAR_BUTTONS/,
        'toolbar buttons recomputed on config overwrite' ],
    [ toolbox + '/actionTypes.ts', /export const SET_TOOLBAR_BUTTONS = 'SET_TOOLBAR_BUTTONS'/,
        'SET_TOOLBAR_BUTTONS action type' ],
    [ toolbox + '/reducer.ts', /case SET_TOOLBAR_BUTTONS:[\s\S]{0,180}toolbarButtons: action\.toolbarButtons/,
        'toolbox reducer expects toolbarButtons' ],
    [ toolbox + '/components/web/Toolbox.tsx', /id = 'new-toolbox'[\s\S]{0,1000}className = 'toolbox-content-items'/,
        'toolbar mount point' ],
    [ toolbox + '/components/web/Toolbox.tsx',
        /isButtonEnabled\('hangup', toolbarButtonsToUse\)[\s\S]{0,200}<HangupMenuButton[\s\S]{0,1800}<HangupButton/,
        'hangup toolbar entry gates both leave controls' ],
    [ 'react/features/base/ui/constants.web.ts', /'\.toolbox-icon':/, 'icon styles' ],
    [ 'react/features/base/ui/constants.web.ts', /'\.toolbox-button':/, 'button styles' ],
    [ 'css/_toolbars.scss', /div\.hangup-button\s*\{/, 'hangup color' ]
];

const failures = [];
const cache = new Map();
for (const [ file, pattern, contract ] of checks) {
    if (!cache.has(file)) {
        try {
            cache.set(file, await readFile(resolve(root, file), 'utf8'));
        } catch (error) {
            failures.push(error.message);
            cache.set(file, null);
        }
    }
    const source = cache.get(file);
    if (source !== null && !pattern.test(source)) failures.push(file + ': ' + contract);
}

const readIcon = async path => (await readFile(path, 'utf8')).replaceAll('\r\n', '\n').trim();
try {
    const upstream = await readIcon(resolve(root, 'react/features/base/icons/svg/hangup.svg'));
    const bundled = await readIcon(resolve(repo, 'assets/hangup.svg'));
    if (upstream !== bundled) failures.push('Review assets/hangup.svg against upstream.');
} catch (error) {
    failures.push(error.message);
}

if (failures.length) {
    throw new Error('Jitsi source contract failed for ' + root + '\n- ' + failures.join('\n- '));
}
console.log('Jitsi source contract OK: ' + root);
