export interface Store {
    getState(): {
        'features/toolbox'?: { toolbarButtons?: string[] };
        'features/base/conference'?: { conference?: object };
        'features/base/settings'?: { userSelectedLanguage?: string };
        'features/base/config'?: { defaultLanguage?: string };
    };
    dispatch(action: { type: 'SET_TOOLBAR_BUTTONS'; toolbarButtons: string[] }): void;
    subscribe(listener: () => void): () => void;
}

export interface Host extends Window {
    APP?: { store?: Store; conference?: { hangup(requestFeedback: boolean): void } };
    JitsiSafeHangup?: {
        getStatus(): Record<string, boolean>;
        getVersion(): string;
        destroy(): void;
    };
}
