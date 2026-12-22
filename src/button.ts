import svg from '../assets/hangup.svg?raw';

// Match ToolboxItem.web and the global Jitsi toolbar styles.
export function createButton(doc: Document, onLeave: () => void) {
    const button = doc.createElement('div');
    button.id = 'jitsi-safe-hangup';
    button.className = 'toolbox-button';
    button.setAttribute('role', 'button');
    button.tabIndex = 0;
    const icon = doc.createElement('div');
    icon.className = 'toolbox-icon hangup-button';
    icon.setAttribute('aria-hidden', 'true');
    const glyph = doc.createElement('div');
    glyph.className = 'jitsi-icon jitsi-icon-default';
    // The only markup source is the bundled, versioned Jitsi asset.
    glyph.innerHTML = svg;
    icon.append(glyph);
    button.append(icon);
    button.addEventListener('click', onLeave);
    button.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            event.stopPropagation();
            if (!event.repeat) onLeave();
        }
    });
    return button;
}
