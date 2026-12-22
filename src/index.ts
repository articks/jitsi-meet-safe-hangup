import { start } from './plugin';
import type { Host } from './types';

const host: Host = window;
if (host.self === host.top && !host.JitsiSafeHangup) {
    host.JitsiSafeHangup = start(host);
}
