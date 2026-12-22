## English

Safe Hangup 1.0.0 gives moderators and participants a single **Leave meeting** button on direct Jitsi Meet Web pages. It keeps the red handset in the toolbar and skips embedded meetings. Server permissions and API controls remain unchanged.

Copy `jitsi-meet-safe-hangup.min.js` to `/usr/share/jitsi-meet/libs/` and add the script below to `plugin.head.html`. Use only one build. The release includes the readable build and SHA-256 checksums.

[Installation and verification](https://github.com/articks/jitsi-meet-safe-hangup/blob/v1.0.0/README.md)

## Русский

Safe Hangup 1.0.0 заменяет меню модератора одной кнопкой **«Выйти из конференции»** при прямом входе в Jitsi Meet Web. Красная трубка остаётся на панели. Плагин пропускает iframe и сохраняет серверные права и управление через API.

Скопируйте `jitsi-meet-safe-hangup.min.js` в `/usr/share/jitsi-meet/libs/` и добавьте строку ниже в `plugin.head.html`. Подключайте только одну сборку. В релиз также входят читаемая сборка и контрольные суммы SHA-256.

[Установка и проверка](https://github.com/articks/jitsi-meet-safe-hangup/blob/v1.0.0/README.ru.md)

```html
<script src="/libs/jitsi-meet-safe-hangup.min.js?v=1.0.0"></script>
```

MIT · Jitsi Meet handset artwork / иконка Jitsi Meet — Apache-2.0
