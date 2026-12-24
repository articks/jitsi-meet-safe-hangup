# Jitsi Meet Safe Hangup

[Русская версия](README.ru.md) · [Download v1.0.1](https://github.com/articks/jitsi-meet-safe-hangup/releases/tag/v1.0.1)

A standalone web plugin that helps moderators avoid ending a meeting by mistake. On a conference page opened directly in the browser, the red handset has one action for every role **including moderators**. It disconnects the person who clicked it. The other participants can keep talking.

The plugin replaces the standard hangup control and its menu, uses Jitsi's toolbar styling and ships the handset icon inside the JavaScript bundle. It skips **all iframes**, so an embedded application keeps its existing controls and API behaviour. Native mobile apps are outside its scope.

This is a user interface safeguard. Moderators retain their server permissions, and other clients and API calls can still end a meeting. If the script fails to load, the standard menu may remain available.

Free and open source software by [Dmitry Karasev](https://github.com/articks). The [MIT License](LICENSE) permits commercial use. [Distribution terms](docs/LEGAL.md) · [Authors](AUTHORS.md) · [Contributing](CONTRIBUTING.md)

## Install on Jitsi Web

1. Download `jitsi-meet-safe-hangup.min.js` and `jitsi-meet-safe-hangup.LICENSE.txt` from the [release](https://github.com/articks/jitsi-meet-safe-hangup/releases/tag/v1.0.1) or build them locally. Place both in `/usr/share/jitsi-meet/libs/` on each Web instance. The browser only loads the script.
2. Append this line to `/usr/share/jitsi-meet/plugin.head.html`. Keep the existing scripts. Jitsi includes this file after `app.bundle.min.js`.

```html
<script src="/libs/jitsi-meet-safe-hangup.min.js?v=1.0.1"></script>
```

3. Open a fresh conference page directly. Keep `hangup` in the existing toolbar configuration so embedded clients retain their original behaviour. Leave `ENABLE_END_CONFERENCE` unchanged. The plugin requires no configuration.

Keep both files and `plugin.head.html` across container replacements. To upgrade, replace the script and license file together and update the version in the URL. To roll back, remove the script tag and reload the page.

## Verify with two participants

Use a test room. Join as a moderator and a second participant in separate browsers. Click the moderator's handset. The moderator should leave immediately, with no choice to end the meeting for everyone. Check that the second participant stays connected. Rejoin, change roles and repeat with Enter and Space. Check the narrow layout and confirm the embedded client still uses its own controls.

On a direct conference page, inspect the plugin from the browser console.

```js
window.JitsiSafeHangup.getVersion()
window.JitsiSafeHangup.getStatus()
```

`window.JitsiSafeHangup.destroy()` stops the plugin on the current page. Reload to start it again. For permanent removal, remove the script tag first, then the bundle.

The source contracts and handset artwork were checked against Jitsi Meet 11509 and 11653. Tests use a simulated DOM and store. Verify real calls separately.

## Build and check compatibility

```sh
npm ci
npm run check
npm run test:contract -- /path/to/jitsi-meet
```

The production bundle is `dist/jitsi-meet-safe-hangup.min.js`. Point the contract check at the Jitsi Meet **source checkout** for your target version. The plugin relies on internal Jitsi Web APIs and toolbar markup. Repeat the check and the two-participant test after upgrades.

## Licensing

See [LICENSE](LICENSE) and [NOTICE](NOTICE) for the plugin and bundled Jitsi Meet handset artwork.
