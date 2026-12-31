# No Reply Mention

A [Valenced](https://valenced.app) plugin for Discord mobile that turns off reply pings by default, with exceptions for the people, roles and servers you choose.

[![Release](https://img.shields.io/github/v/release/shamu4life/valenced-no-reply-mention)](https://github.com/shamu4life/valenced-no-reply-mention/releases)
[![CI](https://img.shields.io/github/actions/workflow/status/shamu4life/valenced-no-reply-mention/ci.yml?branch=main&label=CI)](https://github.com/shamu4life/valenced-no-reply-mention/actions/workflows/ci.yml)
[![License](https://img.shields.io/github/license/shamu4life/valenced-no-reply-mention)](LICENSE)

- Replies start with the mention button at **@ OFF**. Tap it to ping for that one reply.
- Rules can turn pings on or off for a person, a role or a whole server.
- You add rules by searching for a name. They're saved by ID, so a rename doesn't break them.

**Does not:** touch names you @ in the message itself, replies to your own messages, or chats where Discord hides the mention button.

## Install

You need Valenced with Discord 358.15 or newer. I've only tested it on Android, with 358.15.

1. In Discord, open **Settings > Valenced > Plugins** and tap the gear.
2. Add this repository:

   ```text
   https://shamu4life.github.io/valenced-no-reply-mention/index.json
   ```

3. Go back, tap **+**, install **No Reply Mention** and switch it on.

To check it, start a reply to someone. The reply bar should say **@ OFF**.

You can also download the ZIP from [Releases](https://github.com/shamu4life/valenced-no-reply-mention/releases) and use **Install from file** on the same screen. That copy won't update itself.

> [!WARNING]
> Discord's terms don't allow modified clients, and that includes Valenced.

## Rules

Tap the plugin, then **Settings**. When several rules match, the first one in this table wins:

| Rule | Applies to |
|---|---|
| Person | That person, everywhere |
| Role | Anyone with the role. If someone has two roles with different rules, they aren't pinged. |
| Server | Everyone else in that server |
| Ping by default | Everyone no other rule covers. Off to begin with. |

So to ping everyone in one server except one person, add the server with its switch on and that person with theirs off.

Search covers your servers, their roles and anyone Discord has loaded. Add a server's name to narrow down a common role, such as `moderator book club`. If someone doesn't show up, paste their user ID.

## Build from source

You need [Bun](https://bun.com), JDK 25 and the Android SDK with `ANDROID_HOME` set.

```bash
git clone https://github.com/shamu4life/valenced-no-reply-mention.git
cd valenced-no-reply-mention
bun install
bun run test
./gradlew packageAllPlugins   # writes the ZIP to build/dist/
```

## Help

Report bugs in [Issues](https://github.com/shamu4life/valenced-no-reply-mention/issues), and include your Discord version. Changes are listed in [CHANGELOG.md](CHANGELOG.md).

## License and credits

[GPL-3.0](LICENSE). Based on the [NoReplyMention](https://github.com/Vendicated/Vencord/tree/main/src/plugins/noReplyMention) plugin from Vencord by DustyAngel47, rae, pylix and outfoxxed, and built from the [Valenced plugin template](https://github.com/Valenced/valenced-plugin-template).
