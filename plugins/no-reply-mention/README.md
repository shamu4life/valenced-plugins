# No Reply Mention

A [Valenced](https://valenced.app) plugin for Discord mobile that turns off reply pings in servers by default, with exceptions for the people, roles and servers you choose.

- In servers, replies start with the mention button at **@ OFF**. Tap it to ping for that one reply.
- Rules can turn pings on or off for a person, a role or a whole server.
- One-to-one DMs have their own switch. It's off to begin with, like Discord.
- You add rules by searching for a name. They're saved by ID, so a rename doesn't break them.

**Does not:** touch names you @ in the message itself, or replies to your own messages. Replies in group chats keep Discord's own default.

## Install

You need Valenced with Discord 358.15 or newer. I've only tested it on Android, with 358.15.

1. In Discord, open **Settings > Valenced > Plugins** and tap the gear.
2. Add this repository:

   ```text
   https://shamu4life.github.io/valenced-plugins/index.json
   ```

3. Go back, tap **+**, install **No Reply Mention** and switch it on.

To check it, start a reply to someone in a server. The reply bar should say **@ OFF**.

You can also download the ZIP from [Releases](https://github.com/shamu4life/valenced-plugins/releases) and use **Install from file** on the same screen. That copy won't update itself.

> [!WARNING]
> Discord's terms don't allow modified clients, and that includes Valenced.

## Rules

Tap the plugin, then **Settings**. Rules only apply in servers. When several match, the first one in this table wins:

| Rule | Applies to |
|---|---|
| Person | That person, in every server |
| Role | Anyone with the role. If someone has two roles with different rules, they aren't pinged. |
| Server | Everyone else in that server |
| Ping by default in servers | Everyone in a server that no other rule covers. Off to begin with. |

So to ping everyone in one server except one person, add the server with its switch on and that person with theirs off.

Search covers your servers, their roles and anyone Discord has loaded. Add a server's name to narrow down a common role, such as `moderator book club`. If someone doesn't show up, paste their user ID.

For DMs, use **Ping by default in DMs**. It covers every one-to-one DM, and the rules above don't change it.

## Help

Report bugs in [Issues](https://github.com/shamu4life/valenced-plugins/issues), and include your Discord version. Changes are listed in [CHANGELOG.md](CHANGELOG.md).

## License and credits

[GPL-3.0](../../LICENSE). Based on the [NoReplyMention](https://github.com/Vendicated/Vencord/tree/main/src/plugins/noReplyMention) plugin from Vencord by DustyAngel47, rae, pylix and outfoxxed.
