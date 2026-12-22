# Contributing

[Русский](CONTRIBUTING.ru.md) | English

Bug fixes, tests, documentation, and improvement proposals are welcome.

## Workflow

1. Fork the repository and create a dedicated branch for the change.
2. Implement the change and add or update tests.
3. Run `npm ci && npm run check`.
4. Update the README and documents under `docs/` if behaviour, configuration, compatibility, or licensing changed.
5. Open a pull request with a concise description of the change and how it was verified.

## Contribution license

By submitting a contribution, you confirm that you have the right to provide it to the project and agree to license it under the [MIT License](LICENSE). No separate Contributor License Agreement is required. Contribution authorship remains recorded in the Git history.

Preserve local leave via `hangup(false)` and iframe isolation. For integration changes run `npm run test:contract -- /path/to/jitsi-meet`. Retain attribution and licensing for third-party files.
