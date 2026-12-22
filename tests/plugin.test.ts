import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { start } from '../src/plugin';
import type { Host, Store } from '../src/types';

const host: Host = window;
const panel = '<div id="new-toolbox"><div class="toolbox-content-items"><div id="chat"></div></div></div>';
const getButton = () => document.querySelector<HTMLElement>('#jitsi-safe-hangup')!;
const hangup = vi.fn();
let plugin: ReturnType<typeof start>;

function fixture(buttons = ['chat', 'hangup']) {
    const listeners = new Set<() => void>();
    const settings = { userSelectedLanguage: '' };
    const room = { conference: {} };
    const toolbox = { toolbarButtons: buttons };
    const store: Store = {
        getState: () => ({ 'features/toolbox': toolbox, 'features/base/conference': room, 'features/base/settings': settings }),
        dispatch(action) {
            expect(action.type).toBe('SET_TOOLBAR_BUTTONS');
            toolbox.toolbarButtons = action.toolbarButtons;
            listeners.forEach(fn => fn());
        },
        subscribe(fn) {
            listeners.add(fn);
            return () => listeners.delete(fn);
        }
    };
    host.APP = { store, conference: { hangup } };
    return {
        toolbox, listeners, settings,
        set: (toolbarButtons: string[]) => store.dispatch({ type: 'SET_TOOLBAR_BUTTONS', toolbarButtons }),
        rejoin() { room.conference = {}; listeners.forEach(fn => fn()); }
    };
}

beforeEach(() => {
    hangup.mockReset();
    document.body.innerHTML = panel;
    document.documentElement.lang = 'ru';
});
afterEach(() => {
    plugin?.destroy();
    delete host.APP;
    vi.useRealTimers();
});

describe('Safe Hangup', () => {
    it('uses the original icon, order and role, restores the exact button list', () => {
        const original = ['chat', 'hangup', 'my-plugin'];
        const { toolbox, listeners } = fixture(original);
        plugin = start(host);
        expect(toolbox.toolbarButtons).toEqual(['chat', 'my-plugin']);
        expect(getButton().previousElementSibling?.id).toBe('chat');
        expect(getButton().getAttribute('role')).toBe('button');
        expect(getButton().getAttribute('aria-label')).toBe('Выйти из конференции');
        expect(getButton().querySelector('.hangup-button svg path')).toBeTruthy();
        plugin.destroy();
        expect(toolbox.toolbarButtons).toBe(original);
        expect(listeners.size).toBe(0);
        expect(getButton()).toBeNull();
    });

    it.each(['Enter', ' ', 'click'])('leaves once with %s and permits another meeting', key => {
        const { rejoin } = fixture();
        plugin = start(host);
        const button = getButton();
        button.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
        button.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', repeat: true }));
        expect(hangup).not.toHaveBeenCalled();
        if (key === 'click') button.click();
        else button.dispatchEvent(new KeyboardEvent('keydown', { key }));
        expect(hangup).toHaveBeenCalledWith(false);
        button.click();
        expect(hangup).toHaveBeenCalledTimes(1);
        rejoin();
        button.click();
        expect(hangup).toHaveBeenCalledTimes(2);
    });

    it('respects disabled hangup and updated lists after role and config changes', () => {
        const { set, toolbox } = fixture(['chat']);
        plugin = start(host);
        expect(getButton()).toBeNull();
        set(['hangup']);
        expect(toolbox.toolbarButtons.length).toBe(1);
        expect(toolbox.toolbarButtons).not.toContain('hangup');
        set(['polls', 'chat', 'hangup']);
        expect(toolbox.toolbarButtons).toEqual(['polls', 'chat']);
        set(['chat', 'microphone']);
        expect(getButton()).toBeNull();
        plugin.destroy();
        expect(toolbox.toolbarButtons).toEqual(['chat', 'microphone']);
    });

    it('waits for Web to be ready and restores the previous store on replacement', () => {
        vi.useFakeTimers();
        plugin = start(host);
        const first = fixture();
        vi.advanceTimersByTime(1000);
        expect(first.toolbox.toolbarButtons).toEqual(['chat']);
        const second = fixture();
        vi.advanceTimersByTime(1000);
        expect(first.toolbox.toolbarButtons).toEqual(['chat', 'hangup']);
        expect(second.toolbox.toolbarButtons).toEqual(['chat']);
        expect(first.listeners.size).toBe(0);
        plugin.destroy();
        expect(vi.getTimerCount()).toBe(0);
    });

    it('keeps native controls until both the toolbar and leave method exist', async () => {
        document.body.innerHTML = '';
        const { toolbox } = fixture();
        delete host.APP!.conference;
        plugin = start(host);
        document.body.innerHTML = panel;
        await Promise.resolve();
        expect(toolbox.toolbarButtons).toContain('hangup');
        expect(getButton()).toBeNull();
    });

    it('remounts once after toolbar redraw and stays last', async () => {
        fixture();
        plugin = start(host);
        const button = getButton();
        document.body.innerHTML = panel;
        await Promise.resolve();
        document.querySelector('.toolbox-content-items')!.append(document.createElement('span'));
        await Promise.resolve();
        expect(getButton()).toBe(button);
        expect(button.nextElementSibling).toBeNull();
        expect(document.querySelectorAll('#jitsi-safe-hangup')).toHaveLength(1);
    });

    it('uses the selected language and tracks later changes', () => {
        const { settings, listeners } = fixture();
        settings.userSelectedLanguage = 'en';
        plugin = start(host);
        expect(getButton().title).toBe('Leave meeting');
        settings.userSelectedLanguage = 'ru-RU';
        listeners.forEach(fn => fn());
        expect(getButton().title).toBe('Выйти из конференции');
    });

    it('restores the original control if the host loses its leave method', () => {
        vi.useFakeTimers();
        const { toolbox } = fixture();
        plugin = start(host);
        delete host.APP!.conference;
        vi.advanceTimersByTime(1000);
        expect(getButton()).toBeNull();
        expect(toolbox.toolbarButtons).toContain('hangup');
        host.APP!.conference = { hangup };
        vi.advanceTimersByTime(1000);
        expect(getButton()).toBeTruthy();
        expect(toolbox.toolbarButtons).not.toContain('hangup');
    });

    it('allows retry after a synchronous failure', () => {
        vi.spyOn(console, 'error').mockImplementation(() => {});
        fixture();
        plugin = start(host);
        hangup.mockImplementationOnce(() => { throw Error('unavailable'); });
        getButton().click();
        getButton().click();
        expect(hangup).toHaveBeenCalledTimes(2);
    });
});
