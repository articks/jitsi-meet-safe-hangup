import { createButton } from './button';
import type { Host, Store } from './types';

const selector = '#new-toolbox .toolbox-content-items';

export function start(host: Host) {
    const doc = host.document;
    let store: Store | undefined;
    let unsubscribe: (() => void) | undefined;
    let original: string[] | undefined;
    let applied: string[] | undefined;
    let conference: object | undefined;
    let stopped = false;
    let leaving = false;
    let syncing = false;

    const button = createButton(doc, () => {
        const client = host.APP?.conference;
        if (stopped || leaving || !button.isConnected || !client) return;
        leaving = true;
        try {
            client.hangup(false);
        } catch (error) {
            leaving = false;
            console.error('[JitsiSafeHangup] Could not leave', error);
        }
    });

    function restore() {
        button.remove();
        // Restore only the exact list we installed. Never revert another plugin's update.
        if (store && original && applied === store.getState()['features/toolbox']?.toolbarButtons) {
            store.dispatch({ type: 'SET_TOOLBAR_BUTTONS', toolbarButtons: original });
        }
        original = applied = undefined;
    }

    function disconnect() {
        unsubscribe?.();
        unsubscribe = undefined;
        restore();
        store = undefined;
        leaving = false;
    }

    function sync() {
        if (stopped || syncing) return;
        syncing = true;
        try {
            const next = host.APP?.store;
            if (next !== store) {
                disconnect();
                if (!next?.getState || !next.subscribe || !next.dispatch) return;
                store = next;
                unsubscribe = store.subscribe(onState);
            }
            if (!store) return;
            const state = store.getState();
            const room = state['features/base/conference']?.conference;
            if (room !== conference) {
                conference = room;
                leaving = false;
            }
            const list = state['features/toolbox']?.toolbarButtons;
            if (!list || (list !== applied && !list.includes('hangup'))) {
                original = applied = undefined;
                button.remove();
                return;
            }

            const bar = doc.querySelector(selector);
            if (typeof host.APP?.conference?.hangup !== 'function') {
                restore();
                return;
            }
            if (!bar) return;
            const lang = state['features/base/settings']?.userSelectedLanguage
                || state['features/base/config']?.defaultLanguage || doc.documentElement.lang || host.navigator.language;
            const label = /^ru\b/i.test(lang) ? 'Выйти из конференции' : 'Leave meeting';
            if (button.title !== label) {
                button.title = label;
                button.setAttribute('aria-label', label);
            }
            if (bar.lastElementChild !== button) bar.append(button);
            if (list !== applied) {
                original = list;
                applied = list.filter(key => key !== 'hangup');
                // An empty array would cause Toolbox to hide the whole bar.
                if (!applied.length) applied.push('jitsi-safe-hangup');
                store.dispatch({ type: 'SET_TOOLBAR_BUTTONS', toolbarButtons: applied });
            }
        } finally {
            syncing = false;
        }
    }

    // Most Redux events are unrelated to the toolbar. Avoid DOM queries for them.
    let lastList: string[] | undefined;
    let language: string | undefined;
    function onState() {
        const state = store?.getState();
        const list = state?.['features/toolbox']?.toolbarButtons;
        const lang = state?.['features/base/settings']?.userSelectedLanguage || state?.['features/base/config']?.defaultLanguage;
        if (list === lastList && language === lang && conference === state?.['features/base/conference']?.conference) return;
        lastList = list;
        language = lang;
        sync();
    }

    const observer = new MutationObserver(records => {
        if (button.isConnected) {
            if (button.nextElementSibling) sync();
            return;
        }
        if (records.some(record => record.addedNodes.length || record.removedNodes.length && applied)) sync();
    });
    observer.observe(doc.documentElement, { childList: true, subtree: true });
    const timer = host.setInterval(sync, 1000);
    sync();

    return {
        getVersion: () => '1.0.1',
        getStatus: () => ({
            active: !stopped && button.isConnected && Boolean(applied),
            storeConnected: Boolean(store),
            customButtonMounted: button.isConnected,
            nativeHangupRemoved: Boolean(applied && store?.getState()['features/toolbox']?.toolbarButtons === applied),
            leaving
        }),
        destroy() {
            stopped = true;
            observer.disconnect();
            host.clearInterval(timer);
            disconnect();
        }
    };
}
