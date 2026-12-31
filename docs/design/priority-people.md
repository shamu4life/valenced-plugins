# Priority People: design

A Valenced plugin for Android that lets DMs and calls from chosen people through the phone's Do Not Disturb.

**Why:** starred contacts can already get through for phone calls and texts. Discord has nothing like it, so the choice is every DM or none.

## What it does

- Settings page: search for a person and add them. Each person has a **DMs** switch and a **Calls** switch, both on when added, and a remove button.
- Two new Android notification categories: **Priority DMs** and **Priority calls**.
- One-time setup: turn on "Override Do Not Disturb" for each category. The settings page shows whether each one is on, with a button that opens the right Android screen.
- Alerts from listed people go to the new categories. All other alerts are untouched.

## What it doesn't do

- Group chats, group calls, and server messages. They stay silent even when a listed person is involved.
- Get past Android's "Total silence" mode.
- Show alerts Discord doesn't send, such as from a muted DM.
- iPhone.

## Approaches

| Approach | Trade-off |
|---|---|
| **A. Own categories (chosen)** | Little setup and works for people who are only on Discord, but it's a separate list from phone contacts. |
| B. Link people to starred contacts | Follows the phone's existing rules, but each person needs a starred contact and Discord needs contacts access. Their texts and calls get through too. |

## How it works

1. The settings page (TypeScript) saves the list to the plugin's `storage.json`.
2. The native part (Kotlin) reads that file directly, so it doesn't need Discord's interface to be running.
3. It hooks two methods that keep their names between Discord versions. Firebase's `handleIntent` gives it the push, and Android's `NotificationManager.notify` gives it the alert Discord builds from that push.
4. The push says what it is (`type`: `MESSAGE_CREATE` or `CALL_RING`), who sent it (`user_id`), and whether the chat is one-to-one (`channel_type` 1) or a group (3). The plugin matches it to the alert by `channel_id`, which is part of the alert's tag.
5. If that person is listed for that kind of alert, it changes only the alert's category. Opening, replying, answering and dismissing are still Discord's.
6. If anything is missing or fails, the alert keeps its original category. The plugin must never cause a lost alert.

Two safeguards come from testing:

- Discord deletes notification categories it didn't create each time it starts. The plugin blocks that for its own two.
- Android drops an alert sent to a category that doesn't exist, so the plugin checks that the category is there before moving anything.

The new categories start with the same sound, vibration and importance as Discord's own. After that, Android lets only the user change them.

## Test build results

Run on an Android 16 emulator with Discord 358.15, using made-up pushes sent only inside the emulator.

| Question | Result |
|---|---|
| Is the sender's ID available for a DM and a call? | Yes, in both |
| Can one-to-one and group be told apart? | Yes, by `channel_type` |
| Does it work with Discord fully closed? | Yes. The plugin loads before the push is handled |
| With Do Not Disturb on, does a listed person get through? | Yes, for DMs and calls |
| Does an unlisted person stay silent? | Yes, for DMs and calls |
| Does a group summary alert silence a DM? | No summary appeared with up to three DM alerts showing |

A real DM from a bot then confirmed that Discord's servers fill in `user_id` and `channel_type`, and that DMs normally land in the `directMessages` category.

Still to confirm with a real call: that it fills in the same fields, and that answering a moved call works.

## Done when

With Do Not Disturb on, and Discord open in the background and fully closed:

- a listed person's DM makes a sound and their call rings
- an unlisted person's DM and call stay silent
- turning off one of a person's switches silences only that kind
- replying, answering, declining and dismissing work from the alert
- turning the plugin off returns everything to normal
