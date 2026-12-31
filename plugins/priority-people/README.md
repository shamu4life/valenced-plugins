# Priority People

A [Valenced](https://valenced.app) plugin for Discord on Android that lets DMs and calls from people you choose through your phone's Do Not Disturb. It's like starred contacts, for Discord.

- Pick people by name. Each one has a switch for DMs and a switch for calls.
- It works while Discord is closed.
- Everyone else stays as quiet as Do Not Disturb makes them.

**Does not:** let through group chats, group calls or servers, even when someone on your list is there. It can't get past Android's **Total silence** mode, or show alerts Discord doesn't send, such as from a DM you've muted.

## Install

You need Valenced on Android with Discord 358.15 or newer. I've only tested it on Android 16, in an emulator.

1. In Discord, open **Settings > Valenced > Plugins** and tap the gear.
2. Add this repository:

   ```text
   https://shamu4life.github.io/valenced-plugins/index.json
   ```

3. Go back, tap **+**, install **Priority People** and switch it on.

> [!WARNING]
> Discord's terms don't allow modified clients, and that includes Valenced.

## Set up

1. Tap the plugin, then **Settings**.
2. Tap **Priority DMs**, turn on **Override Do Not Disturb**, and go back. Do the same for **Priority calls**. Android only lets you do this part yourself, and only once.
3. Search for a person and tap them. If they don't show up, paste their user ID.

Both rows at the top should now say **On**.

Priority DMs and Priority calls start with the same sounds as Discord's own alerts. You can change them on the same Android screens.

## If someone doesn't get through

- Check that both rows at the top of the plugin's settings say **On**.
- Close Discord on your computer. Discord often holds back phone alerts while you're active there.
- Two calls at once only ring once. That's Android.

## Help

Report bugs in [Issues](https://github.com/shamu4life/valenced-plugins/issues), and include your phone, Android version and Discord version. Changes are listed in [CHANGELOG.md](CHANGELOG.md).

## License

[GPL-3.0](../../LICENSE)
