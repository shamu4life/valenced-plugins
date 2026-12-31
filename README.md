# Shamu's Valenced plugins

Plugins I've made for [Valenced](https://valenced.app), a modified Discord client for phones.

[![CI](https://img.shields.io/github/actions/workflow/status/shamu4life/valenced-plugins/ci.yml?branch=main&label=CI)](https://github.com/shamu4life/valenced-plugins/actions/workflows/ci.yml)
[![License](https://img.shields.io/github/license/shamu4life/valenced-plugins)](LICENSE)

| Plugin | What it does | Changes |
|---|---|---|
| [No Reply Mention](plugins/no-reply-mention/README.md) | Turns off reply pings by default, with rules for people, roles and servers | [Changelog](plugins/no-reply-mention/CHANGELOG.md) |
| [Priority People](plugins/priority-people/README.md) | Lets DMs and calls from people you choose through Do Not Disturb. Android only. | [Changelog](plugins/priority-people/CHANGELOG.md) |

## Install

1. In Discord, open **Settings > Valenced > Plugins** and tap the gear.
2. Add this repository:

   ```text
   https://shamu4life.github.io/valenced-plugins/index.json
   ```

3. Go back, tap **+**, install the plugins you want and switch them on.

You only add the repository once. New plugins show up under **+**, and updates arrive through Valenced.

> [!WARNING]
> Discord's terms don't allow modified clients, and that includes Valenced.

## Build from source

You need [Bun](https://bun.com), JDK 25 and the Android SDK with `ANDROID_HOME` set.

```bash
git clone https://github.com/shamu4life/valenced-plugins.git
cd valenced-plugins
bun install
bun run test
./gradlew packageAllPlugins   # writes the ZIPs to build/dist/
```

The last step downloads the Valenced API from GitHub Packages, which needs a login even for public packages. Set `GITHUB_ACTOR` to your username and `GITHUB_TOKEN` to a token with `read:packages`.

Each folder in `plugins/` is one plugin. Pushing a new `version` in its `manifest.json` to `main` releases it, with notes from its `CHANGELOG.md`.

## Help

Report bugs in [Issues](https://github.com/shamu4life/valenced-plugins/issues). Say which plugin it is and your Discord version.

## License

[GPL-3.0](LICENSE). Built from the [Valenced plugin template](https://github.com/Valenced/valenced-plugin-template). Each plugin's README credits the work it's based on.
