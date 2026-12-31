# Changelog

All notable changes to No Reply Mention are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.2.0] - 2026-12-31

**Upgrading:** nothing to do. The new DM switch starts off, so DMs work as they did in 0.1.1.

### Added

- A "Ping by default in DMs" switch for one-to-one DMs, separate from servers.

### Changed

- "Ping by default" is now called "Ping by default in servers".

## [0.1.1] - 2026-12-31

**Upgrading:** nothing to do. Rules you've already added now only apply in servers.

### Fixed

- The plugin no longer changes replies in DMs and group chats. They keep Discord's own default.

## [0.1.0] - 2026-12-31

**Upgrading:** nothing to do.

### Added

- Replies no longer ping by default. The mention button still turns the ping on for a single reply.
- Rules that turn reply pings on or off for a person, a role or a server.
- Search in the plugin's settings for adding rules by name, or by user ID.

[Unreleased]: https://github.com/shamu4life/valenced-plugins/compare/no-reply-mention@0.2.0...HEAD
[0.2.0]: https://github.com/shamu4life/valenced-plugins/compare/no-reply-mention@0.1.1...no-reply-mention@0.2.0
[0.1.1]: https://github.com/shamu4life/valenced-plugins/compare/no-reply-mention@0.1.0...no-reply-mention@0.1.1
[0.1.0]: https://github.com/shamu4life/valenced-plugins/releases/tag/no-reply-mention@0.1.0
